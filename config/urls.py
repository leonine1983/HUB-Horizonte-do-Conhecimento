from django.conf import settings
from django.contrib import admin
from django.urls import include, path

from apps.contas.aceite import aceite
from apps.contas.boas_vindas import boas_vindas
from . import pwa

urlpatterns = [
    # Atalho instalável (PWA) — itens 35–36 do HUB. Antes do include do portal.
    path("instalar/", pwa.pagina_instalar, name="instalar"),  # Android · iPhone · Windows · Quest
    path("quest/", pwa.pagina_quest, name="quest"),  # só Quest
    path("manifest-horizonte.webmanifest", pwa.manifesto, name="pwa_manifesto"),
    path("sw-horizonte.js", pwa.service_worker, name="pwa_sw"),
    path(".well-known/assetlinks.json", pwa.assetlinks, name="pwa_assetlinks"),
    path(settings.GESTAO_URL + "admin/", admin.site.urls),
    path(settings.GESTAO_URL, include("apps.contas.urls")),  # painel de gestão de contas (só equipe)
    path("accounts/boas-vindas/", boas_vindas, name="conta_boas_vindas"),
    path("accounts/aceite/", aceite, name="conta_aceite"),
    path("perfil/", include("apps.perfil.urls")),
    path("accounts/", include("allauth.urls")),
    path("jogo/", include("apps.hub.urls")),
    path("jogo-modular/", include("apps.hub.urls_modular")),
    path("", include("apps.site_publico.urls")),
]
