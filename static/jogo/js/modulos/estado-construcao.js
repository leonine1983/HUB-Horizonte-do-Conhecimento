// [M5 Etapa 6] Estado do modo construção. Reatribuídos fora daqui: use os setters `trocar*` (`construcaoRotY += x` vira `trocarConstrucaoRotY(construcaoRotY + (x))`). Os trechos entre os marcadores são ORIGINAIS de modulo-principal.js,
// movidos sem alterar a lógica (sha256 no manifesto).
import { marcar, concluir } from '../nucleo/registro-modulos.js';
const __t0 = marcar('estado-construcao');
//>>> TRECHO ORIGINAL 1
let construcaoAtiva=false, construcaoItem=null, construcaoFantasma=null, construcaoRotY=0, construcaoGrade=false, construcaoColidindo=false, construcaoUidOrigem=null;
//<<< FIM DO TRECHO ORIGINAL 1

export function trocarConstrucaoAtiva(fn) { construcaoAtiva = fn; return fn; }
export function trocarConstrucaoItem(fn) { construcaoItem = fn; return fn; }
export function trocarConstrucaoFantasma(fn) { construcaoFantasma = fn; return fn; }
export function trocarConstrucaoRotY(fn) { construcaoRotY = fn; return fn; }
export function trocarConstrucaoGrade(fn) { construcaoGrade = fn; return fn; }
export function trocarConstrucaoColidindo(fn) { construcaoColidindo = fn; return fn; }
export function trocarConstrucaoUidOrigem(fn) { construcaoUidOrigem = fn; return fn; }
export { construcaoAtiva, construcaoItem, construcaoFantasma, construcaoRotY, construcaoGrade, construcaoColidindo, construcaoUidOrigem };
concluir('estado-construcao', __t0);
