// [M5 Etapa 6] Flags de painel/modo aberto. Reatribuídos fora daqui: use os setters `trocar*`. Os trechos entre os marcadores são ORIGINAIS de modulo-principal.js,
// movidos sem alterar a lógica (sha256 no manifesto).
import { marcar, concluir } from '../nucleo/registro-modulos.js';
const __t0 = marcar('flags-paineis');
//>>> TRECHO ORIGINAL 1
let mapaAberto = false;
let galeriaAberta = false;
let editorAvatarAberto = false;
let seletorPortalAberto = false;
let quizAberto = false;
let modoEditarAtivo = false;
//<<< FIM DO TRECHO ORIGINAL 1

export function trocarMapaAberto(fn) { mapaAberto = fn; return fn; }
export function trocarGaleriaAberta(fn) { galeriaAberta = fn; return fn; }
export function trocarEditorAvatarAberto(fn) { editorAvatarAberto = fn; return fn; }
export function trocarSeletorPortalAberto(fn) { seletorPortalAberto = fn; return fn; }
export function trocarQuizAberto(fn) { quizAberto = fn; return fn; }
export function trocarModoEditarAtivo(fn) { modoEditarAtivo = fn; return fn; }
export { mapaAberto, galeriaAberta, editorAvatarAberto, seletorPortalAberto, quizAberto, modoEditarAtivo };
concluir('flags-paineis', __t0);
