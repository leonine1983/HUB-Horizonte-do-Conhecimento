"""Home do portal (P1b) no Chromium. Uso: python portal_home.py <url_home> [captura_desktop.png] [captura_celular.png]
# LEGADO: testa a Home escura anterior (substituída pela Home imersiva). Use tools/testar_home_imersiva.py.
Requer: pip install playwright && playwright install chromium."""
import sys
from playwright.sync_api import sync_playwright

url = sys.argv[1]
cap_desk = sys.argv[2] if len(sys.argv) > 2 else None
cap_mob = sys.argv[3] if len(sys.argv) > 3 else None
res = []
def ok(nome, cond):
    res.append(bool(cond)); print("OK   " if cond else "FALHA", nome)

VIS = "() => [...document.querySelectorAll('.carrossel__slide')].map(s => !s.hidden && getComputedStyle(s).display !== 'none')"
ATIVA = "() => [...document.querySelectorAll('.mini')].findIndex(m => m.getAttribute('aria-current') === 'true')"

with sync_playwright() as p:
    b = p.chromium.launch()
    # 1) comportamento normal (desktop)
    ctx = b.new_context(viewport={"width": 1440, "height": 900}); pg = ctx.new_page()
    erros = []; pg.on("pageerror", lambda e: erros.append(str(e)))
    pg.goto(url); pg.wait_for_load_state("networkidle")
    n = len(pg.evaluate(VIS))
    ok("só o slide 1 visível ao iniciar", pg.evaluate(VIS) == [True] + [False] * (n - 1))
    ok("rotação automática ligada por padrão (aria-live=off, botão 'Pausar')",
       pg.get_attribute(".carrossel__visor", "aria-live") == "off" and pg.inner_text('[data-acao="pausa"]').strip() == "Pausar")
    pg.mouse.move(5, 5); pg.wait_for_timeout(7600)
    ok("avança sozinho após ~7 s", pg.evaluate(VIS)[1] is True)
    pg.click('[data-acao="proximo"]')
    ok("clique do usuário desliga a rotação (botão 'Reproduzir', aria-live=polite)",
       pg.inner_text('[data-acao="pausa"]').strip() == "Reproduzir" and pg.get_attribute(".carrossel__visor", "aria-live") == "polite")
    pg.mouse.move(5, 5); pg.wait_for_timeout(7600)
    cur = pg.evaluate(VIS).index(True)
    ok("depois do clique não avança mais sozinho", cur == 0)
    pg.click('.mini[data-ir="1"]')
    ok("miniatura 2 → slide 2 e aria-current", pg.evaluate(VIS)[1] and pg.evaluate(ATIVA) == 1)
    pg.click('[data-acao="proximo"]'); ok("próxima dá a volta → slide 1", pg.evaluate(VIS)[0])
    pg.click('[data-acao="anterior"]'); ok("anterior dá a volta → slide 2", pg.evaluate(VIS)[1])
    pg.focus('[data-acao="anterior"]'); pg.keyboard.press("ArrowLeft"); ok("seta ← → slide 1", pg.evaluate(VIS)[0])
    pg.keyboard.press("ArrowRight"); ok("seta → → slide 2", pg.evaluate(VIS)[1])
    ok("fundo desfocado acompanha o slide", pg.evaluate("() => [...document.querySelectorAll('.loja__fundo')].findIndex(f => f.classList.contains('ativo'))") == 1)
    pg.click('[data-acao="pausa"]'); ok("botão Reproduzir religa (aria-pressed=false)", pg.get_attribute('[data-acao="pausa"]', "aria-pressed") == "false")
    pg.click('[data-acao="pausa"]'); ok("botão Pausar desliga (aria-pressed=true)", pg.get_attribute('[data-acao="pausa"]', "aria-pressed") == "true")
    ok("sem erros de JS", not erros)
    ok("imagem 1 prioritária e srcset 960w/1920w", pg.evaluate("() => { const i = document.querySelector('.carrossel__slide img'); return i.getAttribute('fetchpriority') === 'high' && /960w/.test(i.srcset) && /1920w/.test(i.srcset); }"))
    ok("imagem do slide em 16:9 (largura ≥ 600 px)", pg.evaluate("() => { const r = document.querySelector('.carrossel__slide:not([hidden]) img').getBoundingClientRect(); return r.width >= 600 && Math.abs(r.width / r.height - 16 / 9) < 0.02; }"))
    # skip-link
    pg2 = ctx.new_page(); pg2.goto(url); pg2.keyboard.press("Tab")
    ok("1º Tab foca 'Pular para o conteúdo'", pg2.evaluate("() => document.activeElement.className === 'pular-conteudo'"))
    ok("skip-link visível ao focar", pg2.locator(".pular-conteudo").bounding_box()["y"] >= 0)
    for _ in range(2): pg2.keyboard.press("Tab")
    ok("foco visível (outline ≥ 2 px)", pg2.evaluate("() => parseFloat(getComputedStyle(document.activeElement).outlineWidth) >= 2"))
    ok("âncora #recursos e #criador existem", pg2.evaluate("() => !!document.getElementById('recursos') && !!document.getElementById('criador')"))
    ok("1 único h1; h2 em ordem", pg2.evaluate("() => document.querySelectorAll('h1').length === 1 && document.querySelectorAll('h2').length >= 3"))
    # Etapa 4c: história, chefes (imagens carregam) e autor no rodapé
    ok("âncoras #historia e #chefes existem", pg2.evaluate("() => !!document.getElementById('historia') && !!document.getElementById('chefes')"))
    pg2.evaluate("() => document.querySelectorAll('img.chefe__img').forEach(i => { i.loading = 'eager'; })"); pg2.wait_for_timeout(1200)
    ok("10 ilustrações de chefes carregam (naturalWidth > 0)", pg2.evaluate("() => { const l = [...document.querySelectorAll('img.chefe__img')]; return l.length === 10 && l.every(i => i.complete && i.naturalWidth > 0); }"))
    ok("história traz a lenda e os 7 fragmentos", pg2.evaluate("() => document.querySelectorAll('.fragmento').length === 7 && /Grande Esquecimento/.test(document.querySelector('.lenda').innerText)"))
    ok("rodapé mostra o autor", pg2.evaluate("() => /Rogério Cerqueira da Silva/.test(document.querySelector('footer.rodape .rodape__autor').innerText)"))
    if cap_desk: pg.screenshot(path=cap_desk, full_page=True)
    # 2) celular 360 px
    m = ctx.new_page(); m.set_viewport_size({"width": 360, "height": 740}); m.goto(url); m.wait_for_load_state("networkidle")
    ok("celular: cartões de chefes em coluna única, sem estourar a largura", m.evaluate("() => [...document.querySelectorAll('.chefe')].every(c => c.getBoundingClientRect().right <= window.innerWidth + 0.5)"))
    ok("sem rolagem horizontal a 360 px", m.evaluate("() => document.documentElement.scrollWidth <= window.innerWidth"))
    ok("celular: carrossel aparece antes da ficha e dos botões", m.evaluate("() => document.getElementById('carrossel').getBoundingClientRect().top < document.querySelector('.ficha').getBoundingClientRect().top"))
    ok("celular: botão Jogar visível no cabeçalho", m.locator(".cabecalho .botao").is_visible())
    ok("alvos de toque ≥ 44 px (setas, miniaturas, Jogar)", m.evaluate("() => ['.carrossel__seta','.mini','.cabecalho .botao--mini'].every(q => { const r = document.querySelector(q).getBoundingClientRect(); return r.height >= 44 - 0.5 && r.width >= 44 - 0.5; })"))
    # deslizar
    m.evaluate("() => { document.querySelector('[data-acao=\"pausa\"]'); }")
    box = m.locator(".carrossel__visor").bounding_box()
    m.dispatch_event(".carrossel__visor", "pointerdown", {"pointerType": "touch", "clientX": box["x"] + 250, "clientY": box["y"] + 50})
    m.dispatch_event(".carrossel__visor", "pointerup", {"pointerType": "touch", "clientX": box["x"] + 100, "clientY": box["y"] + 50})
    ok("deslizar para a esquerda → próximo slide", m.evaluate(VIS)[1])
    if cap_mob: m.screenshot(path=cap_mob, full_page=True)
    ctx.close()
    # 3) movimento reduzido
    ctx = b.new_context(reduced_motion="reduce", viewport={"width": 1280, "height": 800}); r = ctx.new_page(); r.goto(url)
    ok("reduced-motion: botão de rotação oculto", r.locator('[data-acao="pausa"]').is_hidden())
    r.wait_for_timeout(7600); ok("reduced-motion: permanece no slide 1", r.evaluate(VIS)[0])
    ctx.close()
    # 4) sem JS
    ctx = b.new_context(java_script_enabled=False, viewport={"width": 1280, "height": 800}); j = ctx.new_page(); j.goto(url)
    ok("sem JS: todos os slides visíveis", all(j.evaluate(VIS)))
    ok("sem JS: controles do carrossel escondidos", j.locator(".carrossel__seta").first.is_hidden())
    ok("sem JS: botão Jogar agora acessível", j.locator(".painel__acoes .botao").first.is_visible())
    ctx.close(); b.close()
falhas = res.count(False)
print(f"\n{len(res) - falhas}/{len(res)} verificações OK"); sys.exit(1 if falhas else 0)
