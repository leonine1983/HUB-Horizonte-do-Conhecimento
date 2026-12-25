import json

from django.db import IntegrityError, transaction
from django.http import JsonResponse
from django.views.decorators.http import require_POST

from .models import SaveJogo

MAX_CORPO, MAX_TOTAL, MAX_CHAVES = 6_000_000, 6_000_000, 200


def dados_do_usuario(usuario):
    return {s.chave: [s.valor, s.versao, s.origem] for s in SaveJogo.objects.filter(usuario=usuario)}


def _gravar(usuario, s, chave, valor, base, origem):
    """Aplica a regra de versão a uma chave. Devolve o registro gravado, ou None em caso de conflito."""
    s = s or SaveJogo(usuario=usuario, chave=chave)
    if s.versao != base and s.origem != origem and s.valor != valor:
        return None
    novo = s.pk is None
    s.valor, s.origem, s.versao = valor, origem, s.versao + 1
    try:
        with transaction.atomic():  # savepoint: a falha não invalida a transação externa
            s.save()
    except IntegrityError:
        # Outra requisição criou a mesma chave depois da leitura: a regra vale sobre o registro dela.
        atual = SaveJogo.objects.select_for_update().filter(usuario=usuario, chave=chave).first() if novo else None
        if atual is None:
            raise
        return _gravar(usuario, atual, chave, valor, base, origem)
    return s


@require_POST
def salvar(request):
    if not request.user.is_authenticated:
        return JsonResponse({"erro": "login"}, status=401)
    if int(request.META.get("CONTENT_LENGTH") or 0) > MAX_CORPO:
        return JsonResponse({"erro": "grande"}, status=413)
    try:
        d = json.loads(request.read())
        uid, origem = d["usuario"], str(d["origem"])[:40]
        itens = [(i["chave"], i["valor"], int(i["base"])) for i in d["itens"]]
        if not all(isinstance(c, str) and 0 < len(c) <= 200 and (v is None or isinstance(v, str)) for c, v, _ in itens):
            raise ValueError
    except (ValueError, KeyError, TypeError):
        return JsonResponse({"erro": "formato"}, status=400)
    if uid != request.user.pk:  # outra conta entrou neste navegador: não gravar na conta errada
        return JsonResponse({"erro": "conta"}, status=409)
    versoes, conflitos = {}, []
    with transaction.atomic():
        atuais = {s.chave: s for s in SaveJogo.objects.select_for_update().filter(usuario=request.user)}
        finais = {c: len(s.valor or "") for c, s in atuais.items()}
        finais.update({c: len(v or "") for c, v, _ in itens})
        if len(finais) > MAX_CHAVES or sum(finais.values()) > MAX_TOTAL:
            return JsonResponse({"erro": "cota"}, status=413)
        for chave, valor, base in itens:
            s = _gravar(request.user, atuais.get(chave), chave, valor, base, origem)
            if s is None:
                conflitos.append(chave)
                continue
            atuais[chave] = s
            versoes[chave] = s.versao
    return JsonResponse({"versoes": versoes, "conflitos": conflitos})
