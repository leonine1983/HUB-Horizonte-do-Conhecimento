// [M5 Etapa 6] Grupo THREE do avatar do jogador. Os trechos entre os marcadores são ORIGINAIS de modulo-principal.js,
// movidos sem alterar a lógica (sha256 no manifesto).
import { marcar, concluir } from '../nucleo/registro-modulos.js';
import { THREE } from '../nucleo/carregador-three.js';
const __t0 = marcar('avatar-grupo');
//>>> TRECHO ORIGINAL 1
const grupoAvatar = new THREE.Group();
//<<< FIM DO TRECHO ORIGINAL 1

export { grupoAvatar };
concluir('avatar-grupo', __t0);
