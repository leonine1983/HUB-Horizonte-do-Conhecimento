"""HUB-003, regra R7: lista contas sem uso há muito tempo. SÓ LISTA: não apaga, não altera e não avisa ninguém.

Uso: python manage.py contas_inativas [--meses 24]
"""
from datetime import timedelta

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError
from django.db.models import Max
from django.utils import timezone


def inativas(meses, agora=None):
    """[(id, última atividade)] das contas fora da equipe sem cadastro, login ou save desde o limite."""
    limite = (agora or timezone.now()) - timedelta(days=meses * 365 // 12)
    contas = (get_user_model().objects.filter(is_staff=False, is_superuser=False, date_joined__lt=limite)
              .annotate(ultimo_save=Max("saves__atualizado")).order_by("pk"))
    # A sessão dura dias: quem continua jogando pode ter login antigo, por isso o save também conta.
    usos = ((u.pk, max(d for d in (u.date_joined, u.last_login, u.ultimo_save) if d)) for u in contas.iterator())
    return [(pk, uso) for pk, uso in usos if uso < limite]


class Command(BaseCommand):
    help = "Lista (sem apagar) as contas sem uso há N meses."

    def add_arguments(self, parser):
        parser.add_argument("--meses", type=int, default=24)

    def handle(self, *args, meses, **options):
        if meses < 1:
            raise CommandError("--meses precisa ser 1 ou mais.")
        achadas = inativas(meses)
        for pk, uso in achadas:  # só o número da conta: sem nome nem e-mail no terminal ou em logs
            self.stdout.write(f"{pk}\t{uso:%Y-%m-%d}")
        self.stdout.write(f"{len(achadas)} conta(s) sem uso há {meses} meses. Nada foi apagado.")
