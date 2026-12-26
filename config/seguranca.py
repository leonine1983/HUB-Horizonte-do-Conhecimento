"""M8: cabeçalhos de segurança do HTML (CSP + Permissions-Policy). Sem dependências externas.

Modo por ambiente (`DJANGO_CSP`): `off` | `report-only` (padrão) | `enforce`. As políticas são MEDIDAS (docs/CSP-M8.md):
- site público: estrita;
- jogo MODULAR (/jogo-modular/): estrita nos scripts (sem 'unsafe-inline' e sem 'unsafe-eval'), com o HASH do único script inline;
- jogo ORIGINAL (/jogo/, arquivo imutável de ~15 MB com centenas de blocos inline): permissiva, só referência.
"""
import base64
import hashlib
from html.parser import HTMLParser

from django.conf import settings

from apps.hub.importmap import conteudo_importmap


def _politica(diretivas):
    return "; ".join(f"{k} {' '.join(v)}".strip() for k, v in diretivas.items())


# O jogo carrega do CDN (versões fixas) BufferGeometryUtils e onnxruntime-web (three/qrcode/jsqr têm cópia local). Medido em
# docs/CSP-M8.md. Remover estes hosts = vendorizar esses arquivos (pendência M8/M9; ideal também com SRI).
CDNS_JOGO = ["https://cdn.jsdelivr.net", "https://unpkg.com"]
WS_MULTIPLAYER = [f"wss://{settings.DOMINIO_MULTIPLAYER}"]  # só o domínio liberado pelo criador; sem curinga
_COMUM = {
    "default-src": ["'self'"], "style-src": ["'self'", "'unsafe-inline'"], "img-src": ["'self'", "data:", "blob:"],
    "media-src": ["'self'", "data:", "blob:"], "font-src": ["'self'", "data:"], "connect-src": ["'self'", "data:", "blob:", *CDNS_JOGO, *WS_MULTIPLAYER],
    "worker-src": ["'self'", "blob:"], "object-src": ["'none'"], "base-uri": ["'self'"], "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
}
CSP_SITE = _politica({"default-src": ["'self'"], "script-src": ["'self'"], "style-src": ["'self'", "'unsafe-inline'"],
                      "img-src": ["'self'", "data:"], "font-src": ["'self'", "data:"], "connect-src": ["'self'"],
                      "object-src": ["'none'"], "base-uri": ["'self'"], "form-action": ["'self'"], "frame-ancestors": ["'none'"]})
CSP_ORIGINAL = _politica({**_COMUM, "script-src": ["'self'", "'unsafe-inline'", "'unsafe-eval'", "'wasm-unsafe-eval'", "blob:", *CDNS_JOGO]})


def csp_modular(hashes):
    return _politica({**_COMUM, "script-src": ["'self'", "'wasm-unsafe-eval'", "blob:", *CDNS_JOGO, *hashes]})


class _ScriptsInline(HTMLParser):
    """Coleta o texto de cada <script> SEM src (para o hash da CSP)."""

    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.atual = None
        self.textos = []

    def handle_starttag(self, tag, attrs):
        if tag == "script":
            self.atual = None if any(k == "src" for k, _ in attrs) else ""

    def handle_data(self, data):
        if self.atual is not None:
            self.atual += data

    def handle_endtag(self, tag):
        if tag == "script" and self.atual is not None:
            self.textos.append(self.atual)
            self.atual = None


def hash_script(texto):
    return f"'sha256-{base64.b64encode(hashlib.sha256(texto.encode()).digest()).decode()}'"


_CACHE_HASHES = {}


def hashes_scripts_inline(html: bytes):
    """`'sha256-…'` de cada script inline não vazio (cache por conteúdo; o HTML modular é fixo por build)."""
    chave = hashlib.sha256(html).digest()
    if chave not in _CACHE_HASHES:
        p = _ScriptsInline()
        p.feed(html.decode("utf-8", "replace"))
        _CACHE_HASHES[chave] = [hash_script(t) for t in p.textos if t.strip()]
    return _CACHE_HASHES[chave]


class SegurancaMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response
        self.modo = getattr(settings, "CSP_MODO", "report-only")

    def __call__(self, request):
        r = self.get_response(request)
        if self.modo == "off" or not r.get("Content-Type", "").startswith("text/html"):
            return r
        if request.path.startswith("/jogo-modular/"):
            # A view entrega o arquivo em streaming (FileResponse): o hash vem do próprio arquivo, sem consumir a resposta.
            caminho = settings.BASE_DIR / "apps" / "hub" / "jogo_modular" / "index.html"
            hashes = hashes_scripts_inline(caminho.read_bytes()) if caminho.is_file() else []
            # O mapa de importação é injetado na entrega (apps/hub/views.py), então não está no arquivo.
            pol = csp_modular([*hashes, hash_script(conteudo_importmap())])
        elif request.path.startswith("/jogo/"):
            pol = CSP_ORIGINAL
        else:
            pol = CSP_SITE
            if request.path.startswith("/accounts/"):  # o POST de login redireciona ao provedor
                pol = pol.replace("form-action 'self'", "form-action 'self' https://accounts.google.com https://www.facebook.com")
        r["Content-Security-Policy" if self.modo == "enforce" else "Content-Security-Policy-Report-Only"] = pol
        r.setdefault("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=()")
        return r
