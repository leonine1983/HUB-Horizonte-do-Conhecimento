# Atalho instalável: Android, iPhone, Windows e Quest

Página para o usuário: `https://horizonte-conhecimento.cauans.solutions.icu/instalar/` (QR Code, passo a passo por aparelho, botão "Instalar atalho" quando o navegador permitir).
Prévia em arquivo único: `previa/instalar.html` (visual apenas: sem manifesto, sem service worker, não instala).

## Como funciona
É o mesmo PWA do Quest (`docs/ATALHO-QUEST.md`): `/manifest-horizonte.webmanifest`, `/sw-horizonte.js` (sem cache), ícones 192/512/maskable. A novidade é a página `/instalar/`, o ícone `apple-touch-icon-180.png` e as tags `apple-*` (iPhone).

| Aparelho | Como instala | Observação |
|---|---|---|
| Android | Chrome: botão da página ou menu ⋮ → Instalar app. Samsung Internet e Firefox: menu do navegador | Chrome cria um app de verdade (WebAPK). APK próprio só se a escola quiser distribuir fora da loja |
| iPhone/iPad | Safari: Compartilhar → Adicionar à Tela de Início | Não existe botão automático no iOS. Navegadores embutidos (WhatsApp, Instagram) não oferecem a opção |
| Windows | Edge/Chrome: ícone de instalar na barra ou menu → Instalar como app | Firefox desktop não instala sites. Mac/Linux: igual, com Chrome/Edge |
| Quest | `/quest/` | Caminhos 1–3 do documento do Quest |

## Integração (3 passos)
1. Copiar os arquivos do patch para o projeto, mantendo as pastas (o patch inclui os arquivos do atalho do Quest).
2. Em `config/urls.py`, acrescentar as 5 rotas de `config/urls_pwa_trecho.txt` **antes** do `include("apps.site_publico.urls")`.
3. `python manage.py test apps.hub.tests.test_pwa apps.hub.tests.test_pwa_instalar`; no deploy, `collectstatic` como sempre.

Sem mudança na CSP (a página não tem `<script>` inline). Regerar ícone/QR: `python tools/gerar_pwa_quest.py && python tools/gerar_pwa_instalar.py [URL_BASE]`; prévia: `python tools/gerar_previa_instalar.py`.

## Comportamento do JS (`instalar.js`)
- Detecta Quest → iPhone/iPad → Android → Windows (outros = cartão do Windows) e destaca o cartão no topo.
- Já instalado (modo standalone) e sem `?ficar=1`: vai direto ao jogo. Motivo: o iPhone pode gravar a página aberta, não o `start_url` do manifesto.
- Sem JS, os quatro cartões aparecem todos.

## APK Android (opcional)
`tools/quest/gerar_apk.sh` serve também para celulares: no assistente do Bubblewrap **não** escolher "Meta Quest". Depois `DJANGO_TWA_PACKAGE` e `DJANGO_TWA_SHA256` no servidor (ver `ATALHO-QUEST.md`). Windows pela Microsoft Store (PWABuilder): não feito.

## Provado × não provado
- Provado: 12 testes de PWA OK (Django 5.2.20, projeto mínimo, CSP em `enforce`); ícone Apple 180×180 válido; JS passa `node --check`; detecção testada em Node com 8 cenários (iPhone, iPad com UA de Mac, Android, Quest, Windows, Mac, instalado, `?ficar=1`).
- NÃO provado: instalação em aparelhos reais; aparência da página em navegador (não havia Chromium); nomes exatos dos menus (mudam entre versões); redirecionamento do iPhone instalado; `manage.py test` do projeto completo.
