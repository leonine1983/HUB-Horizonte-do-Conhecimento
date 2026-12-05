"""Etapa 6 (corte 13): estado-poses-casa no jogo modular (7 let com setters + 2 const; inclui o `faseConversaAvatar +=` reescrito).
Uso: python testes_e2e/estado_poses_casa.py <url_original> <url_modular>"""
import sys
from playwright.sync_api import sync_playwright
A, B = sys.argv[1], sys.argv[2]
falhas = []
def exige(c, msg):
    print(("OK   " if c else "FALHA ") + msg); (None if c else falhas.append(msg))
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    for rotulo, url in (("original", A), ("modular", B)):
        pg = b.new_page(viewport={"width": 1280, "height": 720})
        erros = []; pg.on("pageerror", lambda e, _l=erros: _l.append(str(e)))
        pg.goto(url, wait_until="domcontentloaded", timeout=180000); pg.wait_for_timeout(10000)
        exige(not [e for e in erros if "ReferenceError" in e or "is not defined" in e or "before initialization" in e or "Assignment to constant" in e], f"{rotulo}: sem erro de referência no boot ({erros[:2]})")
        if rotulo == "modular":
            r = pg.evaluate("""async () => {
                const m = await import('/static/jogo/js/modulos/estado-poses-casa.js'); const o = {};
                o.iniciais = (m.posSaidaCasa === null && m.painelMoveisAberto === false && m.poseAvatarJogador === null && m.movelPosadoAtual === null && m.movelPoseProximo === null);
                o.constantes = (m.RAIO_INTERACAO_MOVEL_POSE === 1.8 && m.DURACAO_GESTO_CONVERSA === 1.6);
                o.setters = (m.trocarPosSaidaCasa({x:1,z:2}).x === 1 && m.posSaidaCasa.z === 2 && m.trocarPainelMoveisAberto(true) === true && m.painelMoveisAberto === true
                    && m.trocarPoseAvatarJogador('sentado') === 'sentado' && m.poseAvatarJogador === 'sentado' && m.trocarMovelPosadoAtual('m') === 'm' && m.movelPosadoAtual === 'm'
                    && m.trocarMovelPoseProximo('p') === 'p' && m.movelPoseProximo === 'p');
                m.trocarPosSaidaCasa(null); m.trocarPainelMoveisAberto(false); m.trocarPoseAvatarJogador(null); m.trocarMovelPosadoAtual(null); m.trocarMovelPoseProximo(null);
                o.restaura = (m.posSaidaCasa === null && m.painelMoveisAberto === false && m.poseAvatarJogador === null && m.movelPosadoAtual === null && m.movelPoseProximo === null);
                m.trocarConversandoAvatarTempoRestante(1.0); o.tempoSetado = m.conversandoAvatarTempoRestante === 1.0; m.trocarConversandoAvatarTempoRestante(0); m.trocarFaseConversaAvatar(2.5); o.faseSetada = m.faseConversaAvatar === 2.5; m.trocarFaseConversaAvatar(0);
                o.registro = window.HUB_MODULOS.listar().map(x => x.nome + ':' + x.estado); return o; }""")
            for k in ("iniciais", "constantes", "setters", "restaura"):
                exige(r[k] is True, f"modular: {k}")
            exige(r["tempoSetado"] is True and r["faseSetada"] is True, "modular: setters de conversa (tempo/fase)")
            print("NOTA  NÃO PROVADO em execução: `faseConversaAvatar += delta*3` dentro do laço (exige iniciar o jogo pela UI); coberto só estaticamente nos testes Django")
            exige("estado-poses-casa:ativo" in r["registro"] and r["registro"][-1] == "modulo-principal:ativo", f"modular: registro {r['registro']}")
            exige(not [e for e in erros if "ReferenceError" in e or "is not defined" in e], f"modular: sem erro no total ({erros[:2]})")
        pg.close()
    b.close()
print("RESULTADO:", "VERDE" if not falhas else f"{len(falhas)} FALHA(S)"); sys.exit(1 if falhas else 0)
