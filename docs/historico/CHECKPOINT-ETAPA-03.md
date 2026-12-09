# CHECKPOINT DE CONTINUIDADE — ETAPA 3 (M3 · Extração de arquivos, Onda 0)

## 0. Identificação
Etapa 3 de 14 · **concluída** · Anterior: 2 (M2) · Próxima: 4 (P1 Portal: base e Home) · Progresso estimado: 21 % · Risco de limite: não

## 1. Resumo do projeto
Migrar `HUB_ECO_E33_leve.html` (jogo 3D educacional, Three.js, 31,4 MB, criador Rogério Cerqueira da Silva) para Django e criar portal institucional com SEO. Python 3.12, Django 5.2 LTS, SQLite, Playwright+Chromium. Plano de 14 etapas M/P em `MIGRACAO-STATUS.md`.

## 2. Decisões de arquitetura
Monólito modular Django; portal e jogo independentes; original imutável servido por `FileResponse` em `/jogo/`; versão modular **gerada** por `tools/gerar_jogo_modular.py` e servida em `/jogo-modular/` (convivem até paridade total); ordem bloco 15 → módulo preservada (agora: loader inline → módulo externo deferido); save em localStorage intocado; `id` de `<style>/<script>` mantido; `BufferGeometryUtils` NÃO ligado (R11); sem páginas SEO vazias nem alegações pedagógicas não implementadas.

## 3. Funcionalidades implementadas
- M2: Django + `/jogo/` byte a byte (5 testes).
- M3: extração de 39 CSS, 80 JS clássicos, módulo (11,5 MB), vendor (three r185, jsQR, qrcode), 6 áudios; HTML 203 KB; manifesto com hashes; rota `/jogo-modular/`; 9 testes; `paridade_jogo.mjs` (Chromium).

## 4. Arquivos criados/alterados
Novos: `tools/gerar_jogo_modular.py`, `static/jogo/**` (gerado), `apps/hub/jogo_modular/{index.html,manifesto.json}` (gerado), `apps/hub/urls_modular.py`, `apps/hub/tests/test_modular.py`, `testes_e2e/paridade_jogo.mjs`, `docs/RESULTADO-ETAPA-03.md`, `docs/PARIDADE-ONDA0.json`. Alterados: `apps/hub/views.py` (+`jogo_modular`), `config/urls.py` (+rota), `README.md`, `CHANGELOG.md`, `MIGRACAO-STATUS.md`. Intocado: `jogo_original/HUB_ECO_E33_leve.html`.

## 5. Código crítico
- Gerador: usa offsets em caracteres de `docs/etapa01/dados/blocos-script-style-E33.json`; verifica sha256 do original; troca única e verificada (aborta se o padrão não ocorrer exatamente 1×).
- Loader inline: `window.__HUB_EMB_SRC={"vendor/jsqr/1.4.0/jsQR.js":"/static/jogo/vendor/…","vendor/qrcode/1.5.3/qrcode.min.js":"…"}; window.__HUB_URL_THREE=function(){return "/static/jogo/vendor/three/0.185.0/three.module.js";}`.
- Patch de áudio: `return fetch(CONST).then(r=>{if(!r.ok)throw …;return r.arrayBuffer();}).then(buf=>ctx.decodeAudioData(buf)).then(buffer=>{…})` (2 locais).

## 6. Pendências
Alta: AST (Acorn); decidir BufferGeometryUtils (R11) e onnxruntime-web; 9 GLBs de armas (~0,8 MB) → arquivos (Onda 1); preload de áudio (R12). Média: foto do criador, contato, domínio, privacidade/termos, gratuidade, faixa etária; vozes TTS locais (`audio/voices/*`). Baixa: 9 `@font-face`; ETag/hash (M7).

## 7. Bugs/riscos
R1–R10 (`docs/etapa01/AUDITORIA.md`); R11 BufferGeometryUtils sempre falhou (também no original); R12 áudio de abertura agora via rede; R13 muitas requisições (resolver em M7). Falhas pré-existentes dos testes do jogo (KrArvoresE08/E09/E09b/E10, Trilhas E04_1/E05_1/E07_1/E08_1) não são regressões.

## 8. Próxima etapa (detalhada)
Etapa 4 (P1): `apps/site_publico` → templates base (`templates/base_portal.html`, cabeçalho/rodapé semânticos, skip-link, foco visível), Home com carrossel acessível (botões anterior/próximo/pausa, setas do teclado, `aria-roledescription`, respeita `prefers-reduced-motion`, sem autoplay por padrão), CSS/JS próprios em `static/portal/` (não importar nada do jogo), metadados SEO só com dados verificados (nome: "Horizonte do Conhecimento"; criador: Rogério Cerqueira da Silva; NÃO inventar domínio, e-mail, faixa etária, gratuidade); `/jogo/` e `/jogo-modular/` não podem mudar. Capturas reais: Chromium abrindo `/jogo-modular/` (tentar viewport 960×540, esperar idle, screenshot com timeout maior ou `--disable-gpu`); se não der, registrar e usar placeholder honesto. Testes Django (status, títulos, landmarks, links) + checklist de acessibilidade em `docs/`. Entregar zip + HUB + checkpoint.

## 9. Prompt de retomada
> Continue o projeto Horizonte do Conhecimento (Django). Origem imutável: `HUB_ECO_E33_leve.html` (31.392.630 B, sha256 5caf5322e5514960dbdbc05daab05c3d3749a22446f664b95b84a0038078bf53). Etapas 1–3 concluídas e provadas: projeto Django em `horizonte_conhecimento/` com `/jogo/` (original byte a byte), `/jogo-modular/` (gerado por `tools/gerar_jogo_modular.py`: CSS/JS clássicos/áudio/vendor extraídos para `static/jogo/`; módulo 11,5 MB; paridade no Chromium: 1.717 globais, 1.428 regras CSS, mesmos erros, áudios decodificam), 14 testes OK. Siga `MIGRACAO-STATUS.md`. Faça a Etapa 4 (P1): portal base e Home com carrossel acessível em `apps/site_publico`, CSS/JS próprios, SEO básico apenas com dados verificados, capturas reais do jogo; não altere `/jogo/` nem `/jogo-modular/`; testes + zip + checkpoint.

## 10. Memória de desenvolvimento
Ver `MIGRACAO-STATUS.md` §9 (offsets em caracteres; regex x comentários HTML; chromium sem flags GL extras; servidor em segundo plano morre entre chamadas; screenshot WebGL estoura tempo; assertNotIn gigante; decodeAudioData esvazia o buffer).

## 11. HUB atualizado
`MIGRACAO-STATUS.md` v3 (etapa 3/14 concluída; próxima P1).

## 12. Declaração
HUB atualizado: sim · Checkpoint gerado: sim · Prompt de retomada: sim · Risco imediato de limite: não · Pronto para novo chat: sim
