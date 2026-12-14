from django.urls import path

from . import seo, views

app_name = "site_publico"

urlpatterns = [
    path("", views.inicio, name="inicio"),
    path("sobre/", views.sobre, name="sobre"),
    path("privacidade/", views.privacidade, name="privacidade"),
    path("regras/", views.regras, name="regras"),
    path("robots.txt", seo.robots, name="robots"),
    path("sitemap.xml", seo.sitemap, name="sitemap"),
]
