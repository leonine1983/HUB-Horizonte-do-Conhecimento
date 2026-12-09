# CHECKPOINT — HUB · Horizonte do Conhecimento

> Documento autossuficiente. Consolida as três trilhas do projeto (migração Django, modularização do jogo e Home imersiva).
> Atualizado em **2026-12-08** · Base de código: commit `e8be030` + 2 commits locais (consolidação documental e fechamento parcial da Etapa 9 da Home) · Ciclos: **CONSOLIDAÇÃO-DOC-01 (A)** e **HOME-E9-FECHAMENTO (B)**.
> Fontes: `MIGRACAO-STATUS.md`, `docs/imersivo/CONTROLE-ETAPAS.md` e `docs/historico/CHECKPOINT-*.md`. Em caso de conflito, **o código e os testes valem mais que qualquer checkpoint**.

## 1. Identidade
- **Projeto:** HUB — Horizonte do Conhecimento (jogo 3D educativo/aventura + portal público).
- **Repositório:** https://github.com/leonine1983/HUB-Horizonte-do-Conhecimento.git
- **Domínio público informado pelo criador:** `horizonte-conhecimento.cauans.solutions.icu` (usado em `settings.DOMINIO_PUBLICO`). Contato institucional: **vazio por padrão** (`DJANGO_CONTATO_*`).
- **Objetivo:** levar o jogo existente a um projeto Django profissional (jogo modular com carregamento progressivo) e manter um portal institucional com SEO, **sem perder recursos nem saves**.

## 2. Artefato do jogo (desvio consciente da skill)
A skill pede um `HUB.html` estável. Neste repositório o jogo é:
- **`jogo_original/HUB_ECO_E33_leve.html`** (≈31 MB), **imutável**. SHA-256 `5caf5322e5514960dbdbc05daab05c3d3749a22446f664b95b84a0038078bf53`, travado em `config/settings.py` (`JOGO_ORIGINAL_SHA256`) e verificado por testes.
- Servido byte a byte em **`/jogo/`**.
- **`/jogo-modular/`** serve a versão extraída (CSS/JS/áudio/vendor), **gerada** por `python tools/gerar_jogo_modular.py`. Não editar `static/jogo/` nem `apps/hub/jogo_modular/` à mão.
- **Decisão:** não renomear para `HUB.html` (quebraria o hash travado e os testes). Qualquer evolução de gameplay exige decisão explícita do criador sobre **como** alterar o original (ver §10, pendência P-GAME).

## 3. Arquitetura (verificada em 2026-12-08)
- Django 5.2.20, WhiteNoise, Gunicorn. Python 3.12. Sem banco de dados de domínio (nenhum model de jogador/progresso ainda).
- `config/`: settings, urls, `seguranca.py` (CSP), `pwa.py`, `contato.py`, `sw_horizonte.js`.
- `apps/hub/`: views do jogo (`FileResponse`), `jogo_modular/` (gerado), testes.
- `apps/site_publico/`: portal (`/`, `/sobre/`, `robots.txt`, `sitemap.xml`), `conteudo.py` (dados), `seo.py`, `forms.py`, `antispam.py`.
- `static/jogo/` (gerado), `static/portal/` (CSS/JS/imagens do portal), `templates/`.
- `tools/` (gerador, planejador de lotes, medição de paridade), `testes_e2e/` (Playwright/Chromium), `deploy/` + `Dockerfile` + `docker-compose.yml`.
- Three.js 0.185.0 (r185). PWA/instalação em `/instalar/` e `/quest/`.
- Rotas: `/`, `/sobre/`, `/jogo/`, `/jogo-modular/`, `/instalar/`, `/quest/`, `/robots.txt`, `/sitemap.xml`, manifest e service worker.

## 4. Estado real por trilha
### 4.1 Migração Django / modularização (14 etapas M/P — `MIGRACAO-STATUS.md`)
- Concluídas: Etapa 1 (auditoria), 2 (estrutura Django), 3 (extração, Onda 0), 4 (portal base/Home, refeita em P1b e 4c), 5 (núcleo/bootstrap/registro de módulos).
- **Etapa 6 (M5, modularização funcional): em andamento.** Cortes 1–15 + 21 módulos de lotes (5 passadas) feitos; principal passou de ~11,5 MB para ~8,7 MB. Método de "folhas" **esgotado** (retorno decrescente: 7,2 % → 5,3 % → 4,0 % → 1,1 %).
- Também registrado como feito (v37): carregamento medido (Etapa 7), M8 produção/CSP enforce validada **localmente**; **falta instalar em servidor real** (`docs/DEPLOY.md`).
- ⚠️ **Divergência documental não resolvida:** a tabela de 14 etapas em `MIGRACAO-STATUS.md` (7 = M6, 8 = P2…) não bate com a numeração dos checkpoints v36/v37 ("Etapa 7 fechada", "Etapa 8/M8 = deploy"). Não reinterpretar sem o criador.
- ⚠️ **Arquivos ausentes (decisão do criador na v36: pular, não refazer):** passadas 6–11 da Etapa 6 (`dados/lotes-onda1-6..11.json`, `lote-estado-01`, `lote-folha-22..27`, `docs/PARIDADE-ETAPA06-LOTES6..11.json`). Reconferido em 2026-12-08 com `sh tools/verificar_arquivos_ausentes.sh`: **continuam AUSENTES**. Só restaurar se o criador enviar backup.

