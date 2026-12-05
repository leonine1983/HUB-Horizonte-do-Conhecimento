// Palco da Lenda: a Luz do Horizonte e os Sete Fragmentos (clicáveis). Demonstração visual do mito.
import { ilhaBase } from './reinos-props.js';

const damp = (a, b, k) => a + (b - a) * k;
function brilho(THREE, cor, tam, op) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, cor); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, opacity: op })); s.scale.set(tam, tam, 1); return s;
}

export function criarLenda(THREE, { fragmentos, caps }) {
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xe4f6ff, 18, 40);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100); camera.position.set(0, 2.4, 14);
  scene.add(new THREE.HemisphereLight(0xe4f6ff, 0xfff0cc, 2.2)); const sol = new THREE.DirectionalLight(0xfff2d2, 2); sol.position.set(-6, 10, 8); scene.add(sol);
  const base = ilhaBase(THREE, { raio: 3.2, prof: 3.6, topo: '#8fe6a0', seed: 5 }); base.position.y = -3.4; scene.add(base);
  const luz = new THREE.Group(); scene.add(luz);
  const cristal = new THREE.Mesh(new THREE.OctahedronGeometry(0.9, 0), new THREE.MeshBasicMaterial({ color: 0xfff1a8 })); cristal.scale.y = 1.6; luz.add(cristal);
  const halo = brilho(THREE, 'rgba(255,236,150,.95)', 5, 0.7); luz.add(halo);
  const frags = fragmentos.map((f, i) => {
    const g = new THREE.Group(), m = new THREE.Mesh(new THREE.OctahedronGeometry(0.5, 0), new THREE.MeshBasicMaterial({ color: f.cor })); m.scale.y = 1.4; g.add(m);
    g.add(brilho(THREE, f.cor, 2.4, 0.8)); g.userData = { n: f.n, fase: (i / fragmentos.length) * Math.PI * 2, i }; luz.add(g); return g;
  });
  const brilhos = []; for (let i = 0; i < 40; i++) { const s = brilho(THREE, 'rgba(255,255,255,.9)', 0.25 + (i % 4) * 0.08, 0.8); s.position.set((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 7, (Math.random() - 0.5) * 6 - 2); brilhos.push(s); scene.add(s); }
  const nomes = fragmentos.map((f) => f.nome);
  let reunido = false, sel = -1, hover = -1, W = 1, H = 1, px = 0, py = 0, ptx = 0, pty = 0;
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();

  return {
    scene, camera,
    aoRedimensionar(w, h) { W = w; H = h; camera.aspect = w / h; camera.fov = w / h < 1 ? 58 : 40; camera.updateProjectionMatrix(); },
    atualizar(t, dt) {
      const e = caps.reduzMov, k = e ? 1 : 1 - Math.exp(-dt * 3);
      px = damp(px, ptx, e ? 0 : 0.05); py = damp(py, pty, e ? 0 : 0.05);
      camera.position.set(px * 1.5, 2.4 - py * 0.6, 14); camera.lookAt(0, 0.2, 0);
      const raio = reunido ? 0.0 : 4.3;
      frags.forEach((g) => {
        const u = g.userData, a = (e ? 0 : t * 0.35) + u.fase, r = damp(g.userData.r ?? 4.3, raio, k); u.r = r;
        g.position.set(Math.cos(a) * r, Math.sin(e ? u.fase : t * 1.3 + u.fase) * 0.45, Math.sin(a) * r * 0.55);
        g.rotation.y = e ? 0 : t * 1.8;
        const alvo = reunido ? 0.001 : (u.i === sel ? 1.9 : u.i === hover ? 1.45 : 1);
        g.scale.setScalar(damp(g.scale.x, alvo, k));
      });
      const crescer = reunido ? 1.45 : 1 + Math.sin(t * 2) * 0.03; luz.scale.setScalar(damp(luz.scale.x, e ? 1 : crescer, k));
      halo.scale.setScalar(damp(halo.scale.x, reunido ? 9 : 5, k)); cristal.rotation.y = e ? 0 : t * 0.8;
      luz.position.y = e ? 0 : Math.sin(t * 1.1) * 0.2;
      if (!e) brilhos.forEach((s, i) => { s.position.y += dt * 0.15; if (s.position.y > 4) s.position.y = -4; s.material.opacity = 0.5 + Math.sin(t * 2 + i) * 0.4; });
    },
    apontar(nx, ny) { if (!caps.toque && !caps.reduzMov) { ptx = nx; pty = ny; } },
    sondar(x, y) {
      v2.set((x / W) * 2 - 1, -(y / H) * 2 + 1); ray.setFromCamera(v2, camera);
      const hit = ray.intersectObjects(frags, true)[0]; let o = hit && hit.object; while (o && !frags.includes(o)) o = o.parent;
      hover = o ? o.userData.i : -1; if (!o) return null;
      const p = new THREE.Vector3(); o.getWorldPosition(p); p.y += 0.9; p.project(camera);
      return { n: o.userData.n, rotulo: nomes[o.userData.i], x: ((p.x + 1) / 2) * W, y: ((1 - p.y) / 2) * H };
    },
    selecionar(n) { sel = n == null ? -1 : frags.findIndex((g) => g.userData.n === n); },
    limparHover() { hover = -1; },
    reunir(v) { reunido = v; if (v) sel = -1; },
    dispose() {},
  };
}
