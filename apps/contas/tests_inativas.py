from datetime import timedelta
from io import StringIO

from django.contrib.auth import get_user_model
from django.core.management import CommandError, call_command
from django.test import TestCase
from django.utils import timezone

from apps.hub.models import SaveJogo


class ContasInativasTests(TestCase):
    def _conta(self, nome, dias, **extra):
        antes = timezone.now() - timedelta(days=dias)
        return get_user_model().objects.create_user(nome, email=f"{nome}@exemplo.com", date_joined=antes, **extra)

    def test_lista_so_as_sem_uso_e_nao_apaga_nada(self):
        velha = self._conta("velha", 900)
        self._conta("nova", 10)
        self._conta("equipe", 900, is_staff=True)
        self._conta("logou", 900, last_login=timezone.now())
        joga = self._conta("joga", 900)
        SaveJogo.objects.create(usuario=joga, chave="k", valor="1")  # save recente, sem login novo
        total = get_user_model().objects.count()
        saida = StringIO()
        call_command("contas_inativas", stdout=saida)
        linhas = saida.getvalue().splitlines()
        self.assertEqual([l.split("\t")[0] for l in linhas[:-1]], [str(velha.pk)])
        self.assertIn("1 conta(s)", linhas[-1])
        self.assertNotIn("velha", saida.getvalue())  # sem nome nem e-mail
        self.assertEqual(get_user_model().objects.count(), total)

    def test_save_antigo_nao_conta_como_uso(self):
        u = self._conta("parada", 900)
        SaveJogo.objects.create(usuario=u, chave="k", valor="1")
        SaveJogo.objects.update(atualizado=timezone.now() - timedelta(days=800))
        saida = StringIO()
        call_command("contas_inativas", stdout=saida)
        self.assertIn(f"{u.pk}\t", saida.getvalue())

    def test_prazo_invalido(self):
        with self.assertRaises(CommandError):
            call_command("contas_inativas", meses=0)
