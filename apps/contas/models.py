from django.conf import settings
from django.db import models


class AceiteTermos(models.Model):
    """Registro de que a pessoa aceitou as regras/privacidade (e a ciência do responsável, se menor)."""

    usuario = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="aceites")
    versao = models.CharField(max_length=40)
    aceito_em = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-aceito_em"]
        constraints = [models.UniqueConstraint(fields=["usuario", "versao"], name="aceite_unico_por_versao")]

    def __str__(self):
        return f"{self.usuario_id} aceitou {self.versao}"


class RegistroRemocao(models.Model):
    """Auditoria das contas removidas. Sem dados pessoais legíveis: só o id antigo e um HMAC do e-mail."""

    removido_id = models.PositiveBigIntegerField()
    email_hash = models.CharField(max_length=64)
    removido_por = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, on_delete=models.SET_NULL, related_name="remocoes_feitas")
    motivo = models.CharField(max_length=200, blank=True)
    removido_em = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-removido_em"]

    def __str__(self):
        return f"conta {self.removido_id} removida em {self.removido_em:%Y-%m-%d}"
