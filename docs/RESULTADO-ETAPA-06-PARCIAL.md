# Resultado da Etapa 6 (M5 · Onda 1) — PARCIAL: cortes 1 a 15 + lotes de folhas

## Feito
Primeiro corte do módulo principal além do núcleo: o **log de diagnóstico** (`CHAVE_LOG_DIAGNOSTICO` … listener de `resize`; 3,7 KB) virou `static/jogo/js/modulos/log-diagnostico.js`, gerado por `tools/gerar_jogo_modular.py` (`extrair_log_diagnostico`). O trecho é o original, sem alteração de lógica (hash em `manifesto.onda1.cortes[0]`).
- Análise (Acorn): trecho sem dependências do resto; 7 nomes usados fora; 2 `let` reatribuídos fora (`logDiagnostico`, `_logDiagnosticoPendenteSalvar`, ambos só no botão "limpar log") → setters `redefinirLogDiagnostico`, `marcarLogDiagnosticoPendente`; único trecho do principal alterado (2 linhas).
- Ordem preservada: `import` do log vem depois do carregador do Three (o console só é envolvido depois da carga, como no original). Registro: `log-diagnostico` declarado no bootstrap; `modulo-principal` depende dele.

## Corte 2 — `js/modulos/estado-padrao.js`
Trecho contíguo e **puro** logo depois do log: `FATOR_ESCALA_MUNDO`, `FATOR_ALTURA_EXTRA_AVATAR`, `CHAVE_SAVE`, `TAXA_DIAMANTE_PARA_ESTRELA`, `PERFIS_GRAFICOS_NOMES`, `estadoPadrao`, `estadoCavernaPadrao` (11,8 KB; 0 dependências; 0 reatribuições; sem setters). Movido sem alterar a lógica; só `import` no principal. Gerado por `extrair_estado_padrao()`; hash em `manifesto.onda1.cortes[1]`; reversão encadeada reconstrói o hash da Etapa 5.

## Corte 3 — `js/modulos/estado-jogador.js`
Estado do jogador e salvamento: `estadoSubmersaPadraoCS`; `obterOuCriarEstadoCaverna`, `registrarSerMortoPermanentemente`, `serFoiMortoPermanentemente`, `carregarEstado`, `estadoJogador`, `window.estadoJogador`, `mortePermanenteAtiva` + `window.HUB_SAVE_GUARD`, `_idIntervaloAutoSave`, `salvarEstado`, autosave e ouvintes `visibilitychange`/`pagehide`/`beforeunload`; `reiniciarAutoSave`. **3 trechos verbatim** (33 KB, hash por trecho no manifesto), sem alterar a lógica.
- **R15 resolvido para estas unidades:** os **45 stubs** de autoteste `salvarEstado = …` viraram `trocarSalvarEstado(…)` (substituição exata por regex, conferida: 45) e as **2** atribuições `mortePermanenteAtiva = true;` viraram `definirMortePermanenteAtiva(true);`. `salvarEstado` continua sendo binding vivo: quem chama no módulo principal enxerga a troca.
- Importa de `estado-padrao.js`: `CHAVE_SAVE`, `TAXA_DIAMANTE_PARA_ESTRELA`, `PERFIS_GRAFICOS_NOMES`, `estadoPadrao`, `estadoCavernaPadrao`. Nova ferramenta `tools/verificar_imports.mjs` (estática) pegou 2 importações que faltavam na 1ª geração.
- Efeito de ordem: `estadoJogador = carregarEstado()` agora roda no momento do `import` (antes do corpo do principal), depois do log e do estado padrão; só depende de `localStorage`, `window.RA_PREFS` (script clássico, já carregado) e dos módulos anteriores.

## Cortes 4 e 5 — `js/modulos/cena-base.js` e `js/modulos/toast.js`
- **cena-base (corte 4):** `cena`, `cenaInterior` e as duas luzes do interior (814 bytes; importa `THREE` do carregador). Prefixo seguro apontado por `tools/prefixos_seguros.mjs` (k=7); sem reatribuição.
- **toast (corte 5):** `timeoutToast`, `mostrarToast`, `mostrarToastAnimado` (1,2 KB). Reatribuídos por wrappers de runtime fora do trecho (**7 sites**: 5 de `mostrarToast`, 2 de `mostrarToastAnimado`; HUB_WONDER, HUB_TVR, HUB_MQ4, HUB_MQ6).
- **Ferramenta nova `tools/reescrever_atribuicoes.mjs`** (Acorn): reescreve `nome = expr` → `trocarNome(expr)` por AST, com checagem de sombreamento e formas não suportadas; as 7 edições (antigo/novo) estão no manifesto, e os testes desfazem exatamente. `CORTES_GENERICOS` no gerador define novos cortes só com dados.

