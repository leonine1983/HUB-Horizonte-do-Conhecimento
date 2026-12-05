# Resultado da Etapa 4 (P1 · Portal: base e Home)

## Entregue
- Base `templates/base_portal.html` e Home (`apps/site_publico/.../home.html`) servidas em `/`.
- Carrossel acessível (2 slides = 2 capturas **reais** do jogo, feitas no Chromium a 960×540): menu inicial e mundo central durante a introdução. Legendas dizem "captura real".
- CSS/JS próprios em `static/portal/` (sem importar nada do jogo).
- SEO básico apenas com dados verificados: título, description, `og:type/locale/site_name/title/description`. **Não incluídos de propósito:** canonical, `og:url`, `og:image`, JSON-LD, e-mail, domínio, faixa etária, gratuidade (não verificados). `noindex` mantido até a P3.

## Verificações
- `manage.py check`: 0 problemas · `manage.py test`: **27/27 OK** (14 anteriores + 13 do portal).
- Chromium (`testes_e2e/portal_carrossel.mjs`): **19/19** (botões, setas, volta ao início/fim, rotação opcional, `reducedMotion`, JS desligado, skip-link, foco, 360 px, sem erro de JS).
- `/jogo/` e `/jogo-modular/` continuam 200; sha256 do original conferido (`5caf5322…8bf53`).

## Bug achado e corrigido
`.botao{display:inline-block}` sobrescrevia `hidden`: o botão de rotação aparecia mesmo sob `prefers-reduced-motion` e sem JS. Corrigido com `[hidden]{display:none!important}`; o E2E cobre.

## Limitações honestas
- Só 2 capturas: a do mundo central pegou a introdução em transição (renderização por software). Substituir quando houver cena melhor.
- Contraste e leitores de tela: ver `ACESSIBILIDADE-P1.md` (itens M).
- Menu tem só Início e Jogar: as demais páginas nascem na P2 com conteúdo verificado.
