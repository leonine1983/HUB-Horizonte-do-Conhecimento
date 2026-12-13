from django.urls import path

from . import views

app_name = "gestao"
urlpatterns = [
    path("contas/", views.lista, name="lista"),
    path("contas/<int:pk>/remover/", views.remover, name="remover"),
]
