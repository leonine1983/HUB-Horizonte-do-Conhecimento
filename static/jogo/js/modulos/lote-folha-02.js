// [M5 Etapa 6] Lote de funções/constantes folha (fechadas: só usam o próprio lote, THREE e globais do navegador), movidas na Etapa 6. Os trechos entre os marcadores são ORIGINAIS de modulo-principal.js,
// movidos sem alterar a lógica (sha256 no manifesto).
import { marcar, concluir } from '../nucleo/registro-modulos.js';
import { THREE } from '../nucleo/carregador-three.js';
const __t0 = marcar('lote-folha-02');
//>>> TRECHO ORIGINAL 1
const KR_DADOS_HISTORIA = {
  supremo: { id:'GUARDIAO_SUPREMO', nome:'Aurion', titulo:'Guardião Supremo do Horizonte', sede:'Capital do Horizonte (HUB)',
    lenda:'No começo, o Horizonte era uma só Luz. No dia do Grande Esquecimento ela se partiu em Sete Fragmentos, e cada reino ficou com um. Sem a Luz inteira, os reinos esqueceram como conversar e começaram as disputas. Aurion vigia a Capital e só pode reunir os Fragmentos com a ajuda de um Guardião da Jornada.' },
  fragmentos: [
    { n:1, id:'FRAG_VIDA', nome:'Fragmento da Vida', reino:'REINO_ARVORES_VIVAS' }, { n:2, id:'FRAG_ENERGIA', nome:'Fragmento da Energia', reino:'REINO_VULCANICO' },
    { n:3, id:'FRAG_MEMORIA', nome:'Fragmento da Memória', reino:'REINO_GELO' }, { n:4, id:'FRAG_TEMPO', nome:'Fragmento do Tempo', reino:'REINO_DESERTO' },
    { n:5, id:'FRAG_RITMO', nome:'Fragmento do Ritmo', reino:'REINO_SUBMARINO' }, { n:6, id:'FRAG_LIBERDADE', nome:'Fragmento da Liberdade', reino:'REINO_CELESTE' },
    { n:7, id:'FRAG_PALAVRA', nome:'Fragmento da Palavra', reino:'REINO_LETRAS' }
  ],
  reinos: [
    { id:'REINO_ARVORES_VIVAS', nome:'Reino das Árvores Vivas', mundo:'MUNDO_FLORESTA', destino:'reino_arvores', motor:'REINO_ARVORES_VIVAS', papel:'principal',
      brasao:{ emoji:'🌳', forma:'escudo', cor1:'#1f6b3a', cor2:'#a8d08d', acento:'#f2e2a0' },
      governante:{ id:'GOV_JATOBA', nome:'Dona Jatobá', titulo:'Guardiã das Raízes', personalidade:'Paciente e sábia, mas desconfia de quem tem pressa.', virtude:'paciência', defeito:'resistência a mudanças' },
      descricao:'Árvores que conversam e caminham devagar, guiadas por Dona Jatobá.', aliados:['REINO_SUBMARINO'], missoes:[{ id:'ma_plantar', titulo:'Cada semente no seu tempo', area:'ciências' }, { id:'ma_trilha', titulo:'A trilha das raízes', area:'lógica' }] },
    { id:'REINO_VULCANICO', nome:'Reino Vulcânico', mundo:'MUNDO_VULCANICO', destino:'reino_vulcanico', motor:'REINO_VULCANICO', papel:'principal',
      brasao:{ emoji:'🌋', forma:'losango', cor1:'#a3260f', cor2:'#f08a24', acento:'#ffe08a' },
      governante:{ id:'GOV_BRASA', nome:'Capitão Brasa', titulo:'Senhor das Forjas Vivas', personalidade:'Esquentado, mas muito generoso com quem trabalha duro.', virtude:'coragem generosa', defeito:'pavio curto' },
      descricao:'Forjas, pontes de lava e artesãos de fogo comandados por Capitão Brasa.', aliados:['REINO_INVENTORES'], missoes:[{ id:'mv_forja', titulo:'Pesos e medidas da forja', area:'matemática' }, { id:'mv_cinzas', titulo:'Para onde vão as cinzas?', area:'ciências' }] },
    { id:'REINO_GELO', nome:'Reino do Gelo', mundo:'MUNDO_GELO', destino:'reino_gelo', motor:'REINO_GELO', papel:'principal',
      brasao:{ emoji:'❄️', forma:'escudo', cor1:'#2a6f97', cor2:'#cfeaf7', acento:'#ffffff' },
      governante:{ id:'GOV_NIVEA', nome:'Rainha Nívea', titulo:'Regente do Silêncio Branco', personalidade:'Reservada e muito honesta; demora a confiar, mas nunca quebra uma promessa.', virtude:'lealdade', defeito:'timidez' },
      descricao:'Geleiras e cristais que guardam lembranças, sob o cuidado da Rainha Nívea.', aliados:['REINO_CELESTE', 'REINO_SUBMARINO'], missoes:[{ id:'mg_cristais', titulo:'Cristais de lembrança', area:'interpretação' }, { id:'mg_degelo', titulo:'O ritmo do degelo', area:'matemática' }] },
    { id:'REINO_DESERTO', nome:'Reino Desértico', mundo:'MUNDO_DESERTO', destino:'reino_deserto', motor:'REINO_DESERTO', papel:'principal',
      brasao:{ emoji:'🏜️', forma:'sol', cor1:'#c2813a', cor2:'#f4d58d', acento:'#7a3b12' },
      governante:{ id:'GOV_DUNAR', nome:'Mestre Dunar', titulo:'Guia das Caravanas', personalidade:'Comerciante esperto e justo; adora um acordo bem feito.', virtude:'justiça nos acordos', defeito:'apego às próprias contas' },
      descricao:'Oásis, dunas e caravanas que seguem as estrelas com Mestre Dunar.', aliados:['REINO_RUINAS'], missoes:[{ id:'md_caravana', titulo:'A conta da caravana', area:'matemática' }, { id:'md_estrelas', titulo:'Mapa das estrelas', area:'lógica' }] },
    { id:'REINO_SUBMARINO', nome:'Reino Submarino', mundo:'MUNDO_OCEANO', destino:'oceano', motor:null, papel:'principal',
      brasao:{ emoji:'🌊', forma:'concha', cor1:'#0b4f6c', cor2:'#35b6b4', acento:'#e6fbff' },
      governante:{ id:'GOV_MARE', nome:'Almirante Marejada', titulo:'Guardiã das Marés', personalidade:'Calma por fora, firme por dentro; cuida do mar como de uma família.', virtude:'cuidado', defeito:'teimosia quando o mar está em perigo' },
      descricao:'Recifes, cardumes e correntes protegidos pela Almirante Marejada. (Usa o Oceano que já existe.)', aliados:['REINO_ARVORES_VIVAS', 'REINO_GELO'], missoes:[{ id:'ms_mare', titulo:'A tábua das marés', area:'matemática' }, { id:'ms_recife', titulo:'Quem mora no recife?', area:'ciências' }] },
    { id:'REINO_CELESTE', nome:'Reino Celeste', mundo:'MUNDO_CELESTE', destino:'reino_celeste', motor:'REINO_CELESTE', papel:'principal',
      brasao:{ emoji:'☁️', forma:'losango', cor1:'#5b8def', cor2:'#d6e6ff', acento:'#fff3b0' },
      governante:{ id:'GOV_ZEFIRA', nome:'Condessa Zéfira', titulo:'Regente dos Ventos', personalidade:'Sonhadora e distraída; vive em dez ideias ao mesmo tempo.', virtude:'imaginação', defeito:'esquece compromissos' },
      descricao:'Ilhas flutuantes e correntes de vento governadas pela Condessa Zéfira.', aliados:['REINO_GELO', 'REINO_SERES_FANTASTICOS'], missoes:[{ id:'mc_vento', titulo:'Rosa dos ventos', area:'lógica' }, { id:'mc_ilhas', titulo:'Contando ilhas', area:'matemática' }] },
    { id:'REINO_LETRAS', nome:'Reino das Letras', mundo:'MUNDO_LETRAS', destino:'reino_letras', motor:'REINO_LETRAS', papel:'principal',
      brasao:{ emoji:'🔤', forma:'escudo', cor1:'#6a2c91', cor2:'#f5c6ff', acento:'#ffe45c' },
      governante:{ id:'GOV_VIRGULA', nome:'Mestra Vírgula', titulo:'Regente das Letras', personalidade:'Curiosa e exigente com a clareza; adora uma boa pergunta.', virtude:'sabedoria', defeito:'perfeccionismo' },
      descricao:'Um mundo em que letras, números e símbolos ganham vida, com a Mestra Vírgula.', aliados:['REINO_RUINAS'], missoes:[{ id:'ml_silabas', titulo:'Sílabas que caminham', area:'alfabetização' }, { id:'ml_algoritmo', titulo:'A receita do algoritmo', area:'programação' }] },
    { id:'REINO_RUINAS', nome:'Reino das Ruínas Antigas', mundo:'MUNDO_RUINAS', destino:'reino_ruinas', motor:'REINO_RUINAS', papel:'regente',
      brasao:{ emoji:'🏛️', forma:'escudo', cor1:'#6b6b5e', cor2:'#d8d2b8', acento:'#c9a227' },
      governante:{ id:'GOV_ECOAR', nome:'Arquivista Ecoar', titulo:'Guardião da Memória Antiga', personalidade:'Calado e observador; só fala quando tem certeza.', virtude:'memória', defeito:'guarda segredos demais' },
      descricao:'Templos e arquivos de pedra que lembram como era o Horizonte inteiro.', aliados:['REINO_DESERTO', 'REINO_LETRAS'], missoes:[{ id:'mr_arquivo', titulo:'O arquivo esquecido', area:'interpretação' }] },
    { id:'REINO_INVENTORES', nome:'Reino dos Inventores', mundo:'MUNDO_INVENTORES', destino:'reino_inventores', motor:'REINO_INVENTORES', papel:'regente',
      brasao:{ emoji:'⚙️', forma:'engrenagem', cor1:'#4a4e69', cor2:'#c9ada7', acento:'#ffd166' },
      governante:{ id:'GOV_GIRA', nome:'Engenheira Gira', titulo:'Regente das Oficinas', personalidade:'Inquieta e criativa; testa tudo, até o que já funciona.', virtude:'criatividade', defeito:'pressa' },
      descricao:'Oficinas, máquinas e engenhocas inventadas pela Engenheira Gira.', aliados:['REINO_VULCANICO'], missoes:[{ id:'mi_engrenagem', titulo:'A engrenagem que faltava', area:'lógica' }] },
    { id:'REINO_SERES_FANTASTICOS', nome:'Reino dos Seres Fantásticos', mundo:'MUNDO_SERES_FANTASTICOS', destino:'reino_seres', motor:'REINO_SERES_FANTASTICOS', papel:'regente',
      brasao:{ emoji:'🦄', forma:'sol', cor1:'#b5179e', cor2:'#ffd6f5', acento:'#7209b7' },
      governante:{ id:'GOV_BOSQUE', nome:'Mãe do Bosque', titulo:'Regente do Conselho Encantado', personalidade:'Acolhedora e brincalhona; resolve tudo com uma boa conversa.', virtude:'acolhimento', defeito:'foge das brigas' },
      descricao:'Criaturas encantadas que decidem tudo em conselho, com a Mãe do Bosque.', aliados:['REINO_CELESTE'], missoes:[{ id:'mf_conselho', titulo:'O conselho das criaturas', area:'interpretação' }] }
  ],
  conflitos: [
    { id:'conf_agua', entre:['REINO_DESERTO', 'REINO_GELO'], titulo:'A disputa pelo degelo', tema:'matemática (frações e partilha justa)', resolucao:'dividir a água do degelo de forma justa entre os dois reinos' },
    { id:'conf_cinzas', entre:['REINO_VULCANICO', 'REINO_ARVORES_VIVAS'], titulo:'Cinzas sobre as folhas', tema:'ciências (ciclos e aceiros)', resolucao:'criar uma faixa segura entre a floresta e as cinzas' },
    { id:'conf_mensagens', entre:['REINO_CELESTE', 'REINO_LETRAS'], titulo:'Mensagens levadas pelo vento', tema:'alfabetização e interpretação', resolucao:'reorganizar as palavras espalhadas e combinar um jeito de enviar mensagens' },
    { id:'conf_mare', entre:['REINO_SUBMARINO', 'REINO_INVENTORES'], titulo:'A maré e o porto', tema:'ciências e engenharia', resolucao:'projetar um porto que não suje o recife' },
    { id:'conf_arquivo', entre:['REINO_RUINAS', 'REINO_INVENTORES'], titulo:'De quem é o arquivo antigo?', tema:'lógica e história', resolucao:'catalogar o arquivo e combinar regras de uso' },
    { id:'conf_habitat', entre:['REINO_SERES_FANTASTICOS', 'REINO_ARVORES_VIVAS'], titulo:'Limites do bosque', tema:'interpretação de regras', resolucao:'ler o mapa e combinar os limites de cada um' }
  ]
};
function KR_validarHistoria(H){
  const er = [], ids = new Set(), mundos = new Set(), destinos = new Set(), govs = new Set(), COR = /^#[0-9a-fA-F]{6}$/, set = function(s, v, msg){ if(s.has(v)) er.push(msg + ': ' + v); s.add(v); };
  const reinos = H.reinos || []; reinos.forEach(function(r){ set(ids, r.id, 'reino duplicado'); set(mundos, r.mundo, 'mundo duplicado'); set(destinos, r.destino, 'destino duplicado'); set(govs, r.governante && r.governante.id, 'governante duplicado');
    if(!/^REINO_[A-Z_]+$/.test(r.id)) er.push('id de reino inválido: ' + r.id); if(!/^MUNDO_[A-Z0-9_]+$/.test(r.mundo)) er.push('id de mundo inválido: ' + r.mundo); if(!/^[a-z][a-z0-9_]{1,30}$/.test(r.destino)) er.push('id de destino inválido: ' + r.destino);
    ['cor1', 'cor2', 'acento'].forEach(function(k){ if(!(r.brasao && COR.test(r.brasao[k]))) er.push('cor inválida em ' + r.id + '.' + k); }); if(!(r.brasao && r.brasao.emoji)) er.push('brasão sem emoji: ' + r.id);
    if(!(r.governante && r.governante.nome && r.governante.titulo && r.governante.personalidade)) er.push('governante incompleto: ' + r.id); if(r.papel !== 'principal' && r.papel !== 'regente') er.push('papel inválido: ' + r.id);
    if(!(r.missoes && r.missoes.length)) er.push('sem missões: ' + r.id); });
  const por = {}; reinos.forEach(function(r){ por[r.id] = r; });
  reinos.forEach(function(r){ (r.aliados || []).forEach(function(a){ if(!por[a]) er.push('aliado inexistente: ' + r.id + '→' + a); else if((por[a].aliados || []).indexOf(r.id) < 0) er.push('aliança não é recíproca: ' + r.id + '↔' + a); if(a === r.id) er.push('aliado de si mesmo: ' + r.id); }); });
  const cids = new Set(); (H.conflitos || []).forEach(function(c){ set(cids, c.id, 'conflito duplicado'); if(!(c.entre && c.entre.length === 2 && por[c.entre[0]] && por[c.entre[1]] && c.entre[0] !== c.entre[1])) er.push('conflito com reinos inválidos: ' + c.id); else if((por[c.entre[0]].aliados || []).indexOf(c.entre[1]) >= 0) er.push('conflito entre aliados: ' + c.id); });
  const fr = H.fragmentos || []; if(fr.length !== 7) er.push('são necessários 7 fragmentos, há ' + fr.length); const fr_r = new Set(), fr_i = new Set();
  fr.forEach(function(f, i){ if(f.n !== i + 1) er.push('fragmento fora de ordem: ' + f.id); set(fr_i, f.id, 'fragmento duplicado'); set(fr_r, f.reino, 'dois fragmentos no mesmo reino'); if(!por[f.reino]) er.push('fragmento em reino inexistente: ' + f.reino); else if(por[f.reino].papel !== 'principal') er.push('fragmento em reino que não é principal: ' + f.reino); });
  const prin = reinos.filter(function(r){ return r.papel === 'principal'; }); if(prin.length !== 7) er.push('são necessários 7 governantes principais, há ' + prin.length);
  prin.forEach(function(r){ if(!fr_r.has(r.id)) er.push('principal sem fragmento: ' + r.id); if(!(H.conflitos || []).some(function(c){ return c.entre.indexOf(r.id) >= 0; })) er.push('principal sem conflito para mediar: ' + r.id); });
  if(reinos.length !== 10) er.push('são necessários 10 reinos, há ' + reinos.length); if(!(H.supremo && H.supremo.nome && H.supremo.lenda)) er.push('Guardião Supremo incompleto');
  return er;
}
function KR_criarHistoria(D, H){
  H = H || KR_DADOS_HISTORIA; const er = KR_validarHistoria(H); if(er.length) throw new Error('[KR-E6] dados inválidos: ' + er.join('; '));
  const por = {}; H.reinos.forEach(function(r){ por[r.id] = r; }); const confs = {}; H.conflitos.forEach(function(c){ confs[c.id] = c; }); const govDe = {}; H.reinos.forEach(function(r){ govDe[r.governante.id] = r.id; });
  const fragDe = {}; H.fragmentos.forEach(function(f){ fragDe[f.reino] = f; }); const CONF0 = 30, BONUS = 20;
  const fresco = function(){ const c = {}; H.reinos.forEach(function(r){ c[r.governante.id] = CONF0; }); return { v:1, fragmentos:[], conflitos:{}, confianca:c, convocacao:false }; };
  let E = null;
  function sanear(o){   // aceita só ids conhecidos; nunca confia no que foi salvo
    const e = fresco(); if(!o || typeof o !== 'object') return e;
    if(Array.isArray(o.fragmentos)) o.fragmentos.forEach(function(id){ if(H.fragmentos.some(function(f){ return f.id === id; }) && e.fragmentos.indexOf(id) < 0) e.fragmentos.push(id); });
    if(o.conflitos && typeof o.conflitos === 'object') Object.keys(o.conflitos).forEach(function(k){ if(confs[k] && o.conflitos[k] === 'mediado') e.conflitos[k] = 'mediado'; });
    if(o.confianca && typeof o.confianca === 'object') Object.keys(o.confianca).forEach(function(k){ const v = +o.confianca[k]; if(govDe[k] && isFinite(v)) e.confianca[k] = Math.max(0, Math.min(100, Math.round(v))); });
    e.convocacao = e.fragmentos.length === H.fragmentos.length; return e;
  }
  const est = function(){ if(E === null) E = sanear(D.ler()); return E; };
  const persistir = function(){ try{ const r = D.salvar(JSON.parse(JSON.stringify(E))); return !(r && r.ok === false); }catch(_){ return false; } };
  const clone = function(x){ return JSON.parse(JSON.stringify(x)); };
  function conflitosDe(id){ return H.conflitos.filter(function(c){ return c.entre.indexOf(id) >= 0; }); }
  function podeColetar(id){
    const r = por[id]; if(!r) return { ok:false, motivo:'reino_desconhecido' }; const f = fragDe[id]; if(!f) return { ok:false, motivo:'sem_fragmento' };
    if(est().fragmentos.indexOf(f.id) >= 0) return { ok:false, motivo:'ja_coletado' };
    const abertos = conflitosDe(id).filter(function(c){ return est().conflitos[c.id] !== 'mediado'; }).map(function(c){ return c.id; });
    return abertos.length ? { ok:false, motivo:'conflitos_abertos', abertos:abertos } : { ok:true, motivo:'ok', fragmento:f.id };
  }
  return {
    supremo:function(){ return clone(H.supremo); }, reinos:function(){ return H.reinos.map(function(r){ return r.id; }); }, reino:function(id){ return por[id] ? clone(por[id]) : null; }, fragmentos:function(){ return clone(H.fragmentos); },
    governante:function(id){ return por[id] ? clone(por[id].governante) : null; }, conflitos:function(){ return H.conflitos.map(function(c){ return Object.assign(clone(c), { estado:est().conflitos[c.id] || 'aberto' }); }); },
    relacoes:function(id){ const r = por[id]; if(!r) return null; return { aliados:(r.aliados || []).slice(), conflitos:conflitosDe(id).map(function(c){ return { id:c.id, com:c.entre[0] === id ? c.entre[1] : c.entre[0], estado:est().conflitos[c.id] || 'aberto' }; }) }; },
    estado:function(){ return clone(est()); }, progresso:function(){ return { coletados:est().fragmentos.length, total:H.fragmentos.length, convocacao:est().convocacao }; },
    mediarConflito:function(id){
      const c = confs[id]; if(!c) return { ok:false, motivo:'conflito_desconhecido' }; const e = est(); if(e.conflitos[id] === 'mediado') return { ok:false, motivo:'ja_mediado' };
      e.conflitos[id] = 'mediado'; c.entre.forEach(function(rid){ const g = por[rid].governante.id; e.confianca[g] = Math.min(100, e.confianca[g] + BONUS); });
      return { ok:true, motivo:'ok', salvo:persistir(), confianca:clone(e.confianca) };
    },
    podeColetar:podeColetar,
    coletarFragmento:function(id){
      const p = podeColetar(id); if(!p.ok) return p; const e = est(); e.fragmentos.push(p.fragmento); const completo = e.fragmentos.length === H.fragmentos.length; e.convocacao = completo;
      return { ok:true, motivo:'ok', fragmento:p.fragmento, completo:completo, salvo:persistir() };
    },
    reiniciar:function(){ E = fresco(); return { ok:true, salvo:persistir() }; },
    // descritor puro da placa monumental (nome, brasão, cores, governante) — lido pelo construtor visual e pelo sistema de destinos
    descreverPlaca:function(id){ const r = por[id]; if(!r) return null; const f = fragDe[id] || null;
      return { reino:r.id, destino:r.destino, mundo:r.mundo, nome:r.nome, brasao:clone(r.brasao), governante:{ nome:r.governante.nome, titulo:r.governante.titulo }, papel:r.papel, subtitulo:(r.papel === 'principal' ? 'Governante: ' : 'Regente: ') + r.governante.nome, fragmento:f ? { id:f.id, nome:f.nome, coletado:est().fragmentos.indexOf(f.id) >= 0 } : null, descricao:r.descricao }; },
    diagnostico:function(){ return { versao:'KR-E06', reinos:H.reinos.length, progresso:{ coletados:est().fragmentos.length, total:H.fragmentos.length }, conflitosMediados:Object.keys(est().conflitos).length, convocacao:est().convocacao }; }
  };
}
function KR_desenharLetreiro(ctx, d, w, h){   // desenha a placa num contexto 2D (puro: testável com ctx falso)
  const g = ctx.createLinearGradient(0, 0, w, h); g.addColorStop(0, d.brasao.cor1); g.addColorStop(1, d.brasao.cor2); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  ctx.lineWidth = Math.round(h * 0.035); ctx.strokeStyle = d.brasao.acento; ctx.strokeRect(ctx.lineWidth, ctx.lineWidth, w - 2 * ctx.lineWidth, h - 2 * ctx.lineWidth);
  const cx = h * 0.5, cy = h * 0.5, R = h * 0.3; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,0.88)'; ctx.fill(); ctx.lineWidth = Math.round(h * 0.02); ctx.strokeStyle = d.brasao.acento; ctx.stroke();
  ctx.textBaseline = 'middle'; ctx.textAlign = 'center'; ctx.font = Math.round(R * 1.2) + 'px system-ui, sans-serif'; ctx.fillStyle = '#222'; ctx.fillText(d.brasao.emoji, cx, cy + 2);
  ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 6;
  ctx.font = '800 ' + Math.round(h * 0.15) + 'px system-ui, sans-serif'; ctx.fillText(d.nome, h * 0.95, h * 0.32, w - h * 1.05);
  ctx.font = '600 ' + Math.round(h * 0.09) + 'px system-ui, sans-serif'; ctx.fillText(d.subtitulo, h * 0.95, h * 0.56, w - h * 1.05); ctx.fillText(d.governante.titulo, h * 0.95, h * 0.72, w - h * 1.05);
  if(d.fragmento){ ctx.font = '700 ' + Math.round(h * 0.075) + 'px system-ui, sans-serif'; ctx.fillStyle = d.brasao.acento; ctx.fillText((d.fragmento.coletado ? '✦ ' : '◇ ') + d.fragmento.nome, h * 0.95, h * 0.88, w - h * 1.05); }
  ctx.shadowBlur = 0;
}
function KR_testarHistoria(fabrica){
  const R = [], ok = function(nome, cond, det){ R.push({ nome:nome, ok:!!cond, det:det }); };
  const clone = function(x){ return JSON.parse(JSON.stringify(x)); }, H0 = KR_DADOS_HISTORIA;
  ok('dados oficiais válidos (10 reinos, 7 principais, 7 fragmentos, alianças recíprocas, 6 conflitos)', KR_validarHistoria(H0).length === 0, KR_validarHistoria(H0).join('; '));
  const quebra = function(f){ const h = clone(H0); f(h); return KR_validarHistoria(h).length > 0; };
  ok('validador detecta dados quebrados', quebra(function(h){ h.fragmentos.pop(); }) && quebra(function(h){ h.reinos[0].aliados = ['REINO_LETRAS']; }) && quebra(function(h){ h.reinos[0].brasao.cor1 = 'verde'; }) && quebra(function(h){ h.conflitos[0].entre = ['REINO_RUINAS', 'REINO_LETRAS']; }) && quebra(function(h){ h.fragmentos[0].reino = 'REINO_RUINAS'; }) && quebra(function(h){ h.reinos[1].destino = h.reinos[0].destino; }) && quebra(function(h){ h.conflitos.pop(); h.conflitos = h.conflitos.filter(function(c){ return c.id !== 'conf_agua'; }); }));
  const mk = function(salvo){ const S = { v:salvo, grava:0, falha:false }; const D = { ler:function(){ return S.v; }, salvar:function(o){ if(S.falha) return { ok:false, motivo:'travado' }; S.grava++; S.v = JSON.parse(JSON.stringify(o)); return { ok:true }; } }; return { S:S, K:(fabrica || KR_criarHistoria)(D) }; };
  { const w = mk(undefined); ok('estado inicial: 0/7, nenhum conflito mediado, confiança 30', JSON.stringify(w.K.progresso()) === '{"coletados":0,"total":7,"convocacao":false}' && Object.keys(w.K.estado().confianca).length === 10 && Object.values(w.K.estado().confianca).every(function(v){ return v === 30; })); }
  { const w = mk(undefined), p = w.K.podeColetar('REINO_GELO'); ok('fragmento bloqueado com conflitos abertos; reino regente não tem fragmento', !p.ok && p.motivo === 'conflitos_abertos' && p.abertos[0] === 'conf_agua' && w.K.podeColetar('REINO_RUINAS').motivo === 'sem_fragmento' && w.K.podeColetar('X').motivo === 'reino_desconhecido' && !w.K.coletarFragmento('REINO_GELO').ok); }
  { const w = mk(undefined), r = w.K.mediarConflito('conf_agua'), r2 = w.K.mediarConflito('conf_agua'); ok('mediar: confiança +20 dos dois lados, idempotente, persiste', r.ok && r.salvo && !r2.ok && r2.motivo === 'ja_mediado' && w.K.estado().confianca.GOV_NIVEA === 50 && w.K.estado().confianca.GOV_DUNAR === 50 && w.S.grava === 1 && !w.K.mediarConflito('x').ok); }
  { const w = mk(undefined); w.K.mediarConflito('conf_agua'); const a = w.K.podeColetar('REINO_GELO'), c = w.K.coletarFragmento('REINO_GELO'), d = w.K.coletarFragmento('REINO_GELO'); ok('coleta após mediar; não coleta duas vezes', a.ok && c.ok && !c.completo && !d.ok && d.motivo === 'ja_coletado' && w.K.progresso().coletados === 1); }
  { const w = mk(undefined); const alvo = { REINO_ARVORES_VIVAS:['conf_cinzas', 'conf_habitat'], REINO_VULCANICO:['conf_cinzas'], REINO_GELO:['conf_agua'], REINO_DESERTO:['conf_agua'], REINO_SUBMARINO:['conf_mare'], REINO_CELESTE:['conf_mensagens'], REINO_LETRAS:['conf_mensagens'] }; let ultimo = null; let ant = null;
    w.K.reinos().forEach(function(id){ if(!alvo[id]) return; alvo[id].forEach(function(c){ w.K.mediarConflito(c); }); ant = w.K.progresso(); ultimo = w.K.coletarFragmento(id); });
    ok('7 fragmentos → completo, Convocação do Guardião Supremo liberada', ultimo.ok && ultimo.completo && w.K.progresso().convocacao === true && w.K.progresso().coletados === 7); }
  { const w = mk(undefined); w.K.mediarConflito('conf_mare'); const w2 = mk(JSON.parse(JSON.stringify(w.S.v))); ok('persistência: novo carregamento relê estado', JSON.stringify(w2.K.estado().conflitos) === '{"conf_mare":"mediado"}' && w2.K.estado().confianca.GOV_MARE === 50); }
  { const lixo = { fragmentos:['FRAG_VIDA', 'FRAG_FALSO', 'FRAG_VIDA'], conflitos:{ conf_agua:'mediado', conf_x:'mediado', conf_mare:'aberto' }, confianca:{ GOV_NIVEA:500, GOV_FALSO:5, GOV_MARE:'abc' }, convocacao:true }; const w = mk(lixo); const e = w.K.estado();
    ok('estado salvo corrompido/adulterado é saneado', JSON.stringify(e.fragmentos) === '["FRAG_VIDA"]' && JSON.stringify(e.conflitos) === '{"conf_agua":"mediado"}' && e.confianca.GOV_NIVEA === 100 && e.confianca.GOV_MARE === 30 && !('GOV_FALSO' in e.confianca) && e.convocacao === false && mk('lixo não é objeto').K.progresso().coletados === 0); }
  { const w = mk(undefined); w.S.falha = true; const r = w.K.mediarConflito('conf_agua'); ok('save travado: ação vale em memória e reporta salvo=false', r.ok && r.salvo === false && w.K.estado().conflitos.conf_agua === 'mediado'); }
  { const w = mk(undefined), rl = w.K.relacoes('REINO_ARVORES_VIVAS'); ok('relações: aliados e conflitos com o estado', rl.aliados[0] === 'REINO_SUBMARINO' && rl.conflitos.length === 2 && rl.conflitos.every(function(c){ return c.estado === 'aberto'; }) && w.K.relacoes('X') === null); }
  { const w = mk(undefined), p = w.K.descreverPlaca('REINO_LETRAS'), q = w.K.descreverPlaca('REINO_RUINAS'); ok('descritor de placa: nome, brasão, cores, governante, fragmento', p.nome === 'Reino das Letras' && p.destino === 'reino_letras' && /^#/.test(p.brasao.cor1) && p.governante.nome === 'Mestra Vírgula' && p.subtitulo.indexOf('Governante') === 0 && p.fragmento.id === 'FRAG_PALAVRA' && q.fragmento === null && q.subtitulo.indexOf('Regente') === 0 && w.K.descreverPlaca('X') === null); }
  { const cham = []; const ctx = new Proxy({}, { get:function(o, k){ if(k === 'createLinearGradient') return function(){ return { addColorStop:function(){} }; }; return typeof o[k] !== 'undefined' ? o[k] : function(){ cham.push(String(k)); }; }, set:function(o, k, v){ o[k] = v; if(k === 'fillStyle' && typeof v === 'string') cham.push('estilo'); return true; } }); const txt = []; const ctx2 = new Proxy(ctx, { get:function(o, k){ if(k === 'fillText') return function(t){ txt.push(t); }; return o[k]; }, set:function(o, k, v){ o[k] = v; return true; } });
    const w = mk(undefined); KR_desenharLetreiro(ctx2, w.K.descreverPlaca('REINO_GELO'), 512, 256); ok('desenho do letreiro escreve nome, governante, título e fragmento sem erro', txt.indexOf('Reino do Gelo') >= 0 && txt.some(function(t){ return /Rainha Nívea/.test(t); }) && txt.some(function(t){ return /Fragmento da Memória/.test(t); }) && txt.indexOf('❄️') >= 0); }
  { const w = mk(undefined); w.K.mediarConflito('conf_agua'); w.K.reiniciar(); ok('reiniciar volta ao estado inicial e salva', w.K.progresso().coletados === 0 && Object.keys(w.K.estado().conflitos).length === 0 && w.S.v.confianca.GOV_NIVEA === 30); }
  { const w = mk(undefined); const e = w.K.estado(); e.fragmentos.push('FRAG_VIDA'); e.confianca.GOV_JATOBA = 0; const rr = w.K.reino('REINO_GELO'); rr.nome = 'x'; ok('leituras são cópias', w.K.estado().fragmentos.length === 0 && w.K.estado().confianca.GOV_JATOBA === 30 && w.K.reino('REINO_GELO').nome === 'Reino do Gelo'); }
  return R;
}
//<<< FIM DO TRECHO ORIGINAL 1
//>>> TRECHO ORIGINAL 2
const KR_LETRAS_REINO = 'REINO_LETRAS', KR_LETRAS_CHUNK = 64, KR_LETRAS_PIX = 0.35;
const KR_FONTE_GLIFOS = (function(){
  const g = function(){ return Array.prototype.slice.call(arguments); };
  return {
    'A':g('.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'), 'B':g('####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'), 'C':g('.####', '#....', '#....', '#....', '#....', '#....', '.####'),
    'D':g('####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'), 'E':g('#####', '#....', '#....', '####.', '#....', '#....', '#####'), 'F':g('#####', '#....', '#....', '####.', '#....', '#....', '#....'),
    'G':g('.####', '#....', '#....', '#.###', '#...#', '#...#', '.###.'), 'H':g('#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'), 'I':g('#####', '..#..', '..#..', '..#..', '..#..', '..#..', '#####'),
    'J':g('..###', '...#.', '...#.', '...#.', '...#.', '#..#.', '.##..'), 'K':g('#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#'), 'L':g('#....', '#....', '#....', '#....', '#....', '#....', '#####'),
    'M':g('#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'), 'N':g('#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#', '#...#'), 'O':g('.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'),
    'P':g('####.', '#...#', '#...#', '####.', '#....', '#....', '#....'), 'Q':g('.###.', '#...#', '#...#', '#...#', '#.#.#', '#..#.', '.##.#'), 'R':g('####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'),
    'S':g('.####', '#....', '#....', '.###.', '....#', '....#', '####.'), 'T':g('#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'), 'U':g('#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'),
    'V':g('#...#', '#...#', '#...#', '#...#', '#...#', '.#.#.', '..#..'), 'W':g('#...#', '#...#', '#...#', '#.#.#', '#.#.#', '##.##', '#...#'), 'X':g('#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#'),
    'Y':g('#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'), 'Z':g('#####', '....#', '...#.', '..#..', '.#...', '#....', '#####'),
    '0':g('.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.'), '1':g('..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'), '2':g('.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'),
    '3':g('####.', '....#', '....#', '.###.', '....#', '....#', '####.'), '4':g('...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'), '5':g('#####', '#....', '####.', '....#', '....#', '#...#', '.###.'),
    '6':g('.###.', '#....', '#....', '####.', '#...#', '#...#', '.###.'), '7':g('#####', '....#', '...#.', '..#..', '.#...', '.#...', '.#...'), '8':g('.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'),
    '9':g('.###.', '#...#', '#...#', '.####', '....#', '....#', '.###.'),
    '+':g('.....', '..#..', '..#..', '#####', '..#..', '..#..', '.....'), '-':g('.....', '.....', '.....', '#####', '.....', '.....', '.....'), '×':g('.....', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '.....'),
    '÷':g('..#..', '.....', '.....', '#####', '.....', '.....', '..#..'), '=':g('.....', '.....', '#####', '.....', '#####', '.....', '.....'), '?':g('.###.', '#...#', '....#', '...#.', '..#..', '.....', '..#..'),
    '!':g('..#..', '..#..', '..#..', '..#..', '..#..', '.....', '..#..'), '<':g('...#.', '..#..', '.#...', '#....', '.#...', '..#..', '...#.'), '>':g('.#...', '..#..', '...#.', '....#', '...#.', '..#..', '.#...'),
    '(':g('...#.', '..#..', '.#...', '.#...', '.#...', '..#..', '...#.'), ')':g('.#...', '..#..', '...#.', '...#.', '...#.', '..#..', '.#...'), '{':g('..##.', '.#...', '.#...', '##...', '.#...', '.#...', '..##.'), '}':g('.##..', '...#.', '...#.', '...##', '...#.', '...#.', '.##..')
  };
})();
const KR_LETRAS_NUCLEO = Object.freeze({   // geografia PERMANENTE: não depende de semente
  spawn:Object.freeze({ x:0, z:28, rotY:Math.PI }), portalSaida:Object.freeze({ x:0, z:46 }), fonte:Object.freeze({ x:0, z:0, raioAnel:14, raioLivre:20 }),
  construcoes:Object.freeze([
    Object.freeze({ id:'biblioteca', nome:'Biblioteca das Letras', x:0, z:-64, glifo:'B', escala:2.6, raioLivre:16, area:'alfabetização e interpretação' }),
    Object.freeze({ id:'torre_numeros', nome:'Torre dos Números', x:72, z:0, glifo:'9', escala:2.6, raioLivre:16, area:'matemática' }),
    Object.freeze({ id:'oficina_algoritmo', nome:'Oficina do Algoritmo', x:-72, z:0, glifo:'{', escala:2.6, raioLivre:16, area:'algoritmos e programação' }),
    Object.freeze({ id:'observatorio_logica', nome:'Observatório da Lógica', x:56, z:56, glifo:'?', escala:2.2, raioLivre:14, area:'lógica' }),
    Object.freeze({ id:'jardim_operacoes', nome:'Jardim das Operações', x:-56, z:56, glifo:'+', escala:2.2, raioLivre:14, area:'operações matemáticas' })
  ])
});
//<<< FIM DO TRECHO ORIGINAL 2
//>>> TRECHO ORIGINAL 3
const KR_ARV_NARR = {
  abertura:[
    { ic:'🌳', t:'Há muito tempo, as árvores do Horizonte conversavam e caminhavam devagar, cuidando de cada semente.' },
    { ic:'🥀', t:'Mas algo mudou: as raízes se fecharam, o rio secou e muitos bichos ficaram sem caminho.' },
    { ic:'🌿', t:'Dona Jatobá, a Guardiã das Raízes, procura alguém paciente para ajudar a floresta a respirar de novo.' },
    { ic:'✨', t:'Esse alguém é você, Guardião da Jornada. Vamos começar?' }
  ],
  sementes:[
    { id:'girassol', nome:'Girassol-do-mato', ic:'🌻', precisa:'precisa de sol forte o dia todo', fato:'Girassóis acompanham a luz: sem sol forte, crescem fracos.' },
    { id:'samambaia', nome:'Samambaia', ic:'🌿', precisa:'gosta de sombra fresca', fato:'Samambaias preferem sombra: o sol forte seca as folhas delas.' },
    { id:'lirio', nome:'Lírio-do-brejo', ic:'🪷', precisa:'vive com as raízes na água', fato:'Lírios-do-brejo precisam de solo encharcado, perto da água.' }
  ],
  canteiros:[
    { id:'sol', nome:'Canteiro ao sol', x:22, z:8, pista:'☀️ Terra aberta, com sol o dia todo.', certa:'girassol' },
    { id:'sombra', nome:'Canteiro na sombra', x:-22, z:10, pista:'🌥️ Cantinho fresco, protegido do sol.', certa:'samambaia' },
    { id:'umido', nome:'Canteiro úmido', x:4, z:26, pista:'💧 Terra encharcada, perto da nascente.', certa:'lirio' }
  ],
  trilha:[
    { enunciado:'A trilha segue um padrão. Qual vem depois?', padrao:['🌰', '🌱', '🌰', '🌱', '🌰', '❓'], opcoes:['🌱', '🌰', '🌳'], certa:0, dica:'Olhe os pares: semente, broto, semente, broto… o que vem depois da semente?', explica:'Isso! O padrão alterna semente e broto.' },
    { enunciado:'A vida da árvore dá voltas. Qual é o próximo passo?', padrao:['🌰', '🌱', '🌿', '🌳', '❓'], opcoes:['🍄', '🌰', '🌱'], certa:1, dica:'A árvore adulta produz algo para começar tudo de novo. O que ela espalha?', explica:'Isso! A árvore espalha sementes e o ciclo da vida recomeça.' },
    { enunciado:'A raiz cresce dobrando a cada passo. Qual o próximo número?', padrao:['1', '2', '4', '8', '❓'], opcoes:['10', '12', '16'], certa:2, dica:'Cada número é o dobro do anterior. Quanto é o dobro de 8?', explica:'Isso! 8 + 8 = 16. A raiz dobra a cada passo.' }
  ],
  cinzas:[
    { q:'O que é um aceiro?', opcoes:[{ t:'Uma faixa de terra limpa, sem folhas secas, que segura o fogo' }, { t:'Uma árvore muito alta' }, { t:'Um muro de pedra no meio do rio' }], certa:0, dica:'Pense no nome: uma faixa limpa, onde o fogo não tem o que queimar.', explica:'Isso! Sem folhas secas, as brasas não encontram o que queimar e a faixa freia o avanço.' },
    { q:'Onde construir essa faixa segura?', opcoes:[{ t:'No meio da mata' }, { t:'Bem longe de tudo' }, { t:'Entre as cinzas e a floresta' }], certa:2, dica:'Ela precisa ficar entre quem solta as cinzas e quem precisa ser protegido.', explica:'Isso! Entre as cinzas e a mata, ela protege as folhas e deixa Cinza continuar avisando do vulcão.' }
  ],
  habitat:{
    q:'Leia o mapa e as regras. Qual combinado respeita árvores e duendes?',
    mapa:'🗺️ MAPA DO BOSQUE\n🌳 Margem das Árvores: elas precisam levar as raízes até a água.\n🧚 Margem dos Duendes: eles precisam de calma e de uma faixa sem trilhas.\n💧 O rio é de todos.',
    opcoes:[{ t:'As árvores crescem por toda parte, até a Margem dos Duendes.' }, { t:'O rio fica livre para todos; as árvores crescem na Margem das Árvores; a Margem dos Duendes ganha uma faixa sem trilhas.' }, { t:'Ninguém pode chegar perto do rio.' }],
    certa:1, dica:'Veja se o combinado respeita as duas regras do mapa: raízes com acesso à água e calma para os duendes.', explica:'Isso! Cada lado cuida do seu espaço e o rio continua sendo de todos.'
  },
  npcs:[
    { id:'jatoba', nome:'Dona Jatobá', ic:'🌳', x:-9, z:-5, raio:3.6, tipo:'jatoba' },
    { id:'broto', nome:'Broto', ic:'🌱', x:-110, z:-52, raio:3.4, tipo:'broto' },
    { id:'cinza', nome:'Cinza', ic:'🔥', x:92, z:-58, raio:3.4, tipo:'cinza' },
    { id:'musgo', nome:'Musgo', ic:'🧚', x:6, z:114, raio:3.4, tipo:'musgo' }
  ],
  pedestais:[ { x:-121, z:-58 }, { x:-110, z:-61 }, { x:-99, z:-58 } ],
  aceiro:{ x:100, z:-60, larg:5, comp:26 }
};
//<<< FIM DO TRECHO ORIGINAL 3
//>>> TRECHO ORIGINAL 4
function _krArvRotulo(txt, fundo, cor){
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map:new THREE.CanvasTexture(cv), transparent:true, depthTest:false })); sp.scale.set(4.2, 1.05, 1); sp.renderOrder = 6; sp.userData.cv = cv;
  _krArvRotuloTxt(sp, txt, fundo, cor); return sp;
}
function _krArvRotuloTxt(sp, txt, fundo, cor){
  const cv = sp.userData.cv, x = cv.getContext('2d'); x.clearRect(0, 0, 256, 64); x.fillStyle = fundo || 'rgba(20,55,28,0.82)'; x.fillRect(4, 8, 248, 48);
  x.font = '700 26px system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = cor || '#ffffff'; x.fillText(txt, 128, 33, 236); sp.material.map.needsUpdate = true;
}
function _krArvNpcMalha(tipo){
  const g = new THREE.Group(), L = function(c, e){ return new THREE.MeshLambertMaterial({ color:c, emissive:(e || 0x000000) }); }, branco = L(0xffffff), preto = L(0x111111);
  const olhos = function(y, z, d, r){ [-d, d].forEach(function(dx){ const o = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), branco); o.position.set(dx, y, z); g.add(o); const p = new THREE.Mesh(new THREE.SphereGeometry(r * 0.5, 6, 5), preto); p.position.set(dx, y, z + r * 0.7); g.add(p); }); };
  if(tipo === 'jatoba'){
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1, 3, 10), L(0x8a5a33)); t.position.y = 1.5; g.add(t);
    const c = new THREE.Mesh(new THREE.IcosahedronGeometry(2, 1), L(0x3f9c4a)); c.position.y = 4.2; g.add(c);
    const c2 = new THREE.Mesh(new THREE.IcosahedronGeometry(1.3, 1), L(0x58b45a)); c2.position.set(1.4, 3.7, 0.6); g.add(c2);
    [-1, 1].forEach(function(sd){ const b = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 1.8, 6), L(0x7a4d2b)); b.position.set(sd * 1.15, 1.9, 0.2); b.rotation.z = sd * -0.9; g.add(b); });
    olhos(2.5, 0.86, 0.3, 0.17); g.userData.altura = 6.6;
  } else if(tipo === 'broto'){
    const c = new THREE.Mesh(new THREE.SphereGeometry(0.65, 12, 9), L(0xb7e07a)); c.position.y = 0.65; g.add(c);
    [-1, 1].forEach(function(sd){ const f = new THREE.Mesh(new THREE.SphereGeometry(0.5, 8, 6), L(0x4fa84a)); f.scale.set(1, 0.35, 0.6); f.position.set(sd * 0.45, 1.45, 0); f.rotation.z = sd * -0.5; g.add(f); });
    olhos(0.8, 0.55, 0.22, 0.13); g.userData.altura = 2.6;
  } else if(tipo === 'cinza'){
    const c = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 0), L(0xff6a2a, 0x7a2200)); c.position.y = 1.5; g.add(c);
    [[1, 0.6], [-1, 1.2], [0.2, 2.1]].forEach(function(q){ const n = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6), L(0x8a8a8a)); n.position.set(q[0], 1 + q[1] * 0.5, -0.3); g.add(n); });
    olhos(1.55, 0.6, 0.22, 0.14); g.userData.altura = 3.1;
  } else {
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.5, 10), L(0x6f8f4a)); c.position.y = 0.75; g.add(c);
    const h = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.95, 10), L(0x3f5f2a)); h.position.y = 1.95; g.add(h);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.34, 8, 6), L(0xa9c47f)); b.position.set(0, 1.35, 0.3); g.add(b);
    olhos(1.5, 0.5, 0.2, 0.12); g.userData.altura = 3.3;
  }
  return g;
}
function _krArvPlantaMalha(id){
  const g = new THREE.Group(), L = function(c){ return new THREE.MeshLambertMaterial({ color:c }); };
  if(id === 'girassol'){ const h = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 1.6, 6), L(0x3f8f3a)); h.position.y = 0.8; g.add(h); const f = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.12, 14), L(0xf4c430)); f.position.y = 1.65; f.rotation.x = Math.PI / 2.4; g.add(f); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 10), L(0x5a3a1a)); m.position.set(0, 1.66, 0.04); m.rotation.x = Math.PI / 2.4; g.add(m); }
  else if(id === 'samambaia'){ for(let i = 0; i < 5; i++){ const f = new THREE.Mesh(new THREE.SphereGeometry(0.5, 8, 6), L(0x2f8f4a)); f.scale.set(0.25, 0.08, 1); f.position.set(Math.cos(i * 1.26) * 0.55, 0.45, Math.sin(i * 1.26) * 0.55); f.rotation.y = -i * 1.26 + Math.PI / 2; f.rotation.x = -0.5; g.add(f); } }
  else { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.06, 16), L(0x2f9f6a)); p.position.y = 0.12; g.add(p); const f = new THREE.Mesh(new THREE.SphereGeometry(0.34, 8, 6), L(0xf08ac0)); f.position.y = 0.45; f.scale.set(1, 0.8, 1); g.add(f); }
  return g;
}
//<<< FIM DO TRECHO ORIGINAL 4
//>>> TRECHO ORIGINAL 5
const KR_AULAS_ACERTOS_NIVEL = 5, KR_AULAS_NIVEL_MAX = 3, KR_AULAS_RAIO_RESPOSTA = 2.6, KR_AULAS_RAIO_CHIP = 20, KR_AULAS_RAIO_ABANDONO = 42, KR_AULAS_ESCOPO = 'REINO_LETRAS';
const KR_AULAS_AREAS = Object.freeze({
  biblioteca:{ nome:'Biblioteca das Letras', selo:'📚' }, torre_numeros:{ nome:'Torre dos Números', selo:'🔢' }, jardim_operacoes:{ nome:'Jardim das Operações', selo:'🌱' },
  observatorio_logica:{ nome:'Observatório da Lógica', selo:'🔭' }, oficina_algoritmo:{ nome:'Oficina do Algoritmo', selo:'⚙️' } });
