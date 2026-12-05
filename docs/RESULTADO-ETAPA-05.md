# Resultado da Etapa 5 (M4 · núcleo, registro de módulos e bootstrap)

## O que foi feito
| Item | Resultado |
|---|---|
| Mapa de símbolos (AST) | `dados/mapa-simbolos.json`, `docs/MAPA-SIMBOLOS.md` (82 blocos, 9.921 símbolos no módulo) |
| Grafo e viabilidade | `docs/GRAFO-CHAMADAS.md`, `docs/NUCLEO-ONDA0.md` (R14, R15) |
| Corte seguro | `tools/prefixos_seguros.mjs`: o único prefixo sem reatribuição externa é o de 26 linhas (carga do Three.js e do BufferGeometryUtils) |
| Núcleo | `static/jogo/js/nucleo/`: `registro-modulos.js` (pendente→carregando→ativo/erro, sem inicialização dupla, tempo medido, dependências checadas), `bootstrap.js` (declara os módulos e a ordem), `carregador-three.js` (trecho original movido **sem alterar a lógica**) |
| Integração | `modulo-principal.js` abre com 3 `import` e marca `modulo-principal` como `ativo` no fim; geração reprodutível em `tools/gerar_jogo_modular.py` |
| Diagnóstico | `window.HUB_MODULOS` (somente leitura: `listar()`, `estado(nome)`) |

## Provas
- **Chromium, original × modular** (`docs/PARIDADE-ETAPA05.json`, `tools/medir_paridade.py`): 82 scripts (1 módulo), 7 canvas, Three r185, 1.745 elementos; globais: 0 só no original, 1 só no modular (`HUB_MODULOS`, esperada); **mesmas 7 mensagens** de erro/aviso. Registro após a carga: `carregador-three` **ativo** (~230–340 ms) e `modulo-principal` **ativo** (~4 s, renderização por software).
- **Reversibilidade:** `sha256(prefixo + resto) == sha256(módulo anterior)` (manifesto + teste); o prefixo no carregador tem o mesmo hash do trecho original.
- **Testes** (`apps/hub/tests/test_modular.py`): 16 passando no simulador de Django (9 da M3 + 7 novos, incluindo o ciclo de vida do registro executado em Node). `/jogo/` original: sha256 conferido, intocado.

## Decisões
- **R11:** `BufferGeometryUtils` segue desligado, como no original (ligar exige import map e muda desempenho/visual da Vila; tratar na M5 com paridade visual).
- **`onnxruntime-web`:** carregado só sob demanda se houver modelo Piper cadastrado (`PIPER_MODELOS` vazio) → não embarcar agora.
- **R12 (preload da música):** testado e **revertido**: a música só é buscada depois de interação do usuário e `<link rel=preload>` gera "preloaded but not used", quebrando a igualdade de mensagens. Fica como pendência (prefetch ou fetch no boot, com teste de gesto).

## NÃO provado
- A suíte Django real (`python manage.py test`): não há Django neste ambiente; rode na sua máquina.
- Jogabilidade além da carga (as medições são de carga/estado, não de partida completa).
- Comportamento em GPU real (aqui: SwiftShader).

## Próxima etapa
Etapa 6 (M5): Onda 1. O próximo prefixo seguro esbarra em `let` reatribuídos (`editorAvatarObj`, `logDiagnostico`…): exige setters. Ver `docs/GRAFO-CHAMADAS.md` e `docs/NUCLEO-ONDA0.md`.
