# Onda 0 (núcleo): viabilidade — Etapa 5 (M4), parte 3

Base: `docs/GRAFO-CHAMADAS.md`. Dados: `dados/nucleo-onda0.json`. Ferramenta: `tools/escopo_reatribuicoes.mjs`
(Acorn + resolução de escopo própria: parâmetros, `var`, `let`/`const`, funções, `catch`).

## As 15 unidades do núcleo
`THREE`, `estadoJogador`, `mostrarToast`, `grupoAvatar`, `cena`, `salvarEstado`, `mortePermanenteAtiva`, `CHAVE_SAVE`, `timeoutToast`,
`carregarEstado`, `estadoPadrao`, `TAXA_DIAMANTE_PARA_ESTRELA`, `PERFIS_GRAFICOS_NOMES`, `estadoCavernaPadrao`, `estadoSubmersaPadraoCS`.

## Reatribuições reais (fora da declaração)
| Nome | Reatribuições | O que são |
|---|---|---|
| `salvarEstado` | **45** | quase todas **stubs temporários de autotestes**: `salvarEstado = function(){}` e depois `= bakSalvar` (restaura) |
| `mostrarToast` | 5 | inclui um *wrapper* de runtime (linha 62575, no Reino das Árvores) e stubs de teste |
| `THREE` | 3 | cadeia de carga com *fallback*: `vendor/…/three.module.js` local, depois jsDelivr, depois unpkg (linhas 5, 9, 12) |
| `mortePermanenteAtiva` | 4 | flag de estado (também lida por `HUB_SAVE_GUARD`) |
| `timeoutToast` | 2 | id do `setTimeout` do aviso na tela |
| as outras 9 | **0** | constantes e funções que ninguém reatribui |
(A contagem sem resolver escopo dava 3 para `cena`; eram variáveis locais com o mesmo nome. Por isso o escopo foi resolvido.)

## Consequência para o ES module
Um módulo **não pode reatribuir** um binding importado. Para as 6 unidades reatribuídas (`salvarEstado`, `mostrarToast`, `THREE`,
`mortePermanenteAtiva`, `timeoutToast`) há duas saídas: (1) manter autotestes e wrappers **dentro do mesmo módulo**; ou
(2) exportar também uma função de troca (`trocarSalvarEstado(fn)` devolvendo a função que restaura) e converter os 45+5 pontos. Para
`THREE`, `export let` + inicialização no próprio módulo núcleo. As 9 restantes (`const` e funções puras) saem sem risco.

## O que o grafo NÃO cobre (importante para as próximas ondas)
O módulo tem **12.327 comandos de nível superior; 2.750 não são declarações**: 1.559 atribuições (a maioria `window.X = …`), 769 chamadas,
226 `try`, 103 IIFE, 41 `if`, 34 laços, entre outros. Eles têm efeito colateral e **dependem da ordem**. Mover declarações sem preservar a
ordem relativa desses comandos pode quebrar a inicialização. A Onda 0 precisa manter esses comandos na posição original em relação ao núcleo.

## Resultado aplicado (Etapa 5, com o projeto completo)
A análise acima levou a um corte **sem reatribuições externas**: o prefixo do módulo (linhas 1–26: carga do Three.js e do BufferGeometryUtils). `tools/prefixos_seguros.mjs` mostra que prefixos maiores esbarram em `let` reatribuídos depois (`editorAvatarObj`, `logDiagnostico`…), então ficam para a Etapa 6 com setters. O prefixo foi movido **sem alterar a lógica** para `js/nucleo/carregador-three.js` (exporta `THREE` e `BufferGeometryUtils` como bindings vivos). Junto vieram `registro-modulos.js` e `bootstrap.js`. Detalhes e provas: `docs/RESULTADO-ETAPA-05.md`.

## Próximo passo original (já executado em parte)
Gerar `nucleo.js` com as 15 unidades (texto cortado do original por posição), `export`s e as funções de troca; adaptar o módulo principal
para `import`; rodar `paridade_jogo.mjs` e o e2e. Nada disso foi aplicado aqui: este documento é só a análise.
