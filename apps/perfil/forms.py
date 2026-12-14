import io, uuid
from django import forms
from django.core.files.base import ContentFile
from PIL import Image, ImageOps
from .models import Perfil

class PerfilForm(forms.ModelForm):
    nome = forms.CharField(label="Nome completo", max_length=150, required=False)
    nova_foto = forms.ImageField(label="Nova foto (JPG, PNG ou WebP, até 5 MB)", required=False)
    pos_x = forms.IntegerField(label="Recorte: horizontal", min_value=0, max_value=100, initial=50, required=False, widget=forms.NumberInput(attrs={"type": "range"}))
    pos_y = forms.IntegerField(label="Recorte: vertical", min_value=0, max_value=100, initial=50, required=False, widget=forms.NumberInput(attrs={"type": "range"}))
    remover_foto = forms.BooleanField(label="Remover foto atual", required=False)

    class Meta:
        model = Perfil
        # Minimização de dados (LGPD, art. 6º, III): a data de nascimento não é pedida,
        # pois nada no portal a usa e há menores entre os jogadores.
        fields = ["apelido", "biografia", "publico", "mostrar_foto"]
        help_texts = {
            "biografia": "Não escreva telefone, endereço, escola ou outros dados pessoais.",
            "publico": "Qualquer pessoa com o seu link poderá ver apelido, nível e biografia.",
            "mostrar_foto": "Só vale se o perfil for público.",
        }

    def clean_nova_foto(self):
        f = self.cleaned_data.get("nova_foto")
        if f and (f.size > 5 * 1024 * 1024 or f.image.format not in {"JPEG", "PNG", "WEBP"}):
            raise forms.ValidationError("Envie JPG, PNG ou WebP de até 5 MB.")
        return f

    def save(self):
        p, d = super().save(commit=False), self.cleaned_data
        antiga = p.foto.name
        if d.get("remover_foto"):
            p.foto = ""
        if f := d.get("nova_foto"):
            f.seek(0)
            img = ImageOps.exif_transpose(Image.open(f)).convert("RGB")
            centro = tuple((50 if d.get(k) is None else d[k]) / 100 for k in ("pos_x", "pos_y"))
            out = io.BytesIO()
            ImageOps.fit(img, (512, 512), centering=centro).save(out, "WEBP")  # recodifica e remove EXIF
            p.foto.save(f"{uuid.uuid4().hex}.webp", ContentFile(out.getvalue()), save=False)
        p.save()
        if antiga and antiga != p.foto.name:
            p.foto.storage.delete(antiga)
        p.usuario.first_name, p.usuario.last_name = d["nome"][:150], ""
        p.usuario.save(update_fields=["first_name", "last_name"])
        return p