### 4.2 Home imersiva (10 etapas — `docs/imersivo/CONTROLE-ETAPAS.md`)
- Etapas 1–8 concluídas (auditoria, arquitetura, identidade clara, Hero 3D + carrossel, lenda e mapa dos reinos, personagens/aventuras/mecânicas, aprendizagem/BNCC/Reino das Letras, `/sobre/` + contato seguro).
- **Etapa 9 parcial (avançada em 2026-12-08, Chromium 158 obtido via npm):** SEO pronto. Verificados em navegador: 0 erros de console/HTTP, sem rolagem horizontal, foco por teclado visível (14/14), menu móvel por teclado, peso real (Home ≈2,2 MB sem compressão; Sobre ≈39 KB). **Defeito corrigido** no menu (`imersivo.css`): quebra de linha em ~992–1088 px e em 1280 px. Evidências: `previa/imersivo/etapa-09/`. **Ainda faltam:** leitor de tela real, peso com gzip/brotli de produção, contraste do título sobre o 3D (ACHADO-E9-02), og:image PNG/JPG, FPS/GPU/celular reais.
- Etapa 10 pendente (testes, revisão, entrega; dispositivos e GPU reais).

## 5. Roadmap global em 10 macroetapas (mapeamento feito neste ciclo)
Ver `docs/CONTROLE_DE_ETAPAS.md`. Resumo honesto: M01–M02 concluídas; M03, M05, M06, M07, M08, M09 parciais; M04 sem escopo autorizado; **M10 em execução** (este ciclo).

## 6. Testes (2026-12-08, ambiente desta sessão)
- `python manage.py check` → 0 problemas.
- `python manage.py test` → **144 testes, OK (1 skipped)**, rodado 3 vezes em 2026-12-08 (237 s, 240 s, 285 s; última após a correção de CSS). Composição: `apps/hub` 99 (entrega 12, jogo 5, modular 70, pwa 6, pwa_instalar 6) + `apps/site_publico` 45 (home 7, seo 5, sobre 33).
- Hash do HTML original conferido. Detalhes em `docs/REGISTRO_TESTES.md`.
- **Chromium disponível (técnica):** `npm i @sparticuz/chromium playwright-core` (registro npm é permitido na rede do sandbox; downloads do Playwright/Puppeteer não). Usar `executablePath: await chromium.executablePath()` e `chromium.args`. WebGL2 por software: serve para erro/layout, **não** para FPS.
- **Não executado:** paridade original×modular e e2e Playwright do jogo (não relacionados à mudança de CSS; Chromium agora disponível, ficam como próximo passo opcional), leitor de tela, dispositivos reais, GPU real, deploy.

## 7. Segurança (estado conhecido)
`.env` ignorado no Git; CSP em modo enforce validada localmente (`docs/CSP-M8.md`); formulário de contato com CSRF, honeypot, token de tempo e limites; contatos vazios por padrão. Não foi feita revisão nova de segurança neste ciclo (`manage.py check --deploy` **não executado**; ver pendência P-SEC). Não afirmar "seguro" como garantia.

## 8. Bugs e riscos conhecidos
- R11: `BufferGeometryUtils` via CDN falha por especificador nu (também no original); mesclagem de geometria da Vila sempre desligada; mantido idêntico.
- R12: música de abertura (3,3 MB) depende de rede no 1º uso; preload testado e revertido.
- R13: ~80 scripts + 39 CSS no boot; em produção exigir HTTP/2.
- R14/R15: dependência de ordem de execução no módulo principal (2.750 comandos de topo não são declarações); setters necessários para `let` reatribuído.
- Falhas pré-existentes dos autotestes do jogo (Kr Árvores E08/E09/E09b/E10, Trilhas E04_1/E05_1/E07_1/E08_1): **não são regressões**.
- Mensagens conhecidas no console: 2 CDNs de `BufferGeometryUtils` sem rede e 3 HEAD 404 em `audio/voices/...`.
- Paridade: contagem de elementos varia ±1 entre execuções (não é regressão).
- Funções movidas para módulos só foram provadas por boot + análise estática, **não por jogo completo** (ex.: entrar/sair de casa, abrir Editor de Avatar, `faseConversaAvatar` no laço).

## 9. Estado Git
- Branch `main`, alinhada com `origin/main` no início do ciclo; histórico: `b27f4df` (home imersiva, Sobre, SEO) → `e8be030` (scripts de publicação).
- Ciclos de 2026-12-08: checkpoints antigos movidos com `git mv` para `docs/historico/`; criados `docs/CHECKPOINT.md`, `CONTROLE_DE_ETAPAS.md`, `REGISTRO_TESTES.md`, `FEEDBACK_EVOLUCAO.md`; `README.md` e nota no topo de `MIGRACAO-STATUS.md` atualizados. **2 commits locais** à frente de `origin/main` ("docs: consolida…" e "fix(portal): menu…"). **Push NÃO realizado** (não autorizado/sem credenciais nesta sessão): o GitHub ainda está em `e8be030`.
- `subir-para-github.sh/.bat` fazem `git push -u origin main` (sem force).

