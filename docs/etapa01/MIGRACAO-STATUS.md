# MIGRACAO-STATUS.md (HUB DO PROJETO)

## 1. Identificação
- Projeto: Horizonte do Conhecimento — migração para Django + portal institucional/SEO
- Versão do HUB: 10 · Etapa atual: **5 de 14 concluída (M4: núcleo, registro de módulos e bootstrap; paridade verde)** · Status: em andamento
- Origem imutável: `HUB_ECO_E33_leve.html` (sha256 `5caf5322e5514960dbdbc05daab05c3d3749a22446f664b95b84a0038078bf53`)
- Conclusão estimada do escopo total: 36 %

## 2. Objetivo
Transportar o jogo existente para um projeto Django profissional (jogo 3D modular com carregamento progressivo) e criar o portal institucional com SEO, sem perder recursos nem saves.

## 3. Tecnologias
Python/Django (alvo), JavaScript ES Modules, Three.js 0.185.0, WebRTC (multiplayer manual), WebXR, Playwright + Chromium (testes).

## 4. Plano em 14 etapas
Os dois prompts foram combinados. **[M]** = migração Django; **[P]** = portal/SEO.
| Nº | Código | Etapa | Entrega principal | Status |
|---|---|---|---|---|
| 1 | M1 | Auditoria completa | 7 documentos + scripts de auditoria | **concluída** |
| 2 | M2 | Estrutura Django | Projeto rodando; Django serve o HTML original sem alteração em `/jogo/` | **concluída** |
| 3 | M3 | Extração de arquivos | JS, CSS, áudio, vendor em `static/`; ordem preservada; teste de carga | **concluída** (Onda 0) |
| 4 | P1 | Portal: base e Home | Templates, cabeçalho/rodapé, Home com carrossel acessível, capturas reais do jogo | **concluída** (refeita na **P1b**: vitrine estilo Steam/Epic) |
| 5 | M4 | Núcleo e inicialização | `bootstrap.js`, registro de módulos, AST de símbolos | **concluída** (núcleo = carregador do Three; AST, grafo e viabilidade feitos; paridade verde) |
| 6 | M5 | Modularização funcional | Ondas 1 e 2 de extração, com teste verde a cada onda | pendente |
| 7 | M6 | Carregamento progressivo | `import()`, carga por mundo, ativar/desativar | pendente |
| 8 | P2 | Portal: seções e páginas | Seções B–M, páginas internas com conteúdo verificado, criador | pendente |
| 9 | P3 | Portal: SEO técnico | sitemap, robots, canonical, Open Graph, JSON-LD, 404/500 | pendente |
| 10 | M7 | Otimização | CSS, cache com hash, memória, medições comparadas à linha de base | pendente |
| 11 | M8 | Segurança e backend | Settings por ambiente, CSP, rate limit, modelos de jogador/progresso | pendente |
| 12 | P4 | Admin e blog | Conteúdo editável no admin, estrutura de artigos | pendente |
| 13 | M9 | Testes completos | Suíte automatizada + checklist manual | pendente |
| 14 | M10 | Entrega | Documentação de arquitetura, execução e deploy; pendências | pendente |

## 5. Arquivos desta etapa (P1)
`templates/base_portal.html`, `apps/site_publico/{views.py,urls.py,templates/site_publico/home.html,tests/test_home.py}`, `static/portal/{css/portal.css,js/carrossel.js,img/captura-menu.webp,img/captura-mundo.webp}`, `testes_e2e/{portal_carrossel,capturar_jogo,capturar_jogo_aventura}.mjs`, `docs/{RESULTADO-ETAPA-04.md,ACESSIBILIDADE-P1.md}`. Removido: `provisoria.html`. (Arquivos da M3 permanecem; ver `docs/RESULTADO-ETAPA-03.md`.)

## 5b. Arquivos da P1b
Novos: `apps/site_publico/conteudo.py` (SLIDES/RECURSOS/FICHA), `static/portal/img/captura-{menu,mundo}-2x.webp`, `testes_e2e/portal_home.py`, `docs/{BRIEFING-ARTE-HOME,RESULTADO-ETAPA-04b}.md`, `CHECKPOINT-ETAPA-04b.md`. Reescritos: `home.html`, `base_portal.html` (cabeçalho), `portal.css`, `carrossel.js`, `views.py`, `tests/test_home.py`. Removido: `testes_e2e/portal_carrossel.mjs` (testava o comportamento antigo).

