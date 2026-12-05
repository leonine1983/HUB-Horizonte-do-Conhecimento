"""Gera as 10 ilustrações dos chefes (SVG 640x400, sem fontes nem recursos externos).
Uso: python tools/gerar_ilustracoes_chefes.py. São ilustrações do portal, NÃO capturas do jogo.
Para trocar por capturas reais: substitua o arquivo e mude o rótulo \"Ilustração\" em home.html."""
import math, pathlib
OUT = pathlib.Path(__file__).resolve().parent.parent / "static/portal/img/chefes"
OUT.mkdir(parents=True, exist_ok=True)

def moldura(id_, c1, c2, corpo, extra_bg=""):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" width="640" height="400">
<defs><radialGradient id="g" cx="50%" cy="42%" r="75%"><stop offset="0" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></radialGradient>
<radialGradient id="luz" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
<rect width="640" height="400" fill="url(#g)"/>{extra_bg}
<ellipse cx="320" cy="200" rx="230" ry="190" fill="url(#luz)"/>
{corpo}
</svg>'''

def olhos(x, y, d=34, r=11, cor="#1b1b2b"):
    return "".join(f'<circle cx="{x+s*d/2}" cy="{y}" r="{r}" fill="#fff"/><circle cx="{x+s*d/2+s*1}" cy="{y+1}" r="{r*0.5:.1f}" fill="{cor}"/>' for s in (-1, 1))

def estrelas(n, seed, cor="#fff", y1=250):
    import random; R = random.Random(seed)
    return "".join(f'<circle cx="{R.randint(10,630)}" cy="{R.randint(8,y1)}" r="{R.choice([1,1.5,2])}" fill="{cor}" opacity="{R.choice([.5,.8,1])}"/>' for _ in range(n))

# 1 Guardião Florido
petalas = "".join(f'<ellipse cx="320" cy="108" rx="26" ry="52" fill="#ff8fb8" stroke="#c2417a" stroke-width="3" transform="rotate({a} 320 175)"/>' for a in range(0, 360, 45))
florido = f'''<ellipse cx="320" cy="372" rx="260" ry="34" fill="#2f7a3d"/>
<path d="M250 300 Q170 270 150 210" stroke="#2c6e35" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M390 300 Q470 270 490 210" stroke="#2c6e35" stroke-width="16" fill="none" stroke-linecap="round"/>
<circle cx="146" cy="204" r="18" fill="#ffd1e3" stroke="#c2417a" stroke-width="3"/><circle cx="494" cy="204" r="18" fill="#ffd1e3" stroke="#c2417a" stroke-width="3"/>
<path d="M270 360 Q320 250 370 360Z" fill="#3a9a4a" stroke="#1f5a2a" stroke-width="3"/>
<ellipse cx="320" cy="300" rx="78" ry="70" fill="#4cb85c" stroke="#1f5a2a" stroke-width="4"/>
{petalas}<circle cx="320" cy="175" r="52" fill="#ffd95e" stroke="#c98a10" stroke-width="4"/>
{olhos(320,170)}<path d="M296 196 Q320 216 344 196" stroke="#7a3b12" stroke-width="5" fill="none" stroke-linecap="round"/>
<g fill="#ffb3d1"><circle cx="70" cy="330" r="12"/><circle cx="560" cy="338" r="12"/><circle cx="110" cy="352" r="9"/><circle cx="520" cy="356" r="9"/></g>'''

# 2 Guardião dos Ventos
giros = "".join(f'<path d="M{x} {y} q40 -30 80 0 t80 0" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>' for x, y in [(30,90),(450,70),(60,300),(470,320),(20,200),(500,190)])
ventos = f'''<g>{giros}</g>
<path d="M320 120 C230 170 210 300 250 380 L390 380 C430 300 410 170 320 120Z" fill="#2b7fa6" stroke="#154b66" stroke-width="5"/>
<path d="M250 380 C270 340 300 330 320 340 C340 330 370 340 390 380Z" fill="#a8e0f5" opacity=".7"/>
<path d="M255 210 C180 190 140 220 110 270" stroke="#2b7fa6" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M385 210 C460 190 500 220 530 270" stroke="#2b7fa6" stroke-width="22" fill="none" stroke-linecap="round"/>
<path d="M95 275 q15 -35 30 -5 q-10 10 -30 5Z M545 275 q-15 -35 -30 -5 q10 10 30 5Z" fill="#dff5ff" stroke="#154b66" stroke-width="3"/>
<circle cx="320" cy="150" r="52" fill="#e9f8ff" stroke="#154b66" stroke-width="5"/>
{olhos(320,148,32,10,"#154b66")}<path d="M300 176 q20 12 40 0" stroke="#154b66" stroke-width="5" fill="none" stroke-linecap="round"/>
<path d="M268 120 q52 -62 104 0" fill="#bfe9fa" stroke="#154b66" stroke-width="4"/>
<circle cx="320" cy="262" r="26" fill="none" stroke="#e9f8ff" stroke-width="5"/><path d="M320 236 q22 22 0 40 q-18 -14 0 -26" stroke="#e9f8ff" stroke-width="5" fill="none"/>'''

# 3 Guardião das Raízes
raizes_base = "".join(f'<path d="M{320+d*10} 330 Q{320+d*90} 360 {320+d*180} {372+abs(d)*6}" stroke="#5a3a1c" stroke-width="{14-abs(d)*2}" fill="none" stroke-linecap="round"/>' for d in (-3,-2,-1,1,2,3))
folhas = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}"/>' for x, y, r, c in [(250,95,52,"#2f8f46"),(320,70,60,"#3aa655"),(395,95,52,"#2f8f46"),(210,150,38,"#276f38"),(430,150,38,"#276f38"),(320,125,48,"#47b862")])
raizes = f'''<ellipse cx="320" cy="376" rx="280" ry="30" fill="#2a4d2c"/>{raizes_base}
<path d="M270 150 Q250 260 255 345 L385 345 Q390 260 370 150Z" fill="#7b5230" stroke="#3e2710" stroke-width="5"/>
<path d="M270 215 Q190 190 150 120" stroke="#6a4426" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M370 215 Q450 190 490 120" stroke="#6a4426" stroke-width="22" fill="none" stroke-linecap="round"/>
<circle cx="146" cy="112" r="30" fill="#3aa655"/><circle cx="494" cy="112" r="30" fill="#3aa655"/>{folhas}
<path d="M290 190 q30 -18 60 0" fill="none" stroke="#3e2710" stroke-width="4"/>
<ellipse cx="297" cy="212" rx="14" ry="12" fill="#ffe9a8"/><ellipse cx="343" cy="212" rx="14" ry="12" fill="#ffe9a8"/><circle cx="298" cy="214" r="6" fill="#2a1a0a"/><circle cx="344" cy="214" r="6" fill="#2a1a0a"/>
<path d="M298 258 q22 18 44 0" stroke="#3e2710" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M285 290 l16 14 M355 290 l-16 14" stroke="#4f7a2e" stroke-width="6" stroke-linecap="round"/>'''

