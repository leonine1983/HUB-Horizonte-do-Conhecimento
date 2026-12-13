from django.contrib import messages
from django.contrib.auth.decorators import login_required
from django.http import FileResponse, Http404
from django.shortcuts import get_object_or_404, redirect, render
from django.views.decorators.http import require_POST
from .forms import PerfilForm
from .models import Avatar, Perfil, registrar_marcos

def _meu(request):
    return Perfil.objects.get_or_create(usuario=request.user)[0]

@login_required
def meu_perfil(request):
    p = _meu(request)
    form = PerfilForm(request.POST or None, request.FILES or None, instance=p, initial={"nome": request.user.get_full_name()})
    if request.method == "POST" and form.is_valid():
        form.save()
        messages.success(request, "Perfil salvo.")
        return redirect("perfil:meu")
    p = _meu(request)
    registrar_marcos(request.user)  # saves anteriores a esta versão
    return render(request, "perfil/meu.html", {"p": p, "form": form, "avatares": Avatar.objects.filter(ativo=True).order_by("categoria", "nivel_necessario")})

@login_required
@require_POST
def escolher_avatar(request, pk):
    p = _meu(request)
    a = get_object_or_404(Avatar, pk=pk, ativo=True)
    if p.nivel < a.nivel_necessario:
        messages.error(request, f"Este avatar exige o nível {a.nivel_necessario}.")
    else:
        p.avatar = a
        p.save(update_fields=["avatar"])
        messages.success(request, "Avatar escolhido.")
    return redirect("perfil:meu")

def _visivel(request, codigo):
    p = get_object_or_404(Perfil, codigo=codigo)
    if p.usuario != request.user and not p.publico:
        raise Http404
    return p

def publico(request, codigo):
    return render(request, "perfil/publico.html", {"p": _visivel(request, codigo)})

def foto(request, codigo):
    p = _visivel(request, codigo)
    if not p.foto or (p.usuario != request.user and not p.mostrar_foto):
        raise Http404
    r = FileResponse(p.foto.open("rb"), content_type="image/webp")
    r["Cache-Control"] = "private, no-store"
    return r

@login_required
def imagem_avatar(request, pk):
    return FileResponse(get_object_or_404(Avatar, pk=pk).imagem.open("rb"))
