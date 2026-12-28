// Fase de TESTE "Voo no Rio": só é entregue com ?fase=rio. Não edita o jogo nem cria outro loop:
// enquanto a fase está ativa, o renderer do próprio jogo desenha a cena daqui no lugar do mundo.
// Usa o personagem do jogo (criarPersonagemV375) com a aparência escolhida. Nada é salvo.
(function () {
  "use strict";
  var TOTAL = 900, F = null, piloto = null, asas = [], teclas = {};
  var reduzido = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Registrado antes do jogo: durante a fase, o teclado não chega ao mundo por baixo.
  ["keydown", "keyup", "keypress"].forEach(function (tipo) {
    window.addEventListener(tipo, function (e) {
      if (!F) return;
      if (e.key === "Tab" || e.ctrlKey || e.metaKey || e.altKey) return;
      var botao = e.target && e.target.tagName === "BUTTON" && (e.key === "Enter" || e.key === " ");
      e.stopImmediatePropagation();
      if (botao) return;
      e.preventDefault();
      var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      teclas[k] = tipo !== "keyup";
      if (tipo === "keydown" && !e.repeat) {
        if (k === "Escape") sair();
        if (k === "p") pausar();
      }
    }, true);
  });
  window.addEventListener("blur", function () { teclas = {}; });

  function el(tag, attrs, texto) {
    var n = document.createElement(tag);
    for (var a in attrs) n.setAttribute(a, attrs[a]);
    if (texto) n.textContent = texto;
    return n;
  }

  function estilos() {
    var s = el("style", {});
    s.textContent =
      "#fr-entrar,#fr-tela button{font:600 16px system-ui,sans-serif;border:0;border-radius:10px;padding:10px 16px;background:#f08a24;color:#1b1206;cursor:pointer}" +
      "#fr-entrar{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:2147483646}" +
      "#fr-tela{position:fixed;inset:0;z-index:2147483647;touch-action:none;color:#fff;font:600 16px system-ui,sans-serif;text-shadow:0 1px 3px #000;visibility:visible}" +
      "#fr-tela .fr-topo{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:10px}" +
      "#fr-tela .fr-info{margin-right:auto;background:rgba(0,0,0,.45);padding:8px 12px;border-radius:10px}" +
      "#fr-tela .fr-aviso{text-align:center;padding:0 16px;font-size:20px}" +
      "body.fr-ativa *:not(.fr-caminho):not(#fr-tela):not(#fr-tela *){visibility:hidden!important}" +
      "body.fr-ativa .fr-caminho{visibility:visible!important}";
    document.head.appendChild(s);
  }

  function visivel(sel) {
    var n = document.querySelector(sel);
    return !!(n && n.getClientRects().length && getComputedStyle(n).visibility !== "hidden");
  }

  function esperarJogo() {
    var pronto = window.HUB_API && window.criarPersonagemV375 && window.AVATAR_NOVO_V375_ADAPT && document.body;
    var botao = document.getElementById("fr-entrar");
    if (pronto && !botao) {
      estilos();
      botao = el("button", { id: "fr-entrar", type: "button", hidden: "" }, "Voo no Rio (teste)");
      botao.addEventListener("click", entrar);
      document.body.appendChild(botao);
      capturarRenderer();
    }
    if (botao) botao.hidden = !!F || !window.__frRenderer || visivel("#ra-jogar") || document.body.classList.contains("intro-ativa");
    setTimeout(esperarJogo, 500);
  }

  // O jogo não expõe o renderer; o Three.js o entrega a scene.onBeforeRender no próximo quadro.
  function capturarRenderer() {
    var cena = window.HUB_API.cena, antes = cena.onBeforeRender;
    cena.onBeforeRender = function (renderer) {
      window.__frRenderer = renderer;
      cena.onBeforeRender = antes;
      return antes.apply(this, arguments);
    };
  }

  function criarPiloto(T) {
    if (piloto) return piloto;
    var P = window.criarPersonagemV375(T, { escalaFx: 1, semProjetil: true });
    P.grupo.traverse(function (o) { o.frustumCulled = false; });
    // As asinhas da animação de voo são o que passa a ficar visível ao trocar Idle → Fly.
    var antes = new Map();
    P.play("Idle", 0); P.update(1 / 30);
    P.grupo.traverse(function (o) { antes.set(o, o.visible); });
    P.play("Fly", 0); P.update(1 / 30);
    P.grupo.traverse(function (o) { if (o.visible && antes.get(o) === false) asas.push(o); });
    piloto = P;
    return P;
  }

  function montar(T) {
    var cena = new T.Scene();
    cena.background = new T.Color(0xaebfbd);
    cena.fog = new T.Fog(0xaebfbd, 20, 85);
    cena.add(new T.HemisphereLight(0xeaf4f2, 0x2c3b24, 2));
    var sol = new T.DirectionalLight(0xffffff, 1); sol.position.set(4, 8, 6); cena.add(sol);
    var mats = {};
    function mat(c) { return mats[c] || (mats[c] = new T.MeshLambertMaterial({ color: c, flatShading: true, side: T.DoubleSide })); }
    function malha(g, c, pai, x, y, z) {
      var o = new T.Mesh(g, mat(c)); o.position.set(x || 0, y || 0, z || 0); (pai || cena).add(o); return o;
    }
    malha(new T.PlaneGeometry(18, 220), 0x54756a, null, 0, 0, -90).rotation.x = -Math.PI / 2;
    malha(new T.BoxGeometry(30, 1, 220), 0x2f4a26, null, -24, 0, -90);
    malha(new T.BoxGeometry(30, 1, 220), 0x2f4a26, null, 24, 0, -90);

    // Floresta instanciada: 2 chamadas de desenho para todas as árvores.
    var N = 120, arvores = [], troncos = new T.InstancedMesh(new T.CylinderGeometry(0.2, 0.3, 1, 5), mat(0x5b4636), N);
    var copas = new T.InstancedMesh(new T.IcosahedronGeometry(1.8, 0), mat(0x35602c), N);
    troncos.frustumCulled = copas.frustumCulled = false;
    for (var i = 0; i < N; i++) {
      var lado = i % 2 ? 1 : -1;
      arvores.push({ x: lado * (10.5 + (i * 7) % 6), z: -Math.floor(i / 2) * 1.9 + 8, h: 4 + (i * 3) % 6 });
    }
    cena.add(troncos, copas);

    // Asa-delta, prancha e personagem.
    var voo = new T.Group(); cena.add(voo);
    var asa = new T.Group(); asa.position.y = 1.5; asa.rotation.x = 0.2; voo.add(asa);
    function pano(p, c) {
      var g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute([].concat.apply([], p), 3));
      asa.add(new T.Mesh(g, new T.MeshBasicMaterial({ color: c, side: T.DoubleSide })));
    }
    var N0 = [0, 0.05, -1.3], Q = [0, 0.35, 0.5], E = [-3.1, 0, 0.9], D = [3.1, 0, 0.9], ME = [-1.55, 0.18, 0.7], MD = [1.55, 0.18, 0.7];
    pano([N0, ME, Q], 0xf3e3b5); pano([N0, E, ME], 0xe4572e); pano([N0, Q, MD], 0xf3e3b5); pano([N0, MD, D], 0xe4572e);
    function barra(a, b) {
      var va = new T.Vector3().fromArray(a), d = new T.Vector3().fromArray(b).sub(va);
      var o = malha(new T.CylinderGeometry(0.035, 0.035, d.length(), 6), 0x55606a, voo);
      o.position.copy(va).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
    }
    barra([0, 1.5, -1.3], [-3.1, 1.45, 0.9]); barra([0, 1.5, -1.3], [3.1, 1.45, 0.9]);
    [-1, 1].forEach(function (s) { barra([0, 1.6, -0.4], [s * 0.75, -0.15, -0.85]); barra([s * 3.1, 1.45, 0.9], [s * 0.75, -0.15, -0.85]); });
    barra([-0.85, -0.15, -0.85], [0.85, -0.15, -0.85]);
    malha(new T.SphereGeometry(1, 12, 8), 0x7a4fd0, voo, 0, -0.7, 0.3).scale.set(0.38, 0.06, 1.1);

    var P = criarPiloto(T);
    window.AVATAR_NOVO_V375_ADAPT.sincronizarAparencia(P);
    var corpo = new T.Group(); corpo.rotation.y = Math.PI; corpo.add(P.grupo); voo.add(corpo);
    P.play("Fly", 0); P.update(1 / 30);
    corpo.updateWorldMatrix(true, true);
    var caixa = new T.Box3(), v = new T.Vector3();
    Object.values(P.ossos).forEach(function (o) { caixa.expandByPoint(o.getWorldPosition(v)); });
    var tam = caixa.getSize(new T.Vector3()), k = 1.7 / Math.max(tam.x, tam.y, tam.z);
    corpo.scale.setScalar(k);
    corpo.position.copy(caixa.getCenter(new T.Vector3())).multiplyScalar(-k);
    corpo.position.y += 0.15;

    // Percurso fixo (sem sorteio): tronco na água, tronco no alto, pedra de um lado, sementes.
    var itens = [];
    for (var d = 40, n = 0; d < TOTAL - 20; d += 22, n++) {
      var tipo = ["baixo", "alto", "pedra"][(n * 5 + Math.floor(n / 3)) % 3], x = ((n * 7) % 3 - 1) * 2.8, o;
      if (tipo === "pedra") { o = malha(new T.CylinderGeometry(0.9, 1.5, 7, 7), 0x6f736c, null, x, 2, 0); }
      else { o = malha(new T.CylinderGeometry(0.45, 0.55, 18, 8), 0x4d3a28, null, 0, tipo === "alto" ? 4.6 : 0.3, 0); o.rotation.z = Math.PI / 2; }
      itens.push({ tipo: tipo, d: d, x: x, o: o });
      var sx = ((n * 3) % 5 - 2) * 1.8, sy = 1.6 + (n % 3) * 0.6;
      itens.push({ tipo: "semente", d: d + 11, x: sx, y: sy, o: malha(new T.OctahedronGeometry(0.35), 0xffd23f, null, sx, sy, 0) });
    }
    [70, 260, 470, 690].forEach(function (d, i) {
      var g = new T.Group(); cena.add(g);
      malha(new T.SphereGeometry(0.6, 8, 6), 0x8a5a36, g, 0, 0.45, 0).scale.set(1, 0.85, 1.5);
      malha(new T.SphereGeometry(0.38, 8, 6), 0x8a5a36, g, 0, 0.95, 0.75);
      itens.push({ tipo: "bicho", d: d, x: i % 2 ? 8.2 : -8.2, o: g });
    });
    itens.forEach(function (it) { it.o.position.x = it.tipo === "baixo" || it.tipo === "alto" ? 0 : it.x; });

    var chuva = null;
    if (!reduzido) {
      var pts = [];
      for (var j = 0; j < 260; j++) { var rx = (j * 37) % 24 - 12, ry = (j * 53) % 9, rz = -((j * 29) % 40) + 6; pts.push(rx, ry, rz, rx, ry + 0.45, rz); }
      var gc = new T.BufferGeometry(); gc.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
      chuva = new T.LineSegments(gc, new T.LineBasicMaterial({ color: 0xdfeaf0, transparent: true, opacity: 0.45 })); cena.add(chuva);
    }
    var camera = new T.PerspectiveCamera(60, 1, 0.1, 200);
    var m4 = new T.Matrix4(), q = new T.Quaternion(), p = new T.Vector3(), esc = new T.Vector3();
    function floresta(z) {
      arvores.forEach(function (a, i) {
        var az = ((a.z + z + 100) % 114) - 100;
        troncos.setMatrixAt(i, m4.compose(p.set(a.x, a.h / 2, az), q, esc.set(1, a.h, 1)));
        copas.setMatrixAt(i, m4.compose(p.set(a.x, a.h, az), q, esc.set(1, 1, 1)));
      });
      troncos.instanceMatrix.needsUpdate = copas.instanceMatrix.needsUpdate = true;
    }
    return { cena: cena, camera: camera, voo: voo, corpo: corpo, itens: itens, floresta: floresta, chuva: chuva, P: P };
  }

  // O mundo continua rodando por baixo, e morrer apaga o progresso: durante a fase a vida não diminui.
  function protegerVida() {
    var est = window.estadoJogador;
    if (!est || typeof est.vida !== "number") return null;
    var vida = est.vida;
    Object.defineProperty(est, "vida", { configurable: true, enumerable: true,
      get: function () { return vida; },
      set: function (v) { if (v > vida) vida = v; } });
    return function () { Object.defineProperty(est, "vida", { configurable: true, enumerable: true, writable: true, value: vida }); };
  }

  function entrar() {
    var r = window.__frRenderer, T = window.HUB_API.THREE;
    if (F || !r) return;
    var m;
    try { m = montar(T); } catch (e) { console.error("[fase-rio] não foi possível abrir:", e); return; }
    F = m; F.d = 0; F.x = 0; F.y = 2.2; F.sementes = 0; F.batidas = 0; F.lento = 0; F.pausa = false; F.fim = false; F.t = performance.now();
    teclas = {};
    F.soltarVida = protegerVida();
    var tela = el("div", { id: "fr-tela", role: "application", "aria-label": "Voo no Rio" });
    var topo = el("div", { class: "fr-topo" });
    F.info = el("div", { class: "fr-info" });
    F.btPausa = el("button", { type: "button" }, "Pausar (P)");
    var btSair = el("button", { type: "button" }, "Sair (Esc)");
    F.btPausa.addEventListener("click", pausar); btSair.addEventListener("click", sair);
    topo.append(F.info, F.btPausa, btSair);
    F.aviso = el("div", { class: "fr-aviso", "aria-live": "polite" }, "Setas ou WASD para voar. Passe por cima ou por baixo dos troncos.");
    tela.append(topo, F.aviso);
    var alvo = null;
    function apontar(e) {
      if (e.target.tagName === "BUTTON") return;
      alvo = { x: (e.clientX / innerWidth - 0.5) * 12, y: 5 - (e.clientY / innerHeight) * 4.5 };
    }
    tela.addEventListener("pointerdown", apontar);
    tela.addEventListener("pointermove", function (e) { if (e.buttons) apontar(e); });
    tela.addEventListener("pointerup", function () { alvo = null; });
    tela.addEventListener("pointercancel", function () { alvo = null; });
    F.alvo = function () { return alvo; };
    F.tela = tela;
    for (var n = r.domElement; n && n !== document.body; n = n.parentElement) n.classList.add("fr-caminho");
    document.body.classList.add("fr-ativa");
    document.body.appendChild(tela);
    btSair.focus();
    F.original = r.render;
    F.render = function (cena, camera) {
      if (!F || cena !== window.HUB_API.cena || camera !== window.HUB_API.camera || r.getRenderTarget()) return F.original.apply(r, arguments);
      try { quadro(r); } catch (e) { console.error("[fase-rio] erro no quadro:", e); sair(); return; }
      F.original.call(r, F.cena, F.camera);
    };
    r.render = F.render;
  }

  function quadro(r) {
    var agora = performance.now(), dt = Math.min(0.05, (agora - F.t) / 1000); F.t = agora;
    var c = r.domElement, asp = (c.clientWidth || 1) / (c.clientHeight || 1);
    if (F.camera.aspect !== asp) { F.camera.aspect = asp; F.camera.fov = asp < 1 ? 75 : 60; F.camera.updateProjectionMatrix(); }
    if (!F.pausa && !F.fim) {
      var a = F.alvo(), vx = 0, vy = 0;
      if (teclas.ArrowLeft || teclas.a) vx -= 1;
      if (teclas.ArrowRight || teclas.d) vx += 1;
      if (teclas.ArrowUp || teclas.w) vy += 1;
      if (teclas.ArrowDown || teclas.s) vy -= 1;
      if (a) { vx = Math.max(-1, Math.min(1, a.x - F.x)); vy = Math.max(-1, Math.min(1, a.y - F.y)); }
      F.x = Math.max(-5.5, Math.min(5.5, F.x + vx * 7 * dt));
      F.y = Math.max(1, Math.min(5, F.y + vy * 4.5 * dt));
      F.lento = Math.max(0, F.lento - dt);
      F.d += (F.lento > 0 ? 6 : 12) * dt;
      F.P.update(dt);
      asas.forEach(function (o) { o.visible = false; });
      F.itens.forEach(function (it) {
        if (it.feito || it.d > F.d) return;
        it.feito = true;
        if (it.tipo === "semente") {
          if (Math.abs(F.x - it.x) < 1.4 && Math.abs(F.y - it.y) < 1.2) { F.sementes++; it.o.visible = false; F.aviso.textContent = "Semente recolhida!"; }
          return;
        }
        var bateu = it.tipo === "baixo" ? F.y < 1.6 : it.tipo === "alto" ? F.y > 2.5 : it.tipo === "pedra" ? Math.abs(F.x - it.x) < 1.8 : false;
        if (bateu) { F.batidas++; F.lento = 1.5; F.aviso.textContent = "Ops, bateu! Seguindo mais devagar."; }
        else if (it.tipo === "bicho") F.aviso.textContent = "Uma capivara na margem. Ela ajuda a espalhar sementes.";
      });
      if (F.d >= TOTAL) {
        F.fim = true;
        F.aviso.textContent = "Fim do voo! Sementes: " + F.sementes + ". Batidas: " + F.batidas + ".";
        F.btPausa.textContent = "Voar de novo";
      }
    }
    F.itens.forEach(function (it) { it.o.position.z = F.d - it.d; });
    F.floresta(F.d);
    if (F.chuva && !F.pausa) F.chuva.position.y = -((agora / 110) % 4);
    F.voo.position.set(F.x, F.y, 0);
    F.voo.rotation.z = reduzido ? 0 : (F.x - F.camera.position.x) * -0.12;
    F.camera.position.set(F.x * 0.8, F.y * 0.55 + 1.2, asp < 1 ? 9.5 : 7);
    F.camera.lookAt(F.x * 0.8, F.y * 0.6 + 1.1, -6);
    var texto = "Voo no Rio · " + Math.min(100, Math.floor(F.d / TOTAL * 100)) + "% · Sementes " + F.sementes;
    if (F.info.textContent !== texto) F.info.textContent = texto;
  }

  function pausar() {
    if (!F) return;
    if (F.fim) { sair(); entrar(); return; }
    F.pausa = !F.pausa;
    F.btPausa.textContent = F.pausa ? "Continuar (P)" : "Pausar (P)";
    F.aviso.textContent = F.pausa ? "Voo pausado." : "";
  }

  function sair() {
    if (!F) return;
    var r = window.__frRenderer, velho = F;
    if (r.render === velho.render) r.render = velho.original;
    F = null; teclas = {};
    if (velho.soltarVida) velho.soltarVida();
    document.body.classList.remove("fr-ativa");
    document.querySelectorAll(".fr-caminho").forEach(function (n) { n.classList.remove("fr-caminho"); });
    velho.tela.remove();
    velho.corpo.remove(velho.P.grupo); // o personagem é reaproveitado no próximo voo
    velho.cena.traverse(function (o) {
      if (o.geometry) o.geometry.dispose();
      if (o.material) o.material.dispose();
      if (o.isInstancedMesh) o.dispose();
    });
  }

  window.HUB_FASE_RIO = {
    entrar: entrar, sair: sair,
    estado: function () { return F ? { d: F.d, x: F.x, y: F.y, sementes: F.sementes, batidas: F.batidas, pausa: F.pausa, fim: F.fim, asas: asas.length } : null; },
  };
  esperarJogo();
})();
