// [M5 Etapa 6] Log de diagnóstico. O trecho entre os marcadores é ORIGINAL de modulo-principal.js, movido sem alterar a lógica
// (sha256 no manifesto). `logDiagnostico` e `_logDiagnosticoPendenteSalvar` são reatribuídos fora daqui: use os setters.
import { marcar, concluir } from '../nucleo/registro-modulos.js';
const __t0 = marcar('log-diagnostico');
//>>> TRECHO ORIGINAL
const CHAVE_LOG_DIAGNOSTICO = 'zonas_conhecimento_log_diagnostico_v1';
const MAX_ENTRADAS_LOG_DIAGNOSTICO = 3000;
const inicioSessaoLog = performance.now();
let logDiagnostico = [];
try{
  const salvoAnterior = localStorage.getItem(CHAVE_LOG_DIAGNOSTICO);
  if(salvoAnterior){
    const analisado = JSON.parse(salvoAnterior);
    if(Array.isArray(analisado)) logDiagnostico = analisado.slice(-MAX_ENTRADAS_LOG_DIAGNOSTICO);
  }
}catch(erroCarregarLogDiagnostico){
}
logDiagnostico.push({ hora: new Date().toLocaleTimeString('pt-BR'), tSessao: 0, tipo: 'sessao', msg: '=== NOVA SESSÃO INICIADA ===' });
let _logDiagnosticoPendenteSalvar = false;
function registrarLogDiagnostico(tipo, msg){
  const tSessao = (performance.now() - inicioSessaoLog)/1000;
  logDiagnostico.push({ hora: new Date().toLocaleTimeString('pt-BR'), tSessao: +tSessao.toFixed(2), tipo, msg: String(msg) });
  if(logDiagnostico.length > MAX_ENTRADAS_LOG_DIAGNOSTICO){
    logDiagnostico.splice(0, logDiagnostico.length - MAX_ENTRADAS_LOG_DIAGNOSTICO);
  }
  _logDiagnosticoPendenteSalvar = true;
}
// ler linha por linha.
function registrarEventoDiagnostico(msg){
  try{ registrarLogDiagnostico('evento', msg); }catch(e){ /* nunca trava o jogo por causa do log */ }
}
function salvarLogDiagnosticoSeNecessario(){
  if(!_logDiagnosticoPendenteSalvar) return;
  _logDiagnosticoPendenteSalvar = false;
  try{ localStorage.setItem(CHAVE_LOG_DIAGNOSTICO, JSON.stringify(logDiagnostico)); }
  catch(erroSalvarLogDiagnostico){ /* ex.: localStorage cheio — não é crítico, o buffer em memória continua valendo */ }
}
setInterval(salvarLogDiagnosticoSeNecessario, 5000);
window.addEventListener('pagehide', salvarLogDiagnosticoSeNecessario);
window.addEventListener('beforeunload', salvarLogDiagnosticoSeNecessario);
// inspeciona via DevTools).
(function envolverConsoleParaLogDiagnostico(){
  const originais = { log: console.log.bind(console), warn: console.warn.bind(console), error: console.error.bind(console) };
  function formatarArgsLog(args){
    return args.map(a=>{
      if(a instanceof Error) return a.message + (a.stack ? ('\n'+a.stack) : '');
      if(typeof a === 'object' && a !== null){ try{ return JSON.stringify(a); }catch(e){ return String(a); } }
      return String(a);
    }).join(' ');
  }
  console.log = function(...args){ try{ registrarLogDiagnostico('log', formatarArgsLog(args)); }catch(e){} originais.log(...args); };
  console.warn = function(...args){ try{ registrarLogDiagnostico('warn', formatarArgsLog(args)); }catch(e){} originais.warn(...args); };
  console.error = function(...args){ try{ registrarLogDiagnostico('error', formatarArgsLog(args)); }catch(e){} originais.error(...args); };
})();
// [NOVO v224 — Fase 6 do redesign de HUD, "Layout Manager"] Antes desta
function obterOrientacaoAtual(){
  return (screen.orientation && screen.orientation.type) || (window.innerWidth > window.innerHeight ? 'landscape' : 'portrait');
}
let _ultimaOrientacaoDiagnostico = obterOrientacaoAtual();
let _timeoutResizeDiagnostico = null;
window.addEventListener('resize', ()=>{
  clearTimeout(_timeoutResizeDiagnostico);
  _timeoutResizeDiagnostico = setTimeout(()=>{
    try{
      const orientacaoAtual = obterOrientacaoAtual();
      if(orientacaoAtual !== _ultimaOrientacaoDiagnostico){
        registrarEventoDiagnostico(`Tela girou: ${_ultimaOrientacaoDiagnostico} -> ${orientacaoAtual} (${window.innerWidth}x${window.innerHeight})`);
        _ultimaOrientacaoDiagnostico = orientacaoAtual;
      } else {
        registrarEventoDiagnostico(`Viewport redimensionado: ${window.innerWidth}x${window.innerHeight}`);
      }
    }catch(erroResizeDiagnostico){ /* nunca trava o jogo por causa do log */ }
  }, 250);
});

//<<< FIM DO TRECHO ORIGINAL
export function redefinirLogDiagnostico(novo) { logDiagnostico = novo; }
export function marcarLogDiagnosticoPendente(v) { _logDiagnosticoPendenteSalvar = v; }
export { CHAVE_LOG_DIAGNOSTICO, MAX_ENTRADAS_LOG_DIAGNOSTICO, inicioSessaoLog, logDiagnostico, registrarLogDiagnostico,
         registrarEventoDiagnostico, salvarLogDiagnosticoSeNecessario, obterOrientacaoAtual };
concluir('log-diagnostico', __t0);
