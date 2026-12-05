# Atalho do Horizonte do Conhecimento no Meta Quest (Horizon OS)

Página para o usuário: `https://horizonte-conhecimento.cauans.solutions.icu/quest/` (QR Code, 3 caminhos).
Prévia em arquivo único (sem Django): `previa/instalar-quest.html`.

## O que foi entregue
| Arquivo | Função |
|---|---|
| `config/pwa.py` | views: `/quest/`, `/manifest-horizonte.webmanifest`, `/sw-horizonte.js`, `/.well-known/assetlinks.json` |
| `config/sw_horizonte.js` | service worker mínimo: **sem cache** (os módulos do jogo não têm hash) + tela "Sem conexão" |
| `templates/pwa/instalar_quest.html`, `static/portal/js/instalar-quest.js` | página de instalação (JS externo: a CSP do site é `script-src 'self'`) |
| `static/portal/img/pwa/*` | ícones 192/512/maskable e `qr-quest.svg` (gerados por `tools/gerar_pwa_quest.py`) |
| `tools/gerar_previa_quest.py` | regenera `previa/instalar-quest.html` |
| `tools/quest/gerar_apk.sh` | Bubblewrap → APK para a Biblioteca do Quest |
| `apps/hub/tests/test_pwa.py` | 6 testes |

## Integração (3 passos)
1. Copiar os arquivos do patch para o projeto, mantendo as pastas.
2. Em `config/urls.py`, acrescentar as 4 rotas de `config/urls_pwa_trecho.txt` **antes** do `include("apps.site_publico.urls")`.
3. `python manage.py test apps.hub.tests.test_pwa`; no deploy, `collectstatic` como sempre.

Não é preciso mexer no jogo gerado (`/jogo-modular/`): a página `/quest/` é que declara o manifesto e abre o jogo pelo `start_url`. Sem mudança na CSP.
Opcional: `PWA_START_URL = "/jogo/"` em `settings.py` troca o jogo aberto pelo atalho (padrão: `/jogo-modular/`).

## Caminhos para o usuário (do mais simples ao mais "app")
1. **Favorito/página inicial no Navegador do Quest** — funciona em qualquer versão, sem instalar.
2. **Instalar como PWA** — o botão aparece se o Navegador disparar `beforeinstallprompt`; senão, menu ⋯ do Navegador. A documentação da Meta consultada não descreve esse fluxo, então **depende da versão do Horizon OS: validar no seu headset**.
3. **APK (Trusted Web Activity)** — caminho documentado pela Meta (empacotamento com Bubblewrap, opção "Meta Quest"); cria ícone na Biblioteca > Fontes desconhecidas e abre sem barra de endereço.

## APK, passo a passo
1. Deploy em HTTPS com o manifesto no ar. Máquina com Node 18+ e JDK 17: `DOMINIO=horizonte-conhecimento.cauans.solutions.icu tools/quest/gerar_apk.sh`.
2. No assistente, escolher **Meta Quest** e definir o id do pacote (ex.: `br.com.cauans.horizonte`) e a chave de assinatura (**guardar o keystore e a senha fora do Git**).
3. Pegar o SHA-256 da chave (`bubblewrap fingerprint list`) e definir no servidor: `DJANGO_TWA_PACKAGE` e `DJANGO_TWA_SHA256` (em `/etc/horizonte.env`). Reiniciar o serviço. O endereço `/.well-known/assetlinks.json` passa a listar o app (sem isso o app abre com barra de endereço).
4. Headset: ativar o modo desenvolvedor, conectar por USB e `adb install -r app-release-signed.apk` (ou SideQuest). O ícone aparece em Biblioteca → Fontes desconhecidas.
5. Para turmas: repetir o passo 4 em cada headset (ou usar o MDM/gerenciamento de dispositivos da escola, se houver).
Modo do app: **2D** abre o jogo numa janela e o jogador entra em VR pelo botão do próprio jogo; **immersive** só serve se o jogo iniciar `immersive-vr` sozinho (hoje não inicia).

## Provado × não provado
- Provado (Django 5.2.20 num projeto mínimo + Chromium): 6 testes OK; manifesto JSON válido com os ícones existentes; service worker registra no escopo `/`; `/quest/` sem erro de console, sem rolagem horizontal a 360 px e a 1100 px, sem `<script>` inline.
- NÃO provado: instalação num Quest real (botão, menus, aparência na Biblioteca); geração do APK; `manage.py test` no projeto completo (o repositório não estava nesta sessão); o QR foi gerado para o domínio de produção e não foi lido por câmera.
