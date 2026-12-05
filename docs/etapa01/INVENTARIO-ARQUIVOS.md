# INVENTARIO-ARQUIVOS.md

Gerado por `tools/gerar_inventario.py` sobre `HUB_ECO_E33_leve.html` (sha256 `5caf5322e5514960dbdbc05daab05c3d3749a22446f664b95b84a0038078bf53`, 31.392.630 B, 160.149 linhas). Offsets exatos em `dados/blocos-script-style-E33.json`.

## 1. Totais

| Item | Quantidade | Bytes |
|---|---|---|
| `<script>` | 82 (1 `type=module`, resto clássicos) | 30.619.011 |
| `<style>` | 39 | 576.820 |
| Comentários HTML | 242 | 85.989 |
| `<link>`, `<script src>`, `<img src>` | 0 | 0 |

Não há `importmap` nem `import` estático. O Three.js entra por `await import()` de uma Blob URL.

## 2. Blocos com 20 KB ou mais (ordem decrescente)

| # | Tipo | Linha | Bytes | Conteúdo |
|---|---|---|---|---|
| 16 | script | 8.496 | 26.325.627 | **MÓDULO PRINCIPAL** (`type=module`): jogo inteiro; 5.284 funções top-level; 14,8 MB de áudio base64 |
| 15 | script | 8.496 | 3.167.266 | Vendor embutido: jsQR, qrcode, Three.js 0.185.0 (core+module) em base64 + loader por Blob URL (`__HUB_URL_THREE`) |
| 0 | style | 124 | 194.672 | CSS sem id |
| 98 | script | 157.873 | 115.804 | /* [v375.194 · ECO-E9e] ARVORES_OBJ_V1 — árvores e flores low-poly baked do paco · expõe ARVORES_OBJ_ATIVA, ARVORES_OBJ_V1 |
| 4 | style | 2.365 | 92.937 | CSS sem id |
| 99 | script | 158.061 | 77.108 | /* [v375.216 · PLAT-M13c2] PERCURSOS_HUB_V375 — protótipo ÚNICO de percurso de p · expõe PERCURSOS_HUB_V375 |
| 2 | style | 682 | 65.909 | CSS sem id |
| 91 | script | 156.212 | 61.316 | /* [v375.180 · ECO-E7a-3c] ECOLOGIA_CAVERNA_V1 — ECOLOGIA DAS CAVERNAS (1ª parte · expõe ECOLOGIA_CAVERNA_ATIVA, ECOLOGIA_CAVERNA_V1 |
| 92 | script | 156.592 | 54.060 | /* [v375.183 - ECO-E7b-3] ECOLOGIA_OCEANO_V1 - ECOLOGIA DO OCEANO (E7b-2 logica  · expõe ECOLOGIA_OCEANO_ATIVA, ECOLOGIA_OCEANO_V1 |
| 120 | script | 159.587 | 46.657 | (function(){ 'use strict'; /* [MOCHILA-V2] Interface nova da Mochila. Só apresen · expõe MOCHILA_V2 |
| 93 | script | 156.935 | 44.259 | /* [v375.188 - ECO-E7c-5] ECOLOGIA_SUBMERSA_V1 - ECOLOGIA DAS CAVERNAS SUBMERSAS · expõe ECOLOGIA_SUBMERSA_ATIVA, ECOLOGIA_SUBMERSA_V1 |
| 10 | script | 5.446 | 42.958 | (function(){ 'use strict'; var RA = { versao: 'v375.46', ligado: true, construid · expõe RA_ABERTURA, RA_ARENA_IR, RA_PREFS |
| 6 | style | 4.034 | 37.927 | CSS sem id |
| 1 | style | 136 | 32.814 | CSS sem id |
| 3 | style | 1.835 | 32.613 | CSS sem id |
| 9 | style | 5.181 | 29.540 | CSS ra-estilo |
| 90 | script | 155.992 | 28.086 | /* [v375.189 · ECO-E8] ECOLOGIA_REGENERACAO_V1 — REGENERAÇÃO (só lógica, hub e r · expõe ECOLOGIA_REGENERACAO_ATIVA, ECOLOGIA_REGENERACAO_V1 |
| 81 | script | 154.466 | 26.398 | /* [v375.166 · ECO-E2] ECOLOGIA_VIVA_GLOBAL_V1 — ARQUITETURA GLOBAL (só infraest · expõe ECOLOGIA_VIVA_GLOBAL_ATIVA, ECOLOGIA_VIVA_GLOBAL_V1, ECOLOGIA_VIVA_GLOBAL_VERSION |
| 84 | script | 155.032 | 25.006 | /* [v375.169 · ECO-E5] ECOLOGIA_CICLO_V1 — CICLO DE VIDA DAS PLANTAS: semente →  · expõe ECOLOGIA_CICLO_ATIVO, ECOLOGIA_CICLO_V1 |
| 85 | script | 155.231 | 24.681 | /* [v375.170 · ECO-E6a] ECOLOGIA_NUTRIENTES_V1 — O SOLO PASSA A MUDAR (1ª parte  · expõe ECOLOGIA_NUTRIENTES_ATIVO, ECOLOGIA_NUTRIENTES_V1 |
| 89 | script | 155.819 | 23.491 | /* [v375.174 · ECO-E6d] ECOLOGIA_FOGO_V1 — FOGO E CORTE NA ECOLOGIA (4ª parte da · expõe ECOLOGIA_FOGO_ATIVA, ECOLOGIA_FOGO_V1 |
| 67 | script | 153.231 | 22.048 | /* HUB Etapa 7 — Arquipélago Cristalino: cenário low-poly (ilhas de grama com fa · expõe HUB_CHAO_EXTRA |
| 7 | style | 4.673 | 21.903 | CSS sem id |
| 95 | script | 157.452 | 20.976 | /* [v375.191 · ECO-E9b] ECOLOGIA_CADERNO_V1 — CADERNO DA NATUREZA. A cada ~4 s d · expõe ECOLOGIA_CADERNO_ATIVO, ECOLOGIA_CADERNO_V1 |
| 113 | script | 159.211 | 20.542 | /* [GEL-MUNDO.1] GELATINAS_MUNDO_V375 — Gelatinas pisáveis espalhadas pelo Hub ( · expõe GELATINAS_MUNDO_V375 |
| 75 | script | 154.039 | 20.523 | /* [v375.160 EV8 · REGRA G] CONSTRUÇÃO FUNCIONAL, agnóstica de mundo. Cada mundo · expõe CONSTRUCAO_V375 |
| 96 | script | 157.621 | 20.469 | /* [v375.192 · ECO-E9c] ECOLOGIA_PERSISTENCIA_V1 — SAVE/MIGRAÇÃO do Hub e do Ref · expõe ECOLOGIA_PERSISTENCIA_ATIVA, ECOLOGIA_PERSISTENCIA_V1 |

## 3. Recursos embutidos em Base64 (candidatos a arquivo estático)

| Constante / chave | Tipo | Base64 (chars) | Local | Destino proposto |
|---|---|---|---|---|
| `AUDIO_DATAURL_UIVO_LOBO` | audio/mpeg | 305.388 | módulo | `static/hub/audio/fauna/uivo-lobo.mp3` |
| `AUDIO_DATAURL_ROSNADO_LOBO` | audio/mpeg | 1.025.392 | módulo | `static/hub/audio/fauna/rosnado-lobo.mp3` |
| `MUSICA_ABERTURA_DATA_URL` | audio/mpeg | 4.413.648 | módulo | `static/hub/audio/musica/abertura.mp3` |
| `AUDIO_FAIRYTAIL_QUEST` | audio/mpeg | 6.035.456 | módulo | `static/hub/audio/musica/fairytail-quest.mp3` |
| `SOM_APROXIMACAO_DRAGAO_DATAURL` | audio/wav | 2.809.768 | módulo | `static/hub/audio/arena/aproximacao-dragao.wav` |
| `SOM_COLETA_MOEDA_DATAURL` | audio/mpeg | 216.224 | módulo | `static/hub/audio/ui/coleta-moeda.mp3` |
| `vendor/jsqr/1.4.0/jsQR.js` | text/javascript | 342.544 | script 15 | `static/hub/vendor/jsqr/1.4.0/jsQR.js` |
| `vendor/qrcode/1.5.3/qrcode.min.js` | text/javascript | 33.348 | script 15 | `static/hub/vendor/qrcode/1.5.3/qrcode.min.js` |
| Three.js 0.185.0 `three.core.js` | text/javascript | ≈ 1.924.080 | script 15 | `static/hub/vendor/three/0.185.0/three.core.js` |
| Three.js 0.185.0 `three.module.js` | text/javascript | ≈ 866.872 | script 15 | `static/hub/vendor/three/0.185.0/three.module.js` |

Áudio em Base64: 14.805.876 caracteres = **56,5 %** do módulo principal. Tamanhos decodificados serão medidos na Etapa 3 (estimativa: ×0,75).

## 4. Dependências externas de rede (hoje apenas contingência ou sob demanda)

- jsDelivr/unpkg: `three@0.185.0/build/three.module.js` (contingência; já embutido).
- jsDelivr/unpkg: `three@0.185.0/examples/jsm/utils/BufferGeometryUtils.js` — **sem cópia embutida**; depende de rede. Deve ser vendorizada.
- jsDelivr: `onnxruntime-web@1.19.2/dist/ort.min.js` — carregado sob demanda pelo Piper (voz). Vendorizar ou manter opcional.
- `fetch(configUrl,{method:"HEAD"})` e modelos de voz Piper — origem a confirmar na Etapa 3.
- `fetch(window.CONFIG_GENAI.endpoint)` — endpoint configurável de IA generativa; no Django virá de configuração segura (nunca chave no front).

## 5. Todos os blocos, na ordem do documento

| # | Tipo | Linha | Bytes | id | Resumo |
|---|---|---|---|---|---|
| 0 | style | 124 | 194.672 |  | CSS sem id |
| 1 | style | 136 | 32.814 |  | CSS sem id |
| 2 | style | 682 | 65.909 |  | CSS sem id |
| 3 | style | 1.835 | 32.613 |  | CSS sem id |
| 4 | style | 2.365 | 92.937 |  | CSS sem id |
| 5 | style | 3.924 | 5.615 |  | CSS sem id |
| 6 | style | 4.034 | 37.927 |  | CSS sem id |
| 7 | style | 4.673 | 21.903 |  | CSS sem id |
| 8 | style | 5.106 | 2.809 |  | CSS sem id |
| 9 | style | 5.181 | 29.540 | ra-estilo | CSS ra-estilo |
| 10 | script | 5.446 | 42.958 |  | (function(){ 'use strict'; var RA = { versao: 'v375.46', ligado: true, construid · expõe RA_ABERTURA, RA_ARENA_IR, RA_PREFS |
| 11 | script | 5.899 | 7.736 |  | (function(){ var T = document.getElementById('tela-carregamento'); if(!T) return · expõe RA_CARGA |
| 12 | script | 5.987 | 7.138 |  | (function(){ try{ if(typeof window.HUB_RECONSTRUCAO_ATIVA === 'undefined') windo · expõe HUB_LEGACY_WORLD, HUB_RECON, HUB_RECONSTRUCAO_ATIVA |
| 13 | script | 6.638 | 2.137 |  | function ajustarTopoAcoesTequePorAlturaRealDoDock(){ try{ const dock = document. |
| 14 | script | 6.682 | 13.747 |  | // // // pra uma etapa 6.1b futura. const MW_MAPA_BARRA = [ { icone:'🏠', rotulo: |
| 15 | script | 8.496 | 3.167.266 |  | Vendor embutido: jsQR, qrcode, Three.js 0.185.0 (core+module) em base64 + loader por Blob URL (`__HUB_URL_THREE`) |
| 16 | script | 8.496 | 26.325.627 |  | **MÓDULO PRINCIPAL** (`type=module`): jogo inteiro; 5.284 funções top-level; 14,8 MB de áudio base64 |
| 17 | style | 150.933 | 347 |  | CSS sem id |
| 18 | script | 150.936 | 7.129 |  | (function instalarMundoSombrio4E(){ if(window.__mundoSombrio4E) return; const es |
| 19 | style | 151.049 | 472 |  | CSS sem id |
| 20 | script | 151.053 | 2.767 |  | (function instalarEstrelas4F(){ if(window.__estrelas4F) return; const estado=win |
| 21 | style | 151.106 | 1.519 |  | CSS sem id |
| 22 | script | 151.120 | 1.450 |  | (function compactarProgressao4F(){ if(/[?&]progCompacto=off/.test(location.searc |
| 23 | style | 151.138 | 58 |  | CSS sem id |
| 24 | script | 151.141 | 9.187 |  | (function instalarExploracaoFisica4E(){ if(window.__mundoSombrio4EFisico) return |
| 25 | style | 151.312 | 480 |  | CSS sem id |
| 26 | script | 151.316 | 10.703 |  | (function instalarEventosDinamicos4G(){ if(window.__eventosDinamicos4G) return;  · expõe THREE |
| 27 | style | 151.497 | 1.401 |  | CSS sem id |
| 28 | script | 151.510 | 2.612 |  | (function instalarDiaNoite4H(){ if(window.__diaNoite4H) return; const estado=win |
| 29 | script | 151.575 | 4.076 |  | (function(){ let timer5D = 0; let ultimoAviso5D = -Infinity; function objetoMont |
| 30 | script | 151.660 | 10.010 |  | (function(){ 'use strict'; const MAX_JOGADORES_COOP_5E=4, SNAP_MS_5E=100, HEART_ |
| 31 | script | 151.713 | 13.985 |  | (function(){ 'use strict'; const canvas=document.getElementById('canvas-batalha2 |
| 32 | style | 151.772 | 657 |  | CSS sem id |
| 33 | script | 151.777 | 4.452 |  | /* * 5.G — Equipamentos e raridade. * * Auditoria: o HUB já possuía raridade em  |
| 34 | script | 151.878 | 398 |  | (function(){ window.diagnosticarClimaPerformance5H2 = function(){ return { versa |
| 35 | script | 151.891 | 2.089 |  | (function(){ 'use strict'; const versao = 'v373.364'; window.obterChecklistValid |
| 36 | script | 151.934 | 1.170 |  | (function(){ 'use strict'; const versao = 'v373.366'; const existe = (seletor) = |
| 37 | script | 151.968 | 817 |  | (function(){ 'use strict'; const versao = 'v373.367'; window.obterConsolidacaoAu |
| 38 | script | 151.991 | 660 |  | window.obterFechamentoAuditoria373368 = function () { var ids = [ 'canvas', 'hud |
| 39 | script | 152.011 | 903 |  | (function () { 'use strict'; window.obterEncerramentoAuditoria373369 = function  |
| 40 | style | 152.030 | 2.824 | p1-botoes-estilo | CSS p1-botoes-estilo |
| 41 | script | 152.061 | 3.150 | p1-botoes-js | (function () { 'use strict'; if (window.BOTOES_P1) return; // idempotente var RO · expõe BOTOES_P1 |
| 42 | style | 152.109 | 2.065 | p2-avisos-estilo | CSS p2-avisos-estilo |
| 43 | script | 152.132 | 6.329 | p2-avisos-js | (function () { 'use strict'; if (window.AVISOS_MISSAO) return; var ROOT = docume · expõe AVISOS_MISSAO |
| 44 | style | 152.216 | 630 | p3-nav-estilo | CSS p3-nav-estilo |
| 45 | script | 152.224 | 5.578 | p3-nav-js | (function () { 'use strict'; if (window.NAVEGACAO_P3) return; var ROOT = documen · expõe NAVEGACAO_P3 |
| 46 | style | 152.295 | 3.583 | p6-barra-estilo | CSS p6-barra-estilo |
| 47 | script | 152.348 | 7.247 | p6-barra-js | (function () { 'use strict'; if (window.BARRA_LIQUIDA_P6) return; var ROOT = doc · expõe BARRA_LIQUIDA_P6 |
| 48 | script | 152.439 | 3.307 | p7-rotacao-js | (function () { 'use strict'; if (window.ROTACAO_P7) return; var ROOT = document. · expõe ROTACAO_P7 |
| 49 | style | 152.481 | 1.988 | p7b-estilo | CSS p7b-estilo |
| 50 | script | 152.501 | 3.367 | p7b-toque-js | (function () { 'use strict'; if (window.TOQUE_P7B) return; var ROOT = document.d · expõe TOQUE_P7B |
| 51 | style | 152.543 | 2.521 | p8a-estilo | CSS p8a-estilo |
| 52 | script | 152.568 | 1.809 | p8a-js | (function () { 'use strict'; if (window.DESEMPENHO_P8A) return; var ROOT = docum · expõe DESEMPENHO_P8A |
| 53 | style | 152.596 | 2.005 | p7c-estilo | CSS p7c-estilo |
| 54 | script | 152.620 | 3.940 | p7c-js | (function () { 'use strict'; if (window.EFEITO_AGUA_P7C) return; var ROOT = docu · expõe EFEITO_AGUA_P7C |
| 55 | style | 152.668 | 3.677 | p7d-estilo | CSS p7d-estilo |
| 56 | script | 152.701 | 6.419 | p7d-js | (function () { 'use strict'; if (window.GOTA_LIQUIDA_P7D) return; var ROOT = doc · expõe GOTA_LIQUIDA_P7D |
| 57 | style | 152.770 | 1.189 | p8b-estilo | CSS p8b-estilo |
| 58 | script | 152.779 | 4.780 | p8b-js | (function () { 'use strict'; if (window.A11Y_LEITOR_P8B) return; var ROOT = docu · expõe A11Y_LEITOR_P8B |
| 59 | style | 152.830 | 2.408 | hubc-css | CSS hubc-css |
| 60 | script | 152.848 | 3.696 |  | /* HUB Etapa 6 — 01 esquema: ids, perfis, limites e validação. Nada aqui altera  · expõe HUB_CONTROLES |
| 61 | script | 152.913 | 1.251 |  | /* HUB Etapa 6 — 02 armazenamento: hub_controles_v1 (fora do save do jogo). Tudo |
| 62 | script | 152.944 | 2.104 |  | /* HUB Etapa 6 — 03 aplicador: transforma perfis em CSS dinâmico. Sem configuraç |
| 63 | script | 152.983 | 9.031 |  | /* HUB Etapa 6 — 04 editor: modo de edição arrastável (camada própria; removida  |
| 64 | script | 153.125 | 3.367 |  | /* HUB Etapa 6 — 05 arquivos: exportar/importar JSON de controles e restaurar pa |
| 65 | script | 153.172 | 1.472 |  | /* Figurinhas: liga/desliga em Painel de Ações > Configurações (padrão: desligad |
| 66 | script | 153.198 | 2.239 |  | /* HUB Etapa 6 — 06 saves: ver e excluir o save do progresso, com confirmação e  |
| 67 | script | 153.231 | 22.048 |  | /* HUB Etapa 7 — Arquipélago Cristalino: cenário low-poly (ilhas de grama com fa · expõe HUB_CHAO_EXTRA |
| 68 | style | 153.518 | 1.734 | e1-esc-css | CSS e1-esc-css |
| 69 | script | 153.538 | 4.223 | e1-esc-js | // Só PC (ponteiro fino). Reflete o estado REAL do ponteiro (document.pointerLoc · expõe HUB_E1_ESC |
| 70 | script | 153.592 | 16.317 |  | /* [v375.153 EV2b + v375.155 EV3 · REGRA G] NÚCLEO DE CRIATURAS POR MUNDO. Reuti · expõe CRIATURAS_MUNDO_V375 |
| 71 | script | 153.720 | 15.937 |  | /* [v375.156 EV4 + v375.157 EV5 gancho + v375.159 EV7 bônus · REGRA G] FERRAMENT · expõe FERRAMENTA_ALCANCE_V375 |
| 72 | script | 153.815 | 17.330 |  | /* [v375.157 EV5 + v375.158 EV6 ganchos + v375.159 EV7 recurso raro/coletas + v3 · expõe RECURSOS_V375 |
| 73 | script | 153.895 | 16.095 |  | /* [v375.158 EV6 · REGRA G] DESAFIOS DE PLATAFORMA + CAMINHO ALTERNATIVO, módulo · expõe PLATAFORMAS_V375 |
| 74 | script | 153.973 | 11.640 |  | /* [v375.159 EV7 · REGRA G] PROGRESSÃO DO AVATAR (global ao jogador) + REGIÃO QU · expõe PROGRESSAO_V375 |
| 75 | script | 154.039 | 20.523 |  | /* [v375.160 EV8 · REGRA G] CONSTRUÇÃO FUNCIONAL, agnóstica de mundo. Cada mundo · expõe CONSTRUCAO_V375 |
| 76 | script | 154.133 | 5.503 |  | /* [v375.161 EV9b-1 · REGRA G] REGISTRO DE VITÓRIAS SOBRE CHEFES (observador ext · expõe CHEFES_V375 |
| 77 | script | 154.163 | 13.138 |  | /* [v375.161 EV9a + EV9b-1 chefes · REGRA G] MISSÕES (global ao jogador, sem mal · expõe MISSOES_V375 |
| 78 | script | 154.232 | 18.410 |  | /* [v375.162 EV9b-2 · REGRA G] ACONTECIMENTOS (eventos temporários no mundo), ag · expõe ACONTECIMENTOS_V375 |
| 79 | script | 154.326 | 10.486 |  | /* [v375.163 · EV9c-2] MUNDOS_V375 — fachada SOMENTE LEITURA: qual é o mundo atu · expõe MUNDOS_V375 |
| 80 | script | 154.415 | 4.737 |  | /* [v375.164 · EV10b] v375DiagnosticoGeral() — SOMENTE LEITURA: resume os módulo · expõe CHEFES_V375, MISSOES_V375, RECURSOS_V375 |
| 81 | script | 154.466 | 26.398 |  | /* [v375.166 · ECO-E2] ECOLOGIA_VIVA_GLOBAL_V1 — ARQUITETURA GLOBAL (só infraest · expõe ECOLOGIA_VIVA_GLOBAL_ATIVA, ECOLOGIA_VIVA_GLOBAL_V1, ECOLOGIA_VIVA_GLOBAL_VERSION |
| 82 | script | 154.689 | 19.934 |  | /* [v375.167 · ECO-E3] ECOLOGIA_SOLOS_V1 — CATÁLOGO DE SOLOS E SUBSTRATOS (dados · expõe ECOLOGIA_SOLOS_ATIVA, ECOLOGIA_SOLOS_V1 |
| 83 | script | 154.861 | 19.673 |  | /* [v375.168 · ECO-E4] ECOLOGIA_VEGETACAO_V1 — IDENTIDADE VISUAL DA VEGETAÇÃO (s · expõe ECOLOGIA_VEGETACAO_ATIVA, ECOLOGIA_VEGETACAO_V1 |
| 84 | script | 155.032 | 25.006 |  | /* [v375.169 · ECO-E5] ECOLOGIA_CICLO_V1 — CICLO DE VIDA DAS PLANTAS: semente →  · expõe ECOLOGIA_CICLO_ATIVO, ECOLOGIA_CICLO_V1 |
| 85 | script | 155.231 | 24.681 |  | /* [v375.170 · ECO-E6a] ECOLOGIA_NUTRIENTES_V1 — O SOLO PASSA A MUDAR (1ª parte  · expõe ECOLOGIA_NUTRIENTES_ATIVO, ECOLOGIA_NUTRIENTES_V1 |
| 86 | script | 155.447 | 17.039 |  | /* [v375.171 · ECO-E6b] ECOLOGIA_CHUVA_V1 — CHUVA E ÁGUA NO SOLO (2ª parte da E6 · expõe ECOLOGIA_CHUVA_ATIVA, ECOLOGIA_CHUVA_V1 |
| 87 | script | 155.579 | 13.735 |  | /* [v375.172 · ECO-E6c-a] ECOLOGIA_PISOTEIO_V1 — PISOTEIO DO AVATAR E COMPACTAÇÃ · expõe ECOLOGIA_PISOTEIO_ATIVO, ECOLOGIA_PISOTEIO_V1 |
| 88 | script | 155.691 | 18.245 |  | /* [v375.173 · ECO-E6c-b] ECOLOGIA_FAUNA_V1 — ANIMAIS NA ECOLOGIA (2ª parte da E · expõe ECOLOGIA_FAUNA_ATIVA, ECOLOGIA_FAUNA_V1 |
| 89 | script | 155.819 | 23.491 |  | /* [v375.174 · ECO-E6d] ECOLOGIA_FOGO_V1 — FOGO E CORTE NA ECOLOGIA (4ª parte da · expõe ECOLOGIA_FOGO_ATIVA, ECOLOGIA_FOGO_V1 |
| 90 | script | 155.992 | 28.086 |  | /* [v375.189 · ECO-E8] ECOLOGIA_REGENERACAO_V1 — REGENERAÇÃO (só lógica, hub e r · expõe ECOLOGIA_REGENERACAO_ATIVA, ECOLOGIA_REGENERACAO_V1 |
| 91 | script | 156.212 | 61.316 |  | /* [v375.180 · ECO-E7a-3c] ECOLOGIA_CAVERNA_V1 — ECOLOGIA DAS CAVERNAS (1ª parte · expõe ECOLOGIA_CAVERNA_ATIVA, ECOLOGIA_CAVERNA_V1 |
| 92 | script | 156.592 | 54.060 |  | /* [v375.183 - ECO-E7b-3] ECOLOGIA_OCEANO_V1 - ECOLOGIA DO OCEANO (E7b-2 logica  · expõe ECOLOGIA_OCEANO_ATIVA, ECOLOGIA_OCEANO_V1 |
| 93 | script | 156.935 | 44.259 |  | /* [v375.188 - ECO-E7c-5] ECOLOGIA_SUBMERSA_V1 - ECOLOGIA DAS CAVERNAS SUBMERSAS · expõe ECOLOGIA_SUBMERSA_ATIVA, ECOLOGIA_SUBMERSA_V1 |
| 94 | script | 157.317 | 12.020 |  | /* [v375.190 · ECO-E9a] ECOLOGIA_OBSERVACAO_V1 — PAINEL DE OBSERVAÇÃO (só leitur · expõe ECOLOGIA_OBSERVACAO_ATIVA, ECOLOGIA_OBSERVACAO_V1 |
| 95 | script | 157.452 | 20.976 |  | /* [v375.191 · ECO-E9b] ECOLOGIA_CADERNO_V1 — CADERNO DA NATUREZA. A cada ~4 s d · expõe ECOLOGIA_CADERNO_ATIVO, ECOLOGIA_CADERNO_V1 |
| 96 | script | 157.621 | 20.469 |  | /* [v375.192 · ECO-E9c] ECOLOGIA_PERSISTENCIA_V1 — SAVE/MIGRAÇÃO do Hub e do Ref · expõe ECOLOGIA_PERSISTENCIA_ATIVA, ECOLOGIA_PERSISTENCIA_V1 |
| 97 | script | 157.754 | 17.253 |  | /* [v375.193 · ECO-E9d] ECOLOGIA_ATALHO_V1 — botão de abertura do Caderno da Nat · expõe ECOLOGIA_ATALHO_ATIVO, ECOLOGIA_ATALHO_V1 |
| 98 | script | 157.873 | 115.804 |  | /* [v375.194 · ECO-E9e] ARVORES_OBJ_V1 — árvores e flores low-poly baked do paco · expõe ARVORES_OBJ_ATIVA, ARVORES_OBJ_V1 |
| 99 | script | 158.061 | 77.108 |  | /* [v375.216 · PLAT-M13c2] PERCURSOS_HUB_V375 — protótipo ÚNICO de percurso de p · expõe PERCURSOS_HUB_V375 |
| 100 | script | 158.667 | 3.548 |  | /* [v375.210 · PLAT-M10] Painel de medição OPCIONAL, somente leitura. Liga com ? |
| 101 | script | 158.744 | 5.353 | hub-layout-js | /* [v375.244 · UI-E02] HUB_LAYOUT — módulo central de layout (SÓ LEITURA, sem ef · expõe HUB_LAYOUT |
| 102 | style | 158.832 | 3.577 | hub-retrato-css | CSS hub-retrato-css |
| 103 | style | 158.881 | 6.107 | hub-paisagem-css | CSS hub-paisagem-css |
| 104 | script | 158.912 | 128 |  | try{if(/[?&]hudLimpo=off(?:&/$)/.test(location.search))document.documentElement. |
| 105 | style | 158.913 | 4.182 | hub-paisagem-limpo-css | CSS hub-paisagem-limpo-css |
| 106 | style | 158.939 | 1.340 | hub-pc-css | CSS hub-pc-css |
| 107 | style | 158.950 | 3.794 | hub-interacao-css | CSS hub-interacao-css |
| 108 | script | 158.979 | 2.635 | hub-interacao-js | /* [v375.249 · UI-E06.2] Traduz o rótulo curto do botão de interagir para 5 cate · expõe HUB_INTERACAO |
| 109 | style | 159.024 | 2.494 | hub-avisos-css | CSS hub-avisos-css |
| 110 | script | 159.050 | 3.864 | hub-avisos-js | /* [v375.254 · UI-E09.3] Mede (sem alterar o jogo) o cartão MQ2, a grade de ação · expõe HUB_AVISOS |
| 111 | style | 159.104 | 485 | hub-a11y-css | CSS hub-a11y-css |
| 112 | script | 159.111 | 4.989 | hub-a11y-js | /* [v375.252 · UI-E08.2] Acessibilidade de teclado e leitor de tela, sem tocar n · expõe HUB_A11Y |
| 113 | script | 159.211 | 20.542 | gelatinas-mundo-v375 | /* [GEL-MUNDO.1] GELATINAS_MUNDO_V375 — Gelatinas pisáveis espalhadas pelo Hub ( · expõe GELATINAS_MUNDO_V375 |
| 114 | style | 159.434 | 3.010 | hub-tela-limpa-css | CSS hub-tela-limpa-css |
| 115 | style | 159.452 | 4.289 | hub-tela-limpa3-css | CSS hub-tela-limpa3-css |
| 116 | script | 159.474 | 5.165 | hub-tela-limpa-js | /* [HUD-LIMPO.2] Tela cheia automática em paisagem (celular/tablet) + HUD calmo. · expõe HUB_TELA_LIMPA_V1 |
| 117 | style | 159.539 | 645 | hub-rotacao-css | CSS hub-rotacao-css |
| 118 | script | 159.547 | 2.087 | hub-rotacao-js | (function(){ 'use strict'; if(/[?&](rotacao/hudLimpo)=off(?:&/$)/.test(location. · expõe HUB_ROTACAO_V1 |
| 119 | style | 159.580 | 600 | hub-tela-limpa5-css | CSS hub-tela-limpa5-css |
| 120 | script | 159.587 | 46.657 | mochila-v2-js | (function(){ 'use strict'; /* [MOCHILA-V2] Interface nova da Mochila. Só apresen · expõe MOCHILA_V2 |

## 6. Fontes, imagens e modelos

- Nenhum `<img src>`, `<link>` ou arquivo de modelo/textura referenciado: geometria e texturas são geradas por código. Há 9 ocorrências textuais de `@font-face` a verificar na Etapa 3 (podem estar em comentários).
- Sem service worker nem manifest.
