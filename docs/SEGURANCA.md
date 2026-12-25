# SEGURANÇA — HUB · Horizonte do Conhecimento

Estado verificado em **2026-12-08** (ciclo HOME-E10). Não é garantia de segurança absoluta: é o registro do que foi **conferido** e do que **não foi**.

## 1. Verificações executadas
| Verificação | Resultado |
|---|---|
| `manage.py check --deploy` com `DJANGO_DEBUG=0`, `DJANGO_SECRET_KEY` aleatória, `DJANGO_HTTPS=1`, `DJANGO_HSTS_SECONDS=31536000`, `DJANGO_CSP=enforce` | **2 avisos**: `security.W005` (HSTS includeSubDomains) e `security.W021` (HSTS preload). São **decisões conscientes**: só ativar se *todos* os subdomínios forem exclusivamente HTTPS e se houver intenção de entrar na lista de preload (difícil de reverter). Nenhum outro aviso. |
| Mesmo comando **sem** `DJANGO_HTTPS=1` | 3 avisos esperados (W004 HSTS, W008 redirect SSL, W016 cookie CSRF seguro): desaparecem com HTTPS ligado. Não rodar em produção sem `DJANGO_HTTPS=1` após o TLS validado. |
| `pip-audit -r requirements.txt` | "No known vulnerabilities found" (base de vulnerabilidades consultada na data). Refazer periodicamente. |
| Varredura de segredos nos arquivos versionados (exclui jogo e dados gerados) | Nenhum segredo literal. Senha de e-mail só via `DJANGO_EMAIL_PASSWORD`. |
| `.gitignore` | Ignora `.env`, `*.env`, `/etc/horizonte.env`, `db.sqlite3`, `staticfiles/`, `node_modules/`. |
| `settings.py` | `SECRET_KEY` padrão de desenvolvimento **lança `RuntimeError`** se `DEBUG=0`. |
| CSP | Home e Sobre em modo **enforce**: 0 erros de console e 0 violações nas execuções de 2026-12-08 (48 verificações da Home). |

## 2. Controles existentes (por leitura de código e testes)
- Formulário de contato (`/sobre/`): CSRF, honeypot, token com tempo mínimo/máximo, limite por IP (guardado só como hash), validação de entradas; contatos vazios por padrão (formulário inativo sem `DJANGO_CONTATO_DESTINO`).
- Links externos validados (`https`, sem credenciais, sem caracteres perigosos) em `config/contato.py`.
- Static com WhiteNoise; HSTS/HTTPS/cookies seguros ligados por `DJANGO_HTTPS=1`.

## 3. Arquivo de ambiente
A skill pede `.env.example`. Neste repositório o equivalente é **`deploy/env.example`** (usado por `docs/DEPLOY.md` → `/etc/horizonte.env`). Decisão: manter um único modelo, sem duplicar. Se preferir `.env.example` na raiz, é um `cp`.

## 4. Não verificado / riscos abertos
- Sem testes de penetração, sem revisão de logs em produção, sem verificação de cabeçalhos num servidor real (nginx/TLS).
- **Não há models de jogador, login, progresso nem recompensas**: não existe superfície de autenticação para auditar. Quando existirem, a skill exige validação no servidor (nunca confiar no cliente para recompensas/resultados).
- CDNs no jogo: duas dependências de `BufferGeometryUtils` falham sem rede (R11); vendorizar elimina chamadas externas.
- Dependências JS do e2e (`testes_e2e/package.json`): `npm i` reportou 0 vulnerabilidades em 2026-12-08.
- HSTS: começar com 3600 s e subir só após dias sem problema.

## 5. Revisão de 2026-12-24 (por leitura de código)
As seções 1–4 são de 2026-12-08 e a frase "não há models de jogador/login" está **superada**.
- ~~Diagnóstico WebSocket envia nomes de usuário a todas as contas conectadas (HUB-005).~~ Corrigido em 2026-12-25: o canal aceita só contas da equipe (`is_staff`).
- Perfil público opcional exibe biografia livre sem moderação (HUB-003).
- `tools/backup.py` não cobre PostgreSQL (HUB-004).
- Nenhum limite próprio de tentativas configurado para `/gestao/admin/`; o cache é local por processo (HUB-002).
- `DJANGO_DEBUG` tem padrão `1`; conferir no servidor (HUB-002).
