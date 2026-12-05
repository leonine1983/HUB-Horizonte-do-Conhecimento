# AUDITORIA.md — Etapa 1 (Diagnóstico técnico)

Origem imutável: `HUB_ECO_E33_leve.html` · 31.392.630 B · sha256 `5caf5322e5514960dbdbc05daab05c3d3749a22446f664b95b84a0038078bf53` · 160.149 linhas.
Nada foi alterado, removido ou dividido nesta etapa. Tudo abaixo foi medido por scripts em `tools/` (reproduzíveis).

## 1. Diagnóstico técnico

1. **É um monólito de HTML único.** 82 `<script>` (30,6 MB), 39 `<style>` (577 KB), marcação HTML ≈ 110 KB, 242 comentários HTML (86 KB). Nenhum `<link>`, `<img>`, `<script src>`, `importmap` ou `import` estático.
2. **Um único módulo ES manda em tudo:** bloco 16, `type="module"`, 26,3 MB, 142.436 linhas, **5.284 funções** e **4.707 `const/let/var`** no nível superior (3.929 `const`, 777 `let`, 1 `var`), 85 IIFEs, 1.553 atribuições `window.X =`. Todas as funções e variáveis de nível superior compartilham **um único escopo léxico**.
3. **56,5 % do módulo é áudio em Base64** (14,8 MB em 6 constantes). Extraí-lo é a maior economia isolada e a mais segura.
4. **Three.js 0.185.0 está embutido** (bloco 15, 3,2 MB): `three.core.js` e `three.module.js` em Base64, carregados por Blob URL (`window.__HUB_URL_THREE`). Há contingência por jsDelivr/unpkg. Também embutidos: jsQR 1.4.0 e qrcode 1.5.3.
5. **O CSS não é gigante.** Os "dois blocos CSS enormes" do prompt não existem neste arquivo: são 39 blocos pequenos (maior: 194 KB). A migração do CSS é simples. Não há fontes, imagens ou modelos externos; a geometria e as texturas são procedurais.
6. **80 scripts clássicos pequenos** (≈ 436 KB) coexistem com o módulo e conversam com ele por `window.*`: 37 nomes do módulo são lidos por eles; 17 nomes deles são lidos pelo módulo; 38 circulam entre eles (ver `dados/contrato-window.md`).
7. **Ordem crítica:** o bloco 15 (clássico, define `__HUB_EMB_SRC` e `__HUB_URL_THREE`) precisa rodar **antes** do bloco 16 (módulo, `await import` no topo). Ambos começam na linha 8.496.
8. **Rede:** nenhuma dependência obrigatória. Contingências/sob demanda: Three.js e `BufferGeometryUtils` (jsDelivr/unpkg; este **não tem cópia embutida**), `onnxruntime-web@1.19.2` (Piper/voz), `fetch(CONFIG_GENAI.endpoint)` (IA generativa configurável).
9. **Multiplayer atual:** WebRTC (`RTCPeerConnection` + DataChannel) com **sinalização manual** por código de convite; sem servidor. "WebSocket" só aparece em comentários.
10. **VR:** `renderer.xr.enabled = true`, `navigator.xr.isSessionSupported('immersive-vr')` e `requestSession`, reaproveitados também no Mundo de Dinâmica.
11. **Persistência:** 86 usos de `localStorage` (chaves literais: `trilhas_setas_ligado`, `hubEscalaAmeacasV375`, `avatarNovoV375`, `avatarSomV375`, `hub_figurinhas_ativas_v1`, `zonas_conhecimento_save_v2`; o save principal passa por `HUB_SAVE_GUARD`, com chaves montadas dinamicamente), 4 de `sessionStorage`, 2 de `indexedDB`.
12. **Kill-switches:** 86 parâmetros `?x=off` distintos (ex.: `?mochilaV2=off`, `?arenaChefes…`). São ótimos pontos de modularização, pois cada sistema já tem liga/desliga.
13. **Ciclo de vida:** 43 `requestAnimationFrame` contra 3 `cancelAnimationFrame`; 46 `setInterval`; 658 `addEventListener` contra 13 `removeEventListener`. Hoje quase nada é desativado ao sair de um mundo: **o descarregamento por mundo (Etapa 6) exige criar esses cancelamentos**, não apenas mover código.
14. **Distribuição aproximada das 5.284 funções por domínio** (heurística por nome; 2.530 não têm padrão claro): mundo/hub 794 · criaturas/NPC 286 · refúgio/santuário 260 · avatar 251 · arena/chefes 234 · interface 170 · progressão 164 · submersa/oceano 156 · caverna 91 · ecologia 82 · combate 72 · áudio 66 · missões 45 · diagnóstico 41 · multiplayer 24 · save 18. O módulo tem **690 marcadores de seção** em comentários, que servem de fronteiras naturais.

### Linha de base de carregamento (Chromium headless, software, arquivo local, 1280×720)
| Métrica | Rodada 1 | Rodada 2 |
|---|---|---|
| DOMContentLoaded | 3,3 s | 6,2 s |
| Botão "Iniciar aventura" visível | 3,4 s | 6,3 s |
| `THREE` + ponte da Mochila prontos | 6,4 s | 9,3 s |
| Heap JS | ≈ 202 MB | ≈ 202 MB |
| Scripts / erros de página | 82 / 0 | 82 / 0 |
Há variação grande entre rodadas (ambiente compartilhado). Em rede real, os **31 MB** do HTML dominarão o tempo; as metas de comparação das etapas 3, 6 e 7 serão *bytes transferidos antes da primeira tela* e *tempo até o botão visível*, medidos sempre na mesma máquina e com 3 rodadas.