## Cortes 6 e 7 — `js/modulos/estado-interior.js` e `js/modulos/avatar-grupo.js`
- **estado-interior (corte 6):** `let dentroDeCasa`, `grupoSalaAtual`, `entidadesInterior` (277 bytes, 3 linhas contíguas depois de `cena-base`). Reatribuídos fora: **17 sites** reescritos por AST em `trocarDentroDeCasa` (12), `trocarGrupoSalaAtual` (4), `trocarEntidadesInterior` (1); as leituras continuam sendo bindings vivos.
- **avatar-grupo (corte 7):** `const grupoAvatar = new THREE.Group();` (39 bytes, isolado ~linha 44061; 2.138 usos, 0 reatribuições). Importa só `THREE`. `typeof grupoAvatar` das funções antigas passa a ser sempre definido.
- **Duas correções de ferramenta** (detalhes em `MIGRACAO-STATUS.md` §6 item 18): (a) `import` inserido **depois** do corte (`import_principal`), porque o reescritor AST dos cortes anteriores acusava redeclaração; (b) reversão das edições **por posição**, porque `trocarDentroDeCasa(null)` se repete; o gerador agora prova o round-trip exato.

## Cortes 8 e 9 — `js/modulos/mundo-dinamica-cena.js` e `js/modulos/entidades-mundo.js`
- **mundo-dinamica-cena:** `cenaMundoDinamica`, `luzAmbienteMundoDinamica`, `luzDirecionalMundoDinamica`, `chaoMundoDinamica`, `cameraMundoDinamica` (trecho verbatim contíguo, só `THREE`, 0 reatribuições, 0 setters). **entidades-mundo:** `const entidadesMundo = [];` (283 usos, sem reatribuição).
- Prova: `manage.py test` **79 OK**; paridade (`docs/PARIDADE-ETAPA06-C9.json`): 82 scripts, 1.745 elementos, mesmos erros, só `HUB_MODULOS` a mais; os 5 e2e VERDES (`mundo_entidades.py` confirma Scene com 3 filhos, luzes, chão, câmera fov 50 e que o jogo preencheu `entidadesMundo`); `/jogo/` intocado.
- Ao olhar o que vem depois, o prefixo seguro acaba: os `let` seguintes (flags de painel, `editorAvatarObj`, `*MundoDinamica`) são reatribuídos fora e pedem setters (cortes seguintes).

## Cortes 10 e 11 — `js/modulos/flags-paineis.js` e `js/modulos/estado-mundo-dinamica.js`
- **flags-paineis:** `mapaAberto`, `galeriaAberta`, `editorAvatarAberto`, `seletorPortalAberto`, `quizAberto`, `modoEditarAtivo` (6 linhas contíguas, 169 bytes); 10 atribuições externas reescritas em `trocar*`. **estado-mundo-dinamica:** `dentroMundoDinamica`, `avatarMundoDinamica`, `modoCameraMundoDinamica` (3 trechos não contíguos, 107 bytes); 8 sites reescritos.
- **Limite encontrado:** `construcaoRotY` é alterada com `+=`; o reescritor AST recusa atribuição composta, então a linha `let construcaoAtiva=false, …, construcaoUidOrigem=null;` permaneceu no principal (corte parcial das flags em vez de forçar).
- Prova: `manage.py test` **83 OK**; paridade (`docs/PARIDADE-ETAPA06-C11.json`): 82 scripts, 1.745 elementos, mesmos erros, só `HUB_MODULOS` a mais; 6 e2e VERDES (`flags_mundo.py`: estados iniciais, 6 setters de flag com devolução/restauração, 3 setters do Mundo de Dinâmica, registro com 11 módulos + principal); `/jogo/` intocado.

## Provas (cortes 6 e 7)
- **Suíte Django real (primeira vez): `manage.py test` → 75 testes OK** (Django 5.2.19; inclui `test_rota_modular_200`, antes só rodava no simulador). Antes dos cortes: 69 OK; +6 testes novos.
- Paridade Chromium (`docs/PARIDADE-ETAPA06-C7.json`): 82 scripts, 7 canvas, Three r185, 1.745 elementos, 834 ids; globais só no original: 0; só no modular: `HUB_MODULOS`; **mesmos erros**; 9 módulos ativos no registro.
- `testes_e2e/estado_interior.py` **VERDE** (original e modular: `window.grupoAvatar` é `THREE.Group` com filhos, sem ReferenceError/TDZ; modular: estado inicial, `grupoAvatar` idêntico ao do módulo, setters trocam/devolvem/restauram o binding).
- `log_diagnostico.py`, `estado_jogador.py`, `toast_cena.py`: continuam **VERDES** com os 9 módulos.
- `tools/verificar_imports.mjs`: sem importações faltando. `/jogo/` original: sha256 `5caf5322…8bf53` conferido, intocado.

