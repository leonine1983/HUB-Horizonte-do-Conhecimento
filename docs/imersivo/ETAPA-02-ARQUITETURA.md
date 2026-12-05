# Etapa 2 — Arquitetura da experiência imersiva

## Princípios
Primeiro conteúdo (HTML semântico, legível sem JS/WebGL), depois a camada 3D. A página pública é independente do jogo.

## Arquivos (novos; nada do jogo é alterado)
| Camada | Arquivo | Função |
|---|---|---|
| Template | `templates/base_imersivo.html` | cabeçalho claro, menu móvel, rodapé (info técnica só aqui), SEO |
| Template | `apps/site_publico/templates/site_publico/home.html` | Home imersiva (substitui a escura; conteúdo antigo preservado e reapresentado) |
| CSS | `static/portal/css/imersivo.css` | identidade luminosa (tokens, componentes). `portal.css` fica para compatibilidade |
| JS | `static/portal/js/imersivo/boot.js` | síncrono, 1 linha: marca `html.js` (evita salto de layout) |
| JS | `.../nucleo.js` | capacidades (WebGL, movimento reduzido, aparelho fraco), carregamento sob demanda do Three, **ciclo de vida de cena** (resize, pausa fora da tela/aba oculta, dispose) |
| JS | `.../reinos-props.js` | ilhas/props de cada reino (reutilizados no mapa 3D da etapa 5) |
| JS | `.../cena-hero.js` | cena do Hero (ilha, vila, cachoeiras, castelo, nuvens, pássaros, partículas, 5 "vistas" de câmera) |
| JS | `.../home.js` | ponto de entrada: carrossel, menu, portal de entrada, revelação ao rolar |
| Dados | `apps/site_publico/conteudo.py` | + `HERO`, `SLIDES_IMERSIVOS`, `REINOS`, `MENU` (itens só com `pronta=True`) |

## Regras de cena Three.js
Um renderizador por cena visível, criado só quando a seção se aproxima; destruído (dispose + `forceContextLoss`) ao sair. DPR máximo 1,5 (1,0 em aparelho fraco). Partículas reduzidas em aparelho fraco. `prefers-reduced-motion`: sem laço contínuo (quadros sob demanda), sem autoplay, sem parallax. Sem WebGL: imagem de fallback (`hero-fallback.webp`, gerada de uma captura da própria cena).

## Carrossel
Cinco slides = cinco **vistas de câmera** da mesma cena (um único renderizador). Texto/CTA ficam em HTML (acessível, indexável). CTA só aparece se a seção alvo existe (`pronta`).

## Plano das 10 etapas e controle
Ver `docs/imersivo/CONTROLE-ETAPAS.md` (status, arquivos e PNG de cada etapa).