## 10. Pendências priorizadas
**Alta**
- P-E9: terminar Etapa 9 da Home: leitor de tela real, peso com compressão de produção, decidir tratamento do título sobre o 3D (ACHADO-E9-02), og:image PNG/JPG 1200×630.
- P-DEPLOY: instalar em servidor real seguindo `docs/DEPLOY.md` (`DJANGO_DEBUG=0`, `collectstatic`, `/instalar/` em aparelhos).
- P-NUM: criador decidir qual numeração das 14 etapas vale (divergência §4.1).
- P-MISS: criador informar se existe backup das passadas 6–11.

**Média**
- P-SEC: rodar `python manage.py check --deploy` com variáveis de produção e registrar em `docs/SEGURANCA.md` (arquivo ainda não existe).
- P-GAME: definir com o criador a política de evolução do gameplay (o original é imutável; alterações só via gerador/modular).
- Etapa 6: próximo método = (a) `let` reatribuído com setters, (b) níveis do grafo (`docs/GRAFO-CHAMADAS.md`), (c) ciclos por último. Continuar a partir do corte 16 **somente com autorização**.
- Privacidade e Termos; contatos reais; foto/missão/visão do criador; og:image em PNG/JPG 1200×630.
- Vendorizar os 2 arquivos de CDN; decidir sobre vozes TTS locais.

**Baixa**
- `@font-face`; ETag/cache com hash; APK Android opcional.

## 11. Plano de reversão
Tudo está em Git. Reverter este ciclo: `git revert <commit>` (só documentação/movimentação de arquivos). O jogo original nunca é tocado (hash travado).

## 12. Próxima ação exata
1. Se este ciclo foi apenas commitado localmente: executar `sh subir-para-github.sh` (ou `git push origin main`) numa máquina com credenciais.
2. Escolher entre: **Etapa 10 da Home** (testes/revisão/entrega; Chromium agora obtenível), **reexecutar paridade e e2e do jogo** (opcional), **P-DEPLOY**, ou **C** (nova evolução, com diagnóstico prévio).
3. Não reiniciar etapas concluídas. Não alterar `/jogo/`. Não regenerar o modular sem rodar paridade + testes.

## 13. Como retomar (comandos)
```
pip install -r requirements.txt
python manage.py check
python manage.py test            # ~4 min; rodar em segundo plano
sh tools/verificar_arquivos_ausentes.sh
# com Chromium: cd testes_e2e && npm i && node paridade_jogo.mjs ... (ver README)
```

## 14. Prompt de retomada
> Continue o HUB — Horizonte do Conhecimento (Django 5.2, Three.js r185; repo `leonine1983/HUB-Horizonte-do-Conhecimento`). Leia `docs/CHECKPOINT.md`, `docs/CONTROLE_DE_ETAPAS.md`, `docs/REGISTRO_TESTES.md` e `docs/FEEDBACK_EVOLUCAO.md`; confira `git status` e rode `manage.py check` e `manage.py test` (esperado: 144 OK, 1 skipped) antes de mudar qualquer coisa. O jogo original (`jogo_original/HUB_ECO_E33_leve.html`) é imutável e protegido por SHA-256; `/jogo-modular/` é gerado. Estado: Home imersiva etapas 1–8 concluídas e 9 parcial (falta Chromium); modularização na Etapa 6 (parada após o corte 15 e 5 passadas de lotes); passadas 6–11 ausentes por decisão do criador. Chromium é obtenível via `npm i @sparticuz/chromium playwright-core` (WebGL2 por software). Etapa 9 da Home avançada (menu corrigido; faltam leitor de tela, peso com compressão, contraste do título sobre o 3D, og:image PNG/JPG). Próxima ação: a escolhida pelo criador entre Etapa 10 da Home, paridade/e2e do jogo, deploy real ou nova evolução com diagnóstico prévio. Não refaça etapas concluídas e não avance macroetapas sem autorização.

## 15. Memória de desenvolvimento (resumo)
- Todo módulo novo precisa de `declarar(...)` no `bootstrap.js` (gerado) e de entrada no `depende` do principal, senão o jogo falha com "módulo não declarado".
- O `import` de um corte é inserido **depois** do corte (o reescritor AST reparseia o texto todo).
- `acorn-walk ancestor()` não visita o lado esquerdo de atribuições; usar `fullAncestor`.
- `const` que LÊ, na carga, nome de outro lote deve ficar no principal (`temLeituraTardia`).
- Servidor local morre ao fim de cada chamada de shell: rodar servidor + e2e num script, em segundo plano (`setsid nohup`); uma chamada só estoura 300 s.
- `camera.far` muda com o perfil de qualidade: não testar valor fixo.
- Hash do original é a trava de integridade; regenerar o modular apaga `static/jogo/` (o vendor extra fica em `tools/vendor_extra/`).