## NÃO provado (cortes 6 e 7)
Entrar/sair de uma casa jogando (`entrarNaCasa`/`sairDaCasa` não estão em `window`; o caminho é coberto por reversão exata das 17 edições + setters, não por interação); jogabilidade além da carga; GPU real.

## Provas (cortes 1–5)
- Paridade Chromium (`docs/PARIDADE-ETAPA06-C5.json (C1–C3 em ...-C1/C2/C3.json)`): 82 scripts, 7 canvas, Three r185, 1.745 elementos; globais só no original: 0; só no modular: `HUB_MODULOS`; **mesmas 7 mensagens**; registro: carregador-three, log-diagnostico, estado-padrao, estado-jogador, cena-base, toast, modulo-principal ativos.
- `testes_e2e/estado_jogador.py`: autosave grava o save v2 nos dois jogos; `window.estadoJogador` é o mesmo objeto do módulo; `HUB_SAVE_GUARD.travar()` bloqueia `salvarEstado`; `trocarSalvarEstado`/`definirMortePermanenteAtiva` trocam o binding e restauram. **VERDE**.
- `testes_e2e/toast_cena.py`: `window.mostrarToast` (passando pelos wrappers de runtime) ativa e some o toast nos dois jogos; no modular, `cena`/`cenaInterior` são `THREE.Scene` distintas, `trocarMostrarToast` troca e restaura o binding. **VERDE**.
- `testes_e2e/log_diagnostico.py` e `estado_jogador.py` (continuam verdes): sessão registrada, `console.log/warn` espelhados e persistidos (original e modular); setters trocam o binding vivo e persistem. **VERDE**.
- Testes Django (`apps/hub/tests/test_modular.py`, 24 novos + 6 ajustados): 39 de 40 passam no simulador; o 24º (`test_rota_modular_200`) usa `self.client` e só roda no Django real.
- `/jogo/` original: sha256 conferido, intocado.

## NÃO provado
`manage.py test` real; jogabilidade além da carga; GPU real; botão "limpar log" via interface (testado pelos setters).

## Próximo (histórico da versão anterior; hoje: corte 8, ver `MIGRACAO-STATUS.md` §10)
Corte 6 (feito): `let dentroDeCasa`, `grupoSalaAtual`, `entidadesInterior` (reatribuídos) e `grupoAvatar` (linha ~44061, não contíguo) usando `CORTES_GENERICOS` + `reescrever_atribuicoes`; depois folhas por nível do grafo (`docs/GRAFO-CHAMADAS.md`).

