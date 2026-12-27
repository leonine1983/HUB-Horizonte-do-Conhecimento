from django.urls import path

from . import views

urlpatterns = [
    path("", views.jogo_modular, name="jogo_modular"),
    path("assets/audio/<slug:nome>.mp3", views.audio),
]
