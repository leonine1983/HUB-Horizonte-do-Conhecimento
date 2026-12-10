// Retratos de chefes e personagens desenhados na hora com os modelos 3D do próprio jogo (sem arquivos de imagem).
// Um único renderizador (fora da tela) desenha cada modelo uma vez e copia para o <canvas> 2D do cartão.
// Sem WebGL, ou se um modelo falhar: o chefe volta para a ilustração SVG e o personagem fica com a inicial do nome.
import { carregarThree, liberar, sobDemanda } from './nucleo.js';

const L = 640, A = 400;   // chefes
const Q = 288;            // personagens (quadrado)

// id do cartão -> como montar o modelo. `giro` vira o modelo para a câmera.
const CHEFES = {
  'guardiao-florido': (m) => posar(m.hubChefeCriarMalhaFlorido(1)),
  'guardiao-dos-ventos': (m) => posar(m.hubChefeCriarMalhaGVentos(1)),
  'guardiao-das-raizes': (m) => posar(m.hubChefeCriarMalhaGRaizes(1)),
  'guardiao-do-recife': (m) => posar(m.criarMalhaMinibossOC('guardiao_do_recife', 1)),
  'serpente-das-correntes': (m) => posar(m.criarMalhaMinibossOC('serpente_das_correntes', 1)),
  'colosso-coralino': (m) => posar(m.criarMalhaMinibossOC('colosso_coralino', 1)),
  'guardiao-abissal': (m) => posar(m.criarMalhaMinibossOC('guardiao_abissal', 1)),
  'guardiao-do-abismo-cristalino': (m) => m.criarModeloGuardiaoCS().raiz,
  'dragao-anciao': (m) => m.criarModeloDragao(),
  'obscuron': (m) => m.criarObscuron(0, 0, 0),
};

// Companheiros ECOS: mesmo caminho do jogo (contexto -> construtor -> ajuste de escala).
const eco = (id) => (m) => { const c = m._ecosCtx('f', id); m._ECOS_BUILD[id](c); return m._ecosFinalizar(c); };

// Criaturas do Santuário: o jogo as desenha como peças [tipo, posição, escala, cor] sobre 4 formas básicas
// (mesmas geometrias de santuarioPracaConstruirV375), aqui na pose parada.
const criatura = (id) => (m, THREE) => {
  const formas = {
    cil: new THREE.CylinderGeometry(1, 1, 1, 24), cx: new THREE.BoxGeometry(1, 1, 1),
    cap: new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), cri: new THREE.OctahedronGeometry(1),
  };
  const grupo = new THREE.Group();
  for (const [tipo, pos, esc, cor] of m._SC_PARTES[id]) {
    const peca = new THREE.Mesh(formas[tipo], new THREE.MeshLambertMaterial({ color: cor, flatShading: tipo === 'cri', side: tipo === 'cap' ? THREE.DoubleSide : THREE.FrontSide }));
    peca.position.fromArray(pos); peca.scale.fromArray(esc); grupo.add(peca);
  }
  return grupo;
};

const PERSONAGENS = {
  glub: eco('glub'),
  solu: eco('solu'),
  lumi: (m) => m.criarModeloLumi(),
  aurora: (m) => m.hubCaAurora().grupo,
  ...Object.fromEntries(['cascolume', 'ventis', 'pipo', 'lumibolha', 'trombito', 'camaleonix', 'dracofolha', 'cristalga'].map((id) => [id, criatura(id)])),
};

// "Quem vive nos ambientes"
const HABITANTES = {
  cogumelos: (m) => m.hubLojaMusguito().grupo,
  plantas: (m) => m.criarModeloPlantaCarnivora().grupo,
  dragoes: (m) => m.criarModeloDragao(),
  lobos: (m) => m.construirModeloLobo(),
  crocodilos: (m, THREE) => {
    const p = m.CORES_JACARE[0];
    return m.construirRigJacare(new THREE.MeshStandardMaterial({ color: p.corpo, roughness: p.rugosidade }),
      new THREE.MeshStandardMaterial({ color: p.barriga, roughness: 0.9 })).grupo;
  },
  // O jogo posiciona os segmentos durante a animação; aqui eles ficam numa pose em S, vista de lado.
  serpentes: (m) => {
    const s = m.criarModeloSerpenteCS();
    s.segs.forEach((seg, i) => seg.g.position.set(Math.sin(i * 0.6) * 0.75, Math.max(0, 3 - i) * 0.22, -i * 0.42));
    s.raiz.rotation.y = 0.75;
    return s.raiz;
  },
  marinhas: (m, THREE) => {
    const d = m.montarMalhaCriaturaOC(m.OC_CRIATURA_PECAS.tartaruga.pecas || m.OC_CRIATURA_PECAS.tartaruga);
    const geo = new THREE.BufferGeometry();
    for (const [nome, dados] of [['position', d.pos], ['normal', d.nor], ['color', d.cor]]) geo.setAttribute(nome, new THREE.BufferAttribute(dados, 3));
    return new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true }));
  },
  npcs: (m) => m.FabricaYora.criarPersonagem(m.FabricaYora.PRESETS.professora).raiz,
};

