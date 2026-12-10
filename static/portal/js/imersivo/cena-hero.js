// Cena do Hero: "A chegada ao Horizonte". Uma só cena, cinco vistas de câmera (uma por slide do carrossel).
// Geometrias procedurais leves; nenhum arquivo externo; nada do mundo do jogo é carregado.
import { semente } from './nucleo.js';
import { ilhaBase, arvore, casa, ilhaReino } from './reinos-props.js';

export const VISTAS = [
  { pos: [0, 4.6, 28], alvo: [0, 1.9, 0], fov: 46 },         // 0 chegada
  { pos: [-1, 12.5, 32], alvo: [0, 3.6, -13], fov: 62 },     // 1 dez reinos
  { pos: [4.6, 3.4, 14], alvo: [0.6, 0.2, 2.2], fov: 46 },    // 2 personagens
  { pos: [-5.5, 5.6, 15], alvo: [-2.8, 0.9, 1.6], fov: 46 }, // 3 construção
  { pos: [0, 3.8, 18.5], alvo: [0, 3.6, 0], fov: 50 },       // 4 letras
];
const PALAVRA = 'APRENDER';
const rad = (g) => (g * Math.PI) / 180;
const damp = (a, b, k) => a + (b - a) * k;

function textura(THREE, w, h, desenhar) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  desenhar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const sprite = (THREE, cor, tam, op = 1) => {
  const tx = textura(THREE, 64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, cor); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthWrite: false, opacity: op })); s.scale.set(tam, tam, 1); return s;
};
const lamb = (THREE, cor, ex = {}) => new THREE.MeshLambertMaterial({ color: cor, flatShading: true, ...ex });

