from django.conf import settings
from django.db import models


class SaveJogo(models.Model):
    """Uma chave de save do jogo (equivalente a uma entrada do localStorage) de um usuário."""
    usuario = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="saves")
    chave = models.CharField(max_length=200)
    valor = models.TextField(null=True)  # None = apagado (mantém a versão)
    versao = models.PositiveIntegerField(default=0)
    origem = models.CharField(max_length=40, blank=True)  # aparelho que gravou por último
    atualizado = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [models.UniqueConstraint(fields=["usuario", "chave"], name="save_unico_por_usuario")]
