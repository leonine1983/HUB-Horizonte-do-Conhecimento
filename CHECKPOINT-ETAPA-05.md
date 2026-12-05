# CHECKPOINT DE CONTINUIDADE — ETAPA 5 (M4 núcleo, registro e bootstrap)

## 0. Identificação
Etapa 5 de 14 · **concluída** (suíte Django real NÃO rodada) · Anterior: 4c · Próxima: 6 (M5, Onda 1) · Progresso ~36 % · Risco de limite: não

## 1. Resumo do projeto
`MIGRACAO-STATUS.md` v10. Origem imutável `HUB_ECO_E33_leve.html` (sha256 5caf5322…8bf53). Rotas: `/` (portal), `/jogo/` (original byte a byte), `/jogo-modular/` (gerado).

## 2. Decisões
`MIGRACAO-STATUS.md` §6 itens 14–16 (núcleo sem alterar lógica; R11 mantido; onnx não embarcado; preload revertido).

## 3. Funcionalidades
`static/jogo/js/nucleo/{registro-modulos,bootstrap,carregador-three}.js`; `window.HUB_MODULOS`; `modulo-principal.js` com 3 imports; manifesto com seção `nucleo`.

## 4. Arquivos
`MIGRACAO-STATUS.md` §5d–5e. Fonte da verdade do jogo modular: `tools/gerar_jogo_modular.py` (regenerar apaga e recria `static/jogo/`).

## 5. Código crítico
`extrair_nucleo()` em `tools/gerar_jogo_modular.py` (âncora `NUCLEO_FIM`; marcadores `//>>> TRECHO ORIGINAL`); `tools/prefixos_seguros.mjs` (decide cortes); `tools/medir_paridade.py` (`ESPERADO_SO_MODULAR = {"HUB_MODULOS"}`).

## 6. Pendências
Alta: Onda 1 (setters para `let` reatribuídos, R15; ordem dos 2.750 comandos de topo, R14); 9 GLBs de armas; R12 (prefetch com gesto); `manage.py test` real. Média: capturas reais dos chefes; foto/contato/domínio/privacidade; confirmar a lenda de Aurion em tela. Baixa: 9 `@font-face`; ETag (M7).

## 7. Bugs/riscos
Regenerar o jogo modular exige node? não; exige Python e, para o vendor extra, `tools/vendor_extra/`. `pkill -f servir_local.py` mata o próprio shell. Medições em SwiftShader (tempos não representam GPU real).

## 8. Próxima etapa
Etapa 6 (M5): extrair o próximo corte do módulo com setters, registrar no `registro-modulos.js`, paridade + testes verdes a cada corte.

## 9. Prompt de retomada
> Continue o projeto Horizonte do Conhecimento (Django). Etapas 1–5 concluídas (núcleo em `static/jogo/js/nucleo/`, paridade em `docs/PARIDADE-ETAPA05.json`). Rode `python manage.py test` e `python tools/servir_local.py` + `python tools/medir_paridade.py http://127.0.0.1:8780/jogo/ http://127.0.0.1:8780/jogo-modular/`. Faça a Etapa 6 (M5, Onda 1) seguindo `MIGRACAO-STATUS.md` v10; não altere `/jogo/`; gere tudo por `tools/gerar_jogo_modular.py`.

## 10. Memória de desenvolvimento
Servidor de teste sem Django: `tools/servir_local.py`. Sombreamento de nomes invalida contagens ingênuas de reatribuição: usar `tools/escopo_reatribuicoes.mjs`. Acorn em `/opt/npm-tools/node_modules` (ACORN_DIR).

## 11. HUB atualizado
v10.

## 12. Declaração
HUB atualizado: sim · Checkpoint gerado: sim · Prompt de retomada: sim · Risco imediato de limite: não · Pronto para novo chat: sim