export function criarHero(THREE, { reinos, fragmentos, caps }) {
  const R = semente(2026);
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x3d3563, 40, 135);
  const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 400);
  scene.add(camera);
  scene.add(new THREE.HemisphereLight(0x9aa6e8, 0x3a2742, 1.7));
  const sol = new THREE.DirectionalLight(0xffb478, 2.3); sol.position.set(-10, 18, 14); scene.add(sol);

  const fundo = new THREE.Group(), meio = new THREE.Group(), frente = new THREE.Group();
  scene.add(fundo, meio, frente);
  const pickaveis = [];                       // grupos com userData.rotulo
  const animados = { arvores: [], gira: [], bob: [], tiles: [], nuvens: [], aves: [], criaturas: [], cacheirs: [] };
  const marcar = (obj, rotulo, acao) => { obj.userData.rotulo = rotulo; obj.userData.acao = acao; pickaveis.push(obj); };

  // ---- mar, montanhas ----
  const mar = new THREE.Mesh(new THREE.CircleGeometry(190, 48), new THREE.MeshBasicMaterial({ color: 0x1f3562 }));
  mar.rotation.x = -Math.PI / 2; mar.position.y = -19; fundo.add(mar);
  const corMont = [0x555a96, 0x47617c, 0x63639c, 0x4c6690, 0x6c5a92, 0x4a6c76, 0x555a96];
  for (let i = 0; i < 9; i++) {
    const h = 15 + R() * 14, rr = 10 + R() * 9;
    const m = new THREE.Mesh(new THREE.ConeGeometry(rr, h, 6 + (i % 2), 1), lamb(THREE, corMont[i % corMont.length]));
    m.position.set(-95 + i * 23 + R() * 8, -19 + h / 2, -78 - R() * 28);
    fundo.add(m);
    const neve = new THREE.Mesh(new THREE.ConeGeometry(rr * 0.3, h * 0.24, 6 + (i % 2)), lamb(THREE, 0xffffff)); neve.position.set(m.position.x, m.position.y + h * 0.38, m.position.z); fundo.add(neve);
  }

  // ---- ilha principal ----
  const ilha = ilhaBase(THREE, { raio: 6.6, prof: 7.5, topo: '#74d67e', rocha: '#c4a183', seg: 30, seed: 7 });
  meio.add(ilha);
  const praca = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.4, 0.12, 16), lamb(THREE, 0xfff4dc)); praca.position.y = 0.05; ilha.add(praca);
  const fonte = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.5, 0.35, 12), lamb(THREE, 0x9fe6f2)); fonte.position.y = 0.22; ilha.add(fonte);
  const telhados = ['#ff7f6b', '#27b5cc', '#ffc94a', '#b69cff', '#ff8fc2', '#34c28a', '#ff9a5c'];
  const paredes = ['#fff1d6', '#e8f8ff', '#fff6c9', '#ffe6f0'];
  const casas = [[-3.4, 1.8, 0.6], [-2.2, 3.4, 0.3], [-4.2, -0.6, 1.0], [2.6, 3.0, -0.3], [3.8, 0.8, -0.7], [-1.2, -3.2, 0.2], [2.2, -3.0, -0.4], [0.2, 4.4, 0.1]];
  casas.forEach(([x, z, rot], i) => ilha.add(casa(THREE, { x, z, w: 0.85 + R() * 0.3, parede: paredes[i % 4], telhado: telhados[i % telhados.length], rot })));
  for (let i = 0; i < 34; i++) {
    const a = R() * 6.283, d = 2 + R() * 4.2; const x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (casas.some(([cx, cz]) => Math.hypot(cx - x, cz - z) < 1.1) || Math.hypot(x, z) < 2.1) continue;
    const t = arvore(THREE, { x, z, h: 0.9 + R() * 0.9, tipo: R() > 0.45 ? 'pinho' : 'redonda', cor: ['#3fae5a', '#52c06b', '#8bd45a', '#ff9ec7'][i % 4 === 3 && R() > 0.5 ? 3 : i % 3] });
    ilha.add(t); animados.arvores.push(t);
  }

  // ---- caminho luminoso: da praça, pela borda, até o castelo ----
  const curva = new THREE.CatmullRomCurve3([
    [1.6, 0.06, 6.0], [-0.8, 0.06, 3.6], [1.0, 0.06, 1.3], [0, 0.06, -1.6], [-1.2, 0.06, -4.6], [-2.6, 0.9, -8.5], [-4.5, 2.6, -14], [-6, 5, -22], [-8, 7.2, -32], [-11, 8.8, -42], [-15, 9.6, -49],
  ].map((p) => new THREE.Vector3(...p)));
  curva.getSpacedPoints(34).forEach((p, i) => {
    const sobre = p.z > -6.6;
    const tile = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.12, 6), sobre ? lamb(THREE, 0xf2e3c4) : new THREE.MeshBasicMaterial({ color: 0xfff0a8 }));
    tile.position.copy(p); tile.rotation.y = i; (sobre ? ilha : meio).add(tile);
    if (!sobre) animados.tiles.push({ m: tile, y: p.y, f: i * 0.5 });
  });

  // ---- cachoeiras ----
  const texAgua = textura(THREE, 64, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    for (let i = 0; i < 14; i++) { const x = (i / 14) * w + R() * 3, y0 = R() * h; g.fillStyle = `rgba(255,255,255,${0.55 + R() * 0.4})`; g.fillRect(x, y0, 2 + R() * 3, 60 + R() * 120); g.fillRect(x, y0 - h, 2 + R() * 3, 60 + R() * 120); }
    g.fillStyle = 'rgba(190,240,255,.35)'; g.fillRect(0, 0, w, h);
  });
  texAgua.wrapS = texAgua.wrapT = THREE.RepeatWrapping; texAgua.repeat.set(1, 3);
  const cachoeira = (px, pz, ry, larg = 1.3, alt = 17, pai = meio) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(larg, alt), new THREE.MeshBasicMaterial({ map: texAgua, transparent: true, opacity: 0.88, side: THREE.DoubleSide, depthWrite: false }));
    m.position.set(px, -alt / 2, pz); m.rotation.y = ry; pai.add(m);
    const nev = sprite(THREE, 'rgba(255,255,255,.95)', 4.2, 0.8); nev.position.set(px, -alt + 0.4, pz); pai.add(nev);
  };
  cachoeira(6.35, 0.6, Math.PI / 2); cachoeira(-5.6, -3.4, Math.PI / 2.6, 1.1);
  const ofsT = () => { texAgua.offset.y -= 0.012; };

  // ---- Luz do Horizonte + sete fragmentos ----
  const luz = new THREE.Group(); luz.position.set(0, 4.6, -0.8); meio.add(luz);
  const cristal = new THREE.Mesh(new THREE.OctahedronGeometry(0.85, 0), new THREE.MeshBasicMaterial({ color: 0xfff1a8 })); cristal.scale.y = 1.55; luz.add(cristal);
  luz.add(sprite(THREE, 'rgba(255,236,150,.95)', 6.5, 0.85));
  marcar(luz, 'A Luz do Horizonte', 'historia');
  const frags = fragmentos.map((f, i) => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 0), new THREE.MeshBasicMaterial({ color: f.cor })));
    g.add(sprite(THREE, f.cor, 1.5, 0.7));
    luz.add(g); marcar(g, f.nome, 'historia'); g.userData.fase = (i / fragmentos.length) * 6.283; return g;
  });

  // ---- vila: criaturinhas ----
  [['#ff9a7a', 1.6, 4.6], ['#7fe0b4', -0.7, 5.4], ['#c8a8ff', 3.3, 4.9]].forEach(([cor, x, z], i) => {
    const g = new THREE.Group(); g.position.set(x, 0.3, z);
    const corpo = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 8), lamb(THREE, cor)); corpo.scale.y = 0.85; g.add(corpo);
    [-1, 1].forEach((s) => { const o = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff })); o.position.set(0.1 * s, 0.07, 0.25); g.add(o);
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.038, 6, 5), new THREE.MeshBasicMaterial({ color: 0x15304f })); p.position.set(0.1 * s, 0.07, 0.31); g.add(p);
      const e = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 5), lamb(THREE, cor)); e.position.set(0.18 * s, 0.3, 0); e.rotation.z = -0.4 * s; g.add(e); });
    ilha.add(g); marcar(g, 'Criaturinha curiosa'); animados.criaturas.push({ g, fase: i * 1.3, y0: 0.3 });
  });

  // ---- castelo distante ----
  const ilhaCastelo = ilhaBase(THREE, { raio: 6.4, prof: 7, topo: '#8fe08a', rocha: '#bfa6c8', seed: 11 }); ilhaCastelo.position.set(-16, 9, -54); fundo.add(ilhaCastelo);
  const cor = (c) => lamb(THREE, c);
  const keep = new THREE.Mesh(new THREE.BoxGeometry(2.6, 4.6, 2.6), cor('#fff1de')); keep.position.y = 2.3; ilhaCastelo.add(keep);
  const tKeep = new THREE.Mesh(new THREE.ConeGeometry(2.1, 2.6, 4), cor('#ff7f6b')); tKeep.rotation.y = Math.PI / 4; tKeep.position.y = 5.9; ilhaCastelo.add(tKeep);
  [[-2.8, -2.4], [2.8, -2.4], [-2.8, 2.4], [2.8, 2.4]].forEach(([x, z], i) => {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.85, 3.4, 8), cor('#fff6e8')); t.position.set(x, 1.7, z); ilhaCastelo.add(t);
    const c = new THREE.Mesh(new THREE.ConeGeometry(1.0, 1.7, 8), cor(i % 2 ? '#27b5cc' : '#b69cff')); c.position.set(x, 4.2, z); ilhaCastelo.add(c);
  });
  [[0, -2.4, 5.6, 0.7], [0, 2.4, 5.6, 0.7], [-2.8, 0, 0.7, 4.8], [2.8, 0, 0.7, 4.8]].forEach(([x, z, w, d]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, 1.5, d), cor('#f7e6cd')); m.position.set(x, 0.75, z); ilhaCastelo.add(m); });
  cachoeira(5.6, 1, Math.PI / 2, 1.5, 22, ilhaCastelo);
  const luzCastelo = sprite(THREE, 'rgba(255,236,170,.9)', 16, 0.55); luzCastelo.position.set(-16, 12, -54); fundo.add(luzCastelo);

  // ---- ilhas dos dez reinos (arco) ----
  const ys = [4, 7.5, 3, 8.5, 5, 9.5, 4.5, 8, 3.5, 6.5];
  const tam = [2.1, 1.8, 2.2, 2.0, 2.3, 1.9, 2.1, 2.0, 1.9, 2.2];
  const ilhasReino = reinos.map((rn, i) => {
    const th = rad(14) + (i * rad(152)) / 9;
    const g = ilhaReino(THREE, rn, tam[i], 20 + i);
    g.position.set(Math.cos(th) * 25, ys[i], -5 - Math.sin(th) * 24);
    g.rotation.y = -th + Math.PI / 2;
    meio.add(g); marcar(g, `Reino ${rn.nome}`, 'reino-' + rn.id);
    animados.bob.push({ g, y: g.position.y, f: i * 0.9, a: 0.28 });
    g.traverse((o) => { const gi = o.userData && o.userData.gira; if (gi && gi.isObject3D) animados.gira.push(gi); });
    return g;
  });
  // pequenas ilhas de apoio (primeiro plano / construção)
  const apoio = [[-10.5, 0.4, 2.6, 1.5, 31], [11, -1.2, 7, 1.3, 33], [-14, 2.6, -7, 1.2, 35], [14.5, 1.6, -4, 1.4, 37]];
  apoio.forEach(([x, y, z, r, s], i) => {
    const g = ilhaBase(THREE, { raio: r, prof: r * 1.6, topo: '#7fd98a', seed: s }); g.position.set(x, y, z);
    g.add(arvore(THREE, { x: 0.2, z: 0, h: 1.2, cor: i % 2 ? '#52c06b' : '#ff9ec7', tipo: i % 2 ? 'pinho' : 'redonda' }));
    (i === 0 ? meio : frente).add(g); animados.bob.push({ g, y, f: i * 1.7, a: 0.2 });
  });

  // ---- construção (vista 3): ponte de tábuas + torre de blocos ----
  const tabuas = [];
  for (let i = 0; i < 9; i++) {
    const t = i / 8, m = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.12, 1.5), lamb(THREE, i % 2 ? 0xd9a066 : 0xe8b57a));
    m.position.set(-6.3 - t * 3.6, 0.04 + t * 0.4, 1.9 + t * 0.7); m.rotation.y = 1.45; meio.add(m); tabuas.push(m);
  }
  const blocos = ['#ff7f6b', '#ffd86b', '#7fd3ff', '#b69cff'].map((c, i) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.7), lamb(THREE, c)); b.position.set(-3.7, 0.35 + i * 0.7, 3.3); b.rotation.y = i * 0.3; ilha.add(b); return b;
  });
  const caixas = [[-4.9, 3.6], [-5.5, 3.0]].map(([x, z]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.6), lamb(THREE, 0xc98a52)); m.position.set(x, 0.3, z); ilha.add(m); return m; });
  let construcao = 99;

  // ---- letras mágicas (vista 4) ----
  const cores = ['#ff8fc2', '#ffd86b', '#7fd3ff', '#b69cff', '#7fe0b4', '#ff9a7a'];
  const cacheLetra = {};
  const letras = [...PALAVRA].map((ch, i) => {
    cacheLetra[ch + (i % 6)] = cacheLetra[ch + (i % 6)] || textura(THREE, 128, 128, (g) => {
      g.fillStyle = cores[i % 6]; g.fillRect(0, 0, 128, 128); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(8, 8, 112, 112);
      g.font = '900 88px ui-rounded, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(13,43,73,.25)'; g.fillText(ch, 66, 72); g.fillStyle = '#fff'; g.fillText(ch, 64, 68);
    });
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.95), new THREE.MeshLambertMaterial({ map: cacheLetra[ch + (i % 6)] }));
    const a = (i / PALAVRA.length) * 6.283; m.userData = { a, r: 8.5 + (i % 3) * 1.2, y: 2.5 + (i % 4) * 1.1, x: (i - (PALAVRA.length - 1) / 2) * 1.2 };
    m.scale.setScalar(0.001); frente.add(m); return m;
  });

  // ---- nuvens ----
  const matNuvem = (op) => new THREE.MeshBasicMaterial({ color: 0x8d7fb0, transparent: true, opacity: op * 0.55 });
  const nuvem = (op) => { const g = new THREE.Group(); const m = matNuvem(op);
    for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(1 + R() * 0.8, 1), m); s.position.set((i - 2) * 1.4, R() * 0.5, R() - 0.5); s.scale.y = 0.62; g.add(s); } return g; };
  const nNuv = caps.fraco ? 8 : 14;
  for (let i = 0; i < nNuv; i++) { const n = nuvem(0.92); const z = -75 + R() * 60; n.position.set(-70 + R() * 140, -8 + R() * 24, z); n.scale.setScalar(1.2 + R() * 1.8); fundo.add(n); animados.nuvens.push({ n, v: 0.25 + R() * 0.5 }); }
  const varreduras = [nuvem(0.9), nuvem(0.9)];
  varreduras.forEach((n, i) => { n.scale.setScalar(2.2 + i); n.visible = false; camera.add(n); });
  let varr = 2;

  // ---- pássaros ----
  const geoAsa = new THREE.BufferGeometry(); geoAsa.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0.5, 0, -0.14, 0, 0, -0.34], 3));
  const matAve = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
  const nAves = caps.fraco ? 4 : 8;
  for (let i = 0; i < nAves; i++) {
    const g = new THREE.Group(), a1 = new THREE.Mesh(geoAsa, matAve), a2 = new THREE.Mesh(geoAsa, matAve); a2.scale.x = -1; g.add(a1, a2);
    g.scale.setScalar(0.9 + R() * 0.5); (i % 2 ? frente : meio).add(g);
    animados.aves.push({ g, a1, a2, r: 10 + R() * 13, y: 3 + R() * 7, v: (0.14 + R() * 0.14) * (i % 2 ? 1 : -1), ph: R() * 6.28, cy: -6 + R() * 2 });
  }

  // ---- partículas de luz ----
  const nP = caps.fraco ? 70 : 150;
  const pos = new Float32Array(nP * 3), col = new Float32Array(nP * 3), ct = new THREE.Color();
  const pCores = ['#ffe28a', '#ffffff', '#ffb3d4', '#aee9ff'];
  for (let i = 0; i < nP; i++) { pos.set([(R() - 0.5) * 56, -3 + R() * 17, -28 + R() * 40], i * 3); ct.set(pCores[i % 4]); col.set([ct.r, ct.g, ct.b], i * 3); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); pg.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const pts = new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.42, map: textura(THREE, 32, 32, (g) => { const r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, '#fff'); r.addColorStop(0.5, 'rgba(255,255,255,.6)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); }), vertexColors: true, transparent: true, depthWrite: false, opacity: 0.95 }));
  frente.add(pts);

  // ---- câmera, vistas, ponteiro ----
  let vista = 0, vistaEm = 0, tAtual = 0;
  const camPos = new THREE.Vector3(...VISTAS[0].pos), camAlvo = new THREE.Vector3(...VISTAS[0].alvo); let camFov = VISTAS[0].fov;
  const alvoV = new THREE.Vector3(), olhar = new THREE.Vector3();
  const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  let W = 1, H = 1, hover = null, escPal = 1;
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();

  function aplicarProjecao() {
    const asp = W / H, base = camFov;
    let f = base;
    if (asp < 1.2) f = Math.min(78, 2 * (180 / Math.PI) * Math.atan(Math.tan(rad(base) / 2) * (1.2 / asp)));
    escPal = Math.min(1, Math.max(0.58, asp / 1.2));
    camera.fov = f; camera.aspect = asp;
    if (asp > 1.15) camera.setViewOffset(W, H, -W * 0.19, 0, W, H);      // texto à esquerda, cena à direita
    else camera.setViewOffset(W, H, 0, -H * 0.09, W, H);
    camera.updateProjectionMatrix();
  }

  function atualizar(t, dt) {
    tAtual = t;
    const estatico = caps.reduzMov;
    const k = estatico ? 1 : 1 - Math.exp(-dt * 2.4);
    const v = VISTAS[vista];
    ptr.x = damp(ptr.x, ptr.tx, estatico ? 0 : 1 - Math.exp(-dt * 3)); ptr.y = damp(ptr.y, ptr.ty, estatico ? 0 : 1 - Math.exp(-dt * 3));
    alvoV.set(v.pos[0] + ptr.x * 1.9, v.pos[1] - ptr.y * 0.9, v.pos[2]);
    camPos.lerp(alvoV, k);
    olhar.set(v.alvo[0] + ptr.x * 0.5, v.alvo[1], v.alvo[2]); camAlvo.lerp(olhar, k);
    const fovAnt = camFov; camFov = damp(camFov, v.fov, k); if (Math.abs(camFov - fovAnt) > 1e-4) aplicarProjecao();
    camera.position.copy(camPos); camera.lookAt(camAlvo);
    fundo.position.x = -ptr.x * 1.2; frente.position.x = ptr.x * 0.8;

    if (!estatico) {
      ofsT();
      animados.arvores.forEach((a, i) => { a.userData.copa.rotation.z = Math.sin(t * 1.3 + i) * 0.06; a.userData.copa.rotation.x = Math.cos(t * 1.1 + i * 0.7) * 0.04; });
      animados.bob.forEach((b) => { b.g.position.y = b.y + Math.sin(t * 0.7 + b.f) * b.a; });
      animados.gira.forEach((g) => { g.rotation.z += dt * 0.8; });
      animados.tiles.forEach((o) => { o.m.position.y = o.y + Math.sin(t * 1.6 + o.f) * 0.12; });
      animados.nuvens.forEach((c) => { c.n.position.x += c.v * dt; if (c.n.position.x > 75) c.n.position.x = -75; });
      animados.aves.forEach((a) => { const ang = t * a.v + a.ph; a.g.position.set(Math.cos(ang) * a.r, a.y + Math.sin(t * 0.8 + a.ph), Math.sin(ang) * a.r * 0.8 - 6); a.g.rotation.y = -ang + (a.v > 0 ? 0 : Math.PI); const f = Math.sin(t * 9 + a.ph) * 0.7; a.a1.rotation.z = f; a.a2.rotation.z = -f; });
      const p = pg.attributes.position; for (let i = 0; i < nP; i++) { let y = p.getY(i) + dt * (0.25 + (i % 5) * 0.07); if (y > 15) y = -3; p.setY(i, y); p.setX(i, p.getX(i) + Math.sin(t * 0.5 + i) * dt * 0.15); } p.needsUpdate = true;
      animados.criaturas.forEach((c, i) => { const hop = Math.abs(Math.sin(t * (hover === c.g ? 5 : 2.2) + c.fase)); c.g.position.y = c.y0 + hop * (hover === c.g ? 0.5 : 0.22); c.g.rotation.y = Math.sin(t * 0.8 + i) * 0.6 + 0.3; });
      cristal.rotation.y = t * 0.9; luz.position.y = 4.6 + Math.sin(t * 1.2) * 0.22;
      frags.forEach((g) => { const a = t * 0.55 + g.userData.fase; g.position.set(Math.cos(a) * 2.7, Math.sin(t * 1.4 + g.userData.fase) * 0.4 + 0.2, Math.sin(a) * 2.7); g.rotation.y = t * 2; const s = hover === g ? 1.6 : 1; g.scale.setScalar(damp(g.scale.x, s, 0.15)); });
      luz.scale.setScalar(damp(luz.scale.x, hover === luz ? 1.12 : 1, 0.15));
    }
    // letras: dispersas em órbita ou formando a palavra (vista 4)
    const formar = vista === 4; const kd = estatico ? 1 : 1 - Math.exp(-dt * 3.2);
    letras.forEach((m, i) => {
      const u = m.userData; const alvoS = formar ? escPal : 0; m.scale.setScalar(Math.max(0.001, damp(m.scale.x, alvoS, kd)));
      const orb = tAtual * 0.25 + u.a; const ox = Math.cos(orb) * u.r, oz = Math.sin(orb) * u.r - 4, oy = u.y + Math.sin(tAtual + i) * 0.4;
      const px = formar ? u.x * escPal : ox, py = formar ? 2.7 + Math.sin(tAtual * 1.6 + i * 0.7) * 0.18 : oy, pz = formar ? 8 : oz;
      m.position.x = damp(m.position.x, px, kd); m.position.y = damp(m.position.y, py, kd); m.position.z = damp(m.position.z, pz, kd);
      m.rotation.y = formar ? damp(m.rotation.y % 6.283, 0, kd) : tAtual * 0.6 + i; m.rotation.x = formar ? damp(m.rotation.x, 0, kd) : Math.sin(tAtual + i) * 0.3;
    });
    // construção: tábuas e blocos surgem em sequência ao entrar na vista 3
    construcao = vista === 3 ? (estatico ? 99 : construcao + dt * 2.4) : construcao;
    tabuas.forEach((m, i) => { const s = Math.min(1, Math.max(0, construcao - i * 0.7)); m.scale.setScalar(Math.max(0.001, s)); });
    blocos.forEach((m, i) => { const s = Math.min(1, Math.max(0, construcao - 6.5 - i * 0.7)); m.scale.setScalar(Math.max(0.001, s)); });
    caixas.forEach((m) => m.scale.setScalar(1));
    // nuvem que atravessa a tela na troca de vista
    if (varr < 1) {
      varr = estatico ? 1 : varr + dt * 0.85;
      varreduras.forEach((n, i) => { n.visible = varr < 1; const p = Math.min(1, varr); n.position.set(-22 + p * 44 + i * 6, -1.8 + i * 2.4, -9 - i * 2); });
      if (varr >= 1) varreduras.forEach((n) => (n.visible = false));
    }
  }

  return {
    scene, camera, atualizar,
    aoRedimensionar(w, h) { W = w; H = h; aplicarProjecao(); },
    definirVista(i) {
      if (i === vista || !VISTAS[i]) return;
      vista = i; vistaEm = tAtual; if (i === 3) construcao = 0; if (!caps.reduzMov) varr = 0;
    },
    apontar(nx, ny) { if (!caps.reduzMov && !caps.toque) { ptr.tx = nx; ptr.ty = ny; } },
    /** Retorna {rotulo, acao, x, y} do objeto interativo sob o ponteiro (coords em px do canvas). */
    sondar(px, py) {
      v2.set((px / W) * 2 - 1, -(py / H) * 2 + 1); ray.setFromCamera(v2, camera);
      const hit = ray.intersectObjects(pickaveis, true)[0]; let alvo = null;
      if (hit) { let o = hit.object; while (o && !pickaveis.includes(o)) o = o.parent; alvo = o; }
      hover = alvo;
      if (!alvo) return null;
      const p = new THREE.Vector3(); alvo.getWorldPosition(p); p.project(camera);
      return { rotulo: alvo.userData.rotulo, acao: alvo.userData.acao, x: ((p.x + 1) / 2) * W, y: ((1 - p.y) / 2) * H };
    },
    limparHover() { hover = null; },
    dispose() { texAgua.dispose(); Object.values(cacheLetra).forEach((t) => t.dispose()); },
  };
}
