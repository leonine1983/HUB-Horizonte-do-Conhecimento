// Ilhas flutuantes e identidade 3D de cada reino (geometria procedural leve, sem arquivos externos).
// Usado pelo Hero (etapa 4) e pelo mapa 3D interativo (etapa 5).
import { semente } from './nucleo.js';

const mat = (THREE, cor, extra = {}) => new THREE.MeshLambertMaterial({ color: cor, flatShading: true, ...extra });

/** Disco irregular de terreno + rocha pendente. Retorna grupo; y=0 é o topo. */
export function ilhaBase(THREE, { raio = 3, prof = 3, topo = '#6fd07a', rocha = '#b79a7e', seg = 22, seed = 1 }) {
  const r = semente(seed), g = new THREE.Group();
  const ruido = (a) => 1 + 0.1 * Math.sin(a * 3 + seed) + 0.07 * Math.sin(a * 5 + seed * 2);
  const cima = new THREE.CylinderGeometry(raio, raio * 0.94, 0.7, seg, 1);
  const p = cima.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), k = ruido(Math.atan2(z, x)); p.setX(i, x * k); p.setZ(i, z * k); }
  cima.computeVertexNormals();
  const t = new THREE.Mesh(cima, mat(THREE, topo)); t.position.y = -0.35; g.add(t);
  const baixo = new THREE.ConeGeometry(raio * 0.94, prof, 10, 3, true);
  const q = baixo.attributes.position;
  for (let i = 0; i < q.count; i++) { const f = 0.88 + r() * 0.24; q.setX(i, q.getX(i) * f); q.setZ(i, q.getZ(i) * f); q.setY(i, q.getY(i) + (r() - 0.5) * 0.35); }
  baixo.computeVertexNormals();
  const b = new THREE.Mesh(baixo, mat(THREE, rocha, { side: THREE.DoubleSide })); b.rotation.x = Math.PI; b.position.y = -0.7 - prof / 2; g.add(b);
  g.userData.raio = raio;
  return g;
}

export function arvore(THREE, { x = 0, z = 0, h = 1, cor = '#3fae5a', tipo = 'pinho', y = 0 }) {
  const g = new THREE.Group(); g.position.set(x, y, z);
  const tronco = new THREE.Mesh(new THREE.CylinderGeometry(0.07 * h, 0.1 * h, 0.5 * h, 5), mat(THREE, '#8a5a3c')); tronco.position.y = 0.25 * h; g.add(tronco);
  const copa = new THREE.Group(); copa.position.y = 0.5 * h; g.add(copa);
  if (tipo === 'pinho') {
    for (let i = 0; i < 2; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry((0.42 - i * 0.12) * h, 0.7 * h, 7), mat(THREE, cor)); c.position.y = 0.3 * h + i * 0.38 * h; copa.add(c); }
  } else {
    const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42 * h, 0), mat(THREE, cor)); s.position.y = 0.35 * h; copa.add(s);
  }
  g.userData.copa = copa;
  return g;
}

export function casa(THREE, { x = 0, z = 0, w = 0.9, parede = '#fff1d6', telhado = '#ff7f6b', rot = 0 }) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot;
  const corpo = new THREE.Mesh(new THREE.BoxGeometry(w, w * 0.7, w), mat(THREE, parede)); corpo.position.y = w * 0.35; g.add(corpo);
  const t = new THREE.Mesh(new THREE.ConeGeometry(w * 0.85, w * 0.6, 4), mat(THREE, telhado)); t.rotation.y = Math.PI / 4; t.position.y = w * 0.7 + w * 0.3; g.add(t);
  const porta = new THREE.Mesh(new THREE.BoxGeometry(w * 0.22, w * 0.38, 0.03), mat(THREE, '#7a4f3a')); porta.position.set(0, w * 0.19, w * 0.51); g.add(porta);
  return g;
}

