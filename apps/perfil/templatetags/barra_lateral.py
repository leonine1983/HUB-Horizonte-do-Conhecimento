from django import template

from ..barra import contexto_barra

register = template.Library()


@register.inclusion_tag("perfil/_barra.html", takes_context=True)
def barra_lateral(context):
    request = context["request"]
    return {"barra": contexto_barra(request), "csrf_token": context.get("csrf_token")}
