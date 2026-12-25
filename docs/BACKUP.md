# Backup

`tools/backup.py` copia o banco (SQLite ou PostgreSQL) e as mídias e cifra com AES-256 (`gpg`). Guarda 30 diários e 12 mensais. Requer um servidor Linux com `gpg` e agendamento; **confirme que a sua hospedagem oferece isso**.

## Instalar (VPS com systemd)
1. Criar a senha: `python3 -c "import secrets;print(secrets.token_urlsafe(48))" > /etc/horizonte-backup.senha`, com `chmod 600` e dono `horizonte`.
2. **Guarde uma cópia da senha fora do servidor.** Sem ela o backup não abre.
3. Preencher em `/etc/horizonte.env`: `DJANGO_MEDIA_ROOT`, `HUB_BACKUP_DIR`, `HUB_BACKUP_SENHA_ARQUIVO` e o banco em uso: `DATABASE_URL` (PostgreSQL) ou `DJANGO_DB_PATH` (SQLite). Com `DATABASE_URL`, o SQLite não é copiado.
4. Copiar os dois arquivos `deploy/horizonte-backup.*` para `/etc/systemd/system/` e ativar o `.timer`.
5. Rodar uma vez (`systemctl start horizonte-backup`) e conferir o log.

Com PostgreSQL, o servidor precisa de `pg_dump` e `pg_restore` da **mesma versão principal** do banco (ex.: cliente 16 para servidor 16) e precisa alcançar o banco pela rede. Um `pg_dump` mais novo cria o backup sem erro, mas a restauração no servidor antigo falha (`unrecognized configuration parameter`).
No `docker-compose.yml` atual o serviço `postgres` não publica porta, então o backup rodando fora do compose **não o alcança**; esse arranjo ainda não é coberto.

## Restaurar
Num shell comum as variáveis do systemd não existem; carregue-as e use o Python do site (3.12 ou mais novo):
```
cd /srv/horizonte_conhecimento
set -a; . /etc/horizonte.env; set +a
.venv/bin/python tools/backup.py restaurar ARQUIVO PASTA_VAZIA
```
Com o site parado, copie `media/` para o caminho de produção e restaure o banco conforme o que veio no pacote:

- **`db.sqlite3`:** copie para `DJANGO_DB_PATH`.
- **`db.dump` (PostgreSQL):** restaure num banco **vazio**, nunca sobre o que está em uso. A senha é pedida no terminal:
  ```
  createdb -h SERVIDOR -U USUARIO -W horizonte_restaurado
  pg_restore -h SERVIDOR -U USUARIO -W --no-owner --exit-on-error -d horizonte_restaurado PASTA_VAZIA/db.dump
  ```
  Confira os dados e só então aponte a `DATABASE_URL` para o banco restaurado.
Atenção: um backup antigo traz de volta contas apagadas depois dele. Antes de religar o site, apague-as de novo.

## Ainda falta
Cópia automática para fora do servidor, alerta de falha e um ensaio de restauração no servidor real (meta: 4 h).
