from django import template

register = template.Library()


@register.filter
def provedor(provedores, pid):
    """Devolve o provedor social configurado com esse id, ou None quando faltam credenciais."""
    return next((p for p in provedores if getattr(p, "id", None) == pid), None)