// Os chefes de peças nascem na pose "dormindo": o retrato usa a pose acordada.
function posar(g) {
  const pose = g.malhas.normal ? 'normal' : Object.keys(g.malhas)[0];
  for (const k in g.malhas) g.malhas[k].visible = k === pose;
  return g.grupo;
}

// Caixa só do que está visível (poses e efeitos escondidos não contam).
function caixaVisivel(THREE, raiz) {
  const caixa = new THREE.Box3();
  raiz.updateMatrixWorld(true);
  raiz.traverseVisible((o) => {
    if (!o.isMesh) return;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    caixa.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));
  });
  return caixa;
}

function retratar(THREE, renderer, modelo, canvas, larg, alt) {
  renderer.setSize(larg, alt, false);
  const cena = new THREE.Scene();
  cena.add(new THREE.HemisphereLight(0xffffff, 0x8a7ab8, 2.2));
  const sol = new THREE.DirectionalLight(0xfff3d6, 1.9); sol.position.set(3, 5, 4); cena.add(sol);
  const pivo = new THREE.Group(); pivo.add(modelo); pivo.rotation.y = 0.45; cena.add(pivo);

  const caixa = caixaVisivel(THREE, pivo);
  const centro = caixa.getCenter(new THREE.Vector3()), tam = caixa.getSize(new THREE.Vector3());
  const camera = new THREE.PerspectiveCamera(28, larg / alt, 0.01, 1000);
  const meio = Math.tan((camera.fov * Math.PI) / 360);
  const dist = Math.max(tam.y / 2 / meio, tam.x / 2 / (meio * camera.aspect)) * (larg === alt ? 1.08 : 1.34) + tam.z / 2;
  camera.position.set(centro.x, centro.y + dist * 0.16, centro.z + dist); camera.lookAt(centro);

  renderer.render(cena, camera);
  canvas.width = larg; canvas.height = alt;
  canvas.getContext('2d').drawImage(renderer.domElement, 0, 0);
  liberar(cena);
}

function usarIlustracao(figura) {
  const canvas = figura.querySelector('canvas'); if (!canvas || !canvas.dataset.reserva) return;
  const img = new Image(L, A);
  img.src = canvas.dataset.reserva; img.alt = '';   // a descrição já está no texto para leitor de tela
  canvas.replaceWith(img);
  const selo = figura.querySelector('.selo'); if (selo) selo.textContent = 'Ilustração';
  delete figura.dataset.modelo;
}

// Desenha todas as figuras [data-modelo] de uma lista quando ela se aproxima da tela.
function galeria(idLista, fabricas, larg, alt, reserva) {
  const lista = document.getElementById(idLista);
  if (!lista) return;
  sobDemanda(lista, async () => {
    const figuras = [...lista.querySelectorAll('[data-modelo]')];
    let renderer;
    try {
      const [THREE, { criarModelos }] = await Promise.all([carregarThree(), import('./modelos-jogo.js')]);
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      for (const figura of figuras) {
        try {
          // Um conjunto novo por retrato: o descarte de materiais de um não afeta o seguinte.
          const modelo = fabricas[figura.dataset.modelo](criarModelos(THREE), THREE);
          retratar(THREE, renderer, modelo, figura.querySelector('canvas'), larg, alt);
          figura.dataset.pronto = '1';
        } catch (e) { console.warn('Retrato indisponível:', figura.dataset.modelo, e); reserva(figura); }
        await new Promise((r) => requestAnimationFrame(r));
      }
    } catch (e) {
      console.warn('Sem 3D para os retratos; usando a reserva.', e); figuras.forEach(reserva);
    }
    if (renderer) { renderer.dispose(); renderer.forceContextLoss(); }
    return { destruir() {} };
  });
}

galeria('chefes', CHEFES, L, A, usarIlustracao);
galeria('galeria', PERSONAGENS, Q, Q, () => {});
galeria('habitantes', HABITANTES, Q, Q, () => {});
