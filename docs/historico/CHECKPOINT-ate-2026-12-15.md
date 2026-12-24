# CHECKPOINT — HUB · Horizonte do Conhecimento

> Documento autossuficiente. Consolida as três trilhas do projeto (migração Django, modularização do jogo e Home imersiva).
> Atualizado em **2026-12-08** · Base de código: `main` em `aab55b9` (`e8be030` + 3 commits: consolidação documental, fechamento parcial da Etapa 9 e Etapa 10 parcial da Home) · Ciclos: **CONSOLIDAÇÃO-DOC-01 (A)**, **HOME-E9-FECHAMENTO (B)** e **HOME-E10**.
> Fontes: `MIGRACAO-STATUS.md`, `docs/imersivo/CONTROLE-ETAPAS.md` e `docs/historico/CHECKPOINT-*.md`. Em caso de conflito, **o código e os testes valem mais que qualquer checkpoint**.

## Atualização 2026-12-09/10 (ler junto com as seções abaixo; onde divergir, vale esta)
**Pedidos do criador:** usar os personagens do código do jogo em vez de arquivos de imagem; página menos infantil e menos clara.
**Feito no portal (o jogo original não mudou):**
- Contraste do título da Hero: véu acima da cena 3D (ACHADO-E9-02 mitigado).
- Retratos 3D: 10 chefes, 12 personagens/criaturas e 8 habitantes, desenhados no navegador por `static/portal/js/imersivo/galeria-modelos.js`. Construtores copiados do jogo por `tools/gerar_modelos_portal.js` → `modelos-jogo.js` (**gerado**; `ACORN_DIR=<dir>/node_modules`, com `acorn` e `acorn-walk`). Reserva sem WebGL: SVG (chefes) ou inicial do nome.
- Tema "crepúsculo": camada no fim de `imersivo.css` + cores das cenas `cena-*.js`.
- Emojis → ícones de linha Lucide (`apps/site_publico/templatetags/icones.py`, licença ISC ao lado). Juntado à `main` em 2026-12-10, com aprovação do criador.
**Pendente:** teste em celular real (agora há 30 retratos 3D: observar tempo de carregamento e memória em Android simples); confirmar se o Musguito é o Tobias; modelos de Aurion e dos 10 regentes não localizados; publicação no servidor (falta saber onde hospedar).
**Aprendizados:** `::before` com o mesmo `z-index` de um filho posterior é pintado por baixo dele; criaturas do Santuário são peças `[tipo, posição, escala, cor]` (`_SC_PARTES`), não funções; a Serpente das Correntes só posiciona o corpo na animação; a regra de teste do portal exige `aria-hidden` em todo `canvas`.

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
- **Etapa 10 PARCIAL (HOME-E10, 2026-12-08):** parte automatizada feita — `tools/testar_home_imersiva.py` contra o Django real: **48/48 OK**; paridade original×modular **OK**; `check --deploy` (2 avisos conscientes), `pip-audit` limpo, sem segredos; suíte Django completa verde (ver `REGISTRO_TESTES.md` §7). **Falta o que exige pessoas/aparelhos:** leitor de tela real, FPS/GPU/celular reais, brotli e cabeçalhos em servidor real. **Achado aberto ACHADO-E9-02:** título da Hero com 8,8–12,1 % dos pixels < 3:1 em desktop (mediana ≈5,5:1); decisão de design pendente.

## 5. Roadmap global em 10 macroetapas (mapeamento feito neste ciclo)
Ver `docs/CONTROLE_DE_ETAPAS.md`. Resumo honesto: M01–M02 concluídas; M03, M05, M06, M07, M08, M09 parciais; M04 sem escopo autorizado; **M10 em execução** (este ciclo).

## 6. Testes (2026-12-08, ambiente desta sessão)
- `python manage.py check` → 0 problemas.
- `python manage.py test` → **144 testes, OK (1 skipped)**, rodado 3 vezes em 2026-12-08 (237 s, 240 s, 285 s; última após a correção de CSS). Composição: `apps/hub` 99 (entrega 12, jogo 5, modular 70, pwa 6, pwa_instalar 6) + `apps/site_publico` 45 (home 7, seo 5, sobre 33).
- Hash do HTML original conferido. Detalhes em `docs/REGISTRO_TESTES.md`.
- **Chromium (CORREÇÃO):** há um Chromium do Playwright pré-instalado em `/opt/pw-browsers/chromium-1243` (usado pelos scripts Python) e o `@sparticuz/chromium` via `npm i` em `testes_e2e/` (scripts `.mjs`). Meu registro anterior de "sem Chromium" estava errado (usei `which`). WebGL2 por software: serve para erro/layout, **não** para FPS.
- **Não executado:** leitor de tela real, FPS/GPU/celular reais, deploy/servidor real (brotli, HTTP/2, TLS), scripts e2e de estado do jogo (`estado_*.py`, `camera_principal.py`…), teste de penetração.

