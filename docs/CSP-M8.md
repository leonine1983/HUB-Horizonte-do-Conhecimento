# CSP-M8 — Content-Security-Policy medida (v33 do HUB)

Ferramentas: `config/seguranca.py` (middleware), `tools/medir_csp.py` (Chromium + `securitypolicyviolation`). Dados: `docs/CSP-MEDICAO-JOGO.json`, `docs/CSP-REAL-MODULAR.json`, `docs/CSP-REAL-ORIGINAL.json`, `docs/PARIDADE-M8-CSP-ENFORCE.json`.

## Medição (boot de `/jogo-modular/`, 12 s, políticas candidatas só-relatório)
| Política (script-src) | Violações |
|---|---|
| `'self' 'unsafe-inline' 'unsafe-eval' blob:` | 0 |
| sem `'unsafe-eval'` | **0** |
| sem `'unsafe-inline'` | 1 (um `<script>` inline de 360 B: `window.__HUB_EMB_SRC={…}`) |
| só `'self'` | 1 (o mesmo) |
(Controle com `default-src 'none'` gerou 362 violações: a medição funciona. Um bug inicial da própria ferramenta, handler com argumento padrão, dava 0 falso e foi corrigido.)

## Política adotada
- **Jogo modular (`/jogo-modular/`)**: `script-src 'self' 'wasm-unsafe-eval' blob: https://cdn.jsdelivr.net https://unpkg.com 'sha256-<hash do script inline>'` — **sem `'unsafe-inline'` e sem `'unsafe-eval'`**. O hash é calculado do `index.html` no servidor (cache por conteúdo), então acompanha cada regeneração.
- **Jogo original (`/jogo/`)**: permissiva (`'unsafe-inline' 'unsafe-eval'`): arquivo imutável de ~15 MB com centenas de blocos inline; é só a referência de paridade.
- **Site público**: `script-src 'self'` (sem inline).
- Comuns: `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `frame-ancestors 'none'`, `style-src 'self' 'unsafe-inline'` (estilos inline abundantes), `img/media/connect` com `data: blob:`.
- Também: `Permissions-Policy` (câmera/microfone/geo/pagamento desligados), `Referrer-Policy: same-origin`, `X-Frame-Options: DENY`, nosniff, HSTS (com `DJANGO_HTTPS=1`).

## Achados importantes
1. **CDN:** o jogo busca do `unpkg.com`/`cdn.jsdelivr.net` o `BufferGeometryUtils` (fetch + blob) e o `onnxruntime-web`; three/qrcode/jsQR têm cópia local. Por isso os dois hosts estão liberados. **Pendência:** vendorizar esses 2 arquivos (remove dependência externa e permite tirar os CDNs da política; ideal com SRI). Sem rede (sandbox) esses carregamentos já falhavam; não foi possível provar o carregamento via CDN sob CSP, só que NÃO há violação de CSP.
2. **`eval`/`new Function`:** 4 ocorrências no código, todas em auto-diagnósticos dentro de `try/catch` (`typeof eval(n)`, `new Function('return typeof …')`): sob CSP a falha vira "função não encontrada" no relatório de diagnóstico (`v375DiagnosticoGeral`), sem efeito no jogo.
3. Cabeçalho REAL do servidor em **enforce**: 0 violações no boot (modular e original).

## Modos (`DJANGO_CSP`)
`report-only` (padrão: só observa), `enforce` (bloqueia), `off`. Recomendado: subir em `report-only`, jogar uma sessão longa em produção, só então `enforce`.

## Não provado
Sessões longas de jogo (todos os mundos, câmera, QR, ONNX com rede real) sob enforce; só boot + 12 e2e.
