"""Mapa de importação do jogo (HUB-010).

O jogo importa o BufferGeometryUtils do CDN, e esse módulo faz `import ... from 'three'`. Sem um mapa
de importação o navegador não resolve o nome e a mesclagem de geometria das casas nunca rodava.
O mapa (1) resolve "three" para a instância já carregada e (2) troca o endereço do CDN pela cópia local
da mesma versão. Vai no HTML entregue; o arquivo original em disco não muda.
"""
import json

from django.templatetags.static import static

_UTILS = "three@0.185.0/examples/jsm/utils/BufferGeometryUtils.js"


def conteudo_importmap():
    """Texto exato do <script type="importmap"> (a CSP do modular usa o hash dele)."""
    local = static("jogo/vendor/three/0.185.0/examples/jsm/utils/BufferGeometryUtils.js")
    return json.dumps({"imports": {
        "three": static("conta/three-ponte.js"),
        f"https://cdn.jsdelivr.net/npm/{_UTILS}": local,
        f"https://unpkg.com/{_UTILS}": local,
    }}, separators=(",", ":")).replace("<", "\\u003c")
