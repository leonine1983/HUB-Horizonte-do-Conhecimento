// [M5 Etapa 6] Lote de funções/constantes folha (fechadas: só usam o próprio lote, THREE e globais do navegador), movidas na Etapa 6. Os trechos entre os marcadores são ORIGINAIS de modulo-principal.js,
// movidos sem alterar a lógica (sha256 no manifesto).
import { marcar, concluir } from '../nucleo/registro-modulos.js';
const __t0 = marcar('lote-folha-09');
//>>> TRECHO ORIGINAL 1
function _refugioChip(id, texto, fn){
  const b = document.createElement('button'); b.id = id; b.type = 'button'; b.textContent = texto; b.setAttribute('aria-label', texto);
  b.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(184px + env(safe-area-inset-bottom,0px));z-index:35;min-height:44px;padding:9px 16px;border-radius:999px;border:1px solid rgba(255,255,255,.45);background:rgba(20,36,52,.88);color:#fff;font:700 14px system-ui,sans-serif;box-shadow:0 5px 18px rgba(0,0,0,.3);cursor:pointer;touch-action:manipulation';
  const parar = function(e){ e.stopPropagation(); }; b.addEventListener('pointerdown', parar); b.addEventListener('touchstart', parar, { passive:true });
  b.addEventListener('click', function(e){ e.stopPropagation(); try{ fn(); }catch(x){} });
  document.body.appendChild(b); return b;
}
/* ===== ETAPA 6/10: arena de treino. Alvos + Desafio A (Sustos nos alvos, com o Susto Fantasma do Nimbo como ataque de TESTE) + Desafio B (Corrida dos alvos) + medalhas. Tudo provisório ("recurso de teste"): alvos criados ao começar e descartados ao terminar/sair; placar e medalhas só em REFUGIO.resultados.desafios (memória); nada vai para a campanha. ===== */
const REFUGIO_DESAFIOS_V375 = Object.freeze({
  A:Object.freeze({ id:'A', nome:'Sustos nos alvos', alvos:6, maxUsos:12, alcance:6, meioAngulo:Math.PI * 40 / 180, raioAlvo:0.55, anel:4.5, desvio:0.3, recargaSusto:0.4, susto:true, medalhas:Object.freeze({ ouro:6, prata:8, bronze:12 }) }),
  B:Object.freeze({ id:'B', nome:'Corrida dos alvos', alvos:8, tempoMax:50, raioColeta:0.9, raioAlvo:0.5, anel:5, desvio:0.2, ordem:Object.freeze([0, 3, 6, 1, 4, 7, 2, 5]), medalhas:Object.freeze({ ouro:24, prata:36, bronze:50 }) }),
  C:Object.freeze({ id:'C', nome:'Alvos relâmpago', alvos:8, duracao:3.5, intervalo:0.7, inicio:0.8, anel:5, desvio:0.1, ordem:Object.freeze([0, 5, 2, 7, 4, 1, 6, 3]), alcance:6, meioAngulo:Math.PI * 40 / 180, raioAlvo:0.55, recargaSusto:0.4, susto:true, medalhas:Object.freeze({ ouro:1, prata:3, bronze:5 }) }),
  D:Object.freeze({ id:'D', nome:'Combo Guardião', passos:6, tempoMax:60, raioColeta:0.9, raioAlvo:0.5, anel:4.8, desvio:0.2, ordem:Object.freeze([0, 3, 1, 4, 2, 5]), alcance:6, meioAngulo:Math.PI * 40 / 180, recargaSusto:0.4, susto:true, medalhas:Object.freeze({ ouro:30, prata:45, bronze:60 }) })
});
const REFUGIO_MEDALHAS_V375 = Object.freeze({ ouro:'🥇 Ouro', prata:'🥈 Prata', bronze:'🥉 Bronze' });
function _refugioDesTem(id){ return typeof id === 'string' && Object.prototype.hasOwnProperty.call(REFUGIO_DESAFIOS_V375, id); }
/* PURA → n pontos em círculo em volta de (cx,cz). */
function refugioAlvosLayoutV375(n, cx, cz, raio, desvio){
  const out = []; if(!(n > 0)) return out;
  for(let i = 0; i < n; i++){ const a = (desvio || 0) + i * 2 * Math.PI / n; out.push({ x:cx + Math.cos(a) * raio, z:cz + Math.sin(a) * raio }); }
  return out;
}
/* PURA → 'ouro' | 'prata' | 'bronze' | null. Nos dois desafios, valor MENOR é melhor (A: sustos usados; B: segundos). */
function refugioMedalhaV375(id, valor){
  if(!_refugioDesTem(id) || !Number.isFinite(valor) || valor < 0) return null;
  const m = REFUGIO_DESAFIOS_V375[id].medalhas;
  if(valor <= m.ouro) return 'ouro'; if(valor <= m.prata) return 'prata'; if(valor <= m.bronze) return 'bronze'; return null;
}
/* PURA → o susto (cone à frente da origem) acerta o alvo? origem {x,z}; ang = direção do avatar (frente = (sen, cos)); alvo {x,z,r}. */
function refugioSustoAcertaV375(o, ang, a, alcance, meio){
  if(!o || !a || !Number.isFinite(ang)) return false;
  const dx = a.x - o.x, dz = a.z - o.z, d = Math.hypot(dx, dz), r = a.r || 0;
  if(!Number.isFinite(d)) return false; if(d <= r) return true; if(d - r > alcance) return false;
  let df = Math.atan2(dx, dz) - ang; df = Math.atan2(Math.sin(df), Math.cos(df));
  return Math.abs(df) <= meio + Math.asin(Math.min(1, r / d));
}
/* PURA → { ok, motivo }. c = { dentro, id, ativo, naArena } */
function refugioDesafioPodeIniciarV375(c){
  c = c || {};
  if(!c.dentro) return { ok:false, motivo:'fora_do_refugio' };
  if(!_refugioDesTem(c.id)) return { ok:false, motivo:'desafio_invalido' };
  if(c.ativo) return { ok:false, motivo:'em_andamento' };
  if(!c.naArena) return { ok:false, motivo:'fora_da_arena' };
  return { ok:true, motivo:'ok' };
}
const _REF_DES = { ativo:null, painel:false, el:null, chipArena:null, chipSusto:null, ultimo:null, iniciados:0 };
function _refugioDesLiberar(raiz){ try{ raiz.traverse(function(o){ if(o.geometry) o.geometry.dispose(); if(o.material){ if(o.material.map) o.material.map.dispose(); o.material.dispose(); } }); if(raiz.parent) raiz.parent.remove(raiz); }catch(e){} }
//<<< FIM DO TRECHO ORIGINAL 1

export { _refugioChip, REFUGIO_DESAFIOS_V375, REFUGIO_MEDALHAS_V375, _refugioDesTem, refugioAlvosLayoutV375, refugioMedalhaV375, refugioSustoAcertaV375, refugioDesafioPodeIniciarV375, _REF_DES, _refugioDesLiberar };
concluir('lote-folha-09', __t0);
