# Mapa de símbolos por AST — Etapa 5 (M4), parte 1

Gerado por `tools/gerar_mapa_simbolos.py` (Acorn, `ecmaVersion: latest`) sobre `HUB_ECO_E33_leve.html`
(sha256 `5caf5322…8bf53`, conferido). Saída: `dados/mapa-simbolos.json` (~860 KB). O HTML não é alterado.

## Números
- **82 blocos `<script>` inline**: 1 módulo (`type=module`, o principal) e 81 clássicos. Todos foram analisados sem erro de sintaxe.
- **Módulo principal:** 12.327 instruções de nível superior; **9.921 símbolos** (5.125 `function`, 29 `async function`, 3.898 `const`, 857 `let`, 11 funções em `const`, 1 `var`); **1.434 atribuições a `window.*`** (1.107 no nível superior).
- **Clássicos:** 76 dos 82 blocos são só IIFE (sem símbolo de topo); 4 têm declarações de topo. Para esses, o mapa registra as atribuições a `window.*` em qualquer nível.
- **Maiores funções do módulo:** `atualizarEntidadesMundo` (~98 mil caracteres, linha 101140) e `atualizarAvatar` (~84 mil, linha 51433): candidatas a divisão na Onda 1/2.
- **Constantes enormes (áudio em Base64, no original):** `AUDIO_FAIRYTAIL_QUEST` 6,0 M, `MUSICA_ABERTURA_DATA_URL` 4,4 M, `SOM_APROXIMACAO_DRAGAO_DATAURL` 2,8 M, `AUDIO_DATAURL_ROSNADO_LOBO` 1,0 M. A M3 já as trocou por arquivos em `/jogo-modular/`.

## Dependência módulo → clássicos (por nome)
Só **5 blocos clássicos** (índices 2, 4, 13, 15, 46) definem nomes que o módulo referencia diretamente. Limite: o mapa vê identificadores, **não** acessos dinâmicos (`window[nome]`, `eval`, strings). A paridade em Chromium continua sendo a prova final.

## Nomes definidos em mais de um bloco (8)
Inspecionei 5 por amostra; nenhum é conflito real de sobrescrita:
| Nome | Blocos | O que é |
|---|---|---|
| `RECURSOS_V375`, `CHEFES_V375` | 44/48 e 52 | definição real (44, 48, com `if(window.X) return`) e **stub dentro de teste** (52) |
| `testarEcologiaCicloV375` | 56 e 57 | **decorador dependente de ordem**: 57 embrulha a função criada por 56 (56 deve vir antes) |
| `cenaOceanoV375` | 6 e 64 | módulo define; bloco 64 só lê/simula em teste |
| `__ARENA_ORIGEM_MENU` | 0 e 6 | **flag de estado compartilhado**: o menu (0) liga, o módulo (6) lê e desliga |
Não inspecionados: `__REFUGIO_ORIGEM_MENU` (0/6, provável mesma flag), `cenaCavernaV375` (6/63), `MISSOES_V375` (49/52). Regra para a M5: **preservar a ordem de execução** e não duplicar nem renomear esses globais.

## Limites
Só nível superior literal (declarações dentro de `if`/`try`/blocos soltos não entram em `simbolos`; atribuições a `window.*` entram em qualquer nível). Sem grafo função→função; sem análise de escopo. Próximo passo (M5): grafo de chamadas das funções do módulo para escolher os cortes da Onda 1.

## Como reproduzir
`ACORN_DIR=<pasta node_modules com acorn e acorn-walk> python tools/gerar_mapa_simbolos.py HUB_ECO_E33_leve.html dados/mapa-simbolos.json`