/** Elemento de identidade de cada reino sobre a ilha (topo em y=0). */
export function propReino(THREE, id, raio = 2) {
  const g = new THREE.Group(), r = semente(id.length * 97 + id.charCodeAt(0));
  const add = (o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); g.add(o); return o; };
  switch (id) {
    case 'arvores':
      for (let i = 0; i < 7; i++) { const a = r() * 6.28, d = r() * raio * 0.7; g.add(arvore(THREE, { x: Math.cos(a) * d, z: Math.sin(a) * d, h: 1.1 + r() * 1.1, cor: i % 3 ? '#3fae5a' : '#6fd07a', tipo: i % 2 ? 'redonda' : 'pinho' })); }
      break;
    case 'vulcanico': {
      add(new THREE.Mesh(new THREE.ConeGeometry(raio * 0.6, 1.9, 9, 2, true), mat(THREE, '#8a5648', { side: THREE.DoubleSide })), 0, 0.95, 0);
      add(new THREE.Mesh(new THREE.SphereGeometry(raio * 0.2, 8, 6), new THREE.MeshBasicMaterial({ color: '#ff8a3d' })), 0, 1.85, 0);
      for (let i = 0; i < 3; i++) add(new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), new THREE.MeshBasicMaterial({ color: '#ffb066' })), -0.9 + i * 0.9, 0.2, raio * 0.55);
      break; }
    case 'gelo':
      for (let i = 0; i < 6; i++) { const c = add(new THREE.Mesh(new THREE.ConeGeometry(0.3 + r() * 0.2, 1.2 + r() * 1.5, 5), mat(THREE, i % 2 ? '#d9f6ff' : '#8fdcff', { transparent: true, opacity: 0.92 })), (r() - 0.5) * raio, 0.7, (r() - 0.5) * raio); c.rotation.z = (r() - 0.5) * 0.4; }
      break;
    case 'deserto':
      add(new THREE.Mesh(new THREE.SphereGeometry(raio * 0.8, 10, 6, 0, 6.3, 0, 1.2), mat(THREE, '#f0b94a')), -0.4, -0.2, 0);
      add(new THREE.Mesh(new THREE.ConeGeometry(0.8, 1.2, 4), mat(THREE, '#f5d58a')), 0.6, 0.55, 0.4).rotation.y = 0.7;
      add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.9, 5), mat(THREE, '#8a5a3c')), -1.0, 0.45, 0.7);
      add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.35, 0), mat(THREE, '#34c28a')), -1.0, 1.0, 0.7);
      break;
    case 'submarino':
      add(new THREE.Mesh(new THREE.CylinderGeometry(raio * 0.85, raio * 0.85, 0.18, 20), new THREE.MeshLambertMaterial({ color: '#2fc7dd', transparent: true, opacity: 0.85 })), 0, 0.06, 0);
      for (let i = 0; i < 6; i++) add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.2 + r() * 0.2, 0), mat(THREE, ['#ff8fa8', '#ffb066', '#ff7f6b'][i % 3])), (r() - 0.5) * raio * 1.2, 0.25, (r() - 0.5) * raio * 1.2);
      for (let i = 0; i < 5; i++) add(new THREE.Mesh(new THREE.SphereGeometry(0.13 + r() * 0.12, 8, 6), new THREE.MeshBasicMaterial({ color: '#e8fcff', transparent: true, opacity: 0.8 })), (r() - 0.5) * raio, 0.8 + r() * 1.2, (r() - 0.5) * raio);
      break;
    case 'celeste':
      for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.4 - i * 0.07, 0.3, 0.25, 8), mat(THREE, '#7fdc8a')); add(m, -0.9 + i * 0.9, 0.3 + i * 0.5, (i - 1) * 0.4); }
      add(new THREE.Mesh(new THREE.TorusGeometry(raio * 0.7, 0.05, 6, 24), new THREE.MeshBasicMaterial({ color: '#fff' })), 0, 1.3, 0).rotation.x = Math.PI / 2;
      break;
    case 'letras':
      for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.55), mat(THREE, ['#ff8fc2', '#ffd86b', '#7fd3ff', '#b69cff'][i])); add(m, -1 + i * 0.7, 0.3 + (i % 2) * 0.7, (i - 1.5) * 0.25).rotation.set(0.2 * i, 0.5 * i, 0); }
      add(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.5, 1.7, 8), mat(THREE, '#fff1d6')), 0.9, 0.85, -0.7);
      add(new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.7, 8), mat(THREE, '#ff8fc2')), 0.9, 2.0, -0.7);
      break;
    case 'ruinas':
      for (let i = 0; i < 4; i++) add(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 1.1 + (i % 2) * 0.6, 7), mat(THREE, '#d8cbb0')), -1.1 + i * 0.75, 0.6, (i % 2) * 0.5 - 0.2);
      add(new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.22, 0.6), mat(THREE, '#cdbd9c')), -0.35, 1.35, 0.1);
      break;
    case 'inventores': {
      const eng = add(new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.3, 12), mat(THREE, '#8aa0d6')), 0, 0.5, 0); eng.rotation.x = Math.PI / 2; eng.userData.gira = 1;
      for (let i = 0; i < 8; i++) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.3), mat(THREE, '#8aa0d6')); const a = (i / 8) * 6.283; d.position.set(Math.cos(a) * 1.0, 0, Math.sin(a) * 1.0); eng.add(d); }
      add(new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.5, 0.9), mat(THREE, '#ffb04a')), 1.2, 0.25, 0.4);
      g.userData.gira = eng; break; }
    case 'seres':
      for (let i = 0; i < 5; i++) { const h = 0.5 + r() * 0.6; add(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, h, 6), mat(THREE, '#fff3dd')), (r() - 0.5) * raio * 1.2, h / 2, (r() - 0.5) * raio * 1.2); const x = g.children[g.children.length - 1]; const ch = new THREE.Mesh(new THREE.SphereGeometry(0.4, 8, 5, 0, 6.3, 0, 1.6), mat(THREE, ['#c58cf2', '#ff8fc2', '#7fd3ff'][i % 3])); ch.position.y = h / 2; x.add(ch); }
      break;
    default: break;
  }
  return g;
}

/** Ilha completa de um reino. */
export function ilhaReino(THREE, reino, raio = 2.2, seed = 1) {
  const topos = { arvores: '#6fd07a', vulcanico: '#7c5a50', gelo: '#e8f8ff', deserto: '#f3d58a', submarino: '#58d0e0', celeste: '#bfe9ff', letras: '#ffd1e6', ruinas: '#b9d6a0', inventores: '#c3cff0', seres: '#d9b8f5' };
  const g = ilhaBase(THREE, { raio, prof: raio * 1.2, topo: topos[reino.id] || reino.cor, rocha: '#b79a7e', seed });
  g.add(propReino(THREE, reino.id, raio));
  g.userData.reino = reino;
  return g;
}
