import json
import uuid
from django.conf import settings
from django.db import models
from django.db.models.signals import post_delete, post_save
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
    # HUB-003, R6: só a equipe altera; o dono não consegue reexibir um perfil ocultado.
    oculto_pela_equipe = models.BooleanField("oculto pela equipe", default=False)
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
    def estatisticas(self):
        d = self.progresso
        def n(v):
            return int(v) if isinstance(v, (int, float)) and 0 <= v < 10**12 else 0
        errantes, masmorras = d.get("errantesDerrotados"), d.get("dungeonsConcluidas")
        return [
            ("Malignos derrotados", n(d.get("malignosDerrotadosTotal"))),
            ("Errantes derrotados", n(errantes.get("total")) if isinstance(errantes, dict) else 0),
            ("Vitórias sobre o Dragão Ancião", n(d.get("dragaoAnciaoDerrotadoVezes"))),
            ("Vitórias sobre Obscuron", n(d.get("obscuronDerrotadoVezes"))),
            ("Moedas coletadas", n(d.get("moedasTotalColetadas"))),
            ("Masmorras concluídas", len(masmorras) if isinstance(masmorras, list) else 0),
        ]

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

class Marco(models.Model):
    """Acontecimento da jornada, datado pelo servidor quando o save chega."""
    usuario = models.ForeignKey(settings.AUTH_USER_MODEL, models.CASCADE, related_name="marcos")
    codigo = models.CharField(max_length=60)
    titulo = models.CharField(max_length=120)
    registrado_em = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-registrado_em", "-pk"]
        constraints = [models.UniqueConstraint(fields=["usuario", "codigo"], name="marco_unico")]

def registrar_marcos(usuario):
    p = Perfil(usuario=usuario)  # só leitura do save; não grava perfil
    novos = [(f"conquista:{m['id']}", f"Conquista: {m['nome']}") for m in p.medalhas if m["feita"]]
    if p.nivel >= 5:
        n = min(p.nivel // 5 * 5, 1000)
        novos.append((f"nivel:{n}", f"Alcançou o nível {n}"))
    Marco.objects.bulk_create([Marco(usuario=usuario, codigo=c, titulo=t) for c, t in novos], ignore_conflicts=True)

@receiver(post_save, sender=SaveJogo)
def marcar_jornada(sender, instance, **kwargs):
    if instance.chave == "zonas_conhecimento_save_v2":
        registrar_marcos(instance.usuario)