# bolhas para oceano
def bolhas(n, seed):
    import random; R = random.Random(seed)
    return "".join(f'<circle cx="{R.randint(10,630)}" cy="{R.randint(10,390)}" r="{R.randint(3,10)}" fill="none" stroke="#dff8ff" stroke-width="2" opacity=".5"/>' for _ in range(n))

# 4 Guardião do Recife
ramos = "".join(f'<path d="M320 120 L{320+dx} {40+dy}" stroke="{c}" stroke-width="12" stroke-linecap="round"/><circle cx="{320+dx}" cy="{40+dy}" r="11" fill="{c}"/>' for dx, dy, c in [(-90,30,"#ff7a59"),(-45,0,"#ff9db0"),(0,-10,"#ff7a59"),(45,0,"#ff9db0"),(90,30,"#ff7a59")])
recife = f'''{bolhas(18,4)}<ellipse cx="320" cy="378" rx="270" ry="28" fill="#c9a26a"/>
<g stroke="#ff9db0" stroke-width="10" stroke-linecap="round"><path d="M70 372 v-60 M100 372 v-90 M130 372 v-50"/><path d="M510 372 v-70 M540 372 v-100 M570 372 v-55"/></g>
{ramos}
<path d="M320 120 C230 130 200 230 230 290 C260 340 380 340 410 290 C440 230 410 130 320 120Z" fill="#2fb3a6" stroke="#0b5a56" stroke-width="5"/>
<path d="M230 290 Q150 300 130 340 Q190 345 232 316Z M410 290 Q490 300 510 340 Q450 345 408 316Z" fill="#ffb34d" stroke="#8a4d0b" stroke-width="4"/>
<circle cx="320" cy="215" r="80" fill="#8be0d4" opacity=".5"/>
{olhos(320,205,64,18,"#0b3d3a")}<path d="M290 258 q30 22 60 0" stroke="#0b5a56" stroke-width="6" fill="none" stroke-linecap="round"/>'''

