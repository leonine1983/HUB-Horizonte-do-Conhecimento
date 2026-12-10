// Palco do avatar: personagem de blocos executando movimentos e etapas de evolução (demonstração ilustrativa).
import { ilhaBase } from './reinos-props.js';

const damp = (a, b, k) => a + (b - a) * k;
const L = (THREE, c) => new THREE.MeshLambertMaterial({ color: c, flatShading: true });

export function criarAvatar(THREE, { caps }) {
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x2f2f5e, 16, 40);
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 80); camera.position.set(0, 1.7, 7.6); scene.add(camera);
  scene.add(new THREE.HemisphereLight(0xe4f6ff, 0xfff0cc, 1.9)); const sol = new THREE.DirectionalLight(0xfff2d2, 2.2); sol.position.set(-4, 8, 6); scene.add(sol);
  const chao = ilhaBase(THREE, { raio: 3.4, prof: 3, topo: '#8fe6a0', seed: 9 }); chao.position.y = -1.55; scene.add(chao);
  const agua = new THREE.Mesh(new THREE.CircleGeometry(3.3, 28), new THREE.MeshBasicMaterial({ color: 0x5fd3e6, transparent: true, opacity: 0 })); agua.rotation.x = -Math.PI / 2; agua.position.y = -0.2; scene.add(agua);

  const av = new THREE.Group(); scene.add(av);
  const corpo = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.95, 0.5), L(THREE, '#27b5cc')); corpo.position.y = 0.45; av.add(corpo);
  const cabeca = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.62), L(THREE, '#ffd9b3')); cabeca.position.y = 1.32; av.add(cabeca);
  [-1, 1].forEach((s) => { const o = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 0.04), new THREE.MeshBasicMaterial({ color: 0x15304f })); o.position.set(0.15 * s, 1.35, 0.32); av.add(o); });
  const membro = (x, y, cor, w = 0.26, h = 0.8) => { const g = new THREE.Group(); g.position.set(x, y, 0); const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), L(THREE, cor)); m.position.y = -h / 2 + 0.05; g.add(m); av.add(g); return g; };
  const bE = membro(-0.55, 0.85, '#ffd9b3'), bD = membro(0.55, 0.85, '#ffd9b3'), pE = membro(-0.2, -0.05, '#3a5a9b', 0.3, 0.85), pD = membro(0.2, -0.05, '#3a5a9b', 0.3, 0.85);
  const espada = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.9, 0.08), L(THREE, '#e8f0ff')); espada.position.set(0, -0.6, 0.15); bD.add(espada); espada.visible = false;
  const mochila = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.7, 0.3), L(THREE, '#ff8a5c')); mochila.position.set(0, 0.5, -0.4); av.add(mochila);
  const capa = new THREE.Mesh(new THREE.BoxGeometry(0.78, 1.0, 0.05), L(THREE, '#b69cff')); capa.position.set(0, 0.35, -0.3); capa.geometry.translate(0, -0.1, 0); av.add(capa);
  const chapeu = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.55, 6), L(THREE, '#ff7f6b')); chapeu.position.y = 1.9; av.add(chapeu);
  const brilho = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,236,150,.95)'); r.addColorStop(1, 'rgba(255,236,150,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, opacity: 0 })); s.scale.set(4.2, 4.2, 1); s.position.y = 0.7; av.add(s); return s; })();
  const nuvens = [0, 1, 2].map((i) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.6, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 })); m.scale.y = 0.5; m.position.set(-2 + i * 2, -1.2 + i * 0.2, -1); scene.add(m); return m; });

  let acao = 'caminhar', nivel = 1, nivelV = 1;
  const rot = (o, x) => { o.rotation.x = x; };
  return {
    scene, camera,
    aoRedimensionar(w, h) { camera.aspect = w / h; camera.fov = w / h < 1 ? 50 : 36; camera.updateProjectionMatrix(); },
    definirAcao(a) { acao = a; }, definirNivel(n) { nivel = n; },
    atualizar(t, dt) {
      const e = caps.reduzMov, k = e ? 1 : 1 - Math.exp(-dt * 6), tt = e ? 0.6 : t;
      const v = { caminhar: [5, 0.6, 0], correr: [9, 1, 0.3], saltar: [0, 0, 0], voar: [3, 0.2, 1.2], nadar: [4, 0.9, 1.3], combater: [6, 0.3, 0], interagir: [0, 0, 0] }[acao];
      const [freq, amp, incl] = v; const sw = Math.sin(tt * freq) * amp;
      let y = 0, rx = incl, rotY = Math.sin(tt * 0.5) * 0.35;
      rot(pE, sw); rot(pD, -sw); rot(bE, -sw); rot(bD, sw); espada.visible = acao === 'combater';
      if (acao === 'saltar') { const s = Math.abs(Math.sin(tt * 2.6)); y = s * 1.3; rot(bE, -2.6 * s); rot(bD, -2.6 * s); rot(pE, 0.4 * s); rot(pD, -0.4 * s); }
      if (acao === 'voar') { y = 1.1 + Math.sin(tt * 1.4) * 0.2; rot(bE, -2.9); rot(bD, -2.9); rot(pE, 0.5); rot(pD, 0.5); }
      if (acao === 'nadar') { y = -0.15; rot(bE, -2.4 + Math.sin(tt * 4) * 0.8); rot(bD, -2.4 - Math.sin(tt * 4) * 0.8); rot(pE, Math.sin(tt * 6) * 0.3); rot(pD, -Math.sin(tt * 6) * 0.3); }
      if (acao === 'combater') { rot(bD, -1.6 + Math.sin(tt * 6) * 1.1); rot(bE, -0.4); rotY = 0.5; }
      if (acao === 'interagir') { rot(bD, -2.7); bD.rotation.z = Math.sin(tt * 7) * 0.35; rot(bE, 0); } else bD.rotation.z = 0;
      av.position.y = damp(av.position.y, y, k); av.rotation.x = damp(av.rotation.x, rx, k); av.rotation.y = damp(av.rotation.y, rotY, k);
      agua.material.opacity = damp(agua.material.opacity, acao === 'nadar' ? 0.8 : 0, k);
      nuvens.forEach((n, i) => { n.material.opacity = damp(n.material.opacity, acao === 'voar' ? 0.9 : 0, k); n.position.x = ((e ? 0 : t) * 1.2 + i * 2.2) % 6 - 3; });
      nivelV = damp(nivelV, nivel, k);
      const tem = (n) => nivel >= n; mochila.visible = tem(2); capa.visible = chapeu.visible = tem(3);
      capa.rotation.x = acao === 'voar' || acao === 'correr' ? 0.6 + Math.sin(tt * 8) * 0.1 : 0.1 + Math.sin(tt * 2) * 0.05;
      brilho.material.opacity = damp(brilho.material.opacity, tem(4) ? 0.85 : 0, k); av.scale.setScalar(1 + (nivelV - 1) * 0.06);
      corpo.material.color.set(['#27b5cc', '#27b5cc', '#34c28a', '#ff8fc2'][nivel - 1]);
    },
    dispose() {},
  };
}
