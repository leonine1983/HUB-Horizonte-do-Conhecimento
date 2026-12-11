from django.urls import include, path

from . import pwa

urlpatterns = [
    # Atalho instalável (PWA) — itens 35–36 do HUB. Antes do include do portal.
    path("instalar/", pwa.pagina_instalar, name="instalar"),  # Android · iPhone · Windows · Quest
    path("quest/", pwa.pagina_quest, name="quest"),  # só Quest
    path("manifest-horizonte.webmanifest", pwa.manifesto, name="pwa_manifesto"),
    path("sw-horizonte.js", pwa.service_worker, name="pwa_sw"),
    path(".well-known/assetlinks.json", pwa.assetlinks, name="pwa_assetlinks"),
    path("accounts/", include("allauth.urls")),
    path("jogo/", include("apps.hub.urls")),
    path("jogo-modular/", include("apps.hub.urls_modular")),
    path("", include("apps.site_publico.urls")),
]
