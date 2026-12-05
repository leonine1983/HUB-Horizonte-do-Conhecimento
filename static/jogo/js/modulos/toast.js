// [M5 Etapa 6] Avisos na tela (toast). `mostrarToast`/`mostrarToastAnimado` são reatribuídos por wrappers fora daqui: use os setters. Os trechos entre os marcadores são ORIGINAIS de modulo-principal.js,
// movidos sem alterar a lógica (sha256 no manifesto).
import { marcar, concluir } from '../nucleo/registro-modulos.js';
const __t0 = marcar('toast');
//>>> TRECHO ORIGINAL 1
let timeoutToast = null;
function mostrarToast(texto){
  const el = document.getElementById('toast-notificacao');
  if(!el) return;
  el.textContent = texto;
  el.classList.add('ativo');
  clearTimeout(timeoutToast);
  timeoutToast = setTimeout(()=> el.classList.remove('ativo'), 3200);
}
// NOVO (Etapa 8 — "mensagem animada combine as flores"): variante de
// mostrarToast() que também aplica a classe 'pulsar' (ver CSS de
// #toast-notificacao.pulsar), pra avisos que merecem mais destaque que um
// toast comum — usada quando o jogador junta a 2ª Flor de Fogo/Gelo do
// mesmo tipo pela 1ª vez (ver coletarFlor). Fica visível um pouco mais
// (4200ms em vez de 3200ms) pra dar tempo de o pulso (3 ciclos de 0.55s
// = 1.65s) terminar com folga antes de sumir. Reaproveita o MESMO
// elemento/timer de mostrarToast() — os dois nunca disputam a tela ao
// mesmo tempo, o mais recente sempre substitui o anterior.
function mostrarToastAnimado(texto){
  const el = document.getElementById('toast-notificacao');
  if(!el) return;
  el.textContent = texto;
  el.classList.add('ativo', 'pulsar');
  clearTimeout(timeoutToast);
  timeoutToast = setTimeout(()=> el.classList.remove('ativo', 'pulsar'), 4200);
}
//<<< FIM DO TRECHO ORIGINAL 1

export function trocarMostrarToast(fn) { mostrarToast = fn; return fn; }
export function trocarMostrarToastAnimado(fn) { mostrarToastAnimado = fn; return fn; }
export { mostrarToast, mostrarToastAnimado };
concluir('toast', __t0);
