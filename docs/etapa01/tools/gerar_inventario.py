import re,json,sys
SRC=sys.argv[1]; ITEMS=sys.argv[2]; OUT=sys.argv[3]
s=open(SRC,encoding='utf-8').read(); items=json.load(open(ITEMS))
f=lambda n:f"{n:,}".replace(',','.')
def body(i): return s[items[i]['start']:items[i]['end']]
def resumo(i):
    b=body(i)
    if i==15: return 'Vendor embutido: jsQR, qrcode, Three.js 0.185.0 (core+module) em base64 + loader por Blob URL (`__HUB_URL_THREE`)'
    if i==16: return '**MÓDULO PRINCIPAL** (`type=module`): jogo inteiro; 5.284 funções top-level; 14,8 MB de áudio base64'
    if items[i]['tag']=='style': return 'CSS '+(items[i]['attrs'].get('id') or 'sem id')
    t=re.sub(r'\s+',' ',b.strip())[:80].replace('|','/')
    ids=re.findall(r"window\.([A-Z_][A-Z0-9_]{3,})\s*=",b)
    return t+(' · expõe '+', '.join(sorted(set(ids))[:3]) if ids else '')
L=['# INVENTARIO-ARQUIVOS.md','',
'Gerado por `tools/gerar_inventario.py` sobre `HUB_ECO_E33_leve.html` (sha256 `5caf5322e5514960dbdbc05daab05c3d3749a22446f664b95b84a0038078bf53`, 31.392.630 B, 160.149 linhas). Offsets exatos em `dados/blocos-script-style-E33.json`.','',
'## 1. Totais','','| Item | Quantidade | Bytes |','|---|---|---|',
f"| `<script>` | {sum(1 for i in items if i['tag']=='script')} (1 `type=module`, resto clássicos) | {f(sum(i['bytes'] for i in items if i['tag']=='script'))} |",
f"| `<style>` | {sum(1 for i in items if i['tag']=='style')} | {f(sum(i['bytes'] for i in items if i['tag']=='style'))} |",
'| Comentários HTML | 242 | 85.989 |','| `<link>`, `<script src>`, `<img src>` | 0 | 0 |','',
'Não há `importmap` nem `import` estático. O Three.js entra por `await import()` de uma Blob URL.','',
'## 2. Blocos com 20 KB ou mais (ordem decrescente)','','| # | Tipo | Linha | Bytes | Conteúdo |','|---|---|---|---|---|']
for i in sorted([k for k,it in enumerate(items) if it['bytes']>=20000],key=lambda k:-items[k]['bytes']):
    it=items[i]; L.append(f"| {i} | {it['tag']} | {f(it['line'])} | {f(it['bytes'])} | {resumo(i)} |")
L+=['','## 3. Recursos embutidos em Base64 (candidatos a arquivo estático)','',
'| Constante / chave | Tipo | Base64 (chars) | Local | Destino proposto |','|---|---|---|---|---|',
'| `AUDIO_DATAURL_UIVO_LOBO` | audio/mpeg | 305.388 | módulo | `static/hub/audio/fauna/uivo-lobo.mp3` |',
'| `AUDIO_DATAURL_ROSNADO_LOBO` | audio/mpeg | 1.025.392 | módulo | `static/hub/audio/fauna/rosnado-lobo.mp3` |',
'| `MUSICA_ABERTURA_DATA_URL` | audio/mpeg | 4.413.648 | módulo | `static/hub/audio/musica/abertura.mp3` |',
'| `AUDIO_FAIRYTAIL_QUEST` | audio/mpeg | 6.035.456 | módulo | `static/hub/audio/musica/fairytail-quest.mp3` |',
'| `SOM_APROXIMACAO_DRAGAO_DATAURL` | audio/wav | 2.809.768 | módulo | `static/hub/audio/arena/aproximacao-dragao.wav` |',
'| `SOM_COLETA_MOEDA_DATAURL` | audio/mpeg | 216.224 | módulo | `static/hub/audio/ui/coleta-moeda.mp3` |',
'| `vendor/jsqr/1.4.0/jsQR.js` | text/javascript | 342.544 | script 15 | `static/hub/vendor/jsqr/1.4.0/jsQR.js` |',
'| `vendor/qrcode/1.5.3/qrcode.min.js` | text/javascript | 33.348 | script 15 | `static/hub/vendor/qrcode/1.5.3/qrcode.min.js` |',
'| Three.js 0.185.0 `three.core.js` | text/javascript | ≈ 1.924.080 | script 15 | `static/hub/vendor/three/0.185.0/three.core.js` |',
'| Three.js 0.185.0 `three.module.js` | text/javascript | ≈ 866.872 | script 15 | `static/hub/vendor/three/0.185.0/three.module.js` |','',
'Áudio em Base64: 14.805.876 caracteres = **56,5 %** do módulo principal. Tamanhos decodificados serão medidos na Etapa 3 (estimativa: ×0,75).','',
'## 4. Dependências externas de rede (hoje apenas contingência ou sob demanda)','',
'- jsDelivr/unpkg: `three@0.185.0/build/three.module.js` (contingência; já embutido).',
'- jsDelivr/unpkg: `three@0.185.0/examples/jsm/utils/BufferGeometryUtils.js` — **sem cópia embutida**; depende de rede. Deve ser vendorizada.',
'- jsDelivr: `onnxruntime-web@1.19.2/dist/ort.min.js` — carregado sob demanda pelo Piper (voz). Vendorizar ou manter opcional.',
'- `fetch(configUrl,{method:"HEAD"})` e modelos de voz Piper — origem a confirmar na Etapa 3.',
'- `fetch(window.CONFIG_GENAI.endpoint)` — endpoint configurável de IA generativa; no Django virá de configuração segura (nunca chave no front).','',
'## 5. Todos os blocos, na ordem do documento','','| # | Tipo | Linha | Bytes | id | Resumo |','|---|---|---|---|---|---|']
for i,it in enumerate(items):
    L.append(f"| {i} | {it['tag']} | {f(it['line'])} | {f(it['bytes'])} | {it['attrs'].get('id','')} | {resumo(i)} |")
L+=['','## 6. Fontes, imagens e modelos','','- Nenhum `<img src>`, `<link>` ou arquivo de modelo/textura referenciado: geometria e texturas são geradas por código. Há 9 ocorrências textuais de `@font-face` a verificar na Etapa 3 (podem estar em comentários).','- Sem service worker nem manifest.']
open(OUT,'w',encoding='utf-8').write('\n'.join(L)+'\n')
