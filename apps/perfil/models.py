import json
import uuid
from django.conf import settings
from django.db import models
from django.db.models.signals import post_delete
from django.dispatch import receiver
from django.utils.functional import cached_property
from apps.hub.models import SaveJogo
from . import catalogo

class Avatar(models.Model):
    CATEGORIAS = [(c, c) for c in ("Guerreiros", "Magos", "Arqueiros", "Exploradores", "Especiais", "Lendários")]
    nome = models.CharField(max_length=60)
    categoria = models.CharField(max_length=20, choices=CATEGORIAS)
    imagem = models.ImageField(upload_to="avatares/")
    nivel_necessario = models.PositiveIntegerField(default=1)
    ativo = models.BooleanField(default=True)

    def __str__(self):
        return self.nome

class Perfil(models.Model):
    usuario = models.OneToOneField(settings.AUTH_USER_MODEL, models.CASCADE, related_name="perfil")
    codigo = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    apelido = models.CharField(max_length=30, blank=True)
    biografia = models.TextField(max_length=300, blank=True)
    nascimento = models.DateField("data de nascimento", null=True, blank=True)
    foto = models.ImageField(upload_to="fotos/", blank=True)
    avatar = models.ForeignKey(Avatar, models.SET_NULL, null=True, blank=True)
    publico = models.BooleanField("perfil público", default=False)
    mostrar_foto = models.BooleanField("mostrar minha foto no perfil público", default=False)
    # Progressão: lida do save da conta; nunca entra em formulário.
    @cached_property
    def progresso(self):
        s = SaveJogo.objects.filter(usuario=self.usuario, chave="zonas_conhecimento_save_v2").first()
        try:
            d = json.loads(s.valor)
            return d if isinstance(d, dict) else {}
        except (AttributeError, TypeError, ValueError):
            return {}

    def _num(self, chave, padrao=0):
        v = self.progresso.get(chave)
        return int(v) if isinstance(v, (int, float)) and 0 <= v < 10**12 else padrao

    @property
    def nivel(self):
        return self._num("nivel", 1)

    @property
    def xp(self):
        return self._num("xp")

    @property
    def estrelas(self):
        return self._num("estrelas")

    @property
    def medalhas(self):
        c = self.progresso.get("conquistasDesbloqueadas")
        feitas = {x for x in c if isinstance(x, str)} if isinstance(c, list) else set()
        return [{**item, "feita": item["id"] in feitas} for item in catalogo.conquistas()]

    @property
    def conquistas(self):
        return sum(m["feita"] for m in self.medalhas)

@receiver(post_delete, sender=Perfil)
def apagar_foto(sender, instance, **kwargs):
    if instance.foto:
        instance.foto.delete(save=False)
