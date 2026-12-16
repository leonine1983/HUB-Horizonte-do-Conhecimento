"""Rotas WebSocket do multiplayer. A Etapa 1 só expõe o canal de diagnóstico."""
from django.urls import path

from .consumers import DiagnosticoConsumer

websocket_urlpatterns = [
    path("ws/multiplayer/diagnostico/", DiagnosticoConsumer.as_asgi()),
]
