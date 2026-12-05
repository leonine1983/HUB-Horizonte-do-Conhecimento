
(function(){
  try{
    if(typeof window.HUB_RECONSTRUCAO_ATIVA === 'undefined') window.HUB_RECONSTRUCAO_ATIVA = true;   // true = usar o NOVO hub (quando existir)
    if(typeof window.HUB_LEGACY_WORLD === 'undefined') window.HUB_LEGACY_WORLD = false;              // true = forçar o hub ANTIGO (rollback)
    const TAGS = ['HUB-NEW-WORLD','HUB-REGIONS','HUB-FLOATING-ISLANDS','HUB-MUSHROOM-TRIBE','HUB-BOSS','HUB-PROGRESSION','HUB-CINEMATICS','HUB-SERPENT','HUB-CARNIVOROUS-PLANTS','HUB-PERFORMANCE','HUB-AUDIO','HUB-WONDER','HUB-CURRENTS','HUB-EVENTS'];
    const REG = {
      versao: 'v373.763', etapa: 'HR1', fase: 'F0 (auditoria + legado + flags)',
      tags: TAGS.slice(), modulos: {}, registros: [],
      novoHubPermitido(){ return window.HUB_RECONSTRUCAO_ATIVA === true && window.HUB_LEGACY_WORLD !== true; },
      registrarModulo(tag, info){ try{ if(TAGS.indexOf(tag) < 0) return false; REG.modulos[tag] = Object.assign({ desde: REG.etapa }, info || {}); return true; }catch(e){ return false; } },
      registrar(texto){ try{ if(REG.registros.length >= 200) REG.registros.shift(); REG.registros.push(String(texto)); }catch(e){} }
    };
    window.HUB_RECON = REG;
    window.diagnosticarHubReconstrucao = function(){
      const r = { versao: REG.versao, etapa: REG.etapa, fase: REG.fase, HUB_RECONSTRUCAO_ATIVA: window.HUB_RECONSTRUCAO_ATIVA, HUB_LEGACY_WORLD: window.HUB_LEGACY_WORLD, novoHubPermitido: REG.novoHubPermitido(), modulos: Object.keys(REG.modulos), mundoLegadoIntacto: true, obs: 'HR1 nao altera o mundo: so flags + registro. Hub antigo preservado.' };
      try{ console.log('[HUB-RECONSTRUCAO]', r); }catch(e){}
      return r;
    };
    REG.registrar('HR1: flags HUB_RECONSTRUCAO_ATIVA=' + window.HUB_RECONSTRUCAO_ATIVA + ', HUB_LEGACY_WORLD=' + window.HUB_LEGACY_WORLD);
  }catch(e){ try{ console.warn('[HUB-RECONSTRUCAO] falha ao iniciar (ignorada):', e); }catch(_){} }
})();
// ===== fim [HUB-RECONSTRUCAO] =====
  // `var` num <script> clássico, a ligação entra no objeto global e por
  // declaração deste nome existe mais no arquivo.
  var SUPERFICIES_RUA_PARA_SUPORTE_397 = [];
  (function(){
    const MAX_LINHAS_CONSOLE_CARGA = 200; // teto de segurança, evita crescer sem limite numa sessão longa de debug
    let linhasRegistradasConsoleCarga = 0;
    function formatarArgsConsoleCarga(args){
      return Array.from(args).map(a => {
        if(a instanceof Error) return (a.stack || a.message || String(a));
        if(typeof a === 'object' && a !== null) { try { return JSON.stringify(a); } catch(e){ return String(a); } }
        return String(a);
      }).join(' ');
    }
    function registrarLinhaConsoleCarga(texto, classe){
      const lista = document.getElementById('console-debug-carga-lista');
      if(!lista) return; // painel já existe no HTML antes deste script (fica logo acima), mas checagem defensiva não custa nada
      const vazio = lista.querySelector('.console-debug-carga-vazio');
      if(vazio) vazio.remove();
      const linha = document.createElement('div');
      linha.className = 'console-debug-carga-linha ' + classe;
      const hora = new Date().toLocaleTimeString('pt-BR', { hour12:false });
      linha.textContent = '[' + hora + '] ' + texto;
      lista.appendChild(linha);
      linhasRegistradasConsoleCarga++;
      if(linhasRegistradasConsoleCarga > MAX_LINHAS_CONSOLE_CARGA) lista.removeChild(lista.firstChild);
      lista.scrollTop = lista.scrollHeight;
    }
    const consoleErrorOriginalCarga = console.error.bind(console);
    const consoleWarnOriginalCarga = console.warn.bind(console);
    console.error = function(){ registrarLinhaConsoleCarga('❌ ' + formatarArgsConsoleCarga(arguments), 'erro'); consoleErrorOriginalCarga.apply(console, arguments); };
    console.warn = function(){ registrarLinhaConsoleCarga('⚠️ ' + formatarArgsConsoleCarga(arguments), 'aviso'); consoleWarnOriginalCarga.apply(console, arguments); };
    let _ultimoBaixarErroCargaTs = 0;
    let _totalBaixadosErroCarga = 0;
    const INTERVALO_MIN_BAIXAR_ERRO_CARGA_MS = 8000;
    const MAX_BAIXAR_ERRO_CARGA_SESSAO = 10;
    function baixarErroComoTxtCarga(titulo, detalhes){
      try{
        const agora = Date.now();
        if(_totalBaixadosErroCarga >= MAX_BAIXAR_ERRO_CARGA_SESSAO) return;
        if(agora - _ultimoBaixarErroCargaTs < INTERVALO_MIN_BAIXAR_ERRO_CARGA_MS) return;
        _ultimoBaixarErroCargaTs = agora;
        _totalBaixadosErroCarga++;
        const conteudo = '===== ERRO DE CARREGAMENTO (download automático) =====\n'
          + 'Data/hora: ' + new Date().toLocaleString('pt-BR') + '\n'
          + 'Título: ' + titulo + '\n'
          + 'Navegador: ' + navigator.userAgent + '\n'
          + 'URL: ' + location.href + '\n\n'
          + detalhes;
        const blob = new Blob([conteudo], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'erro-carregamento-' + Date.now() + '.txt';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      }catch(erroAoBaixarCarga){ /* nunca travar o carregamento por causa do download automático */ }
    }
    window.addEventListener('error', function(ev){
      const msg = ev.error ? (ev.error.stack || ev.error.message) : ev.message;
      registrarLinhaConsoleCarga('💥 ' + msg + ' (' + (ev.filename||'') + ':' + (ev.lineno||'?') + ')', 'erro');
      baixarErroComoTxtCarga('Erro de carregamento', msg + '\nArquivo: ' + (ev.filename||'?') + '\nLinha: ' + (ev.lineno||'?') + '\nColuna: ' + (ev.colno||'?'));
    });
    window.addEventListener('unhandledrejection', function(ev){
      const motivo = ev.reason && (ev.reason.stack || ev.reason.message || ev.reason);
      registrarLinhaConsoleCarga('💥 Promise rejeitada: ' + motivo, 'erro');
      baixarErroComoTxtCarga('Promise rejeitada (carregamento)', String(motivo));
    });
    document.addEventListener('DOMContentLoaded', function(){
      const btnLimparConsoleCarga = document.getElementById('console-debug-carga-limpar');
      if(btnLimparConsoleCarga) btnLimparConsoleCarga.addEventListener('click', function(){
        const lista = document.getElementById('console-debug-carga-lista');
        if(lista) lista.innerHTML = '<div class="console-debug-carga-vazio">Nenhum erro registrado ainda.</div>';
        linhasRegistradasConsoleCarga = 0;
      });
    });
  })();
  (function(){
    const salvo = localStorage.getItem('zc_tema');
    if(salvo === 'escuro') document.body.classList.add('tema-escuro');
    document.addEventListener('DOMContentLoaded', ()=>{
      const btn = document.getElementById('botao-tema');
      const atualizarIcone = ()=>{ btn.textContent = document.body.classList.contains('tema-escuro') ? '☀️' : '🌙'; };
      atualizarIcone();
      btn.addEventListener('click', ()=>{
        document.body.classList.toggle('tema-escuro');
        localStorage.setItem('zc_tema', document.body.classList.contains('tema-escuro') ? 'escuro' : 'claro');
        atualizarIcone();
      });
    });
  })();
