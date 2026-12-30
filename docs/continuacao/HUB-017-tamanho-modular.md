# HUB-017 — Tamanho do jogo modular (meta pedida: 10 MB ou menos)

## Parte 1: áudio (2026-12-29)
- Áudio da versão modular convertido para MP3 a 80 kbps (`tools/audio_leve/`); o original não muda.
- `static/jogo`: de 27,0 MB para 18,8 MB. Áudio: de 11,1 MB para 2,9 MB.
- `dados/lotes-onda1-3.json`: a âncora do som do dragão passou de `.wav` para `.mp3`.
- Verificado: `test_modular` e `test_jogo` (78 testes, 1 ignorado); os seis sons carregam e decodificam no Chromium.
- Não verificado: qualidade percebida do som (precisa ouvir) e aparelho real. Navegadores podem manter o áudio antigo em cache por até 7 dias.

## Parte 2: código compactado (2026-12-29)
- `tools/compactar_jogo.py` (esbuild 0.28.2) gera `static_leve/jogo/`, servida no lugar de `static/jogo` nos mesmos endereços.
- **Depois de rodar `tools/gerar_jogo_modular.py` ou editar JS/CSS de `static/jogo`, rode `tools/compactar_jogo.py`** (o teste `test_jogo_leve` falha se esquecer).
- Depurar com o código legível: `HUB_JOGO_LEVE=0`.
- Arquivos carregados pelo jogo: de 18,8 MB para 12,8 MB. Meta de 10 MB **não atingida**. O repositório cresce cerca de 9,9 MB.
- Verificado: `test_jogo_leve`, `test_jogo`, `test_modular`; `lobos.py`, `cobra_gelo.py`, `inimigos.py` com o código compactado; demais testes de navegador no CI.
- Não verificado: aparelho real e ganho de tempo de carregamento.