# 5 Serpente das Correntes
corpo = "M60 330 C150 330 150 210 250 230 C350 250 330 330 420 300 C510 270 470 170 540 130"
serpente = f'''{bolhas(20,5)}
<g fill="none" stroke="#4fb7e6" stroke-width="3" opacity=".5"><path d="M20 120 q60 -30 120 0 t120 0 t120 0"/><path d="M200 60 q60 -30 120 0 t120 0"/><path d="M0 360 q60 -26 120 0 t120 0 t120 0 t120 0"/></g>
<path d="{corpo}" stroke="#0a2b52" stroke-width="58" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="{corpo}" stroke="#1f7fb5" stroke-width="46" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="{corpo}" stroke="#7fd6f2" stroke-width="14" fill="none" stroke-linecap="round" stroke-dasharray="3 22"/>
<path d="M505 85 L560 40 L585 95Z" fill="#ff9d4d" stroke="#8a4d0b" stroke-width="3"/><path d="M515 140 L505 195 L555 160Z" fill="#ff9d4d" stroke="#8a4d0b" stroke-width="3" opacity=".9"/>
<ellipse cx="548" cy="118" rx="42" ry="34" fill="#1f7fb5" stroke="#0a2b52" stroke-width="5" transform="rotate(-25 548 118)"/>
<circle cx="552" cy="108" r="11" fill="#fff7c2"/><ellipse cx="554" cy="108" rx="3.5" ry="9" fill="#0a2b52"/>
<path d="M565 135 l22 6 m-20 8 l24 2" stroke="#fff" stroke-width="3" stroke-linecap="round"/>'''

# 6 Colosso Coralino
espinhos = "".join(f'<path d="M{x} 150 l-14 -52 l28 0Z" fill="{c}" stroke="#8a2a1a" stroke-width="3"/>' for x, c in [(250,"#ffb3a0"),(290,"#ff7a59"),(330,"#ffb3a0"),(370,"#ff7a59"),(410,"#ffb3a0")])
colosso = f'''{bolhas(14,6)}<ellipse cx="320" cy="376" rx="280" ry="26" fill="#c9a26a"/>
<path d="M230 250 Q150 230 120 150" stroke="#d94a2a" stroke-width="24" fill="none" stroke-linecap="round"/><path d="M410 250 Q490 230 520 150" stroke="#d94a2a" stroke-width="24" fill="none" stroke-linecap="round"/>
<path d="M105 160 Q60 90 110 70 Q135 95 125 130 Q150 100 160 120 Q150 170 115 175Z" fill="#e8593a" stroke="#8a2a1a" stroke-width="5"/>
<path d="M535 160 Q580 90 530 70 Q505 95 515 130 Q490 100 480 120 Q490 170 525 175Z" fill="#e8593a" stroke="#8a2a1a" stroke-width="5"/>
<g stroke="#b33a20" stroke-width="12" stroke-linecap="round" fill="none"><path d="M240 300 Q190 320 170 372 M255 320 Q225 345 215 378 M400 300 Q450 320 470 372 M385 320 Q415 345 425 378"/></g>
{espinhos}<ellipse cx="320" cy="250" rx="115" ry="95" fill="#e8593a" stroke="#8a2a1a" stroke-width="6"/>
<path d="M240 250 q80 -50 160 0" fill="#ff8a6a" opacity=".6"/>
<path d="M285 170 v-26 M355 170 v-26" stroke="#8a2a1a" stroke-width="8" stroke-linecap="round"/><circle cx="285" cy="138" r="16" fill="#fff" stroke="#8a2a1a" stroke-width="4"/><circle cx="355" cy="138" r="16" fill="#fff" stroke="#8a2a1a" stroke-width="4"/><circle cx="287" cy="140" r="7" fill="#1b1b2b"/><circle cx="357" cy="140" r="7" fill="#1b1b2b"/>
<path d="M285 290 q35 22 70 0" stroke="#5a1a0e" stroke-width="7" fill="none" stroke-linecap="round"/>'''

