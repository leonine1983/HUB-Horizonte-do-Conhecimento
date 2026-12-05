"""Etapa 6 (corte 3): estado do jogador (carregar/salvar) no jogo modular, comparado ao original.
Uso: python testes_e2e/estado_jogador.py <url_original> <url_modular>
Verifica: save gravado pelo autosave (15 s) nos dois; no modular: window.estadoJogador === módulo.estadoJogador, trava
HUB_SAVE_GUARD bloqueia salvarEstado, setters (trocarSalvarEstado / definirMortePermanenteAtiva) trocam o binding vivo."""
import sys
from playwright.sync_api import sync_playwright
A, B = sys.argv[1], sys.argv[2]
CH = "zonas_conhecimento_save_v2"
falhas = []
def exige(c, msg):
    print(("OK   " if c else "FALHA ") + msg); (None if c else falhas.append(msg))
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    for rotulo, url in (("original", A), ("modular", B)):
        pg = b.new_page(viewport={"width": 1280, "height": 720})
        pg.goto(url, wait_until="domcontentloaded", timeout=180000); pg.wait_for_timeout(8000)
        pg.wait_for_timeout(9500)  # autosave de 15 s
        bruto = pg.evaluate("(c) => localStorage.getItem(c)", CH)
        exige(bool(bruto) and '"versao":2' in bruto.replace(" ", ""), f"{rotulo}: autosave gravou o save v2 ({len(bruto or '')} bytes)")
        exige(pg.evaluate("() => !!window.estadoJogador && typeof window.estadoJogador.nome === 'string'"), f"{rotulo}: window.estadoJogador existe")
        exige(pg.evaluate("() => !!window.HUB_SAVE_GUARD && window.HUB_SAVE_GUARD.travado() === false"), f"{rotulo}: HUB_SAVE_GUARD presente e destravado")
        if rotulo == "modular":
            r = pg.evaluate("""async (c) => {
                const m = await import('/static/jogo/js/modulos/estado-jogador.js'); const out = {};
                out.mesmoObjeto = (m.estadoJogador === window.estadoJogador);
                localStorage.removeItem(c); m.salvarEstado(); out.salvou = !!localStorage.getItem(c);
                window.HUB_SAVE_GUARD.travar(); out.travado = (m.mortePermanenteAtiva === true && window.HUB_SAVE_GUARD.travado() === true);
                localStorage.removeItem(c); m.salvarEstado(); out.bloqueou = (localStorage.getItem(c) === null);
                window.HUB_SAVE_GUARD.destravar(); out.destravou = (m.mortePermanenteAtiva === false);
                m.definirMortePermanenteAtiva(true); out.setterMorte = (window.HUB_SAVE_GUARD.travado() === true); m.definirMortePermanenteAtiva(false);
                const orig = m.salvarEstado; let n = 0; m.trocarSalvarEstado(function(){ n++; }); m.salvarEstado();
                out.stub = (n === 1 && m.salvarEstado !== orig); m.trocarSalvarEstado(orig); out.restaurou = (m.salvarEstado === orig);
                m.salvarEstado(); out.salvouDeNovo = !!localStorage.getItem(c);
                out.registro = window.HUB_MODULOS.listar().map(x => x.nome + ':' + x.estado); return out; }""", CH)
            for k in ("mesmoObjeto", "salvou", "travado", "bloqueou", "destravou", "setterMorte", "stub", "restaurou", "salvouDeNovo"):
                exige(r[k] is True, f"modular: {k}")
            exige("estado-jogador:ativo" in r["registro"], f"modular: registro {r['registro']}")
        pg.close()
    b.close()
print("RESULTADO:", "VERDE" if not falhas else f"{len(falhas)} FALHA(S)"); sys.exit(1 if falhas else 0)
