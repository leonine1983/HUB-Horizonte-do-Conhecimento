// Palco do Reino das Letras: cubos de letras que se organizam em CASA e uma frase que ganha vida (DEMONSTRAÇÃO CONCEITUAL).
import { ilhaBase } from './reinos-props.js';

const damp = (a, b, k) => a + (b - a) * k;
const L = (THREE, c) => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
const CORES = ['#ff8fc2', '#ffd86b', '#7fd3ff', '#b69cff'];
function texLetra(THREE, ch, cor) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.fillStyle = cor; g.fillRect(0, 0, 128, 128); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(8, 8, 112, 112);
  g.font = '900 88px ui-rounded, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(13,43,73,.25)'; g.fillText(ch, 66, 72); g.fillStyle = '#fff'; g.fillText(ch, 64, 68);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const brilho = (THREE, cor, tam) => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); const r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, cor); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, opacity: 0 })); s.scale.set(tam, tam, 1); return s; };

export function criarLetras(THREE, { letras, palavra, caps }) {
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x3a2f5e, 16, 36);
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 80); camera.position.set(0, 2.4, 10.5); scene.add(camera);
  scene.add(new THREE.HemisphereLight(0xfff4fb, 0xfff0cc, 2.3)); const sol = new THREE.DirectionalLight(0xfff2d2, 2); sol.position.set(-4, 8, 7); scene.add(sol);
  const chao = ilhaBase(THREE, { raio: 5, prof: 3.4, topo: '#ffd1e6', rocha: '#c9a5c8', seed: 14 }); chao.position.y = -1.6; scene.add(chao);
  const slots = [...palavra].map((_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.06, 1.15), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 })); m.position.set((i - (palavra.length - 1) / 2) * 1.4, -1.55, 1.2); scene.add(m); return m; });
  const homes = [[-3.4, 0.9, -0.5], [-1.1, 1.8, 0.4], [1.2, 1.0, -0.6], [3.4, 1.9, 0.3]];
  const cubos = letras.map((ch, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ map: texLetra(THREE, ch, CORES[i % 4]) })); m.userData = { ch, i, slot: -1, tremer: 0 }; scene.add(m); m.position.set(...homes[i]); return m; });
  const casa = new THREE.Group(); casa.position.set(0, -1.5, -1.8); casa.scale.setScalar(0.001); scene.add(casa);
  const corpo = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.8, 2), L(THREE, '#fff1d6')); corpo.position.y = 0.9; casa.add(corpo);
  const telh = new THREE.Mesh(new THREE.ConeGeometry(2.2, 1.3, 4), L(THREE, '#ff7f6b')); telh.rotation.y = Math.PI / 4; telh.position.y = 2.4; casa.add(telh);
  const porta = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1, 0.05), L(THREE, '#7a4f3a')); porta.position.set(0, 0.5, 1.03); casa.add(porta);
  const fagulhas = Array.from({ length: 26 }, (_, i) => { const s = brilho(THREE, i % 2 ? 'rgba(255,216,107,1)' : 'rgba(255,143,194,1)', 0.45); s.userData = { v: [(Math.random() - 0.5) * 6, 2 + Math.random() * 4, (Math.random() - 0.5) * 3] }; scene.add(s); return s; });
  // mar da frase
  const mar = new THREE.Mesh(new THREE.CircleGeometry(5.6, 36), new THREE.MeshBasicMaterial({ color: 0x5fd3e6, transparent: true, opacity: 0 })); mar.rotation.x = -Math.PI / 2; mar.position.y = -1.2; scene.add(mar);
  const peixes = Array.from({ length: 6 }, (_, i) => { const g = new THREE.Group(), cor = ['#ff9a7a', '#ffd86b', '#ff8fc2', '#7fe0b4', '#b69cff', '#ffb066'][i];
    const c = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 8), L(THREE, cor)); c.scale.set(1.6, 0.9, 0.7); g.add(c);
    const r = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.5, 4), L(THREE, cor)); r.rotation.z = Math.PI / 2; r.position.x = -0.65; g.add(r); g.userData = { y: -0.9 + (i % 3) * 0.35, z: -0.8 + (i % 2) * 1.4, v: 0.6 + i * 0.12, ph: i * 1.1 }; g.visible = false; scene.add(g); return g; });
  const bolhas = Array.from({ length: 10 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.1 + (i % 3) * 0.04, 8, 6), new THREE.MeshBasicMaterial({ color: 0xeafcff, transparent: true, opacity: 0 })); m.userData = { x: -3 + (i * 0.7), ph: i }; scene.add(m); return m; });
  let modo = 'palavra', viva = false, vitoria = 0, W = 1, H = 1; const ray = new THREE.Raycaster(), v2 = new THREE.Vector2();
  return {
    scene, camera,
    aoRedimensionar(w, h) { W = w; H = h; camera.aspect = w / h; camera.fov = w / h < 1 ? 56 : 38; camera.updateProjectionMatrix(); },
    modo(m) { modo = m; }, viva(v) { viva = v; },
    colocar(i, slot) { cubos[i].userData.slot = slot; }, errar(i) { cubos[i].userData.tremer = 1; },
    vitoria() { vitoria = 0.001; }, reiniciar() { cubos.forEach((c) => { c.userData.slot = -1; }); vitoria = 0; },
    sondar(x, y) { v2.set((x / W) * 2 - 1, -(y / H) * 2 + 1); ray.setFromCamera(v2, camera); const h = ray.intersectObjects(cubos, false)[0]; return h ? h.object.userData.i : null; },
    atualizar(t, dt) {
      const e = caps.reduzMov, k = e ? 1 : 1 - Math.exp(-dt * 5), tt = e ? 0 : t, p = modo === 'palavra';
      camera.lookAt(0, 0.4, 0);
      cubos.forEach((c, i) => { const u = c.userData; c.visible = p;
        const alvo = u.slot >= 0 ? [slots[u.slot].position.x, -1.0 + (vitoria > 0 && !e ? Math.abs(Math.sin(tt * 5 + i)) * 0.35 : 0), slots[u.slot].position.z] : [homes[i][0], homes[i][1] + Math.sin(tt * 1.3 + i) * 0.25, homes[i][2]];
        c.position.x = damp(c.position.x, alvo[0] + (u.tremer > 0 ? Math.sin(tt * 40) * 0.12 : 0), k); c.position.y = damp(c.position.y, alvo[1], k); c.position.z = damp(c.position.z, alvo[2], k);
        c.rotation.y = u.slot >= 0 ? damp(c.rotation.y % 6.283, 0, k) : tt * 0.5 + i; c.rotation.x = u.slot >= 0 ? damp(c.rotation.x, 0, k) : Math.sin(tt + i) * 0.25; u.tremer = Math.max(0, u.tremer - dt * 3); });
      slots.forEach((s) => { s.visible = p; });
      casa.scale.setScalar(damp(casa.scale.x, p && vitoria > 0 ? 1 : 0.001, k)); if (vitoria > 0) vitoria += dt;
      fagulhas.forEach((s) => { const a = vitoria > 0 && p ? Math.max(0, 1 - vitoria / 1.8) : 0; s.material.opacity = a; const v = s.userData.v; const q = Math.min(vitoria, 1.8); s.position.set(v[0] * q * 0.5, -0.5 + v[1] * q * 0.5 - q * q * 0.6, v[2] * q * 0.4 + 1); });
      mar.material.opacity = damp(mar.material.opacity, !p && viva ? 0.85 : 0, k); mar.visible = mar.material.opacity > 0.01;
      peixes.forEach((g) => { const u = g.userData; g.visible = !p && viva; const x = ((tt * u.v + u.ph) % 8) - 4; g.position.set(x, u.y + Math.sin(tt * 3 + u.ph) * 0.1, u.z); g.children[1].rotation.y = Math.sin(tt * 9 + u.ph) * 0.5; });
      bolhas.forEach((b) => { const u = b.userData; b.material.opacity = damp(b.material.opacity, !p && viva ? 0.8 : 0, k); b.position.set(u.x, -1 + ((tt * 0.5 + u.ph * 0.37) % 1) * 2.2, 0.3 + Math.sin(u.ph) ); });
    },
    dispose() {},
  };
}
