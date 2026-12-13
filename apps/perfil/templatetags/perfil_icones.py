"""Ícones de linha das medalhas (o projeto trocou emojis por ícones de linha no portal).

Reaproveita o conjunto do portal e acrescenta só o que as conquistas do jogo usam e ele não tem.
Desenhos do Lucide (licença ISC, ver apps/site_publico/templatetags/LICENCA-LUCIDE.txt).
Emoji sem desenho devolve uma medalha genérica, para nunca aparecer emoji colorido no perfil.
"""
from django import template
from django.utils.safestring import mark_safe

from apps.site_publico.templatetags.icones import _DESENHOS

register = template.Library()

_EXTRAS = {
    "⭐": _DESENHOS["🌟"],
    "🛠️": _DESENHOS["🧰"],
    "💰": _DESENHOS["🪙"],
    "🏦": _DESENHOS["🏛️"],
    "🧠": '<path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z" /> <path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z" /> <path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4" /> <path d="M17.599 6.5a3 3 0 0 0 .399-1.375" /> <path d="M6.003 5.125A3 3 0 0 0 6.401 6.5" /> <path d="M3.477 10.896a4 4 0 0 1 .585-.396" /> <path d="M19.938 10.5a4 4 0 0 1 .585.396" /> <path d="M6 18a4 4 0 0 1-1.967-.516" /> <path d="M19.967 17.484A4 4 0 0 1 18 18" />',  # brain
    "🗺️": '<path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z" /> <path d="M15 5.764v15" /> <path d="M9 3.236v15" />',  # map
    "📅": '<path d="M8 2v4" /> <path d="M16 2v4" /> <rect width="18" height="18" x="3" y="4" rx="2" /> <path d="M3 10h18" />',  # calendar
    "👑": '<path d="M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z" /> <path d="M5.5 21h13" />',  # crown
    "🔮": '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />',  # sparkles
    "🐴": '<circle cx="6" cy="19" r="3" /> <path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15" /> <circle cx="18" cy="5" r="3" />',  # route
}
_GENERICA = _DESENHOS["🏅"]


@register.filter
def medalha(emoji):
    desenho = _EXTRAS.get(emoji) or _DESENHOS.get(emoji) or _GENERICA
    return mark_safe(
        '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" '
        f'stroke-linecap="round" stroke-linejoin="round" focusable="false" aria-hidden="true">{desenho}</svg>'
    )


@register.filter
def sem_emoji(texto):
    """Textos do catálogo do jogo citam a estrela como emoji; no perfil vira a palavra."""
    return str(texto).replace(" ⭐", " estrelas").replace("⭐", "estrelas")
