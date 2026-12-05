# Home imersiva — Etapa 9 (parcial): SEO
- `apps/site_publico/seo.py`, `/robots.txt`, `/sitemap.xml`; `DJANGO_INDEXAR=1` (padrão) liga SEO; `=0` mantém `noindex`, robots bloqueado e sem sitemap; ligado: canonical, og:url, og:image, JSON-LD e sitemap. `tests/test_seo.py` (+5). 45 testes do site público verdes.

# Home imersiva — Etapa 8: Sobre e contato
- Nova rota `/sobre/` (`apps.site_publico`): projeto, missão, visão, proposta pedagógica, tecnologia e Contato; item **Sobre** no menu e no rodapé.
- Contatos por configuração (`config/contato.py`, `DJANGO_CONTATO_*`), **vazios por padrão**. Formulário com validação, CSRF, honeypot, token de tempo assinado, limite por IP/global e envio por e-mail (nada é gravado). Sem destino configurado, o formulário não aparece.
- `tests/test_sobre.py` (+33 testes), `checagens.checar_sobre`, `static/portal/js/imersivo/sobre.js`, limite extra no `deploy/nginx-horizonte.conf`.

# Home imersiva (etapas 1–4)
- Nova Home luminosa com Hero 3D (Three.js reaproveitado do jogo), carrossel por vistas de câmera, portal de entrada, fallback sem WebGL, movimento reduzido.
- Dados em `conteudo.py` (HERO, SLIDES_IMERSIVOS, MENU, REINOS). Jogo e CSP inalterados.

# CHANGELOG.md

## Consolidação v35 — pacote único (base lotes 01–21 + patches M8, Quest, Instalar)
- `config/urls.py` com as rotas `instalar/`, `quest/`, `manifest-horizonte.webmanifest`, `sw-horizonte.js`, `.well-known/assetlinks.json`.
- `apps/hub/tests/test_modular.py`: 2 testes `test_cadeia_*_etapa_5` corrigidos (corpo cru para `desfazer_genericos`; item 28 do HUB). `manage.py test`: 123 testes.
- Lacuna documentada: passadas 6–11 de lotes (item 37 do HUB) não estavam nos uploads.

## Atalho instalável multiplataforma — `/instalar/` (Android, iPhone, Windows, Quest)
- `templates/pwa/instalar.html`, `static/portal/js/instalar.js`, `apple-touch-icon-180.png`, `qr-instalar.svg`, `config/pwa.py` (`pagina_instalar`), rota `instalar/`, `tools/gerar_pwa_instalar.py`, `tools/gerar_previa_instalar.py`, `previa/instalar.html`, `docs/ATALHO-INSTALAR.md`.
- `apps/hub/tests/test_pwa_instalar.py`: +6 testes (12 no total de PWA, OK em Django 5.2.20 mínimo). Não testado em aparelhos reais.

## Etapa 6 (M5), 5ª passada — IIFEs fechados (lote-folha-21)
- `tools/planejar_lotes.mjs` (`IIFE=1`), `tools/analisar_estado.mjs` (novo), `dados/lotes-onda1-5.json`, `testes_e2e/personagem_v375.py`, `docs/PARIDADE-ETAPA06-LOTES5.json`. Principal 9,65 → 8,71 MB. Paridade e e2e verdes; `manage.py test` não rodado.

## Etapa 6 (M5), lotes de folhas 4ª passada — lote-folha-20
- `dados/lotes-onda1-4.json` (49 lotes, 107 KB), `LOTES_JSONS` com 4 passadas, `docs/PARIDADE-ETAPA06-LOTES4.json`. Paridade e 11 e2e verdes; `manage.py test` não rodado.

## Etapa 6 (M5), lotes de folhas 3ª passada — lote-folha-16..19
- `tools/planejar_lotes.mjs` (`PERMITE_DEP=1`, `deps`, regra `temLeituraTardia`), `tools/gerar_jogo_modular.py` (imports entre lotes, `depende`, `lotes-onda1-3.json`), `dados/lotes-onda1-3.json`, `docs/PARIDADE-ETAPA06-LOTES3.json`. 185 lotes / 401 KB. Paridade e 11 e2e verdes; `manage.py test` não rodado (sem Django).

## Etapa 6 (M5), cortes 10 e 11 — flags-paineis e estado-mundo-dinamica
- Novos módulos gerados com setters: `js/modulos/flags-paineis.js` (6 flags de painel; 10 atribuições reescritas) e `js/modulos/estado-mundo-dinamica.js` (3 `let` em 3 trechos; 8 atribuições reescritas). `construcaoRotY` (usa `+=`) e `editorAvatarObj` ficaram no principal.
- `apps/hub/tests/test_modular.py`: +4 testes (83 OK); `testes_e2e/flags_mundo.py`; `docs/PARIDADE-ETAPA06-C11.json` (paridade verde, mesmos erros).