## 7. Segurança (estado conhecido)
Detalhes e resultados em **`docs/SEGURANCA.md`**. Resumo: `check --deploy` com HTTPS ligado → 2 avisos conscientes (HSTS includeSubDomains/preload); `pip-audit` sem vulnerabilidades; sem segredos versionados; CSP enforce sem violações; formulário de contato com CSRF, honeypot, token de tempo e limite por IP; modelo de ambiente em `deploy/env.example`. Não existem models/login/progresso (sem superfície de autenticação). Não afirmar "seguro" como garantia.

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
- Ciclos de 2026-12-08: checkpoints antigos movidos com `git mv` para `docs/historico/`; criados `docs/CHECKPOINT.md`, `CONTROLE_DE_ETAPAS.md`, `REGISTRO_TESTES.md`, `FEEDBACK_EVOLUCAO.md`; `README.md` e nota no topo de `MIGRACAO-STATUS.md` atualizados. 3 commits: `fc5fe2b` (consolidação documental), `1238688` (menu do portal) e `aab55b9` (Etapa 10 parcial). **Push realizado em 2026-12-09** para `origin/main` (`e8be030..aab55b9`, sem force), após `manage.py check` limpo e `manage.py test` com 144 testes OK (1 skipped).
- `subir-para-github.sh/.bat` fazem `git push -u origin main` (sem force).

## 10. Pendências priorizadas
**Alta**
- P-E9/E10: conferir no aparelho o título da Hero após a correção do véu (ACHADO-E9-02, mitigado em 2026-12-09); leitor de tela real; FPS/GPU/celular reais; brotli em servidor real; og:image PNG/JPG 1200×630.
- P-DEPLOY: instalar em servidor real seguindo `docs/DEPLOY.md` (`DJANGO_DEBUG=0`, `collectstatic`, `/instalar/` em aparelhos).
- P-NUM: criador decidir qual numeração das 14 etapas vale (divergência §4.1).
- P-MISS: criador informar se existe backup das passadas 6–11.

**Média**
- ~~P-SEC~~ **FEITO em 2026-12-08** (`docs/SEGURANCA.md`). Reexecutar após qualquer mudança de settings/dependências e quando houver models de jogador.
- P-GAME: definir com o criador a política de evolução do gameplay (o original é imutável; alterações só via gerador/modular).
- Etapa 6: próximo método = (a) `let` reatribuído com setters, (b) níveis do grafo (`docs/GRAFO-CHAMADAS.md`), (c) ciclos por último. Continuar a partir do corte 16 **somente com autorização**.
- Privacidade e Termos; contatos reais; foto/missão/visão do criador; og:image em PNG/JPG 1200×630.
- Vendorizar os 2 arquivos de CDN; decidir sobre vozes TTS locais.

**Baixa**
- `@font-face`; ETag/cache com hash; APK Android opcional.

## 11. Plano de reversão
Tudo está em Git. Reverter este ciclo: `git revert <commit>` (só documentação/movimentação de arquivos). O jogo original nunca é tocado (hash travado).

## 12. Próxima ação exata
1. Conferir que a cópia local está atualizada com `origin/main` (`git pull`).
2. Escolher entre: **testes em aparelhos reais** (portal novo), **P-DEPLOY** (servidor real: brotli, TLS, HSTS), **reexecutar os e2e de estado do jogo**, ou **C** (nova evolução, com diagnóstico prévio).
3. Não reiniciar etapas concluídas. Não alterar `/jogo/`. Não regenerar o modular sem rodar paridade + testes.

## 13. Como retomar (comandos)
```
pip install -r requirements.txt
python manage.py check
python manage.py test            # ~4-5 min; rodar em segundo plano
# Home (Django real em outra porta):  HUB_URL=http://127.0.0.1:8765 python tools/testar_home_imersiva.py etapa
# Paridade do jogo: ver README (precisa do servidor rodando)
sh tools/verificar_arquivos_ausentes.sh
# com Chromium: cd testes_e2e && npm i && node paridade_jogo.mjs ... (ver README)
```

## 14. Prompt de retomada
> Continue o HUB — Horizonte do Conhecimento (Django 5.2, Three.js r185; repo `leonine1983/HUB-Horizonte-do-Conhecimento`). Leia `docs/CHECKPOINT.md`, `docs/CONTROLE_DE_ETAPAS.md`, `docs/REGISTRO_TESTES.md` e `docs/FEEDBACK_EVOLUCAO.md`; confira `git status` e rode `manage.py check` e `manage.py test` (esperado: 144 OK, 1 skipped) antes de mudar qualquer coisa. O jogo original (`jogo_original/HUB_ECO_E33_leve.html`) é imutável e protegido por SHA-256; `/jogo-modular/` é gerado. Estado: Home imersiva etapas 1–8 concluídas e 9 parcial (falta Chromium); modularização na Etapa 6 (parada após o corte 15 e 5 passadas de lotes); passadas 6–11 ausentes por decisão do criador. Há Chromium em `/opt/pw-browsers` (Playwright) e via `npm i @sparticuz/chromium` (WebGL2 por software). Etapas 9 e 10 da Home PARCIAIS: automatizado completo (144 testes, 48/48 da Home, paridade OK, segurança), faltam leitor de tela, GPU/celular reais, servidor real e decisão sobre o contraste do título da Hero (ACHADO-E9-02). Próxima ação: a escolhida pelo criador entre corrigir o contraste, deploy real, testes em aparelhos ou nova evolução com diagnóstico prévio. Não refaça etapas concluídas e não avance macroetapas sem autorização.

