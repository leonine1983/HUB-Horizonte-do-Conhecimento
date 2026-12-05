"""Etapa 5 (M4), parte 2: grafo de referências do módulo principal (para escolher os cortes da Onda 1).

Uso:  ACORN_DIR=<node_modules> python tools/analisar_grafo.py <HUB_ECO_E33_leve.html> [dados/grafo-resumo.json]
Aresta A→B = o texto da unidade A (função/const/let/class de nível superior) usa o identificador B, que
é outra unidade de nível superior. SOBRE-APROXIMA: não trata sombreamento de nomes nem acesso dinâmico."""
import collections, json, os, subprocess, sys, tempfile
from html.parser import HTMLParser
from pathlib import Path
AQUI = Path(__file__).resolve().parent
html = Path(sys.argv[1]); saida = Path(sys.argv[2] if len(sys.argv) > 2 else AQUI.parent / "dados/grafo-resumo.json")
class P(HTMLParser):
    def __init__(s): super().__init__(convert_charrefs=False); s.cur = None; s.mods = []; s.buf = []
    def handle_starttag(s, t, a):
        if t == "script": s.cur = dict(a); s.buf = []
    def handle_data(s, d):
        if s.cur is not None: s.buf.append(d)
    def handle_endtag(s, t):
        if t == "script" and s.cur is not None:
            if s.cur.get("type") == "module" and not s.cur.get("src"): s.mods.append("".join(s.buf))
            s.cur = None
p = P(); p.feed(html.read_text(encoding="utf-8"))
if len(p.mods) != 1: sys.exit(f"esperado 1 módulo inline, achei {len(p.mods)}")
with tempfile.TemporaryDirectory() as tmp:
    f = Path(tmp) / "mod.js"; f.write_text(p.mods[0], encoding="utf-8")
    r = subprocess.run(["node", "--max-old-space-size=8000", str(AQUI / "grafo_chamadas.mjs"), str(f)], capture_output=True, text=True, env=os.environ)
    if r.returncode: sys.exit(r.stderr[:400])
g = json.loads(r.stdout); U, E = g["unidades"], g["arestas"]; n = len(U); nome = lambda v: U[v]["n"][0]
# Tarjan iterativo
idx = [None] * n; low = [0] * n; on = [False] * n; st = []; comp = [-1] * n; c = 0; t = 0
for r0 in range(n):
    if idx[r0] is not None: continue
    pilha = [(r0, 0)]; idx[r0] = low[r0] = t; t += 1; st.append(r0); on[r0] = True
    while pilha:
        v, i = pilha[-1]
        if i < len(E[v]):
            pilha[-1] = (v, i + 1); w = E[v][i]
            if idx[w] is None: idx[w] = low[w] = t; t += 1; st.append(w); on[w] = True; pilha.append((w, 0))
            elif on[w]: low[v] = min(low[v], idx[w])
        else:
            pilha.pop()
            if pilha: low[pilha[-1][0]] = min(low[pilha[-1][0]], low[v])
            if low[v] == idx[v]:
                while True:
                    w = st.pop(); on[w] = False; comp[w] = c
                    if w == v: break
                c += 1
cs = [set() for _ in range(c)]
for v in range(n):
    for w in E[v]:
        if comp[v] != comp[w]: cs[comp[v]].add(comp[w])
nivel = [None] * c; ordem = []; vis = [0] * c
for r0 in range(c):
    if vis[r0]: continue
    pil = [(r0, iter(cs[r0]))]; vis[r0] = 1
    while pil:
        v, it = pil[-1]
        for w in it:
            if not vis[w]: vis[w] = 1; pil.append((w, iter(cs[w]))); break
        else: pil.pop(); ordem.append(v)
for v in ordem: nivel[v] = 0 if not cs[v] else 1 + max(nivel[w] for w in cs[v])
dist = collections.Counter(nivel[comp[v]] for v in range(n))
fin = [0] * n
for v in range(n):
    for w in E[v]: fin[w] += 1
NUC = ("THREE", "estadoJogador", "mostrarToast", "grupoAvatar", "cena", "salvarEstado")
nuc = [v for v in range(n) if nome(v) in NUC]; fe = set(nuc); pil = list(nuc)
while pil:
    v = pil.pop()
    for w in E[v]:
        if w not in fe: fe.add(w); pil.append(w)
tam_comp = collections.Counter(comp)
res = {"origem": html.name, "unidades": n, "arestas": sum(map(len, E)), "componentes_fortemente_conexos": c,
       "maiores_ciclos": [[nome(v) for v in range(n) if comp[v] == cid] for cid, _ in tam_comp.most_common(3)],
       "tamanho_maiores_ciclos": [s for _, s in tam_comp.most_common(3)],
       "niveis": {str(i): dist[i] for i in sorted(dist)}, "folhas": sum(1 for v in range(n) if not E[v]),
       "mais_referenciados": [[nome(v), fin[v]] for v in sorted(range(n), key=lambda v: -fin[v])[:25]],
       "mais_dependentes": [[nome(v), len(E[v])] for v in sorted(range(n), key=lambda v: -len(E[v]))[:25]],
       "nucleo": [nome(v) for v in nuc], "fecho_do_nucleo": len(fe),
       "referenciam_o_nucleo_direto": len({v for v in range(n) if any(w in nuc for w in E[v])})}
saida.parent.mkdir(parents=True, exist_ok=True); json.dump(res, open(saida, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(f"{n} unidades, {res['arestas']} arestas, {c} componentes, níveis até {max(dist)}, núcleo fecha em {len(fe)} -> {saida}")
