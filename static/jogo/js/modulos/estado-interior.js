// [M5 Etapa 6] Estado do interior das casas. `dentroDeCasa`/`grupoSalaAtual`/`entidadesInterior` são reatribuídos fora daqui: use os setters. Os trechos entre os marcadores são ORIGINAIS de modulo-principal.js,
// movidos sem alterar a lógica (sha256 no manifesto).
import { marcar, concluir } from '../nucleo/registro-modulos.js';
const __t0 = marcar('estado-interior');
//>>> TRECHO ORIGINAL 1
let dentroDeCasa = null;     // { uid, item, lado, doorZ } enquanto estiver dentro de uma casa
let grupoSalaAtual = null;   // grupo THREE da sala atualmente montada em cenaInterior
let entidadesInterior = [];  // móveis colocados na sala atual (equivalente a entidadesMundo)
//<<< FIM DO TRECHO ORIGINAL 1

export function trocarDentroDeCasa(fn) { dentroDeCasa = fn; return fn; }
export function trocarGrupoSalaAtual(fn) { grupoSalaAtual = fn; return fn; }
export function trocarEntidadesInterior(fn) { entidadesInterior = fn; return fn; }
export { dentroDeCasa, grupoSalaAtual, entidadesInterior };
concluir('estado-interior', __t0);
