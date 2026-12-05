/* HUB Etapa 7 — Arquipélago Cristalino: cenário low-poly (ilhas de grama com falésias em camadas, rochas, árvores,
   tocos, cercas, flores, pontes de corda e de toras, píer a partir da praia, lagoa turquesa animada).
   Independente do jogo: usa só window.HUB_API (ganchos E7-1/E7-2) e entrega o chão caminhável via window.HUB_CHAO_EXTRA.
   Tudo é determinístico (sem Math.random). Uma única malha + um plano de água = 2 draw calls. */
(function () {
  'use strict';
  var CFG = {
    centro: [-145, 0],        // baía oeste do mapa fixo (mar fundo; costa a ~40 u a leste)
    raioBusca: 100,           // fora deste raio o gancho de chão responde null imediatamente (custo ~zero)
    zPier: 0,
    ilhas: [
      { id: 'A', dx: 0,   dz: 0,   r: 15, topo: 3.6, sem: 11 },
      { id: 'B', dx: -34, dz: -16, r: 9,  topo: 4.6, sem: 23 },
      { id: 'C', dx: -26, dz: 26,  r: 10, topo: 3.2, sem: 37 },
      { id: 'D', dx: 18,  dz: -34, r: 8,  topo: 3.0, sem: 41 },
      { id: 'E', dx: 30,  dz: 24,  r: 7,  topo: 2.6, sem: 53 },
      { id: 'F', dx: -50, dz: 10,  r: 6,  topo: 4.0, sem: 67 }
    ],
    pontes: [['A', 'B', 'corda'], ['A', 'C', 'toras'], ['A', 'D', 'corda'], ['A', 'E', 'toras'], ['B', 'F', 'corda']],
    cores: {
      grama: [0x74c94a, 0x70c64a, 0x78cc4e, 0x6cc247], gramaLabio: 0x4fae3a, solo: 0x8a5a3a,
      faixas: [0xd2a38f, 0x93695a, 0xc89a85, 0x6d5a57],
      tronco: 0x5a3b2b, folhas: [0x6fc24a, 0x58b13d, 0x86d655, 0x4ea83a], tocoLado: 0x6a4631, tocoTopo: 0x9a7352,
      pedra: [0x8e9aa8, 0xa3adb8, 0x7d8998], madeira: 0x8a5a36, madeiraEscura: 0x5e3d25, corda: 0xc8b48a,
      flores: [0xff9a2e, 0x5b7cff, 0xffd84a, 0xff7fb0], mastro: 0xb9c2cc, bandeira: 0xffd23f
    }
  };
  var S = { pronto: false, ilhas: {}, pontes: [], grupo: null, malha: null, lagoa: null, o: 0 };
  /* ---------- utilidades determinísticas ---------- */
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function raioIlha(I, a) { return I.r * (1 + 0.15 * Math.sin(3 * a + I.p1) + 0.09 * Math.sin(5 * a + I.p2) + 0.045 * Math.sin(8 * a + I.p3)); }
  /* ---------- chão caminhável (consultado por alturaTerrenoAvatar; null = não é comigo) ---------- */
  window.HUB_CHAO_EXTRA = function (x, z) {
    if (!S.pronto) return null;
    var dx = x - CFG.centro[0], dz = z - CFG.centro[1];
    if (dx * dx + dz * dz > CFG.raioBusca * CFG.raioBusca) return null;
    var melhor = null, k, I, i, P, h;
    for (k in S.ilhas) {
      I = S.ilhas[k]; var ex = x - I.cx, ez = z - I.cz;
      if (ex * ex + ez * ez > (I.r * 1.3) * (I.r * 1.3)) continue;
      if (Math.sqrt(ex * ex + ez * ez) < raioIlha(I, Math.atan2(ez, ex)) * 0.97) { if (melhor === null || I.top > melhor) melhor = I.top; }
    }
    for (i = 0; i < S.pontes.length; i++) {
      P = S.pontes[i];
      var px = x - P.x0, pz = z - P.z0, t = (px * P.dx + pz * P.dz) / P.L;
      if (t < 0 || t > 1) continue;
      var lat = Math.abs(-px * P.dz + pz * P.dx);   // distância lateral ao eixo (dx,dz é unitário)
      if (lat > P.w / 2) continue;
      h = P.h0 + (P.h1 - P.h0) * t + 0.07;
      if (melhor === null || h > melhor) melhor = h;
    }
    return melhor;
  };
  /* ---------- acumulador de geometria (1 malha, cores por vértice, normais planas) ---------- */
  function Acc(THREE) { this.T = THREE; this.p = []; this.n = []; this.c = []; this.r = rng(9001); this.cache = {}; }
  Acc.prototype.cor = function (hex) { var c = this.cache[hex]; if (!c) { var k = new this.T.Color(hex); c = this.cache[hex] = [k.r, k.g, k.b]; } return c; };
  Acc.prototype.tri = function (a, b, c, col, ref) {
    var ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    if (ref && nx * ref[0] + ny * ref[1] + nz * ref[2] < 0) { var t = b; b = c; c = t; nx = -nx; ny = -ny; nz = -nz; }
    var l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= l; ny /= l; nz /= l;
    var j = 0.94 + this.r() * 0.12, cc = [col[0] * j, col[1] * j, col[2] * j];
    this.p.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    for (var i = 0; i < 3; i++) { this.n.push(nx, ny, nz); this.c.push(cc[0], cc[1], cc[2]); }
  };
  /* adiciona uma geometria THREE (clonada, transformada), orientando faces para fora do centro do objeto */
  Acc.prototype.geo = function (g, m, hexLado, hexTopo) {
    var T = this.T, h = g.clone(); h.applyMatrix4(m); if (h.index) h = h.toNonIndexed();
    var pos = h.attributes.position, ctr = new T.Vector3(0, 0, 0).applyMatrix4(m), cL = this.cor(hexLado), cT = hexTopo !== undefined ? this.cor(hexTopo) : cL;
    for (var i = 0; i < pos.count; i += 3) {
      var a = [pos.getX(i), pos.getY(i), pos.getZ(i)], b = [pos.getX(i + 1), pos.getY(i + 1), pos.getZ(i + 1)], c = [pos.getX(i + 2), pos.getY(i + 2), pos.getZ(i + 2)];
      var cx = (a[0] + b[0] + c[0]) / 3 - ctr.x, cy = (a[1] + b[1] + c[1]) / 3 - ctr.y, cz = (a[2] + b[2] + c[2]) / 3 - ctr.z;
      var ll = Math.sqrt(cx * cx + cy * cy + cz * cz) || 1;
      this.tri(a, b, c, cy / ll > 0.55 ? cT : cL, [cx, cy, cz]);
    }
    h.dispose();
  };
  function M(T, x, y, z, sx, sy, sz, rx, ry, rz) {
    var q = new T.Quaternion().setFromEuler(new T.Euler(rx || 0, ry || 0, rz || 0, 'YXZ'));
    return new T.Matrix4().compose(new T.Vector3(x, y, z), q, new T.Vector3(sx === undefined ? 1 : sx, sy === undefined ? 1 : sy, sz === undefined ? 1 : sz));
  }
  /* cilindro (eixo Y) entre dois pontos */
  function cilEntre(acc, T, p0, p1, r, hexLado, hexTopo, seg) {
    var v = new T.Vector3(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]), L = v.length();
    var q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.clone().normalize());
    var m = new T.Matrix4().compose(new T.Vector3((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2), q, new T.Vector3(1, L, 1));
    acc.geo(new T.CylinderGeometry(r, r, 1, seg || 6, 1), m, hexLado, hexTopo);
  }
  /* ---------- ilha: topo de grama + lábio + falésia em camadas ---------- */
  function construirIlha(acc, I, o) {
    var N = 22, C = CFG.cores, r = rng(I.sem * 131 + 7);
    var aneis = [ [0, 0.96], [-0.25, 1.0], [-0.7, 1.02], [-2.4, 1.0], [-3.6, 0.97], [-5.2, 0.9], [null, 0.8] ];
    var bandas = [C.gramaLabio, C.solo, C.faixas[0], C.faixas[1], C.faixas[2], C.faixas[3]];
    var A = [], k, i;
    for (k = 0; k < aneis.length; k++) {
      var y = aneis[k][0] === null ? (o - 5.2) : I.top + aneis[k][0], ring = [];
      for (i = 0; i < N; i++) {
        var a = i / N * Math.PI * 2, R = raioIlha(I, a) * aneis[k][1] * (k === 0 ? 1 : 0.95 + 0.1 * r());
        ring.push([I.cx + Math.cos(a) * R, y, I.cz + Math.sin(a) * R]);
      }
      A.push(ring);
    }
    var topo = [I.cx, I.top + 0.06, I.cz], meio = [];
    for (i = 0; i < N; i++) { var am = i / N * Math.PI * 2, Rm = raioIlha(I, am) * 0.55; meio.push([I.cx + Math.cos(am) * Rm, I.top + 0.04 + (r() - 0.5) * 0.12, I.cz + Math.sin(am) * Rm]); }
    for (i = 0; i < N; i++) {                                         // tampa de grama: centro → anel intermediário → borda
      var j = (i + 1) % N, cg = C.grama[(i + I.sem) % C.grama.length], cg2 = C.grama[(i * 3 + I.sem) % C.grama.length];
      acc.tri(topo, meio[i], meio[j], acc.cor(cg), [0, 1, 0]);
      acc.tri(meio[i], A[0][i], A[0][j], acc.cor(cg2), [0, 1, 0]); acc.tri(meio[i], A[0][j], meio[j], acc.cor(cg), [0, 1, 0]);
    }
    for (k = 0; k < aneis.length - 1; k++) for (i = 0; i < N; i++) {  // faixas laterais
      var j2 = (i + 1) % N, a0 = A[k][i], b0 = A[k][j2], a1 = A[k + 1][i], b1 = A[k + 1][j2];
      var ref = [(a0[0] + b0[0]) / 2 - I.cx, 0.1, (a0[2] + b0[2]) / 2 - I.cz], col = acc.cor(k === 0 ? C.grama[i % 4] : bandas[k]);
      acc.tri(a0, b0, a1, col, ref); acc.tri(b0, b1, a1, col, ref);
    }
  }
  /* ---------- props ---------- */
  function pontoNaIlha(I, f, rn) { var a = rn() * Math.PI * 2, R = raioIlha(I, a) * f * Math.sqrt(rn()); return [I.cx + Math.cos(a) * R, I.cz + Math.sin(a) * R]; }
  function distSeg(px, pz, s) { var vx = s.x1 - s.x0, vz = s.z1 - s.z0, t = Math.max(0, Math.min(1, ((px - s.x0) * vx + (pz - s.z0) * vz) / (vx * vx + vz * vz))); return Math.hypot(px - (s.x0 + vx * t), pz - (s.z0 + vz * t)); }
  function livre(x, z) { for (var i = 0; i < S.pontes.length; i++) if (distSeg(x, z, S.pontes[i]) < 3.4) return false; return true; }
  function arvore(acc, T, x, y, z, esc, rn) {
    var C = CFG.cores, h = 2.6 * esc, tilt = (rn() - 0.5) * 0.12;
    acc.geo(new T.CylinderGeometry(0.26 * esc, 0.42 * esc, h, 6, 1), M(T, x, y + h / 2 - 0.05, z, 1, 1, 1, tilt, 0, 0), C.tronco);
    var cl = [[0, h + 0.6 * esc, 0, 1.9], [0.9, h + 0.1 * esc, 0.5, 1.35], [-0.8, h + 0.3 * esc, -0.6, 1.3], [0.2, h + 1.5 * esc, -0.2, 1.25]];
    for (var i = 0; i < cl.length; i++) {
      var s = cl[i][3] * esc, cor = C.folhas[Math.floor(rn() * C.folhas.length)];
      acc.geo(new T.IcosahedronGeometry(1, 1), M(T, x + cl[i][0] * esc, y + cl[i][1], z + cl[i][2] * esc, s, s * 0.88, s), cor, C.folhas[2]);
    }
  }
  function toco(acc, T, x, y, z, h, r) { acc.geo(new T.CylinderGeometry(r, r * 1.08, h, 7, 1), M(T, x, y + h / 2, z), CFG.cores.tocoLado, CFG.cores.tocoTopo); }
  function pedra(acc, T, x, y, z, s, rn, cor) {
    var C = CFG.cores, base = cor !== undefined ? cor : C.pedra[Math.floor(rn() * C.pedra.length)];
    acc.geo(new T.IcosahedronGeometry(1, 0), M(T, x, y, z, s * (0.9 + rn() * 0.5), s * (0.7 + rn() * 0.6), s * (0.9 + rn() * 0.5), rn() * 3, rn() * 6, rn() * 3), base, 0xc4ccd4);
  }
  function flor(acc, T, x, y, z, rn) {
    var C = CFG.cores;
    acc.geo(new T.CylinderGeometry(0.03, 0.04, 0.45, 4, 1), M(T, x, y + 0.22, z), 0x3f9a3a);
    acc.geo(new T.IcosahedronGeometry(0.17, 0), M(T, x, y + 0.5, z), C.flores[Math.floor(rn() * C.flores.length)]);
  }
  function arbusto(acc, T, x, y, z, rn) { var s = 0.55 + rn() * 0.35; acc.geo(new T.IcosahedronGeometry(1, 1), M(T, x, y + s * 0.5, z, s, s * 0.8, s), CFG.cores.folhas[3], CFG.cores.folhas[0]); }
  function mastro(acc, T, x, y, z) {
    acc.geo(new T.CylinderGeometry(0.08, 0.1, 7.5, 6, 1), M(T, x, y + 3.75, z), CFG.cores.mastro);
    acc.geo(new T.BoxGeometry(1.7, 1.0, 0.06), M(T, x + 0.9, y + 6.8, z), CFG.cores.bandeira);
  }
  function cerca(acc, T, x0, z0, x1, z1, y) {
    var L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.round(L / 1.6)), i;
    for (i = 0; i <= n; i++) { var t = i / n; acc.geo(new T.BoxGeometry(0.16, 1.0, 0.16), M(T, x0 + (x1 - x0) * t, y + 0.5, z0 + (z1 - z0) * t), CFG.cores.madeiraEscura); }
    for (var h = 0; h < 2; h++) cilEntre(acc, T, [x0, y + 0.4 + h * 0.38, z0], [x1, y + 0.4 + h * 0.38, z1], 0.055, CFG.cores.madeira, undefined, 5);
  }
  /* ---------- pontes ---------- */
  function ponte(acc, T, B) {
    var C = CFG.cores, dx = B.dx, dz = B.dz, yaw = Math.atan2(dx, dz), L = B.L, dh = B.h1 - B.h0, pitch = -Math.atan2(dh, L), i, n;
    if (B.tipo === 'toras') {
      var lat = [-0.95, 0, 0.95], px = -dz, pz = dx;
      for (i = 0; i < 3; i++) cilEntre(acc, T, [B.x0 + px * lat[i], B.h0 - 0.2, B.z0 + pz * lat[i]], [B.x1 + px * lat[i], B.h1 - 0.2, B.z1 + pz * lat[i]], 0.5, C.madeiraEscura, 0xb08a60, 7);
    } else {
      n = Math.max(3, Math.floor(L / 0.7));
      for (i = 0; i < n; i++) {
        var t = (i + 0.5) / n;
        acc.geo(new T.BoxGeometry(B.w, 0.12, 0.5), M(T, B.x0 + (B.x1 - B.x0) * t, B.h0 + dh * t + 0.01, B.z0 + (B.z1 - B.z0) * t, 1, 1, 1, pitch, yaw, 0), C.madeira, 0xa6703f);
      }
      for (var s = -1; s <= 1; s += 2) {
        var ox = -dz * (B.w / 2) * s, oz = dx * (B.w / 2) * s;
        cilEntre(acc, T, [B.x0 + ox, B.h0 + 0.95, B.z0 + oz], [B.x1 + ox, B.h1 + 0.95, B.z1 + oz], 0.05, C.corda, undefined, 4);
        for (i = 0; i <= Math.floor(L / 3.2); i++) { var u = Math.min(1, i * 3.2 / L); acc.geo(new T.CylinderGeometry(0.08, 0.1, 1.15, 5, 1), M(T, B.x0 + (B.x1 - B.x0) * u + ox, B.h0 + dh * u + 0.5, B.z0 + (B.z1 - B.z0) * u + oz), C.madeiraEscura); }
      }
    }
  }
  function pier(acc, T, B, o) {
    var C = CFG.cores, L = B.L, dh = B.h1 - B.h0, pitch = -Math.atan2(dh, L), yaw = Math.atan2(B.dx, B.dz), n = Math.floor(L / 0.7), i;
    for (i = 0; i < n; i++) {
      var t = (i + 0.5) / n;
      acc.geo(new T.BoxGeometry(B.w, 0.14, 0.58), M(T, B.x0 + (B.x1 - B.x0) * t, B.h0 + dh * t, B.z0 + (B.z1 - B.z0) * t, 1, 1, 1, pitch, yaw, 0), C.madeira, 0xa6703f);
    }
    for (i = 0; i <= Math.floor(L / 5); i++) {
      var u = Math.min(1, i * 5 / L), hx = B.x0 + (B.x1 - B.x0) * u, hz = B.z0 + (B.z1 - B.z0) * u, hy = B.h0 + dh * u;
      for (var s = -1; s <= 1; s += 2) {
        var ox = -B.dz * (B.w / 2 - 0.12) * s, oz = B.dx * (B.w / 2 - 0.12) * s;
        cilEntre(acc, T, [hx + ox, hy - 0.1, hz + oz], [hx + ox, o - 4, hz + oz], 0.2, C.madeiraEscura, undefined, 6);
        acc.geo(new T.CylinderGeometry(0.08, 0.1, 1.1, 5, 1), M(T, hx + ox, hy + 0.55, hz + oz), C.madeiraEscura);
      }
    }
    for (var s2 = -1; s2 <= 1; s2 += 2) { var ox2 = -B.dz * (B.w / 2 - 0.12) * s2, oz2 = B.dx * (B.w / 2 - 0.12) * s2; cilEntre(acc, T, [B.x0 + ox2, B.h0 + 1.0, B.z0 + oz2], [B.x1 + ox2, B.h1 + 1.0, B.z1 + oz2], 0.05, C.corda, undefined, 4); }
  }
  /* ---------- lagoa (plano turquesa com cáusticas animadas) ---------- */
  function lagoa(T, o) {
    var W = 256, cv = document.createElement('canvas'); cv.width = cv.height = W; var cx = cv.getContext('2d'), im = cx.createImageData(W, W), d = im.data, TP = Math.PI * 2;
    for (var y = 0; y < W; y++) for (var x = 0; x < W; x++) {
      var u = x / W, v = y / W, s = Math.sin(TP * (3 * u + 0.6 * Math.sin(TP * 2 * v))) + Math.sin(TP * (3 * v + 0.6 * Math.sin(TP * 2 * u)));
      var q = Math.pow(1 - Math.min(1, Math.abs(s) / 2), 7), p = (y * W + x) * 4;
      d[p] = 70 + 160 * q; d[p + 1] = 200 + 55 * q; d[p + 2] = 220 + 35 * q; d[p + 3] = 105 + 95 * q;
    }
    cx.putImageData(im, 0, 0);
    var tex = new T.CanvasTexture(cv); tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(14, 14);
    if (T.SRGBColorSpace) tex.colorSpace = T.SRGBColorSpace;
    var mat = new T.MeshLambertMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, emissive: 0x0b3d48 });
    var RAD = 80, NR = 10, NS = 56, pos = [], uv = [], col = [], idx = [], a, k2;
    for (k2 = 0; k2 <= NR; k2++) for (a = 0; a < NS; a++) {
      var rr = RAD * k2 / NR, an = a / NS * Math.PI * 2, px = Math.cos(an) * rr, pz = Math.sin(an) * rr, f = 1 - Math.max(0, Math.min(1, (rr - 40) / (RAD - 40)));
      pos.push(px, 0, pz); uv.push(px / 12, pz / 12); col.push(1, 1, 1, f * f * (3 - 2 * f));
    }
    for (k2 = 0; k2 < NR; k2++) for (a = 0; a < NS; a++) { var q0 = k2 * NS + a, q1 = k2 * NS + (a + 1) % NS, q2 = (k2 + 1) * NS + a, q3 = (k2 + 1) * NS + (a + 1) % NS; idx.push(q0, q1, q2, q1, q3, q2); }
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(col, 4)); g.setIndex(idx); var nn = []; for (var q = 0; q < pos.length / 3; q++) nn.push(0, 1, 0); g.setAttribute('normal', new T.Float32BufferAttribute(nn, 3)); mat.side = T.DoubleSide;
    mat.vertexColors = true; mat.needsUpdate = true; tex.repeat.set(1, 1);
    var m = new T.Mesh(g, mat);
    m.position.set(CFG.centro[0], o + 0.09, CFG.centro[1]); m.renderOrder = 2; m.frustumCulled = true;
    return m;
  }
  /* ---------- montagem ---------- */
  function montar(API) {
    var T = API.THREE, o = API.nivelOceano, C = CFG.cores, acc = new Acc(T), k, i, I, rn = rng(424242);
    S.o = o;
    CFG.ilhas.forEach(function (d, n) {
      var q = rng(d.sem * 17 + 3);
      S.ilhas[d.id] = { id: d.id, cx: CFG.centro[0] + d.dx, cz: CFG.centro[1] + d.dz, r: d.r, top: o + d.topo, p1: q() * 6.28, p2: q() * 6.28, p3: q() * 6.28, sem: d.sem };
    });
    /* pontes entre ilhas */
    CFG.pontes.forEach(function (p) {
      var a = S.ilhas[p[0]], b = S.ilhas[p[1]], ang = Math.atan2(b.cz - a.cz, b.cx - a.cx), dx = Math.cos(ang), dz = Math.sin(ang);
      var ra = raioIlha(a, ang) * 0.9, rb = raioIlha(b, ang + Math.PI) * 0.9;
      var B = { tipo: p[2], x0: a.cx + dx * ra, z0: a.cz + dz * ra, x1: b.cx - dx * rb, z1: b.cz - dz * rb, h0: a.top, h1: b.top, w: p[2] === 'toras' ? 3.0 : 2.2 };
      B.L = Math.hypot(B.x1 - B.x0, B.z1 - B.z0); B.dx = (B.x1 - B.x0) / B.L; B.dz = (B.z1 - B.z0) / B.L;
      S.pontes.push(B);
    });
    /* píer: da praia (primeira posição seca varrendo para oeste) até a borda leste da ilha A */
    var A = S.ilhas.A, xs = -60, y0 = API.altura(xs, CFG.zPier);
    while (xs > A.cx + A.r + 6 && API.altura(xs, CFG.zPier) >= o + 0.3) xs -= 1;
    xs += 3; y0 = Math.max(API.altura(xs, CFG.zPier), o + 0.4);
    var xe = A.cx + raioIlha(A, 0) * 0.9, P = { tipo: 'pier', x0: xs, z0: CFG.zPier, x1: xe, z1: CFG.zPier, h0: y0 + 0.1, h1: A.top, w: 2.6 };
    P.L = Math.abs(xe - xs); P.dx = -1; P.dz = 0; S.pier = P; S.pontes.push(P);
    /* ilhas */
    for (k in S.ilhas) construirIlha(acc, S.ilhas[k], o);
    /* rochas azul-acinzentadas ao redor (na água e embutidas nas falésias) */
    for (k in S.ilhas) {
      I = S.ilhas[k]; var nr = Math.round(I.r / 2.2) + 2;
      for (i = 0; i < nr; i++) {
        var a2 = (i / nr) * Math.PI * 2 + rn() * 0.5, R2 = raioIlha(I, a2) * (1.02 + rn() * 0.12), px = I.cx + Math.cos(a2) * R2, pz = I.cz + Math.sin(a2) * R2;
        if (!livre(px, pz)) continue;
        pedra(acc, T, px, o + 0.2 + rn() * (I.top - o - 0.8), pz, 0.9 + rn() * 1.5, rn);
      }
    }
    /* formações de pedra azul-acinzentada junto às ilhas maiores (como no cenário de referência) */
    ['A', 'B', 'C', 'D'].forEach(function (id, n) {
      I = S.ilhas[id]; for (var c = 0; c < 2; c++) {
        var ang = I.p1 + c * 2.4 + n, Rb = raioIlha(I, ang) * 1.04, bx = I.cx + Math.cos(ang) * Rb, bz = I.cz + Math.sin(ang) * Rb; if (!livre(bx, bz)) continue;
        pedra(acc, T, bx, o + 1.4, bz, 2.4 + rn() * 1.2, rn, C.pedra[0]); pedra(acc, T, bx + 1.6, o + 0.9, bz + 0.8, 1.6 + rn() * 0.8, rn, C.pedra[1]); pedra(acc, T, bx - 0.9, o + 2.6, bz - 0.4, 1.3 + rn() * 0.6, rn, C.pedra[2]);
      }
    });
    /* ilha A: árvores, campo de tocos, cerca, mastro */
    function colocar(Ilha, n, f, fn) { var c = 0, t = 0; while (c < n && t < n * 12) { t++; var p = pontoNaIlha(Ilha, f, rn); if (!livre(p[0], p[1])) continue; fn(p[0], p[1]); c++; } }
    var a0 = S.ilhas.A;
    [[-2, 5, 1.15], [3, 6.5, 1.0], [-6, -8, 0.95], [5, -3, 0.85]].forEach(function (t) { var x = a0.cx + t[0], z = a0.cz + t[1]; if (livre(x, z)) arvore(acc, T, x, a0.top, z, t[2], rn); });
    for (i = 0; i < 4; i++) for (var j = 0; j < 3; j++) { var tx = a0.cx - 10 + i * 1.7 + (j % 2) * 0.5, tz = a0.cz - 4 + j * 2.1; if (Math.hypot(tx - a0.cx, tz - a0.cz) < raioIlha(a0, Math.atan2(tz - a0.cz, tx - a0.cx)) * 0.86 && livre(tx, tz)) toco(acc, T, tx, a0.top, tz, 0.8 + rn() * 1.2, 0.34 + rn() * 0.08); }
    cerca(acc, T, a0.cx + 4, a0.cz - 12.5, a0.cx + 11, a0.cz - 8.6, a0.top);
    mastro(acc, T, a0.cx - 3, a0.top, a0.cz - 11.8); mastro(acc, T, a0.cx + 9.5, a0.top, a0.cz + 5.5);
    /* demais ilhas */
    var extra = { B: { arv: 2, toc: 3 }, C: { arv: 2, toc: 5 }, D: { arv: 1, toc: 4 }, E: { arv: 1, toc: 2 }, F: { arv: 1, toc: 0 } };
    for (k in extra) { I = S.ilhas[k]; colocar(I, extra[k].arv, 0.55, function (x, z) { arvore(acc, T, x, I.top, z, 0.85 + rn() * 0.35, rn); }); colocar(I, extra[k].toc, 0.7, function (x, z) { toco(acc, T, x, I.top, z, 0.7 + rn() * 1.1, 0.33); }); }
    for (k in S.ilhas) { I = S.ilhas[k]; var nf = Math.round(I.r * 1.1); colocar(I, nf, 0.88, function (x, z) { flor(acc, T, x, I.top, z, rn); }); colocar(I, 3, 0.8, function (x, z) { arbusto(acc, T, x, I.top, z, rn); }); colocar(I, 2, 0.8, function (x, z) { pedra(acc, T, x, I.top + 0.2, z, 0.5 + rn() * 0.4, rn); }); }
    /* pontes e píer */
    S.pontes.forEach(function (B) { if (B.tipo === 'pier') pier(acc, T, B, o); else ponte(acc, T, B); });
    /* malha única */
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(acc.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(acc.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(acc.c, 3));
    g.computeBoundingSphere();
    var mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, metalness: 0 });
    var malha = new T.Mesh(g, mat); malha.name = 'hub-arquipelago'; malha.castShadow = true; malha.receiveShadow = true;
    var lg = lagoa(T, o); lg.name = 'hub-arquipelago-lagoa';
    API.cena.add(malha); API.cena.add(lg);
    S.malha = malha; S.lagoa = lg; S.triangulos = acc.p.length / 9; S.pronto = true;
    var t0 = performance.now(), mapa = lg.material.map;
    (function anima() { if (!document.hidden) { var t = (performance.now() - t0) / 1000; mapa.offset.set(t * 0.012, t * 0.008); } requestAnimationFrame(anima); })();
  }
  window.hubArquipelago = {
    info: function () { return { pronto: S.pronto, triangulos: S.triangulos, centro: CFG.centro, ilhas: Object.keys(S.ilhas), pier: S.pier || null, nivelOceano: S.o }; },
    ir: function () {   // depuração: leva o avatar ao início do píer
      var A = window.HUB_API; if (!S.pronto || !A) return false;
      A.avatar.position.set(S.pier.x0 + 1.5, S.pier.h0 + 0.2, S.pier.z0); return true;
    },
    remover: function () { if (S.malha) { window.HUB_API.cena.remove(S.malha); window.HUB_API.cena.remove(S.lagoa); S.pronto = false; } }
  };
  var tent = 0, iv = setInterval(function () {
    var A = window.HUB_API; tent++;
    if (A && A.cena && A.THREE && A.avatar && typeof A.altura === 'function') { clearInterval(iv); try { montar(A); } catch (e) { console.error('[HUB] Arquipélago falhou:', e); S.pronto = false; } }
    else if (tent > 240) clearInterval(iv);
  }, 250);
})();
