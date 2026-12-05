// [M5 Etapa 6] Estado do Mundo de Dinâmica. Reatribuídos fora daqui: use os setters `trocar*`. Os trechos entre os marcadores são ORIGINAIS de modulo-principal.js,
// movidos sem alterar a lógica (sha256 no manifesto).
import { marcar, concluir } from '../nucleo/registro-modulos.js';
const __t0 = marcar('estado-mundo-dinamica');
//>>> TRECHO ORIGINAL 1
let dentroMundoDinamica = false;
//<<< FIM DO TRECHO ORIGINAL 1
//>>> TRECHO ORIGINAL 2
let avatarMundoDinamica = null;
//<<< FIM DO TRECHO ORIGINAL 2
//>>> TRECHO ORIGINAL 3
let modoCameraMundoDinamica = 'terceira';
//<<< FIM DO TRECHO ORIGINAL 3

export function trocarDentroMundoDinamica(fn) { dentroMundoDinamica = fn; return fn; }
export function trocarAvatarMundoDinamica(fn) { avatarMundoDinamica = fn; return fn; }
export function trocarModoCameraMundoDinamica(fn) { modoCameraMundoDinamica = fn; return fn; }
export { dentroMundoDinamica, avatarMundoDinamica, modoCameraMundoDinamica };
concluir('estado-mundo-dinamica', __t0);
