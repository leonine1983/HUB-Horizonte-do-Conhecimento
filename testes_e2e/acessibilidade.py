"""HUB-011: axe-core (WCAG A/AA) e percurso só por teclado nas telas de conta, perfil e portal público.

Uso: HUB_SESSIONID=<cookie> AXE_JS=<caminho do axe.min.js> python testes_e2e/acessibilidade.py http://127.0.0.1:8000
Ferramenta automática não comprova conformidade: falta o teste manual com leitor de tela.
"""
import os
import sys

from playwright.sync_api import sync_playwright

base = sys.argv[1].rstrip("/")
sessao, axe = os.environ["HUB_SESSIONID"], os.environ["AXE_JS"]
falhas = []
ANONIMO = ("/", "/sobre/", "/privacidade/", "/regras/", "/instalar/", "/quest/",
           "/accounts/login/", "/accounts/signup/", "/accounts/password/reset/")
LOGADO = ("/perfil/", "/accounts/aceite/", "/accounts/logout/")

AXE = """async () => (await axe.run(document, {runOnly: {type: 'tag', values: ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}}))
  .violations.map(v => `${v.id} [${v.impact}] x${v.nodes.length}: ` + v.nodes.slice(0, 4).map(n => n.target.join(' ') + ' — ' +
  (n.any[0] ? n.any[0].message : n.failureSummary)).join(' | '))"""
# Elementos que deveriam ser alcançáveis por Tab (num grupo de rádio, o Tab entra uma vez só).
MARCAR = """() => { const nomes = new Set(); let i = 0;
  for (const e of document.querySelectorAll('a[href],button,input:not([type=hidden]),select,textarea,summary,[tabindex]')) {
    if (e.disabled || e.tabIndex < 0 || !e.checkVisibility({visibilityProperty: true})) continue;
    if (e.type === 'radio') { if (nomes.has(e.name)) continue; nomes.add(e.name); }
    e.dataset.tab = i++; }
  return i; }"""
FOCO = """() => { const e = document.activeElement; if (!e || e === document.body) return null;
  const r = e.getBoundingClientRect();
  const marcado = x => { if (!x) return false; const s = getComputedStyle(x);
    return (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== 'none'; };
  return {tab: e.dataset.tab ?? null, nome: e.tagName + ' ' + (e.id || e.name || e.textContent.trim().slice(0, 30)),
    visivel: marcado(e) || [...(e.labels || [])].some(marcado),
    naTela: r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth}; }"""


def conferir(pg, nome):
    pg.add_script_tag(path=axe)
    problemas = [f"axe: {v}" for v in pg.evaluate(AXE)]
    total = pg.evaluate(MARCAR)
    pg.evaluate("() => { document.activeElement.blur(); scrollTo(0, 0); }")
    vistos = set()
    for _ in range(total + 5):
        pg.keyboard.press("Tab")
        f = pg.evaluate(FOCO)
        if not f:
            continue
        if not f["visivel"]:
            problemas.append(f"teclado: foco sem destaque em {f['nome']}")
        if not f["naTela"]:
            problemas.append(f"teclado: foco fora da tela em {f['nome']}")
        if f["tab"] is not None:
            vistos.add(int(f["tab"]))
    faltam = pg.evaluate("v => [...document.querySelectorAll('[data-tab]')].filter(e => !v.includes(+e.dataset.tab))"
                         ".map(e => e.tagName + ' ' + (e.id || e.name || e.textContent.trim().slice(0, 30)))", list(vistos))
    problemas += [f"teclado: Tab não alcança {x}" for x in faltam]
    # WCAG 1.4.10 (refluxo): a 320 px de largura não pode haver rolagem horizontal.
    antes = pg.viewport_size
    pg.set_viewport_size({"width": 320, "height": antes["height"]})
    largura = pg.evaluate("document.documentElement.scrollWidth")
    if largura > 320:
        problemas.append(f"refluxo: {largura} px de conteúdo numa tela de 320 px")
    pg.set_viewport_size(antes)
    problemas = list(dict.fromkeys(problemas))
    print(("FALHA" if problemas else "OK   "), nome, f"({total} controles)")
    for x in problemas:
        print("      ", x[:600])
    falhas.extend(f"{nome}: {x}" for x in problemas)


with sync_playwright() as p:
    nav = p.chromium.launch()
    # Autoteste: numa página defeituosa o detector precisa acusar os três tipos de problema.
    pg = nav.new_page()
    pg.set_content('<html lang="pt-br"><title>x</title><main><h1>x</h1><img src="data:,"><div style="width:600px">x</div>'
                   '<button style="outline:none;box-shadow:none">sem foco</button></main>')
    conferir(pg, "autoteste (as falhas abaixo são esperadas)")
    for tipo in ("axe: image-alt", "teclado: foco sem destaque", "refluxo:"):
        if not any(tipo in f for f in falhas):
            sys.exit(f"Autoteste: o detector não acusou '{tipo}'.")
    falhas.clear()
    pg.close()
    for aparelho, largura, altura in (("desktop", 1280, 800), ("celular", 360, 740)):
        for logado, telas in ((False, ANONIMO), (True, LOGADO)):
            for caminho in telas:
                # Contexto novo por tela; movimento reduzido evita medir contraste no meio de uma animação.
                ctx = nav.new_context(viewport={"width": largura, "height": altura}, reduced_motion="reduce")
                if logado:
                    ctx.add_cookies([{"name": "sessionid", "value": sessao, "url": base}])
                pg = ctx.new_page()
                r = pg.goto(base + caminho, wait_until="load")
                if r.status != 200 or not pg.url.split(base)[1].startswith(caminho):
                    print("FALHA", aparelho, caminho, "não abriu", r.status, pg.url)
                    falhas.append(f"{aparelho} {caminho}: não abriu")
                else:
                    conferir(pg, f"{aparelho} {caminho}")
                    if caminho == "/accounts/signup/":
                        pg.click("form.formulario button[type=submit]")
                        pg.wait_for_selector(".com-erro")
                        conferir(pg, f"{aparelho} {caminho} com erros")
                ctx.close()
    nav.close()
print("TOTAL DE FALHAS:", len(falhas))
sys.exit(1 if falhas else 0)