## 15. Memória de desenvolvimento (resumo)
- Todo módulo novo precisa de `declarar(...)` no `bootstrap.js` (gerado) e de entrada no `depende` do principal, senão o jogo falha com "módulo não declarado".
- O `import` de um corte é inserido **depois** do corte (o reescritor AST reparseia o texto todo).
- `acorn-walk ancestor()` não visita o lado esquerdo de atribuições; usar `fullAncestor`.
- `const` que LÊ, na carga, nome de outro lote deve ficar no principal (`temLeituraTardia`).
- Servidor local morre ao fim de cada chamada de shell: rodar servidor + e2e num script, em segundo plano (`setsid nohup`); uma chamada só estoura 300 s.
- `camera.far` muda com o perfil de qualidade: não testar valor fixo.
- Hash do original é a trava de integridade; regenerar o modular apaga `static/jogo/` (o vendor extra fica em `tools/vendor_extra/`).

---

## Atualização 2026-12-10 — publicação (sem commit; base `29c185c`)

**Feito:** correção de `DOMINIO_PUBLICO` (um só domínio; `DOMINIO_HOSPEDAGEM` entra só em hosts e CSRF); og:image 1200×630 (`static/portal/img/og-horizonte.jpg`).

**Testes:** 144 Django (45 portal + 99 hub), 1 pulado, 0 falhas; `check --deploy` só com os 2 avisos de HSTS (W005, W021); `pip-audit` sem vulnerabilidades conhecidas.
**Não executado:** site publicado, acessibilidade e desempenho.

**Decisões do criador (registradas, ainda não implementadas):**
1. `main` protegida: PR obrigatório, testes, estáticos e og:image validados. Falta o workflow em `.github/workflows/` e a regra no GitHub.
2. Redis gerenciado com autenticação, TLS, monitoramento e alertas. Hoje o cache é LocMem (limite do contato vale por worker).
3. Cron do servidor: limpeza diária de tokens e tentativas de login, e backups.
4. Backup AES-256; 30 diários e 12 mensais; RPO 24 h; RTO 4 h.
5. Produção: `ADMIN_URL`, `DJANGO_DEBUG=0`, `DJANGO_SECRET_KEY` segura, HTTPS, domínios autorizados.

**Divergências a resolver:** o código não tem admin, autenticação nem models. Logo `ADMIN_URL` e a limpeza de logins não têm alvo; os tokens do contato são assinados e não são armazenados; não há dados de usuário no banco para backup.

**Restrições:** sem commit sem autorização; jogo original imutável; sem novas macroetapas sem aprovação.
**Próxima etapa:** testar o site publicado; depois acessibilidade e desempenho.

### Teste do site publicado (2026-12-10, leitura de HTML)
Host: `app-producao-hubhorizontedoco-zfex.hospedagemelastica.com.br`. `/`, `/sobre/` e `/jogo/` respondem.
- ALTA: canonical, og:url e og:image publicados com a lista de domínios (URL inválida). Corrige com o patch; paliativo: `DJANGO_INDEXAR=0`.
- MÉDIA: formulário de contato indisponível (definir `DJANGO_CONTATO_DESTINO` ou `DJANGO_CONTATO_EMAIL`, e SMTP `DJANGO_EMAIL_*`).
- Não verificado: DEBUG, cabeçalhos/HTTPS, robots/sitemap, domínio próprio, execução 3D, console, acessibilidade e desempenho.

### Acessibilidade e desempenho (2026-12-10, local, com a correção)
axe-core 4.10.3 + Chromium headless; `/` e `/sobre/`, 1366×768 e 390×844.
- 0 violações graves ou críticas; 0 erros de console.
- Menor: `aria-allowed-role` em `.ativo` (`/`). Moderada: `aside` não está no nível principal (`/sobre/`).
- Contraste: vários itens que o axe não conseguiu avaliar (revisão manual pendente).
- Transferido (corpo das respostas): `/` ≈390 KB, `/sobre/` ≈14 KB. Renderização do 3D não confirmada nesta medição.
- Pendente: leitor de tela, celular real, FPS, medição no site publicado.

