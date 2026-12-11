# FEEDBACK DE EVOLUÇÃO — HUB · Horizonte do Conhecimento

Registro cumulativo de ganho e impacto por ciclo. Regra: só afirmar o que foi **observado**; o resto vai em "esperado, não validado".

---

## Ciclo CONSOLIDAÇÃO-DOC-01 — 2026-12-08

**Estado anterior**
- ~20 arquivos `CHECKPOINT-*.md` e `RESULTADO-*.md` soltos na raiz; três trilhas numeradas separadamente; `MIGRACAO-STATUS.md` com 37 KB; `README.md` dizendo "Etapa 4/14", desatualizado; checkpoint da Home citando 45 testes quando a suíte total tem 144; sem registro de testes nem feedback.

**Mudança implementada**
- Criados `docs/CHECKPOINT.md`, `CONTROLE_DE_ETAPAS.md` (mapeia as trilhas nas 10 macroetapas), `REGISTRO_TESTES.md` e este arquivo.
- 18 `.md` da raiz movidos com `git mv` para `docs/historico/` (+ `INDEX.md`). Nada apagado, nada editado.
- `README.md` atualizado (estado real e mapa de documentos); aviso no topo de `MIGRACAO-STATUS.md`.
- **Nenhum código de jogo, portal, configuração ou teste foi alterado.**

**Ganho real (observado)**
- Estado do projeto reverificado contra o código: `check` limpo, 144 testes OK, hash do original confere, arquivos ausentes reconfirmados.
- Três divergências antes invisíveis agora estão registradas: numeração das 14 etapas, passadas 6–11 ausentes, contagem de testes desatualizada.

**Sistemas preservados:** jogo original (hash travado), `/jogo-modular/`, portal, PWA, CSP, formulário de contato. Nenhum arquivo de runtime tocado.

**Impacto em gameplay / UX / mobile / desempenho:** nenhum (mudança só documental). Nenhuma melhoria de desempenho é afirmada.

**Limitações**
- O mapeamento nas 10 macroetapas é interpretação deste ciclo.
- Sem Chromium: nada visual foi revalidado; paridade e e2e não reexecutados.
- Não foi feito `manage.py check --deploy` nem revisão de dependências.

**Ganhos esperados, ainda não validados**
- Retomada em novo chat sem perda de contexto (validar usando o prompt de `CHECKPOINT.md` §14 num chat novo).

---

## Ciclo HOME-E9-FECHAMENTO — 2026-12-08

**Estado anterior:** Etapa 9 parcial; nenhuma verificação em navegador desde a Etapa 7.

**Mudança implementada**
- `static/portal/css/imersivo.css`: (a) hambúrguer passa a valer até 68 rem (1088 px), antes 62 rem; (b) faixa de compressão dos itens do menu estendida de 76 rem para 84 rem; (c) `.menu a{white-space:nowrap}`.

**Ganho real (observado em Chromium 158, CSP enforce)**
- Antes: em 1024 px "Para Escolas" e "Entrar no jogo" quebravam em 2 linhas; em 1280 px também (logo com subtítulo fica mais largo). Depois: 0 itens quebrados em 1089–1920 px; hambúrguer em 992–1088 px; sem rolagem horizontal.
- `/` e `/sobre/`: 0 erros/avisos de console, 0 respostas HTTP ≥400, 5 canvas na Home (Three.js renderizando), 0 na Sobre.
- Foco por teclado: 14 paradas de Tab, todas com indicador (contorno de 3 px); primeiro foco é "Pular para o conteúdo". Menu móvel abre e fecha com Escape.
- Peso real (sem compressão, servidor de desenvolvimento): Home ≈2,2 MB (≈2,1 MB de JS, dominado por `three.core.js` ≈1,4 MB; 40 KB de imagens); Sobre ≈39 KB.

**Sistemas preservados:** jogo, `/jogo-modular/`, CSP, PWA, SEO, formulário de contato. Só CSS do portal mudou.

**Impacto em UX/mobile:** melhora de legibilidade do menu em notebooks/tablets (992–1366 px). Em celular, sem mudança além da confirmação de que não há rolagem horizontal. **Desempenho:** nenhuma melhoria afirmada.