## 5c. Arquivos da 4c
Novos: `static/portal/img/chefes/*.svg` (10), `tools/gerar_ilustracoes_chefes.py`, `docs/RESULTADO-ETAPA-04c.md`, `CHECKPOINT-ETAPA-04c.md`. Alterados: `conteudo.py` (AUTOR/HISTORIA/CHEFES), `views.py`, `home.html`, `base_portal.html` (rodapé + menu), `portal.css`, `tests/test_home.py` (+7 testes), `testes_e2e/portal_home.py` (+5 verificações), `CHANGELOG.md`.

## 5d. Arquivos da Etapa 5 (parte 1)
Novos: `tools/gerar_mapa_simbolos.py`, `tools/mapa_simbolos.mjs`, `dados/mapa-simbolos.json`, `docs/MAPA-SIMBOLOS.md`, `tools/analisar_grafo.py`, `tools/grafo_chamadas.mjs`, `dados/grafo-resumo.json`, `docs/GRAFO-CHAMADAS.md`, `tools/escopo_reatribuicoes.mjs`, `dados/nucleo-onda0.json`, `docs/NUCLEO-ONDA0.md`, `CHECKPOINT-ETAPA-05-PARCIAL.md`.

## 5e. Arquivos da Etapa 5 (parte 2: núcleo real)
Novos: `static/jogo/js/nucleo/{registro-modulos,bootstrap,carregador-three}.js` (gerados), `tools/prefixos_seguros.mjs`, `tools/servir_local.py`, `tools/medir_paridade.py`, `tools/vendor_extra/three-0.185.0/` (BufferGeometryUtils + LICENSE), `docs/PARIDADE-ETAPA05.json`, `docs/RESULTADO-ETAPA-05.md`, `CHECKPOINT-ETAPA-05.md`. Alterados: `tools/gerar_jogo_modular.py` (núcleo + vendor robusto), `static/jogo/js/modulo-principal.js` (gerado), `apps/hub/jogo_modular/manifesto.json` (seção `nucleo`), `apps/hub/tests/test_modular.py` (+7 testes), `docs/NUCLEO-ONDA0.md`.

## 6. Decisões
1. Ordem de execução intercalada M/P (portal só depende da estrutura Django e das capturas do jogo).
2. Portal e jogo independentes (rotas, CSS e JS próprios).
3. Onda 0 (áudio, vendor, CSS, scripts clássicos) antes de tocar no módulo principal. **Feita.**
4. Nenhuma página SEO sem conteúdo original verificado; nenhuma funcionalidade pedagógica afirmada sem existir.
5. Base do jogo: E33.
6. `/jogo/` (original) e `/jogo-modular/` (gerado) convivem até a paridade completa; o original é a referência.
7. O gerador é a fonte da verdade: o HTML/estáticos modulares são **gerados**, não editados à mão; cada bloco tem hash no manifesto.
8. `id` dos `<style>/<script>` foi mantido nos `<link>/<script src>` (nenhum JS os lê, mas preserva o contrato).
9. `BufferGeometryUtils` **não** foi ligado ao jogo (ver R11); copiado sem alteração em `vendor/` para decisão futura.
10. (P1; **autoplay revisto na P1b**) Portal sem `canonical`/`og:url`/`og:image`/JSON-LD e com `noindex` até existir domínio verificado (P3). Menu só com páginas existentes. Carrossel só com cenas reais ou arte rotulada. **P1b: rotação de 7 s ligada por padrão (exceto movimento reduzido), Pausar sempre visível, pausa com mouse/foco/aba oculta.**
11. (P1b) Conteúdo da Home vem de `conteudo.py`; cena = `tipo` "captura" (selo "Captura do jogo") ou "arte" (selo "Arte conceitual"); nunca sem rótulo. IA só entra conforme `docs/BRIEFING-ARTE-HOME.md`.
12. (P1b) Layout: celular = título → cenas → ficha → botões; desktop ≥ 64 rem = visor 8/12 + painel 4/12. Sem fontes externas.
13. (4c) Imagens dos chefes são **ilustrações SVG do portal**, com selo "Ilustração" e aviso na seção; nunca apresentadas como captura. Trocar por capturas reais quando houver Three.js/rede para renderizar a Arena. A lenda de Aurion e os fatos dos chefes vêm do código E33 (`KR_DADOS_HISTORIA`, `ARENA_CHEFES_REGISTRO`, `OC_MINIBOSS`, `HUB_*_CFG`). Rodapé do autor só com dados verificados.
14. (Etapa 5) Núcleo = prefixo do módulo (linhas 1–26: carga do Three.js e BufferGeometryUtils) movido SEM alterar a lógica para `js/nucleo/carregador-three.js`; `modulo-principal.js` passa a importá-lo. Prova: `prefixo + resto == módulo anterior` por sha256 (manifesto, teste). Única global nova: `window.HUB_MODULOS` (somente leitura: `listar`, `estado`), declarada como esperada na paridade.
15. (Etapa 5) R11 mantido: `BufferGeometryUtils` continua desligado (igual ao original; ligá-lo exige import map e mudaria o desempenho/visual da Vila: tratar na M5 com paridade visual). `onnxruntime-web`: só é carregado sob demanda se houver modelo Piper cadastrado (`PIPER_MODELOS` vazio): não será embarcado agora.
16. (Etapa 5) R12: `<link rel=preload>` da música de abertura foi TESTADO e REVERTIDO: a música só é buscada após interação do usuário e o preload gera aviso "preloaded but not used" (quebra a igualdade de mensagens). Alternativa a testar com gesto simulado: `prefetch` ou iniciar o fetch no boot.

