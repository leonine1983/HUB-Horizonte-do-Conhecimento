"""HUB-007 parte 2: outra requisição cria a mesma chave entre a leitura e a gravação.

A disputa é simulada de forma determinística: a linha concorrente é inserida logo depois
de `salvar` ler as chaves do usuário, que é a janela real entre duas transações.
"""
import json
from unittest import mock

from django.contrib.auth import get_user_model
from django.test import TestCase

from apps.hub.models import SaveJogo


class CriacaoSimultaneaTests(TestCase):
    def setUp(self):
        self.a = get_user_model().objects.create_user("a")
        self.client.force_login(self.a)

    def _salvar_em_disputa(self, valor, concorrente):
        original = SaveJogo.objects.select_for_update
        chamadas = []

        def ler_e_perder_a_corrida(*args, **kwargs):
            qs = original(*args, **kwargs)
            if chamadas:
                return qs
            chamadas.append(1)

            class Leitura:
                def filter(_, **filtros):
                    linhas = list(qs.filter(**filtros))
                    SaveJogo.objects.create(usuario=self.a, chave="k", valor=concorrente, origem="outro", versao=1)
                    return linhas

            return Leitura()

        corpo = {"usuario": self.a.pk, "origem": "x", "itens": [{"chave": "k", "valor": valor, "base": 0}]}
        with mock.patch.object(SaveJogo.objects, "select_for_update", ler_e_perder_a_corrida):
            return self.client.post("/jogo/save/", json.dumps(corpo), content_type="application/json")

    def test_valor_diferente_vira_conflito_e_nao_sobrescreve(self):
        r = self._salvar_em_disputa("meu", concorrente="deles")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.json(), {"versoes": {}, "conflitos": ["k"]})
        s = SaveJogo.objects.get()
        self.assertEqual((s.valor, s.origem, s.versao), ("deles", "outro", 1))

    def test_mesmo_valor_grava_sobre_a_linha_existente(self):
        r = self._salvar_em_disputa("igual", concorrente="igual")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.json(), {"versoes": {"k": 2}, "conflitos": []})
        self.assertEqual(SaveJogo.objects.get().versao, 2)
