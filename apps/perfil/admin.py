from django.contrib import admin

from .models import Avatar, Perfil

admin.site.register(Avatar)


@admin.register(Perfil)
class PerfilAdmin(admin.ModelAdmin):
    """Moderação (HUB-003, R6): a equipe localiza o perfil denunciado pelo código e o oculta. Nada mais é editável."""

    list_display = ("apelido", "usuario", "publico", "oculto_pela_equipe")
    list_filter = ("oculto_pela_equipe", "publico")
    search_fields = ("=codigo", "apelido", "usuario__username")
    fields = ("codigo", "usuario", "apelido", "publico", "oculto_pela_equipe")
    readonly_fields = ("codigo", "usuario", "apelido", "publico")

    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return False
