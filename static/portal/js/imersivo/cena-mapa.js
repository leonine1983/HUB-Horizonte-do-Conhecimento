// Mapa 3D dos reinos: dez ilhas ao redor da Capital do Horizonte, ligadas por caminhos luminosos. Selecionável.
import { ilhaBase, ilhaReino } from './reinos-props.js';

const damp = (a, b, k) => a + (b - a) * k;
const lamb = (THREE, c) => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
export const VISTA_GERAL = { pos: [0, 21, 25], alvo: [0, -0.5, 0.5] };

export function criarMapa(THREE, { reinos, caps }) {
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xdff3ff, 45, 120);
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 300); scene.add(new THREE.HemisphereLight(0xe4f6ff, 0xfff0cc, 2.1));
  const sol = new THREE.DirectionalLight(0xfff2d2, 2.3); sol.position.set(-12, 20, 14); scene.add(sol);
  const mar = new THREE.Mesh(new THREE.CircleGeometry(160, 40), new THREE.MeshBasicMaterial({ color: 0x74dbe9 })); mar.rotation.x = -Math.PI / 2; mar.position.y = -7; scene.add(mar);
  for (let i = 0; i < 7; i++) { const h = 14 + (i % 3) * 5, m = new THREE.Mesh(new THREE.ConeGeometry(9 + (i % 2) * 4, h, 6), lamb(THREE, [0xa9bff2, 0x93d6cf, 0xb9c8f7][i % 3])); m.position.set(-60 + i * 20, -7 + h / 2, -48 - (i % 2) * 8); scene.add(m); }

  // Capital do Horizonte (centro)
  const capital = new THREE.Group(); const ib = ilhaBase(THREE, { raio: 3.2, prof: 3.6, topo: '#8fe08a', rocha: '#bfa6c8', seed: 3 }); capital.add(ib);
  const keep = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.6, 1.5), lamb(THREE, '#fff1de')); keep.position.y = 1.3; capital.add(keep);
  const tt = new THREE.Mesh(new THREE.ConeGeometry(1.2, 1.5, 4), lamb(THREE, '#ff7f6b')); tt.rotation.y = Math.PI / 4; tt.position.y = 3.35; capital.add(tt);
  [[-1.8, -1.5], [1.8, -1.5], [-1.8, 1.5], [1.8, 1.5]].forEach(([x, z], i) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.46, 1.8, 8), lamb(THREE, '#fff6e8')); t.position.set(x, 0.9, z); capital.add(t); const c = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.9, 8), lamb(THREE, i % 2 ? '#27b5cc' : '#b69cff')); c.position.set(x, 2.25, z); capital.add(c); });
  const luz = new THREE.Mesh(new THREE.OctahedronGeometry(0.4, 0), new THREE.MeshBasicMaterial({ color: 0xfff1a8 })); luz.position.y = 5; luz.scale.y = 1.5; capital.add(luz);
  capital.userData.rotulo = 'Capital do Horizonte'; scene.add(capital);

  const ilhas = [], pick = [capital], N = reinos.length, A = 15.5, B = 9.6;
  reinos.forEach((r, i) => {
    const th = (i / N) * Math.PI * 2 - Math.PI / 2, g = ilhaReino(THREE, r, 2.5, 40 + i);
    g.position.set(Math.cos(th) * A, (i % 2) * 0.7, Math.sin(th) * B); g.rotation.y = -th; scene.add(g);
    g.userData.rotulo = `Reino ${r.nome}`; g.userData.id = r.id; g.userData.y0 = g.position.y; g.userData.f = i; g.userData.reino = r;
    g.traverse((o) => { const gi = o.userData && o.userData.gira; if (gi && gi.isObject3D) (g.userData.gira = g.userData.gira || []).push(gi); });
    ilhas.push(g); pick.push(g);
  });
  // caminhos luminosos (um InstancedMesh)
  const tiles = N * 9, im = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.34, 0.34, 0.1, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), tiles), M = new THREE.Matrix4(), C = new THREE.Color(); let n = 0;
  ilhas.forEach((g) => { for (let s = 1; s <= 9; s++) { const u = 0.2 + (s / 10) * 0.6; M.makeTranslation(g.position.x * u, 0.02 + g.position.y * u, g.position.z * u); im.setMatrixAt(n, M); im.setColorAt(n, C.set(g.userData.reino.cor).lerp(C.clone().set(0xffffff), 0.35)); n++; } });
  scene.add(im);
  const anel = new THREE.Mesh(new THREE.TorusGeometry(3.3, 0.12, 8, 40), new THREE.MeshBasicMaterial({ color: 0xffffff })); anel.rotation.x = Math.PI / 2; anel.visible = false; scene.add(anel);
  const nuvens = []; for (let i = 0; i < 7; i++) { const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 }); for (let k = 0; k < 4; k++) { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(1.2, 1), m); s.position.set((k - 1.5) * 1.5, 0, k % 2); s.scale.y = 0.6; g.add(s); } g.position.set(-45 + i * 15, -3 + (i % 3) * 2, -22 - (i % 2) * 14); scene.add(g); nuvens.push(g); }

  const alvoPos = new THREE.Vector3(...VISTA_GERAL.pos), alvoOl = new THREE.Vector3(...VISTA_GERAL.alvo), pos = alvoPos.clone(), ol = alvoOl.clone(), tmp = new THREE.Vector3();
  let sel = null, hover = null, W = 1, H = 1, px = 0, py = 0, ptx = 0, pty = 0; const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
  const ilhaDe = (id) => ilhas.find((g) => g.userData.id === id);

  return {
    scene, camera,
    aoRedimensionar(w, h) { W = w; H = h; camera.aspect = w / h; camera.fov = w / h < 1 ? 62 : 42; camera.updateProjectionMatrix(); },
    atualizar(t, dt) {
      const e = caps.reduzMov, k = e ? 1 : 1 - Math.exp(-dt * 2.6);
      px = damp(px, ptx, e ? 0 : 0.05); py = damp(py, pty, e ? 0 : 0.05);
      const retr = W / H < 1 ? 1.05 : 1;
      if (sel) { const p = sel.position; alvoPos.set(p.x * 0.55, p.y + 5.5, p.z + 11 + 3); alvoOl.set(p.x, p.y + 0.8, p.z); }
      else { alvoPos.set(VISTA_GERAL.pos[0], VISTA_GERAL.pos[1] * retr, VISTA_GERAL.pos[2] * retr); alvoOl.set(...VISTA_GERAL.alvo); }
      pos.lerp(alvoPos, k); ol.lerp(alvoOl, k); tmp.copy(pos); tmp.x += px * 1.6; tmp.y -= py * 0.8; camera.position.copy(tmp); camera.lookAt(ol);
      ilhas.forEach((g) => { const u = g.userData, s = g === sel ? 1.18 : g === hover ? 1.08 : 1; g.scale.setScalar(damp(g.scale.x, s, k)); if (!e) { g.position.y = u.y0 + Math.sin(t * 0.8 + u.f) * 0.25; if (u.gira) u.gira.forEach((o) => { o.rotation.z += dt * 0.8; }); } });
      if (sel) { anel.visible = true; anel.position.set(sel.position.x, sel.position.y + 0.15, sel.position.z); anel.scale.setScalar(1 + (e ? 0 : Math.sin(t * 3) * 0.04)); anel.material.color.set(sel.userData.reino.cor); } else anel.visible = false;
      if (!e) { luz.rotation.y = t; luz.position.y = 5 + Math.sin(t * 1.4) * 0.15; nuvens.forEach((c, i) => { c.position.x += dt * (0.3 + i * 0.05); if (c.position.x > 60) c.position.x = -60; }); }
    },
    apontar(nx, ny) { if (!caps.toque && !caps.reduzMov) { ptx = nx; pty = ny; } },
    /** Sonda o ponteiro: devolve {id, rotulo, x, y} do reino (ou capital) sob o cursor. */
    sondar(x, y) {
      v2.set((x / W) * 2 - 1, -(y / H) * 2 + 1); ray.setFromCamera(v2, camera);
      const hit = ray.intersectObjects(pick, true)[0]; let o = hit && hit.object; while (o && !pick.includes(o)) o = o.parent;
      hover = o && o !== capital ? o : null; if (!o) return null;
      const p = new THREE.Vector3(); o.getWorldPosition(p); p.y += 2.6; p.project(camera);
      return { id: o.userData.id || null, rotulo: o.userData.rotulo, x: ((p.x + 1) / 2) * W, y: ((1 - p.y) / 2) * H };
    },
    selecionar(id) { sel = id ? ilhaDe(id) || null : null; },
    limparHover() { hover = null; },
    dispose() {},
  };
}
