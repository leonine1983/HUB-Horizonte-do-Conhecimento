# CHECKPOINT — Home imersiva · Etapa 9 parcial

## 0. Identificação
Base v39 → v40 · Etapas 1–8 fechadas, **9 parcial** · Próxima: concluir a 9 em Chromium, depois Etapa 10

## 1. Feito
- `seo.py` (context processor + `robots.txt` + `sitemap.xml`), interruptor `DJANGO_INDEXAR` (**padrão 1**, domínio já definido). Com 0: `noindex`, `Disallow: /`, sitemap 404. Com 1: canonical e og:url por página, og:image (hero-fallback.webp), JSON-LD `WebSite` (sem inventar organização), robots liberado (bloqueia `/jogo-modular/`), sitemap com `/` e `/sobre/`. URLs vêm de `settings.DOMINIO_PUBLICO`.
- Checagens ajustadas: JSON-LD não conta como script inline; canonical não conta como recurso remoto.

## 2. Testes
`manage.py test apps.site_publico`: 45 verdes (+5 em `test_seo.py`).

## 2b. Auditoria estática (sem navegador)
- **Contraste** (WCAG AA, calculado a partir do CSS): 11 de 11 combinações em uso passam (4,77 a 12,87; menor: rótulo #0b6a8a sobre azul-céu). Branco sobre coral falharia (2,32), mas não é usado: botões usam tinta.
- **Movimento reduzido:** regra global `*` em `imersivo.css` zera animações e transições (cobre também os estilos de `/sobre/`) e `nucleo.js` consulta a preferência.
- **Foco:** `:focus-visible` presente; campos do formulário e aviso de envio têm contorno próprio.
- **Peso (HTML):** `/` 74 KB (16 KB gzip), `/sobre/` 12 KB (3,7 KB gzip); CSS 33 KB; `sobre.js` 1,6 KB; imagens .webp de 20 a 85 KB. `/sobre/` não carrega Three.js.

## 3. NÃO feito (precisa de Chromium)
Menu em 992/1024/1100 px, capturas PNG, foco e leitor de tela de verdade, peso real com 3D carregado. og:image em .webp pode não aparecer em algumas redes sociais (considerar PNG/JPG 1200x630).

## 4. Pendências do criador
Privacidade e Termos; contatos; revisão de missão/visão.

## 5. Retomada
> Continue a Home imersiva (base v40). Leia `docs/imersivo/CONTROLE-ETAPAS.md` e `CHECKPOINT-IMERSIVO-ETAPA-09-PARCIAL.md`. Em Chromium: capturas de `/` e `/sobre/`, menu em 992/1024/1100 px, foco por teclado e peso real. Depois Etapa 10 (testes, revisão, entrega; `manage.py test` completo, dispositivos e GPU reais).
