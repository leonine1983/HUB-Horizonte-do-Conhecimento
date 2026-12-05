# Resultado da Etapa 3 (M3 · Onda 0)

## O que foi extraído
| Item | Antes (inline) | Depois |
|---|---|---|
| CSS | 39 `<style>` (577 KB) | 39 arquivos `static/jogo/css/NNN-*.css` (`<link>` no mesmo lugar, `id` mantido) |
| Scripts clássicos | 80 `<script>` | 80 arquivos `static/jogo/js/classicos/NNN-*.js` |
| Módulo principal | 26,3 MB | `static/jogo/js/modulo-principal.js` 11,5 MB (sem áudio) |
| Áudio (6) | 14,8 MB Base64 no módulo | `static/jogo/audio/*.mp3|wav` (11,5 MB binário) |
| Vendor | bloco 15 (3,2 MB Base64 + Blob URL) | `vendor/three/0.185.0/{three.core,three.module}.js` (idênticos ao npm), `vendor/jsqr`, `vendor/qrcode` |
| HTML | 31,4 MB | 203 KB |

## Verificações
- `manage.py check`: 0 problemas · `manage.py test`: **14/14 OK** (5 da M2 + 9 da M3).
- Cada um dos 119 blocos CSS/JS extraídos tem sha256 **igual** ao trecho original (teste automático).
- Ordem dos blocos no HTML == ordem original (teste automático).
- three.core.js / three.module.js embutidos == `three@0.185.0` do npm (byte a byte).
- Chromium, original x modular (`docs/PARIDADE-ONDA0.json`): 1.717 globais idênticas (0 só de um lado), 1.745 elementos, 834 ids, 1.428 regras CSS, 82 scripts (1 módulo), 7 canvas, Three r185, **mesmas 6 mensagens** de erro/aviso; 6 áudios baixam (200) e decodificam; jsQR e QRCode executam.

## Alterações controladas no módulo (`[M3 Onda 0]`)
1. 6 constantes de áudio: data URL → URL estática (nomes mantidos para o contrato/AST).
2. `prepararMusicaAbertura` e `prepararMusicaFairytailQuest`: `atob(data URL)` → `fetch(URL).then(arrayBuffer).then(decodeAudioData)`; o `AudioContext` continua sendo criado de forma síncrona (autoplay inalterado).

## Achados
- **R11:** `BufferGeometryUtils` nunca carregou (nem no original) por `import … from 'three'` nu. Mantido idêntico; arquivo oficial copiado em `vendor/` sem ligação.
- **R12:** músicas de abertura agora dependem de rede (preload planejado).
- Restam 9 GLBs de armas (`WGLB_B64`, ~0,8 MB Base64) no módulo.
- Tempos de carga (1,6–3 s) variam com o ambiente; a comparação válida é a funcional.