### Login social (2026-12-10, a pedido do criador; não publicado)
`django-allauth` 65 (testado com 65.23.1), `SOCIALACCOUNT_ONLY`, Google e Facebook (aparecem só com credenciais no ambiente). Rota `/accounts/login/`, link "Minha conta" no rodapé, CSP liberada apenas em `/accounts/`. O jogo segue sem exigir login.
- Variáveis: `GOOGLE_CLIENT_ID`, `GOOGLE_SECRET`, `FACEBOOK_CLIENT_ID`, `FACEBOOK_SECRET`, `DJANGO_DB_PATH`.
- Callback: `https://<domínio>/accounts/google/login/callback/` (e `/facebook/`).
- Publicação exige `pip install -r requirements.txt` e `python manage.py migrate`.
- 77 testes OK (portal e hub sem `test_modular`, não repetido).
- Pendente: disco persistente ou banco gerenciado, backup, política de privacidade e consentimento (LGPD, art. 14, menores), admin com `ADMIN_URL`, teste com credenciais reais.
- SMTP (contato): `smtp.gmail.com:587`, usuário e senha de app somente no ambiente.

---

## Atualização 2026-12-10 (noite) — PR #1 e CI verde

**Estado Git:** branch `feat/dominios-og-login-social`, commits `7fd86b0` (domínios, og:image, login social) e `c662948` (workflow de CI), ambos enviados ao GitHub sem force. **PR #1** aberto contra `main`.
**CI:** `.github/workflows/ci.yml` (job `qualidade`): check, migrações, `check --deploy`, collectstatic, og:image 1200×630, suíte Django completa, pip-audit. Execução no PR #1 (run 48695970224, commit `c662948`): **success** (≈5m44s). Contagem de testes não registrada (o GitHub só informou o resultado final).
**Decisão 1 do criador (main protegida):** workflow criado; **falta ativar a regra** em Settings → Branches (PR obrigatório + check `qualidade`).
**Ainda não feito:** merge do PR #1; publicação no servidor (`pip install -r requirements.txt`, `migrate`, disco persistente para o SQLite via `DJANGO_DB_PATH`, credenciais Google/Facebook); privacidade e consentimento (LGPD, art. 14); Redis, cron e backup (decisões 2–4); teste do site publicado depois do deploy.
**Próxima ação exata:** (1) fazer o merge do PR #1 quando este commit de documentação também estiver verde; (2) ativar a proteção da `main`; (3) publicar e retestar o site (canonical, og:image, `/accounts/login/`).

---

## Atualização 2026-12-10 (noite) — PR #1 e CI verde

**Estado Git:** branch `feat/dominios-og-login-social`, commits `7fd86b0` (domínios, og:image, login social) e `c662948` (workflow de CI), ambos enviados ao GitHub sem force. **PR #1** aberto contra `main`.
**CI:** `.github/workflows/ci.yml` (job `qualidade`): check, migrações, `check --deploy`, collectstatic, og:image 1200×630, suíte Django completa, pip-audit. Execução no PR #1 (run 48695970224, commit `c662948`): **success** (≈5m44s). Contagem de testes não registrada (o GitHub só informou o resultado final).
**Decisão 1 do criador (main protegida):** workflow criado; **falta ativar a regra** em Settings → Branches (PR obrigatório + check `qualidade`).
**Ainda não feito:** merge do PR #1; publicação no servidor (`pip install -r requirements.txt`, `migrate`, disco persistente para o SQLite via `DJANGO_DB_PATH`, credenciais Google/Facebook); privacidade e consentimento (LGPD, art. 14); Redis, cron e backup (decisões 2–4); teste do site publicado depois do deploy.
**Próxima ação exata:** (1) fazer o merge do PR #1 quando este commit de documentação também estiver verde; (2) ativar a proteção da `main`; (3) publicar e retestar o site (canonical, og:image, `/accounts/login/`).

## PERFIL-01 (2026-12-12) — branch `feat/perfil-jogador`
**Feito:** app `apps/perfil` (`/perfil/`): edição, foto com recorte 512px WebP sem EXIF, avatares com bloqueio por nível (cadastro em `/admin/`), perfil público opcional. 151 testes OK (1 pulado). Jogo original intocado.
**Não feito:** conquistas, galeria, estatísticas, gráficos, jornada, vitrine, abas, molduras por nível; teste visual/mobile; CSP em enforce; push.
**Atenção:** produção precisa de volume persistente gravável em `DJANGO_MEDIA_ROOT` e `createsuperuser`; revisar proteção do `/admin/` (rate limit).
**Próxima ação (prompt de retomada):** "Continue o HUB, repositório leonine1983/HUB-Horizonte-do-Conhecimento, branch feat/perfil-jogador (se não estiver no remoto, aplicarei o patch perfil-01). Leia docs/CHECKPOINT.md, seção PERFIL-01. Implemente PERFIL-02: como o progresso do jogo vive só no navegador, proponha como o servidor vai receber e validar eventos sem confiar no cliente e sem alterar jogo_original sem minha autorização. Depois, conquistas, estatísticas e jornada apenas com dados reais, com testes. Não refaça o PERFIL-01."

