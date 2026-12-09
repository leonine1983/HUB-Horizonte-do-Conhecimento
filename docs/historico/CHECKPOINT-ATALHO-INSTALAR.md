# CHECKPOINT DE CONTINUIDADE — ATALHO MULTIPLATAFORMA (/instalar/)

## 0. Identificação
Etapa paralela à 6 (M8+, itens 35–36 do HUB v34) · concluída (código) / validação em aparelhos pendente · Anterior: item 35 (atalho Quest) · Próxima: Etapa 6, corte 16 (não alterada) · Risco de limite: não

## 1. Resumo do projeto
Horizonte do Conhecimento: jogo 3D (Three.js r185) migrado para Django 5.2 + portal. Rotas `/` portal, `/jogo/` original imutável, `/jogo-modular/` gerado. Etapa 6 (modularização) em andamento, ~43 %. Este checkpoint cobre só o atalho instalável (PWA).

## 2. Decisões
PWA único (manifesto + SW sem cache, módulos sem hash) para todas as plataformas. `/quest/` mantida; `/instalar/` nova. iPhone: sem botão, passo a passo + `apple-touch-icon-180` + tags `apple-*`. Instalado → redireciona ao jogo (`?ficar=1` evita). Sem `<script>` inline (CSP `script-src 'self'`). Android usa WebAPK do Chrome; APK só opcional. `.url` do Windows descartado (navegadores avisam em downloads `.url`).

## 3. Funcionalidades
Página `/instalar/` com 4 cartões (Android, iPhone, Windows, Quest), QR, copiar link, botão Instalar (`beforeinstallprompt`), detecção de aparelho; manifesto com `prefer_related_applications:false`.

## 4. Arquivos
Novos: `templates/pwa/instalar.html`, `static/portal/js/instalar.js`, `static/portal/img/pwa/{apple-touch-icon-180.png,qr-instalar.svg}`, `tools/{gerar_pwa_instalar,gerar_previa_instalar}.py`, `apps/hub/tests/test_pwa_instalar.py`, `docs/{ATALHO-INSTALAR,HUB-ITEM-36}.md`, `previa/instalar.html`. Alterados: `config/pwa.py`, `config/urls_pwa_trecho.txt`, `MIGRACAO-STATUS.md` (v34), `CHANGELOG.md`. Mantidos do item 35: `config/sw_horizonte.js`, ícones, `instalar_quest.html`, `test_pwa.py`.

## 5. Código crítico
`config/pwa.py`: `pagina_instalar` (template `pwa/instalar.html`, contexto `url_pagina`, `url_jogo`). `instalar.js`: `detectar()` (Quest antes de Android, pois o Quest também diz Android) e redirecionamento standalone. Ids exigidos pelo JS/testes: `p-android`, `p-iphone`, `p-windows`, `p-quest`, `grade-plataformas`, `abrir-jogo`, `btn-instalar`, `btn-copiar`, `link-instalar`, `aviso-plataforma`, `aviso-instalado`.

## 6. Pendências
Alta: copiar patch, acrescentar a rota `instalar/`, rodar `manage.py test` completo, deploy. Média: validar em Android, iPhone e Windows reais; decidir `PWA_START_URL`. Baixa: APK Android; Microsoft Store (PWABuilder); ligar `/instalar/` ao menu do portal.

## 7. Bugs/riscos
Redirecionamento do iPhone instalado e nomes de menus não verificados. Se o iOS gravar `/instalar/` e o redirecionamento falhar, o usuário vê a página; abrir o jogo e adicionar de lá. Não havia navegador para renderizar a página.

## 8. Próxima etapa
Aplicar o patch, rodar `python manage.py test apps.hub.tests.test_pwa apps.hub.tests.test_pwa_instalar`, abrir `/instalar/` em cada aparelho e registrar o resultado no HUB. Depois voltar à Etapa 6 (corte 16). Não alterar `/jogo/`, o gerador do jogo nem a CSP.

## 9. Prompt de retomada
> Continue o Horizonte do Conhecimento (Django 5.2). O atalho PWA está em `config/pwa.py`, `config/sw_horizonte.js`, `templates/pwa/{instalar,instalar_quest}.html`, `static/portal/{js,img/pwa}`; rotas `/instalar/` e `/quest/` (ver `config/urls_pwa_trecho.txt`). Falta validar em aparelhos reais (ver `docs/ATALHO-INSTALAR.md`). Depois retome a Etapa 6 no corte 16 conforme `MIGRACAO-STATUS.md` v34, sem alterar `/jogo/`.

## 10. Memória de desenvolvimento
`/bin/sh` não expande `{a,b}`: usar `bash -c`. O Quest tem "Android" no User-Agent. iPad moderno se apresenta como Mac (`maxTouchPoints > 1`). Sem Chromium na sessão: testar lógica do JS em Node com stubs.

## 11. HUB atualizado
`MIGRACAO-STATUS.md` v34 (itens 35 e 36, pendência média do atalho, rotas no bloco estruturado).

## 12. Declaração
HUB atualizado: sim · Checkpoint gerado: sim · Prompt de retomada: sim · Risco imediato de limite: não · Pronto para novo chat: sim
