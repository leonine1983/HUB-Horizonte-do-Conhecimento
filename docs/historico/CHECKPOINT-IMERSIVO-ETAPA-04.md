# CHECKPOINT — Home imersiva · Etapas 1–4 fechadas

## 0. Identificação
Base v37 · Etapas 1–4 do plano imersivo concluídas (lote único) · Próxima: Etapa 5 · Risco de limite: não

## 1. O que existe agora
Home luminosa (azul-céu, turquesa, sol, coral, lilás) com **Hero 3D**: ilha flutuante com vila, árvores ao vento, 2 cachoeiras, castelo distante, 10 ilhas dos reinos (cada uma com sua identidade), caminho luminoso, Luz do Horizonte com 7 fragmentos orbitando, criaturinhas, nuvens, pássaros, partículas, paralaxe por mouse. **Carrossel de 5 slides = 5 vistas da câmera** (chegada · dez reinos · personagens · construção com ponte e blocos · letras formando APRENDER), com nuvem que atravessa a tela na troca. Objetos 3D reagem ao cursor (rótulo; clique rola até a seção). Botão "Entrar no jogo" com transição de portal (/jogo/ inalterado).
Seções preliminares em HTML (conteúdo verificado do jogo): Lenda e 7 Fragmentos, 10 Reinos, Chefes. Rodapé com informação técnica resumida (único lugar fora da futura página Sobre).

## 2. Arquivos
Novos: `templates/base_imersivo.html`, `static/portal/css/imersivo.css`, `static/portal/js/imersivo/{boot,nucleo,reinos-props,cena-hero,home}.js`, `static/portal/img/hero-fallback.webp` (captura real da cena), `apps/site_publico/tests/checagens.py`, `tools/{previa_imersiva,testar_home_imersiva,gerar_fallback_hero}.py`, `docs/imersivo/*`, `previa/imersivo/*`.
Alterados: `apps/site_publico/{conteudo,views}.py` (+HERO, SLIDES_IMERSIVOS, MENU, REINOS, CORES_FRAGMENTOS), `home.html` (reescrita), `tests/test_home.py` (reescrito), `testes_e2e/portal_home.py` (marcado legado).
Mantidos sem uso pela Home: `base_portal.html`, `portal.css`, `carrossel.js`. **Não alterados**: `static/jogo/`, `jogo_original/`, `apps/hub/`, `config/` (CSP), `deploy/` — verificado por `diff -rq` contra o v37.

## 3. Testes executados (Chromium + WebGL por software; `tools/testar_home_imersiva.py`) — 100% verdes
Estrutura/SEO/a11y e regras do briefing (1 h1, sem salto de título, alt em todas as imagens, sem termo técnico no conteúdo público, âncoras válidas, 10 reinos, 7 fragmentos, 3 regentes sem fragmento) · sem erros de console com a **CSP do site em enforce** · pausa fora da tela e retomada · carrossel por botão/teclado, slides inativos `inert` · pausa manual · menu → seção · portal → /jogo/ · **sem WebGL** (fallback + carrossel funcionando, sem erro) · **movimento reduzido** (sem autoplay, sem laço contínuo) · mobile: sem overflow horizontal, menu abre/fecha, alvos de toque ≥ 40 px.
Métricas do renderizador (desktop): 338 chamadas de desenho, ~10,5 mil triângulos, 320 geometrias, 20 texturas. Peso próprio da Home: ~59 KB gzip (JS+CSS+fallback 40 KB); Three.js reaproveitado do jogo (~412 KB gzip, cache compartilhado).

## 4. NÃO executado / limites
`manage.py test` (sem Django/rede: as views reais e a CSP real foram exercitadas por um shim, e os testes Django foram escritos mas **não rodados**); GPU real e celulares reais (FPS medido só em renderização por software: não representativo); Lighthouse; leitor de tela real.

## 5. Pendências reais
Etapas 5–10 (ver CONTROLE-ETAPAS). Decisões que dependem do criador: contatos institucionais (e-mail/telefone/redes), domínio (para canonical/OG/indexação), páginas Privacidade e Termos (não existem; não foram linkadas). `portal.css`/`base_portal.html` podem ser removidos após validar no deploy.

## 6. Como retomar / rodar
`python tools/previa_imersiva.py servir` (http://127.0.0.1:8765/) · `python tools/previa_imersiva.py capturar etapa-05` · `python tools/testar_home_imersiva.py etapa-05` · com Django: `python manage.py runserver` e abrir `/`. Parâmetros úteis: `?leve` (modo aparelho fraco), `?sem3d`, `?diag`.

## 7. Prompt de retomada
> Continue a Home imersiva do Horizonte (base v37). Leia `docs/imersivo/CONTROLE-ETAPAS.md` e `CHECKPOINT-IMERSIVO-ETAPA-04.md`. Execute a Etapa 5 (fragmentos 3D clicáveis, mapa 3D dos reinos com painel, reaproveitando `reinos-props.js` e `nucleo.js`: uma cena por vez, dispose ao sair). Ao final: zip completo, checkpoint, controle, PNGs e testes. Nunca alterar `/jogo/` nem a CSP.