### PERFIL-01b (2026-12-12)
Perfil rebaseado sobre `origin/login-completo` (branch `feat/perfil-jogador`). Nível, XP, estrelas e conquistas vêm do `SaveJogo` da conta; foto apagada junto com a conta; `/admin/` sob `GESTAO_URL`. O save é gravado pelo navegador, portanto pode ser adulterado: não usar para ranking ou prêmios sem validação no servidor. Substitui o patch perfil-01 e a ação "PERFIL-02" sobre receber eventos.
**Próximo:** nomes das conquistas, jornada, estatísticas e galeria; teste visual no celular.

### PERFIL-02 (2026-12-12)
Conquistas com nome, emoji, descrição e bloqueio, lidas do catálogo do jogo original (somente leitura) e do save da conta. Sem data de desbloqueio (o perfil não a lê). **Push pendente: o usuário pediu para enviar na próxima atualização.**
**Próximo:** estatísticas, jornada, galeria, vitrine, teste no celular.

### PERFIL-03 (2026-12-12)
Estatísticas do save e linha do tempo (`Marco`, data do servidor). Usuário aplicou PERFIL-01/02 localmente (66445bd, 7cb14bc). Push pendente.
**Próximo:** galeria, vitrine, abas, teste visual no celular.

## PERFIL-04 e merge na main (2026-12-13)
**Feito:** PR #3 mesclado na `main` (merge commit `3fc88a8`, 16 commits): correção do destino do cadastro (PR #2), login obrigatório e saves por conta, app `perfil` completo e revisão de design (ver `docs/PERFIL-DESIGN.md`). Medalhas em ícone de linha (decisão do portal: sem emoji), formulário no tema crepúsculo, foco visível, movimento reduzido respeitado.
**CI:** o primeiro CI do PR #3 falhou na auditoria de dependências (Pillow 12.3.0 com vulnerabilidades; fix na 13.0.0). `requirements.txt` agora fixa `pillow>=13,<14`. Reproduzido localmente: check, migrações, `check --deploy`, collectstatic, pip-audit limpo e 192 testes OK (1 ignorado). Não vi o log do GitHub; a causa foi inferida pela reprodução local. O resultado do CI no último push não foi conferido por mim.
**Não verificado:** leitor de tela, aparelho real, upload de foto real em produção com Pillow 13.
**Pendente (do criador):** apagar as branches `feat/login-layout`, `feat/login-obrigatorio-saves`, `fix/cadastro-destino`, `login-completo`, `feat/perfil-jogador`, `feat/perfil-jogador-design` (todas já dentro da `main`); ativar proteção da `main` (PR + check `qualidade`).
**Pendente (projeto):** privacidade e consentimento (LGPD, art. 14) para nome, data de nascimento e foto de menores; credenciais Google/Facebook; banco persistente com backup; `/favicon.ico` (404); galeria, vitrine e abas do perfil; CSP em enforce.
**Próxima ação exata:** conferir o CI da `main`, apagar as branches, ativar a proteção, e então decidir entre LGPD/consentimento (bloqueia divulgação) ou galeria/vitrine do perfil.

## PRIVACIDADE-01 — PRs #5 e #6 (2026-12-13, registro retroativo pelo histórico Git)
PR #5: data de nascimento deixou de ser pedida; textos de ajuda sobre dados pessoais. PR #6: `/perfil/excluir/` apaga conta e dados. `main` em `ea859de`.

## LEGAL-01 — páginas de privacidade e regras (2026-12-13)
**Problema:** o cadastro exigia aceitar "regras de uso e política de privacidade" que não existiam; as boas-vindas diziam guardar só apelido, e-mail e aceite, com progresso só no aparelho (ambos falsos).
**Feito (branch `feat/privacidade-e-regras`):** `/privacidade/` e `/regras/`; links no cadastro, rodapé, boas-vindas e perfil; sitemap; `TERMOS_VERSAO=2026-12-13-provisoria`; testes em `apps/site_publico/tests/test_legal.py`.
**Base do texto:** código do portal e busca textual no jogo original (câmera para QR, WebRTC com STUN do Google, CDNs jsdelivr/unpkg; IA generativa desativada). O jogo original não foi alterado.
**Testes:** check OK; site_publico + contas + perfil OK; hub (conta, jogo, entrega, pwa, pwa_instalar) 33 OK. `test_modular` NÃO concluído (limite de tempo). Chromium a 390 e 1280 px: sem rolagem horizontal nem erros de console (antes do ajuste final de espaçamento).
**Pendente:** revisão jurídica e do criador; publicar canal de contato; contas antigas não são chamadas a aceitar a nova versão; consentimento do responsável é só declaratório (LGPD, art. 14); prazos de backup e de logs da hospedagem não definidos; CI da `main` não conferido (limite da API); proteção da `main` não verificada. Se o servidor define `DJANGO_TERMOS_VERSAO`, atualizar o valor.
**Prompt de retomada:** Continue o HUB — Horizonte do Conhecimento (Django 5.2, Three.js r185; repo leonine1983/HUB-Horizonte-do-Conhecimento). Leia docs/CHECKPOINT.md (seção LEGAL-01 no fim) e docs/HUB.md. Base: main ea859de; branch feat/privacidade-e-regras (se não estiver no remoto, aplicar legal-01.patch com git am). Confira git status e rode manage.py check e manage.py test antes de mudar algo. Não altere jogo_original/. Commit, push e merge só com autorização do criador. Próximo: publicar a branch, abrir PR e conferir o CI; o criador revisa os textos; depois, pedir novo aceite às contas antigas quando TERMOS_VERSAO mudar.

