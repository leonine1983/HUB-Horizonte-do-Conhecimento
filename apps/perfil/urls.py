from django.urls import path
from . import views
app_name = "perfil"
urlpatterns = [
    path("", views.meu_perfil, name="meu"),
    path("excluir/", views.excluir_conta, name="excluir"),
    path("avatar/<int:pk>/", views.escolher_avatar, name="avatar"),
    path("avatar/<int:pk>/imagem/", views.imagem_avatar, name="avatar_imagem"),
    path("<uuid:codigo>/", views.publico, name="publico"),
    path("<uuid:codigo>/foto/", views.foto, name="foto"),
]
