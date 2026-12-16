"""Consumidor de diagnóstico da Etapa 1: prova conexão, autenticação e autorização.

Não carrega estado de jogo. O protocolo versionado (campo ``v``) das partidas é definido na Etapa 3.
Códigos de fechamento: 4401 sem login, 4403 conta sem o aceite da versão atual dos termos,
4400 mensagem inválida (não JSON, grande demais ou tipo desconhecido).
"""
import json

from channels.db import database_sync_to_async
from channels.generic.websocket import AsyncWebsocketConsumer
from django.conf import settings

VERSAO_PROTOCOLO = 1
TAMANHO_MAXIMO = 2048  # bytes por mensagem recebida
GRUPO = "mp_diagnostico"


@database_sync_to_async
def _tem_aceite(usuario):
    """Mesma regra de apps.contas.aceite.exige_aceite (equipe isenta; desligada sem DJANGO_EXIGIR_ACEITE)."""
    if not settings.EXIGIR_ACEITE or usuario.is_staff:
        return True
    return usuario.aceites.filter(versao=settings.TERMOS_VERSAO).exists()


class DiagnosticoConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        usuario = self.scope.get("user")
        if usuario is None or not usuario.is_authenticated or not usuario.is_active:
            await self.close(code=4401)
            return
        if not await _tem_aceite(usuario):
            await self.close(code=4403)
            return
        self.usuario_id = usuario.pk
        self.apelido = usuario.get_username()
        await self.channel_layer.group_add(GRUPO, self.channel_name)
        await self.accept()
        await self._enviar("boas_vindas", usuario=self.apelido)
        await self.channel_layer.group_send(GRUPO, {"type": "evento.presenca", "tipo": "entrou", "usuario": self.apelido})

    async def disconnect(self, code):
        if getattr(self, "usuario_id", None) is None:
            return
        await self.channel_layer.group_discard(GRUPO, self.channel_name)
        await self.channel_layer.group_send(GRUPO, {"type": "evento.presenca", "tipo": "saiu", "usuario": self.apelido})

    async def receive(self, text_data=None, bytes_data=None):
        if text_data is None or len(text_data.encode("utf-8")) > TAMANHO_MAXIMO:
            await self.close(code=4400)
            return
        try:
            msg = json.loads(text_data)
        except ValueError:
            await self.close(code=4400)
            return
        if not isinstance(msg, dict) or msg.get("v") != VERSAO_PROTOCOLO or msg.get("tipo") != "ping":
            await self.close(code=4400)
            return
        await self._enviar("pong")

    async def evento_presenca(self, evento):
        await self._enviar(evento["tipo"], usuario=evento["usuario"])

    async def _enviar(self, tipo, **dados):
        await self.send(text_data=json.dumps({"v": VERSAO_PROTOCOLO, "tipo": tipo, **dados}, ensure_ascii=False))
