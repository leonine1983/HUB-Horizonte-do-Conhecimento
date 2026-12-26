from django import template

register = template.Library()


@register.filter
def provedor(provedores, pid):
    """Devolve o provedor social configurado com esse id, ou None quando faltam credenciais."""
    return next((p for p in provedores if getattr(p, "id", None) == pid), None)


@register.filter
def com_descricao(campo):
    """Desenha o campo apontando para os textos de ajuda e de erro que _campo.html mostra (WCAG 1.3.1 e 3.3.1)."""
    ids = [f"{campo.auto_id}_helptext"] if campo.help_text else []
    ids += [f"{campo.auto_id}_erro"] if campo.errors else []
    return campo.as_widget(attrs={"aria-describedby": " ".join(ids)} if ids else None)