## 2. Divergências entre o prompt e o arquivo real
| O prompt assume | O arquivo mostra | Consequência |
|---|---|---|
| Dois blocos CSS gigantes com dados embutidos | 39 blocos, 577 KB, sem dados embutidos | Etapa 3 de CSS é leve |
| Módulo ≈ 26 MB | Confirmado: 26,3 MB | Tratar como crítico |
| Fontes, modelos, texturas | Nenhum; tudo procedural | Pastas `models/`, `textures/`, `images/` ficam para a página institucional |
| Vários módulos ES | Apenas 1 `type=module` | Dependências vão por `window.*` + escopo único |
| "Multiplayer existente" | WebRTC manual, sem servidor | Contrato a preservar: protocolo de convite e DataChannel |

## 3. Plano de divisão dos arquivos (a executar nas Etapas 3 a 6)
**Onda 0 (Etapa 3, risco baixo, ganho alto):** extrair para arquivos estáticos o que não é lógica: 6 áudios (14,8 MB), jsQR, qrcode, Three.js (`three.core.js`, `three.module.js`), CSS (39 blocos → arquivos por responsabilidade, mantendo ordem e `id`), e os 80 scripts clássicos pequenos (cada um vira um arquivo `.js` clássico, na mesma ordem). O módulo continua monolítico, agora com ≈ 11,4 MB de código, referenciando caminhos em vez de Base64.
**Onda 1 (Etapa 4):** `bootstrap.js` + `registro-modulos.js` + `eventos.js`; o módulo principal vira `nucleo-legado.js` carregado por `import()` depois do primeiro ecrã.
**Onda 2 (Etapa 5):** extrair por **marcador de seção** e por **kill-switch**, da periferia para o centro: (a) dados e constantes puros; (b) IIFEs já autocontidas (85); (c) sistemas com liga/desliga (Mochila V2, diagnósticos, ecologia, cavernas, oceano, submersa, arena, refúgio, multiplayer); (d) só por último o que toca `cena`, `renderer`, `estadoJogador`.
**Regra de ouro:** cada extração só acontece com (1) lista de símbolos que o trecho **lê** e **define**, (2) `export`/`import` ou `window.*` equivalente para cada um, (3) teste headless verde antes e depois, (4) nenhuma função duplicada. O que não puder ser extraído com segurança fica em `nucleo-legado.js`, **documentado**, em vez de forçado.
**Expectativa honesta:** com 5.284 funções e 4.707 bindings num escopo comum, a modularização completa é um trabalho de várias sessões. A Onda 0 já entrega a maior parte do ganho de carregamento. As ondas 1 e 2 avançam enquanto houver teste verde.

## 4. Riscos de migração
| # | Risco | Gravidade | Mitigação |
|---|---|---|---|
| R1 | Quebra de escopo léxico ao dividir o módulo | Alta | Ondas, mapa de símbolos, teste antes/depois, `nucleo-legado.js` como rede de segurança |
| R2 | Ordem de execução (bloco 15 antes do 16; scripts clássicos entre si) | Alta | Preservar ordem; `defer`/`type=module` só após análise |
| R3 | Perder o save local | Alta | Não mudar chaves nem `HUB_SAVE_GUARD`; mesma origem de página; teste de save/recarga |
| R4 | Áudio via `fetch(dataURL)` passa a `fetch(caminho)` | Média | O próprio código já prevê o padrão (`fetch(caminho)` citado nos comentários); testar decodificação em cada som |
| R5 | `BufferGeometryUtils` e `onnxruntime-web` dependem de rede | Média | Vendorizar na Etapa 3 e conferir licenças |
| R6 | CSP/segurança do Django bloquear Blob URL ou `eval`-like | Média | Definir CSP só após a Etapa 3; Blob URL e `import()` precisam de `script-src blob:` |
| R7 | Vazamento de loops/listeners ao sair dos mundos | Média | Criar cancelamento explícito por mundo na Etapa 6 e testar com contagem de rAF/listeners |
| R8 | Cache: arquivos grandes mudam e navegador usa versão velha | Média | Nome com hash (`ManifestStaticFilesStorage`) |
| R9 | Tamanho de resposta e memória no celular | Média | Áudio sob demanda; música de abertura em streaming |
| R10 | Imagens do carrossel exigem WebGL | Baixa | Capturas via Chromium headless (swiftshader) já testado; plano B: capturas manuais do Rogério |

## 5. Plano de testes (resumo; detalhes em `TESTES-PENDENTES.md`)
Automatizados (Chromium headless via `@sparticuz/chromium` + `playwright-core`, já funcionando aqui): carga sem erros, ponte, `testarMochilaV2` 36/36, entrada em caverna/submersa/oceano, save/recarga, contagem de scripts e módulos inicializados duas vezes, Django `manage.py test`.
Manuais (dependem de aparelho): toque em celular, Meta Quest, desempenho real, áudio real, multiplayer entre dois dispositivos.
