# ARQUITETURA.md — Proposta (Etapa 1)

Monólito modular Django. O motor 3D continua em JavaScript/Three.js no navegador; Python nunca renderiza o jogo.

## 1. Princípio de separação
- **Portal institucional** (`/`, páginas SEO, blog): HTML renderizado no servidor, CSS/JS leves, **sem carregar o motor do jogo**.
- **Jogo** (`/jogo/`): rota própria e independente, com o carregamento progressivo do motor.
- Os dois não compartilham JS nem CSS. Compartilham apenas autenticação, `base` de segurança e administração.

## 2. Estrutura de pastas
```
horizonte_conhecimento/
  manage.py  requirements.txt  .env.example  README.md
  config/            settings/{base,dev,prod}.py  urls.py  asgi.py  wsgi.py
  apps/
    site_publico/    portal, páginas SEO, blog, sitemap, robots, JSON-LD, modelos de conteúdo editável
    hub/             rota /jogo/, template do jogo, versão dos recursos, testes de integração
    jogadores/       perfil (futuro: login, turmas)
    progresso/       saves no servidor (futuro; hoje só contrato)
    api/             endpoints (DRF opcional) com rate limit
  templates/
    base.html  site/ (home, paginas, blog, componentes/)  hub/jogo.html  404.html  500.html
  static/
    site/{css,js,img,fonts}         ← só portal
    hub/
      js/{core,engine,avatar,mundo,criaturas,combate,ecologia,progressao,missoes,interface,multiplayer,diagnosticos}/
      js/legado/            ← 80 scripts clássicos pequenos + nucleo-legado.js (enquanto durar a modularização)
      css/{base,layout,hud,controles,mobile,desktop,vr,menus,acessibilidade,mundos}.css
      vendor/{three/0.185.0,jsqr/1.4.0,qrcode/1.5.3,onnxruntime-web/1.19.2}/
      audio/{musica,fauna,arena,ui}/
  media/jogadores/       ← uploads (fora de static)
  tools/  tests/  docs/
```
Ajustável após a Etapa 3 (a pasta só existe se houver conteúdo real para ela; `models/` e `textures/` não são necessárias, pois o jogo é procedural).

## 3. Rotas (portal + jogo)
`/` · `/sobre-o-jogo/` · `/jogos-educativos/` · `/bncc-computacao/` · `/pensamento-computacional/` · `/gamificacao-na-educacao/` · `/tecnologia-na-educacao/` · `/para-professores/` · `/para-escolas/` · `/cultura-digital/` · `/cidadania-digital/` · `/robotica-educacional/` · `/realidade-virtual-na-educacao/` · `/recursos-pedagogicos/` · `/criador/` · `/blog/` · `/blog/<slug>/` · `/jogo/` · `/sitemap.xml` · `/robots.txt` · `/admin/` · `/api/v1/…`.
Cada página só entra no ar quando tiver conteúdo original verificado (regra do módulo SEO: sem páginas vazias ou repetitivas).

## 4. Template do jogo
`hub/jogo.html` carrega `{% static %}` na **mesma ordem** do HTML original; a Etapa 2 serve o original sem alteração, a Etapa 3 troca blocos inline por arquivos, a Etapa 4 introduz o `bootstrap.js`.

## 5. Carregamento progressivo (alvo das Etapas 4 e 6)
1. HTML e CSS essenciais → tela inicial (`#ra-jogar` visível) sem esperar o motor.
2. `bootstrap.js` registra módulos em `registro-modulos.js` (estados: pendente, carregando, ativo, erro; sem inicialização dupla; tempo medido).
3. Three.js e núcleo mínimo → cena + avatar → primeiro ambiente jogável.
4. Sistemas secundários em segundo plano (`import()` / `requestIdleCallback`).
5. Módulos por mundo (Refúgio, Santuário, Arena, Cavernas, Oceano, Submersa) só na entrada, com `ativar()`/`desativar()` que cancelam rAF, `setInterval` e listeners e liberam geometrias/materiais **apenas dos recursos exclusivos do mundo**.

## 6. Segurança e backend
`SECRET_KEY`/`DEBUG`/`ALLOWED_HOSTS` por ambiente; CSRF; cookies seguros em produção; CSP (permitindo `blob:` para o loader do Three.js enquanto existir); rate limit nos endpoints; logs de segurança; nada de segredo no front (`CONFIG_GENAI` virá do servidor). Recompensas, diamantes, inventário e progresso passam a ter autoridade no servidor **somente** quando a integração for implementada; o save local atual (`localStorage`, `HUB_SAVE_GUARD`) segue intacto, com estratégia de migração/compatibilidade antes de qualquer sincronização.

## 7. SEO e conteúdo
Conteúdo editável pelo admin (modelos `Pagina`, `SecaoPagina`, `Slide`, `Artigo`, `FAQ`, `ConfiguracaoSite`). Sitemap dinâmico (`django.contrib.sitemaps`), `robots.txt`, canonical, Open Graph, JSON-LD (`WebSite`, `WebPage`, `VideoGame`, `Person`, `Article`, `BreadcrumbList`), IDs de Search Console/Bing/GA4 só por variável de ambiente, imagens WebP com `loading="lazy"` fora da primeira dobra, conteúdo principal sem depender de JavaScript.

## 8. Compatibilidade preservada
Save local, kill-switches `?x=off`, ponte `__HUB_PONTE_MOCHILA`, protocolo WebRTC do multiplayer, `HUB_API`, WebXR (`renderer.xr`), controles de teclado/toque.
