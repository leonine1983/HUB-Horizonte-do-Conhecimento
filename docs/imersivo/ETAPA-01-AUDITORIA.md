# Etapa 1 — Auditoria da página pública (Horizonte imersivo)

## Arquitetura e rotas (config/urls.py)
`/instalar/` `/quest/` (PWA) · `/jogo/` (original imutável) · `/jogo-modular/` · `/` → `apps.site_publico` (única rota do portal: `site_publico:inicio`).
Rota do jogo usada pelos botões: `{% url 'hub:jogo' %}` = `/jogo/`. Nenhuma rota nova foi inventada nesta etapa.

## Página atual
- `templates/base_portal.html` + `apps/site_publico/templates/site_publico/home.html` + `static/portal/css/portal.css` (162 linhas) + `static/portal/js/carrossel.js`.
- Visual **escuro** (`color-scheme: dark`), estilo vitrine Steam/Epic, 2 capturas reais (`captura-menu`, `captura-mundo`), 10 ilustrações SVG de chefes.
- Conteúdo verificado em `apps/site_publico/conteudo.py` (SLIDES, RECURSOS, FICHA, AUTOR, HISTORIA, CHEFES).
- A ficha da Home citava "Three.js" (tecnologia) — contraria a regra do novo briefing: passa ao rodapé (e à futura página Sobre).
- Só `home.html` estende `base_portal.html`. As páginas `/instalar/` e `/quest/` têm template próprio (não são afetadas).

## Restrições herdadas (não negociáveis)
1. `/jogo/` nunca é alterado (sha256 `5caf5322…8bf53`). Nenhum arquivo de `static/jogo/` foi tocado.
2. CSP do site: `script-src 'self'`; `connect-src 'self'`; `img-src 'self' data:`. Consequência: **sem script inline, sem import map inline, sem CDN**. O Three.js é importado por caminho relativo a partir de `static/jogo/vendor/three/0.185.0/three.module.js` (mesma cópia do jogo: sem duplicar 1,2 MB).
3. `robots: noindex` e sem canonical/og:url/og:image até existir domínio (decisão 10 do HUB; tratar na etapa 9 deste plano).
4. Menu só com páginas/seções que existem.

## Contatos e informações institucionais já existentes
Apenas: nome do criador (Rogério Cerqueira da Silva). **Não há** e-mail, telefone, endereço, redes sociais, domínio. Na página Sobre (etapa 8) esses campos ficarão como configuração a preencher, sem inventar nada.

## Recursos visuais reaproveitáveis
Capturas reais do jogo (2), SVG dos chefes (10), lenda/fragmentos/disputas do jogo (`HISTORIA`). Modelos 3D do jogo são procedurais e estão dentro do HTML de 15 MB: **não** são carregados pela página pública; o portal cria geometrias leves próprias.

## Ambiente de teste
Sem Django (sem rede): `manage.py test` NÃO executado. Substituto: `tools/previa_imersiva.py` (renderiza os templates com Jinja2, serve `static/` e fotografa com Chromium + WebGL por software).