/* KR-E8-PURO-INI */
function KR_criarAulasLetras(){
  const ALF = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', VOG = 'AEIOU', CON = 'BCDFGHJKLMNPQRSTVWXYZ', DIG = '0123456789';
  const hash = function(s){ let h = 2166136261 >>> 0; for(let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; };
  const rng = function(seed){ let a = seed >>> 0; return function(){ a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const ri = function(r, n){ return Math.floor(r() * n); };
  const emb = function(arr, r){ const a = arr.slice(); for(let i = a.length - 1; i > 0; i--){ const j = ri(r, i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  function montar(r, correta, pool){   // 3 opções únicas contendo a correta; pool em ordem de preferência (próximos primeiro)
    const op = [correta]; for(let i = 0; i < pool.length && op.length < 3; i++) if(op.indexOf(pool[i]) < 0) op.push(pool[i]);
    const m = emb(op, r); return { opcoes:m, correta:m.indexOf(correta) };
  }
  const dig = function(v){ return String(v); };
  function poolDig(c, r){ const perto = [c - 1, c + 1, c - 2, c + 2].filter(function(x){ return x >= 0 && x <= 9 && x !== c; }).map(dig); const resto = emb(DIG.split('').filter(function(x){ return x !== dig(c) && perto.indexOf(x) < 0; }), r); return emb(perto, r).concat(resto); }
  function poolLet(c, r){ const i = ALF.indexOf(c), perto = [i - 1, i + 1, i - 2, i + 2].filter(function(x){ return x >= 0 && x < 26; }).map(function(x){ return ALF[x]; }); return emb(perto, r).concat(emb(ALF.split('').filter(function(x){ return x !== c; }), r)); }
  const G = {};
  G.biblioteca = function(n, r){
    if(n === 1){
      if(r() < 0.5){ const V = VOG[ri(r, 5)]; const m = montar(r, V, emb(CON.split(''), r)); return { tipo:'vogal', enunciado:'Qual destas letras é uma VOGAL?', dica:'As vogais são A, E, I, O e U.', explicacao:V + ' é uma vogal.', opcoes:m.opcoes, correta:m.correta }; }
      const C = CON[ri(r, CON.length)]; const m = montar(r, C, emb(VOG.split(''), r)); return { tipo:'consoante', enunciado:'Qual destas letras é uma CONSOANTE?', dica:'As vogais são A, E, I, O e U. As outras letras são consoantes.', explicacao:C + ' é uma consoante.', opcoes:m.opcoes, correta:m.correta };
    }
    const i = 1 + ri(r, 24);
    if(n === 2){
      const depois = r() < 0.5, c = depois ? ALF[i + 1] : ALF[i - 1], m = montar(r, c, poolLet(c, r));
      return { tipo:depois ? 'depois' : 'antes', enunciado:'Qual letra vem ' + (depois ? 'DEPOIS' : 'ANTES') + ' do ' + ALF[i] + '?', dica:'Cante o alfabeto: ' + ALF[i - 1] + ', ' + ALF[i] + ', ' + ALF[i + 1] + '.', explicacao:depois ? ('Depois do ' + ALF[i] + ' vem o ' + c + '.') : ('Antes do ' + ALF[i] + ' vem o ' + c + '.'), opcoes:m.opcoes, correta:m.correta };
    }
    const m = montar(r, ALF[i], poolLet(ALF[i], r));
    return { tipo:'falta', enunciado:'Qual letra falta? ' + ALF[i - 1] + ' _ ' + ALF[i + 1], dica:'Está entre ' + ALF[i - 1] + ' e ' + ALF[i + 1] + ' no alfabeto.', explicacao:ALF[i - 1] + ', ' + ALF[i] + ', ' + ALF[i + 1] + '.', opcoes:m.opcoes, correta:m.correta };
  };
  G.torre_numeros = function(n, r){
    if(n === 1){ const v = ri(r, 9), c = dig(v + 1), m = montar(r, c, poolDig(v + 1, r)); return { tipo:'depois', enunciado:'Qual número vem DEPOIS do ' + v + '?', dica:'Conte: ' + v + ', ' + (v + 1) + '.', explicacao:'Depois do ' + v + ' vem o ' + (v + 1) + '.', opcoes:m.opcoes, correta:m.correta }; }
    if(n === 2){
      const trio = emb(DIG.split(''), r).slice(0, 3), maior = r() < 0.5, vals = trio.map(Number), alvo = dig(maior ? Math.max.apply(null, vals) : Math.min.apply(null, vals));
      return { tipo:maior ? 'maior' : 'menor', enunciado:'Qual destes números é o ' + (maior ? 'MAIOR' : 'MENOR') + '?', dica:maior ? 'O maior é o que está mais longe do zero.' : 'O menor é o que está mais perto do zero.', explicacao:alvo + ' é o ' + (maior ? 'maior' : 'menor') + ' deste grupo.', opcoes:trio, correta:trio.indexOf(alvo) };
    }
    if(r() < 0.5){ const v = 1 + ri(r, 9), c = dig(v - 1), m = montar(r, c, poolDig(v - 1, r)); return { tipo:'antes', enunciado:'Qual número vem ANTES do ' + v + '?', dica:'Volte um número: ' + v + ' → ' + (v - 1) + '.', explicacao:'Antes do ' + v + ' vem o ' + (v - 1) + '.', opcoes:m.opcoes, correta:m.correta }; }
    const v = 1 + ri(r, 8), m = montar(r, dig(v), poolDig(v, r)); return { tipo:'entre', enunciado:'Qual número fica ENTRE o ' + (v - 1) + ' e o ' + (v + 1) + '?', dica:'Conte: ' + (v - 1) + ', ?, ' + (v + 1) + '.', explicacao:(v - 1) + ', ' + v + ', ' + (v + 1) + '.', opcoes:m.opcoes, correta:m.correta };
  };
  G.jardim_operacoes = function(n, r){
    let a, b, op, res, dica;
    if(n === 1){ a = 1 + ri(r, 7); b = 1 + ri(r, 9 - a); op = '+'; res = a + b; dica = 'Comece no ' + a + ' e conte mais ' + b + '.'; }
    else if(n === 2){ a = 2 + ri(r, 8); b = 1 + ri(r, a); op = '−'; res = a - b; dica = 'Comece no ' + a + ' e volte ' + b + '.'; }
    else if(r() < 0.5){ const P = [[1, 2], [2, 2], [2, 3], [3, 2], [2, 4], [4, 2], [3, 3], [1, 5], [5, 1]][ri(r, 9)]; a = P[0]; b = P[1]; op = '×'; res = a * b; dica = a + ' × ' + b + ' é o ' + a + ' repetido ' + b + ' vezes.'; }
    else { const P = [[4, 2], [6, 2], [8, 2], [6, 3], [9, 3], [8, 4]][ri(r, 6)]; a = P[0]; b = P[1]; op = '÷'; res = a / b; dica = 'Quantas vezes o ' + b + ' cabe no ' + a + '?'; }
    const m = montar(r, dig(res), poolDig(res, r));
    return { tipo:'conta', enunciado:'Quanto é ' + a + ' ' + op + ' ' + b + ' ?', dica:dica, explicacao:a + ' ' + op + ' ' + b + ' = ' + res + '.', opcoes:m.opcoes, correta:m.correta, meta:{ a:a, op:op, b:b, res:res } };
  };
  G.observatorio_logica = function(n, r){
    if(n === 1){ const k = 1 + ri(r, 2), s = ri(r, 10 - 3 * k), c = s + 3 * k, m = montar(r, dig(c), poolDig(c, r)); return { tipo:'sobe', enunciado:'Qual número continua? ' + s + ', ' + (s + k) + ', ' + (s + 2 * k) + ', _', dica:'Veja quanto sobe de um para o outro: +' + k + '.', explicacao:'A sequência sobe de ' + k + ' em ' + k + ': o próximo é ' + c + '.', opcoes:m.opcoes, correta:m.correta, meta:{ seq:[s, s + k, s + 2 * k], res:c } }; }
    if(n === 2){ const k = 1 + ri(r, 2), s = 3 * k + ri(r, 10 - 3 * k), c = s - 3 * k, m = montar(r, dig(c), poolDig(c, r)); return { tipo:'desce', enunciado:'Qual número continua? ' + s + ', ' + (s - k) + ', ' + (s - 2 * k) + ', _', dica:'A sequência desce ' + k + ' a cada passo.', explicacao:'A sequência desce de ' + k + ' em ' + k + ': o próximo é ' + c + '.', opcoes:m.opcoes, correta:m.correta, meta:{ seq:[s, s - k, s - 2 * k], res:c } }; }
    const a = ri(r, 10), b = ri(r, 10), sim = a < b ? '<' : (a > b ? '>' : '='), op = emb(['<', '>', '='], r);
    return { tipo:'comparar', enunciado:'Qual símbolo completa? ' + a + ' _ ' + b, dica:'A "boca" do símbolo abre para o número MAIOR; = é para números iguais.', explicacao:a + ' ' + sim + ' ' + b + '.', opcoes:op, correta:op.indexOf(sim), meta:{ a:a, b:b, res:sim } };
  };
  G.oficina_algoritmo = function(n, r){
    if(n === 1){ const pl = emb(ALF.split(''), r), X = pl[0], Y = pl[1], m = montar(r, Y, [X].concat(pl.slice(2))); return { tipo:'padrao', enunciado:'Qual letra continua o padrão? ' + X + ' ' + Y + ' ' + X + ' ' + Y + ' ' + X + ' _', dica:'O padrão se repete: ' + X + ', ' + Y + ', ' + X + ', ' + Y + '…', explicacao:'Depois do ' + X + ' volta o ' + Y + '.', opcoes:m.opcoes, correta:m.correta }; }
    if(n === 2){ const P = [['(', ')'], ['{', '}'], ['<', '>']][ri(r, 3)], op = emb([')', '}', '>'], r); return { tipo:'par', enunciado:'Todo ' + P[0] + ' precisa de um par que FECHA. Qual fecha o ' + P[0] + ' ?', dica:'Abre e fecha são irmãos: ( ) · { } · < >.', explicacao:P[0] + ' fecha com ' + P[1] + '.', opcoes:op, correta:op.indexOf(P[1]) }; }
    const N = 1 + ri(r, 5), K = 1 + ri(r, 2), res = N + 2 * K, m = montar(r, dig(res), poolDig(res, r));
    return { tipo:'passos', enunciado:'Comece com ' + N + '. Some ' + K + '. Some ' + K + ' de novo. Quanto dá?', dica:'Passo 1: ' + N + ' + ' + K + ' = ' + (N + K) + '. Agora some ' + K + ' outra vez.', explicacao:N + ' → ' + (N + K) + ' → ' + res + '.', opcoes:m.opcoes, correta:m.correta, meta:{ n:N, k:K, res:res } };
  };
  function gerar(area, nivel, rodada){
    if(!G[area]) return null; const n = Math.max(1, Math.min(KR_AULAS_NIVEL_MAX, nivel | 0)), q = G[area](n, rng(hash(area + '|' + n + '|' + (rodada | 0))));
    q.area = area; q.nivel = n; q.rodada = rodada | 0; return q;
  }
  function sanearEstado(o){
    const n = function(v, min, max, pad){ v = Number(v); return (isFinite(v) && v >= min && v <= max) ? Math.floor(v) : pad; };
    o = (o && typeof o === 'object') ? o : {}; const rev = (Array.isArray(o.rev) ? o.rev : []).filter(function(x){ return x && Number.isInteger(x.n) && x.n >= 1 && x.n <= KR_AULAS_NIVEL_MAX && Number.isInteger(x.r) && x.r >= 0 && x.r <= 1e9; }).slice(0, 5).map(function(x){ return { n:x.n, r:x.r }; });
    const nv = n(o.nivel, 1, KR_AULAS_NIVEL_MAX, 1), ac = n(o.acertos, 0, KR_AULAS_ACERTOS_NIVEL - 1, 0), sl = o.selo === true, der = (nv - 1) * KR_AULAS_ACERTOS_NIVEL + ac + (sl ? KR_AULAS_ACERTOS_NIVEL : 0);   // total = acertos de toda a vida (saves antigos: derivado do nível)
    return { nivel:nv, acertos:ac, erros:n(o.erros, 0, 1e6, 0), rodada:n(o.rodada, 0, 1e9, 0), selo:sl, melhor:n(o.melhor, 0, 1e6, 0), total:Math.max(der, n(o.total, 0, 1e9, 0)), rev:rev };
  }
  // Revisão espaçada: o 1º erro de uma pergunta guarda {n,r} (nível+rodada = a própria semente) em `rev` (máx. 5); depois de ≥2 perguntas novas ela volta; acertar a revisão a tira da lista.
  function registrar(est, acertou, info){   // info = { revisao, n, r } da pergunta respondida (opcional) → { estado, subiu, selo } (não altera o original)
    const e = sanearEstado(est); let subiu = false, selo = false; const rv = !!(info && info.revisao === true), tem = !!(info && Number.isInteger(info.n) && Number.isInteger(info.r)), mesmo = function(x){ return tem && x.n === info.n && x.r === info.r; };
    if(!acertou){ e.erros++; if(tem){ const i = e.rev.findIndex(mesmo); if(i >= 0) e.rev.push(e.rev.splice(i, 1)[0]); else { e.rev.push({ n:info.n, r:info.r }); if(e.rev.length > 5) e.rev.shift(); } } return { estado:e, subiu:false, selo:false }; }
    if(rv) e.rev = e.rev.filter(function(x){ return !mesmo(x); }); else e.rodada++;
    e.acertos++; e.total++;
    if(e.acertos >= KR_AULAS_ACERTOS_NIVEL){ e.acertos = 0; if(e.nivel < KR_AULAS_NIVEL_MAX){ e.nivel++; subiu = true; } else { selo = !e.selo; e.selo = true; } }
    return { estado:e, subiu:subiu, selo:selo };
  }
  const FALAS = {   // Lumi (tom: carinhoso, curto, emojis). Escolha determinística por índice → sem aleatório, testável.
    inicio_biblioteca:['Vamos às letras! Eu aposto em você! ✨'], inicio_torre_numeros:['Hora dos números! Pode contar nos dedinhos 🖐️'], inicio_jardim_operacoes:['Contas no jardim! Uma flor de cada vez 🌼'],
    inicio_observatorio_logica:['Olho de águia: procure o padrão! 🔭'], inicio_oficina_algoritmo:['Passo a passo, igual a uma receita! ⚙️'],
    acerto:['Isso aí! 🎉', 'Boa! Você é craque!', 'Acertou em cheio! ⭐', 'Uhuu! Mandou bem! 🙌', 'Perfeito! Continue assim! 💪'],
    sequencia:['{n} seguidas! Está pegando fogo! 🔥', 'Que sequência! {n} sem errar! 🔥'],
    erro:['Quase! Respira e tenta de novo 💛', 'Errar faz parte de aprender! Olha a dica 😉', 'Sem problema! Você consegue!', 'Hmm, quase... leia a dica com calma 🔍'],
    revisao:['Lembra dessa? Agora vai! 🔁', 'Essa a gente já viu. Você aprendeu, né? 😄'], revisaoAcerto:['Viu só? Agora você sabe essa! 🧠'],
    nivel:['Nível novo! Você está crescendo! 🌱🎉'], selo:['UM SELO! Estou tão orgulhosa de você! 🏅💖'] };
  function falaLumi(ev, i, n){ const p = FALAS[ev]; if(!p) return ''; return p[(((i | 0) % p.length) + p.length) % p.length].replace('{n}', String(n | 0)); }
  function proxima(est, desdeRev){ const e = sanearEstado(est); if(e.rev.length && (desdeRev | 0) >= 2) return { nivel:e.rev[0].n, rodada:e.rev[0].r, revisao:true }; return { nivel:e.nivel, rodada:e.rodada, revisao:false }; }
  // Relatório de progresso (puro): recebe { area: estado } e devolve números prontos para mostrar + uma sugestão do que fazer a seguir.
  function relatorio(estados){
    const ids = Object.keys(KR_AULAS_AREAS), meta = KR_AULAS_ACERTOS_NIVEL * KR_AULAS_NIVEL_MAX, T = { acertos:0, erros:0, selos:0, areasJogadas:0, revisoes:0 };
    const areas = ids.map(function(id){
      const e = sanearEstado(estados && estados[id]), feitos = e.selo ? meta : (e.nivel - 1) * KR_AULAS_ACERTOS_NIVEL + e.acertos, tent = e.total + e.erros;
      T.acertos += e.total; T.erros += e.erros; T.revisoes += e.rev.length; if(e.selo) T.selos++; if(tent > 0) T.areasJogadas++;
      return { id:id, nome:KR_AULAS_AREAS[id].nome, emoji:KR_AULAS_AREAS[id].selo, nivel:e.nivel, acertosNivel:e.acertos, total:e.total, erros:e.erros, tentativas:tent, precisao:tent ? Math.round(100 * e.total / tent) : null, progresso:Math.round(100 * feitos / meta), feitos:feitos, meta:meta, selo:e.selo, melhor:e.melhor, revisoes:e.rev.length, jogou:tent > 0 };
    });
    T.tentativas = T.acertos + T.erros; T.precisao = T.tentativas ? Math.round(100 * T.acertos / T.tentativas) : null;
    let sug;
    const comRev = areas.filter(function(a){ return a.revisoes > 0; }).sort(function(a, b){ return b.revisoes - a.revisoes; })[0];
    const fracas = areas.filter(function(a){ return a.tentativas >= 5 && a.precisao < 70; }).sort(function(a, b){ return a.precisao - b.precisao; })[0];
    const abertas = areas.filter(function(a){ return !a.selo; }).sort(function(a, b){ return b.progresso - a.progresso; })[0];
    if(T.tentativas === 0) sug = { tipo:'comecar', area:areas[0].id, texto:'Ainda não começou nenhuma aula. Que tal começar pela ' + areas[0].nome + '? 📖' };
    else if(comRev) sug = { tipo:'rever', area:comRev.id, texto:'Tem ' + comRev.revisoes + (comRev.revisoes === 1 ? ' pergunta' : ' perguntas') + ' para rever em ' + comRev.nome + '. Rever ajuda a fixar! 🔁' };
    else if(fracas) sug = { tipo:'reforcar', area:fracas.id, texto:fracas.nome + ' está com ' + fracas.precisao + '% de acertos. Mais um pouquinho de treino e melhora! 💪' };
    else if(abertas) sug = abertas.jogou ? { tipo:'continuar', area:abertas.id, texto:'Continue em ' + abertas.nome + ': faltam ' + (abertas.meta - abertas.feitos) + ' acertos para o selo 🏅' } : { tipo:'conhecer', area:abertas.id, texto:'Que tal conhecer a ' + abertas.nome + '? Ainda não foi lá! 🚀' };
    else sug = { tipo:'parabens', area:null, texto:'Todos os selos conquistados! Você é demais! 🏆' };
    return { areas:areas, totais:T, sugestao:sug };
  }
  function relatorioTexto(rel){   // versão em texto simples (para copiar/colar)
    const T = rel.totais, L = ['📊 Progresso das aulas — Reino das Letras', 'Selos: ' + T.selos + '/' + rel.areas.length + ' · Acertos: ' + T.acertos + ' · Erros: ' + T.erros + ' · Precisão: ' + (T.precisao === null ? '—' : T.precisao + '%')];
    rel.areas.forEach(function(a){ L.push(a.emoji + ' ' + a.nome + ': ' + (a.jogou ? 'nível ' + a.nivel + (a.selo ? ' · selo conquistado 🏅' : ' · ' + a.acertosNivel + '/' + KR_AULAS_ACERTOS_NIVEL) + ' · ' + a.total + ' acertos, ' + a.erros + ' erros (' + a.precisao + '%) · melhor sequência ' + a.melhor + (a.revisoes ? ' · ' + a.revisoes + ' p/ rever' : '') : 'ainda não jogou')); });
    L.push('💡 ' + rel.sugestao.texto); return L.join('\n');
  }
  return { gerar:gerar, sanearEstado:sanearEstado, registrar:registrar, proxima:proxima, falaLumi:falaLumi, eventosFala:Object.keys(FALAS), areas:Object.keys(G), relatorio:relatorio, relatorioTexto:relatorioTexto };
}
function KR_testarAulasPuro(glifosValidos){
  const R = [], ok = function(nome, cond, det){ R.push({ nome:nome, ok:!!cond, det:det }); }, M = KR_criarAulasLetras(), ids = Object.keys(KR_AULAS_AREAS);
  ok('5 áreas, todas com gerador', M.areas.length === 5 && ids.every(function(a){ return M.areas.indexOf(a) >= 0; }));
  let ruins = [], det = 0, vistas = {};
  ids.forEach(function(a){ for(let n = 1; n <= 3; n++) for(let rd = 0; rd < 300; rd++){
    const q = M.gerar(a, n, rd), tag = a + '/' + n + '/' + rd; vistas[a + n] = vistas[a + n] || {}; vistas[a + n][q.enunciado + '|' + q.opcoes.join('') + '|' + q.correta] = 1;
    if(!q || q.opcoes.length !== 3 || new Set(q.opcoes).size !== 3 || q.correta < 0 || q.correta > 2 || !q.enunciado || !q.dica || !q.explicacao){ ruins.push(tag + ':forma'); continue; }
    if(glifosValidos && !q.opcoes.every(function(g){ return glifosValidos.indexOf(g) >= 0; })) ruins.push(tag + ':glifo');
    const c = q.opcoes[q.correta], m = q.meta;
    if(m && m.op){ const v = m.op === '+' ? m.a + m.b : m.op === '−' ? m.a - m.b : m.op === '×' ? m.a * m.b : m.a / m.b; if(String(v) !== c || !Number.isInteger(v) || v < 0 || v > 9) ruins.push(tag + ':conta'); }
    if(m && m.seq && String(m.res) !== c) ruins.push(tag + ':seq'); if(m && m.seq && (m.res < 0 || m.res > 9)) ruins.push(tag + ':faixa');
    if(m && m.op === undefined && m.a !== undefined && m.b !== undefined && ((m.a < m.b ? '<' : m.a > m.b ? '>' : '=') !== c)) ruins.push(tag + ':cmp');
    if(m && m.n !== undefined && String(m.n + 2 * m.k) !== c) ruins.push(tag + ':passos'); det++;
  } });
  ok('1500 perguntas: 3 opções únicas, 1 correta, glifos existentes, aritmética/sequências/comparações conferem', ruins.length === 0, ruins.slice(0, 5).join(' | ') + ' (n=' + det + ')');
  ok('variedade: cada área/nível gera ≥ 8 perguntas diferentes (enunciado+opções) em 300 rodadas', Object.keys(vistas).every(function(k){ return Object.keys(vistas[k]).length >= 8; }), JSON.stringify(Object.keys(vistas).map(function(k){ return k + ':' + Object.keys(vistas[k]).length; })));
  ok('determinismo: mesma semente → mesma pergunta', JSON.stringify(M.gerar('torre_numeros', 2, 7)) === JSON.stringify(M.gerar('torre_numeros', 2, 7)));
  let e = M.sanearEstado(null), sobe = 0, selo = 0; for(let i = 0; i < 15; i++){ const r = M.registrar(e, true); e = r.estado; if(r.subiu) sobe++; if(r.selo) selo++; }
  ok('progressão: 15 acertos = 2 subidas de nível + 1 selo, nível 3', sobe === 2 && selo === 1 && e.nivel === 3 && e.selo === true && e.acertos === 0, JSON.stringify(e));
  const er = M.registrar(M.sanearEstado({ nivel:2, acertos:3 }), false); ok('erro não derruba nível nem acertos, só conta', er.estado.nivel === 2 && er.estado.acertos === 3 && er.estado.erros === 1);
  const lixo = M.sanearEstado({ nivel:99, acertos:-4, erros:'x', rodada:NaN, selo:'sim' }); ok('estado salvo corrompido é saneado', lixo.nivel === 1 && lixo.acertos === 0 && lixo.erros === 0 && lixo.rodada === 0 && lixo.selo === false, JSON.stringify(lixo));
  { const q = M.gerar('jardim_operacoes', 1, 4); let e = M.sanearEstado(null);
    e = M.registrar(e, false, { revisao:false, n:q.nivel, r:q.rodada }).estado; ok('erro guarda a pergunta (nível+rodada) para revisar', e.rev.length === 1 && e.rev[0].n === 1 && e.rev[0].r === 4 && e.erros === 1);
    e = M.registrar(e, false, { revisao:false, n:q.nivel, r:q.rodada }).estado; ok('errar a mesma pergunta de novo não duplica', e.rev.length === 1);
    ok('revisão só volta depois de ≥2 perguntas novas', M.proxima(e, 0).revisao === false && M.proxima(e, 1).revisao === false && M.proxima(e, 2).revisao === true && M.proxima(e, 2).rodada === 4);
    const rv = M.proxima(e, 2), q2 = M.gerar('jardim_operacoes', rv.nivel, rv.rodada); ok('a revisão é exatamente a mesma pergunta', JSON.stringify(q2) === JSON.stringify(q));
    const r2 = M.registrar(e, true, { revisao:true, n:rv.nivel, r:rv.rodada }); ok('acertar a revisão a remove, conta acerto e NÃO avança a rodada', r2.estado.rev.length === 0 && r2.estado.acertos === e.acertos + 1 && r2.estado.rodada === e.rodada);
    let c = M.sanearEstado(null); for(let i = 0; i < 8; i++) c = M.registrar(c, false, { revisao:false, n:1, r:i }).estado; ok('lista de revisão limitada a 5 (as mais antigas saem)', c.rev.length === 5 && c.rev[0].r === 3 && c.rev[4].r === 7);
    let d = M.sanearEstado(null); d = M.registrar(d, false, { revisao:false, n:1, r:1 }).estado; d = M.registrar(d, false, { revisao:false, n:1, r:2 }).estado; d = M.registrar(d, false, { revisao:true, n:1, r:1 }).estado; ok('errar de novo uma revisão a manda para o fim da fila', d.rev.length === 2 && d.rev[0].r === 2 && d.rev[1].r === 1);
    ok('rev corrompido é saneado', M.sanearEstado({ rev:[{ n:9, r:1 }, { n:1, r:-1 }, null, 'x', { n:2, r:5 }] }).rev.length === 1); }
  { const evs = M.eventosFala, tudo = []; let ruim = [];
    ids.forEach(function(a){ if(evs.indexOf('inicio_' + a) < 0) ruim.push('sem inicio_' + a); });
    ['acerto', 'sequencia', 'erro', 'revisao', 'revisaoAcerto', 'nivel', 'selo'].forEach(function(e){ if(evs.indexOf(e) < 0) ruim.push('sem ' + e); });
    evs.forEach(function(e){ for(let i = 0; i < 12; i++){ const s = M.falaLumi(e, i, 7); tudo.push(e + s); if(!s || s.length > 60 || /[{}]/.test(s)) ruim.push(e + '#' + i + ':' + s); } });
    ok('falas da Lumi: todos os eventos existem, sem texto vazio/longo (>60) nem {n} sobrando', ruim.length === 0, ruim.slice(0, 4).join(' | '));
    ok('falas: determinísticas, índice negativo/grande funciona, {n} é substituído, evento inexistente = vazio', M.falaLumi('acerto', 3) === M.falaLumi('acerto', 3) && M.falaLumi('acerto', -1).length > 0 && M.falaLumi('acerto', 10 ** 9).length > 0 && M.falaLumi('sequencia', 0, 5).indexOf('5') >= 0 && M.falaLumi('xyz', 0) === ''); }
  { let e = M.sanearEstado(null); for(let i = 0; i < 18; i++) e = M.registrar(e, true).estado; e = M.registrar(e, false).estado;
    ok('E8.3 total de acertos acumula (inclui os depois do selo)', e.total === 18 && e.erros === 1 && e.selo === true, JSON.stringify(e));
    const velho = M.sanearEstado({ nivel:2, acertos:3, erros:2, rodada:8 }); ok('E8.3 save antigo sem total: total derivado do nível (5+3)', velho.total === 8, JSON.stringify(velho));
    ok('E8.3 total corrompido é saneado (negativo/lixo → derivado)', M.sanearEstado({ nivel:3, acertos:1, total:-5 }).total === 11 && M.sanearEstado({ total:'x' }).total === 0);
    const vazio = M.relatorio({}), um = M.relatorio({ biblioteca:{ nivel:2, acertos:3, erros:2, rodada:8, total:8, melhor:4 } });
    ok('E8.3 relatório vazio: 5 áreas, zeros, precisão nula, sugestão "comecar"', vazio.areas.length === 5 && vazio.totais.tentativas === 0 && vazio.totais.precisao === null && vazio.sugestao.tipo === 'comecar' && vazio.areas.every(function(a){ return a.precisao === null && a.progresso === 0 && !a.jogou; }), JSON.stringify(vazio.sugestao));
    const b = um.areas[0]; ok('E8.3 relatório: precisão 80% (8 de 10), progresso 53% (8/15), melhor 4, totais batem', b.id === 'biblioteca' && b.precisao === 80 && b.progresso === 53 && b.melhor === 4 && b.tentativas === 10 && um.totais.acertos === 8 && um.totais.erros === 2 && um.totais.areasJogadas === 1 && um.totais.selos === 0, JSON.stringify(b));
    ok('E8.3 sugestão: sem revisão/erro forte → "continuar" na área com mais progresso', um.sugestao.tipo === 'continuar' && um.sugestao.area === 'biblioteca' && /7 acertos/.test(um.sugestao.texto), um.sugestao.texto);
    ok('E8.3 sugestão: revisão pendente tem prioridade', M.relatorio({ torre_numeros:{ nivel:1, acertos:1, erros:1, total:1, rev:[{ n:1, r:2 }, { n:1, r:3 }] } }).sugestao.tipo === 'rever');
    ok('E8.3 sugestão: precisão <70% com ≥5 tentativas → "reforcar"', M.relatorio({ jardim_operacoes:{ nivel:1, acertos:2, erros:6, total:2 } }).sugestao.tipo === 'reforcar');
    const todos = {}; ids.forEach(function(a){ todos[a] = { nivel:3, acertos:0, selo:true, total:20, erros:2 }; }); const rt = M.relatorio(todos);
    ok('E8.3 todos os selos: 5/5, progresso 100%, sugestão "parabens"', rt.totais.selos === 5 && rt.areas.every(function(a){ return a.progresso === 100; }) && rt.sugestao.tipo === 'parabens');
    const tx = M.relatorioTexto(um); ok('E8.3 texto do relatório: sem undefined/NaN/null, 1 linha por área, cita a sugestão', !/undefined|NaN|null/.test(tx) && tx.split('\n').length === 2 + 5 + 1 && tx.indexOf(um.sugestao.texto) > 0 && M.relatorioTexto(vazio).indexOf('Precisão: —') > 0, tx); }
  return R;
}
/* KR-E8-PURO-FIM */
const KR_AULAS = { motor:null, ativa:null, estados:null, chip:null, chipArea:null, painel:null, t:0, erro:null, btnRel:null, relPainel:null, relSig:'', relT:0 };
//<<< FIM DO TRECHO ORIGINAL 5
//>>> TRECHO ORIGINAL 6
const OC_CRIATURA_RAPIDO = 5;   // u/s: acima disso (dash) o mergulhador conta como "rápido" e as amigáveis se desinteressam (ASSUMIDO)
const OC_CRIATURA_PECAS = Object.freeze({
  tartaruga: [
    { t: 'e', p: [0, 0.05, 0], s: [0.55, 0.28, 0.72], cor: 0x3f7a4a }, { t: 'c', p: [0, -0.2, 0], s: [0.7, 0.08, 0.95], cor: 0xd8c98a },
    { t: 'e', p: [0, 0.02, 0.82], s: [0.17, 0.15, 0.22], cor: 0x8fb06a },
    { t: 'e', p: [0.7, -0.08, 0.3], s: [0.42, 0.05, 0.18], cor: 0x8fb06a }, { t: 'e', p: [-0.7, -0.08, 0.3], s: [0.42, 0.05, 0.18], cor: 0x8fb06a },
    { t: 'e', p: [0.38, -0.08, -0.62], s: [0.2, 0.04, 0.13], cor: 0x8fb06a }, { t: 'e', p: [-0.38, -0.08, -0.62], s: [0.2, 0.04, 0.13], cor: 0x8fb06a }
  ],
  arraia: [
    { t: 'e', p: [0, 0, 0], s: [1.1, 0.1, 0.8], cor: 0x6f86a8 }, { t: 'e', p: [0, 0.07, 0.15], s: [0.35, 0.1, 0.4], cor: 0x8aa0c0 },
    { t: 'k', eixo: 'z', p: [0, 0, -0.7], s: [0.05, 0.05, -1.3], cor: 0x56688a },
    { t: 'e', p: [0.25, 0.02, 0.72], s: [0.1, 0.07, 0.14], cor: 0x56688a }, { t: 'e', p: [-0.25, 0.02, 0.72], s: [0.1, 0.07, 0.14], cor: 0x56688a }
  ],
  cavalo_marinho: [
    { t: 'e', p: [0, 0, 0], s: [0.12, 0.3, 0.12], cor: 0xf2a33a }, { t: 'e', p: [0, 0.34, 0.07], s: [0.1, 0.1, 0.14], cor: 0xf5b550 },
    { t: 'y', eixo: 'z', p: [0, 0.32, 0.18], s: [0.035, 0.035, 0.16], cor: 0xe08f2a },
    { t: 'k', p: [0, -0.28, -0.05], s: [0.08, -0.3, 0.08], cor: 0xe08f2a }, { t: 'e', p: [0, 0.1, -0.1], s: [0.03, 0.15, 0.04], cor: 0xffd27a }
  ],
  peixe_cristal: [
    { t: 'k', eixo: 'z', p: [0, 0, 0], s: [0.2, 0.2, 0.5], cor: 0xa8f0ff }, { t: 'k', eixo: 'z', p: [0, 0, 0], s: [0.2, 0.2, -0.5], cor: 0x7fd8ff },
    { t: 'k', eixo: 'z', p: [0, 0, -0.5], s: [0.14, 0.14, -0.3], cor: 0xd8fbff }
  ],
  polvo_pequeno: [
    { t: 'e', p: [0, 0.05, -0.05], s: [0.28, 0.32, 0.3], cor: 0xc4513f }, { t: 'e', p: [0, -0.18, 0.2], s: [0.22, 0.12, 0.2], cor: 0xd96a55 },
    { t: 'e', p: [0.28, -0.3, 0.22], s: [0.2, 0.05, 0.1], cor: 0xb04436 }, { t: 'e', p: [-0.28, -0.3, 0.22], s: [0.2, 0.05, 0.1], cor: 0xb04436 },
    { t: 'e', p: [0.25, -0.3, -0.25], s: [0.2, 0.05, 0.1], cor: 0xb04436 }, { t: 'e', p: [-0.25, -0.3, -0.25], s: [0.2, 0.05, 0.1], cor: 0xb04436 }
  ],
  caranguejo: [
    { t: 'e', p: [0, 0, 0], s: [0.26, 0.1, 0.2], cor: 0xe0653a }, { t: 'e', p: [0.3, 0, 0.22], s: [0.09, 0.07, 0.12], cor: 0xf07a4a }, { t: 'e', p: [-0.3, 0, 0.22], s: [0.09, 0.07, 0.12], cor: 0xf07a4a },
    { t: 'c', p: [0.3, -0.1, -0.02], s: [0.14, 0.03, 0.03], cor: 0xb84a2a }, { t: 'c', p: [-0.3, -0.1, -0.02], s: [0.14, 0.03, 0.03], cor: 0xb84a2a },
    { t: 'c', p: [0.28, -0.1, -0.12], s: [0.14, 0.03, 0.03], cor: 0xb84a2a }, { t: 'c', p: [-0.28, -0.1, -0.12], s: [0.14, 0.03, 0.03], cor: 0xb84a2a }
  ],
  criatura_coral: [
    { t: 'e', p: [0, 0, 0], s: [0.36, 0.3, 0.36], cor: 0xe86f9a }, { t: 'k', p: [0.15, 0.2, 0.05], s: [0.07, 0.3, 0.07], cor: 0xf5a0c0 },
    { t: 'k', p: [-0.12, 0.22, -0.08], s: [0.07, 0.34, 0.07], cor: 0xf5a0c0 }, { t: 'k', p: [0, 0.26, 0.14], s: [0.06, 0.26, 0.06], cor: 0xffc0d8 },
    { t: 'e', p: [0.1, 0.05, 0.3], s: [0.05, 0.05, 0.03], cor: 0xffffff }, { t: 'e', p: [-0.1, 0.05, 0.3], s: [0.05, 0.05, 0.03], cor: 0xffffff }
  ],
  agua_viva: [
    { t: 'e', p: [0, 0.2, 0], s: [0.42, 0.28, 0.42], cor: 0xc9a8ff }, { t: 'e', p: [0, 0.38, 0], s: [0.18, 0.1, 0.18], cor: 0xe6d6ff },
    { t: 'y', p: [0.15, -0.55, 0.1], s: [0.025, 0.7, 0.025], cor: 0xb08cf0 }, { t: 'y', p: [-0.15, -0.6, 0.08], s: [0.025, 0.75, 0.025], cor: 0xb08cf0 },
    { t: 'y', p: [0.05, -0.65, -0.16], s: [0.025, 0.8, 0.025], cor: 0xb08cf0 }, { t: 'y', p: [-0.08, -0.5, -0.15], s: [0.025, 0.65, 0.025], cor: 0xb08cf0 }
  ]
});
const OC_CRIATURA_TRANSP = Object.freeze({ agua_viva: 0.78 });
// Gera os triângulos (3 vértices cada, sem índice) de UMA peça. Normal plana, orientada para fora do centro da peça (todas as peças são convexas). Rotação eixo:'z' = +90° em X (y→z, z→−y).
function _ocPecaTris(pc){
  const sx = pc.s[0], sy = pc.s[1], sz = pc.s[2], px = pc.p[0], py = pc.p[1], pz = pc.p[2], tris = [];
  function V(x, y, z){ if(pc.eixo === 'z'){ const yy = -z, zz = y; y = yy; z = zz; } return [px + x * sx, py + y * sy, pz + z * sz]; }
  function T(a, b, c){ tris.push([a, b, c]); }
  function anel(n, fnY){ const r = []; for(let i = 0; i < n; i++){ const a = i / n * Math.PI * 2; r.push([Math.cos(a), Math.sin(a)]); } return r; }
  if(pc.t === 'c'){
    const h = 0.5, v = [[-h,-h,-h],[h,-h,-h],[h,h,-h],[-h,h,-h],[-h,-h,h],[h,-h,h],[h,h,h],[-h,h,h]].map(function(q){ return V(q[0], q[1], q[2]); });
    [[0,1,2,3],[4,5,6,7],[0,1,5,4],[3,2,6,7],[0,3,7,4],[1,2,6,5]].forEach(function(f){ T(v[f[0]], v[f[1]], v[f[2]]); T(v[f[0]], v[f[2]], v[f[3]]); });
  } else if(pc.t === 'e'){
    const LAT = 4, LON = 8, g = [];
    for(let i = 0; i <= LAT; i++){ const f = -Math.PI / 2 + i / LAT * Math.PI, row = []; for(let j = 0; j < LON; j++){ const a = j / LON * Math.PI * 2; row.push(V(Math.cos(f) * Math.cos(a), Math.sin(f), Math.cos(f) * Math.sin(a))); } g.push(row); }
    for(let i = 0; i < LAT; i++) for(let j = 0; j < LON; j++){ const j2 = (j + 1) % LON; if(i > 0) T(g[i][j], g[i][j2], g[i + 1][j]); if(i < LAT - 1) T(g[i][j2], g[i + 1][j2], g[i + 1][j]); }
  } else {   // 'k' cone e 'y' cilindro: base em y=0, topo em y=1
    const N = 6, a = anel(N), b0 = V(0, 0, 0), t0 = V(0, 1, 0);
    for(let j = 0; j < N; j++){ const k = (j + 1) % N, l0 = V(a[j][0], 0, a[j][1]), l1 = V(a[k][0], 0, a[k][1]);
      T(b0, l1, l0);
      if(pc.t === 'k') T(l0, l1, t0); else { const u0 = V(a[j][0], 1, a[j][1]), u1 = V(a[k][0], 1, a[k][1]); T(l0, l1, u1); T(l0, u1, u0); T(t0, u0, u1); }
    }
  }
  return tris;
}
// PURA: lista de peças → { pos, nor, cor } (Float32Array; 3 floats por vértice). Orienta cada triângulo para fora do centro da peça.
function montarMalhaCriaturaOC(pecas){
  const todos = []; pecas.forEach(function(pc){
    const tris = _ocPecaTris(pc); let cx = 0, cy = 0, cz = 0, n = 0; tris.forEach(function(t){ t.forEach(function(v){ cx += v[0]; cy += v[1]; cz += v[2]; n++; }); }); cx /= n; cy /= n; cz /= n;
    const r = ((pc.cor >> 16) & 255) / 255, g = ((pc.cor >> 8) & 255) / 255, b = (pc.cor & 255) / 255;
    tris.forEach(function(t){
      let a = t[0], bb = t[1], c = t[2];
      const ux = bb[0] - a[0], uy = bb[1] - a[1], uz = bb[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const L = Math.hypot(nx, ny, nz); if(L < 1e-9) return;   // triângulo degenerado
      const mx = (a[0] + bb[0] + c[0]) / 3 - cx, my = (a[1] + bb[1] + c[1]) / 3 - cy, mz = (a[2] + bb[2] + c[2]) / 3 - cz;
      if(nx * mx + ny * my + nz * mz < 0){ const tmp = bb; bb = c; c = tmp; nx = -nx; ny = -ny; nz = -nz; }
      todos.push({ v: [a, bb, c], n: [nx / L, ny / L, nz / L], c: [r, g, b] });
    });
  });
  const pos = new Float32Array(todos.length * 9), nor = new Float32Array(todos.length * 9), cor = new Float32Array(todos.length * 9);
  todos.forEach(function(q, i){ for(let k = 0; k < 3; k++){ const o = i * 9 + k * 3; pos[o] = q.v[k][0]; pos[o + 1] = q.v[k][1]; pos[o + 2] = q.v[k][2]; nor[o] = q.n[0]; nor[o + 1] = q.n[1]; nor[o + 2] = q.n[2]; cor[o] = q.c[0]; cor[o + 1] = q.c[1]; cor[o + 2] = q.c[2]; } });
  return { pos: pos, nor: nor, cor: cor, tris: todos.length };
}
//<<< FIM DO TRECHO ORIGINAL 6
//>>> TRECHO ORIGINAL 7
const OC_MB_ESC_VISUAL = Object.freeze({ serpente_das_correntes: 1.8, colosso_coralino: 1.5 });   // [OC9c-2d2] colosso 1,5×
const OC_MB_CORES_SC = { azul: 0x2f9bff, azul2: 0x6fd0ff, barriga: 0xffe08a, roxo: 0xa56bff, rosa: 0xff5fa2, amarelo: 0xffd93d, branco: 0xffffff, preto: 0x1b1030, vermelho: 0xd01c3c, lingua: 0xff8fb8 };
function pecasSerpenteOC(pose){
  const C = OC_MB_CORES_SC, P = [], dorm = pose === 'dormindo', tel = pose === 'telegrafando', ex = pose === 'exausto', N = 11;
  const pts = [];
  for(let i = 0; i < N; i++){
    const t = i / (N - 1), r = 1.05 * (1 - 0.74 * Math.pow(t, 1.1)); let x, y, z;
    if(dorm){ const a = -i * 0.62, rad = 3.0 - i * 0.2; x = -rad * Math.cos(a); z = rad * Math.sin(a); y = r * 0.9; }
    else if(tel){ if(i < 6){ y = 4.7 - i * 0.78; z = -i * 0.38; x = 0.55 * Math.sin(i * 0.9); } else { y = r * 0.95; z = -1.9 - (i - 5) * 0.95; x = 1.2 * Math.sin(i * 0.8); } }
    else if(ex){ x = 1.5 * Math.sin(i * 0.75); z = 0.2 - i * 0.9; y = r * 0.62; }
    else { x = 1.7 * Math.sin(i * 0.55); z = 0.4 - i * 0.85; y = r + 0.1 + (i < 3 ? (3 - i) * 0.4 : 0); }
    pts.push({ x: x, y: y, z: z, r: r });
  }
  const sq = ex ? 0.66 : 1;
  pts.forEach(function(q, i){
    P.push({ t: 'e', p: [q.x, q.y, q.z], s: [q.r, q.r * sq, q.r * 1.08], cor: i % 2 ? C.azul2 : C.azul });
    if(i % 3 === 1) P.push({ t: 'e', p: [q.x, q.y, q.z], s: [q.r * 1.06, q.r * 1.06 * sq, q.r * 0.34], cor: C.roxo });
    if(i < 6 && !ex) P.push({ t: 'e', p: [q.x, q.y - q.r * 0.5, q.z + 0.1], s: [q.r * 0.8, q.r * 0.55, q.r * 0.95], cor: C.barriga });
    if(i < N - 1) P.push({ t: 'k', p: [q.x, q.y + q.r * 0.8 * sq, q.z], s: [q.r * 0.3, q.r * (tel ? 0.95 : 0.75), q.r * 0.3], cor: i % 2 ? C.amarelo : C.rosa });
  });
  const f = pts[N - 1];   // cauda: ponta + nadadeira
  P.push({ t: 'k', eixo: 'z', p: [f.x, f.y, f.z - 0.2], s: [0.34, 0.34, -1.5], cor: C.azul2 });
  [-1, 1].forEach(function(s){ P.push({ t: 'e', p: [f.x + s * 0.7, f.y, f.z - 1.2], s: [0.85, 0.14, 0.5], cor: C.rosa }); });
  const n0 = pts[0], hx = n0.x, hz = n0.z + 1.15, hy = n0.y + (tel ? 0.55 : ex ? 0.1 : 0.45);
  const H = function(dx, dy, dz){ return [hx + dx, hy + dy, hz + dz]; };
  P.push({ t: 'e', p: H(0, 0, 0), s: [1.4, ex ? 0.95 : 1.12, 1.5], cor: C.azul });
  P.push({ t: 'e', p: H(0, -0.28, 1.0), s: [0.95, ex ? 0.5 : 0.62, 0.85], cor: C.azul2 });
  P.push({ t: 'e', p: H(0, -0.5, 0.5), s: [1.0, 0.45, 0.9], cor: C.barriga });
  [-1, 1].forEach(function(s){ P.push({ t: 'e', p: H(s * 1.02, -0.22, 0.98), s: [0.34, 0.24, 0.12], cor: C.rosa }); });
  [[-0.35, 0.7, 0.3, C.rosa], [0, 0.85, 0.5, C.amarelo], [0.35, 0.7, 0.3, C.rosa]].forEach(function(c, i){ P.push({ t: 'k', p: H(c[0], (ex ? 0.7 : 0.9) * c[1] / 0.85 * 0.95 , -0.35 - i * 0 ), s: [0.26, c[2] + 0.35, 0.26], cor: c[3] }); });
  [-1, 1].forEach(function(s){
    const ex0 = s * 0.66, ey = ex ? 0.55 : 0.72;
    if(dorm){
      P.push({ t: 'e', p: H(ex0, ey, 0.8), s: [0.55, 0.15, 0.45], cor: C.azul2 });
      P.push({ t: 'e', p: H(ex0, ey + 0.05, 1.18), s: [0.4, 0.05, 0.12], cor: C.preto });
    } else if(ex){
      P.push({ t: 'e', p: H(ex0, ey, 0.85), s: [0.56, 0.56, 0.56], cor: C.branco });
      P.push({ t: 'c', p: H(ex0, ey, 1.36), s: [0.5, 0.1, 0.08], cor: C.preto });
      P.push({ t: 'c', p: H(ex0, ey, 1.36), s: [0.1, 0.5, 0.08], cor: C.preto });
    } else {
      const g = tel ? 1.18 : 1;
      P.push({ t: 'e', p: H(ex0, ey, 0.85), s: [0.64, 0.66, 0.6], cor: C.branco });
      P.push({ t: 'e', p: H(ex0, ey + 0.02, 1.38), s: [0.3 * g, 0.36 * g, 0.2], cor: tel ? C.vermelho : C.preto });
      P.push({ t: 'e', p: H(ex0 + 0.1, ey + 0.14, 1.54), s: [0.1, 0.1, 0.06], cor: C.branco });
      if(tel) P.push({ t: 'c', p: H(ex0, ey + 0.8, 1.05), s: [0.95, 0.14, 0.2], cor: C.preto });
    }
  });
  if(tel){
    P.push({ t: 'e', p: H(0, -0.62, 1.45), s: [0.75, 0.5, 0.5], cor: C.preto });
    P.push({ t: 'e', p: H(0, -0.8, 1.55), s: [0.4, 0.14, 0.45], cor: C.lingua });
    P.push({ t: 'e', p: H(0, -1.0, 1.0), s: [0.85, 0.28, 0.85], cor: C.azul2 });
    [-1, 1].forEach(function(s){ P.push({ t: 'k', p: H(s * 0.42, -0.45, 1.78), s: [0.12, -0.38, 0.12], cor: C.branco }); });
    [-1, 1].forEach(function(s){ P.push({ t: 'e', p: [n0.x + s * 1.5, n0.y - 0.3, n0.z + 0.1], s: [0.32, 1.2, 0.9], cor: C.rosa }); P.push({ t: 'e', p: [n0.x + s * 1.75, n0.y - 0.3, n0.z + 0.1], s: [0.2, 0.85, 0.65], cor: C.amarelo }); });
  } else if(ex){
    P.push({ t: 'e', p: H(0, -0.5, 1.75), s: [0.5, 0.18, 0.16], cor: C.preto });
    P.push({ t: 'e', p: H(0.1, -0.62, 2.35), s: [0.3, 0.1, 0.8], cor: C.lingua });
    [[-1.3, 2.0, 0.3], [0, 2.5, 0.1], [1.3, 2.0, 0.3]].forEach(function(q){ P.push({ t: 'k', p: H(q[0], q[1], q[2]), s: [0.3, 0.55, 0.3], cor: C.amarelo }); });
  } else if(dorm){
    P.push({ t: 'e', p: H(0, -0.42, 1.78), s: [0.4, 0.1, 0.14], cor: C.preto });
  } else {
    P.push({ t: 'e', p: H(0, -0.46, 1.8), s: [0.55, 0.14, 0.14], cor: C.preto });
    [-1, 1].forEach(function(s){ P.push({ t: 'e', p: [n0.x + s * 1.3, n0.y - 0.35, n0.z + 0.3], s: [0.55, 0.15, 0.4], cor: C.rosa }); });
  }
  return P;
}
// ===== fim [OC9c-2d1] =====
// Protótipo aprovado por Rogério no Three.js 3D Viewer (3-10-26), estilo Mario: golem de coral rechonchudo (corpo rosa-coral, barriga clara, corais roxo/turquesa/verde/amarelo nas costas, ombros e coroa, punhos rosa-escuros, olhos grandes).
// Mesmo formato de peças da OC9c-2b; frente = +z; `pecasMinibossOC` despacha para `pecasColossoOC`. Poses: dormindo (agachado como monte de coral, olhos fechados), normal (de pé, braços baixos), telegrafando (punhos erguidos acima da cabeça,
// boca aberta com presas, olhos vermelhos = AVISO da onda) e exausto (caído sentado, pernas esticadas, olhos em X, língua, estrelas = JANELA DE GOLPE). ~2,2–2,7 mil triângulos por pose (só 1 desenhada por vez).
// ESCALA: a pedido de Rogério +1,5× no visual (`OC_MB_ESC_VISUAL.colosso_coralino`) → ~17 u de altura em pé, ~21 u com os punhos erguidos, ~20 u de largura caído. Núcleo/alcances (OC9c-1: arena raio 26, alcance 4,0, onda 6,5, golpe 4,2) NÃO mudam: calibrar no teste real.
const OC_MB_CORES_CC = { coral: 0xff6f91, coral2: 0xff9a7a, barriga: 0xffd6b8, punho: 0xff4f7a, roxo: 0xa56bff, amarelo: 0xffd93d, verde: 0x4be08a, turquesa: 0x2fd3c4, branco: 0xffffff, preto: 0x1b1030, vermelho: 0xd01c3c, lingua: 0xff8fb8, rosa: 0xff5fa2 };
function pecasColossoOC(pose){
  const C = OC_MB_CORES_CC, P = [], dorm = pose === 'dormindo', tel = pose === 'telegrafando', ex = pose === 'exausto';
  const by = dorm ? 2.3 : ex ? 2.7 : tel ? 4.4 : 4.1;                         // centro do corpo
  const rb = dorm ? [3.3, 2.3, 2.9] : ex ? [3.5, 2.5, 3.0] : [3.1, 3.4, 2.7];
  const hy = dorm ? by + 1.9 : ex ? by + 1.6 : by + 3.4, hz = dorm ? 1.5 : ex ? 2.1 : tel ? 0.2 : 0.5;   // centro da cabeça
  P.push({ t: 'e', p: [0, by, 0], s: rb, cor: C.coral });
  P.push({ t: 'e', p: [0, by + rb[1] * 0.25, -0.5], s: [rb[0] * 0.85, rb[1] * 0.8, rb[2] * 0.85], cor: C.coral2 });
  P.push({ t: 'e', p: [0, by - rb[1] * 0.1, rb[2] * 0.55], s: [rb[0] * 0.62, rb[1] * 0.62, rb[2] * 0.55], cor: C.barriga });
  [[-1.0, -0.4], [1.1, 0.1], [0.1, -1.2], [-1.4, 0.9], [1.5, -0.9]].forEach(function(b, i){ P.push({ t: 'e', p: [b[0], by + b[1], rb[2] * 0.92], s: [0.3, 0.3, 0.16], cor: i % 2 ? C.roxo : C.turquesa }); });
  // pernas / pés
  if(ex){
    [-1, 1].forEach(function(s){ P.push({ t: 'e', p: [s * 1.8, 1.0, 4.1], s: [1.3, 1.0, 2.2], cor: C.coral }); P.push({ t: 'e', p: [s * 1.8, 0.8, 6.0], s: [1.45, 0.75, 0.9], cor: C.punho }); });
  } else if(dorm){
    [-1, 1].forEach(function(s){ P.push({ t: 'e', p: [s * 2.0, 0.7, 2.6], s: [1.4, 0.8, 1.5], cor: C.punho }); });
  } else {
    [-1, 1].forEach(function(s){ P.push({ t: 'e', p: [s * 1.8, 1.9, 0.1], s: [1.45, 2.1, 1.55], cor: C.coral }); P.push({ t: 'e', p: [s * 1.9, 0.6, 0.9], s: [1.65, 0.65, 2.0], cor: C.punho }); [-0.6, 0.6].forEach(function(o){ P.push({ t: 'e', p: [s * 1.9 + o, 0.6, 2.7], s: [0.45, 0.4, 0.4], cor: C.amarelo }); }); });
  }
  // braços
  const sh = dorm ? [3.1, by + 0.8, 0.6] : ex ? [3.3, by + 0.9, 0.2] : [3.2, by + 1.3, 0.2];
  [-1, 1].forEach(function(s){
    const fist = dorm ? [s * 3.8, 1.1, 2.6] : ex ? [s * 5.2, 1.1, 1.0] : tel ? [s * 1.3, 11.3, 1.4] : [s * 4.1, 2.3, 1.1];
    const sx = s * sh[0], sy = sh[1], sz = sh[2];
    P.push({ t: 'e', p: [sx, sy, sz], s: [1.5, 1.5, 1.5], cor: C.coral2 });
    P.push({ t: 'e', p: [(sx + fist[0]) / 2, (sy + fist[1]) / 2, (sz + fist[2]) / 2], s: [1.35, Math.max(1.0, Math.abs(sy - fist[1]) / 2 + 0.9), Math.max(1.2, Math.abs(sz - fist[2]) / 2 + 0.9) ], cor: C.coral });
    P.push({ t: 'e', p: fist, s: [1.55, 1.4, 1.5], cor: C.punho });
    [-0.55, 0, 0.55].forEach(function(o){ P.push({ t: 'e', p: [fist[0] + o, fist[1] + 0.25, fist[2] + 1.3], s: [0.38, 0.38, 0.3], cor: C.rosa }); });
    P.push({ t: 'k', p: [fist[0], fist[1] + 1.2, fist[2] - 0.1], s: [0.4, 1.1, 0.4], cor: C.amarelo });
    // coral no ombro
    P.push({ t: 'k', p: [sx, sy + 1.2, sz], s: [0.55, 2.0, 0.55], cor: s < 0 ? C.roxo : C.turquesa });
    P.push({ t: 'k', p: [sx + s * 0.6, sy + 1.8, sz], s: [0.3, 1.2, 0.3], cor: C.amarelo }); P.push({ t: 'k', p: [sx - s * 0.3, sy + 1.9, sz + 0.3], s: [0.3, 1.0, 0.3], cor: C.verde });
  });
  // corais nas costas e coroa
  [[-1.5, -2.0, 2.2, C.roxo], [0, -2.3, 2.8, C.turquesa], [1.5, -2.0, 2.3, C.verde], [-0.8, -1.2, 1.8, C.amarelo], [0.9, -1.4, 2.0, C.rosa]].forEach(function(c){ const y0 = by + rb[1] * 0.7; P.push({ t: 'k', p: [c[0], y0, c[1]], s: [0.6, c[2], 0.6], cor: c[3] }); P.push({ t: 'e', p: [c[0], y0 + c[2], c[1]], s: [0.28, 0.28, 0.28], cor: C.amarelo }); });
  P.push({ t: 'e', p: [0, hy, hz], s: [2.1, 1.75, 1.9], cor: C.coral });
  P.push({ t: 'e', p: [0, hy - 0.55, hz + 0.5], s: [1.5, 0.85, 1.4], cor: C.barriga });
  [[-0.9, 0.2, 1.6, C.roxo], [0, -0.2, 2.3, C.amarelo], [0.9, 0.2, 1.7, C.turquesa], [-0.45, 0.7, 1.3, C.verde], [0.5, 0.7, 1.4, C.rosa]].forEach(function(c){ const y0 = hy + 1.35 + (tel ? 0.1 : 0) ; P.push({ t: 'k', p: [c[0], y0 - 0.3, hz + c[1] - 0.5], s: [0.45, c[2], 0.45], cor: c[3] }); P.push({ t: 'e', p: [c[0], y0 - 0.3 + c[2], hz + c[1] - 0.5], s: [0.24, 0.24, 0.24], cor: C.amarelo }); });
  [-1, 1].forEach(function(s){ P.push({ t: 'e', p: [s * 1.7, hy - 0.3, hz + 0.9], s: [0.4, 0.28, 0.12], cor: C.rosa }); });
  // olhos
  [-1, 1].forEach(function(s){
    const ex0 = s * 0.95, ey = hy + 0.4;
    if(dorm){
      P.push({ t: 'e', p: [ex0, ey, hz + 1.5], s: [0.7, 0.16, 0.5], cor: C.coral2 });
      P.push({ t: 'e', p: [ex0, ey + 0.02, hz + 1.98], s: [0.5, 0.05, 0.12], cor: C.preto });
    } else if(ex){
      P.push({ t: 'e', p: [ex0, ey, hz + 1.5], s: [0.72, 0.72, 0.6], cor: C.branco });
      P.push({ t: 'c', p: [ex0, ey, hz + 2.1], s: [0.62, 0.12, 0.08], cor: C.preto });
      P.push({ t: 'c', p: [ex0, ey, hz + 2.1], s: [0.12, 0.62, 0.08], cor: C.preto });
    } else {
      const g = tel ? 1.15 : 1;
      P.push({ t: 'e', p: [ex0, ey, hz + 1.45], s: [0.8, 0.82, 0.62], cor: C.branco });
      P.push({ t: 'e', p: [ex0, ey + 0.02, hz + 1.98], s: [0.38 * g, 0.44 * g, 0.2], cor: tel ? C.vermelho : C.preto });
      P.push({ t: 'e', p: [ex0 + 0.12, ey + 0.17, hz + 2.14], s: [0.12, 0.12, 0.06], cor: C.branco });
      if(tel) P.push({ t: 'c', p: [ex0, ey + 0.95, hz + 1.6], s: [1.1, 0.18, 0.25], cor: C.preto });
    }
  });
  // boca
  if(tel){ P.push({ t: 'e', p: [0, hy - 0.75, hz + 1.55], s: [1.0, 0.7, 0.5], cor: C.preto }); P.push({ t: 'e', p: [0, hy - 0.95, hz + 1.7], s: [0.55, 0.2, 0.45], cor: C.lingua }); [-1, 1].forEach(function(s){ P.push({ t: 'k', p: [s * 0.55, hy - 0.38, hz + 1.9], s: [0.15, -0.5, 0.15], cor: C.branco }); }); }
  else if(ex){ P.push({ t: 'e', p: [0, hy - 0.7, hz + 1.8], s: [0.6, 0.22, 0.18], cor: C.preto }); P.push({ t: 'e', p: [0.15, hy - 0.95, hz + 2.3], s: [0.35, 0.12, 0.7], cor: C.lingua }); [[-1.6, 3.2, 0.4], [0, 3.8, 0.1], [1.6, 3.2, 0.4]].forEach(function(q){ P.push({ t: 'k', p: [q[0], hy + q[1], hz + q[2]], s: [0.35, 0.65, 0.35], cor: C.amarelo }); }); }
  else if(dorm){ P.push({ t: 'e', p: [0, hy - 0.7, hz + 1.85], s: [0.5, 0.1, 0.16], cor: C.preto }); }
  else { P.push({ t: 'e', p: [0, hy - 0.7, hz + 1.8], s: [0.7, 0.2, 0.18], cor: C.preto }); }
  return P;
}
// ===== fim [OC9c-2d2] =====
// Protótipo aprovado por Rogério no Three.js 3D Viewer (3-10-26), estilo Mario: peixe-pescador das profundezas (roxo rechonchudo, barriga clara, pontos ciano bioluminescentes, chifrinhos amarelos, isca luminosa na haste, boca com dentes, olhos grandes).
// Mesmo formato de peças da OC9c-2b; frente = +z; `pecasMinibossOC` despacha para `pecasAbissalOC`. Poses: dormindo (pousado no fundo, olhos fechados, isca apagada caída), normal (flutuando, isca acesa, sorriso de dentes),
// telegrafando (inflado, boca bem aberta, olhos vermelhos, barbatanas abertas, isca maior = AVISO) e exausto (achatado no fundo, olhos em X, língua, isca apagada, estrelas = JANELA DE GOLPE). ~1,5–1,9 mil triângulos por pose.
// Escala visual 1 (sem entrada em `OC_MB_ESC_VISUAL`): ~11 u de altura com a isca, ~12,4 u no ataque, ~14 u de comprimento com a cauda. Núcleo/alcances (OC9c-1: arena raio 34, alcance 3,6, onda 6,0, golpe 4,2) NÃO mudam: acerto pelo CENTRO, calibrar no teste real.
const OC_MB_CORES_GA = { roxo: 0x5b3bb5, roxo2: 0x7d5cff, barriga: 0xcfc0ff, ciano: 0x45f0ff, isca: 0xffe45c, isca2: 0xfff59a, iscaApagada: 0xb9a85a, rosa: 0xff5fa2, branco: 0xffffff, preto: 0x1b1030, vermelho: 0xd01c3c, lingua: 0xff8fb8, amarelo: 0xffd93d };
function pecasAbissalOC(pose){
  const C = OC_MB_CORES_GA, P = [], dorm = pose === 'dormindo', tel = pose === 'telegrafando', ex = pose === 'exausto';
  const sq = dorm ? 0.85 : ex ? 0.7 : tel ? 1.1 : 1, ry = 3.0 * sq, by = dorm ? ry : ex ? ry : tel ? 4.8 : 4.3;
  const R = [3.4 * (ex ? 1.12 : 1), ry, 3.9];
  P.push({ t: 'e', p: [0, by, 0], s: R, cor: C.roxo });
  P.push({ t: 'e', p: [0, by + ry * 0.3, -0.6], s: [R[0] * 0.85, ry * 0.8, R[2] * 0.85], cor: C.roxo2 });
  P.push({ t: 'e', p: [0, by - ry * 0.45, 0.8], s: [R[0] * 0.75, ry * 0.5, R[2] * 0.8], cor: C.barriga });
  // cauda
  P.push({ t: 'k', eixo: 'z', p: [0, by, -R[2] * 0.8], s: [1.7 * (ex ? 1.1 : 1), 1.2 * sq, -3.6], cor: C.roxo });
  [-1, 1].forEach(function(s){ P.push({ t: 'e', p: [s * 1.3, by, -7.0], s: [1.4, 0.22, 1.0], cor: C.rosa }); });
  // barbatanas dorsais e laterais
  [-2.2, -0.8, 0.6].forEach(function(z, i){ const y0 = by + ry * Math.sqrt(Math.max(0.05, 1 - (z / R[2]) * (z / R[2]))) * 0.92; P.push({ t: 'k', p: [0, y0, z], s: [0.5, (tel ? 2.0 : 1.5) * sq, 0.5], cor: i % 2 ? C.ciano : C.rosa }); });
  [-1, 1].forEach(function(s){ P.push({ t: 'e', p: [s * (R[0] + 0.5), by - 0.4 * sq, 0.4], s: [tel ? 2.4 : 1.7, 0.26, tel ? 1.8 : 1.4], cor: C.rosa }); });
  // pontos bioluminescentes
  [[-2.6, 0.7], [-1.4, 0.2], [0, 0.8], [1.3, 0.3], [2.4, 0.8], [-0.4, -0.9]].forEach(function(q, i){
    const z = q[0], dy = q[1] * sq, k = 1 - (z / R[2]) * (z / R[2]) - (dy / ry) * (dy / ry); if(k <= 0.02) return;
    [-1, 1].forEach(function(s){ P.push({ t: 'e', p: [s * (R[0] * Math.sqrt(k) + 0.02), by + dy, z], s: [0.3, 0.3, 0.3], cor: C.ciano }); });
  });
  // boca
  const jawY = by - 1.5 * sq - (tel ? 1.3 : ex ? 0.1 : 0), mouthH = tel ? 1.7 : ex ? 0.5 : 0.28;
  P.push({ t: 'e', p: [0, by - 1.0 * sq - (tel ? 0.5 : 0), 3.3], s: [2.3, mouthH, 1.5], cor: C.preto });
  P.push({ t: 'e', p: [0, jawY, 2.4], s: [2.7, 0.85, 2.1], cor: C.roxo2 });
  if(!dorm){
    const nDentes = 6;
    for(let i = 0; i < nDentes; i++){ const x = -1.75 + i * 0.7, zf = 3.55 - Math.abs(x) * 0.28;
      P.push({ t: 'k', p: [x, by - 0.78 * sq - (tel ? 0.15 : 0), zf], s: [0.19, -(tel ? 0.75 : 0.5), 0.19], cor: C.branco });
      if(!ex) P.push({ t: 'k', p: [x + 0.35, jawY + 0.55, zf - 0.2], s: [0.17, tel ? 0.7 : 0.42, 0.17], cor: C.branco }); }
  } else { [-1, 1].forEach(function(s){ P.push({ t: 'k', p: [s * 1.2, by - 0.78 * sq, 3.55], s: [0.18, -0.4, 0.18], cor: C.branco }); }); }
  if(ex) P.push({ t: 'e', p: [0.2, jawY + 0.1, 4.9], s: [0.55, 0.14, 1.3], cor: C.lingua });
  if(tel) P.push({ t: 'e', p: [0, jawY + 0.5, 3.4], s: [0.9, 0.22, 0.8], cor: C.lingua });
  // bochechas, chifres
  [-1, 1].forEach(function(s){ P.push({ t: 'e', p: [s * 2.55, by - 0.2 * sq, 2.55], s: [0.45, 0.3, 0.14], cor: C.rosa }); P.push({ t: 'k', p: [s * 1.1, by + ry * 0.92, 1.8], s: [0.32, 0.9 * sq, 0.32], cor: C.amarelo }); });
  // olhos
  [-1, 1].forEach(function(s){
    const ex0 = s * 1.6, ey = by + 0.95 * sq, ez = 2.7;
    if(dorm){
      P.push({ t: 'e', p: [ex0, ey, ez], s: [1.0, 0.2, 0.7], cor: C.roxo2 });
      P.push({ t: 'e', p: [ex0, ey + 0.02, ez + 0.62], s: [0.7, 0.06, 0.14], cor: C.preto });
    } else if(ex){
      P.push({ t: 'e', p: [ex0, ey, ez], s: [0.95, 0.95, 0.8], cor: C.branco });
      P.push({ t: 'c', p: [ex0, ey, ez + 0.72], s: [0.9, 0.15, 0.1], cor: C.preto });
      P.push({ t: 'c', p: [ex0, ey, ez + 0.72], s: [0.15, 0.9, 0.1], cor: C.preto });
    } else {
      const g = tel ? 1.15 : 1;
      P.push({ t: 'e', p: [ex0, ey, ez], s: [1.05, 1.05, 0.85], cor: C.branco });
      P.push({ t: 'e', p: [ex0, ey + 0.02, ez + 0.72], s: [0.5 * g, 0.58 * g, 0.28], cor: tel ? C.vermelho : C.preto });
      P.push({ t: 'e', p: [ex0 + 0.18, ey + 0.26, ez + 0.95], s: [0.17, 0.17, 0.1], cor: C.branco });
      if(tel) P.push({ t: 'c', p: [ex0, ey + 1.35, ez + 0.2], s: [1.7, 0.26, 0.35], cor: C.preto });
    }
  });
  // isca luminosa
  const orb = dorm ? [0, by + 0.9, 5.2] : ex ? [0, 0.9, 7.0] : tel ? [0, by + 6.2, 5.4] : [0, by + 5.6, 5.0];
  const haste = dorm ? [[0, by + ry * 0.85, 1.2], [0, by + 1.6, 3.2]] : ex ? [[0, by + 1.0, 1.8], [0, 1.3, 4.6]] : [[0, by + ry * 0.9, 1.0], [0, by + 3.9, 1.9], [0, by + 5.0, 3.4]];
  haste.concat([orb]).forEach(function(q, i, a){ if(i === 0) return; const p0 = a[i - 1]; P.push({ t: 'e', p: [(p0[0] + q[0]) / 2, (p0[1] + q[1]) / 2, (p0[2] + q[2]) / 2], s: [0.3, Math.abs(q[1] - p0[1]) / 2 + 0.25, Math.abs(q[2] - p0[2]) / 2 + 0.25], cor: C.roxo2 }); });
  const rO = dorm ? 0.8 : ex ? 0.85 : tel ? 1.45 : 1.1, corO = (dorm || ex) ? C.iscaApagada : tel ? C.isca2 : C.isca;
  P.push({ t: 'e', p: orb, s: [rO, rO, rO], cor: corO });
  if(!dorm && !ex) [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]].forEach(function(d){ P.push({ t: 'k', p: [orb[0] + d[0] * rO * 0.7, orb[1], orb[2] + d[2] * rO * 0.7], s: [0.22, 0.01, 0.22], cor: C.ciano }); });
  if(ex) [[-1.6, 3.8, 0.5], [0, 4.5, 0.2], [1.6, 3.8, 0.5]].forEach(function(q){ P.push({ t: 'k', p: [q[0], by + q[1], q[2] + 1.5], s: [0.38, 0.7, 0.38], cor: C.amarelo }); });
  return P;
}
// ===== fim [OC9c-2d3] =====
// 1) DANO: o evento 'ataque' do núcleo (OC9c-1; investida ou onda, com `dano` 1–2) que ACERTA o avatar vira perda de oxigênio, com as MESMAS regras e funções puras da mordida (OC7b-2): 12% do tanque por ponto,
//    piso de 15% (o chefe NUNCA causa a falha sozinho), invulnerabilidade compartilhada de 1,2 s, flash vermelho + vibração; empurrão MAIOR (×1,6) porque o corpo do chefe é grande. Toast próprio (não é "tubarão").
// 2) GOLPE (DECISÃO assumida, regra "decidir como Super Mario"): NADAR NO CHEFE quando ele está EXAUSTO (olhos em X + estrelas = janela de golpe) é o golpe — sem botão novo (funciona no celular e no VR), dano 1,
//    alcance OC_MB_ALCANCE_GOLPE (4,2, medido ao CENTRO do chefe), invulnerabilidade curta de 0,6 s do próprio núcleo. Para trocar por soco/botão depois: chame `window.golpearMinibossPeloJogadorOC()` (mesma regra) de onde o soco for tratado.
// 3) UX: linha de VIDA do chefe dentro do HUD de oxigênio (some sozinha ao sair do oceano); toast só na 1ª pancada, na mudança de fase e na vitória; som do soco reaproveitado (`tocarSomSoco`, se existir). SEM áudio novo.
// 4) Enquanto o chefe está engajado (acordado e não recuando) nenhum evento ambiental começa (`eventosOcupadoOC`). Chefe derrotado fica caído (pose 'exausto') e NÃO renasce ao se afastar. A vitória NÃO é salva (OC10) e ainda não dá recompensa (OC9c-4).
// Valores ASSUMIDOS (calibrar no teste real): dano ao chefe 1; empurrão ×1,6.
const OC_MB_GOLPE_DANO = 1, OC_MB_EMPURRAO = 1.6;
function lutaMinibossAtivaOC(s){   // PURA: chefe acordado e lutando (nem dormindo, nem recuando, nem derrotado)
  const B = s && s.miniboss; if(!B || !B.m) return false; const e = B.m.estado;
  return e === 'alerta' || e === 'perseguindo' || e === 'telegrafando' || e === 'atacando' || e === 'exausto';
}
function _ocMbContadores(B){ if(!B.luta) B.luta = { acertosNoJogador: 0, bloqueados: 0, perdaOxigenio: 0, golpes: 0, tentativas: 0, motivos: {}, vitoria: false, fases: 0 }; return B.luta; }
//<<< FIM DO TRECHO ORIGINAL 7
//>>> TRECHO ORIGINAL 8
function _pmFormaExtraE6(){
  try{ const q = new URLSearchParams(location.search); if(q.get('bolhaE6') === 'off' || q.get('abismoV375') === 'off') return {}; }catch(e){ return {}; }
  return { peixe_bolha: Object.freeze({ emoji: '🐡', nome: 'Poder do Peixe-Bolha', duracao: 12, raridade: 'incomum', etapa: 6, habilidade: 'rajada_de_bolhas', habilidadeNome: 'Rajada de Bolhas', fruta: Object.freeze({ nome: 'Fruta do Peixe-Bolha', visual: 'bolha', cor: 0x8fe3ff }), pista: 'criaturas hostis na caverna submersa', curiosidade: 'O baiacu infla o corpo com água para se proteger quando se sente ameaçado.' }) };
}
const PM_CFG = Object.freeze({
  duracaoPadrao: 10,                    /* DURACAO_TRANSFORMACAO_MARINHA: usada se a forma nao definir a propria */
  cinematicaEntrada: 1.2, cinematicaRetorno: 0.6,   /* s (0,8–1,5 s pedidos); o contador so corre depois da entrada */
  avisoFim: 3, toleranciaMax: 3,        /* avisa nos ultimos 3 s; protecao contextual pode adiar o fim em ate 3 s no total (etapa 3) */
  raridadePeso: Object.freeze({ comum: 60, incomum: 28, rara: 10, muito_rara: 2 }),   /* usado pela geracao dos itens (etapa 2) */
  formas: Object.freeze({
    caranguejo:     Object.freeze({ emoji: '🦀', nome: 'Poder do Caranguejo',     duracao: 10, raridade: 'comum',      etapa: 4, habilidade: 'escavacao',        habilidadeNome: 'Escavação',          fruta: Object.freeze({ nome: 'Fruta do Caranguejo',     visual: 'fruta',   cor: 0xff6a4a }), pista: 'coral duro / areia solta',        curiosidade: 'Caranguejos andam de lado por causa da forma como as pernas se articulam.' }),
    lagosta:        Object.freeze({ emoji: '🦞', nome: 'Poder da Lagosta',        duracao: 10, raridade: 'incomum',    etapa: 4, habilidade: 'golpe_das_pincas', habilidadeNome: 'Golpe das Pinças',   fruta: Object.freeze({ nome: 'Fruta da Lagosta',        visual: 'concha',  cor: 0xff9a2e }), pista: 'rocha pequena / alga grossa / baú / alavanca', curiosidade: 'As lagostas usam as pinças grandes para quebrar alimentos e se defender.' }),
    tubarao:        Object.freeze({ emoji: '🦈', nome: 'Poder do Tubarão',        duracao: 12, raridade: 'incomum',    etapa: 5, habilidade: 'investida',        habilidadeNome: 'Investida',          fruta: Object.freeze({ nome: 'Fruta do Tubarão',        visual: 'fruta',   cor: 0x4a8cff }), pista: 'corrente forte',                  curiosidade: 'Os tubarões têm sentidos muito especializados para perceber o ambiente.' }),
    polvo:          Object.freeze({ emoji: '🐙', nome: 'Poder do Polvo',          duracao: 10, raridade: 'incomum',    etapa: 6, habilidade: 'nuvem_de_tinta',   habilidadeNome: 'Nuvem de Tinta',     fruta: Object.freeze({ nome: 'Fruta do Polvo',          visual: 'ovo',     cor: 0xb04aff }), pista: 'passagem estreita / grade',       curiosidade: 'Polvos não têm ossos e passam por frestas muito pequenas.' }),
    tartaruga:      Object.freeze({ emoji: '🐢', nome: 'Poder da Tartaruga',      duracao: 12, raridade: 'comum',      etapa: 7, habilidade: 'giro_do_casco',    habilidadeNome: 'Giro do Casco',      fruta: Object.freeze({ nome: 'Fruta da Tartaruga',      visual: 'semente', cor: 0x3ad06a }), pista: 'corrente / obstáculo frágil',     curiosidade: 'As tartarugas marinhas têm o casco como proteção e viajam longas distâncias.' }),
    golfinho:       Object.freeze({ emoji: '🐬', nome: 'Poder do Golfinho',       duracao: 10, raridade: 'comum',      etapa: 5, habilidade: 'salto_do_golfinho', habilidadeNome: 'Salto do Golfinho', fruta: Object.freeze({ nome: 'Fruta do Golfinho',       visual: 'perola',  cor: 0x7fe4ff }), pista: 'sequência de bolhas / arcos',     curiosidade: 'Golfinhos saltam e usam sons para se localizar na água.' }),
    peixe_lanterna: Object.freeze({ emoji: '🐠', nome: 'Poder do Peixe-Lanterna', duracao: 15, raridade: 'rara',       etapa: 8, habilidade: 'luz',              habilidadeNome: 'Luz Colorida',       fruta: Object.freeze({ nome: 'Fruta do Peixe-Lanterna', visual: 'cristal', cor: 0x5fe8ff }), pista: 'área escura / símbolos ocultos',  curiosidade: 'Muitos peixes de águas profundas produzem a própria luz: é a bioluminescência.' }),
    agua_viva:      Object.freeze({ emoji: '🪼', nome: 'Poder da Água-viva',      duracao: 10, raridade: 'rara',       etapa: 8, habilidade: 'pulso_eletrico',   habilidadeNome: 'Pulso Elétrico',     fruta: Object.freeze({ nome: 'Fruta da Água-viva',      visual: 'bolha',   cor: 0xff7ad8 }), pista: 'mecanismo elétrico / cristal',    curiosidade: 'As águas-vivas se movem contraindo o corpo e não têm cérebro nem coração.' }),
    lula:           Object.freeze({ emoji: '🦑', nome: 'Poder da Lula',           duracao: 10, raridade: 'rara',       etapa: 6, habilidade: 'jato_de_tinta',    habilidadeNome: 'Jato de Tinta',      fruta: Object.freeze({ nome: 'Fruta da Lula',           visual: 'estrela', cor: 0xff4a9a }), pista: 'fuga / inimigos',                 curiosidade: 'Lulas e polvos soltam tinta para confundir quem os persegue.' }),
    caracol:        Object.freeze({ emoji: '🐚', nome: 'Poder do Caracol Marinho', duracao: 12, raridade: 'incomum',   etapa: 7, habilidade: 'casco_firme',      habilidadeNome: 'Casco Firme',        fruta: Object.freeze({ nome: 'Fruta do Caracol',        visual: 'alga',    cor: 0xffd24a }), pista: 'corrente / espaço pequeno',       curiosidade: 'Os caracóis marinhos carregam a concha, que protege o corpo mole.' }),
    baleia:         Object.freeze({ emoji: '🐋', nome: 'Poder da Baleia',         duracao: 8,  raridade: 'muito_rara', etapa: 9, habilidade: 'impulso_gigante',  habilidadeNome: 'Impulso Gigante',    fruta: Object.freeze({ nome: 'Fruta da Baleia',         visual: 'altar',   cor: 0x2a6aff }), pista: 'grande obstáculo / grande corrente', curiosidade: 'As baleias são mamíferos: sobem à superfície para respirar.' }),
    ..._pmFormaExtraE6()
  })
});
const PM_IDS = Object.freeze(Object.keys(PM_CFG.formas));
function duracaoFormaMarinha(id){ const f = PM_CFG.formas[id]; return f && f.duracao > 0 ? f.duracao : PM_CFG.duracaoPadrao; }
function validarConfigPoderesMarinhos(cfg){   // PURA → { ok, erros[] } (usada pelo harness e por window.diagnosticarPoderesMarinhos)
  const e = [], c = cfg || PM_CFG, ids = Object.keys(c.formas), emojis = {}, frutas = {};
  const esperadas = c.formas.peixe_bolha ? 12 : 11;   /* [v375.06b] a 12a forma e opcional (flag) */
  if(ids.length !== esperadas) e.push('esperadas ' + esperadas + ' formas, ha ' + ids.length);
  ids.forEach(function(id){
    const f = c.formas[id];
    if(!(f.duracao > 0)) e.push(id + ': duracao invalida');
    if(!(f.raridade in c.raridadePeso)) e.push(id + ': raridade invalida');
    if(!(f.etapa >= 4 && f.etapa <= 10)) e.push(id + ': etapa fora de 4..10');
    if(!f.nome || !f.emoji || !f.habilidade || !f.habilidadeNome || !f.curiosidade || !f.pista) e.push(id + ': campo vazio');
    if(!f.fruta || !f.fruta.nome || !f.fruta.visual || !(f.fruta.cor >= 0)) e.push(id + ': fruta incompleta');
    if(emojis[f.emoji]) e.push(id + ': emoji repetido'); emojis[f.emoji] = 1;
    const kv = f.fruta.visual + ':' + f.fruta.cor; if(frutas[kv]) e.push(id + ': visual da fruta repetido'); frutas[kv] = 1;
    if(f.curiosidade.length > 110) e.push(id + ': curiosidade longa demais (>110)');
  });
  return { ok: e.length === 0, erros: e };
}
function criarEstadoPoderesMarinhos(){ return { fase: 'normal', forma: null, restante: 0, total: 0, tFase: 0, segAnterior: null, avisou: false, ultimo: false, adiado: 0, usos: 0, ultimaForma: null }; }
//<<< FIM DO TRECHO ORIGINAL 8
//>>> TRECHO ORIGINAL 9
const PM3_CFG = Object.freeze({
  avatarSomeEm: 0.45, avatarVoltaEm: 0.5,   /* fracao da cinematica de entrada em que o avatar some / do retorno em que volta */
  animalAparecePartir: 0.4, aneis: 14, aneisRaioMax: 2.4, flashPuf: 0.9, wiggleFreq: 9, amostraSegura: 0.25, adiarPasso: 1,
  escala: Object.freeze({ caranguejo: 0.9, lagosta: 1, tubarao: 1, polvo: 1, tartaruga: 1.1, golfinho: 1.1, peixe_lanterna: 0.9, agua_viva: 1, lula: 1, caracol: 0.8, baleia: 1.7 }),
  audio: Object.freeze({ transformar: 'pm_transformar', fim: 'pm_puf' })   /* nomes SUGERIDOS (nao tocados ainda) */
});
const PM3_PECAS = Object.freeze({   /* frente = +z; cores reais da especie (nao tingidas) */
  caranguejo: [{ t: 'e', p: [0, 0, 0], s: [0.5, 0.2, 0.4], cor: 0xe0553a }, { t: 'e', p: [0.62, 0.05, 0.38], s: [0.2, 0.13, 0.24], cor: 0xf07a50 }, { t: 'e', p: [-0.62, 0.05, 0.38], s: [0.2, 0.13, 0.24], cor: 0xf07a50 },
    { t: 'e', p: [0.2, 0.2, 0.3], s: [0.05, 0.1, 0.05], cor: 0x222222 }, { t: 'e', p: [-0.2, 0.2, 0.3], s: [0.05, 0.1, 0.05], cor: 0x222222 },
    { t: 'e', p: [0.55, -0.12, -0.05], s: [0.28, 0.04, 0.06], cor: 0xc9442c }, { t: 'e', p: [-0.55, -0.12, -0.05], s: [0.28, 0.04, 0.06], cor: 0xc9442c }, { t: 'e', p: [0.5, -0.12, -0.25], s: [0.26, 0.04, 0.06], cor: 0xc9442c }, { t: 'e', p: [-0.5, -0.12, -0.25], s: [0.26, 0.04, 0.06], cor: 0xc9442c }],
  lagosta: [{ t: 'e', p: [0, 0, 0.1], s: [0.28, 0.24, 0.6], cor: 0xd9462a }, { t: 'e', p: [0, -0.02, -0.7], s: [0.22, 0.16, 0.42], cor: 0xc23a22 }, { t: 'e', p: [0, -0.02, -1.08], s: [0.3, 0.04, 0.16], cor: 0xe0553a },
    { t: 'e', p: [0.34, 0, 0.78], s: [0.18, 0.1, 0.34], cor: 0xf07a50 }, { t: 'e', p: [-0.34, 0, 0.78], s: [0.18, 0.1, 0.34], cor: 0xf07a50 }, { t: 'e', p: [0.1, 0.2, 0.55], s: [0.04, 0.04, 0.04], cor: 0x222222 }, { t: 'e', p: [-0.1, 0.2, 0.55], s: [0.04, 0.04, 0.04], cor: 0x222222 }],
  tubarao: [{ t: 'e', p: [0, 0, 0], s: [0.38, 0.4, 1.4], cor: 0x6f8aa0 }, { t: 'e', p: [0, -0.14, 0.15], s: [0.3, 0.24, 1.15], cor: 0xe8eef2 }, { t: 'k', p: [0, 0.3, 0.05], s: [0.06, 0.55, 0.4], cor: 0x5d7890 },
    { t: 'k', p: [0, 0.05, -1.3], s: [0.045, 0.6, 0.26], cor: 0x5d7890 }, { t: 'k', p: [0, -0.02, -1.3], s: [0.045, -0.4, 0.2], cor: 0x5d7890 }, { t: 'e', p: [0.5, -0.22, 0.4], s: [0.5, 0.04, 0.2], cor: 0x5d7890 }, { t: 'e', p: [-0.5, -0.22, 0.4], s: [0.5, 0.04, 0.2], cor: 0x5d7890 },
    { t: 'e', p: [0.18, 0.08, 1.0], s: [0.04, 0.04, 0.04], cor: 0x111111 }, { t: 'e', p: [-0.18, 0.08, 1.0], s: [0.04, 0.04, 0.04], cor: 0x111111 }],
  polvo: [{ t: 'e', p: [0, 0.2, -0.15], s: [0.42, 0.48, 0.42], cor: 0xb04aff }, { t: 'e', p: [0.15, 0.3, 0.2], s: [0.07, 0.07, 0.05], cor: 0xffffff }, { t: 'e', p: [-0.15, 0.3, 0.2], s: [0.07, 0.07, 0.05], cor: 0xffffff },
    { t: 'e', p: [0.3, -0.25, 0.3], s: [0.1, 0.08, 0.55], cor: 0x9a3ee6 }, { t: 'e', p: [-0.3, -0.25, 0.3], s: [0.1, 0.08, 0.55], cor: 0x9a3ee6 }, { t: 'e', p: [0.2, -0.28, -0.4], s: [0.1, 0.08, 0.5], cor: 0x9a3ee6 }, { t: 'e', p: [-0.2, -0.28, -0.4], s: [0.1, 0.08, 0.5], cor: 0x9a3ee6 },
    { t: 'e', p: [0.45, -0.25, -0.05], s: [0.1, 0.08, 0.45], cor: 0x8a32d6 }, { t: 'e', p: [-0.45, -0.25, -0.05], s: [0.1, 0.08, 0.45], cor: 0x8a32d6 }],
  tartaruga: null,   /* reaproveita OC_CRIATURA_PECAS.tartaruga (modelo ja existente) */
  golfinho: [{ t: 'e', p: [0, 0, 0], s: [0.3, 0.32, 1.1], cor: 0x6fa8d8 }, { t: 'e', p: [0, -0.14, 0.1], s: [0.24, 0.2, 0.95], cor: 0xe6f2fa }, { t: 'e', p: [0, -0.03, 1.05], s: [0.1, 0.09, 0.32], cor: 0x6fa8d8 }, { t: 'k', p: [0, 0.28, -0.1], s: [0.06, 0.4, 0.3], cor: 0x5a94c4 },
    { t: 'e', p: [0, 0.02, -1.15], s: [0.5, 0.05, 0.18], cor: 0x5a94c4 }, { t: 'e', p: [0.36, -0.2, 0.35], s: [0.3, 0.04, 0.14], cor: 0x5a94c4 }, { t: 'e', p: [-0.36, -0.2, 0.35], s: [0.3, 0.04, 0.14], cor: 0x5a94c4 }, { t: 'e', p: [0.2, 0.08, 0.7], s: [0.04, 0.04, 0.04], cor: 0x111111 }, { t: 'e', p: [-0.2, 0.08, 0.7], s: [0.04, 0.04, 0.04], cor: 0x111111 }],
  peixe_lanterna: [{ t: 'e', p: [0, 0, 0], s: [0.3, 0.36, 0.6], cor: 0x2a3a6a }, { t: 'k', p: [0, 0, -0.55], s: [0.04, 0.4, 0.3], cor: 0x3a4c82 }, { t: 'k', p: [0, 0, -0.55], s: [0.04, -0.4, 0.3], cor: 0x3a4c82 }, { t: 'k', p: [0, 0.3, 0.4], s: [0.03, 0.4, 0.03], cor: 0x3a4c82 },
    { t: 'e', p: [0, 0.75, 0.5], s: [0.11, 0.11, 0.11], cor: 0x5fe8ff }, { t: 'e', p: [0, -0.05, 0.5], s: [0.2, 0.16, 0.2], cor: 0x1b2850 }, { t: 'e', p: [0.12, 0.1, 0.5], s: [0.05, 0.05, 0.04], cor: 0xffffff }, { t: 'e', p: [-0.12, 0.1, 0.5], s: [0.05, 0.05, 0.04], cor: 0xffffff }],
  agua_viva: [{ t: 'e', p: [0, 0.15, 0], s: [0.5, 0.32, 0.5], cor: 0xff9ae6 }, { t: 'e', p: [0, 0.05, 0], s: [0.42, 0.14, 0.42], cor: 0xffc4f0 }, { t: 'k', p: [0.2, 0, 0.2], s: [0.05, -0.8, 0.05], cor: 0xff7ad8 }, { t: 'k', p: [-0.2, 0, 0.2], s: [0.05, -0.7, 0.05], cor: 0xff7ad8 },
    { t: 'k', p: [0.2, 0, -0.2], s: [0.05, -0.75, 0.05], cor: 0xff7ad8 }, { t: 'k', p: [-0.2, 0, -0.2], s: [0.05, -0.85, 0.05], cor: 0xff7ad8 }, { t: 'k', p: [0, 0, 0], s: [0.07, -0.6, 0.07], cor: 0xffb0ec }],
  lula: [{ t: 'e', p: [0, 0, -0.25], s: [0.22, 0.22, 0.75], cor: 0xff6aa8 }, { t: 'k', p: [0.12, 0, -0.85], s: [0.35, 0.04, 0.3], cor: 0xff8cbc }, { t: 'k', p: [-0.12, 0, -0.85], s: [0.35, 0.04, 0.3], cor: 0xff8cbc }, { t: 'e', p: [0, 0, 0.55], s: [0.2, 0.18, 0.2], cor: 0xff86b6 },
    { t: 'e', p: [0.1, -0.12, 0.95], s: [0.06, 0.06, 0.45], cor: 0xe05090 }, { t: 'e', p: [-0.1, -0.12, 0.95], s: [0.06, 0.06, 0.45], cor: 0xe05090 }, { t: 'e', p: [0, 0.1, 0.95], s: [0.06, 0.06, 0.4], cor: 0xe05090 }, { t: 'e', p: [0.17, 0.06, 0.62], s: [0.05, 0.05, 0.04], cor: 0xffffff }, { t: 'e', p: [-0.17, 0.06, 0.62], s: [0.05, 0.05, 0.04], cor: 0xffffff }],
  caracol: [{ t: 'e', p: [0, 0.22, -0.2], s: [0.38, 0.38, 0.38], cor: 0xffd24a }, { t: 'e', p: [0, 0.22, -0.2], s: [0.22, 0.22, 0.42], cor: 0xe0a82a }, { t: 'e', p: [0, -0.05, 0.15], s: [0.22, 0.12, 0.55], cor: 0xd8b08a },
    { t: 'k', p: [0.1, 0.02, 0.6], s: [0.03, 0.3, 0.03], cor: 0xd8b08a }, { t: 'k', p: [-0.1, 0.02, 0.6], s: [0.03, 0.3, 0.03], cor: 0xd8b08a }, { t: 'e', p: [0.1, 0.34, 0.6], s: [0.045, 0.045, 0.045], cor: 0x222222 }, { t: 'e', p: [-0.1, 0.34, 0.6], s: [0.045, 0.045, 0.045], cor: 0x222222 }],
  baleia: [{ t: 'e', p: [0, 0, 0], s: [0.7, 0.6, 2.0], cor: 0x2a5ac0 }, { t: 'e', p: [0, -0.28, 0.3], s: [0.6, 0.35, 1.5], cor: 0xd8e6f6 }, { t: 'e', p: [0, 0.08, -2.1], s: [0.75, 0.07, 0.3], cor: 0x244e9e }, { t: 'e', p: [0.75, -0.32, 0.45], s: [0.5, 0.05, 0.2], cor: 0x244e9e },
    { t: 'e', p: [-0.75, -0.32, 0.45], s: [0.5, 0.05, 0.2], cor: 0x244e9e }, { t: 'e', p: [0.5, 0.18, 1.5], s: [0.07, 0.07, 0.05], cor: 0x111111 }, { t: 'e', p: [-0.5, 0.18, 1.5], s: [0.07, 0.07, 0.05], cor: 0x111111 }]
});
const PM3 = { animal: null, forma: null, malhas: {}, mat: null, anel: null, hud: null, hudTxt: '', flash: 0, mundo: null, t: 0, tSegura: 0, segura: null, avatarOculto: false, reposicoes: 0, adiamentos: 0, resets: 0, erro: false };
const PM_PROTECOES = [function(c){ return !!(c && c.oceano && c.toca); }];//<<< FIM DO TRECHO ORIGINAL 9

export { KR_DADOS_HISTORIA, KR_validarHistoria, KR_criarHistoria, KR_desenharLetreiro, KR_testarHistoria, KR_LETRAS_REINO, KR_LETRAS_CHUNK, KR_LETRAS_PIX, KR_FONTE_GLIFOS, KR_LETRAS_NUCLEO, KR_ARV_NARR, _krArvRotulo, _krArvRotuloTxt, _krArvNpcMalha, _krArvPlantaMalha, KR_AULAS_ACERTOS_NIVEL, KR_AULAS_NIVEL_MAX, KR_AULAS_RAIO_RESPOSTA, KR_AULAS_RAIO_CHIP, KR_AULAS_RAIO_ABANDONO, KR_AULAS_ESCOPO, KR_AULAS_AREAS, KR_criarAulasLetras, KR_testarAulasPuro, KR_AULAS, OC_CRIATURA_RAPIDO, OC_CRIATURA_PECAS, OC_CRIATURA_TRANSP, _ocPecaTris, montarMalhaCriaturaOC, OC_MB_ESC_VISUAL, OC_MB_CORES_SC, pecasSerpenteOC, OC_MB_CORES_CC, pecasColossoOC, OC_MB_CORES_GA, pecasAbissalOC, OC_MB_GOLPE_DANO, OC_MB_EMPURRAO, lutaMinibossAtivaOC, _ocMbContadores, _pmFormaExtraE6, PM_CFG, PM_IDS, duracaoFormaMarinha, validarConfigPoderesMarinhos, criarEstadoPoderesMarinhos, PM3_CFG, PM3_PECAS, PM3, PM_PROTECOES };
concluir('lote-folha-02', __t0);