## Corte 12 — `js/modulos/estado-construcao.js`
`let construcaoAtiva, construcaoItem, construcaoFantasma, construcaoRotY, construcaoGrade, construcaoColidindo, construcaoUidOrigem` (167 bytes) com 7 setters `trocar*`; `construcaoRotY += x` virou `trocarConstrucaoRotY(construcaoRotY + (x))`. Prova: `manage.py test` **87 OK**; paridade (`docs/PARIDADE-ETAPA06-C12.json`, reconferida): 82 scripts, 1.745 elementos, mesmos 7 erros, só `HUB_MODULOS` a mais, 14 módulos ativos; `verificar_imports.mjs` sem faltas; 7 e2e VERDES; `/jogo/` sha256 conferido. NÃO provado: construir/rotacionar item jogando; GPU real.
## Corte 13 — `js/modulos/estado-poses-casa.js`
Bloco contíguo `posSaidaCasa` … `faseConversaAvatar`: 7 `let` com setters + 2 `const` exportadas. `faseConversaAvatar += delta*3` virou `trocarFaseConversaAvatar(faseConversaAvatar + (delta * 3))`; `conversandoAvatarTempoRestante` tem 9 reatribuições reescritas. Prova: `manage.py test` **90 OK** (3 testes novos; contagens/hashes dos cortes anteriores atualizados); paridade (`docs/PARIDADE-ETAPA06-C13.json`): 82 scripts, 1.745 elementos, mesmos 7 erros, 15 módulos; 8 e2e VERDES. Defeito achado e corrigido no caminho: módulo não declarado no registro (`declarar` ausente). NÃO provado: laço de animação rodando a conversa (exige iniciar o jogo pela UI); GPU real.
## Corte 14 — `js/modulos/estado-editor-avatar.js`
`let editorAvatarObj = null;` (40 usos; 2 reatribuições reescritas para `trocarEditorAvatarObj`). Prova: `manage.py test` **93 OK**; paridade (`docs/PARIDADE-ETAPA06-C14.json`): 82 scripts, 1.745 elementos, mesmos 7 erros, 16 módulos; 9 e2e VERDES. NÃO provado: abrir o Editor de Avatar em execução; GPU real.
## Corte 15 — `js/modulos/camera-principal.js`
`PIVOS_EIXOS_PREVIEW_AVATAR`, `TAMANHO_EIXO_PREVIEW_AVATAR`, `camera`, `cameraRig` (+ `cena.add(cameraRig)`); imports de `THREE` e `cena`. Prova: `manage.py test` **96 OK**; paridade (`docs/PARIDADE-ETAPA06-C15.json`): 82 scripts, mesmos 7 erros, 17 módulos, só `HUB_MODULOS` a mais; elementos 1.745/1.746 variam entre execuções (também no original); 10 e2e VERDES. NÃO provado: GPU real; câmera em jogo (movimento/colisão).
## Lotes de folhas — `js/modulos/lote-folha-01..09.js`
Método novo (item 23 do status): lotes contíguos de `function`/`const` fechadas, planejados por `tools/planejar_lotes.mjs`, 114 lotes em 9 módulos, 812 KB (7,2 % do principal). `verificar_imports.mjs` 0 erros; `manage.py test` **99 OK**; paridade idêntica (`docs/PARIDADE-ETAPA06-LOTES.json`); 11 e2e VERDES. NÃO provado: execução das funções movidas em jogo (cobertura estática + boot); GPU real.
## Lotes de folhas, 2ª passada — `js/modulos/lote-folha-10..15.js`
443 lotes (500 B ou mais), 559 KB (5,3 %). Planejador corrigido (lado esquerdo de atribuições). `verificar_imports.mjs` 0 erros em 30 módulos; paridade idêntica (`docs/PARIDADE-ETAPA06-LOTES2.json`); 11 e2e VERDES. NÃO provado: execução das funções movidas em jogo; GPU real.
## Balanço honesto
Módulos extraídos: 1517 KB de 11.2 MB (~13.3 %). Restam: lotes com dependência entre lotes (níveis 1–29), 3 ciclos e orquestradores.
## Lotes de folhas, 3ª passada — `js/modulos/lote-folha-16..19.js` (com dependência entre lotes)
185 lotes (500 B ou mais), 4 módulos, 401 KB (4,0 %); principal 10,14 → 9,75 MB. Novidade: os lotes importam de `lote-folha-01..15` (`deps` no JSON; `depende` no bootstrap). Defeito achado pela paridade e corrigido: `const` com leitura na carga de objeto preenchido depois pelo principal (`materialRostoLua`) agora fica no principal. `verificar_imports.mjs` 0 erros; paridade idêntica (`docs/PARIDADE-ETAPA06-LOTES3.json`); 11 e2e VERDES. NÃO provado: `manage.py test` (Django ausente nesta sessão); execução das funções movidas em jogo; GPU real.
## Balanço honesto (v24)
Módulos extraídos: ~1918 KB de ~11,2 MB (~17 %). Restam: lotes de níveis superiores (4ª passada em diante), 3 ciclos e orquestradores.
## Lotes de folhas, 4ª passada — `js/modulos/lote-folha-20.js`
49 lotes, 107 KB (1,1 %); principal 9,75 → 9,65 MB. Retorno decrescente: folhas esgotadas. `verificar_imports` 0 erros; paridade idêntica (`docs/PARIDADE-ETAPA06-LOTES4.json`); 11 e2e VERDES. NÃO provado: `manage.py test` (sem Django); execução em jogo; GPU real.
## 5ª passada — IIFEs fechados — `js/modulos/lote-folha-21.js`
15 peças, 911 KB (9,8 %), incluindo o IIFE `criarPersonagemV375` (891 KB); principal 9,65 → 8,71 MB. `verificar_imports` 0 erros; paridade idêntica (`docs/PARIDADE-ETAPA06-LOTES5.json`); 11 e2e + `personagem_v375.py` VERDES. NÃO provado: `manage.py test` (sem Django); criar o personagem em jogo; GPU real.