## LEGAL-02 — novo aceite para contas antigas (2026-12-13)
PR #7 (LEGAL-01): check `qualidade` = success; merge pendente. 201 testes OK na máquina do criador (2 ignorados).
**Feito (`feat/novo-aceite`):** `apps/contas/aceite.py` (`exige_aceite` no jogo, jogo modular e perfil; rota `/accounts/aceite/`). Equipe isenta; salvamento e exclusão de conta não são barrados. `DJANGO_EXIGIR_ACEITE` desligado por padrão.
**Testes:** contas, perfil, site_publico e hub (conta, jogo, entrega, pwa) nesta sessão; `test_modular` e `test_pwa_instalar` não rodados aqui.
**Pendente:** revisar os textos antes de ligar; teste visual da tela de aceite.
**Prompt de retomada:** Continue o HUB (repo leonine1983/HUB-Horizonte-do-Conhecimento). PR #7 (privacidade e regras, commit d0eff0a) com CI verde, aguardando merge do criador. LEGAL-02 (novo aceite, DJANGO_EXIGIR_ACEITE, desligado por padrão) está no legal-02.patch, sobre a branch feat/privacidade-e-regras: aplicar com git am na branch feat/novo-aceite, rodar manage.py test, push e PR; mesclar depois do #7. Não alterar jogo_original/; sem merge sem autorização.

## Ciclo SIDEBAR-01 (2026-12-14) — branch `feat/sidebar-conta`
- Sidebar da conta no menu inicial do jogo e nas páginas de perfil: foto, Página inicial, Jogo, Meu perfil, Sair.
- HTML único: `apps/perfil/templates/perfil/_barra.html`; estilo e script em `static/conta/barra.{css,js}`; no jogo, inserido por `saves.js` (o HTML original não mudou).
- No jogo aparece só com `body.ra-ativo`; na partida continua o botão Sair antigo. Fixo a partir de 1180×520; abaixo disso, gaveta.
- Pendente: teste em celular real; revisão e merge.
**LEGAL-02b (2026-12-14):** branch enviada (56f5dd5). Fluxo login, aceite e perfil verificado no Chromium a 390 px; corrigida a mensagem de erro da tela de aceite (`legal-03.patch`). `test_pwa_instalar` 6 OK. PR #7 e PR da `feat/novo-aceite` pendentes.

## BACKUP-01 (2026-12-14)
PR #7/#8: conteúdo LEGAL na `main` (52cf03c), CI do #8 OK. Nesta branch `feat/backup`: mensagem do aceite (LEGAL-02b), `tools/backup.py`, timer systemd, `docs/BACKUP.md`, política cita backups e `TERMOS_VERSAO=2026-12-14-provisoria`. Falta: instalar no servidor, cópia externa, alerta, ensaio de restauração; confirmar se a hospedagem atual permite gpg e agendamento; revisar textos antes de ligar `DJANGO_EXIGIR_ACEITE`.
**Retomada:** aplicar `backup-01.patch` sobre a `main`, testar, PR; não alterar `jogo_original/`; sem merge sem autorização.