## Etapa 6 (M5), cortes 8 e 9 — mundo-dinamica-cena e entidades-mundo
- Novos módulos gerados (puros, sem setters): `js/modulos/mundo-dinamica-cena.js` (cena, luzes, chão e câmera do Mundo de Dinâmica; importa `THREE`) e `js/modulos/entidades-mundo.js` (`entidadesMundo`).
- `apps/hub/tests/test_modular.py`: +4 testes (79 OK no Django 5.2.19); `testes_e2e/mundo_entidades.py`; `docs/PARIDADE-ETAPA06-C9.json` (paridade verde, mesmos erros, só `HUB_MODULOS` a mais).

## Etapa 6 (M5), cortes 6 e 7 — estado-interior e avatar-grupo
- Novos módulos gerados: `js/modulos/estado-interior.js` (`dentroDeCasa`, `grupoSalaAtual`, `entidadesInterior`; 17 atribuições externas reescritas por AST em setters `trocar*`) e `js/modulos/avatar-grupo.js` (`grupoAvatar`).
- `tools/gerar_jogo_modular.py`: chave `import_principal` (import inserido após o corte), `reverter_edicoes` (reversão por posição + round-trip + trava contra `trocarNome(` no original).
- `apps/hub/tests/test_modular.py`: +6 testes; cadeia de reversão com 4 cortes genéricos. **Suíte Django real executada pela primeira vez: 75 testes OK** (Django 5.2.19).
- `testes_e2e/estado_interior.py`; `docs/PARIDADE-ETAPA06-C7.json` (paridade verde: 82 scripts, 7 canvas, mesmos erros; só o modular tem `HUB_MODULOS`).

## Etapa 5 (M4) — Núcleo, registro de módulos e bootstrap (concluída)
- `tools/gerar_jogo_modular.py`: extrai o prefixo do módulo (linhas 1–26) para `static/jogo/js/nucleo/carregador-three.js` sem alterar a lógica; gera `registro-modulos.js` e `bootstrap.js`; manifesto ganha `nucleo` (hashes: `prefixo + resto == módulo anterior`). Vendor extra (BufferGeometryUtils, LICENSE) passa a vir de `tools/vendor_extra/` quando não há `/tmp/npmchk`.
- `modulo-principal.js` importa bootstrap, carregador e registro (3 imports) e marca `modulo-principal` como `ativo` no fim. Nova global somente leitura: `window.HUB_MODULOS`.
- `tools/prefixos_seguros.mjs`, `tools/servir_local.py` (sem Django), `tools/medir_paridade.py`; `docs/PARIDADE-ETAPA05.json` (paridade verde).
- `apps/hub/tests/test_modular.py`: +7 testes (reversibilidade do corte, ordem dos imports, bindings vivos, ciclo de vida do registro via Node, sem preload).
- Decisões: R11 mantido (BufferGeometryUtils desligado); `onnxruntime-web` não embarcado (carga sob demanda sem modelos); R12 preload testado e revertido (aviso "não usado").

## Etapa 5 (M4), parte 3 — Viabilidade da Onda 0 (núcleo)
- `tools/escopo_reatribuicoes.mjs`: reatribuições reais a nomes de topo, com resolução de escopo (Acorn).
- `docs/NUCLEO-ONDA0.md` e `dados/nucleo-onda0.json`: 15 unidades do núcleo; `salvarEstado` reatribuída 45 vezes (stubs de autotestes), `mostrarToast` 5, `THREE` 3 (cadeia de fallback), `mortePermanenteAtiva` 4, `timeoutToast` 2; as outras 9 sem reatribuição.
- Achado R15: 2.750 dos 12.327 comandos de topo não são declarações (efeitos colaterais dependentes de ordem) e ficam fora do grafo.

## Etapa 5 (M4), parte 2 — Grafo de referências
- `tools/grafo_chamadas.mjs` + `tools/analisar_grafo.py`: grafo do módulo principal (9.919 unidades, 26.169 arestas), componentes fortemente conexos e níveis. Saída: `dados/grafo-resumo.json`; análise em `docs/GRAFO-CHAMADAS.md`.
- Achados: núcleo de 6 símbolos fecha em 15 unidades; 4.347 unidades sem dependências; só 3 ciclos grandes (39, 22, 10); 29 níveis. Proposta de ondas na doc.
- Continua pendente: `bootstrap.js`/registro (exige `apps/hub` e `static/jogo`).

