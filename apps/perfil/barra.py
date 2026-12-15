"""Dados do sidebar (menu do jogo e páginas de perfil). Só leitura: não cria Perfil num GET do jogo."""
from django.urls import reverse

from .models import Perfil


def contexto_barra(request):
    u = request.user
    p = Perfil.objects.filter(usuario=u).select_related("avatar").first()
    foto = ""
    if p and p.foto:
        foto = reverse("perfil:foto", args=[p.codigo])
    elif p and p.avatar:
        foto = reverse("perfil:avatar_imagem", args=[p.avatar.pk])
    nome = (p and p.apelido) or u.first_name or u.get_username()  # nunca exibe o e-mail por padrão
    rota = getattr(request.resolver_match, "view_name", "") or ""
    return {"nome": nome, "inicial": nome[:1].upper(), "foto": foto, "nivel": p.nivel if p else 1, "rota": rota}