## MULTIPLAYER-E0 — auditoria e preparação (2026-12-15) — branch `feat/auditoria-arquitetura-multiplayer`
**Pedido do criador:** preparar um prompt a partir do PDF "Arquitetura multiplayer do HUB — plano de evolução" e aplicá-lo seguindo o contexto do projeto.
**Feito (somente documentação; nenhum código de runtime, dependência ou arquivo gerado alterado):**
- `docs/PROMPT_MESTRE_MULTIPLAYER.md`: objetivo, regras permanentes, decisões, plano das 10 etapas (0–9), protocolo, decisões abertas D1–D5.
- `docs/ARQUITETURA_MULTIPLAYER.md`: existente × planejado, sistemas do motor, lacunas, mapa de arquivos, ambiente local (especificação), riscos.
- `docs/CONTROLE_DE_ETAPAS.md`: Trilha 3 (multiplayer) acrescentada. `docs/REGISTRO_TESTES.md`: T-MP-E0-01.
**Achado que muda o plano (não está no PDF):** o jogo original já traz um protótipo cooperativo no cliente (`window.__coop5E`, protocolo v1, até 4 jogadores, WebSocket opcional ou `BroadcastChannel`), a Arena Bomba 5F (host eleito no cliente) e um transporte WebRTC manual (`TransportePostal`). Não há servidor para eles. Ver `ARQUITETURA_MULTIPLAYER.md` §2 e §5; decisão D1 é do criador.
**Outros achados:** `deploy/nginx-horizonte.conf` não tem `Upgrade` (WebSocket falharia por ele); `config/seguranca.py` não lista `ws:`/`wss:` em `connect-src`; sem `CACHES`/Redis; `Perfil.nascimento` existe no modelo mas não é pedido.
**Reconciliação documental (sem apagar histórico; o que vale é o código):**
- §3 acima ("sem banco de dados de domínio") está superado: existem `SaveJogo`, `Perfil`, `Avatar`, `Marco`, `AceiteTermos`, `RegistroRemocao` (ver `docs/HUB.md`).
- `README.md` diz que `/jogo/` é entregue byte a byte; hoje `_entregar` injeta o bloco da conta após `<head>` (o arquivo em disco continua imutável).
- Cabeçalho deste arquivo cita a base `aab55b9`; a `main` está em `2940274` (merge do PR #10).
- Contagem de testes: 144 (2026-12-08), 192 (PR #3), 201 (máquina do criador) e **213** nesta auditoria.
- Seções duplicadas neste arquivo ("Atualização 2026-12-10 (noite)") e em `CONTROLE_DE_ETAPAS.md` ("Ciclo PUBLICAÇÃO-01"); mantidas, só sinalizadas.
**Testes (ambiente desta sessão, Python 3.13.18, Django 5.2.20, SQLite):** `manage.py check` sem problemas; `manage.py test`: **213 testes OK (1 pulado), 293,6 s**; SHA-256 do original conferido (`5caf5322…8bf53`).
**Não executado:** `makemigrations --check`, `check --deploy`, `pip-audit`, jogo em navegador, FPS/celular, Safari/iOS, `coop 5E` com servidor real, hospedagem real, log do CI da `main`. Clone raso (1 commit): histórico completo não inspecionado. Python da CI e do Dockerfile é 3.12; aqui foi 3.13.
**Decisões do criador (2026-12-15):** D1 = usar o `coop 5E` e a Arena Bomba 5F como **especificação do protocolo v2** (o código do original não muda). D2 = a hospedagem atual **aceita** Redis, PostgreSQL, ASGI/WebSocket e processos longos (afirmação do criador; **não verificada** por teste). D3 = opção A: adaptador por **bloco injetado em `_entregar`**, original intacto, com testes de paridade; o criador também pediu liberar uma URL de domínio para o multiplayer — **domínio `horizonte-conhecimento.cauans-solutions.icu` (hífen), diferente do `DOMINIO_PUBLICO` (ponto), confirmado pelo criador como o válido para o multiplayer; liberado no PR #11 (ver MULTIPLAYER-DOMINIO)**.
**Ainda abertas:** D4 (região/capacidade), D5 (LGPD/menores); ativar a proteção da `main`; merge do PR (sem merge sem autorização).
**Próxima ação exata:** D1–D3 já respondidas; com o PR da Etapa 0 mesclado, iniciar a Etapa 1 (`feat/multiplayer-foundation`): Channels + Redis + PostgreSQL, dois clientes autenticados conectados, testes de conexão/autenticação/autorização. Antes: conferir `git status`, rodar `check` e `test` (esperado: 213 OK, 1 pulado).
**Prompt de retomada:** Continue o HUB (repo leonine1983/HUB-Horizonte-do-Conhecimento). Leia `docs/PROMPT_MESTRE_MULTIPLAYER.md`, `docs/ARQUITETURA_MULTIPLAYER.md`, `docs/CHECKPOINT.md` (seção MULTIPLAYER-E0) e `docs/CONTROLE_DE_ETAPAS.md` (Trilha 3). Confira `git status`, rode `manage.py check` e `manage.py test`. Não altere `jogo_original/`, `static/jogo/` nem `apps/hub/jogo_modular/`. Sem merge sem autorização. Etapa 0 em revisão; só inicie a Etapa 1 com D1–D3 respondidas.
## MULTIPLAYER-DOMINIO (2026-12-15) — branch `feat/dominio-multiplayer` (sobre a `main`)
**Pedido do criador:** liberar `horizonte-conhecimento.cauans-solutions.icu` (com hífen; confirmado por ele como o domínio válido para o multiplayer). Não substitui `DOMINIO_PUBLICO` (SEO continua em `...cauans.solutions.icu`).
**Feito:** `DOMINIO_MULTIPLAYER` em `config/settings.py` (entra em `ALLOWED_HOSTS` e `CSRF_TRUSTED_ORIGINS`); `wss://<domínio>` em `connect-src` da CSP do jogo (`config/seguranca.py`, original e modular; CSP do portal intacta). Teste: `apps/hub/tests/test_dominio_multiplayer.py`.
**Testes:** `check` limpo; `makemigrations --check` sem mudanças; suíte completa **216 OK (1 pulado)**.
**Não feito / não verificado:** a origem permitida nas conexões WebSocket (Etapa 1, com o Channels); DNS, certificado TLS e vhost do nginx para esse domínio (`deploy/nginx-horizonte.conf` ainda só cita o domínio com ponto e não tem `Upgrade`); `DJANGO_ALLOWED_HOSTS` e `DJANGO_CSRF_TRUSTED_ORIGINS` definidos no servidor **substituem** os padrões e precisam incluir o domínio novo.

## MULTIPLAYER-E1 — fundação técnica (2026-12-15) — branch `feat/multiplayer-foundation` (empilhada sobre `feat/auditoria-arquitetura-multiplayer`, PR #12)
**Feito (decisões do criador D1–D3 já registradas):**
- `apps/multiplayer/`: `DiagnosticoConsumer` em `/ws/multiplayer/diagnostico/`. Recusa anônimo/conta inativa (4401), conta sem aceite quando `DJANGO_EXIGIR_ACEITE=1` (4403; equipe isenta) e mensagem inválida (4400; só JSON ≤ 2 KB, `v:1`, tipo `ping`). Eventos `boas_vindas`, `entrou`, `saiu`, `pong`. Sem estado de jogo.
- `config/asgi.py`: `ProtocolTypeRouter` + `AllowedHostsOriginValidator` (origem contra `ALLOWED_HOSTS`, inclui `DOMINIO_MULTIPLAYER`) + `AuthMiddlewareStack`.
- `config/settings.py`: `REDIS_URL` liga `channels_redis`; sem ele, camada em memória. `DATABASE_URL` (postgres://) liga PostgreSQL; sem ele, SQLite como sempre. Dependências: `channels`, `channels-redis`, `daphne`, `psycopg[binary]`.
- Infra escrita: `location /ws/` + `upstream` (Daphne em 127.0.0.1:8001) no nginx de exemplo; serviços `redis`, `postgres`, `horizonte-ws` no compose (perfil `multiplayer`); serviços Postgres/Redis e passo `apps.multiplayer` no CI.
**Testes (esta sessão, Python 3.13.18, Django 5.2.20, Channels 4.3.2, channels-redis 4.3.0, daphne 4.2.3, psycopg 3.3.10):** `apps/multiplayer`: 9 testes OK em SQLite/memória e em PostgreSQL 16 + Redis (instâncias locais temporárias). Suíte completa: **226 OK (1 pulado)** em SQLite e **226 OK (1 pulado)** em PostgreSQL + Redis. `check` limpo; `makemigrations --check` sem mudanças; `pip-audit -r requirements.txt`: sem vulnerabilidades conhecidas; `check --deploy`: os mesmos 3 avisos de antes (W009 vem da chave de teste). **Ponta a ponta real:** 2 processos Daphne (portas distintas) + Redis + PostgreSQL; dois usuários, um em cada processo, se veem (`entrou`/`saiu`), `ping`→`pong`; cliente sem sessão recebeu HTTP 403.
**Não executado / não verificado:** implantação em servidor; migração dos dados de produção SQLite→PostgreSQL (e ensaio de restauração); nginx real (o arquivo não foi validado com `nginx -t`, que não existe aqui); `docker compose up` (só `config` validado); o passo novo do CI e os serviços do CI (só o PR vai mostrar); jogo no navegador; Safari/iOS; carga e reconexão; rate limit de WebSocket (Etapa 2/3); DNS/TLS do domínio com hífen; `ALLOWED_HOSTS` do servidor (variável de ambiente substitui o padrão).
**Pendências do criador:** merge do PR #12 e do PR desta etapa; no servidor, definir `REDIS_URL`/`DATABASE_URL`, instalar `redis`/`postgresql`, subir o Daphne e recarregar o nginx; decidir quando migrar o banco (precisa de backup antes: ver `docs/BACKUP.md`); D4 e D5.
**Próxima ação exata:** conferir o CI do PR; depois do merge, Etapa 2 (`feat/multiplayer-lobbies`): salas, convites e presença, reutilizando `DiagnosticoConsumer` como base do protocolo v1 (a especificação do protocolo v2 virá do `coop 5E`, decisão D1).
**Prompt de retomada:** Continue o HUB (repo leonine1983/HUB-Horizonte-do-Conhecimento). Leia `docs/PROMPT_MESTRE_MULTIPLAYER.md`, `docs/ARQUITETURA_MULTIPLAYER.md`, `docs/CHECKPOINT.md` (MULTIPLAYER-E0, -DOMINIO, -E1) e `docs/CONTROLE_DE_ETAPAS.md` (Trilha 3). Confira `git status`, rode `manage.py check` e `manage.py test` (esperado 226 OK, 1 pulado). Não altere `jogo_original/`, `static/jogo/` nem `apps/hub/jogo_modular/`. Sem merge sem autorização. Etapa 1 em teste; só inicie a Etapa 2 com a Etapa 1 revisada.
