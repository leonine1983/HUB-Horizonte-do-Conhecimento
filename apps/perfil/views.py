from urllib.parse import quote

from django.conf import settings
from django.contrib import messages
from django.contrib.auth import logout
from django.contrib.auth.decorators import login_required
from django.db import transaction
from django.http import FileResponse, Http404
from django.shortcuts import get_object_or_404, redirect, render
from django.views.decorators.http import require_http_methods, require_POST
from apps.contas.aceite import exige_aceite
from apps.contas.models import RegistroRemocao
from apps.contas.views import _hash_email
from .forms import PerfilForm
from .models import Avatar, Perfil, registrar_marcos

def _meu(request):
    return Perfil.objects.get_or_create(usuario=request.user)[0]

@login_required
@exige_aceite
def meu_perfil(request):
    p = _meu(request)
    form = PerfilForm(request.POST or None, request.FILES or None, instance=p, initial={"nome": request.user.get_full_name()})
    if request.method == "POST" and form.is_valid():
        form.save()
        messages.success(request, "Perfil salvo.")
        return redirect("perfil:meu")
    p = _meu(request)
    registrar_marcos(request.user)  # saves anteriores a esta versão
    return render(request, "perfil/meu.html", {"p": p, "form": form, "avatares": Avatar.objects.filter(ativo=True).order_by("categoria", "nivel_necessario")})

@login_required
@require_POST
def escolher_avatar(request, pk):
    p = _meu(request)
    a = get_object_or_404(Avatar, pk=pk, ativo=True)
    if p.nivel < a.nivel_necessario:
        messages.error(request, f"Este avatar exige o nível {a.nivel_necessario}.")
    else:
        p.avatar = a
        p.save(update_fields=["avatar"])
        messages.success(request, "Avatar escolhido.")
    return redirect("perfil:meu")

def _visivel(request, codigo):
    p = get_object_or_404(Perfil, codigo=codigo)
    if p.usuario != request.user and (not p.publico or p.oculto_pela_equipe):
        raise Http404
    return p

def publico(request, codigo):
    p = _visivel(request, codigo)
    denuncia = ""
    if settings.PRIVACIDADE_EMAIL and p.usuario != request.user:
        denuncia = f"mailto:{settings.PRIVACIDADE_EMAIL}?subject={quote(f'Denúncia do perfil {p.codigo}')}"
    return render(request, "perfil/publico.html", {"p": p, "denuncia": denuncia})

def foto(request, codigo):
    p = _visivel(request, codigo)
    if not p.foto or p.usuario != request.user:  # HUB-003, R2: a foto nunca é pública
        raise Http404
    r = FileResponse(p.foto.open("rb"), content_type="image/webp")
    r["Cache-Control"] = "private, no-store"
    return r

@login_required
def imagem_avatar(request, pk):
    return FileResponse(get_object_or_404(Avatar, pk=pk).imagem.open("rb"))


@login_required
@require_http_methods(["GET", "POST"])
def excluir_conta(request):
    """A própria pessoa apaga a conta e os dados (LGPD, art. 18, VI). Contas da equipe usam a gestão."""
    u, erro = request.user, ""
    if u.is_staff or u.is_superuser:
        messages.error(request, "Contas da equipe são removidas pela gestão.")
        return redirect("perfil:meu")
    if request.method == "POST":
        if request.POST.get("confirmacao", "").strip() != u.get_username():
            erro = "Digite o nome de usuário exatamente como aparece, para confirmar."
        else:
            with transaction.atomic():
                RegistroRemocao.objects.create(removido_id=u.pk, email_hash=_hash_email(u.email), motivo="pedido da própria pessoa")
                logout(request)
                u.delete()  # apaga perfil, foto, saves, marcos e aceites em cascata
            messages.success(request, "Sua conta e seus dados foram apagados.")
            return redirect("/")
    resposta = render(request, "perfil/excluir.html", {"erro": erro})
    resposta["Cache-Control"] = "no-store"
    return resposta