# 7 Guardião Abissal
dentes = "".join(f'<path d="M{x} 262 l8 26 l8 -26Z" fill="#f2f6ff"/>' for x in range(236, 410, 22))
abissal = f'''<rect width="640" height="400" fill="#020611" opacity=".55"/>{estrelas(40,7,"#6fe4ff",380)}
<path d="M320 90 Q320 40 400 55" stroke="#2c4b7a" stroke-width="6" fill="none"/><circle cx="404" cy="58" r="26" fill="#7ff1ff" opacity=".35"/><circle cx="404" cy="58" r="14" fill="#c9fbff"/>
<path d="M130 230 Q100 170 140 140 Q150 200 190 215Z M510 230 Q540 170 500 140 Q490 200 450 215Z" fill="#0d2a55" stroke="#1d5fa8" stroke-width="3"/>
<path d="M320 100 C190 100 120 190 150 280 C180 350 460 350 490 280 C520 190 450 100 320 100Z" fill="#0d1f4a" stroke="#1d5fa8" stroke-width="6"/>
<path d="M190 255 Q320 330 450 255 Q320 300 190 255Z" fill="#050a1f"/>{dentes}
<circle cx="260" cy="190" r="30" fill="#c9fbff"/><circle cx="380" cy="190" r="30" fill="#c9fbff"/><circle cx="262" cy="192" r="16" fill="#0b1636"/><circle cx="382" cy="192" r="16" fill="#0b1636"/>
<g fill="#7ff1ff" opacity=".8"><circle cx="230" cy="130" r="4"/><circle cx="300" cy="120" r="3"/><circle cx="420" cy="140" r="4"/><circle cx="350" cy="320" r="3"/></g>'''

# 8 Guardião do Abismo Cristalino
cristais_bg = "".join(f'<path d="M{x} 400 L{x+18} {y} L{x+36} 400Z" fill="{c}" opacity=".7"/>' for x, y, c in [(20,270,"#5ad0ff"),(70,310,"#9a7bff"),(520,260,"#9a7bff"),(570,300,"#5ad0ff"),(470,330,"#5ad0ff")])
cristalino = f'''<path d="M0 0 H640 V70 Q560 110 500 70 Q420 120 340 70 Q260 120 180 70 Q100 110 0 70Z" fill="#150f2d"/>{cristais_bg}
<path d="M320 60 L390 130 L375 230 L430 320 L340 380 L300 380 L210 320 L265 230 L250 130Z" fill="#6bd6ff" stroke="#1d5f8f" stroke-width="5" stroke-linejoin="round"/>
<path d="M320 60 L390 130 L320 150Z" fill="#c9f3ff"/><path d="M320 150 L375 230 L320 250Z" fill="#8fe0ff"/><path d="M265 230 L320 250 L300 380 L210 320Z" fill="#4aa8e0"/><path d="M320 250 L375 230 L430 320 L340 380Z" fill="#9a8cff"/>
<path d="M250 190 L170 150 L150 215 L225 250Z M390 190 L470 150 L490 215 L415 250Z" fill="#8fe0ff" stroke="#1d5f8f" stroke-width="4" stroke-linejoin="round"/>
<path d="M290 120 L320 106 L350 120 L335 150 L305 150Z" fill="#ffffff" opacity=".45"/>
<path d="M285 118 l22 8 l-24 8Z M355 118 l-22 8 l24 8Z" fill="#150f2d"/><circle cx="300" cy="126" r="4" fill="#ffe27a"/><circle cx="340" cy="126" r="4" fill="#ffe27a"/>
<ellipse cx="320" cy="210" rx="60" ry="20" fill="#fff" opacity=".18"/>'''

# 9 Dragão Ancião
dragao = f'''<rect y="250" width="640" height="150" fill="#2a1233" opacity=".55"/>{estrelas(30,9,"#ffe9b0",160)}<circle cx="520" cy="80" r="42" fill="#ffd27a" opacity=".85"/>
<path d="M220 230 C140 150 90 110 40 120 C80 170 100 200 150 250Z" fill="#7a1f1f" stroke="#3a0a0a" stroke-width="5"/><path d="M420 230 C500 150 550 110 600 120 C560 170 540 200 490 250Z" fill="#7a1f1f" stroke="#3a0a0a" stroke-width="5"/>
<path d="M120 135 L190 210 M80 130 L140 230 M520 135 L450 210 M560 130 L500 230" stroke="#3a0a0a" stroke-width="4"/>
<path d="M240 380 C220 300 250 250 320 250 C390 250 420 300 400 380Z" fill="#b32d2d" stroke="#3a0a0a" stroke-width="5"/>
<path d="M285 380 Q320 300 355 380Z" fill="#f2c36b" stroke="#3a0a0a" stroke-width="3"/>
<path d="M280 260 C270 200 280 150 320 130 C360 150 370 200 360 260Z" fill="#b32d2d" stroke="#3a0a0a" stroke-width="5"/>
<path d="M250 150 L275 105 L290 150Z M390 150 L365 105 L350 150Z" fill="#f2e2b8" stroke="#3a0a0a" stroke-width="4"/>
<path d="M270 160 C270 100 370 100 370 160 C380 205 345 235 320 235 C295 235 260 205 270 160Z" fill="#c93a3a" stroke="#3a0a0a" stroke-width="5"/>
<ellipse cx="297" cy="175" rx="9" ry="12" fill="#ffd75e"/><ellipse cx="343" cy="175" rx="9" ry="12" fill="#ffd75e"/><ellipse cx="297" cy="176" rx="3" ry="9" fill="#2a0a0a"/><ellipse cx="343" cy="176" rx="3" ry="9" fill="#2a0a0a"/>
<circle cx="308" cy="213" r="4" fill="#3a0a0a"/><circle cx="332" cy="213" r="4" fill="#3a0a0a"/>
<path d="M300 232 Q320 262 340 232 Q320 250 300 232Z" fill="#ff9a2e"/><path d="M308 238 Q320 280 332 238Z" fill="#ffd75e"/>'''

