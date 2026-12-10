// Retratos dos chefes desenhados na hora com os modelos 3D do próprio jogo (sem arquivos de imagem).
// Um único renderizador (fora da tela) desenha cada modelo uma vez e copia para o <canvas> 2D do cartão.
// Sem WebGL, ou se um modelo falhar, o cartão volta para a ilustração em SVG.
import { carregarThree, liberar, sobDemanda } from './nucleo.js';

const L = 640, A = 400;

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

function retratar(THREE, renderer, modelo, canvas) {
  const cena = new THREE.Scene();
  cena.add(new THREE.HemisphereLight(0xffffff, 0x8a7ab8, 2.2));
  const sol = new THREE.DirectionalLight(0xfff3d6, 1.9); sol.position.set(3, 5, 4); cena.add(sol);
  const pivo = new THREE.Group(); pivo.add(modelo); pivo.rotation.y = 0.45; cena.add(pivo);

  const caixa = caixaVisivel(THREE, pivo);
  const centro = caixa.getCenter(new THREE.Vector3()), tam = caixa.getSize(new THREE.Vector3());
  const camera = new THREE.PerspectiveCamera(28, L / A, 0.01, 1000);
  const meio = Math.tan((camera.fov * Math.PI) / 360);
  const dist = Math.max(tam.y / 2 / meio, tam.x / 2 / (meio * camera.aspect)) * 1.34 + tam.z / 2;
  camera.position.set(centro.x, centro.y + dist * 0.16, centro.z + dist); camera.lookAt(centro);

  renderer.render(cena, camera);
  canvas.width = L; canvas.height = A;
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

const lista = document.getElementById('chefes');
if (lista) {
  sobDemanda(lista, async () => {
    const figuras = [...lista.querySelectorAll('figure[data-modelo]')];
    let renderer;
    try {
      const [THREE, { criarModelos }] = await Promise.all([carregarThree(), import('./modelos-jogo.js')]);
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setSize(L, A, false);
      for (const figura of figuras) {
        try {
          // Um conjunto novo por chefe: o descarte de materiais de um não afeta o seguinte.
          retratar(THREE, renderer, CHEFES[figura.dataset.modelo](criarModelos(THREE)), figura.querySelector('canvas'));
          figura.dataset.pronto = '1';
        } catch (e) { console.warn('Retrato indisponível:', figura.dataset.modelo, e); usarIlustracao(figura); }
        await new Promise((r) => requestAnimationFrame(r));
      }
    } catch (e) {
      console.warn('Sem 3D para os retratos; usando ilustrações.', e); figuras.forEach(usarIlustracao);
    }
    if (renderer) { renderer.dispose(); renderer.forceContextLoss(); }
    return { destruir() {} };
  });
}
