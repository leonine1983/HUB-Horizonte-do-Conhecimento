# HUB-017 — Tamanho do jogo modular (meta pedida: 10 MB ou menos)

## Parte 1: áudio (2026-12-29)
- Áudio da versão modular convertido para MP3 a 80 kbps (`tools/audio_leve/`); o original não muda.
- `static/jogo`: de 27,0 MB para 18,8 MB. Áudio: de 11,1 MB para 2,9 MB.
- `dados/lotes-onda1-3.json`: a âncora do som do dragão passou de `.wav` para `.mp3`.
- Verificado: `test_modular` e `test_jogo` (78 testes, 1 ignorado); os seis sons carregam e decodificam no Chromium.
- Não verificado: qualidade percebida do som (precisa ouvir) e aparelho real. Navegadores podem manter o áudio antigo em cache por até 7 dias.

## Próxima parte (não iniciada)
- Compactar o código (medido em cópia: de 13,9 MB para 7,5 MB). Levaria os arquivos a cerca de 12,5 MB, ainda acima de 10 MB.
