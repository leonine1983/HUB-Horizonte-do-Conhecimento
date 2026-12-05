# Grafo de referências do módulo principal — Etapa 5 (M4), parte 2

Gerado por `tools/analisar_grafo.py` (Acorn + Tarjan) sobre `HUB_ECO_E33_leve.html`. Resumo em `dados/grafo-resumo.json`.
Aresta A→B: o texto da unidade A (função, const, let ou class de nível superior) usa o nome B, outra unidade de nível superior.
**É um limite superior**: não trata sombreamento de nomes (variável local com o mesmo nome conta como uso) nem acessos dinâmicos
(`window[nome]`, strings, `onclick` no HTML). Serve para planejar; a prova continua sendo a paridade em Chromium.

## Números
- **9.919 unidades**, **26.169 arestas**. O grafo é pouco acoplado: **9.801 componentes fortemente conexos** (quase tudo sem ciclo).
- **4.347 unidades não dependem de nenhuma outra** (2.784 `const`, 838 `let`, 724 `function`, 1 `var`); 236 delas nem são referenciadas por ninguém.
- Profundidade máxima da cadeia de dependências: **29 níveis**. Distribuição dos níveis 0–6: 4.347, 1.681, 893, 473, 457, 390, 301.
- Ciclos: só 3 grandes (**39**, **22** e **10** unidades; o resto é bem menor).
- Unidades que referenciam diretamente o núcleo: 2.335 (as outras 7.578 não).

## Núcleo compartilhado
Os mais referenciados: `THREE` (1.241 unidades), `estadoJogador` (574), `mostrarToast` (474), `grupoAvatar` (468), `cena` (274), `salvarEstado` (221). Esses 6 fecham, com suas dependências, em **apenas 15 unidades**: dá para formar um módulo de núcleo pequeno e estável (Onda 0).

## Proposta de ondas (sugestão para a parte 3, a validar com a paridade)
1. **Onda 0 — núcleo:** os 6 símbolos acima e as 9 dependências transitivas (15 unidades).
2. **Onda 1 — folhas:** as 4.347 unidades sem dependências (dados, constantes, utilitários). Atenção: 838 são `let` (estado mutável); ao separar em módulos viram *live bindings* e quem as reatribui precisa passar a usar uma função ou um objeto de estado.
3. **Ondas seguintes — por nível**, do 1 ao 29, movendo cada nível só depois que o anterior estiver verde.
4. **Indivisíveis:** os 3 ciclos andam juntos. Ciclo de 39: inventário, fabricação, mochila, armas anti-dragão e vermes (`adicionarItemInventario`, `fabricarItem`, `renderizarPainelMochila`…). Ciclo de 22: Reino das Árvores (`krArvoresTick`, `krArvNarr*`). Ciclo de 10: desafios do Refúgio (`refugioDesafio*`, `refugioArenaPainelAbrir`).
5. **Por último:** os orquestradores `animarInterno` (usa 247 unidades), `atualizarAvatar` (209), `tentarInteragir` (105), `atualizarPromptInteracaoGeral` (72), `atualizarLumi` (69), `atualizarEntidadesMundo` (66), `atualizarClima` (62).

## Cuidados
- As 236 unidades "isoladas" **não são prova de código morto**: podem ser chamadas por `window.*`, por texto ou pelo HTML. Verificar antes de apagar qualquer uma.
- Preservar a ordem dos blocos e os globais duplicados (R14, `docs/MAPA-SIMBOLOS.md`).

## Reproduzir
`ACORN_DIR=<node_modules com acorn e acorn-walk> python tools/analisar_grafo.py HUB_ECO_E33_leve.html dados/grafo-resumo.json`
