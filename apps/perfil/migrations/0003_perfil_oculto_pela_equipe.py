from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [("perfil", "0002_marco")]

    operations = [
        migrations.AddField(
            model_name="perfil",
            name="oculto_pela_equipe",
            field=models.BooleanField(default=False, verbose_name="oculto pela equipe"),
        ),
    ]
