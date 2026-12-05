"""Etapa 5 (M4): mapa de símbolos por AST (Acorn) do HUB_ECO_E33_leve.html.

Uso:  python tools/gerar_mapa_simbolos.py <HUB_ECO_E33_leve.html> [dados/mapa-simbolos.json]
Requer: node e o pacote npm `acorn` + `acorn-walk` (defina ACORN_DIR=<pasta node_modules> se não
estiver em ./node_modules). Não altera o HTML. Blocos de <script> são lidos com html.parser (nunca regex).
Saída: JSON compacto com, por bloco, símbolos de nível superior (função/const/let/var/class, linha,
tamanho em caracteres) e atribuições a window.* em qualquer nível. Também imprime os achados."""
import collections, hashlib, json, os, subprocess, sys, tempfile
from html.parser import HTMLParser
from pathlib import Path

AQUI = Path(__file__).resolve().parent
html = Path(sys.argv[1]); saida = Path(sys.argv[2] if len(sys.argv) > 2 else AQUI.parent / "dados/mapa-simbolos.json")
src = html.read_bytes(); texto = src.decode("utf-8")

class P(HTMLParser):
    def __init__(s): super().__init__(convert_charrefs=False); s.cur = None; s.blocos = []; s.buf = []
    def handle_starttag(s, tag, attrs):
        if tag == "script": s.cur = dict(attrs); s.buf = []
    def handle_data(s, d):
        if s.cur is not None: s.buf.append(d)
    def handle_endtag(s, tag):
        if tag == "script" and s.cur is not None: s.blocos.append((s.cur, "".join(s.buf))); s.cur = None
p = P(); p.feed(texto)

blocos = []
with tempfile.TemporaryDirectory() as tmp:
    for i, (a, t) in enumerate(p.blocos):
        if a.get("src") or not t.strip() or a.get("type", "classic") not in ("classic", "module", "text/javascript"): continue
        mod = a.get("type") == "module"; f = Path(tmp) / f"bloco{i:03d}.js"; f.write_text(t, encoding="utf-8")
        r = subprocess.run(["node", "--max-old-space-size=8000", str(AQUI / "mapa_simbolos.mjs"), str(f), "module" if mod else "classic"],
                           capture_output=True, text=True, env=os.environ)
        if r.returncode: sys.exit(f"bloco {i}: falha do Acorn\n{r.stderr[:400]}")
        d = json.loads(r.stdout)
        blocos.append({"indice": i, "tipo": "module" if mod else "classic", "caracteres": len(t), "sha256": hashlib.sha256(t.encode()).hexdigest()[:16],
                       "instrucoes_topo": d["instrucoes_topo"], "iife_topo": d["iife_topo"], "simbolos": d["simbolos"], "window": d["janela_qualquer_nivel"],
                       "_usados": d["usados"]})

# achados
def_em = collections.defaultdict(set)
for b in blocos:
    for s in b["simbolos"]: def_em[s["nome"]].add(b["indice"])
    for w in b["window"]: def_em["window." + w["nome"]].add(b["indice"])
dup = {k: sorted(v) for k, v in def_em.items() if len(v) > 1}
mod_b = next(b for b in blocos if b["tipo"] == "module")
globais_cls = {}
for b in blocos:
    if b["tipo"] == "classic":
        for w in b["window"]: globais_cls.setdefault(w["nome"], b["indice"])
        for s in b["simbolos"]: globais_cls.setdefault(s["nome"], b["indice"])
dep = collections.Counter(globais_cls[n] for n in set(mod_b["_usados"]) if n in globais_cls)
for b in blocos: b.pop("_usados")
saida.parent.mkdir(parents=True, exist_ok=True)
json.dump({"origem": html.name, "sha256_origem": hashlib.sha256(src).hexdigest(), "analisador": "acorn (ecmaVersion latest)",
           "achados": {"definidos_em_mais_de_um_bloco": dup, "modulo_usa_globais_dos_blocos_classicos": dict(dep)}, "blocos": blocos},
          open(saida, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(f"{len(blocos)} blocos | módulo: {len(mod_b['simbolos'])} símbolos de topo, {len(mod_b['window'])} atribuições a window.* | duplicados: {len(dup)} | gravado em {saida}")
