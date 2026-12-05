# Resultado da Etapa 2 (M2)

| Verificação | Resultado |
|---|---|
| `manage.py check` | 0 problemas |
| `manage.py test` | 5/5 OK (sha256 do arquivo, 200, resposta idêntica byte a byte = 31.392.630 B, só GET, portal aponta para /jogo/) |
| sha256 do original | 5caf5322…8bf53 (igual ao registrado) |
| Chromium via Django (`/jogo/`) | 200 · DOMContentLoaded 1,6 s · 82 scripts · 1 módulo · THREE r185 · 7 canvas · título v374.121 |
| Chromium linha de base (`http.server`) | 200 · 3,8 s · 82 scripts · THREE r185 · 7 canvas · **mesmas 5 mensagens de erro** |

Mensagens idênticas nas duas execuções (não são regressões):
1. 2× `ERR_NAME_NOT_RESOLVED`: CDN jsDelivr/unpkg de `BufferGeometryUtils` (sandbox sem internet; já era pendência de vendorização).
2. 3× HEAD 404 em `audio/voices/pt-br/voz-0{1,2,3}/model.onnx.json`: sondas por vozes TTS locais opcionais. Pelo Django o caminho relativo resolve para `/jogo/audio/voices/...`.

Observação: tempos de carga variam com o ambiente (1,6 s vs 3,8 s); a comparação válida é a funcional.
