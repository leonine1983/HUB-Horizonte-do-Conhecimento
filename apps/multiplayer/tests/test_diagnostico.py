"""Etapa 1: duas contas da equipe conectadas; anônimo, conta comum, origem estranha e mensagem inválida recusados.

Passa pelo ``config.asgi.application`` inteiro (origem, sessão e roteamento), não só pelo consumidor.
"""
import json

from asgiref.sync import sync_to_async
from channels.testing import WebsocketCommunicator
from django.conf import settings
from django.contrib.auth import get_user_model
from django.test import Client, TransactionTestCase

from config.asgi import application

CAMINHO = "/ws/multiplayer/diagnostico/"


def _criar_usuario(nome, **extra):
    extra.setdefault("is_staff", True)
    return get_user_model().objects.create_user(username=nome, password="x" * 12, **extra)


def _cookie_de(usuario):
    c = Client()
    c.force_login(usuario)
    return f"{settings.SESSION_COOKIE_NAME}={c.cookies[settings.SESSION_COOKIE_NAME].value}".encode()


async def _comunicador(usuario=None, origem=b"http://testserver"):
    headers = []
    if origem is not None:
        headers.append((b"origin", origem))
    if usuario is not None:
        headers.append((b"cookie", await sync_to_async(_cookie_de)(usuario)))
    return WebsocketCommunicator(application, CAMINHO, headers=headers)


async def _receber(comunicador):
    return json.loads(await comunicador.receive_from(timeout=3))


class DiagnosticoTest(TransactionTestCase):
    async def test_dois_clientes_autenticados_conectam_e_se_veem(self):
        ana = await sync_to_async(_criar_usuario)("ana")
        beto = await sync_to_async(_criar_usuario)("beto")
        a = await _comunicador(ana)
        b = await _comunicador(beto)
        try:
            ok_a, _ = await a.connect()
            self.assertTrue(ok_a)
            self.assertEqual(await _receber(a), {"v": 1, "tipo": "boas_vindas", "usuario": "ana"})
            self.assertEqual(await _receber(a), {"v": 1, "tipo": "entrou", "usuario": "ana"})
            ok_b, _ = await b.connect()
            self.assertTrue(ok_b)
            self.assertEqual((await _receber(b))["tipo"], "boas_vindas")
            # ana é avisada de que beto entrou
            self.assertEqual(await _receber(a), {"v": 1, "tipo": "entrou", "usuario": "beto"})
            await a.send_to(text_data=json.dumps({"v": 1, "tipo": "ping"}))
            self.assertEqual(await _receber(a), {"v": 1, "tipo": "pong"})
            await b.disconnect()
            self.assertEqual(await _receber(a), {"v": 1, "tipo": "saiu", "usuario": "beto"})
        finally:
            await a.disconnect()

    async def test_anonimo_e_recusado(self):
        c = await _comunicador(None)
        ok, codigo = await c.connect()
        self.assertFalse(ok)
        self.assertEqual(codigo, 4401)

    async def test_origem_de_fora_e_recusada_mesmo_logado(self):
        ana = await sync_to_async(_criar_usuario)("ana")
        c = await _comunicador(ana, origem=b"https://site-malicioso.example")
        ok, _ = await c.connect()
        self.assertFalse(ok)

    async def test_sem_origem_e_recusada(self):
        ana = await sync_to_async(_criar_usuario)("ana")
        c = await _comunicador(ana, origem=None)
        ok, _ = await c.connect()
        self.assertFalse(ok)

    async def test_dominio_do_multiplayer_e_aceito(self):
        ana = await sync_to_async(_criar_usuario)("ana")
        c = await _comunicador(ana, origem=f"https://{settings.DOMINIO_MULTIPLAYER}".encode())
        ok, _ = await c.connect()
        try:
            self.assertTrue(ok)
        finally:
            await c.disconnect()

    async def test_conta_inativa_e_recusada(self):
        inativa = await sync_to_async(_criar_usuario)("inativa")
        cookie = await sync_to_async(_cookie_de)(inativa)
        inativa.is_active = False
        await sync_to_async(inativa.save)()
        c = WebsocketCommunicator(application, CAMINHO, headers=[(b"origin", b"http://testserver"), (b"cookie", cookie)])
        ok, codigo = await c.connect()
        self.assertFalse(ok)
        self.assertEqual(codigo, 4401)

    async def test_mensagem_invalida_fecha_a_conexao(self):
        for ruim in ("isto nao e json", json.dumps({"v": 2, "tipo": "ping"}), json.dumps({"v": 1, "tipo": "x"}),
                     json.dumps([1, 2]), json.dumps({"v": 1, "tipo": "ping", "lixo": "a" * 3000})):
            usuario = await sync_to_async(get_user_model().objects.get_or_create)(username="ana", defaults={"is_staff": True})
            c = await _comunicador(usuario[0])
            ok, _ = await c.connect()
            self.assertTrue(ok)
            await c.send_to(text_data=ruim)
            # descarta boas-vindas/entrou e espera o fechamento
            saida = None
            for _ in range(4):
                saida = await c.receive_output(timeout=3)
                if saida["type"] == "websocket.close":
                    break
            self.assertEqual(saida["type"], "websocket.close")
            self.assertEqual(saida["code"], 4400)

    async def test_conta_comum_e_recusada_e_nao_recebe_presenca(self):
        equipe = await sync_to_async(_criar_usuario)("equipe")
        comum = await sync_to_async(_criar_usuario)("aluno", is_staff=False)
        e = await _comunicador(equipe)
        c = await _comunicador(comum)
        try:
            self.assertTrue((await e.connect())[0])
            await _receber(e)  # boas_vindas
            await _receber(e)  # entrou (a própria)
            ok, codigo = await c.connect()
            self.assertFalse(ok)
            self.assertEqual(codigo, 4403)
            self.assertTrue(await e.receive_nothing(timeout=0.5))  # a tentativa não é anunciada
        finally:
            await e.disconnect()
