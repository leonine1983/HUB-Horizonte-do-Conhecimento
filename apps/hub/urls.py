from django.urls import path

from . import saves, views

app_name = "hub"

urlpatterns = [
    path("", views.jogo, name="jogo"),
    path("save/", saves.salvar, name="salvar"),
    path("assets/audio/<slug:nome>.mp3", views.audio),
]