## Etapa 5 (M4), parte 1 — Mapa de símbolos por AST
- `tools/gerar_mapa_simbolos.py` + `tools/mapa_simbolos.mjs` (Acorn): lê os 82 blocos `<script>` com `html.parser` e gera `dados/mapa-simbolos.json`.
- Resultado: módulo com 9.921 símbolos de topo e 1.434 atribuições a `window.*`; 8 nomes em mais de um bloco (nenhum conflito real nos 5 inspecionados; ver `docs/MAPA-SIMBOLOS.md`). Origem conferida (sha256).
- **Não feito ainda:** `bootstrap.js`/registro de módulos (precisam da árvore do projeto, `apps/hub` e `static/jogo`, que não estava no patch), decisão R11, preload de áudio.

## Etapa 4c — Autor no rodapé, história principal e chefes
- `base_portal.html`: rodapé com bloco **Autor** (nome, papel, obra/formato/idioma), links Explorar e Jogar; menu ganhou História e Chefes.
- `home.html`: seções **A história** (`#historia`: lenda de Aurion, 7 Fragmentos, reinos regentes, 6 disputas, abertura das Árvores Vivas) e **Os chefes** (`#chefes`: 10 cartões com imagem e ficha).
- `conteudo.py`: `AUTOR`, `HISTORIA`, `CHEFES` (fontes no próprio arquivo). `views.py` passa os novos dados.
- `static/portal/img/chefes/*.svg`: 10 ilustrações (rotuladas "Ilustração"; **não** são capturas do jogo). Gerador em `tools/gerar_ilustracoes_chefes.py`.
- `portal.css`: estilos de história, chefes e rodapé. `test_home.py`: teste de imagens separa cenas e chefes; +7 testes. `portal_home.py`: +5 verificações.
- Sem Django/rede no ambiente: testes conferidos com shim; suíte real pendente.

## Etapa 4 — Portal: base e Home (P1)
- `templates/base_portal.html`: base semântica (skip-link, `header`/`nav`/`main`/`footer`, `lang="pt-br"`, foco visível). Só links para páginas que existem (Início, Jogar).
- `apps/site_publico`: Home com `<h1>`, chamada para o jogo e **carrossel acessível** (anterior/próximo/rotação, setas do teclado, `aria-roledescription`, `aria-live`, sem autoplay por padrão, respeita `prefers-reduced-motion`, funciona sem JS).
- `static/portal/{css,js,img}`: CSS/JS próprios (nada importado do jogo); 2 **capturas reais** do jogo em WebP (menu inicial 20 KB; mundo central durante a introdução 44 KB), via Chromium 960×540.
- SEO básico só com dados verificados (nome, criador). **Sem** canonical, og:url, og:image, JSON-LD, e-mail ou domínio; `noindex` mantido até a P3.
- Corrigido durante o teste: `.botao{display:inline-block}` anulava o atributo `hidden` (botão de rotação aparecia oculto/sem JS). Regra `[hidden]{display:none!important}`.
- Removida a página provisória. 13 novos testes Django (27 no total) + `testes_e2e/portal_carrossel.mjs` (19 verificações no Chromium) + `capturar_jogo*.mjs`.
- **`/jogo/` e `/jogo-modular/` não foram alterados** (sha256 do original conferido).

## Etapa 3 — Extração de arquivos, Onda 0 (M3)
- `tools/gerar_jogo_modular.py`: extrai de `HUB_ECO_E33_leve.html` (sem alterá-lo) 39 CSS, 80 scripts clássicos, o módulo principal, o vendor (Three.js 0.185.0 core+module, jsQR 1.4.0, qrcode 1.5.3) e 6 áudios para `static/jogo/`; gera `apps/hub/jogo_modular/index.html` (203 KB) e `manifesto.json` (hashes).
- Módulo principal: 26,3 MB → 11,5 MB. Alterações controladas: 6 constantes de áudio viram URLs; 2 decodificações (`atob` de data URL) viram `fetch()+decodeAudioData`. Marcadas com `[M3 Onda 0]`.
- Bloco 15 (vendor em Base64 + Blob URL) → pequeno script inline com `__HUB_EMB_SRC` e `__HUB_URL_THREE` apontando para os arquivos.
- Nova rota `/jogo-modular/`. `/jogo/` segue servindo o original.
- 9 novos testes Django (14 no total) e `testes_e2e/paridade_jogo.mjs` (Chromium: 1.717 globais idênticas, 1.745 elementos, 1.428 regras CSS, mesmas mensagens de erro, 6 áudios decodificam, jsQR/QRCode executam).
- Achado R11: `BufferGeometryUtils` nunca carregou (import 'three' nu); **não** ativado.
- **O jogo original não foi modificado.**