## 7. Pendências
- **Alta (M5, Etapa 6):** Onda 1 de modularização: próximos cortes por ondas (`docs/GRAFO-CHAMADAS.md`, `tools/prefixos_seguros.mjs`); o próximo prefixo seguro exige setters (`editorAvatarObj`, `logDiagnostico`… são `let` reatribuídos fora do prefixo); funções de troca para `salvarEstado`/`mostrarToast`/`mortePermanenteAtiva`/`timeoutToast` (R15); preservar a ordem dos 2.750 comandos de topo e dos globais duplicados (R14); mover os 9 GLBs de armas (`WGLB_B64`, ~0,8 MB Base64) para arquivos; decidir preload/prefetch de áudio (R12) com teste de gesto.
- **Média (4c):** capturas reais dos chefes (substituir SVG); confirmar jogando que a lenda de Aurion aparece em tela; rodar `manage.py test` (suíte Django real nunca rodou desde a 4b).
- **Média (P1):** capturar mais cenas do jogo (a captura do mundo central pegou a introdução em transição, renderização por software); trocar `noindex` por indexação + canonical/OG/JSON-LD na P3 quando houver domínio.
- **Média:** foto do criador, e-mail/contato, domínio, política de privacidade/termos, gratuidade, faixa etária; decidir se as vozes TTS locais (`audio/voices/*`, hoje sondadas via HEAD) serão servidas ou a sonda removida.
- **Baixa:** 9 `@font-face`; ETag/cache com hash (M7).

## 8. Bugs conhecidos / riscos
R1–R10 em `docs/etapa01/AUDITORIA.md` §4. Novos:
- **R11 (achado):** `BufferGeometryUtils` importado de CDN usa `import … from 'three'` (especificador nu, sem import map) ⇒ **sempre falha, também no original**; "mesclagem de geometria da Vila" sempre esteve desligada. Mantido idêntico.
- **R12:** áudio passou de embutido para arquivo: a 1ª música (musica-abertura 3,3 MB; fairytail-quest 4,5 MB) depende de rede. Mitigação planejada: preload.
- **R13:** 80 requisições de scripts + 39 CSS (HTTP/1.1 local OK; em produção usar HTTP/2 e depois agrupar na M7).
Falhas pré-existentes dos testes do jogo (KrArvoresE08/E09/E09b/E10, Trilhas E04_1/E05_1/E07_1/E08_1) não são regressões.
- **R14 (achado, Etapa 5):** 8 nomes aparecem em mais de um bloco; entre eles um decorador dependente de ordem (`testarEcologiaCicloV375`, 56→57) e flags compartilhadas menu↔módulo (`__ARENA_ORIGEM_MENU`). A M5 deve preservar a ordem de execução.
- **R15 (achado, Etapa 5):** 2.750 dos 12.327 comandos de topo do módulo não são declarações (1.559 atribuições, 769 chamadas, 226 `try`, 103 IIFE…) e dependem da ordem; o grafo não os vê. Módulo ES não reatribui import: `salvarEstado` (45 stubs de teste), `mostrarToast` (5), `THREE` (3), `mortePermanenteAtiva` (4), `timeoutToast` (2) exigem funções de troca ou ficar no mesmo módulo (`docs/NUCLEO-ONDA0.md`).

