# CHECKPOINT DE CONTINUIDADE — ETAPA 4b (P1b · Home em nível de loja)

## 0. Identificação
Etapa 4b (refaz a Home da 4) · **concluída, com ressalva** (suíte Django não rodada) · Anterior: 4 · Próxima: 5 (M4 núcleo/bootstrap + AST) · Progresso ~30 % · Risco de limite: não

## 1. Resumo do projeto
Ver `CHECKPOINT-ETAPA-04.md` §1 (Django 5.2 + portal; origem imutável `HUB_ECO_E33_leve.html`, sha256 5caf5322…8bf53).

## 2. Decisões
Ver `MIGRACAO-STATUS.md` §6 (10 revista, 11 e 12 novas): autoplay ligado com Pausar; conteúdo em `conteudo.py`; selos Captura/Arte; layout celular/desktop; sem fontes externas; ainda `noindex`, sem canonical/og:url/og:image/JSON-LD.

## 3. Funcionalidades
Home `/`: vitrine com fundo desfocado, carrossel (setas, miniaturas, progresso, Pausar, teclado, deslizar), painel de loja com ficha (Criador, Plataforma, Tecnologia, Idioma) e **Jogar agora**, 6 cartões de recursos, Criador, chamada final.

## 4. Arquivos
Ver `MIGRACAO-STATUS.md` §5b. Intocados: `jogo_original/`, `apps/hub/**`, `static/jogo/**`.

## 5. Código crítico
`conteudo.SLIDES` (id, tipo, img, img2x, titulo, legenda, alt); `carrossel.js`: `emAuto = !reduzir.matches`, `atualizar()` reinicia barra e timer, `pelaPessoa()` desliga rotação; CSS: `.painel{display:contents}` no celular com `order`, `[hidden]{display:none!important}`.

## 6. Pendências
Alta: cenas melhores (IA/GPU 1920×1080); rodar `python manage.py test` e corrigir o que falhar; AST/Acorn (M4/M5); R11; GLBs de armas; preload de áudio. Média: contraste medido, leitor de tela, foto/contato do criador, domínio, privacidade/termos, faixa etária, gratuidade (só se verificado). Baixa: 9 `@font-face`, ETag.

## 7. Bugs/riscos
Capturas atuais de 960×540 ampliadas (suaves). Testes Django escritos e conferidos só contra HTML renderizado por Jinja2 (equivalente), não por Django.

## 8. Próxima etapa
Se o usuário trouxer cenas novas: seguir `docs/BRIEFING-ARTE-HOME.md`. Senão, Etapa 5 (M4): bootstrap.js, registro de módulos, AST (Acorn); `/jogo/` imutável; paridade verde.

## 9. Prompt de retomada
> Continue o projeto Horizonte do Conhecimento (Django). Etapas 1–4 e 4b concluídas (Home estilo loja em `/`, conteúdo em `apps/site_publico/conteudo.py`). Primeiro rode `python manage.py test` e `python testes_e2e/portal_home.py <url>`; corrija falhas. Depois Etapa 5 (M4). Siga `MIGRACAO-STATUS.md` v5; não altere `/jogo/`.

## 10. Memória de desenvolvimento
Sem Django/rede no ambiente: usei Jinja2 convertendo a sintaxe só para pré-visualizar. Python Playwright + Chromium funcionam. `display:contents` + `order` reordena o celular sem duplicar DOM. Cuidado com o substring "anos" nos testes de alegações (ex.: "oceanos").

## 11. HUB atualizado
`MIGRACAO-STATUS.md` v5.

## 12. Declaração
HUB atualizado: sim · Checkpoint gerado: sim · Prompt de retomada: sim · Risco imediato de limite: não · Pronto para novo chat: sim
