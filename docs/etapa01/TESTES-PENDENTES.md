# TESTES-PENDENTES.md

Legenda: **A** = automatizável aqui (Chromium headless + Django test client); **M** = manual (aparelho, WebGL real, VR, áudio, rede).
Nenhum teste abaixo foi dado como aprovado, exceto os marcados **FEITO**.

## Etapa 1 (auditoria)
| Teste | Tipo | Estado |
|---|---|---|
| Original (E33) abre em Chromium headless, 0 erros de página, 82 scripts | A | **FEITO** (2 rodadas) |
| Linha de base: DOMContentLoaded 3,3–6,2 s; botão visível 3,4–6,3 s; THREE+ponte 6,4–9,3 s; heap ≈ 202 MB | A | **FEITO** |
| `testarMochilaV2()` 36/36 e Coleção com contador (E33) | A | **FEITO** (sessão anterior) |

## Etapa 2 (M2)
`manage.py check` · página `/jogo/` responde 200 · bytes do HTML servido idênticos ao original (sha256) · carga headless igual à linha de base · 0 erros (A).

## Etapa 3 (M3)
Cada arquivo estático responde 200 · Three.js carrega do arquivo · 6 áudios decodificam e tocam (decodeAudioData) (A) · ordem de execução preservada · `testarMochilaV2` 36/36 · save/recarga idênticos · CSS: comparação de capturas antes/depois em retrato e paisagem (A) · som audível e música (M).

## Etapas 4 a 6 (M4–M6)
Nenhum módulo inicializado duas vezes · contagem de rAF/`setInterval`/listeners antes e depois de entrar e sair de cada mundo (A) · entrada em caverna, submersa, oceano, arena, refúgio (A, com ganchos de teste em cópia) · combate/chefes e criaturas (A parcial / M) · multiplayer WebRTC entre dois aparelhos (M) · 41 suítes do jogo, falhas pré-existentes conhecidas (A).

## Portal (P1–P4)
Home abre sem carregar o motor (0 bytes do módulo do jogo) · carrossel: setas, indicadores, teclado, toque, pausa, `prefers-reduced-motion` (A + M) · HTML válido · `sitemap.xml`, `robots.txt`, canonical, Open Graph, JSON-LD validados · títulos/descrições únicos (A) · Lighthouse/métricas (A aproximado, M real) · leitor de tela e navegação por teclado (M).

## Segurança (M8)
`manage.py check --deploy` · CSRF · cookies · rate limit · CSP compatível com Blob URL (A).

## Dependem de aparelho/serviço (M)
Celular Android e iOS · tablet · Meta Quest (WebXR) · desempenho/temperatura em celular fraco · deploy real com HTTPS.