## 9. Aprendizados
- Regex sobre HTML é perigoso: comentários HTML citam `<script>`/`<style>`. Usar `html.parser` ou ignorar comentários (feito em `tools/audit.py` e nos testes).
- Os offsets de `dados/blocos-script-style-E33.json` são em **caracteres** (texto decodificado), não em bytes.
- `@sparticuz/chromium` + `playwright-core` funciona; usar `args: chromium.args` **puro**; processos em segundo plano morrem entre chamadas (subir servidor e testar no mesmo comando); `page.screenshot` estoura o tempo com WebGL por software (tornar opcional).
- `assertNotIn` com texto gigante despeja o texto na falha: usar regex/booleano em arquivos grandes.
- `decodeAudioData` esvazia o `ArrayBuffer` (ler `byteLength` antes).
- `FileResponse` entrega HTML grande sem templates; `/jogo/` com barra final faz URLs relativas resolverem em `/jogo/...`.
- Falhas de rede residuais (CDN `BufferGeometryUtils`, HEAD 404 `audio/voices/...`) são idênticas à linha de base.

- (P1) O atributo `hidden` perde para `display:` de classe de autor: sempre ter `[hidden]{display:none!important}`.
- (P1) Captura WebGL no Chromium funciona com viewport 960×540 e espera ~12–15 s (software); menu inicial é estável, o mundo ainda está na introdução após ~18 s.
- (P1) Teste de skip-link: o 1º `Tab` da página precisa cair nele; testar também 360 px (sem rolagem horizontal), `reducedMotion` e JS desligado.
- (Etapa 5) Acorn e acorn-walk existiam localmente (`/opt/npm-tools`); o módulo de 26 MB é analisado em ~3 s. `time` não existe em `sh -c`: usar `bash -c`. Regex com `\\w*` inicial trava em arquivos grandes.
- (Etapa 5) Um HTML local pode ser medido sem Django (`tools/servir_local.py`) e o jogo roda em Chromium headless com SwiftShader; `pkill -f <nome>` mata o próprio shell se o nome está na linha de comando; regenerar com `gerar_jogo_modular.py` apaga `static/jogo/` (por isso o vendor extra agora fica em `tools/vendor_extra/`).

## 10. Próxima etapa
**Etapa 6 (M5 · Modularização funcional, Onda 1).** Partir do núcleo já pronto (`js/nucleo/`) e de `docs/GRAFO-CHAMADAS.md`: extrair as próximas unidades em módulos ES, um corte por vez, com `tools/prefixos_seguros.mjs`, `tools/medir_paridade.py` e `manage.py test` verdes a cada corte; registrar cada módulo em `registro-modulos.js`. Não alterar `/jogo/`.

## 11. Prompt curto de retomada
> Projeto Horizonte do Conhecimento (Django). Etapas 1–5 concluídas (+4b Home estilo loja, +4c autor/história/chefes): `/jogo/` original byte a byte; `/jogo-modular/` gerado por `tools/gerar_jogo_modular.py` com núcleo em `static/jogo/js/nucleo/` (registro de módulos, bootstrap, carregador do Three; `window.HUB_MODULOS`); paridade original×modular provada no Chromium (`docs/PARIDADE-ETAPA05.json`). Siga `MIGRACAO-STATUS.md` v10. Próxima: Etapa 6 (M5): Onda 1 de modularização, um corte por vez, com paridade e testes verdes; rode `python manage.py test` antes (a suíte Django real ainda não rodou no ambiente do assistente).

## 12. Bloco estruturado
```
projeto: horizonte-django
etapa_atual: 5/14 (M4 núcleo/registro/bootstrap) concluída; paridade Chromium verde; suíte Django NÃO rodada (sem Django no ambiente)
proxima_etapa: 6 (M5 modularização, Onda 1)
origem: HUB_ECO_E33_leve.html sha256 5caf5322e5514960dbdbc05daab05c3d3749a22446f664b95b84a0038078bf53
rotas: / (Home do portal) · /jogo/ (original) · /jogo-modular/ (gerado)
decisoes_criticas: ordem bloco15→bloco16; save local intacto; portal separado; gerador é a fonte; BGU não ligado (R11)
pendencias_criticas: Onda 1 (setters R15, ordem R14); GLBs de armas; prefetch de áudio (R12); dados do criador/contato/domínio; rodar manage.py test
```
