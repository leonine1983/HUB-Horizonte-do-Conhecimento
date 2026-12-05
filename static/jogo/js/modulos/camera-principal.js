// [M5 Etapa 6] Câmera principal, rig da câmera e constantes dos eixos de prévia do avatar. Os trechos entre os marcadores são ORIGINAIS de modulo-principal.js,
// movidos sem alterar a lógica (sha256 no manifesto).
import { marcar, concluir } from '../nucleo/registro-modulos.js';
import { THREE } from '../nucleo/carregador-three.js';
import { cena } from './cena-base.js';
const __t0 = marcar('camera-principal');
//>>> TRECHO ORIGINAL 1
const PIVOS_EIXOS_PREVIEW_AVATAR = ['grupoTorso','grupoCabecaAvatar','bracoEsquerdo','bracoDireito','pernaEsquerda','pernaDireita'];
const TAMANHO_EIXO_PREVIEW_AVATAR = 0.35;
const camera = new THREE.PerspectiveCamera(60, window.innerWidth/window.innerHeight, 0.1, 2000);
const cameraRig = new THREE.Group();
cameraRig.add(camera);
cena.add(cameraRig);
//<<< FIM DO TRECHO ORIGINAL 1

export { PIVOS_EIXOS_PREVIEW_AVATAR, TAMANHO_EIXO_PREVIEW_AVATAR, camera, cameraRig };
concluir('camera-principal', __t0);
