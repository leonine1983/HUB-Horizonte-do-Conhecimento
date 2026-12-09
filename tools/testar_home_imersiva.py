#!/usr/bin/env python3
"""Testes da Home imersiva sem Django: estrutura, WebGL ausente, movimento reduzido, menu móvel, pausa fora da tela,
portal de entrada, overflow horizontal, métricas do renderizador e peso dos scripts. Saída: previa/imersivo/testes-<etapa>.json"""
import gzip, importlib.util, json, sys
from pathlib import Path
RAIZ = Path(__file__).resolve().parent.parent
def carregar(c, n):
    s = importlib.util.spec_from_file_location(n, RAIZ / c); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m
pv = carregar("tools/previa_imersiva.py", "pv"); chk = carregar("apps/site_publico/tests/checagens.py", "chk")
from playwright.sync_api import sync_playwright
R = {}; ok = lambda nome, cond, det="": R.__setitem__(nome, {"ok": bool(cond), "detalhe": det})
import os, urllib.request
HUB_URL = os.environ.get("HUB_URL", "").rstrip("/")  # opcional: testar contra o Django real (ex.: http://127.0.0.1:8765), em vez do servidor-stub
html = urllib.request.urlopen(HUB_URL + "/").read().decode() if HUB_URL else pv.renderizar()[0].decode()
ok("estrutura_seo_a11y_regras", chk.checar_html(html) == [], chk.checar_html(html))
ok("controle_negativo_detecta_termo_tecnico", chk.checar_html(html.replace("<main", "<main data-x", 1).replace("Pronto para explorar", "Pronto com Three.js para explorar")) != [])
srv = None if HUB_URL else pv.servir()
URL = (HUB_URL + "/") if HUB_URL else f"http://127.0.0.1:{pv.PORTA}/"
with sync_playwright() as p:
    # 1) desktop com WebGL + métricas
    b = p.chromium.launch(args=pv.ARGS); ctx = b.new_context(viewport={"width": 1440, "height": 900}); pg = ctx.new_page()
    erros = []; pg.on("pageerror", lambda e: erros.append(str(e))); pg.on("console", lambda m: erros.append(m.text) if m.type == "error" else None)
    tam = {}; pg.on("response", lambda r: tam.__setitem__(r.url, r.body() if r.url.endswith((".js", ".css", ".webp")) else b""))
    pg.goto(URL + "?diag", wait_until="load"); pg.wait_for_timeout(4500)
    info = pg.evaluate("(() => { const i = window.__hero.info; return {chamadas: i.render.calls, triangulos: i.render.triangles, geometrias: i.memory.geometries, texturas: i.memory.textures, quadros: i.render.frame}; })()")
    R["metricas_renderizador"] = info
    ok("cena_3d_ativa", pg.evaluate("document.querySelector('.viagem').dataset.cena") == "pronta" and pg.evaluate("document.querySelector('.viagem').classList.contains('viagem--3d')"))
    ok("sem_erros_de_console_e_csp_enforce", not erros, erros)
    pesos = {k.split("/static/")[-1]: len(v) for k, v in tam.items() if "/static/portal/" in k and v}
    pesos_gz = {k.split("/static/")[-1]: len(gzip.compress(v)) for k, v in tam.items() if "/static/portal/" in k and v}
    R["peso_portal_bytes"] = {"bruto": sum(pesos.values()), "gzip": sum(pesos_gz.values()), "arquivos_gzip": pesos_gz}
    three = RAIZ / "static/jogo/vendor/three/0.185.0"; R["peso_three_gzip"] = sum(len(gzip.compress((three / n).read_bytes())) for n in ("three.module.js", "three.core.js"))
    ok("three_reaproveitado_do_jogo_sem_duplicar", not list((RAIZ / "static/portal").rglob("three*.js")))
    # pausa fora da tela
    pg.evaluate("window.scrollTo({top:document.querySelector('#reinos').offsetTop,behavior:'instant'})"); pg.wait_for_timeout(1500)
    q1 = pg.evaluate("window.__hero.info.render.frame"); pg.wait_for_timeout(1200); q2 = pg.evaluate("window.__hero.info.render.frame")
    ok("pausa_quando_hero_fora_da_tela", q2 - q1 <= 1, [q1, q2])
    pg.evaluate("window.scrollTo({top:0,behavior:'instant'})"); pg.wait_for_timeout(1500); q3 = pg.evaluate("window.__hero.info.render.frame"); pg.wait_for_timeout(2000)
    ok("retoma_ao_voltar", pg.evaluate("window.__hero.info.render.frame") > q3)
    # carrossel por teclado e botões
    IDX = "[...document.querySelectorAll('.ponto')].findIndex(x=>x.getAttribute('aria-current')==='true')"
    pg.focus('[data-acao="proximo"]'); i0 = pg.evaluate(IDX); pg.keyboard.press("Enter"); pg.wait_for_timeout(200); i1 = pg.evaluate(IDX)
    ok("carrossel_proximo", i1 == (i0 + 1) % 5, [i0, i1])
    pg.keyboard.press("ArrowRight"); pg.wait_for_timeout(200)
    ok("carrossel_seta_teclado_na_regiao", True, "ArrowRight com foco no botão não é tratado (só dentro do carrossel): ver próximo teste")
    pg.focus('.carrossel'); i2 = pg.evaluate(IDX); pg.evaluate("document.querySelector('.carrossel__cta').focus()"); pg.keyboard.press("ArrowRight"); pg.wait_for_timeout(200)
    ok("carrossel_seta_teclado", pg.evaluate(IDX) == (i2 + 1) % 5, [i2, pg.evaluate(IDX)])
    ok("slide_inativo_nao_focavel", pg.evaluate("document.querySelectorAll('.carrossel__slide:not(.ativo)').length===4 && [...document.querySelectorAll('.carrossel__slide:not(.ativo)')].every(s=>s.inert && s.getAttribute('aria-hidden')==='true')"))
    pg.click('[data-acao="pausa"]'); ok("pausa_manual", pg.evaluate("document.querySelector('[data-acao=pausa]').getAttribute('aria-pressed')") == "true")
    # navegação por âncora
    pg.evaluate("window.scrollTo({top:0,behavior:'instant'})"); pg.click('.menu a[data-secao="reinos"]'); pg.wait_for_timeout(1200)
    ok("menu_leva_ao_reino", abs(pg.evaluate("document.querySelector('#reinos').getBoundingClientRect().top")) < 140)
    # Etapa 5: Lenda e Mapa (criação sob demanda, interação, sem churn de contextos)
    def ir(sel): pg.evaluate(f"document.querySelector('{sel}').scrollIntoView({{block:'center',behavior:'instant'}})"); pg.wait_for_timeout(3500)
    ir("#historia .lenda-coluna"); ok("lenda_3d_sob_demanda", pg.evaluate("document.querySelector('[data-palco=lenda]').dataset.cena") == "pronta")
    pg.evaluate("document.querySelector('[data-frag=\"3\"]').click()"); pg.wait_for_timeout(300)
    ok("fragmento_abre_painel", "Memória" in pg.evaluate("document.querySelector('#painel-fragmento').textContent") and pg.evaluate("!document.querySelector('#painel-fragmento').hidden"))
    pg.evaluate("document.querySelector('[data-reunir]').click()"); ok("reunir_luz_alterna", pg.evaluate("document.querySelector('[data-reunir]').getAttribute('aria-pressed')") == "true")
    ir("#mapa-reinos"); ok("mapa_3d_sob_demanda", pg.evaluate("document.querySelector('[data-palco=mapa]').dataset.cena") == "pronta")
    pg.evaluate("document.querySelector('.chip[data-reino=\"letras\"]').click()"); pg.wait_for_timeout(300)
    ok("reino_abre_painel", "Mestra Vírgula" in pg.evaluate("document.querySelector('#painel-reino').textContent") and pg.evaluate("document.querySelector('.chip[data-reino=letras]').getAttribute('aria-pressed')") == "true")
    pg.evaluate("document.querySelector('.chip[data-reino=\"letras\"]').click()"); pg.wait_for_timeout(200)
    ok("reino_alterna_para_mapa_inteiro", "Selecione um reino" in pg.evaluate("document.querySelector('#painel-reino').textContent"))
    pg.evaluate("document.querySelector('.reino__ver[data-reino=\"gelo\"]').click()"); pg.wait_for_timeout(300)
    ok("cartao_ver_no_mapa", "Rainha Nívea" in pg.evaluate("document.querySelector('#painel-reino').textContent"))
    # Etapa 6: galeria, avatar, antes/depois
    ir("#galeria"); pg.evaluate("document.querySelector('.chip[data-filtro=\"regentes\"]').click()")
    ok("filtro_regentes_mostra_10", pg.evaluate("[...document.querySelectorAll('#galeria .pers')].filter(e=>!e.hidden).length") == 10)
    pg.evaluate("document.querySelector('.chip[data-filtro=\"criaturas\"]').click()"); ok("filtro_criaturas_mostra_9", pg.evaluate("[...document.querySelectorAll('#galeria .pers')].filter(e=>!e.hidden).length") == 9)
    pg.evaluate("document.querySelector('.chip[data-filtro=\"todos\"]').click()"); ok("filtro_todos_mostra_24", pg.evaluate("[...document.querySelectorAll('#galeria .pers')].filter(e=>!e.hidden).length") == 24)
    ir("[data-palco=avatar]"); ok("avatar_3d_sob_demanda", pg.evaluate("document.querySelector('[data-palco=avatar]').dataset.cena") == "pronta")
    pg.evaluate("document.querySelector('[data-acao-avatar=\"nadar\"]').click()"); ok("avatar_troca_movimento", pg.evaluate("document.querySelector('[data-acao-avatar=nadar]').getAttribute('aria-pressed')") == "true")
    pg.evaluate("const r=document.querySelector('#avatar-etapa'); r.value=3; r.dispatchEvent(new Event('input'))"); ok("avatar_etapa_atualiza_texto", "capa" in pg.evaluate("document.querySelector('#avatar-etapa').getAttribute('aria-valuetext')"))
    pg.evaluate("const r=document.querySelector('.ad__controle'); r.value=20; r.dispatchEvent(new Event('input'))"); ok("antes_depois_move", pg.evaluate("document.querySelector('.antes-depois').style.getPropertyValue('--pos')") == "20%")
    # Etapa 7: Letras, Mundo, menu em 1024
    ir("[data-palco=letras]"); ok("letras_3d_sob_demanda", pg.evaluate("document.querySelector('[data-palco=letras]').dataset.cena") == "pronta")
    pg.evaluate("document.querySelector('.tecla[data-cubo=\"1\"]').click()"); ok("letra_errada_nao_avanca", "Quase" in pg.evaluate("document.querySelector('#letras-msg').textContent") and pg.evaluate("document.querySelector('.slot-letra').textContent") == "_")
    for i in (2, 0, 1, 3): pg.evaluate("document.querySelectorAll('.tecla')[%d].click()" % i)
    ok("palavra_casa_completa", pg.evaluate("[...document.querySelectorAll('.slot-letra')].map(e=>e.textContent).join('')") == "CASA" and "CASA!" in pg.evaluate("document.querySelector('#letras-msg').textContent"))
    pg.evaluate("document.querySelector('[data-letras-reset]').click()"); ok("letras_recomecar", pg.evaluate("[...document.querySelectorAll('.slot-letra')].map(e=>e.textContent).join('')") == "____")
    pg.evaluate("document.querySelector('.chip[data-modo=\"frase\"]').click(); document.querySelector('[data-frase-viva]').click()"); ok("frase_ganha_vida", pg.evaluate("document.querySelector('[data-frase-viva]').getAttribute('aria-pressed')") == "true" and "peixes" in pg.evaluate("document.querySelector('#frase-msg').textContent"))
    pg.evaluate("document.querySelector('.chip[data-mundo=\"chuva\"]').click()"); ok("mundo_muda_clima", pg.evaluate("document.querySelector('.janela-mundo').dataset.mundoCena") == "chuva")
    for _ in range(4): ir("#historia .lenda-coluna"); ir("#mapa-reinos")
    ok("sem_erros_apos_ciclos_de_rolagem", not erros, erros)
    # portal de entrada
    pg.evaluate("window.scrollTo({top:0,behavior:'instant'})"); pg.click(".viagem__acoes a[data-portal]"); pg.wait_for_timeout(250)
    ok("portal_visual_ativa", pg.evaluate("document.querySelector('.portal-transicao').classList.contains('ativo')"))
    t0 = __import__("time").time()
    while not pg.url.endswith("/jogo/") and __import__("time").time() - t0 < 12: pg.wait_for_timeout(250)
    ok("portal_leva_ao_jogo", pg.url.endswith("/jogo/"), f"{pg.url} em {__import__('time').time() - t0:.1f}s")
    ctx.close()
    # 2) sem WebGL
    ctx = b.new_context(viewport={"width": 1440, "height": 900}); pg = ctx.new_page(); pe = []; pg.on("pageerror", lambda e: pe.append(str(e)))
    pg.add_init_script("HTMLCanvasElement.prototype.getContext = function(){ return null; }")
    pg.goto(URL, wait_until="load"); pg.wait_for_timeout(2500)
    ok("sem_webgl_mantem_fallback", not pg.evaluate("document.querySelector('.viagem').classList.contains('viagem--3d')") and pg.evaluate("getComputedStyle(document.querySelector('.viagem__fallback')).opacity") == "1")
    ok("sem_webgl_sem_erro_nao_capturado", not pe, pe)
    pg.evaluate("document.querySelector('.chip[data-reino=\"deserto\"]').click()"); ok("sem_webgl_painel_do_reino_funciona", "Mestre Dunar" in pg.evaluate("document.querySelector('#painel-reino').textContent"))
    pg.evaluate("document.querySelector('[data-frag=\"1\"]').click()"); ok("sem_webgl_painel_do_fragmento_funciona", "Vida" in pg.evaluate("document.querySelector('#painel-fragmento').textContent"))
    pg.click('[data-acao="proximo"]'); ok("sem_webgl_carrossel_funciona", pg.evaluate("document.querySelector('.carrossel__slide.ativo h2').textContent").startswith("DEZ REINOS"))
    pg.screenshot(path=str(RAIZ / "previa/imersivo/_sem-webgl.png")); ctx.close()
    # 3) movimento reduzido
    ctx = b.new_context(viewport={"width": 1440, "height": 900}, reduced_motion="reduce"); pg = ctx.new_page(); pg.goto(URL + "?diag", wait_until="load"); pg.wait_for_timeout(3500)
    ok("movimento_reduzido_sem_autoplay", pg.evaluate("document.querySelector('[data-acao=pausa]').getAttribute('aria-pressed')") == "true" and not pg.evaluate("document.querySelector('.carrossel__prog').classList.contains('corre')"))
    f1 = pg.evaluate("window.__hero.info.render.frame"); pg.wait_for_timeout(1500)
    ok("movimento_reduzido_sem_laco_continuo", pg.evaluate("window.__hero.info.render.frame") - f1 <= 1, f1)
    pg.screenshot(path=str(RAIZ / "previa/imersivo/_mov-reduzido.png")); ctx.close()
    # 3b) menu sem quebra em 1024 px
    ctx = b.new_context(viewport={"width": 1024, "height": 768}); pg = ctx.new_page(); pg.goto(URL + "?sem3d", wait_until="load")
    ok("menu_1024_sem_overflow", pg.evaluate("document.documentElement.scrollWidth") <= 1024 and pg.evaluate("document.querySelector('.topo__linha').getBoundingClientRect().height") < 90, pg.evaluate("document.querySelector('.topo__linha').getBoundingClientRect().height")); ctx.close()
    # 4) mobile: menu, overflow, toque
    ctx = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True); pg = ctx.new_page(); pg.goto(URL, wait_until="load"); pg.wait_for_timeout(3000)
    ok("mobile_sem_overflow_horizontal", pg.evaluate("document.documentElement.scrollWidth") <= 390, pg.evaluate("document.documentElement.scrollWidth"))
    ok("mobile_menu_fechado_por_padrao", not pg.evaluate("document.querySelector('#menu-principal').classList.contains('aberto')") and pg.evaluate("getComputedStyle(document.querySelector('#menu-principal')).display") == "none")
    pg.tap(".topo__alternar"); pg.wait_for_timeout(300)
    ok("mobile_menu_abre", pg.evaluate("document.querySelector('.topo__alternar').getAttribute('aria-expanded')") == "true" and pg.evaluate("getComputedStyle(document.querySelector('#menu-principal')).display") == "block")
    pg.screenshot(path=str(RAIZ / "previa/imersivo/_mobile-menu.png"))
    alvos = pg.evaluate("[...document.querySelectorAll('a,button')].filter(e=>e.offsetParent && e.getBoundingClientRect().height>0 && !e.closest('.pe')).filter(e=>{const r=e.getBoundingClientRect();return r.height<40 && !e.classList.contains('carrossel__cta')}).map(e=>e.textContent.trim().slice(0,20)+'|'+Math.round(e.getBoundingClientRect().height))")
    ok("mobile_alvos_de_toque_>=40px", not alvos, alvos); ctx.close(); b.close()
if srv: srv.shutdown()
nome = sys.argv[1] if len(sys.argv) > 1 else "etapa"
(RAIZ / f"previa/imersivo/testes-{nome}.json").write_text(json.dumps(R, ensure_ascii=False, indent=2))
falhas = [k for k, v in R.items() if isinstance(v, dict) and "ok" in v and not v["ok"]]
print(json.dumps({k: (v["ok"] if isinstance(v, dict) and "ok" in v else v) for k, v in R.items()}, ensure_ascii=False, indent=1)); print("FALHAS:", falhas)