# 10 Obscuron
torres = "".join(f'<rect x="{x}" y="{y}" width="{w}" height="{400-y}" fill="#1d1235"/><path d="M{x-6} {y} L{x+w/2} {y-38} L{x+w+6} {y}Z" fill="#2a1a4d"/>' for x, y, w in [(30,190,60),(110,150,46),(490,160,56),(560,200,60)])
obscuron = f'''{estrelas(34,10,"#d9c6ff",200)}<circle cx="110" cy="70" r="30" fill="#e9dcff" opacity=".85"/>
<path d="M0 330 q80 -40 160 0 t160 0 t160 0 t160 0 V400 H0Z" fill="#cfc2ef" opacity=".25"/>{torres}
<path d="M320 100 C230 130 200 260 190 380 L450 380 C440 260 410 130 320 100Z" fill="#241a33" stroke="#0b0614" stroke-width="5"/>
<path d="M290 150 C270 220 260 300 255 380 M350 150 C370 220 380 300 385 380" stroke="#3d2a5a" stroke-width="4" fill="none"/>
<path d="M270 105 l12 -38 l20 24 l18 -34 l18 34 l20 -24 l12 38Z" fill="#c9a227" stroke="#5a430a" stroke-width="4" stroke-linejoin="round"/>
<ellipse cx="320" cy="150" rx="52" ry="48" fill="#0b0614" stroke="#3d2a5a" stroke-width="4"/>
<circle cx="320" cy="150" r="30" fill="#ff2a4d" opacity=".25"/><circle cx="320" cy="150" r="20" fill="#ff3355"/><circle cx="320" cy="150" r="9" fill="#fff0f3"/><ellipse cx="320" cy="150" rx="3" ry="14" fill="#1a0610"/>
<path d="M250 210 C210 230 190 280 180 320 M390 210 C430 230 450 280 460 320" stroke="#241a33" stroke-width="26" fill="none" stroke-linecap="round"/>
<circle cx="178" cy="326" r="14" fill="#0b0614"/><circle cx="462" cy="326" r="14" fill="#0b0614"/>
<circle cx="150" cy="300" r="20" fill="#ff3355" opacity=".25"/><circle cx="150" cy="300" r="9" fill="#ff7a90"/><circle cx="490" cy="300" r="20" fill="#ff3355" opacity=".25"/><circle cx="490" cy="300" r="9" fill="#ff7a90"/>'''

chefes = {
 "guardiao-florido": ("#ffe6f2", "#7a3a8a", florido),
 "guardiao-dos-ventos": ("#bfe9ff", "#2f6fa8", ventos),
 "guardiao-das-raizes": ("#b6e08f", "#27502e", raizes),
 "guardiao-do-recife": ("#5fe0d0", "#0a5a78", recife),
 "serpente-das-correntes": ("#2d86c4", "#06223f", serpente),
 "colosso-coralino": ("#46c7d6", "#0a4a6a", colosso),
 "guardiao-abissal": ("#12306a", "#01040d", abissal),
 "guardiao-do-abismo-cristalino": ("#3b2a7a", "#0b0820", cristalino),
 "dragao-anciao": ("#ff9a5a", "#3a1450", dragao),
 "obscuron": ("#4a2a7a", "#0a0415", obscuron),
}
for nome, (c1, c2, corpo) in chefes.items():
    (OUT / f"{nome}.svg").write_text(moldura(nome, c1, c2, corpo), encoding="utf-8")
print(len(chefes), "SVGs")
