// [M4 Etapa 5] Carregador do Three.js. O trecho entre os marcadores é o INÍCIO ORIGINAL de modulo-principal.js,
// movido sem alterar a lógica (sha256 no manifesto). THREE e BufferGeometryUtils são exportados como bindings vivos.
import { marcar, concluir } from './registro-modulos.js';
const __t0 = marcar('carregador-three');
//>>> TRECHO ORIGINAL

// CARREGAMENTO DO THREE.JS
let THREE;
try{
  THREE = await import((window.__HUB_URL_THREE ? window.__HUB_URL_THREE() : new URL('vendor/three/0.185.0/three.module.js', document.baseURI).href));
}catch(erroLocal){
  console.warn('[HUB] Three.js local indisponível (vendor/), tentando jsDelivr...', erroLocal);
  try{
    THREE = await import('https://cdn.jsdelivr.net/npm/three@0.185.0/build/three.module.js');
  }catch(erroPrimario){
    console.warn('[HUB] Falha ao carregar Three.js via jsDelivr, tentando unpkg...', erroPrimario);
    THREE = await import('https://unpkg.com/three@0.185.0/build/three.module.js');
  }
}
window.THREE = THREE;
let BufferGeometryUtils = null;
try{
  BufferGeometryUtils = await import('https://cdn.jsdelivr.net/npm/three@0.185.0/examples/jsm/utils/BufferGeometryUtils.js');
}catch(erroPrimarioBGU){
  try{
    BufferGeometryUtils = await import('https://unpkg.com/three@0.185.0/examples/jsm/utils/BufferGeometryUtils.js');
  }catch(erroFallbackBGU){
    console.warn('[Otimização Vila] BufferGeometryUtils indisponível (CDN) — mesclagem de geometria desativada, jogo segue normal sem essa otimização.', erroFallbackBGU);
    BufferGeometryUtils = null;
  }
}

//<<< FIM DO TRECHO ORIGINAL
export { THREE, BufferGeometryUtils };
concluir('carregador-three', __t0);
