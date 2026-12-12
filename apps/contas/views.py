import hashlib
import hmac
from functools import wraps

from django.conf import settings
from django.contrib import messages
from django.contrib.auth import get_user_model
from django.contrib.auth.views import redirect_to_login
from django.core.paginator import Paginator
from django.db import transaction
from django.db.models import Q
from django.http import Http404
from django.shortcuts import get_object_or_404, redirect, render
from django.urls import reverse
from django.views.decorators.http import require_http_methods

from .models import RegistroRemocao

User = get_user_model()


def _pode_gerir(u):
    return u.is_active and u.is_staff and u.has_perm("auth.delete_user")


def gestor(view):
    """Anônimo vai ao login; logado sem equipe+permissão recebe 404 (a página não 'existe' para ele)."""

    @wraps(view)
    def interna(request, *a, **k):
        if not request.user.is_authenticated:
            return redirect_to_login(request.get_full_path(), reverse("account_login"))
        if not _pode_gerir(request.user):
            raise Http404
        resposta = view(request, *a, **k)
        resposta["Cache-Control"] = "no-store"
        return resposta

    return interna


def protegida(alvo, quem):
    """Motivo pelo qual a conta não pode ser removida por este painel, ou '' se pode."""
    if alvo.pk == quem.pk:
        return "Você não pode remover a própria conta por aqui."
    if alvo.is_superuser or alvo.is_staff:
        return "Contas da equipe não são removidas por este painel."
    return ""


def _hash_email(email):
    return hmac.new(settings.SECRET_KEY.encode(), (email or "").strip().lower().encode(), hashlib.sha256).hexdigest()


@gestor
def lista(request):
    q = request.GET.get("q", "").strip()
    qs = User.objects.all().order_by("-date_joined")
    if q:
        qs = qs.filter(Q(username__icontains=q) | Q(email__icontains=q))
    pagina = Paginator(qs, 25).get_page(request.GET.get("pagina"))
    for u in pagina:
        u.motivo_protegida = protegida(u, request.user)
    return render(request, "gestao/contas.html", {"pagina": pagina, "q": q})


@gestor
@require_http_methods(["GET", "POST"])
def remover(request, pk):
    alvo = get_object_or_404(User, pk=pk)
    motivo = protegida(alvo, request.user)
    if motivo:
        messages.error(request, motivo)
        return redirect("gestao:lista")
    erro = ""
    if request.method == "POST":
        if request.POST.get("confirmacao", "").strip() != alvo.get_username():
            erro = "Digite o apelido exatamente como aparece, para confirmar."
        else:
            nome = alvo.get_username()
            with transaction.atomic():
                RegistroRemocao.objects.create(
                    removido_id=alvo.pk,
                    email_hash=_hash_email(alvo.email),
                    removido_por=request.user,
                    motivo=request.POST.get("motivo", "").strip()[:200],
                )
                alvo.delete()
            messages.success(request, f"Conta «{nome}» removida.")
            return redirect("gestao:lista")
    return render(request, "gestao/remover.html", {"alvo": alvo, "erro": erro})
