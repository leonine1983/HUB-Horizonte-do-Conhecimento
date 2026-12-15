# Backup

`tools/backup.py` copia o banco e as mídias e cifra com AES-256 (`gpg`). Guarda 30 diários e 12 mensais. Requer um servidor Linux com `gpg` e agendamento; **confirme que a sua hospedagem oferece isso**.

## Instalar (VPS com systemd)
1. Criar a senha: `python3 -c "import secrets;print(secrets.token_urlsafe(48))" > /etc/horizonte-backup.senha`, com `chmod 600` e dono `horizonte`.
2. **Guarde uma cópia da senha fora do servidor.** Sem ela o backup não abre.
3. Preencher em `/etc/horizonte.env`: `DJANGO_DB_PATH`, `DJANGO_MEDIA_ROOT`, `HUB_BACKUP_DIR`, `HUB_BACKUP_SENHA_ARQUIVO`.
4. Copiar os dois arquivos `deploy/horizonte-backup.*` para `/etc/systemd/system/` e ativar o `.timer`.
5. Rodar uma vez (`systemctl start horizonte-backup`) e conferir o log.

## Restaurar
Num shell comum as variáveis do systemd não existem; carregue-as e use o Python do site (3.12 ou mais novo):
```
cd /srv/horizonte_conhecimento
set -a; . /etc/horizonte.env; set +a
.venv/bin/python tools/backup.py restaurar ARQUIVO PASTA_VAZIA
```
Com o site parado, copie `db.sqlite3` e `media/` para os caminhos de produção.
Atenção: um backup antigo traz de volta contas apagadas depois dele. Antes de religar o site, apague-as de novo.

## Ainda falta
Cópia automática para fora do servidor, alerta de falha e um ensaio de restauração no servidor real (meta: 4 h).
