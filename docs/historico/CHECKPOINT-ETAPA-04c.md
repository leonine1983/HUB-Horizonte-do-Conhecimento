# CHECKPOINT DE CONTINUIDADE — ETAPA 4c (autor, história e chefes na Home)

## 0. Identificação
Etapa 4c · **concluída, com ressalva** (suíte Django real não rodada) · Anterior: 4b · Próxima: 5 (M4 núcleo/bootstrap + AST) · Progresso ~31 % · Risco de limite: não

## 1. Resumo do projeto
Ver `CHECKPOINT-ETAPA-04b.md` §1 e `MIGRACAO-STATUS.md` (v6).

## 2. Decisões
`MIGRACAO-STATUS.md` §6, item 13: imagens dos chefes = ilustrações SVG rotuladas; rodapé só com dados verificados.

## 3. Funcionalidades
Home `/`: rodapé com Autor/Explorar/Jogar; `#historia` (lenda de Aurion, 7 Fragmentos, reinos regentes, 6 disputas, abertura das Árvores Vivas); `#chefes` (10 cartões com imagem e ficha); menu com História e Chefes.

## 4. Arquivos
`MIGRACAO-STATUS.md` §5c. Intocados: `jogo_original/`, `apps/hub/**`, `static/jogo/**`.

## 5. Código crítico
`conteudo.AUTOR/HISTORIA/CHEFES` (`_chefe()` monta a ficha; último item da ficha é sempre "Arena dos Chefes"); `view.inicio` passa `autor` ao rodapé de `base_portal.html` (páginas futuras devem passar `autor` também ou usar context processor).

## 6. Pendências
Alta: rodar `python manage.py test` e `python testes_e2e/portal_home.py <url>`; AST/Acorn (M4/M5); R11; GLBs de armas; preload de áudio. Média: capturas reais dos chefes; confirmar a lenda em tela; foto/contato do criador, domínio, privacidade/termos. Baixa: 9 `@font-face`, ETag.

## 7. Bugs/riscos
Testes de imagem separam cenas (`chefe__img` excluída). Termos proibidos nos testes: "anos", "gratuito", "grátis", "BNCC", "pedagóg", "aprovad"; e "Arte conceitual"/"Captura do jogo" só nos selos do carrossel.

## 8. Próxima etapa
Etapa 5 (M4): `bootstrap.js`, registro de módulos, mapa de símbolos por AST (Acorn, precisa de rede/npm); `/jogo/` imutável; paridade verde.

## 9. Prompt de retomada
> Continue o projeto Horizonte do Conhecimento (Django). Etapas 1–4, 4b e 4c concluídas (Home com autor no rodapé, história e chefes, dados em `apps/site_publico/conteudo.py`). Primeiro rode `python manage.py test` e `python testes_e2e/portal_home.py <url>`; corrija falhas. Depois Etapa 5 (M4). Siga `MIGRACAO-STATUS.md` v6; não altere `/jogo/`.

## 10. Memória de desenvolvimento
Sem Django/rede: Jinja2 + shim de `django.test` rodam `test_home.py`. Servidor em segundo plano morre entre chamadas: subir e testar no mesmo comando. Regex com `\w*` na frente trava em HTML de 31 MB: usar prefixo fixo.

## 11. HUB atualizado
`MIGRACAO-STATUS.md` v6.

## 12. Declaração
HUB atualizado: sim · Checkpoint gerado: sim · Prompt de retomada: sim · Risco imediato de limite: não · Pronto para novo chat: sim
