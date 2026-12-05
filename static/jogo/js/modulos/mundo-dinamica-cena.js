// [M5 Etapa 6] Cena, luzes, chão e câmera do Mundo de Dinâmica do Avatar. Os trechos entre os marcadores são ORIGINAIS de modulo-principal.js,
// movidos sem alterar a lógica (sha256 no manifesto).
import { marcar, concluir } from '../nucleo/registro-modulos.js';
import { THREE } from '../nucleo/carregador-three.js';
const __t0 = marcar('mundo-dinamica-cena');
//>>> TRECHO ORIGINAL 1
const cenaMundoDinamica = new THREE.Scene();
cenaMundoDinamica.background = new THREE.Color(0x2b3a4a);
const luzAmbienteMundoDinamica = new THREE.AmbientLight(0xffffff, 0.9);
cenaMundoDinamica.add(luzAmbienteMundoDinamica);
const luzDirecionalMundoDinamica = new THREE.DirectionalLight(0xffffff, 1.0);
luzDirecionalMundoDinamica.position.set(4, 8, 4);
cenaMundoDinamica.add(luzDirecionalMundoDinamica);
// Chão de teste — plano simples só pra dar referência de escala/piso ao
// avatar dentro dessa cena isolada. Propositalmente sem depender de
// nenhum terreno/heightmap do mundo principal (MD1 pede só a fundação).
const chaoMundoDinamica = new THREE.Mesh(
  new THREE.PlaneGeometry(20, 20),
  new THREE.MeshStandardMaterial({ color: 0x3f4f5f })
);
chaoMundoDinamica.rotation.x = -Math.PI / 2;
cenaMundoDinamica.add(chaoMundoDinamica);
// Câmera própria — aspect de tela cheia (mesmo formato de `camera`
// abaixo), já que esta cena vai ocupar 100% da tela quando ativada
// (MD2), diferente da câmera pequena/quadrada usada nas prévias 2D do
// Editor de Avatar (previewCamera/editorAvatarCamera).
const cameraMundoDinamica = new THREE.PerspectiveCamera(50, window.innerWidth/window.innerHeight, 0.1, 100);
cameraMundoDinamica.position.set(0, 1.6, 4);
cameraMundoDinamica.lookAt(0, 1, 0);
//<<< FIM DO TRECHO ORIGINAL 1

export { cenaMundoDinamica, luzAmbienteMundoDinamica, luzDirecionalMundoDinamica, chaoMundoDinamica, cameraMundoDinamica };
concluir('mundo-dinamica-cena', __t0);