**Achados não corrigidos**
- O título em degradê da Hero passa sobre as ilhas 3D (legibilidade/contraste variável). Contraste calculado estaticamente não cobre fundo 3D. Sugestão: película translúcida atrás do texto ou reposicionar a câmera. Requer decisão de design.
- Peso medido sem gzip/brotli; o valor de produção será menor e deve ser remedido no deploy.

**Limitações:** renderização por software (SwiftShader): sem FPS, sem GPU, sem celular real; leitor de tela não testado.

---

## Ciclo HOME-E10 — testes, revisão e entrega — 2026-12-08

**Estado anterior:** Etapa 9 parcial; Etapa 10 pendente; `docs/SEGURANCA.md` inexistente; scripts de teste da Home e da paridade com falhas de ferramental ocultas.

**Mudança implementada** (nenhum código de jogo/portal em runtime foi alterado neste ciclo)
- `tools/testar_home_imersiva.py`: aceita `HUB_URL` (testar contra o Django real). Retrocompatível.
- `testes_e2e/paridade_jogo.mjs`: critério explícito `ESPERADOS_SO_MODULAR`.
- Novos: `docs/SEGURANCA.md`, `docs/PARIDADE-ETAPA10.json`, `previa/imersivo/testes-etapa10.json`, `previa/imersivo/etapa-09/contraste-*`.

**Ganho real (observado)**
- 48/48 verificações da Home aprovadas no Django real com CSP enforce, inclusive fallback sem WebGL, movimento reduzido, 1024 px e toque móvel.
- Peso da Home com compressão (estimativa): ≈482 KB gzip (portal 70 KB + Three.js do jogo 412 KB, sem duplicar).
- Paridade do jogo original × modular reconfirmada com o Chromium desta sessão.
- Segurança: `check --deploy` com 2 avisos conscientes; `pip-audit` e `npm i` sem vulnerabilidades; sem segredos versionados.
- Dois defeitos de ferramental que impediam testes de dar veredito confiável foram corrigidos de forma transparente.

**Transparência sobre o ajuste da paridade:** antes do ajuste o script imprimia "FALHOU". Os dados brutos já mostravam paridade total, salvo `HUB_MODULOS`. Não se alterou nada para "passar": o extra esperado ficou **explícito e nomeado**, e outro extra qualquer continua reprovando.

**Sistemas preservados:** jogo original (hash), `/jogo-modular/`, portal, CSP, PWA. Zero mudanças em runtime.

**Impacto em gameplay / UX / mobile / desempenho:** nenhum novo neste ciclo (verificação e documentação). Nenhuma melhoria de desempenho afirmada.

**Achado aberto (decisão de design necessária):** em desktop, 8,8–12,1 % dos pixels do título da Hero ficam abaixo de 3:1 (a linha em degradê cruza props rosa/roxos); mediana ≈5,5:1. Opções: escurecer o fim do degradê, película translúcida atrás do texto, ou mover a câmera/ilhas. Não aplicado sem autorização.

**Ganhos esperados, não validados:** retomada em chat novo usando o prompt do `CHECKPOINT.md`; desempenho em GPU/celular reais; compressão brotli real.

---

### PUBLICAÇÃO-01 (2026-12-10)
- **Antes:** SEO com lista de domínios (URL inválida), sem og:image, sem login, sem CI.
- **Agora:** domínio único no SEO, og:image 1200×630, login social (Google/Facebook, só com credenciais), CI obrigatório no PR.
- **Ganho real:** links compartilhados com prévia correta (após o deploy) e porta de qualidade antes da `main`.
- **Não validado ainda:** efeito no site publicado, login com credenciais reais, desempenho e acessibilidade em aparelho real.
- **Preservado:** jogo original imutável (hash travado), `/jogo/` e `/jogo-modular/`.

---

### PUBLICAÇÃO-01 (2026-12-10)
- **Antes:** SEO com lista de domínios (URL inválida), sem og:image, sem login, sem CI.
- **Agora:** domínio único no SEO, og:image 1200×630, login social (Google/Facebook, só com credenciais), CI obrigatório no PR.
- **Ganho real:** links compartilhados com prévia correta (após o deploy) e porta de qualidade antes da `main`.
- **Não validado ainda:** efeito no site publicado, login com credenciais reais, desempenho e acessibilidade em aparelho real.
- **Preservado:** jogo original imutável (hash travado), `/jogo/` e `/jogo-modular/`.
