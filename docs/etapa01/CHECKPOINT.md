# CHECKPOINT DE CONTINUIDADE — ETAPA 1 (M1 · Auditoria)

## 0. Identificação
- Etapa: 1 de 14 · Auditoria completa · Status: **concluída** · Anterior: — · Próxima: 2 (M2 Estrutura Django)
- Risco de limite/créditos: não

## 1. Resumo do projeto
Migrar `HUB_ECO_E33_leve.html` (jogo 3D educacional, Three.js, HTML único de 31,4 MB, criador Rogério Cerqueira da Silva) para Django e criar um portal institucional com SEO (carrossel, seções, páginas, blog, JSON-LD). Dois prompts (migração e portal) foram combinados em 14 etapas M/P (ver `MIGRACAO-STATUS.md` §4).
Estado: auditoria feita; nada do jogo foi alterado.

## 2. Decisões de arquitetura
Monólito modular Django; portal e jogo independentes (`/` e `/jogo/`); Onda 0 (áudio, vendor, CSS, scripts clássicos) antes do módulo principal; modularização por marcadores de seção e kill-switches, da periferia ao centro, com `nucleo-legado.js` como rede de segurança; ordem bloco 15 → bloco 16 obrigatória; save local (`HUB_SAVE_GUARD`/`localStorage`) intocado; sem páginas SEO vazias e sem alegações pedagógicas não implementadas.

## 3. Funcionalidades implementadas
Nenhuma da migração ainda (só diagnóstico). Jogo original preservado integralmente (E33).

## 4. Arquivos criados
Os 9 `.md` na raiz do pacote, `dados/` (2 arquivos), `tools/` (7 scripts). Nada alterado.

## 5. Código crítico
- Bloco 15 define `window.__HUB_EMB_SRC` e `window.__HUB_URL_THREE()` (Blob URL do Three.js 0.185.0).
- Bloco 16 (módulo, linha 8.496): `THREE = await import(__HUB_URL_THREE())` com contingência jsDelivr/unpkg; `window.THREE = THREE`; `renderer.xr.enabled = true`.
- Áudio Base64 (módulo): `AUDIO_DATAURL_UIVO_LOBO`, `AUDIO_DATAURL_ROSNADO_LOBO`, `MUSICA_ABERTURA_DATA_URL`, `AUDIO_FAIRYTAIL_QUEST`, `SOM_APROXIMACAO_DRAGAO_DATAURL`, `SOM_COLETA_MOEDA_DATAURL`; tocados via `fetch(dataURL)→decodeAudioData`.
- Contrato `window.*`: `dados/contrato-window.md`.

## 6. Pendências
Alta: AST (Acorn) para símbolos; vendorizar `BufferGeometryUtils`/`onnxruntime-web`. Média: foto do criador, contato, domínio, privacidade/termos, gratuidade, faixa etária. Baixa: `@font-face` (9 ocorrências).

## 7. Bugs/riscos
R1–R10 em `AUDITORIA.md`.

## 8. Próxima etapa (detalhada)
Etapa 2 (M2). Começar por criar `horizonte_conhecimento/` (Django LTS, `config/`, `apps/hub`, `apps/site_publico` vazio, `templates/`, `static/`). Rota `/jogo/` devolve o **HTML original byte a byte** (arquivo em `static/` ou servido por view com `FileResponse`; sem passar pelo motor de templates, porque o HTML tem 31 MB e contém `{{`/`{%`-like em código). Não alterar o original. Validar: `manage.py check`, status 200, sha256 igual, carga headless igual à linha de base (DOMContentLoaded ≈ 3–6 s, 0 erros, 82 scripts). Entregar projeto zipado + documentos atualizados + checkpoint.

## 9. Prompt de retomada
> Continue o projeto Horizonte do Conhecimento (migração Django + portal/SEO). Origem imutável: `HUB_ECO_E33_leve.html` (31.392.630 B, sha256 5caf5322e5514960dbdbc05daab05c3d3749a22446f664b95b84a0038078bf53): 1 módulo ES de 26,3 MB (5.284 funções, 4.707 bindings no escopo único), 80 scripts clássicos pequenos que usam `window.*`, bloco 15 com Three.js 0.185.0/jsQR/qrcode em Base64 que deve rodar antes do módulo, 14,8 MB de áudio Base64, CSS de 577 KB em 39 blocos, WebRTC manual, WebXR, save em localStorage. Etapa 1 (auditoria) concluída; siga o plano de 14 etapas M/P em `MIGRACAO-STATUS.md`. Faça a Etapa 2: projeto Django servindo o original sem alterações em `/jogo/`, com testes e entrega em zip + checkpoint. Não divida o módulo antes da Etapa 5.

## 10. Memória de desenvolvimento
Ver `MIGRACAO-STATUS.md` §9. Ambiente: Chromium via `npm i @sparticuz/chromium playwright-core` (executablePath() → /tmp/chromium); `http.server` simples basta para teste local; não usar brace expansion no `mkdir`.

## 11. HUB atualizado
`MIGRACAO-STATUS.md` (etapa 1/14 concluída; próxima: M2).

## 12. Declaração
HUB atualizado: sim · Checkpoint gerado: sim · Prompt de retomada: sim · Risco imediato de limite: não · Pronto para novo chat: sim
