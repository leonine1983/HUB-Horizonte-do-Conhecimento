// [M5 Etapa 6] Lote de funções/constantes folha (fechadas: só usam o próprio lote, THREE e globais do navegador), movidas na Etapa 6. Os trechos entre os marcadores são ORIGINAIS de modulo-principal.js,
// movidos sem alterar a lógica (sha256 no manifesto).
import { marcar, concluir } from '../nucleo/registro-modulos.js';
import { THREE } from '../nucleo/carregador-three.js';
const __t0 = marcar('lote-folha-15');
//>>> TRECHO ORIGINAL 1
function _santDecorPrngV375(seed){ let a = seed >>> 0; return function(){ a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/* Distância assinada até a borda da superfície andável mais próxima (> 0 = fora de todas). Superfícies: 'disco' e 'faixa' (ver terreno da 2a). */
function _santDecorDistForaV375(sup, x, z, ignorar){
  let m = Infinity;
  for(let i = 0; i < sup.length; i++){
    const s = sup[i]; if(ignorar && s.id === ignorar) continue; let d;
    if(s.tipo === 'disco') d = Math.hypot(x - s.x, z - s.z) - s.r;
    else { const px = x - s.x0, pz = z - s.z0, tt = Math.max(0, Math.min(s.len, px * s.ux + pz * s.uz)); d = Math.hypot(px - s.ux * tt, pz - s.uz * tt) - s.larg / 2; }
    if(d < m) m = d;
  }
  return m;
}
//<<< FIM DO TRECHO ORIGINAL 1
//>>> TRECHO ORIGINAL 2
function _scVirar(c, alvo, k){ let d = alvo - c.ry; d = Math.atan2(Math.sin(d), Math.cos(d)); c.ry += d * Math.min(1, k); }
function _scIr(c, tx, tz, v, dt){ const dx = tx - c.x, dz = tz - c.z, L = Math.hypot(dx, dz); if(L < 1e-6) return 0; const p = Math.min(L, v * dt); c.x += dx / L * p; c.z += dz / L * p; _scVirar(c, Math.atan2(dx, dz), dt * 8); return L - p; }
function _scPrender(c){ const dx = c.x - c.hx, dz = c.z - c.hz, L = Math.hypot(dx, dz); if(L > c.pr){ c.x = c.hx + dx / L * c.pr; c.z = c.hz + dz / L * c.pr; } }
function _scGirar(c, alvo, w, dt){ let d = alvo - c.ry; d = Math.atan2(Math.sin(d), Math.cos(d)); const m = w * dt; c.ry += Math.max(-m, Math.min(m, d)); }
function _scEstado(c, e){ if(c.estado !== e){ c.estado = e; c.tEst = 0; } }
function _scRnd(c){ c.cont++; const x = Math.sin((c.seed * 9973 + c.cont * 7919) * 12.9898) * 43758.5453; return x - Math.floor(x); }
//<<< FIM DO TRECHO ORIGINAL 2
//>>> TRECHO ORIGINAL 3
function santuarioSocoDicaV375(res){
  if(!Array.isArray(res) || !res.length || res.some(function(r){ return r && r.ok; })) return null;
  const r = res.find(function(q){ return q && (q.motivo === 'protegida' || q.motivo === 'protegido' || q.motivo === 'bloqueado'); }); if(!r) return null;
  if(r.motivo === 'protegida') return '🐚 Cascolume recolhida — espere ela sair da concha';
  if(r.motivo === 'protegido') return '🛡️ Trombito protegido — golpeie logo depois do ataque dele';
  return '💎 Pela frente não — ataque pelas costas';
}
//<<< FIM DO TRECHO ORIGINAL 3
//>>> TRECHO ORIGINAL 4
function santuarioM7bTerrenoV375(base, ped, mg, cri){
  if(!base) return null; const sup = base.superficies.slice(), obs = base.obstaculos.slice();
  (ped || []).forEach(function(p){ if(p.estado !== 'sumida') sup.push(Object.freeze({ id:p.id, tipo:'disco', x:p.x, z:p.z, r:p.r, y:p.y })); });
  if(mg) sup.push(Object.freeze({ id:mg.id, tipo:'disco', x:mg.x, z:mg.z, r:mg.r, y:mg.y }));
  (cri || []).forEach(function(c){ obs.push(Object.freeze({ id:c.id, x:c.x, z:c.z, r:c.r, y:c.y, altura:c.altura })); });
  return Object.freeze(Object.assign({}, base, { superficies:Object.freeze(sup), obstaculos:Object.freeze(obs) }));
}
//<<< FIM DO TRECHO ORIGINAL 4
//>>> TRECHO ORIGINAL 5
const SANTUARIO_EMBLEMAS_V375 = Object.freeze({ emb_ponte:Object.freeze({ emoji:'🌉', nome:'Emblema da Ponte', missao:'m1_ponte' }), emb_cristal:Object.freeze({ emoji:'💎', nome:'Emblema do Cristal', missao:'m2_cristal' }), emb_ritmo:Object.freeze({ emoji:'🥁', nome:'Emblema do Ritmo', missao:'m3_ritmo' }), emb_arcos:Object.freeze({ emoji:'🪽', nome:'Emblema dos Arcos', missao:'m4_arcos' }), emb_selos:Object.freeze({ emoji:'🔆', nome:'Emblema dos Selos', missao:'m5_selos' }), emb_orun:Object.freeze({ emoji:'👑', nome:'Emblema de Orun', missao:'m6_orun' }) });
const SANTUARIO_CONQUISTAS_IDS_V375 = Object.freeze(['m1_ponte', 'm2_cristal', 'm3_ritmo', 'm4_arcos', 'm5_selos']);
//<<< FIM DO TRECHO ORIGINAL 5
//>>> TRECHO ORIGINAL 6
function santuarioM8bEstadoInicialV375(){ return { fase:0, t:0, tt:0, k:0, em:-1, eco:{ mostrando:true, tm:0, k:0 }, erros:0 }; }
/* ---- Camada viva (só com a sessão da 7a em andamento) ---- */
const _SM7 = { id:null, base:null, ped:[], mg:null, cr:[], ret:null, seq:0, en:100, tSem:0, cd:0, erros:0, queda:false, tr:null, a0:0, t3:0, hud:null, hudTxt:'', chip:null, painel:null, msgT:0, tm:null, tq:null, tv:null, ts:null, tc:null, arc:[], g4:null, e4:null, selo:[], e5:null, seloVis:[false, false], g8:null, e8:null, sig8:'' };
//<<< FIM DO TRECHO ORIGINAL 6
//>>> TRECHO ORIGINAL 7
function refugioGuardiaoProximoV375(lista, x, z, raio){
  let melhor = null, dm = Infinity; if(!Array.isArray(lista)) return null;
  for(let i = 0; i < lista.length; i++){ const r = lista[i]; if(!r) continue; const d = Math.hypot(r.x - x, r.z - z); if(d <= raio && d < dm){ dm = d; melhor = r; } }
  return melhor;
}
/* PURA → texto da fala número n (rotativa) do Guardião; sem falas → frase padrão. */
function refugioFalaV375(id, n, tabela){
  const t = tabela && tabela[id]; if(!Array.isArray(t) || !t.length) return 'Oi! Que bom ter você aqui no Refúgio.';
  const k = ((Math.floor(Number(n) || 0) % t.length) + t.length) % t.length; return String(t[k]);
}
const _REF_CARTAO = { el:null, aberto:null, falaN:0, chip:null, chipId:null };
//<<< FIM DO TRECHO ORIGINAL 7
//>>> TRECHO ORIGINAL 8
const REFUGIO_HABILIDADES_V375 = Object.freeze({
  nimbo:Object.freeze({ nome:'Susto Fantasma', texto:'Buuu!', cor:0xcfe4ff, css:'#cfe4ff', emoji:'👻', forma:'fantasma' }),
  solu:Object.freeze({ nome:'Pulso Solar', texto:'Brilha!', cor:0xffd23f, css:'#ffd23f', emoji:'🌞', forma:'pulso' }),
  mordisco:Object.freeze({ nome:'Mandíbula Titânica', texto:'Nhac!', cor:0x7d8fe0, css:'#7d8fe0', emoji:'🦷', forma:'mordida' }),
  rubi:Object.freeze({ nome:'Corte Relâmpago', texto:'Zip!', cor:0xff4a5e, css:'#ff4a5e', emoji:'🧣', forma:'corte' }),
  tinta:Object.freeze({ nome:'Nuvem Cromática', texto:'Splash!', cor:0x35d6e8, css:'#35d6e8', emoji:'🦑', forma:'nuvem' }),
  glub:Object.freeze({ nome:'Bolha Guardiã', texto:'Blub!', cor:0x5aa8ff, css:'#5aa8ff', emoji:'🫧', forma:'bolhas' }),
  trovao:Object.freeze({ nome:'Pancada Sísmica', texto:'BUM!', cor:0xe0933f, css:'#e0933f', emoji:'🪨', forma:'sismo' }),
  faisca:Object.freeze({ nome:'Mordida Incandescente', texto:'Grrr!', cor:0xff6a3a, css:'#ff6a3a', emoji:'🔥', forma:'brasas' })
});
/* ETAPA 8/10: formas visuais extras (todas só visuais, leves e provisórias — "recurso de teste"). A base (anel+bolha+balão) é comum; cada forma acrescenta no máx. 10 malhas pequenas. */
const REFUGIO_HAB_EXTRAS_MAX_V375 = 12;
const _REF_SABAO_V375 = [0xff9ad5, 0x9dffc8, 0x8ecbff, 0xffee8a];   // rosa, verde, azul, amarelo (bolha de sabão)
const _REF_SABAO_C_V375 = _REF_SABAO_V375.map(function(h){ return new THREE.Color(h); });
const _REF_SABAO_TMP_V375 = new THREE.Color();
//<<< FIM DO TRECHO ORIGINAL 8
//>>> TRECHO ORIGINAL 9
const REFUGIO_PERSONALIDADES_V375 = Object.freeze({
  nimbo:Object.freeze({ estilo:'pulo', dur:1.2 }), solu:Object.freeze({ estilo:'brilho', dur:1.4 }), mordisco:Object.freeze({ estilo:'mordida', dur:1.2 }), rubi:Object.freeze({ estilo:'giro', dur:1.0 }),
  tinta:Object.freeze({ estilo:'onda', dur:1.6 }), glub:Object.freeze({ estilo:'quique', dur:1.2 }), trovao:Object.freeze({ estilo:'pisada', dur:1.4 }), faisca:Object.freeze({ estilo:'tremor', dur:1.2 }) });
/* PURA → { y, rotY, rotZ, esc, x } (deslocamentos). u = tempo/duração; u<0 ou ≥1 ou estilo desconhecido → neutro. */
function refugioReacaoPoseV375(estilo, u){
  const N = { y:0, rotY:0, rotZ:0, esc:1, x:0 }; if(!Number.isFinite(u) || u < 0 || u >= 1) return N; const P = Math.PI;
  switch(estilo){
    case 'pulo': return { y:Math.abs(Math.sin(u * P * 2)) * 0.18, rotY:0, rotZ:0, esc:1, x:0 };
    case 'brilho': return { y:0.05 * Math.sin(u * P), rotY:0, rotZ:0, esc:1 + 0.16 * Math.sin(u * P), x:0 };
    case 'mordida': return { y:0, rotY:0, rotZ:0, esc:1 + 0.12 * Math.abs(Math.sin(u * P * 3)), x:0 };
    case 'giro': return { y:0.12 * Math.sin(u * P), rotY:(1 - Math.pow(1 - u, 2)) * P * 2, rotZ:0, esc:1, x:0 };
    case 'onda': return { y:0, rotY:0, rotZ:0.25 * Math.sin(u * P * 4) * (1 - u), esc:1, x:0 };
    case 'quique': return { y:Math.abs(Math.sin(u * P * 4)) * 0.1 * (1 - u * 0.5), rotY:0, rotZ:0, esc:1, x:0 };
    case 'pisada': return { y:u < 0.4 ? 0.25 * Math.sin(u / 0.4 * P / 2) : Math.max(0, 0.25 * (1 - (u - 0.4) / 0.1)), rotY:0, rotZ:0, esc:u >= 0.5 && u < 0.7 ? 0.88 : 1, x:0 };
    case 'tremor': return { y:0, rotY:0, rotZ:0, esc:1, x:Math.sin(u * 40) * 0.06 * (1 - u) };
    default: return N;
  }
}
//<<< FIM DO TRECHO ORIGINAL 9
//>>> TRECHO ORIGINAL 10
function _refugioDesTexto(d){
  const n = d.alvos.length, tp = d.D.tempoMax ? ' · Tempo: ' + d.t.toFixed(1) + 's / ' + d.D.tempoMax + 's' : '';
  if(d.id === 'A') return 'Desafio A — Sustos: ' + d.usos + '/' + d.D.maxUsos + ' · Alvos: ' + d.acertos + '/' + n;
  if(d.id === 'C') return 'Desafio C — Alvo ' + Math.min(d.idx + 1, n) + '/' + n + ' · Derrubados: ' + d.acertos + ' · Perdidos: ' + d.perdidos;
  if(d.id === 'D') return 'Desafio D — Passo ' + Math.min(d.idx + 1, n) + '/' + n + ': ' + (d.tipos[Math.min(d.idx, n - 1)] === 'coletar' ? 'toque no azul' : 'susto no laranja') + tp;
  return 'Desafio B — Alvo ' + Math.min(d.idx + 1, n) + '/' + n + tp;
}
//<<< FIM DO TRECHO ORIGINAL 10
//>>> TRECHO ORIGINAL 11
const GUARDIOES_CFG_V375 = Object.freeze({ versao:2, vinculoControle:25, contextos:Object.freeze(['apresentacao', 'acompanhamento', 'exploracao', 'combate', 'narrativa', 'controle']) });
const GUARDIOES_HAB_REAIS_V375 = Object.freeze({   // [v375.125 · ETAPA 9] habilidades REAIS (valem só na Arena dos Chefes): id → { nome (= registro ECOS), tipo, recarga (s), alcance (u, até a borda do chefe), valor, emoji, texto }
  nimbo:    Object.freeze({ nome:'Susto Fantasma',        tipo:'retardo', recarga:8,  alcance:14, valor:0.8, emoji:'👻', texto:'atrasa o chefe que persegue' }),
  solu:     Object.freeze({ nome:'Pulso Solar',           tipo:'cura',    recarga:20, valor:8,    limiar:0.7, emoji:'🌞', texto:'cura um pouco da sua vida quando ela está baixa' }),
  mordisco: Object.freeze({ nome:'Mandíbula Titânica',    tipo:'dano',    recarga:6,  alcance:5,  valor:1,   emoji:'🦷', texto:'morde o chefe exausto (1 de dano)' }),
  rubi:     Object.freeze({ nome:'Corte Relâmpago',       tipo:'dano',    recarga:5,  alcance:5,  valor:1,   emoji:'🧣', texto:'corta o chefe exausto (1 de dano)' }),
  tinta:    Object.freeze({ nome:'Nuvem Cromática',       tipo:'retardo', recarga:12, alcance:14, valor:1.2, emoji:'🦑', texto:'cobre o chefe de tinta e atrasa o ataque dele' }),
  glub:     Object.freeze({ nome:'Bolha Guardiã',         tipo:'escudo',  recarga:30, valor:1,    emoji:'🫧', texto:'cria uma bolha que absorve o próximo golpe' }),
  trovao:   Object.freeze({ nome:'Pancada Sísmica',       tipo:'dano',    recarga:9,  alcance:7,  valor:1,   emoji:'🪨', texto:'dá uma pancada sísmica no chefe exausto (1 de dano)' }),
  faisca:   Object.freeze({ nome:'Mordida Incandescente', tipo:'dano',    recarga:7,  alcance:8,  valor:1,   emoji:'🔥', texto:'morde o chefe exausto com brasas (1 de dano)' }) });
const _GUARD_V375 = { ctx:'apresentacao', id:null, mudancas:0, recusas:0, ultimoMotivo:'' };
//<<< FIM DO TRECHO ORIGINAL 11
//>>> TRECHO ORIGINAL 12
function _gcHud(txt){
  try{
    const box = document.getElementById('arena-chefes-luta'); if(!box) return; let el = document.getElementById('ac-guardiao');
    if(txt === null){ if(el) el.style.display = 'none'; return; }
    if(!el){ el = document.createElement('div'); el.id = 'ac-guardiao'; el.className = 'ac-linha'; el.style.cssText = 'margin-top:4px;font-size:12px;opacity:.95'; const fim = document.getElementById('ac-fim'); if(fim && fim.parentNode === box) box.insertBefore(el, fim); else box.appendChild(el); }
    el.style.display = ''; if(el.textContent !== txt) el.textContent = txt;
  }catch(_){}
}
//<<< FIM DO TRECHO ORIGINAL 12
//>>> TRECHO ORIGINAL 13
function _gctChip(id, texto, bottom, aoClicar, rotulo){
  const b = document.createElement('button'); b.id = id; b.type = 'button'; b.textContent = texto; b.setAttribute('aria-label', rotulo || texto);
  b.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(' + bottom + 'px + env(safe-area-inset-bottom,0px));z-index:35;padding:9px 16px;border-radius:999px;border:1px solid rgba(255,255,255,.45);background:rgba(20,24,48,.82);color:#fff;font:700 14px system-ui,sans-serif;box-shadow:0 5px 18px rgba(0,0,0,.3);cursor:pointer;touch-action:manipulation';
  const parar = function(e){ e.stopPropagation(); };
  b.addEventListener('pointerdown', parar); b.addEventListener('touchstart', parar, { passive:true });
  b.addEventListener('click', function(e){ e.stopPropagation(); try{ aoClicar(); }catch(x){} });
  document.body.appendChild(b); return b;
}
//<<< FIM DO TRECHO ORIGINAL 13

export { _santDecorPrngV375, _santDecorDistForaV375, _scVirar, _scIr, _scPrender, _scGirar, _scEstado, _scRnd, santuarioSocoDicaV375, santuarioM7bTerrenoV375, SANTUARIO_EMBLEMAS_V375, SANTUARIO_CONQUISTAS_IDS_V375, santuarioM8bEstadoInicialV375, _SM7, refugioGuardiaoProximoV375, refugioFalaV375, _REF_CARTAO, REFUGIO_HABILIDADES_V375, REFUGIO_HAB_EXTRAS_MAX_V375, _REF_SABAO_V375, _REF_SABAO_C_V375, _REF_SABAO_TMP_V375, REFUGIO_PERSONALIDADES_V375, refugioReacaoPoseV375, _refugioDesTexto, GUARDIOES_CFG_V375, GUARDIOES_HAB_REAIS_V375, _GUARD_V375, _gcHud, _gctChip };
concluir('lote-folha-15', __t0);
