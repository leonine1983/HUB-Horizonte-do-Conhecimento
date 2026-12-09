# CHECKPOINT DE CONTINUIDADE — ETAPA 4 (P1 · Portal: base e Home)

## 0. Identificação
Etapa 4 de 14 · **concluída** · Anterior: 3 (M3) · Próxima: 5 (M4 núcleo/bootstrap + AST) · Progresso estimado: 29 % · Risco de limite: não

## 1. Resumo do projeto
Migrar `HUB_ECO_E33_leve.html` (jogo 3D, Three.js, 31,4 MB, criador Rogério Cerqueira da Silva) para Django + portal institucional com SEO. Python 3.12, Django 5.2 LTS, SQLite, Playwright+Chromium (`@sparticuz/chromium`). Plano de 14 etapas em `MIGRACAO-STATUS.md`.

## 2. Decisões de arquitetura
Monólito modular; portal e jogo independentes; original imutável em `/jogo/` (`FileResponse`); versão modular **gerada** (`tools/gerar_jogo_modular.py`) em `/jogo-modular/`; save em localStorage intocado; `BufferGeometryUtils` não ligado (R11). **P1:** portal sem canonical/og:url/og:image/JSON-LD e com `noindex` até haver domínio verificado (P3); menu só com páginas existentes; sem alegações não verificadas (gratuidade, idade, pedagogia).

## 3. Funcionalidades implementadas
M2 `/jogo/`; M3 `/jogo-modular/` (Onda 0); **P1** Home em `/` com carrossel acessível (setas, botões, rotação opcional, reduced-motion, sem JS), skip-link, landmarks.

## 4. Arquivos criados/alterados (P1)
Novos: `templates/base_portal.html`, `apps/site_publico/templates/site_publico/home.html`, `apps/site_publico/tests/{__init__,test_home}.py`, `static/portal/{css/portal.css,js/carrossel.js,img/captura-menu.webp,img/captura-mundo.webp}`, `testes_e2e/{portal_carrossel,capturar_jogo,capturar_jogo_aventura}.mjs`, `docs/{RESULTADO-ETAPA-04,ACESSIBILIDADE-P1}.md`. Alterados: `apps/site_publico/{views,urls}.py`, README, CHANGELOG, MIGRACAO-STATUS (x2). Removido: `provisoria.html`. Intocados: `jogo_original/`, `apps/hub/**`, `static/jogo/**`.

## 5. Código crítico
- `static/portal/css/portal.css`: `[hidden]{display:none!important}` (obrigatório: `.botao` anulava `hidden`).
- `static/portal/js/carrossel.js`: IIFE; `js-ativo` esconde slides via `hidden`; autoplay só dentro de `iniciar()`, chamado só pelo botão; `matchMedia('(prefers-reduced-motion: reduce)')` oculta o botão; `focusin` pausa.
- Teste crava: 1 `<h1>`, 4 landmarks, skip-link 1º link, `alt` em 2 imagens, ausência de canonical/og:url/og:image/ld+json/e-mail e dos termos "gratuito, anos, BNCC, pedagóg, aprovad".

## 6. Pendências
Alta (M4/M5): AST (Acorn); R11 BufferGeometryUtils e onnxruntime-web; 9 GLBs de armas → arquivos; preload de áudio (R12). Média: mais capturas do jogo (a do mundo pegou a introdução); contraste/leitor de tela (itens M de `ACESSIBILIDADE-P1.md`); foto do criador, contato, domínio, privacidade/termos, gratuidade, faixa etária; voices TTS. Baixa: 9 `@font-face`; ETag/hash (M7).

## 7. Bugs/riscos
R1–R13 (ver MIGRACAO-STATUS §8). Corrigido na P1: `hidden` vs `display`. Falhas pré-existentes do jogo (KrArvoresE08/E09/E09b/E10, Trilhas E04_1/E05_1/E07_1/E08_1) não são regressões.

## 8. Próxima etapa (detalhada)
Etapa 5 (M4): criar `bootstrap.js` e registro de módulos; gerar mapa de símbolos por AST (Acorn) de `static/jogo/js/modulo-principal.js` + 80 clássicos; decidir R11/onnxruntime-web; preload de áudio (R12). `/jogo/` imutável; `paridade_jogo.mjs` deve continuar verde; testes + zip + HUB + checkpoint.

## 9. Prompt de retomada
> Continue o projeto Horizonte do Conhecimento (Django). Origem imutável: `HUB_ECO_E33_leve.html` (31.392.630 B, sha256 5caf5322e5514960dbdbc05daab05c3d3749a22446f664b95b84a0038078bf53). Etapas 1–4 concluídas e provadas: `/jogo/` (original byte a byte), `/jogo-modular/` (gerado por `tools/gerar_jogo_modular.py`; paridade no Chromium provada), Home do portal em `/` com carrossel acessível (27 testes Django OK; 19/19 no Chromium). Siga `MIGRACAO-STATUS.md`. Faça a Etapa 5 (M4): bootstrap.js, registro de módulos e mapa de símbolos por AST (Acorn); não altere `/jogo/`; mantenha a paridade verde; testes + zip + checkpoint.

## 10. Memória de desenvolvimento
Ver `MIGRACAO-STATUS.md` §9 (inclui os aprendizados de P1: `hidden`, captura WebGL 960×540 com espera ≥12 s, teste de skip-link/360 px/reducedMotion/sem JS). Em shell sem brace expansion, `mkdir {a,b}` cria pasta literal: usar caminhos explícitos.

## 11. HUB atualizado
`MIGRACAO-STATUS.md` v4 (etapa 4/14 concluída; próxima M4).

## 12. Declaração
HUB atualizado: sim · Checkpoint gerado: sim · Prompt de retomada: sim · Risco imediato de limite: não · Pronto para novo chat: sim