## Etapa 2 — Estrutura Django (M2)
- Criado projeto Django 5.2 LTS: `config/`, `apps/hub`, `apps/site_publico`, `templates/`, `static/`, `jogo_original/`, `testes_e2e/`.
- `/jogo/` entrega `HUB_ECO_E33_leve.html` via `FileResponse` (byte a byte, só GET, `Cache-Control: no-cache`).
- `/` página provisória `noindex` com link para o jogo.
- 5 testes Django; script Playwright de carga (`testes_e2e/carga_jogo.mjs`).
- **O jogo original não foi modificado** (sha256 conferido).

## Etapa 1 — Auditoria (M1)
- Adicionados: `AUDITORIA.md`, `ARQUITETURA.md`, `MAPA-DEPENDENCIAS.md`, `INVENTARIO-ARQUIVOS.md`, `TESTES-PENDENTES.md`, `CHANGELOG.md`, `CHECKPOINT.md`, `MIGRACAO-STATUS.md`, `README.md`.
- Adicionados dados: `dados/blocos-script-style-E33.json` (offsets de 121 blocos), `dados/contrato-window.md`.
- Adicionadas ferramentas: `tools/audit.py` a `audit6.py`, `tools/gerar_inventario.py`.
- **Nenhum arquivo do jogo foi modificado.** A origem `HUB_ECO_E33_leve.html` permanece imutável (sha256 registrado).
- Descoberta: CSS = 39 blocos/577 KB (não 2 gigantes); áudio Base64 = 56,5 % do módulo; Three.js embutido por Blob URL; só 1 módulo ES.

## Etapa 0 (contexto)
- E33: contador "📚 N tesouros" na aba Coleção da Mochila V2; `testarMochilaV2` 36/36 em headless.

## P1b — Home em nível de loja
- Vitrine estilo Steam/Epic, carrossel com miniaturas/progresso/Pausar/toque, painel com ficha, recursos, criador.
- Conteúdo em `conteudo.py`; selos Captura/Arte; capturas 1920×1080 (reamostradas).
- Autoplay ligado por padrão (decisão 10 revista). `portal_home.py` substitui `portal_carrossel.mjs`.

## Etapa 6 (parcial)
- M5 Onda 1, corte 1: log de diagnóstico extraído para `js/modulos/log-diagnostico.js` com setters; paridade e testes verdes.
- M5 Onda 1, corte 2: constantes e fábricas do estado padrão em `js/modulos/estado-padrao.js`.
- M5 Onda 1, corte 3: estado do jogador/save em `js/modulos/estado-jogador.js`; 45 stubs de `salvarEstado` e 2 de `mortePermanenteAtiva` via setters; `tools/verificar_imports.mjs`.
- M5 Onda 1, cortes 4–5: `cena-base` e `toast`; `tools/reescrever_atribuicoes.mjs` (R15 por AST); `CORTES_GENERICOS`.
- M5 Onda 1, cortes 6–11: `estado-interior`, `avatar-grupo`, `mundo-dinamica-cena`, `entidades-mundo`, `flags-paineis`, `estado-mundo-dinamica` (setters por AST; reversão por posição).
- M5 Onda 1, corte 12: `estado-construcao` (7 variáveis, 7 setters; `construcaoRotY +=` reescrito); suíte 87 OK, paridade e 7 e2e verdes; `testes_e2e/estado_construcao.py`.
- Recuperado `MIGRACAO-STATUS.md` (estava com 0 bytes) como v18.
- M5 Onda 1, corte 13: `estado-poses-casa` (7 let com setters + 2 const); declarado no bootstrap; testes 90 OK; paridade e 8 e2e verdes; `testes_e2e/estado_poses_casa.py`.
- M5 Onda 1, corte 14: `estado-editor-avatar` (`editorAvatarObj`, 2 reatribuições -> setter); testes 93 OK; paridade e 9 e2e verdes; `testes_e2e/estado_editor_avatar.py`.
- M5 Onda 1, corte 15: `camera-principal` (camera, cameraRig, 2 constantes de eixos da prévia); imports próprios; testes 96 OK; 10 e2e verdes; `testes_e2e/camera_principal.py`.
- M5 Onda 1, lotes de folhas: `tools/planejar_lotes.mjs` + `dados/lotes-onda1.json`; 9 módulos `lote-folha-01..09` (114 lotes, 812 KB); principal 11,47 -> 10,67 MB; testes 99 OK; 11 e2e verdes; `testes_e2e/lotes_folha.py`.
- M5 Onda 1, 2ª passada de lotes: `dados/lotes-onda1-2.json`; 6 módulos `lote-folha-10..15` (443 lotes, 559 KB); corrigido buraco do planejador (lado esquerdo de atribuições); principal 10,67 -> 10,14 MB; paridade e 11 e2e verdes.
