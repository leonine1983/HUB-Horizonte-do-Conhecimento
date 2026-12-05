// [M5 Etapa 6] Lote de funções/constantes folha (fechadas: só usam o próprio lote, THREE e globais do navegador), movidas na Etapa 6. Os trechos entre os marcadores são ORIGINAIS de modulo-principal.js,
// movidos sem alterar a lógica (sha256 no manifesto).
import { marcar, concluir } from '../nucleo/registro-modulos.js';
import { THREE } from '../nucleo/carregador-three.js';
import { registroAudioSeres, resolverCaminhoAudio, NPCS } from './lote-folha-07.js';
import { matOlhoObscuron, matOrbCajadoObscuron, matMantoObscuron } from './lote-folha-12.js';
import { COR_OLHO_OBSCURON_NORMAL, INTENSIDADE_OLHO_OBSCURON_NORMAL, COR_ORBE_OBSCURON_NORMAL, INTENSIDADE_ORBE_OBSCURON_NORMAL, COR_MANTO_OBSCURON_NORMAL, FATOR_ESCALA_FURIA_OBSCURON, _albumVecTmp, IDADE_IDOSO_SEGUNDOS, IDADE_ADULTO_SEGUNDOS, IDADE_ADOLESCENTE_SEGUNDOS, FLOR_SOMBRIA, _csE4NovaFila, ARENA_C_CFG, ARENA_C, _arenaDragaoCurar, _arenaDragaoMover, _arenaDragaoAcerta, _arenaObscuronCurar, _arenaObscuronMover, _arenaObscuronAcerta, _arenaObscuronPrender, ARCO_EN_CFG, _M2_ESQUEMA, MOV_CFG_V375, _ECOS_MOD, ECOS_MODELOS_CFG_V375, _ecosOlhos, _ecosBochecha, _ecosBoca, ECOS_FALAS_V375, _ECOS_CONV, ECOS_NIMBO_CFG_V375, _ECOS_NIM, _ecosAlbMemo, ECOS_ALBUM_CFG_V375, _ECOS_ALB, santuarioQuedaAvancarV375, SANTUARIO_QUEDA_V375, santuarioRecuperarV375 } from './lote-folha-14.js';
import { gruposAldeiasAborigenes, _csArred } from './lote-folha-10.js';
import { OC_MB_CFG, criarMinibossOC } from './lote-folha-11.js';
import { CATALOGO_GALERIA } from './lote-folha-06.js';
import { hubChefePRNG } from './lote-folha-04.js';
import { COMBATE_V375, ecosAtivoV375, ecosNivelV375, ecosSanearV375, ECOS_REGISTRO_V375, ECOS_LIBERTADOS_V375, santuarioAlturaEmV375, santuarioTerrenoCriarV375, _SC_PARTES, SANTUARIO_ESPECIES_V375, SANTUARIO_MISSOES_V375, santuarioMissoesSanearV375, santuarioCoopReduzirV375, santuarioCoopEstadoInicialV375, santuarioCoopAplicarEstadoV375, santuarioCoopEstadoValidarV375, ECOS_CFG_V375 } from './lote-folha-08.js';
import { _scEstado, _scRnd, _scIr, _scVirar, _scPrender, _scGirar, SANTUARIO_EMBLEMAS_V375, SANTUARIO_CONQUISTAS_IDS_V375, REFUGIO_HABILIDADES_V375, GUARDIOES_CFG_V375 } from './lote-folha-15.js';
import { refugioSustoAcertaV375, _REF_DES, REFUGIO_MEDALHAS_V375 } from './lote-folha-09.js';
const __t0 = marcar('lote-folha-19');
//>>> TRECHO ORIGINAL 1
function listarAudiosPendentes(){
  const porSer = new Map();
  for(const entrada of registroAudioSeres.values()){
    if(entrada.status !== 'pending') continue;
    if(!porSer.has(entrada.ser)) porSer.set(entrada.ser, []);
    porSer.get(entrada.ser).push({ comportamento: entrada.comportamento, id: entrada.id });
  }
  return Array.from(porSer.entries()).map(([ser, pendentes]) => ({ ser, pendentes }));
}
// Formata o resultado de listarAudiosPendentes() como texto de uma
// linha por ser, no estilo dos demais comandos de console do jogo
// (ex.: "pulo status"). Usada só pelo comando "audios pendentes"
// abaixo — listarAudiosPendentes() em si devolve dados estruturados,
// não texto, pra poder ser reaproveitada em outro lugar (ex. UI) sem
// precisar re-parsear string.
function formatarRelatorioAudiosPendentes(){
  const relatorio = listarAudiosPendentes();
  if(relatorio.length === 0) return '✔ nenhum áudio pendente';
  return relatorio
    .map(({ser, pendentes}) => `${ser}: ${pendentes.map(p=>p.comportamento).join(', ')} (${pendentes.length})`)
    .join(' · ');
}
// [NOVO — Etapa 12.7, Regra #27] Carregamento real de áudio de ser via
// arquivo (`./audio/<id>.mp3`) — REAPROVEITA o mesmo padrão já usado em
// tocarSomRosnadoLobo/tocarSomUivoLobo (`new Audio(url)` + `.play()`
// dentro de try/catch, falha de autoplay silenciosa via `.catch(()=>{})`),
// só trocando a fonte fixa (data URL) por um caminho de arquivo variável
// (`entrada.caminhoLocal`). Não existe hoje nenhum "carregador de som"
// baseado em fetch/arquivo externo no hub pra reaproveitar de verdade —
// TODO som existente é procedural (osciladores) ou Data URL embutida
// (rosnado/uivo de lobo, música de abertura, Fairytail Quest); esta é a
// primeira vez que o jogo carrega um arquivo de áudio externo de
// verdade. Decisão: usar `new Audio(caminhoLocal)` (não
// fetch+decodeAudioData) porque é estritamente mais simples pro caso de
// uso (tocar 1x, sem precisar de AudioContext/buffer manual) e porque o
// evento nativo 'error' do elemento <audio> já entrega o fallback
// silencioso pedido, de graça.
//
// Marca status='ready' em registroAudioSeres SÓ quando o navegador
// confirma que o arquivo carregou de verdade (evento 'canplaythrough');
// se o arquivo não existir ou falhar ao decodificar (evento 'error'), a
// entrada continua 'pending' — sem console.error, sem quebrar o jogo
// (mesmo espírito defensivo já usado noutros lugares do projeto, ex.
// saves antigos sem campo novo). Função idempotente: chamar de novo
// pra um id já 'ready' não recarrega nada.
//
// [ALTERADO — Etapa A1] Antes usava sempre entrada.caminhoLocal, direto,
// mesmo que o hub estivesse rodando como template Django (o áudio nunca
// seria encontrado nesse caso). Agora passa pelos dois caminhos
// guardados pela função resolverCaminhoAudio() (ver comentário dela
// acima), que decide sozinha qual usar conforme o ambiente.
function carregarAudioSerReal(id){
  const entrada = registroAudioSeres.get(id);
  if(!entrada) return; // id desconhecido — nada a fazer
  if(entrada.status === 'ready' && entrada._elementoAudio) return; // já carregado, idempotente
  try{
    const audio = new Audio(resolverCaminhoAudio(entrada.caminhoLocal, entrada.caminhoDjango));
    audio.addEventListener('canplaythrough', () => {
      entrada.status = 'ready';
      entrada._elementoAudio = audio;
    }, { once: true });
    audio.addEventListener('error', () => {
      // Arquivo ainda não existe (ou não decodifica) — falha silenciosa
      // por design: a Regra 27 existe pra registrar isso como pendência
      // real (visível via "audios pendentes"), não pra gerar erro de
      // console alarmante por um .mp3 que sabidamente ainda não chegou.
    }, { once: true });
    audio.load();
  }catch(e){}
}
// Tenta carregar de uma vez TODOS os áudios ainda 'pending' do registro
// — "dispare e esqueça"; útil pra rodar depois de adicionar um lote de
// arquivos .mp3 reais na pasta ./audio/. Não devolve nada síncrono (o
// carregamento é assíncrono por natureza); o resultado real aparece
// depois consultando "audios pendentes" de novo.
function tentarCarregarTodosAudiosPendentes(){
  for(const entrada of registroAudioSeres.values()){
    if(entrada.status === 'pending') carregarAudioSerReal(entrada.id);
  }
}
// Toca o áudio real de um id já carregado (status 'ready'). Devolve
// true se disparou a reprodução, false se o id não está pronto ainda
// (quem chamar decide o que fazer nesse caso — ex. cair pro som
// procedural existente enquanto o .mp3 real não chega, sem travar
// nada). Clona o elemento (cloneNode) a cada chamada pra permitir
// sobreposição de disparos rápidos do mesmo som, mesmo problema que
// `new Audio()` avulso (padrão do rosnado/uivo de lobo) já resolve
// criando um elemento novo por vez — aqui só reaproveitando o elemento
// JÁ CARREGADO em vez de recarregar o arquivo do zero a cada disparo.
function tocarAudioSerReal(id){
  const entrada = registroAudioSeres.get(id);
  if(!entrada || entrada.status !== 'ready' || !entrada._elementoAudio) return false;
  try{
    const copia = entrada._elementoAudio.cloneNode();
    copia.volume = entrada._elementoAudio.volume;
    copia.play().catch(()=>{}); // autoplay bloqueado — mesma falha silenciosa de sempre
    return true;
  }catch(e){ return false; }
}
// =====================================================================
// =====================================================================
// =====================================================================
// Som de mordida do lobo, DIFERENTE do rosnado (que já existe desde
// antes — `tocarSomRosnadoLobo`, Data URL, toca ao entrar em investida).
// A mordida em si (o impacto real, quando o dano é de fato aplicado)
// nunca teve som próprio — só ficava em silêncio entre um rosnado e o
// próximo, já que `TEMPO_COOLDOWN_ROSNADO_LOBO`=6s é bem mais longo que
// `TEMPO_ATAQUE_LOBO`=0.35s (várias mordidas acontecem por rosnado).
//
// Segue o padrão NOVO de áudio (Etapa A1) — arquivo real
// (`assets/audio/lobo_mordida.mp3` local / `media/hub/audio/lobo_mordida.mp3`
// Django, resolvidos por `resolverCaminhoAudio()`) — não Data URL
// sintetizada como rosnado/uivo, por já não fazer parte do levantamento
// retroativo dos 22 sons antigos (ver comentário da Etapa A1).
//
// SEM cooldown próprio: a cadência já é inteiramente controlada por
// quem chama (`lobo.cooldownAtaque`/`TEMPO_ATAQUE_LOBO`, no case
// 'atacar') — adicionar um segundo cooldown aqui só duplicaria controle
// que já existe, sem necessidade.
//
// Carregamento continua MANUAL via comando de console "audios carregar"
// — mesmo padrão já usado pelos outros sons de ser já registrados
// (Lobo/rosnado+uivo, Verme, Dragão, Obscuron); só pulo/água (Etapa A2)
// ganharam carregamento automático, por serem mecânicas de uso
// constante. `tocarAudioSerReal` já devolve `false` silenciosamente se
// o .mp3 ainda não foi carregado/não existe — nenhum tratamento extra
// necessário aqui.
function tocarSomMordidaLobo(){
  tocarAudioSerReal('lobo_mordida');
}
// `node --check` OK. Diff 100% aditivo. Ver
// CHECKPOINT-v373_426-etapa7_4-som-mordida-lobo.md.
// =====================================================================
// --- NOVO (pedido do usuario): som de APROXIMACAO do dragao --- efeito
// sonoro externo (arquivo enviado pelo usuario: 837799__bikkit99__sea-
// creature-roar), embutido como Data URL base64 (nunca <audio src>,
// seguindo a mesma regra do resto do audio do jogo). Diferente dos sons
// 100% procedurais acima, este e decodificado UMA VEZ no carregamento
// (fetch da propria Data URL + decodeAudioData) para um AudioBuffer, e
// tocado depois via Web Audio API normal (createBufferSource), passando
// pelo mesmo masterGainAudio que controla o volume geral do jogo -- assim
// ele respeita mute/volume global igual a qualquer outro som procedural.
const SOM_APROXIMACAO_DRAGAO_DATAURL = "/static/jogo/audio/som-aproximacao-dragao.wav";
//<<< FIM DO TRECHO ORIGINAL 1
//>>> TRECHO ORIGINAL 2
function reverterRupturaVeuObscuron(chefe){
  if(!chefe.ia._rupturaAtiva) return;
  chefe.ia._rupturaAtiva = false;
  matOlhoObscuron.color.setHex(COR_OLHO_OBSCURON_NORMAL);
  matOlhoObscuron.emissive.setHex(COR_OLHO_OBSCURON_NORMAL);
  matOlhoObscuron.emissiveIntensity = INTENSIDADE_OLHO_OBSCURON_NORMAL;
  matOrbCajadoObscuron.color.setHex(COR_ORBE_OBSCURON_NORMAL);
  matOrbCajadoObscuron.emissive.setHex(COR_ORBE_OBSCURON_NORMAL);
  matOrbCajadoObscuron.emissiveIntensity = INTENSIDADE_ORBE_OBSCURON_NORMAL;
  matMantoObscuron.color.setHex(COR_MANTO_OBSCURON_NORMAL);
  chefe.obj.scale.multiplyScalar(1 / FATOR_ESCALA_FURIA_OBSCURON);
}
//<<< FIM DO TRECHO ORIGINAL 2
//>>> TRECHO ORIGINAL 3
function _albumFontePerto(f, ax, ay, az){
  const lista = f.itens();
  if(!lista || !lista.length) return false;
  const r2 = f.raio * f.raio;
  for(let i = 0; i < lista.length; i++){
    const it = lista[i];
    if(!it || (f.aceita && !f.aceita(it))) continue;
    let px, py, pz;
    if(f.pos){
      const wp = f.pos(it); if(!wp) continue;
      px = wp.x; py = wp.y; pz = wp.z;
    } else {
      const o = f.obj ? f.obj(it) : it.obj;
      if(!o || !o.parent || o.visible === false) continue; // removido da cena ou escondido (ex.: verme enterrado)
      o.getWorldPosition(_albumVecTmp);
      px = _albumVecTmp.x; py = _albumVecTmp.y; pz = _albumVecTmp.z;
    }
    if(f.tolY !== undefined && Math.abs(ay - py) > f.tolY) continue;
    const dx = px - ax, dz = pz - az;
    if(dx*dx + dz*dz <= r2) return true;
  }
  return false;
}
//<<< FIM DO TRECHO ORIGINAL 3
//>>> TRECHO ORIGINAL 4
function obterNpcExpostoMaisProximoMaligno(pos, raioMax){
  let melhor=null, menor=raioMax;
  for(const grupo of gruposAldeiasAborigenes){
    if(!grupo?.npcs?.length) continue;
    const dx=pos.x-grupo.centro.x, dz=pos.z-grupo.centro.z;
    const limite=(grupo.raio||8)+raioMax;
    if(dx*dx+dz*dz > limite*limite) continue;
    for(const npcEnt of grupo.npcs){
      const ia=npcEnt?.ia, obj=npcEnt?.obj;
      if(!ia || !obj || !obj.parent || obj.visible===false || ia.escondido || ia.hp===undefined || ia.hp<=0) continue;
      const d=Math.hypot(pos.x-obj.position.x,pos.z-obj.position.z);
      if(d<menor){ menor=d; melhor=npcEnt; }
    }
  }
  return melhor;
}
//<<< FIM DO TRECHO ORIGINAL 4
//>>> TRECHO ORIGINAL 5
function idadeInicialNpcNomeado(profissao, id) {
  if (profissao === 'crianca') return 0;
  if (profissao === 'idoso') return IDADE_IDOSO_SEGUNDOS;
  // [CV2b.3] adultos ESCALONADOS (determinístico por id) dentro da fase adulta, pra não envelhecerem/morrerem
  // todos juntos e esvaziarem a vila de uma vez: 600s..~2299s.
  let h = 0;
  for (let i = 0; i < (id || '').length; i++) h = (h * 31 + id.charCodeAt(i)) % 100003;
  return IDADE_ADULTO_SEGUNDOS + (h % (IDADE_IDOSO_SEGUNDOS - IDADE_ADULTO_SEGUNDOS - 100));
}
//<<< FIM DO TRECHO ORIGINAL 5
//>>> TRECHO ORIGINAL 6
function faseVidaNpcNomeado(ent, tempoAtual) {
  const ia = ent && ent.ia;
  if (!ia || !ia.ehNomeadoCicloVida || ia.nascimentoTempoNomeado === undefined) return null;
  const idade = tempoAtual - ia.nascimentoTempoNomeado;
  if (idade >= IDADE_IDOSO_SEGUNDOS) return 'idoso';
  if (idade >= IDADE_ADULTO_SEGUNDOS) return 'adulto';
  if (idade >= IDADE_ADOLESCENTE_SEGUNDOS) return 'teen';
  return 'crianca';
}
// Decisão do Rogério: nomeado casa com GENÉRICO ADULTO. Assumido: só nomeados em fase 'adulto' e sem profissão
// 'crianca' (Pedrinho/Aninha/Lucas/Sofia) casam; idosos (Rufino, Vovó Clara) e crianças ficam de fora.
function nomeadoElegivelParaCasamento(ent, tempoAtual) {
  if (!ent || !ent.ia || !ent.ia.ehNomeadoCicloVida || ent.ia.conjuge) return false;
  const info = NPCS.find(n => n.id === ent.item.id);
  if (!info || info.profissao === 'crianca') return false;
  return faseVidaNpcNomeado(ent, tempoAtual) === 'adulto';
}
//<<< FIM DO TRECHO ORIGINAL 6
//>>> TRECHO ORIGINAL 7
function florSombriaAlvo(x, z){   // PURA → 0..1: 0 fora (raio×1.05), 1 no miolo (raio×0.55), curva suave
  const F = FLOR_SOMBRIA, d = Math.hypot(x - F.centro[0], z - F.centro[1]) / F.raio, a = 1.05, b = 0.55;
  const t = Math.max(0, Math.min(1, (a - d) / (a - b))); return t * t * (3 - 2 * t);
}
function florSombriaVinheta(s){
  const F = FLOR_SOMBRIA;
  if(!F.vinheta){
    if(!(s > 0.01)) return;
    const el = document.createElement('div'); el.id = 'floresta-sombria-vinheta';
    el.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:4;opacity:0;transition:none;background:radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 38%, rgba(2,6,4,0.55) 72%, rgba(0,0,0,0.88) 100%)';
    document.body.appendChild(el); F.vinheta = el;
  }
  F.vinheta.style.opacity = (Math.min(1, s * F.K)).toFixed(3);
}
//<<< FIM DO TRECHO ORIGINAL 7
//>>> TRECHO ORIGINAL 8
function _csE3Tunel(d, A, B, aresta, meia){   // mesma geometria de túnel do gerador (faces das câmaras; seção quadrada)
  const eixo = aresta.eixo, mo = (o) => ({ x: o.hw, y: o.hh, z: o.hl })[eixo];
  const sinal = Math.sign(B['c' + eixo] - A['c' + eixo]);
  const ini = A['c' + eixo] + sinal * mo(A), fim = B['c' + eixo] - sinal * mo(B), centro = (ini + fim) / 2, meiaLong = Math.abs(fim - ini) / 2;
  const t = { id: 'T' + aresta.a.slice(1) + '_' + aresta.b.slice(1), tipo: 'tunel', aresta: aresta.a + '>' + aresta.b, cx: A.cx, cy: A.cy, cz: A.cz, hw: meia, hh: meia, hl: meia };
  t['c' + eixo] = centro; t[{ x: 'hw', y: 'hh', z: 'hl' }[eixo]] = meiaLong;
  aresta.tunelId = t.id; aresta.comprimento = _csArred(meiaLong * 2, 2); aresta.meiaSecao = _csArred(meia, 2);
  d.trechos.push(t);
}
//<<< FIM DO TRECHO ORIGINAL 8
//>>> TRECHO ORIGINAL 9
function _csE4Fontes(M, b){   // mesma regra (com tolerância de meio voxel) do campo original
  const g = M.grade, h = g.h, r = [];
  for(let i = 0; i < g.n; i++){ const x = g.X[i] * h, y = g.Y[i] * h, z = g.Z[i] * h;
    if(y >= b.ySuperficie - h / 2 && y <= b.cy + b.hh + h / 2 && Math.abs(x - b.cx) <= b.hw + h / 2 && Math.abs(z - b.cz) <= b.hl + h / 2) r.push(i); }
  return r;
}
function _csE4Dist(M, fontes){
  const n = M.grade.n, dist = new Float64Array(n).fill(Infinity), f = _csE4NovaFila(), viz = M.viz, W = M.pesos;
  for(let k = 0; k < fontes.length; k++){ dist[fontes[k]] = 0; f.push(0, fontes[k], 0); }
  while(f.tam()){ f.pop(); const d = f.d, i = f.v; if(d > dist[i]) continue; const base = i * 26;
    for(let q = 0; q < 26; q++){ const j = viz[base + q]; if(j < 0) continue; const nd = d + W[q]; if(nd < dist[j]){ dist[j] = nd; f.push(nd, j, 0); } } }
  return dist;
}
// Melhor e segunda melhor distância ao ar vindas de bolsões DIFERENTES (rótulo = índice da lista).
function _csE4Top2(M, fontesPorRotulo){
  const n = M.grade.n, d1 = new Float64Array(n).fill(Infinity), d2 = new Float64Array(n).fill(Infinity), l1 = new Int16Array(n).fill(-1), l2 = new Int16Array(n).fill(-1), f = _csE4NovaFila(), viz = M.viz, W = M.pesos;
  const relax = function(j, nd, lab){
    if(lab === l1[j]){ if(nd < d1[j]){ d1[j] = nd; f.push(nd, j, lab); } return; }
    if(nd < d1[j]){ d2[j] = d1[j]; l2[j] = l1[j]; d1[j] = nd; l1[j] = lab; f.push(nd, j, lab); return; }
    if(lab === l2[j]){ if(nd < d2[j]){ d2[j] = nd; f.push(nd, j, lab); } return; }
    if(nd < d2[j]){ d2[j] = nd; l2[j] = lab; f.push(nd, j, lab); }
  };
  fontesPorRotulo.forEach(function(fs, k){ for(let a = 0; a < fs.length; a++) relax(fs[a], 0, k); });
  while(f.tam()){ f.pop(); const d = f.d, i = f.v, lab = f.l;
    if(!((lab === l1[i] && d === d1[i]) || (lab === l2[i] && d === d2[i]))) continue;
    const base = i * 26; for(let q = 0; q < 26; q++){ const j = viz[base + q]; if(j >= 0) relax(j, d + W[q], lab); } }
  return { d1: d1, d2: d2, l1: l1, l2: l2 };
}
function _csE4Conta(arr, lim){ let c = 0; for(let i = 0; i < arr.length; i++) if(!(arr[i] <= lim)) c++; return c; }
//<<< FIM DO TRECHO ORIGINAL 9
//>>> TRECHO ORIGINAL 10
function arenaChefesDanoArma(base, danoArma, hpMax){   // PURA → inteiro ≥ base (0/NaN da arma = só o golpe base); teto = ceil(hpMax/4)
  const b = Math.max(1, Math.floor(+base || 1)), w = Math.floor(+danoArma || 0), teto = Math.max(b, Math.ceil((+hpMax || 4) / 4));
  return Math.min(teto, Math.max(b, w));
}
const ARENA_OCEANO_CFG = Object.freeze({ fundo: 30, yJogador: -22, spawn: Object.freeze({ x: 0, z: 17 }), arPorPonto: 0.12, invul: 1.2, golpe: 1, golpePesado: 2 });
function arenaOceanoNovaLuta(id, seed){   // PURA → luta | null. Usa o núcleo real do oceano (OC_MB_CFG) numa arena própria; não toca sessão/oxigênio/save do oceano.
  const cfg = (typeof OC_MB_CFG !== 'undefined') ? OC_MB_CFG[id] : null; if(!cfg || typeof criarMinibossOC !== 'function') return null;
  const K = ARENA_OCEANO_CFG, A = { x: 0, y: K.yJogador, z: 0, raio: cfg.raio, fundo: K.fundo };
  const m = criarMinibossOC({ id: id, seed: (seed >>> 0) || 1, visita: 3, cfg: cfg, arena: A }); if(!m) return null;
  return { id: id, m: m, ar: 1, invul: 0, estado: 'lutando', st: { golpes: 0, foraDaJanela: 0, danoRecebido: 0, acertosNoJogador: 0 }, jogador: { x: K.spawn.x, y: K.yJogador, z: K.spawn.z } };
}
function arenaOceanoDano(s, pontos){   // PURA → true se aplicou. Ar = vida (0..1).
  if(!s || s.estado !== 'lutando' || s.invul > 0 || !(pontos > 0)) return false;
  const K = ARENA_OCEANO_CFG; s.ar = Math.max(0, s.ar - Math.max(1, pontos) * K.arPorPonto); s.invul = K.invul; s.st.danoRecebido += pontos; s.st.acertosNoJogador++;
  if(s.ar <= 0) s.estado = 'derrota'; return true;
}
//<<< FIM DO TRECHO ORIGINAL 10
//>>> TRECHO ORIGINAL 11
function arenaCMedirCorpo(s){   // → { raio, altura } medidos nos vértices da malha visível (pose atual); recua para valores seguros se falhar
  const K = ARENA_C_CFG, seguro = { raio: 1.8, altura: 3.0, medido: false };
  try{
    const G = s && s.G; if(!G || !G.grupo) return seguro; const mesh = G.malhas && (G.malhas[G.pose] || G.malhas.dormindo); if(!mesh || !mesh.geometry || !mesh.geometry.attributes.position) return seguro;
    const rot = G.grupo.rotation.y; G.grupo.rotation.y = 0; G.grupo.updateMatrixWorld(true);
    const a = mesh.geometry.attributes.position, v = new THREE.Vector3(), gp = G.grupo.position, ds = []; let topo = 0;
    for(let i = 0; i < a.count; i++){ v.fromBufferAttribute(a, i).applyMatrix4(mesh.matrixWorld); const h = v.y - gp.y; if(h > topo) topo = h; if(h >= 0.3 && h <= 2.5) ds.push(Math.hypot(v.x - gp.x, v.z - gp.z)); }
    G.grupo.rotation.y = rot; G.grupo.updateMatrixWorld(true);
    if(!ds.length) return { raio: seguro.raio, altura: topo > 0.5 ? topo : seguro.altura, medido: false };
    ds.sort(function(x, y){ return x - y; }); const r = ds[Math.floor(ds.length * 0.7)];
    return { raio: Math.min(K.raioMax, Math.max(K.raioMin, r)), altura: topo > 0.5 ? topo : seguro.altura, medido: true };
  }catch(e){ ARENA_C.erro = 'medir:' + String(e && e.message || e); return seguro; }
}
function arenaCCorpo(s){ if(!s) return null; if(!s.corpo) s.corpo = arenaCMedirCorpo(s); return s.corpo; }
//<<< FIM DO TRECHO ORIGINAL 11
//>>> TRECHO ORIGINAL 12
function arenaCArmasLista(){   // todas as armas reais do catálogo (tipo 'arma'); calculada na hora para incluir as registradas depois
  const r = []; try{ CATALOGO_GALERIA.forEach(function(i){ if(i && i.tipo === 'arma' && i.id) r.push({ id: i.id, nome: i.nome, icone: i.icone }); }); }catch(_){}
  return r;
}
function arenaCAjustarModelo(item, g){   // lâmina para a frente e maior (só na arena)
  const L = ARENA_C_CFG.laminas[item && item.subtipo]; if(!L) return;
  g.scale.setScalar(L.esc); g.rotation.x = L.rotX; g.position.set(0.02, -0.40, 0.04);
}
//<<< FIM DO TRECHO ORIGINAL 12
//>>> TRECHO ORIGINAL 13
function _arenaDragaoEscolher(m){ const lista = m.cfg.lista[m.fase - 1], r = hubChefePRNG((m.seed + m.ciclo * 104729 + m.fase * 7919) >>> 0); return lista[Math.floor(r() * lista.length) % lista.length]; }
/* Passo. ctx = { jogador:{x,y,z,vivo} }. → eventos [{tipo:'acordou'|'desistiu'|'ataque', ataque, acertou, dano, raio}] (fase e derrota saem em arenaDragaoGolpear) */
function arenaDragaoAtualizar(m, dt, ctx){
  const ev = []; if(!m || m.estado === 'derrotado') return ev;
  dt = Math.max(0, Math.min(0.1, +dt || 0)); if(!(dt > 0)) return ev;
  const J = ctx && ctx.jogador ? ctx.jogador : null, vivo = !!(J && J.vivo !== false && isFinite(J.x) && isFinite(J.z)), cfg = m.cfg, A = m.arena, F = m.fase - 1;
  m.t += dt; if(m.invul > 0) m.invul = Math.max(0, m.invul - dt);
  const dHJ = vivo ? Math.hypot(J.x - A.x, J.z - A.z) : 1e9, longe = !vivo || dHJ > A.raio * 2.0, vel = (m.fase === 3 ? cfg.velFuria : cfg.vel) * dt;
  const olhar = function(){ if(vivo){ const dx = J.x - m.x, dz = J.z - m.z; if(dx * dx + dz * dz > 1e-6) m.yaw = Math.atan2(dx, dz); } };
  const entrar = function(est, dur){ m.estado = est; m.restante = dur; };
  const iniciarCiclo = function(){ m.ataque = _arenaDragaoEscolher(m); m.espera = 0; entrar('perseguindo', cfg.pausa[F]); };
  if(m.estado !== 'dormindo' && m.estado !== 'recuando' && longe){ m.stats.desistiu++; m.ataque = null; ev.push({ tipo: 'desistiu' }); entrar('recuando', 0); }
  switch(m.estado){
    case 'dormindo': _arenaDragaoCurar(m, dt); if(vivo && dHJ <= A.raio * cfg.acorda){ m.stats.acordou++; ev.push({ tipo: 'acordou' }); entrar('alerta', cfg.alerta); } break;
    case 'alerta': olhar(); m.restante -= dt; if(m.restante <= 0) iniciarCiclo(); break;
    case 'perseguindo': {
      olhar(); m.restante -= dt; m.espera += dt;
      const sp = cfg.ataques[m.ataque], d = vivo ? Math.hypot(J.x - m.x, J.z - m.z) : 0;
      if(vivo){ if(d > sp.dist + 1) _arenaDragaoMover(m, J.x - m.x, J.z - m.z, vel, A.raio * 1.25); else if(m.ataque === 'fogo' && d < sp.dist - 4) _arenaDragaoMover(m, m.x - J.x, m.z - J.z, vel * 0.7, A.raio * 1.25); }
      if(m.restante <= 0 && (d <= sp.dist + 2 || m.espera > cfg.pausa[F] + 3.5)){
        const dx = vivo ? J.x - m.x : 0, dz = vivo ? J.z - m.z : 1, n = Math.hypot(dx, dz) || 1; m.dirX = dx / n; m.dirZ = dz / n;
        entrar('telegrafando', sp.tel[F]);
      }
      break; }
    case 'telegrafando':
      if(m.ataque !== 'fogo') olhar(); m.restante -= dt;
      if(m.restante <= 0){
        const sp = cfg.ataques[m.ataque], hit = vivo && _arenaDragaoAcerta(m, J);
        m.stats.ataques++; m.stats[m.ataque]++; m.ciclo++; if(hit) m.stats.acertos++;
        ev.push({ tipo: 'ataque', ataque: m.ataque, acertou: hit, dano: hit ? sp.dano : 0, raio: sp.alc });
        m.exaustoDur = sp.exausto * cfg.exaustoFase[F]; entrar('atacando', 0.4);
      }
      break;
    case 'atacando': m.restante -= dt; if(m.restante <= 0) entrar('exausto', m.exaustoDur); break;
    case 'exausto': m.restante -= dt; if(m.restante <= 0) iniciarCiclo(); break;
    case 'recuando': {
      const hx = A.x - m.x, hz = A.z - m.z, h = Math.hypot(hx, hz);
      if(h > 0.8){ _arenaDragaoMover(m, hx, hz, vel * 1.2, A.raio * 1.5); m.yaw = Math.atan2(hx, hz); } else { m.x = A.x; m.z = A.z; m.estado = 'dormindo'; }
      _arenaDragaoCurar(m, dt); break; }
  }
  let yAlvo = 0;
  if(m.estado === 'alerta' || m.estado === 'recuando') yAlvo = cfg.alturaVoo;
  else if(m.estado === 'perseguindo' || m.estado === 'telegrafando' || m.estado === 'atacando') yAlvo = (m.ataque && cfg.ataques[m.ataque].alto) ? cfg.alturaVoo : cfg.alturaBaixa;
  const dy = yAlvo - m.y, py = cfg.subida * dt; m.y = Math.abs(dy) <= py ? yAlvo : m.y + Math.sign(dy) * py;
  return ev;
}
//<<< FIM DO TRECHO ORIGINAL 13
//>>> TRECHO ORIGINAL 14
function _arenaObscuronEscolher(m){ const lista = m.cfg.lista[m.fase - 1], r = hubChefePRNG((m.seed + m.ciclo * 104729 + m.fase * 7919) >>> 0); return lista[Math.floor(r() * lista.length) % lista.length]; }
/* Passo. ctx = { jogador:{x,y,z,vivo} } → eventos [{tipo:'acordou'|'desistiu'|'ataque'|'teleporte'|'invocou', ataque, acertou, dano, raio}] */
function arenaObscuronAtualizar(m, dt, ctx){
  const ev = []; if(!m || m.estado === 'derrotado') return ev;
  dt = Math.max(0, Math.min(0.1, +dt || 0)); if(!(dt > 0)) return ev;
  const J = ctx && ctx.jogador ? ctx.jogador : null, vivo = !!(J && J.vivo !== false && isFinite(J.x) && isFinite(J.z)), cfg = m.cfg, A = m.arena, F = m.fase - 1;
  m.t += dt; if(m.invul > 0) m.invul = Math.max(0, m.invul - dt);
  const dHJ = vivo ? Math.hypot(J.x - A.x, J.z - A.z) : 1e9, longe = !vivo || dHJ > A.raio * 2.0, vel = (m.fase === 3 ? cfg.velFuria : cfg.vel) * dt;
  const olhar = function(){ if(vivo){ const dx = J.x - m.x, dz = J.z - m.z; if(dx * dx + dz * dz > 1e-6) m.yaw = Math.atan2(dx, dz); } };
  const entrar = function(est, dur){ m.estado = est; m.restante = dur; };
  const iniciarCiclo = function(){ m.ataque = _arenaObscuronEscolher(m); m.espera = 0; entrar('perseguindo', cfg.pausa[F]); };
  if(m.estado !== 'dormindo' && m.estado !== 'recuando' && longe){ m.stats.desistiu++; m.ataque = null; m.pulsos = 0; m.lacaios.length = 0; ev.push({ tipo: 'desistiu' }); entrar('recuando', 0); }
  switch(m.estado){
    case 'dormindo': _arenaObscuronCurar(m, dt); if(vivo && dHJ <= A.raio * cfg.acorda){ m.stats.acordou++; ev.push({ tipo: 'acordou' }); entrar('alerta', cfg.alerta); } break;
    case 'alerta': olhar(); m.restante -= dt; if(m.restante <= 0) iniciarCiclo(); break;
    case 'perseguindo': {
      olhar(); m.restante -= dt; m.espera += dt;
      const sp = cfg.ataques[m.ataque], d = vivo ? Math.hypot(J.x - m.x, J.z - m.z) : 0;
      if(vivo){ if(d > sp.dist + 1) _arenaObscuronMover(m, J.x - m.x, J.z - m.z, vel, A.raio * 0.9); else if(sp.dist >= 12 && d < sp.dist - 4) _arenaObscuronMover(m, m.x - J.x, m.z - J.z, vel * 0.7, A.raio * 0.9); }
      if(m.restante <= 0 && (d <= sp.dist + 2 || m.espera > cfg.pausa[F] + 3.5)){
        const dx = vivo ? J.x - m.x : 0, dz = vivo ? J.z - m.z : 1, n = Math.hypot(dx, dz) || 1; m.dirX = dx / n; m.dirZ = dz / n;
        m.cx = vivo ? J.x : m.x; m.cz = vivo ? J.z : m.z;
        entrar('telegrafando', sp.tel[F]);
      }
      break; }
    case 'telegrafando':
      if(m.ataque !== 'investida') olhar(); m.restante -= dt;
      if(m.restante <= 0){
        const sp = cfg.ataques[m.ataque], k = m.ataque; m.stats.ataques++; m.stats[k]++; m.ciclo++;
        if(k === 'investida' || k === 'area'){
          const hit = vivo && _arenaObscuronAcerta(m, J); if(hit) m.stats.acertos++;
          ev.push({ tipo: 'ataque', ataque: k, acertou: hit, dano: hit ? sp.dano : 0, raio: sp.alc });
          if(k === 'investida'){ const fim = Math.min(sp.alc, 12); m.x += m.dirX * fim; m.z += m.dirZ * fim; _arenaObscuronPrender(m, A.raio * 0.9); }
          m.exaustoDur = sp.exausto * cfg.exaustoFase[F]; entrar('atacando', 0.4);
        } else if(k === 'rajada'){ m.pulsos = cfg.pulsos; m.pulsoT = 0; m.exaustoDur = sp.exausto * cfg.exaustoFase[F]; entrar('atacando', cfg.intervaloPulso * cfg.pulsos + 0.2);
        } else if(k === 'teleporte'){
          const r = hubChefePRNG((m.seed + m.ciclo * 7717) >>> 0), ang = r() * Math.PI * 2, bx = vivo ? J.x : A.x, bz = vivo ? J.z : A.z;
          m.x = bx + Math.cos(ang) * 7; m.z = bz + Math.sin(ang) * 7; _arenaObscuronPrender(m, A.raio * 0.85); olhar();
          ev.push({ tipo: 'teleporte', ataque: k, acertou: false, dano: 0, raio: 0 }); entrar('atacando', 0.3); m.exaustoDur = 0;
        } else {
          let n = 0; while(m.lacaios.length < cfg.maxLacaios){ const a = (n + m.ciclo) * 2.1 + 0.7; m.lacaios.push({ x: m.x + Math.cos(a) * 2.5, z: m.z + Math.sin(a) * 2.5, hp: cfg.hpLacaio, cd: 1.0 }); n++; }
          ev.push({ tipo: 'invocou', ataque: k, n: n, dano: 0 }); entrar('atacando', 0.3); m.exaustoDur = 0;
        }
      }
      break;
    case 'atacando':
      if(m.ataque === 'rajada' && m.pulsos > 0){
        m.pulsoT -= dt;
        if(m.pulsoT <= 0){ m.pulsoT = cfg.intervaloPulso; m.pulsos--; const sp = cfg.ataques.rajada, hit = vivo && _arenaObscuronAcerta(m, J); if(hit) m.stats.acertos++; ev.push({ tipo: 'ataque', ataque: 'rajada', acertou: hit, dano: hit ? sp.dano : 0, raio: sp.alc }); }
      }
      m.restante -= dt; if(m.restante <= 0){ if(m.exaustoDur > 0) entrar('exausto', m.exaustoDur); else iniciarCiclo(); }
      break;
    case 'exausto': m.restante -= dt; if(m.restante <= 0) iniciarCiclo(); break;
    case 'recuando': {
      const hx = A.x - m.x, hz = A.z - m.z, h = Math.hypot(hx, hz);
      if(h > 0.8){ _arenaObscuronMover(m, hx, hz, vel * 1.2, A.raio * 1.5); m.yaw = Math.atan2(hx, hz); } else { m.x = A.x; m.z = A.z; m.estado = 'dormindo'; }
      _arenaObscuronCurar(m, dt); break; }
  }
  if(m.estado !== 'dormindo' && m.estado !== 'recuando'){
    for(let i = 0; i < m.lacaios.length; i++){
      const L = m.lacaios[i]; L.cd -= dt; if(!vivo) continue;
      const dx = J.x - L.x, dz = J.z - L.z, d = Math.hypot(dx, dz);
      if(d > 1.2){ const k = Math.min(cfg.velLacaio * dt, d) / d; L.x += dx * k; L.z += dz * k; }
      else if(L.cd <= 0){ L.cd = cfg.cdLacaio; m.stats.danoLacaio += cfg.danoLacaio; ev.push({ tipo: 'ataque', ataque: 'lacaio', acertou: true, dano: cfg.danoLacaio, raio: 1.2 }); }
    }
  }
  return ev;
}
//<<< FIM DO TRECHO ORIGINAL 14
//>>> TRECHO ORIGINAL 15
function _cv375AbrirJanela(g){
  g.janelaAberta = true; g.janelaJaAbriu = true;
  if(typeof g.cfg.aoAbrirJanela === 'function'){ try{ g.cfg.aoAbrirJanela(g); }catch(e){ console.warn('COMBATE_V375 aoAbrirJanela:', e); } }
}
/* Registro de acertos: devolve true SÓ se a janela está aberta, o golpe é o atual, o alvo ainda não foi atingido por ESTE golpe e há vaga (maxAlvos). */
function registrarAcertoV375(golpeId, alvo){
  const C = COMBATE_V375, g = C.golpe;
  if(!g || g.id !== golpeId || !alvo) return false;
  if(!g.janelaAberta){ C.acertosForaDaJanela++; return false; }
  if(g.atingidos.has(alvo)){ C.acertosDuplicadosBloqueados++; return false; }
  if(g.nAcertos >= g.cfg.maxAlvos) return false;
  g.atingidos.add(alvo); g.nAcertos++; C.acertosRegistrados++;
  return true;
}
function _cv375EncerrarGolpe(g, interrompido){
  const C = COMBATE_V375;
  g.fim = true; g.interrompido = !!interrompido; g.janelaAberta = false;
  if(typeof g.cfg.aoFechar === 'function'){ try{ g.cfg.aoFechar(g); }catch(e){ console.warn('COMBATE_V375 aoFechar:', e); } }
  g.atingidos.clear();
  C.golpe = null;
  C.tCooldown = interrompido ? 0 : Math.max(0, g.cfg.cooldown - (g.cfg.janelaFim + g.cfg.recuperacao));
}
//<<< FIM DO TRECHO ORIGINAL 15
//>>> TRECHO ORIGINAL 16
function _arVivo(ref){
  try{
    if(!ref) return false;
    const o = ref.obj || ref.malha || ref.mesh;
    if(o && o.visible === false) return false;
    if(ref.ia && Number.isFinite(ref.ia.hp) && ref.ia.hp <= 0) return false;
    return true;
  }catch(e){ return false; }
}
function criarPoolArcoE5(cfg){
  const c = Object.assign({}, ARCO_EN_CFG, cfg || {}), itens = [];
  for(let i = 0; i < c.poolMax; i++) itens.push({ id: i, ativa: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, vida: 0, mult: 1, atravessa: 1, carregado: false, solo: false, alvoRef: null, alvoPos: null, alvoMiraY: 0.8, atingidos: [], percorrida: 0 });
  return { cfg: c, itens: itens, t: 0, ativas: 0, disparos: 0, recusadosCheio: 0, acertos: 0, estouros: 0, assistidos: 0, eventos: [] };
}
//<<< FIM DO TRECHO ORIGINAL 16
//>>> TRECHO ORIGINAL 17
function ajustarMovimentoV375(nome, chave, valor){
  const e = _M2_ESQUEMA[nome] && _M2_ESQUEMA[nome][chave];
  if(!e || chave === 'ligado') return { ok:false, motivo:'parâmetro desconhecido' };
  if(typeof valor !== 'number' || !isFinite(valor)) return { ok:false, motivo:'valor inválido' };
  MOV_CFG_V375[nome][chave] = Math.min(e.max, Math.max(e.min, valor)); return { ok:true, valor:MOV_CFG_V375[nome][chave], limitado: MOV_CFG_V375[nome][chave] !== valor };
}
function restaurarMovimentoPadraoV375(){ Object.keys(_M2_ESQUEMA).forEach(function(n){ Object.keys(_M2_ESQUEMA[n]).forEach(function(k){ MOV_CFG_V375[n][k] = (k === 'ligado') ? false : _M2_ESQUEMA[n][k].v; }); }); return { ok:true }; }
function movimentoV375Config(){ return JSON.parse(JSON.stringify(MOV_CFG_V375)); }
//<<< FIM DO TRECHO ORIGINAL 17
//>>> TRECHO ORIGINAL 18
function _ecosGeo(t, tipo){
  const k = t + ':' + tipo; let g = _ECOS_MOD.geo.get(k); if(g) return g;
  const C = ECOS_MODELOS_CFG_V375.tiers[t];
  switch(tipo){
    case 'esf': g = new THREE.SphereGeometry(1, C.esf[0], C.esf[1]); break;
    case 'esfm': g = new THREE.SphereGeometry(1, C.esfm[0], C.esfm[1]); break;
    case 'cil': g = new THREE.CylinderGeometry(1, 1, 1, C.cil, 1); break;
    case 'cone': g = new THREE.ConeGeometry(1, 1, C.cone, 1); break;
    case 'tronco': g = new THREE.CylinderGeometry(0.62, 1, 1, C.cil, 1); break;
    case 'caixa': g = new THREE.BoxGeometry(1, 1, 1); break;
    case 'toro': g = new THREE.TorusGeometry(1, 0.16, C.toro[0], C.toro[1]); break;
    case 'arco': g = new THREE.TorusGeometry(1, 0.13, C.arco[0], C.arco[1], Math.PI); break;
    default: return null;
  }
  g.userData.ecosCompartilhado = true; _ECOS_MOD.geo.set(k, g); return g;
}
function _ecosMat(t, hex, o){
  o = o || {};
  const rug = o.rug === undefined ? 0.5 : o.rug, op = o.op === undefined ? 1 : o.op;
  const k = [t, String(hex).toLowerCase(), rug, o.em || '', o.emI || 0, op, o.basico ? 1 : 0, o.met || 0].join('|');
  let m = _ECOS_MOD.mat.get(k); if(m) return m;
  const base = { color:new THREE.Color(hex) };
  if(op < 1){ base.transparent = true; base.opacity = op; base.depthWrite = false; }
  if(o.basico) m = new THREE.MeshBasicMaterial(base);
  else if(t === 's'){ if(o.em){ base.emissive = new THREE.Color(o.em); } m = new THREE.MeshLambertMaterial(base); }
  else { base.roughness = rug; base.metalness = o.met || 0; if(o.em){ base.emissive = new THREE.Color(o.em); base.emissiveIntensity = o.emI || 0.6; } m = new THREE.MeshStandardMaterial(base); }
  m.userData.ecosCompartilhado = true; _ECOS_MOD.mat.set(k, m); return m;
}
function _ecosTom(hex, f){ const k = new THREE.Color(hex); k.lerp(new THREE.Color(f > 0 ? '#ffffff' : '#000000'), Math.abs(f)); return '#' + k.getHexString(); }
/* z da superfície frontal de um elipsoide (cx,cy,cz,rx,ry,rz) em (x,y) — para encostar olhos/boca na cabeça sem tentativa e erro */
function _ecosSup(cx, cy, cz, rx, ry, rz, x, y){ const a = (x - cx) / rx, b = (y - cy) / ry; return cz + rz * Math.sqrt(Math.max(0, 1 - a * a - b * b)); }
function _ecosCtx(t, id){
  const raiz = new THREE.Group(); raiz.name = 'ecos_' + id;
  const corpo = new THREE.Group(); corpo.name = 'corpo'; raiz.add(corpo);
  const c = { t:t, id:id, raiz:raiz, corpo:corpo, pai:corpo, olhos:[], boca:false, acess:0, principal:null, flut:0 };
  c.mat = function(hex, o){ return _ecosMat(t, hex, o); };
  c.p = function(tp, mat, pos, esc, rot, nome){
    const m = new THREE.Mesh(_ecosGeo(t, tp), mat); if(nome) m.name = nome;
    if(pos) m.position.set(pos[0], pos[1], pos[2]);
    if(typeof esc === 'number') m.scale.set(esc, esc, esc); else if(esc) m.scale.set(esc[0], esc[1], esc[2]);
    if(rot) m.rotation.set(rot[0], rot[1], rot[2]);
    c.pai.add(m); return m;
  };
  c.g = function(nome, pos, rot, esc){
    const g = new THREE.Group(); g.name = nome;
    if(pos) g.position.set(pos[0], pos[1], pos[2]);
    if(rot) g.rotation.set(rot[0], rot[1], rot[2]);
    if(typeof esc === 'number') g.scale.set(esc, esc, esc);
    c.pai.add(g); return g;
  };
  c.em = function(g, fn){ const a = c.pai; c.pai = g; try{ fn(g); }finally{ c.pai = a; } };
  return c;
}
/* Olhos grandes e brilhantes: esclera + íris + pupila + brilho (completo: 5 malhas por olho; simples: 3). Voltados para +Z, com leve giro para fora. */
/* ---- 1. NIMBO — o fantasminha medroso que vai na frente (v375_104, redesenho F4 aprovado na prévia): cabeça-lençol redonda de barra ondulada, olhos ENORMES com brilho, sobrancelhas, bochechas, chama-topete azul, cachecol ciano com ponta e lanterninha acesa. Expressão no jogo = alegre (bracinhos erguidos, lanterna erguida). ---- */
function _ecosNimbo(c){
  const B = '#f4f6ff', A = '#27c4f4'; c.principal = B; c.flut = 0.12;
  const mB = c.mat(B, { rug:0.35, op:0.96, em:'#aab8ee', emI:0.4 }), mA = c.mat(A, { rug:0.3, em:'#1aa5e0', emI:0.7 }), mA2 = c.mat('#0f8fc4', { rug:0.4 }), mF = c.mat('#7fe3ff', { rug:0.3, em:'#3cc6ff', emI:0.9 });
  const mL = c.mat('#ffd76a', { rug:0.3, em:'#ffb300', emI:1.1 }), mLv = c.mat('#fff2a8', { op:0.28, basico:true }), mD = c.mat('#3a4570', { rug:0.5 }), mM = c.mat('#2a1430', { rug:0.4 });
  const BY = 0.72, RX = 0.56, RY = 0.6, RZ = 0.5;
  c.p('esf', mB, [0, BY, 0], [RX, RY, RZ], null, 'lencol');
  for(let k = 0; k < 8; k++){ const a = k * Math.PI / 4 + 0.2; c.p('esf', mB, [Math.cos(a) * 0.38, 0.2, Math.sin(a) * 0.34], [0.2, 0.25, 0.2], null, 'barra'); }
  c.p('esf', mB, [0, 0.2, 0], [0.38, 0.22, 0.34], null, 'barra_centro');
  const ex = 0.2, ey = 0.82, er = 0.215;
  _ecosOlhos(c, ex, ey, _ecosSup(0, BY, 0, RX, RY, RZ, ex, ey) - 0.3 * er, er, '#3a7bd5', 0.16);
  [-1, 1].forEach(function(l){
    const by = ey + er * 1.35;
    c.p('caixa', mD, [ex * l, by, _ecosSup(0, BY, 0, RX, RY, RZ, ex, by) + 0.01], [0.16, 0.035, 0.03], [0, l * 0.2, l * -0.12], 'sobrancelha');
    _ecosBochecha(c, '#ffb3c8', 0.32 * l, 0.62, _ecosSup(0, BY, 0, RX, RY, RZ, 0.32 * l, 0.62) - 0.02, 0.085, 0.7 * l);
    c.p('esfm', mB, [0.56 * l, 0.5, 0.08], [0.12, 0.2, 0.12], [0, 0, l * -0.05 - l * 0.4], 'braco');
  });
  _ecosBoca(c, 'aberta', 0, 0.62, _ecosSup(0, BY, 0, RX, RY, RZ, 0, 0.62) - 0.02, 0.1);
  /* chama-topete (alegre: 3 línguas) */
  c.p('cone', mF, [0, BY + RY + 0.19, 0], [0.11, 0.42, 0.11], null, 'chama');
  c.p('cone', mF, [0.1, BY + RY + 0.1, 0], [0.07, 0.27, 0.07], [0, 0, -0.5], 'chama2');
  c.p('cone', mF, [-0.1, BY + RY + 0.09, 0], [0.065, 0.23, 0.065], [0, 0, 0.5], 'chama3');
  /* cachecol */
  c.p('toro', mA, [0, 0.4, 0], [0.5, 0.5, 0.55], [Math.PI / 2, 0, 0], 'cachecol');
  c.p('caixa', mA, [0.3, 0.2, 0.36], [0.12, 0.32, 0.045], [0, 0, -0.25], 'ponta_cachecol'); c.p('caixa', mA2, [0.33, 0.04, 0.36], [0.12, 0.05, 0.047], [0, 0, -0.25], 'ponta_cachecol2');
  /* lanterninha erguida */
  const lg = c.g('lanterna', [0.72, 0.5, 0.14]);
  c.em(lg, function(){ c.p('esfm', mL, [0, 0, 0], [0.1, 0.12, 0.1], null, 'lanterna_luz'); c.p('esfm', mLv, [0, 0, 0], 0.2, null, 'lanterna_halo'); c.p('cone', mD, [0, 0.13, 0], [0.09, 0.07, 0.09], null, 'lanterna_topo'); c.p('caixa', mD, [0, -0.13, 0], [0.1, 0.03, 0.1], null, 'lanterna_base'); });
  c.acess = 3;
}
//<<< FIM DO TRECHO ORIGINAL 18
//>>> TRECHO ORIGINAL 19
function _ecosTrovao(c){
  const B = '#c8742c', S = c.t === 's'; c.principal = B;
  const mB = c.mat(B, { rug:0.65 }), mD = c.mat('#8a4f1f', { rug:0.7 }), mV = c.mat('#ecc08a', { rug:0.6 }), mA = c.mat('#8e97a8', { rug:0.35, met:0.5 }), mM = c.mat('#5aa84a', { rug:0.75 }), mO = c.mat('#161616', { rug:0.15, met:0.3 }), mR = c.mat('#ffb347', { rug:0.4, em:'#ff8a00', emI:0.8 });
  const mGo = c.mat('#e0a030', { rug:0.4, met:0.3 }), mWd = c.mat('#a8743c', { rug:0.8 }), mIn = c.mat('#e39a68', { rug:0.6 }), mNo = c.mat('#d9853f', { rug:0.5 }), mCr = c.mat('#fff4e0', { rug:0.4 }), mW = c.mat('#ffffff', { basico:true });
  /* pernas e pés */
  [-1, 1].forEach(function(l){
    c.p('cil', mD, [0.32 * l, 0.28, 0], [0.23, 0.52, 0.23], null, 'perna');
    c.p('esfm', mD, [0.32 * l, 0.1, 0.12], [0.32, 0.14, 0.4], null, 'pe');
    if(!S) [-0.12, 0, 0.12].forEach(function(tx){ c.p('esfm', mB, [0.32 * l + tx, 0.1, 0.47], [0.09, 0.07, 0.08], null, 'dedo'); });
  });
  /* tronco, barriga, rachaduras, armadura */
  c.p('esf', mB, [0, 1.0, 0], [0.7, 0.6, 0.56], null, 'torso');
  c.p('esf', mV, [0, 0.88, 0.24], [0.44, 0.38, 0.36], null, 'barriga');
  c.p('esfm', mA, [-0.74, 1.5, 0], [0.3, 0.17, 0.3], [0, 0, 0.4], 'ombreira');
  if(!S){
    c.p('caixa', mR, [0.42, 1.18, 0.42], [0.035, 0.24, 0.03], [0, 0.3, 0.5], 'rachadura'); c.p('caixa', mR, [-0.4, 1.02, 0.47], [0.035, 0.18, 0.03], [0, -0.3, -0.45], 'rachadura');
    c.p('esfm', mGo, [-0.8, 1.62, 0.14], 0.05, null, 'rebite'); c.p('esfm', mGo, [-0.66, 1.6, 0.16], 0.05, null, 'rebite');
    c.p('esfm', mM, [-0.84, 1.62, -0.08], 0.1, null, 'musgo'); c.p('esfm', mM, [-0.74, 1.66, -0.1], 0.07, null, 'musgo');
    c.p('caixa', mA, [-0.28, 1.2, 0.5], [0.28, 0.16, 0.06], [0, 0.1, 0.3], 'peca_armadura');
    c.p('esfm', mGo, [-0.38, 1.17, 0.54], 0.035, null, 'rebite'); c.p('esfm', mGo, [-0.18, 1.24, 0.54], 0.035, null, 'rebite');
  }
  /* bumbum: duas bandas redondas atrás */
  [-1, 1].forEach(function(l){ c.p('esfm', mB, [0.17 * l, 0.7, -0.45], [0.26, 0.25, 0.26], null, 'bumbum'); });
  if(!S){ c.p('caixa', mD, [0, 0.7, -0.67], [0.025, 0.34, 0.025], null, 'bumbum_divisoria'); c.p('caixa', mR, [0.2, 0.8, -0.68], [0.025, 0.11, 0.025], [0, 0, 0.5], 'rachadura'); }
  /* cabeça, orelhas grandes, musgo, nariz grande */
  c.p('esf', mB, [0, 1.9, 0.02], [0.74, 0.57, 0.57], null, 'cabeca');
  [-1, 1].forEach(function(l){
    c.p('esfm', mB, [0.8 * l, 2.0, -0.02], [0.2, 0.3, 0.11], [0, 0, -l * 0.2], 'orelha');
    if(!S){ c.p('esfm', mIn, [0.82 * l, 1.99, 0.06], [0.11, 0.2, 0.06], [0, 0, -l * 0.2], 'orelha_interna'); c.p('esfm', mD, [0.4 * l, 2.42, -0.05], [0.13, 0.1, 0.13], null, 'pedrinha'); }
  });
  c.p('esfm', mM, [0, 2.48, -0.12], 0.13, null, 'musgo');
  if(!S){ c.p('esfm', mM, [0.14, 2.44, -0.15], 0.1, null, 'musgo'); c.p('esfm', mM, [-0.13, 2.45, -0.14], 0.1, null, 'musgo'); c.p('cone', mM, [0.02, 2.68, -0.12], [0.04, 0.16, 0.04], null, 'broto'); }
  c.p('esfm', mNo, [0, 1.77, 0.6], [0.16, 0.13, 0.14], null, 'nariz');
  if(!S){ c.p('esfm', mW, [0.05, 1.82, 0.72], [0.04, 0.03, 0.02], null, 'brilho_nariz'); c.p('esfm', mD, [0.06, 1.7, 0.71], [0.03, 0.025, 0.02], null, 'narina'); c.p('esfm', mD, [-0.06, 1.7, 0.71], [0.03, 0.025, 0.02], null, 'narina'); }
  /* rosto */
  _ecosOlhos(c, 0.27, 1.95, 0.49, 0.2, '#6b3d12', 0.1);
  [-1, 1].forEach(function(l){
    if(!S) c.p('caixa', mD, [0.27 * l, 2.28, 0.44], [0.2, 0.045, 0.05], null, 'sobrancelha');
    if(!S) _ecosBochecha(c, '#ff9e7a', 0.52 * l, 1.58, 0.31, 0.12, 0.8 * l);
  });
  _ecosBoca(c, 'aberta', 0, 1.49, 0.41, 0.27);
  if(!S) [-1, 1].forEach(function(l){ c.p('caixa', mCr, [0.1 * l, 1.585, 0.505], [0.07, 0.05, 0.02], null, 'dente'); });
  /* óculos escuros erguidos na testa */
  const og = c.g('oculos', [0, 2.28, 0.45], [-0.55, 0, 0]);
  c.em(og, function(){
    c.p('caixa', mGo, [0, 0, 0], [0.12, 0.03, 0.03], null, 'ponte_oculos');
    [-1, 1].forEach(function(l){
      if(!S) c.p('esfm', mGo, [0.24 * l, 0, -0.01], [0.25, 0.17, 0.04], null, 'aro_oculos');
      c.p('esfm', mO, [0.24 * l, 0, 0.02], [0.22, 0.14, 0.04], null, 'lente');
      if(!S) c.p('esfm', mW, [0.24 * l + 0.07, 0.05, 0.055], [0.05, 0.03, 0.01], null, 'brilho_lente');
    });
  });
  /* braços: direito ergue uma tábua da ponte, esquerdo aberto */
  function braco(l, th, nome){
    const g = c.g(nome, [0.74 * l, 1.28, 0], [0, 0, l * th]);
    c.em(g, function(){
      c.p('cil', mB, [0, -0.3, 0], [0.2, 0.56, 0.2], null, 'braco');
      c.p('esfm', mD, [0, -0.66, 0], 0.27, null, 'punho');
      if(!S) [-0.1, 0, 0.1].forEach(function(kx){ c.p('esfm', mB, [kx, -0.8, 0.12], 0.07, null, 'no_dedo'); });
    });
    return g;
  }
  const bd = braco(1, 2.5, 'braco_direito');
  const tb = c.g('tabua_grupo', [0, -0.8, 0], [0, 0, -2.5 + 0.25]); bd.add(tb);
  c.em(tb, function(){
    c.p('caixa', mWd, [0, 0, 0], [0.85, 0.17, 0.2], null, 'tabua');
    if(!S){ c.p('esfm', mO, [0.32, 0, 0.105], 0.035, null, 'prego'); c.p('esfm', mO, [-0.32, 0, 0.105], 0.035, null, 'prego'); }
  });
  braco(-1, 0.55, 'braco_esquerdo');
  c.acess = S ? 4 : 5;
}
//<<< FIM DO TRECHO ORIGINAL 19
//>>> TRECHO ORIGINAL 20
function _ecosFinalizar(c){
  const r = c.raiz; r.updateMatrixWorld(true);
  let box = new THREE.Box3().setFromObject(r); c.corpo.position.y -= box.min.y; r.updateMatrixWorld(true);
  box = new THREE.Box3().setFromObject(r);
  const h = box.max.y - box.min.y, alvo = ECOS_MODELOS_CFG_V375.alturas[c.id], s = alvo / h; r.scale.setScalar(s);
  let tri = 0, mal = 0; r.traverse(function(o){ if(o.isMesh){ mal++; const g = o.geometry; tri += (g.index ? g.index.count : g.attributes.position.count) / 3; } });
  r.userData.ecos = { id:c.id, tier:c.t, alturaAlvo:alvo, alturaBruta:h, escala:s, corPrincipal:c.principal, flutuacao:c.flut, olhos:c.olhos, boca:c.boca, acessorios:c.acess, malhas:mal, triangulos:Math.round(tri), baseY:c.corpo.position.y, descartado:false };
  return r;
}
function _ecosLiberarCache(){
  ['f', 's'].forEach(function(t){
    let vivo = false; _ECOS_MOD.inst.forEach(function(g){ if(g.userData.ecos && g.userData.ecos.tier === t) vivo = true; });
    if(vivo) return;
    Array.from(_ECOS_MOD.geo.keys()).forEach(function(k){ if(k.indexOf(t + ':') === 0){ _ECOS_MOD.geo.get(k).dispose(); _ECOS_MOD.geo.delete(k); _ECOS_MOD.descartados.geo++; } });
    Array.from(_ECOS_MOD.mat.keys()).forEach(function(k){ if(k.indexOf(t + '|') === 0){ _ECOS_MOD.mat.get(k).dispose(); _ECOS_MOD.mat.delete(k); _ECOS_MOD.descartados.mat++; } });
  });
}
//<<< FIM DO TRECHO ORIGINAL 20
//>>> TRECHO ORIGINAL 21
const ECOS_SEGUIR_CFG_V375 = Object.freeze({ raioParar:1.7, raioAlvo:1.4, velMax:7.5, velMin:1.2, ganhoVel:3, tauVel:0.28, tauGiro:0.12, tauAltura:0.08, distTeleporte:16, distNascer:1.9, dtMax:0.1, intervaloChecagem:0.5, falhasMax:5, balancoAndar:0.06, inclinacao:0.05 });
const _ECOS_SEG = { id:null, forcado:null, grupo:null, c:null, t:0, prox:0, falhas:0, desligado:false, nascimentos:0, descartes:0, teleportes:0, quadros:0, us:0, ultimoMotivo:'' };
const _ecosSegMemo = { b:null, v:true };
function ecosSeguirAtivoV375(busca){
  if(busca === undefined){ let l = ''; try{ l = location.search; }catch(e){} if(_ecosSegMemo.b === l) return _ecosSegMemo.v; const v = ecosSeguirAtivoV375(l); _ecosSegMemo.b = l; _ecosSegMemo.v = v; return v; }
  if(!ecosAtivoV375(busca)) return false;
  try{ const v = (new URLSearchParams(busca).get('ecosSeguir') || '').toLowerCase(); return !(v === 'off' || v === '0' || v === 'false'); }catch(e){ return true; }
}
function _ecosAngDif(a, b){ let d = (a - b) % (Math.PI * 2); if(d > Math.PI) d -= Math.PI * 2; if(d < -Math.PI) d += Math.PI * 2; return d; }
/* PURO: um passo do seguimento. c = {x,z,yaw,vel}; av = {x,z}. Muda c no lugar e devolve {dist,andando,teleportou}. Entradas não finitas = sem efeito. */
function ecosSeguirPassoV375(c, av, dt, cfg){
  cfg = cfg || ECOS_SEGUIR_CFG_V375;
  if(!c || !av || !Number.isFinite(c.x) || !Number.isFinite(c.z) || !Number.isFinite(av.x) || !Number.isFinite(av.z) || !Number.isFinite(dt) || dt < 0) return { dist:NaN, andando:false, teleportou:false, invalido:true };
  dt = Math.min(dt, cfg.dtMax); if(!Number.isFinite(c.vel)) c.vel = 0; if(!Number.isFinite(c.yaw)) c.yaw = 0;
  let dx = av.x - c.x, dz = av.z - c.z, d = Math.hypot(dx, dz), teleportou = false;
  if(d > cfg.distTeleporte){
    const a = Number.isFinite(av.yaw) ? av.yaw : 0; c.x = av.x - Math.sin(a) * cfg.distNascer; c.z = av.z - Math.cos(a) * cfg.distNascer; c.vel = 0; teleportou = true;
    dx = av.x - c.x; dz = av.z - c.z; d = Math.hypot(dx, dz);
  }
  let alvoVel = 0;
  if(d > cfg.raioParar) alvoVel = Math.min(cfg.velMax, cfg.velMin + (d - cfg.raioParar) * cfg.ganhoVel);
  c.vel += (alvoVel - c.vel) * (1 - Math.exp(-dt / cfg.tauVel)); if(c.vel < 0.02 && alvoVel === 0) c.vel = 0;
  let andando = false;
  if(c.vel > 0 && d > cfg.raioAlvo){ const passo = Math.min(c.vel * dt, d - cfg.raioAlvo); c.x += dx / d * passo; c.z += dz / d * passo; andando = passo > 1e-4; }
  const alvoYaw = d > 1e-4 ? Math.atan2(dx, dz) : c.yaw;
  c.yaw += _ecosAngDif(alvoYaw, c.yaw) * (1 - Math.exp(-dt / cfg.tauGiro));
  return { dist:Math.hypot(av.x - c.x, av.z - c.z), andando:andando, teleportou:teleportou };
}
/* PURO: seleção válida só para companheiro libertado em 'unlocked' (ou null para limpar). */
function ecosSelecionarPuroV375(s, id){
  if(id === null){ if(s) s.selecionado = null; return { ok:true, selecionado:null }; }
  const c = typeof id === 'string' && s && s.companheiros && Object.prototype.hasOwnProperty.call(s.companheiros, id) ? s.companheiros[id] : null;
  if(!c) return { ok:false, motivo:'id-invalido' };
  if(c.estado !== 'unlocked') return { ok:false, motivo:'nao-disponivel', estado:c.estado };
  s.selecionado = id; return { ok:true, selecionado:id };
}
//<<< FIM DO TRECHO ORIGINAL 21
//>>> TRECHO ORIGINAL 22
function ecosFalaV375(id, vinculo){
  if(typeof id !== 'string' || !Object.prototype.hasOwnProperty.call(ECOS_FALAS_V375, id)) return null;
  return ECOS_FALAS_V375[id][ecosNivelV375(vinculo).nivel - 1];
}
function _ecosRefDia(d){ d = d || new Date(); const p = function(n){ return (n < 10 ? '0' : '') + n; }; return 'd' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()); }
function _ecosChipRemover(){ const c = _ECOS_CONV.chip; _ECOS_CONV.chip = null; try{ if(c && c.parentNode) c.parentNode.removeChild(c); }catch(e){} }
//<<< FIM DO TRECHO ORIGINAL 22
//>>> TRECHO ORIGINAL 23
function ecosNimboFragPosV375(i){ const C = ECOS_NIMBO_CFG_V375; if(!(i >= 0 && i < 3) || i !== Math.floor(i)) return null; return [C.lanterna[0] + Math.cos(C.fragAngulos[i]) * C.fragRaio, C.lanterna[1] + Math.sin(C.fragAngulos[i]) * C.fragRaio]; }
/* PURA: qualquer entrada → { f:[índices únicos 0..2 ordenados] } */
function ecosNimboSanearV375(raw){
  const out = { f:[] }; const a = raw && typeof raw === 'object' && !Array.isArray(raw) && Array.isArray(raw.f) ? raw.f : [];
  a.forEach(function(v){ if(typeof v === 'number' && v >= 0 && v <= 2 && v === Math.floor(v) && out.f.indexOf(v) < 0) out.f.push(v); }); out.f.sort(); return out;
}
/* PURA: o que fazer dado estado do Nimbo, fragmentos já coletados e posição do avatar. */
function ecosNimboDecidirV375(estado, coletados, ax, az){
  const C = ECOS_NIMBO_CFG_V375, r = { perto:false, descobrir:false, examinar:false, coletar:[], liberar:false, distLanterna:Math.hypot(ax - C.lanterna[0], az - C.lanterna[1]) };
  if(!Number.isFinite(r.distLanterna)) return r;
  r.perto = r.distLanterna <= C.streaming;
  if(estado === 'hidden' && r.distLanterna <= C.raioDescobrir) r.descobrir = true;
  if((estado === 'hidden' || estado === 'discovered') && r.distLanterna <= C.raioExaminar) r.examinar = true;
  if(estado === 'rescuing'){ for(let i = 0; i < 3; i++){ if(coletados.indexOf(i) >= 0) continue; const p = ecosNimboFragPosV375(i); if(Math.hypot(ax - p[0], az - p[1]) <= C.raioFragmento) r.coletar.push(i); } if(coletados.length >= 3) r.liberar = true; }
  return r;
}
//<<< FIM DO TRECHO ORIGINAL 23
//>>> TRECHO ORIGINAL 24
function _ecosNimDispor(o){ o.traverse(function(m){ if(m.isMesh){ if(m.geometry) m.geometry.dispose(); if(m.material) m.material.dispose(); } }); }
function _ecosNimChipRemover(){ const c = _ECOS_NIM.chip; _ECOS_NIM.chip = null; try{ if(c && c.parentNode) c.parentNode.removeChild(c); }catch(e){} }
function _ecosNimDescartar(){
  const g = _ECOS_NIM.grupo; _ECOS_NIM.grupo = null; _ECOS_NIM.orbes = [];
  if(g){ if(g.parent) g.parent.remove(g); _ecosNimDispor(g); }
  _ecosNimChipRemover(); return !!g;
}
//<<< FIM DO TRECHO ORIGINAL 24
//>>> TRECHO ORIGINAL 25
function ecosAlbumAtivoV375(busca){
  if(busca === undefined){ let l = ''; try{ l = location.search; }catch(e){} if(_ecosAlbMemo.b === l) return _ecosAlbMemo.v; const v = ecosAlbumAtivoV375(l); _ecosAlbMemo.b = l; _ecosAlbMemo.v = v; return v; }
  if(!ecosAtivoV375(busca)) return false;
  try{ const v = (new URLSearchParams(busca).get('ecosAlbum') || '').toLowerCase(); return !(v === 'off' || v === '0' || v === 'false'); }catch(e){ return true; }
}
/* PURA: 8 linhas do álbum (ordem do registro) a partir de um estado `s` (saneado aqui; entrada hostil vira tudo 'hidden'). */
function ecosAlbumLinhasV375(s){
  s = ecosSanearV375(s);
  return ECOS_REGISTRO_V375.map(function(r){
    const c = s.companheiros[r.id], est = c.estado, lib = ECOS_LIBERTADOS_V375.indexOf(est) >= 0, esc = est === 'hidden';
    const n = ecosNivelV375(c.vinculo);
    return { id:r.id, emoji: esc ? '❔' : r.emoji, nome: esc ? '???' : r.nome, titulo: esc ? 'Ainda escondido no Horizonte' : r.titulo, pista: (est === 'discovered' || est === 'rescuing') ? r.descoberta.pista : '',
      estado:est, rotulo: ECOS_ALBUM_CFG_V375.rotuloEstado[est] || est, libertado:lib, selecionavel: est === 'unlocked', selecionado: s.selecionado === r.id, vinculo: lib ? c.vinculo : 0, nivel: lib ? n.nivel : 0, nivelNome: lib ? n.nome : '', cor:r.cor };
  });
}
//<<< FIM DO TRECHO ORIGINAL 25
//>>> TRECHO ORIGINAL 26
function _ecosAlbumRemoverBotao(){ const b = _ECOS_ALB.btn; _ECOS_ALB.btn = null; try{ if(b && b.parentNode) b.parentNode.removeChild(b); }catch(e){} }
function ecosAlbumFecharV375(){
  const p = _ECOS_ALB.painel; _ECOS_ALB.painel = null;
  try{ if(_ECOS_ALB.onKey){ document.removeEventListener('keydown', _ECOS_ALB.onKey, true); _ECOS_ALB.onKey = null; } }catch(e){}
  try{ if(p && p.parentNode) p.parentNode.removeChild(p); }catch(e){}
  return !!p;
}
function _ecosAlbumParar(e){ e.stopPropagation(); }
function _ecosAlbumEl(tag, css, texto){ const e = document.createElement(tag); if(css) e.style.cssText = css; if(texto !== undefined) e.textContent = texto; return e; }
//<<< FIM DO TRECHO ORIGINAL 26
//>>> TRECHO ORIGINAL 27
function _santuarioInteriorV375(T, x, z, y){ const d = 1, p = [[d, 0], [-d, 0], [0, d], [0, -d]]; for(let i = 0; i < 4; i++){ const g = santuarioAlturaEmV375(T, x + p[i][0], z + p[i][1], y + 0.01); if(!g || Math.abs(g.y - y) > T.quedaMax) return false; } return true; }
const _SANT_TER = { atual:null, est:{ chaoY:0, lancY:0, seguro:{ x:0, z:0 }, semChao:false } };
function santuarioTerrenoDefinirV375(T, spawn){ _SANT_TER.atual = T || null; _SANT_TER.est = { chaoY:0, lancY:0, seguro:{ x:spawn ? spawn.x : 0, z:spawn ? spawn.z : 0 }, semChao:false, queda:null, quedas:0 }; return !!T; }
//<<< FIM DO TRECHO ORIGINAL 27
//>>> TRECHO ORIGINAL 28
const SANTUARIO_DEGRAU_QUEDA_V375 = 0.25;
/* PURA → { y, pousar, rebase, extra, lancY, chaoY }. est:{lancY,chaoY}; extra = alturaExtraPulo; vy = velocidadeVerticalPulo (>0 subindo). */
function santuarioAereoV375(T, est, x, z, extra, vy){
  const lanc = (est && Number.isFinite(est.lancY)) ? est.lancY : 0, cho = (est && Number.isFinite(est.chaoY)) ? est.chaoY : lanc, e = Number.isFinite(extra) ? Math.max(0, extra) : 0, v = Number.isFinite(vy) ? vy : 0, yAv = lanc + e;
  const base = { y:yAv, pousar:false, rebase:false, extra:e, lancY:lanc, chaoY:cho };
  if(!T) return base;
  const g = santuarioAlturaEmV375(T, x, z, yAv); if(!g) return base;   // sobre o vazio: segue o arco
  if((v <= 0 && g.y >= yAv - 1e-6) || g.y > yAv + 1e-3) return { y:g.y, pousar:true, rebase:false, extra:0, lancY:g.y, chaoY:g.y };
  if(v <= 0 && g.y < lanc - 1e-3) return { y:yAv, pousar:false, rebase:true, extra:yAv - g.y, lancY:g.y, chaoY:g.y };
  base.chaoY = g.y; return base;
}
//<<< FIM DO TRECHO ORIGINAL 28
//>>> TRECHO ORIGINAL 29
function _santuarioTerrenoTesteV375(){ return santuarioTerrenoCriarV375({ superficies:[
  { id:'praca', tipo:'disco', x:0, z:0, r:12, y:0 },
  { id:'rampa', tipo:'faixa', x0:0, z0:-12, x1:0, z1:-18, larg:3, y0:0, y1:1.5 },
  { id:'plataA', tipo:'retang', x:0, z:-21, w:8, d:6, rot:0, y:1.5 },
  { id:'ponte', tipo:'faixa', x0:4, z0:-21, x1:12, z1:-21, larg:2, y0:1.5, y1:1.5 },
  { id:'plataB', tipo:'disco', x:16, z:-21, r:4, y:1.5 },
  { id:'vao', tipo:'disco', x:30, z:0, r:2, y:0 } ], obstaculos:[ { id:'pedra', x:6, z:6, r:1, y:0, altura:0.3 }, { id:'rocha', x:-6, z:6, r:1.5, y:0, altura:3 } ] }); }
//<<< FIM DO TRECHO ORIGINAL 29
//>>> TRECHO ORIGINAL 30
function santuarioCriaturaPoseV375(c, k, o){
  const P = _SC_PARTES[c.esp][k], e = SANTUARIO_ESPECIES_V375[c.esp].escala; let lx = P[1][0], ly = P[1][1], lz = P[1][2], sx = P[2][0], sy = P[2][1], sz = P[2][2];
  if(c.esp === 'cascolume'){ const r = c.ret;
    if(k === 0){ sy *= 1 - 0.25 * r; ly -= 0.1 * r; } else if(k === 5){ lz -= 0.5 * r; const f = 1 - 0.75 * r; sx *= f; sy *= f; sz *= f; }
    else if(k >= 6){ const f = 1 - 0.7 * r; sx *= f; sy *= f; sz *= f; if(c.estado === 'patrulha') ly += Math.max(0, Math.sin(c.t * 6 + k)) * 0.06; } }
  else if(c.esp === 'ventis'){ if(k === 2 || k === 3) ly += 0.04 * Math.sin(c.t * 8 + k); else if(k === 4) lx += 0.2 * Math.sin(c.t * 4); else if(k === 5){ lx += 0.15 * Math.sin(c.t * 4 + 1); if(c.estado === 'fugindo') sz *= 1.8; } }
  else if(c.esp === 'pipo'){ const q = c.sq, fy = 1 - 0.35 * q, fx = 1 + 0.2 * q; ly *= fy; sy *= fy; sx *= fx; sz *= fx; lx *= fx; lz *= fx; if(k >= 5 && k <= 6 && c.estado === 'curioso') ly += Math.max(0, Math.sin(c.t * 9 + k)) * 0.05; }
  else if(c.esp === 'lumibolha'){ const pl = c.pul;
    if(k === 0){ const f = 1 + 0.35 * pl; sx *= f; sy *= f; sz *= f; ly += Math.sin(c.t * 3) * 0.05; }
    else if(k >= 2){ const an = c.t * (c.estado === 'pulsando' ? 6 : 2.2) + (k - 2) * 2.094, rd = 0.75 * (1 + 0.5 * pl); lx = Math.cos(an) * rd; lz = Math.sin(an) * rd; ly = 1.0 + Math.sin(c.t * 3 + k) * 0.12; if(c.estado === 'atordoada'){ lx *= 0.5; lz *= 0.5; ly = 0.6; } } }
  else if(c.esp === 'trombito'){ const st = c.estado, u = st === 'preparando' ? Math.min(1, c.tEst / 0.9) : 0;
    if(k === 4){ if(st === 'preparando'){ ly += 0.6 * u; lz += 0.2 * u; } else if(st === 'golpe'){ ly -= 0.7 * Math.min(1, c.tEst / 0.15) - 0.1; lz += 0.9; } }
    else if(k === 2 && st === 'vulneravel'){ const f = 1.5 + 0.2 * Math.sin(c.t * 10); sx *= f; sy *= f; sz *= f; }
    else if(k === 0 && st === 'vulneravel'){ sy *= 0.85; ly -= 0.1; } else if(k === 1 && st === 'vulneravel') ly -= 0.25;
    else if((k === 5 || k === 6) && st === 'patrulha') ly += Math.max(0, Math.sin(c.t * 5 + k * 3)) * 0.08; }
  else if(c.esp === 'camaleonix'){ const f = 0.6 + 0.4 * c.cam;
    if(k === 0 || k === 1 || k === 4 || k === 5 || k === 10){ sy *= f; ly *= f; }
    if(k === 2 || k === 3){ const g = 0.55 + 0.45 * c.cam; sx *= g; sy *= g; sz *= g; ly *= f; }
    if(k === 4 || k === 5) lx += Math.sin(c.t * (c.estado === 'fugindo' ? 14 : 2) + k) * 0.12;
    if(k >= 6 && k <= 9 && c.estado === 'fugindo') ly += Math.max(0, Math.sin(c.t * 16 + k)) * 0.07; }
  else if(c.esp === 'dracofolha'){ const st = c.estado, vo = st === 'voando' || st === 'mergulho';
    if(k === 4 || k === 5){ if(vo){ const s2 = Math.sin(c.t * (st === 'voando' ? 14 : 6)); ly += 0.3 * s2; sx *= 1 - 0.15 * Math.abs(s2); } else { sx *= 0.35; ly -= 0.15; lx *= 0.5; } }
    else if(k === 6 || k === 9){ lx += Math.sin(c.t * 3) * 0.1; if(k === 9) lx += Math.sin(c.t * 3 + 1) * 0.05; } }
  else {   // cristalga
    const st = c.estado, sw = Math.sin(c.t * 8);
    if(k === 5 || k === 6){ if(st === 'alerta'){ ly += 0.3 + 0.08 * sw; } else if(st === 'defendendo'){ lx *= 0.5; lz += 0.1; } else if(st === 'atordoada'){ ly -= 0.1; } else if(st === 'patrulha') ly += Math.max(0, sw) * 0.05; }
    else if(k === 0 && st === 'atordoada'){ sy *= 0.8; ly -= 0.05; } else if(k >= 1 && k <= 3 && st === 'atordoada'){ sx *= 0.6; sy *= 0.6; sz *= 0.6; }
    else if(k >= 9 && st === 'patrulha') ly += Math.max(0, Math.sin(c.t * 10 + k)) * 0.05; }
  o[0] = lx * e; o[1] = ly * e; o[2] = lz * e; o[3] = sx * e; o[4] = sy * e; o[5] = sz * e; return P[0];
}
/* Um passo da máquina de estados (PURO: só altera c). (ax, az) = posição do jogador. */
function santuarioCriaturaPassoV375(c, dt, ax, az, ay){
  const E = SANTUARIO_ESPECIES_V375[c.esp]; c.t += dt; c.tEst += dt;
  const dx = ax - c.x, dz = az - c.z, d = Math.hypot(dx, dz); c.dist = d;
  if(c.esp === 'cascolume'){
    if(c.estado !== 'recolhida' && c.estado !== 'rolando' && d < 3.2) _scEstado(c, 'recolhida');
    else if((c.estado === 'descanso' || c.estado === 'patrulha') && d < 10 && c.tEst > 0.4) _scEstado(c, 'curiosa');
    switch(c.estado){
      case 'descanso': if(c.tEst > 3 + _scRnd(c) * 3){ c.wp = (c.wp + 1) % 4; _scEstado(c, 'patrulha'); } break;
      case 'patrulha': { const a = c.wp * Math.PI / 2 + c.seed * 6; if(_scIr(c, c.hx + Math.cos(a) * c.pr * 0.8, c.hz + Math.sin(a) * c.pr * 0.8, E.vel, dt) < 0.05 || c.tEst > 8) _scEstado(c, 'descanso'); break; }
      case 'curiosa': _scVirar(c, Math.atan2(dx, dz), dt * 5); if(d > 12 || c.tEst > 6) _scEstado(c, 'descanso'); break;
      case 'recolhida': c.ret = Math.min(1, c.ret + dt * 4); if(d > 5) c.fora += dt; else c.fora = 0; if(c.fora > 1.5){ c.fora = 0; _scEstado(c, 'recuperando'); } break;
      case 'recuperando': c.ret = Math.max(0, c.ret - dt * 2.5); if(c.ret <= 0){ if(_scRnd(c) < 0.4){ c.rd = Math.atan2(c.x - ax, c.z - az); c.giro = c.ry; _scEstado(c, 'rolando'); } else _scEstado(c, 'descanso'); } break;
      case 'rolando': c.ret += (0.8 - c.ret) * Math.min(1, dt * 10); c.x += Math.sin(c.rd) * 5 * dt; c.z += Math.cos(c.rd) * 5 * dt; _scPrender(c); c.giro += dt * 18; c.ry = c.giro; if(c.tEst > 1.2){ c.ry = c.rd; _scEstado(c, 'descanso'); } break;
    }
    c.h = 0; c.y = c.y0;
  } else if(c.esp === 'ventis'){
    if(c.estado !== 'fugindo' && c.estado !== 'recuperando' && d < 3){ c.rd = Math.atan2(c.x - ax, c.z - az); _scEstado(c, 'fugindo'); }
    else if(c.estado === 'patrulha' && d < 9 && d > 3.5 && c.tEst > 1) _scEstado(c, 'curiosa');
    switch(c.estado){
      case 'patrulha': c.ang += dt * 0.5; _scIr(c, c.hx + Math.cos(c.ang) * c.pr * 0.7, c.hz + Math.sin(c.ang) * c.pr * 0.7, E.vel, dt); break;
      case 'curiosa': { const L = d || 1; _scIr(c, ax - dx / L * 4, az - dz / L * 4, E.vel * 0.8, dt); _scPrender(c); if(d > 10 || c.tEst > 5) _scEstado(c, 'patrulha'); break; }
      case 'fugindo': c.x += Math.sin(c.rd) * 6 * dt; c.z += Math.cos(c.rd) * 6 * dt; c.ry = c.rd; _scPrender(c); if(c.tEst > 1) _scEstado(c, 'recuperando'); break;
      case 'recuperando': if(c.tEst > 1.2) _scEstado(c, 'patrulha'); break;
    }
    c.h = 1.8 + 0.25 * Math.sin(c.t * 2.2 + c.seed * 6) + (c.estado === 'fugindo' ? 0.4 : 0); c.y = c.y0 + c.h;
  } else if(c.esp === 'pipo'){
    const wpx = function(i){ return c.hx + Math.cos(c.seed * 6.28 + i * 2.094) * c.pr * 0.85; }, wpz = function(i){ return c.hz + Math.sin(c.seed * 6.28 + i * 2.094) * c.pr * 0.85; };
    switch(c.estado){
      case 'descanso': c.sq *= 1 - Math.min(1, dt * 6);
        if(d < 2 && c.tEst > 0.3){ let best = 0, bd = -1; for(let i = 0; i < 3; i++){ const q = Math.hypot(wpx(i) - ax, wpz(i) - az); if(q > bd){ bd = q; best = i; } } c.wp = best; _scEstado(c, 'preparando'); }
        else if(c.tEst > 2.2 + _scRnd(c) * 2.5){ c.wp = (c.wp + 1) % 3; _scEstado(c, 'preparando'); }
        else if(d < 9 && c.tEst > 0.6) _scEstado(c, 'curioso');
        break;
      case 'curioso': _scVirar(c, Math.atan2(dx, dz), dt * 5); c.sq *= 1 - Math.min(1, dt * 6); if(d > 11 || c.tEst > 4) _scEstado(c, 'descanso'); else if(d < 2) _scEstado(c, 'descanso'); break;
      case 'preparando': c.sq += (1 - c.sq) * Math.min(1, dt * 12); if(c.tEst > 0.4){ c.sx0 = c.x; c.sz0 = c.z; c.tx = wpx(c.wp); c.tz = wpz(c.wp); _scEstado(c, 'salto'); } break;
      case 'salto': { const u = Math.min(1, c.tEst / 0.9); c.x = c.sx0 + (c.tx - c.sx0) * u; c.z = c.sz0 + (c.tz - c.sz0) * u; c.h = 1.6 * 4 * u * (1 - u); c.sq = -0.3; _scVirar(c, Math.atan2(c.tx - c.sx0, c.tz - c.sz0), dt * 10); if(u >= 1){ c.x = c.tx; c.z = c.tz; c.h = 0; _scEstado(c, 'recuperando'); } break; }
      case 'recuperando': c.sq = Math.max(0, 0.5 * (1 - c.tEst / 0.4)); if(c.tEst > 0.4){ c.sq = 0; _scEstado(c, 'descanso'); } break;
    }
    if(c.estado !== 'salto') c.h = 0; c.y = c.y0 + c.h;
  } else if(c.esp === 'lumibolha'){
    c.pul = Math.max(0, c.pul - dt * 1.6);
    if((c.estado === 'flutuando' || c.estado === 'curiosa') && d < 2.2 && c.tEst > 0.3){ c.pul = 1; _scEstado(c, 'pulsando'); }
    else if(c.estado === 'flutuando' && d < 9 && c.tEst > 0.6) _scEstado(c, 'curiosa');
    switch(c.estado){
      case 'flutuando': c.ang += dt * 0.35; _scIr(c, c.hx + Math.cos(c.ang) * c.pr * 0.6, c.hz + Math.sin(c.ang) * c.pr * 0.6, E.vel, dt); break;
      case 'curiosa': { const L = d || 1; _scIr(c, ax - dx / L * 3.5, az - dz / L * 3.5, E.vel * 1.2, dt); _scPrender(c); _scVirar(c, Math.atan2(dx, dz), dt * 5); if(d > 11 || c.tEst > 6) _scEstado(c, 'flutuando'); break; }
      case 'pulsando': c.pul = Math.max(c.pul, 0.5 + 0.5 * Math.sin(c.tEst * 14)); if(c.tEst > 0.8) _scEstado(c, 'recuperando'); break;
      case 'atordoada': if(c.tEst > 2.2) _scEstado(c, 'recuperando'); break;
      case 'recuperando': if(c.tEst > 0.9) _scEstado(c, 'flutuando'); break;
    }
    const alvoH = c.estado === 'atordoada' ? 0.3 : 2.2 + 0.25 * Math.sin(c.t * 2.4 + c.seed * 6); c.h += (alvoH - c.h) * Math.min(1, dt * (c.estado === 'atordoada' ? 6 : 3)); c.y = c.y0 + c.h;
  } else if(c.esp === 'trombito'){
    c.cd = Math.max(0, c.cd - dt);
    if((c.estado === 'descanso' || c.estado === 'patrulha') && d < 7 && c.tEst > 0.5 && c.cd <= 0) _scEstado(c, 'alerta');
    switch(c.estado){
      case 'descanso': if(c.tEst > 3 + _scRnd(c) * 3){ c.wp = (c.wp + 1) % 4; _scEstado(c, 'patrulha'); } break;
      case 'patrulha': { const a = c.wp * Math.PI / 2 + c.seed * 6; if(_scIr(c, c.hx + Math.cos(a) * c.pr * 0.8, c.hz + Math.sin(a) * c.pr * 0.8, E.vel, dt) < 0.05 || c.tEst > 8) _scEstado(c, 'descanso'); break; }
      case 'alerta': _scVirar(c, Math.atan2(dx, dz), dt * 6); if(d > 3.2) _scIr(c, ax, az, E.vel * 0.8, dt); _scPrender(c); if(d > 9 || c.tEst > 8) _scEstado(c, 'descanso'); else if(d < 4.2 && c.tEst > 0.6 && c.cd <= 0){ c.golpeou = false; _scEstado(c, 'preparando'); } break;
      case 'preparando': if(c.tEst < 0.5) _scVirar(c, Math.atan2(dx, dz), dt * 6); if(c.tEst >= 0.9) _scEstado(c, 'golpe'); break;
      case 'golpe': if(!c.golpeou && c.tEst >= 0.12){ c.golpeou = true; c.golpes++; let df = Math.atan2(dx, dz) - c.ry; df = Math.atan2(Math.sin(df), Math.cos(df)); const alt = (Number.isFinite(ay) ? ay : c.y0) - c.y0;
          if(d <= E.alcance + 0.3 && Math.abs(df) <= 0.9 && alt <= 0.9){ c.imp = { x:dx / (d || 1), z:dz / (d || 1), forca:2.4 }; } else c.esquivas++; }
        if(c.tEst >= 0.3) _scEstado(c, 'vulneravel'); break;
      case 'vulneravel': if(c.tEst >= 2.2){ c.cd = 1.5; _scEstado(c, 'recuperando'); } break;
      case 'recuperando': if(c.tEst >= 0.8) _scEstado(c, d < 9 ? 'alerta' : 'descanso'); break;
    }
    c.h = 0; c.y = c.y0;
  } else if(c.esp === 'camaleonix'){
    switch(c.estado){
      case 'camuflado': if(d < 3.5){ c.rd = Math.atan2(c.x - ax, c.z - az); _scEstado(c, 'revelado'); } break;
      case 'revelado': _scVirar(c, Math.atan2(dx, dz), dt * 8); if(c.tEst > 0.5){ const hx = c.hx - ax, hz = c.hz - az, L = Math.hypot(hx, hz); const ux = L > 0.3 ? hx / L : Math.cos(c.seed * 6.28), uz = L > 0.3 ? hz / L : Math.sin(c.seed * 6.28); c.tx = c.hx + ux * c.pr * 0.8; c.tz = c.hz + uz * c.pr * 0.8; _scEstado(c, 'fugindo'); } break;
      case 'fugindo': { const r = _scIr(c, c.tx, c.tz, E.vel, dt); _scPrender(c); if(r < 0.1 || c.tEst > 2.5) _scEstado(c, 'recuperando'); break; }
      case 'recuperando': if((c.tEst > 2.5 && d > 5) || c.tEst > 6) _scEstado(c, 'camuflado'); break;
    }
    c.cam += ((c.estado === 'camuflado' ? 0 : 1) - c.cam) * Math.min(1, dt * (c.estado === 'camuflado' ? 1.2 : 6)); c.h = 0; c.y = c.y0;
  } else if(c.esp === 'dracofolha'){
    switch(c.estado){
      case 'pousado': if((d < 6 && c.tEst > 1) || c.tEst > 4 + _scRnd(c) * 3) _scEstado(c, 'voando'); break;
      case 'voando': c.ang += dt * 0.9; _scIr(c, c.hx + Math.cos(c.ang) * c.pr * 0.7, c.hz + Math.sin(c.ang) * c.pr * 0.7, E.vel, dt);
        if(d < 9 && d > 3 && c.tEst > 2.5){ const L = d || 1; c.tx = ax - dz / L * 2.5; c.tz = az + dx / L * 2.5; _scEstado(c, 'mergulho'); } else if(c.tEst > 9 && d > 12) _scEstado(c, 'recuperando'); break;
      case 'mergulho': _scIr(c, c.tx, c.tz, E.vel * 2.2, dt); _scPrender(c); if(c.tEst > 1.2) _scEstado(c, 'voando'); break;
      case 'recuperando': if(c.tEst > 1.2) _scEstado(c, 'pousado'); break;
    }
    const aH = c.estado === 'voando' ? 2.6 + 0.3 * Math.sin(c.t * 2 + c.seed * 6) : (c.estado === 'mergulho' ? 1.0 : 0); c.h += (aH - c.h) * Math.min(1, dt * (c.estado === 'recuperando' ? 2.5 : 3)); c.y = c.y0 + c.h;
  } else {   // cristalga
    switch(c.estado){
      case 'descanso': if(d < 6 && c.tEst > 0.5) _scEstado(c, 'alerta'); else if(c.tEst > 3 + _scRnd(c) * 3){ c.wp = (c.wp + 1) % 4; _scEstado(c, 'patrulha'); } break;
      case 'patrulha': { const a = c.wp * Math.PI / 2 + c.seed * 6, tx = c.hx + Math.cos(a) * c.pr * 0.8, tz = c.hz + Math.sin(a) * c.pr * 0.8, ex = tx - c.x, ez = tz - c.z, L = Math.hypot(ex, ez);
        if(L > 0.05){ const p = Math.min(L, E.vel * dt); c.x += ex / L * p; c.z += ez / L * p; _scVirar(c, Math.atan2(ex, ez) - Math.PI / 2, dt * 6); }
        if(L - Math.min(L, E.vel * dt) < 0.05 || c.tEst > 8) _scEstado(c, 'descanso'); else if(d < 6 && c.tEst > 0.5) _scEstado(c, 'alerta'); break; }
      case 'alerta': _scVirar(c, Math.atan2(dx, dz), dt * 6); if(d > 8 || c.tEst > 8) _scEstado(c, 'descanso'); else if(d < 3.2 && c.tEst > 0.4) _scEstado(c, 'defendendo'); break;
      case 'defendendo': _scGirar(c, Math.atan2(dx, dz), 0.9, dt); if(c.tEst > 8 || (d > 6 && c.tEst > 1.5)) _scEstado(c, 'recuperando'); break;
      case 'atordoada': if(c.tEst > 1.8) _scEstado(c, 'recuperando'); break;
      case 'recuperando': if(c.tEst > 0.8) _scEstado(c, d < 6 ? 'alerta' : 'descanso'); break;
    }
    c.h = 0; c.y = c.y0;
  }
  return c;
}
/* [6] Acerto do jogador numa criatura (PURO: só altera c). Contrato: { ok, motivo }. ax, az = posição de quem ataca. */
function santuarioCriaturaAtingirV375(c, ax, az){
  const E = c && SANTUARIO_ESPECIES_V375[c.esp]; if(!E || E.status !== 'implementada' || !Number.isFinite(ax) || !Number.isFinite(az)) return { ok:false, motivo:'invalida' };
  const away = Math.atan2(c.x - ax, c.z - az), ok = function(m){ return { ok:true, motivo:m || 'ok' }; }, no = function(m){ return { ok:false, motivo:m }; };
  switch(c.esp){
    case 'cascolume': if(c.estado === 'recolhida' || c.estado === 'rolando') return no('protegida'); c.fora = 0; _scEstado(c, 'recolhida'); return ok();
    case 'ventis': if(c.estado === 'fugindo' || c.estado === 'recuperando') return no('ocupada'); c.rd = away; _scEstado(c, 'fugindo'); return ok();
    case 'pipo': if(c.estado === 'salto' || c.estado === 'preparando') return no('ocupada'); c.wp = (c.wp + 1) % 3; _scEstado(c, 'preparando'); return ok();
    case 'lumibolha': if(c.estado === 'atordoada') return no('ja_atordoada'); _scEstado(c, 'atordoada'); return ok();
    case 'trombito': if(c.estado !== 'vulneravel') return no('protegido'); c.acertos++; c.cd = 1.5; _scEstado(c, 'recuperando'); return ok();
    case 'camaleonix': if(c.estado === 'camuflado'){ c.rd = away; _scEstado(c, 'revelado'); return ok('revelou'); } if(c.estado === 'fugindo') return no('ocupada'); c.acertos++; _scEstado(c, 'revelado'); return ok();
    case 'dracofolha': if(c.estado === 'recuperando') return no('ocupada'); _scEstado(c, 'recuperando'); return ok();
    default: { if(c.estado === 'atordoada') return no('ja_atordoada'); let df = Math.atan2(ax - c.x, az - c.z) - c.ry; df = Math.atan2(Math.sin(df), Math.cos(df)); if(Math.abs(df) > 2.2){ c.acertos++; _scEstado(c, 'atordoada'); return ok(); } return no('bloqueado'); }
  }
}
//<<< FIM DO TRECHO ORIGINAL 30
//>>> TRECHO ORIGINAL 31
function santuarioCriaturasRuntimeV375(CR, bases, grp){
  const nomes = { cil:'santuario-regioes-cilindros', cx:'santuario-regioes-tabuas', cap:'santuario-regioes-chapeus', cri:'santuario-regioes-cristais' }, malhas = {};
  for(const k in nomes){ malhas[k] = grp.getObjectByName(nomes[k]); if(!malhas[k]) return null; }
  const cam = new THREE.Color(0x5f9a4e).toArray([]);
  CR.criaturas.forEach(function(c){ c.slots.forEach(function(sl, k){ sl.g = bases[sl.prim] + sl.i; if(c.esp === 'camaleonix' && k !== 2 && k !== 3){ sl.rgb = new THREE.Color(_SC_PARTES[c.esp][k][3]).toArray([]); sl.cam = cam; } }); });
  return { criaturas:CR.criaturas, malhas:malhas, tmp:new Float64Array(6), frame:0, descartado:false, ativas:0, imp:null };
}
//<<< FIM DO TRECHO ORIGINAL 31
//>>> TRECHO ORIGINAL 32
function santuarioM7bNaMargemV375(mg, px, pz, py){ return !!mg && Number.isFinite(px) && Math.hypot(px - mg.x, pz - mg.z) <= mg.r - 0.4 && Math.abs(py - mg.y) < 0.3; }
/* PURA → índice do cristal mais próximo dentro do cone (origem, ang = atan2(dx,dz)), ou −1. */
function santuarioM7bAlvoV375(cri, px, pz, ang, alcance, meio){
  let melhor = -1, dm = Infinity; if(!Array.isArray(cri) || !Number.isFinite(ang)) return -1;
  for(let i = 0; i < cri.length; i++){ const c = cri[i]; if(!refugioSustoAcertaV375({ x:px, z:pz }, ang, { x:c.x, z:c.z, r:c.r }, alcance, meio)) continue; const d = Math.hypot(c.x - px, c.z - pz); if(d < dm){ dm = d; melhor = i; } }
  return melhor;
}
//<<< FIM DO TRECHO ORIGINAL 32
//>>> TRECHO ORIGINAL 33
function santuarioProgressoV375(s, reg){
  reg = reg || SANTUARIO_MISSOES_V375; if(!s || typeof s !== 'object' || !s.missoes || !Array.isArray(s.recompensas)) s = santuarioMissoesSanearV375(null, reg);
  const jog = reg.filter(function(m){ return m.status === 'implementada'; }), mi = function(m){ return s.missoes[m.id] || { concluida:false, melhor:0 }; };
  const conc = jog.filter(function(m){ return mi(m).concluida; }), maestria = conc.reduce(function(a, m){ return a + mi(m).melhor; }, 0), perf = conc.filter(function(m){ return mi(m).melhor >= 3; }).length;
  const emblemas = reg.filter(function(m){ return m.recompensas && m.recompensas.primeira && m.recompensas.primeira.emblema; }).map(function(m){ const id = m.recompensas.primeira.emblema, d = SANTUARIO_EMBLEMAS_V375[id] || { emoji:'🏅', nome:id }; return { id:id, emoji:d.emoji, nome:d.nome, tem:s.recompensas.indexOf(m.id + ':primeira') >= 0 }; });
  const nivel = conc.length === 0 ? 'Visitante' : conc.length < jog.length ? 'Aprendiz' : perf === jog.length ? 'Mestre' : 'Guardião';
  return { concluidas:conc.length, total:jog.length, maestria:maestria, maestriaMax:jog.length * 3, perfeitas:perf, emblemas:emblemas, nivel:nivel };
}
function _sant8Cont(e, nota){ try{ const s = santuarioMissoesSanearV375(e && e.santuarioV375 ? { missoes:e.santuarioV375.missoes, recompensas:e.santuarioV375.recompensas } : null); return SANTUARIO_CONQUISTAS_IDS_V375.filter(function(id){ const m = s.missoes[id]; return m && m.concluida && m.melhor >= nota; }).length; }catch(x){ return 0; } }
function _sant8Orun(e){ try{ return !!(e && e.santuarioV375 && e.santuarioV375.missoes && e.santuarioV375.missoes.m6_orun && e.santuarioV375.missoes.m6_orun.concluida); }catch(x){ return false; } }
//<<< FIM DO TRECHO ORIGINAL 33
//>>> TRECHO ORIGINAL 34
function testarSantuarioCoopRedeLocalV375(){
  const R = [], t = function(n, c, info){ R.push({ nome:n, ok:!!c, info:info }); };
  const prng = function(seed){ let a = seed >>> 0; return function(){ a = (a + 0x6D2B79F5) >>> 0; let x = a; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; };
  const red = santuarioCoopReduzirV375;
  /* par anfitrião 'ana' (autoridade) + convidado 'bia'. pol = { perda, dup, embaralha } em [0,1]; 'embaralha' inverte/mistura o lote entregue de uma vez. */
  const par = function(pol, seed){
    const rnd = prng(seed || 7), P = Object.assign({ perda:0, dup:0, embaralha:false }, pol || {});
    const H = { est:santuarioCoopEstadoInicialV375('sala-1', 'ana'), seq:0, snap:0, recusas:[], forjadas:0 }, G = { est:santuarioCoopEstadoInicialV375('sala-1', 'ana'), seq:0, maxRev:0, recuos:0, recusas:[] };
    const fila = { h:[], g:[] };
    const por = function(q, msg){ if(rnd() < P.perda) return; q.push(msg); if(rnd() < P.dup) q.push(msg); };
    const difundir = function(){ H.snap++; por(fila.g, { v:1, t:'estado', de:'ana', seq:H.snap, est:JSON.parse(JSON.stringify(H.est)) }); };
    const host = function(tipo, extra){ const m = Object.assign({ v:1, t:tipo, de:'ana', seq:++H.seq }, extra || {}); const r = red(H.est, m); H.est = r.est; if(r.erro) H.recusas.push(r.erro); if(r.difundir) difundir(); return r; };
    const conv = function(tipo, extra, deFalso){ const m = Object.assign({ v:1, t:tipo, de:deFalso || 'bia', seq:++G.seq }, extra || {}); por(fila.h, { canal:'bia', m:m }); return m; };
    const entregarH = function(){ let lote = fila.h.splice(0); if(P.embaralha) lote.sort(function(){ return rnd() - 0.5; });
      lote.forEach(function(x){ if(x.m.de !== x.canal){ H.forjadas++; return; } /* regra do TRANSPORTE: `de` = identidade autenticada do canal */
        const r = red(H.est, x.m); H.est = r.est; if(r.erro) H.recusas.push(r.erro); if(r.difundir) difundir(); }); };
    const entregarG = function(){ let lote = fila.g.splice(0); if(P.embaralha) lote.sort(function(){ return rnd() - 0.5; });
      lote.forEach(function(m){ const a = santuarioCoopAplicarEstadoV375(G.est, m); if(a.ok){ if(a.est.rev < G.maxRev) G.recuos++; G.est = a.est; G.maxRev = Math.max(G.maxRev, a.est.rev); } else G.recusas.push(a.erro); }); };
    return { H:H, G:G, host:host, conv:conv, h:entregarH, g:entregarG, tudo:function(){ entregarH(); entregarG(); }, ressincronizar:function(){ P.perda = 0; P.dup = 0; P.embaralha = false; fila.g.length = 0; difundir(); entregarG(); } };
  };
  const ate = function(n, f){ for(let i = 0; i < n; i++) f(i); };
  /* A: canal perfeito, partida completa */
  const A = par(); A.conv('entrar'); A.tudo(); A.host('comecar'); A.tudo(); A.conv('ocupar', { selo:1 }); A.host('ocupar', { selo:0 }); A.tudo(); ate(10, function(){ A.host('tick', { dt:0.1 }); }); A.tudo();
  t('canal perfeito: 2 jogadores entram, começam, ocupam os 2 selos e concluem; anfitrião e convidado terminam iguais (concluída, resultado 1 s)', A.H.est.fase === 'concluida' && A.G.est.fase === 'concluida' && A.G.est.resultado && A.G.est.resultado.tempo === 1 && A.G.est.rev === A.H.est.rev, JSON.stringify([A.H.est.fase, A.G.est.fase, A.H.recusas]));
  /* B: tudo duplicado */
  const B = par({ dup:1 }); B.conv('entrar'); B.tudo(); B.host('comecar'); B.tudo(); B.conv('ocupar', { selo:1 }); B.host('ocupar', { selo:0 }); B.tudo(); ate(10, function(){ B.host('tick', { dt:0.1 }); }); B.tudo();
  t('toda mensagem entregue em dobro: mesmo resultado (idempotência), duplicatas aparecem como ignoradas e snapshot repetido não regride o convidado', B.G.est.fase === 'concluida' && B.H.est.jogadores.length === 2 && B.G.recuos === 0 && B.G.recusas.indexOf('passado') >= 0, JSON.stringify([B.G.recusas.slice(0, 3), B.H.est.rev]));
  /* C: reordenação das mensagens do convidado */
  const C = par(); C.conv('entrar'); C.tudo(); C.host('comecar'); C.tudo();
  C.conv('ocupar', { selo:1 }); C.conv('liberar'); C.conv('ocupar', { selo:1 }); C.P = null; C.H.est = C.H.est; /* lote entregue de trás para frente: */
  (function(){ const q = C; const lote = []; /* fila interna: reverte manualmente via embaralha determinístico */ })();
  const C2 = par({ embaralha:true }, 3); C2.conv('entrar'); C2.tudo(); C2.host('comecar'); C2.tudo(); C2.conv('ocupar', { selo:1 }); C2.conv('liberar'); C2.conv('ocupar', { selo:1 }); C2.conv('liberar'); C2.conv('ocupar', { selo:0 }); C2.tudo();
  const ult = C2.G.seq, ocB = C2.H.est.ocup.indexOf('bia');
  t('mensagens do convidado chegam fora de ordem: vale a de maior seq por remetente (a 5ª intenção: ocupar selo 0) e nunca uma antiga sobrescreve a nova', C2.H.est.ult.bia <= ult && (C2.H.est.ult.bia === ult ? ocB === 0 : true) && C2.H.est.ocup.filter(function(o){ return o === 'bia'; }).length <= 1, JSON.stringify([C2.H.est.ult, C2.H.est.ocup]));
  /* D: perda de snapshots e ressincronização */
  const D = par({ perda:1 }); D.conv('entrar'); D.H.est = red(D.H.est, { v:1, t:'entrar', de:'bia', seq:1 }).est; D.host('comecar'); D.tudo();
  const rDes = D.G.est.rev;
  D.ressincronizar();
  t('todos os snapshots se perdem: o convidado fica defasado, mas o próximo snapshot entregue o coloca em dia (sem depender dos perdidos)', rDes === 0 && D.G.est.rev === D.H.est.rev && D.G.est.fase === 'em_curso', JSON.stringify([rDes, D.G.est.rev, D.H.est.rev]));
  /* E: snapshots velhos chegando depois dos novos */
  const E = par(); E.conv('entrar'); E.tudo(); E.host('comecar'); E.conv('ocupar', { selo:1 }); E.h(); E.host('ocupar', { selo:0 });
  const snaps = E.G.est ? null : null; const guardados = []; /* captura 3 snapshots e entrega ao contrário */
  const rev0 = E.H.est.rev; const novos = [];
  ate(3, function(i){ E.host(i % 2 ? 'liberar' : 'ocupar', i % 2 ? {} : { selo:0 }); });
  E.g(); /* entrega todos em ordem normal primeiro */
  const alto = E.G.est.rev;
  const velho = { v:1, t:'estado', de:'ana', seq:999, est:(function(){ const o = JSON.parse(JSON.stringify(E.G.est)); o.rev = alto - 2; o.ocup = [null, null]; return o; })() };
  const ap = santuarioCoopAplicarEstadoV375(E.G.est, velho);
  t('snapshot atrasado (rev menor) entregue depois do novo é recusado como passado; o convidado nunca recua', !ap.ok && ap.erro === 'passado' && E.G.recuos === 0 && E.G.est.rev === alto);
  /* F: queda e retorno */
  const F = par(); F.conv('entrar'); F.tudo(); F.host('comecar'); F.conv('ocupar', { selo:1 }); F.tudo(); F.host('desconectou', { alvo:'bia' }); F.tudo();
  const pausou = F.G.est.fase === 'pausada' && F.H.est.ocup.indexOf('bia') < 0;
  ate(20, function(){ F.host('tick', { dt:0.5 }); }); const ttPausa = F.H.est.tt;
  F.host('reconectou', { alvo:'bia' }); F.tudo(); F.conv('ocupar', { selo:1 }); F.host('ocupar', { selo:0 }); F.tudo(); ate(10, function(){ F.host('tick', { dt:0.1 }); }); F.tudo();
  t('queda de 10 s: ambos veem pausada, o relógio não corre, o parceiro volta, reocupa o selo e a missão conclui', pausou && ttPausa === 0 && F.G.est.fase === 'concluida', JSON.stringify([pausou, ttPausa, F.G.est.fase, F.H.recusas]));
  const F2 = par(); F2.conv('entrar'); F2.tudo(); F2.host('comecar'); F2.host('desconectou', { alvo:'bia' }); ate(61, function(){ F2.host('tick', { dt:0.5 }); }); F2.tudo();
  t('queda sem volta por 30 s: encerrada por parceiro-ausente nos dois lados (nenhum perde progresso; cada um pode refazer em solo)', F2.H.est.fase === 'encerrada' && F2.G.est.fase === 'encerrada' && F2.G.est.motivo === 'parceiro-ausente');
  /* G: forja e abuso */
  const G1 = par(); G1.conv('entrar'); G1.tudo(); G1.host('comecar'); G1.tudo();
  G1.conv('tick', { dt:0.5 }); G1.conv('tick', { dt:0.5 }, 'ana'); G1.conv('comecar'); G1.conv('desconectou', { alvo:'ana' }); G1.h();
  t('convidado tentando mandar tick/começar/desconectar o anfitrião: recusado; fingir ser o anfitrião (`de` ≠ identidade do canal) é descartado pelo transporte; relógio e estado intactos', G1.H.est.tt === 0 && G1.H.forjadas === 1 && G1.H.recusas.filter(function(e){ return e === 'so-anfitriao'; }).length >= 2 && G1.H.est.fase === 'em_curso', JSON.stringify([G1.H.recusas, G1.H.forjadas]));
  const lixo = ['', '{', 'null', '[]', '{"v":1}', JSON.stringify({ v:1, t:'entrar', de:'bia', seq:1, nome:{ a:1 } }), '{"v":1,"t":"estado","de":"bia","seq":1,"est":{}}'];
  t('lixo na entrada (texto vazio, JSON quebrado, null, vetor, estado vazio, nome-objeto) nunca lança e nunca altera o estado', lixo.every(function(x){ const a = santuarioCoopAplicarEstadoV375(G1.G.est, x), b = red(G1.H.est, x); return !a.ok && !b.ok && JSON.stringify(b.est) === JSON.stringify(G1.H.est); }));
  /* H: fuzz com sementes fixas */
  let violacoes = [], rodadas = 0, concluidas = 0, encerradas = 0;
  for(let semente = 1; semente <= 150; semente++){
    const rnd = prng(semente * 977), X = par({ perda:rnd() * 0.5, dup:rnd() * 0.5, embaralha:rnd() < 0.6 }, semente); rodadas++;
    let ttAnt = 0, terminal = null;
    try{
      X.conv('entrar'); X.conv('entrar'); X.h();
      for(let passo = 0; passo < 200; passo++){
        const k = rnd();
        if(k < 0.25) X.conv('ocupar', { selo:rnd() < 0.5 ? 0 : 1 });
        else if(k < 0.35) X.conv('liberar');
        else if(k < 0.50) X.host('ocupar', { selo:rnd() < 0.5 ? 0 : 1 });
        else if(k < 0.53) X.host('comecar');
        else if(k < 0.535) X.conv('abandonar');
        else if(k < 0.86) X.host('tick', { dt:0.1 + rnd() * 0.4 });
        else if(k < 0.89) X.host('desconectou', { alvo:'bia' });
        else if(k < 0.93) X.host('reconectou', { alvo:'bia' });
        else if(k < 0.97) X.conv('tick', { dt:0.2 });
        else if(k < 0.98) X.conv('x'.repeat(3));
        else X.conv('entrar');
        if(rnd() < 0.5) X.h(); if(rnd() < 0.5) X.g();
        const e = X.H.est, g = X.G.est;
        if(!santuarioCoopEstadoValidarV375(e).ok || !santuarioCoopEstadoValidarV375(g).ok) violacoes.push('estado-invalido@' + semente);
        if(e.ocup[0] !== null && e.ocup[0] === e.ocup[1]) violacoes.push('mesmo-jogador-nos-2-selos@' + semente);
        if(e.tt + 1e-9 < ttAnt) violacoes.push('tempo-voltou@' + semente); ttAnt = e.tt;
        if(terminal && e.fase !== terminal) violacoes.push('terminal-reaberto@' + semente); if(e.fase === 'concluida' || e.fase === 'encerrada') terminal = e.fase;
        if(g.rev > e.rev) violacoes.push('convidado-a-frente@' + semente);
        if(X.G.recuos) violacoes.push('convidado-recuou@' + semente);
      }
      X.ressincronizar();
      if(X.G.est.fase !== X.H.est.fase || X.G.est.rev !== X.H.est.rev) violacoes.push('nao-convergiu@' + semente);
      if(X.H.est.fase === 'concluida') concluidas++; if(X.H.est.fase === 'encerrada') encerradas++;
    }catch(err){ violacoes.push('exceção@' + semente + ':' + (err && err.message)); }
  }
  t('fuzz: 150 partidas de 200 passos com perda (até 50%), duplicação, embaralhamento, quedas e mensagens ruins — 0 violações (estado sempre válido, selos nunca do mesmo jogador, tempo nunca volta, terminal nunca reabre, convidado nunca recua nem passa o anfitrião, converge ao ressincronizar)', violacoes.length === 0, JSON.stringify([violacoes.slice(0, 5), rodadas]));
  t('o fuzz exercita de verdade: houve partidas concluídas e partidas encerradas (não é só caminho feliz)', concluidas > 5 && encerradas > 5 && rodadas === 150, JSON.stringify([concluidas, encerradas]));
  const f = R.filter(function(x){ return !x.ok; }); return { total:R.length, passou:R.length - f.length, ok:f.length === 0, falhas:f, resultados:R };
}
//<<< FIM DO TRECHO ORIGINAL 34
//>>> TRECHO ORIGINAL 35
function testarSantuarioQuedaV375(){
  const R = [], t = function(n, c, info){ R.push({ nome:n, ok:!!c, info:info }); }, A = santuarioQuedaAvancarV375, K = SANTUARIO_QUEDA_V375;
  let q = { y:5, vy:0, t:0 }, n = 0, mono = true, ant = q.y; while(n < 200){ const r = A(q, 1 / 30, 0); if(r.y >= ant) mono = false; ant = r.y; q = r; n++; if(r.fim) break; }
  t('queda desce sempre e termina em < 1,2 s (30 fps)', mono && q.fim && n / 30 < 1.2 && n > 5, n + ' quadros');
  t('termina por profundidade antes do tempo máximo', q.y < 0 - K.descidaMax + 0.5 && q.t < K.tempoMax);
  t('dt gigante é limitado (0,1 s) e dt inválido não avança nem gera NaN', (function(){ const a = A({ y:0, vy:0, t:0 }, 99, 0), b = A({ y:0, vy:0, t:0 }, NaN, 0), c = A({ y:0, vy:0, t:0 }, -1, 0); return a.t <= 0.1 + 1e-9 && Number.isFinite(a.y) && b.y === 0 && c.y === 0; })());
  t('estado inválido → recupera (fim) sem exceção', A(null, 0.03, 2).fim === true && A({ y:NaN }, 0.03, 2).fim === true && A({ y:1 }, 0.03, NaN).fim === true);
  t('tempo máximo encerra mesmo com chão muito baixo', A({ y:0, vy:0, t:K.tempoMax - 0.01 }, 0.05, -1000).fim === true);
  t('recuperar: volta ao ponto seguro com y do chão e conta a queda', (function(){ const e = { chaoY:1.5, lancY:3, seguro:{ x:4, z:-2 }, semChao:true, queda:{ y:-3 }, quedas:0 }, p = santuarioRecuperarV375(e, { x:0, z:13 }); return p.x === 4 && p.z === -2 && p.y === 1.5 && e.queda === null && e.semChao === false && e.quedas === 1; })());
  t('recuperar com ponto seguro inválido → usa o spawn', (function(){ const p = santuarioRecuperarV375({ chaoY:0, lancY:0, seguro:{ x:NaN, z:0 } }, { x:0, z:13 }); return p.x === 0 && p.z === 13 && p.y === 0; })());
  const f = R.filter(function(x){ return !x.ok; }); return { total:R.length, ok:R.length - f.length, falhas:f, resultados:R };
}
//<<< FIM DO TRECHO ORIGINAL 35
//>>> TRECHO ORIGINAL 36
function refugioPodeUsarHabilidadeV375(c){
  c = c || {};
  if(!c.dentro) return { ok:false, motivo:'fora_do_refugio' };
  if(!c.id || !Object.prototype.hasOwnProperty.call(REFUGIO_HABILIDADES_V375, c.id)) return { ok:false, motivo:'sem_demonstracao' };
  if(c.ativo) return { ok:false, motivo:'em_andamento' };
  if(Number.isFinite(c.agora) && Number.isFinite(c.ultimoFim) && c.agora - c.ultimoFim < (c.recarga || 0)) return { ok:false, motivo:'recarga' };
  return { ok:true, motivo:'ok' };
}
const _REF_HAB = { ef:null, ultimoFim:-1e9, usos:0 };
function _refugioHabDescartar(ef){
  if(!ef) return;
  try{ if(ef.rec && ef.rec.modelo && ef.escalaBase) ef.rec.modelo.scale.copy(ef.escalaBase); }catch(e){}
  try{ ef.grupo.traverse(function(o){ if(o.geometry) o.geometry.dispose(); if(o.material){ if(o.material.map) o.material.map.dispose(); o.material.dispose(); } }); if(ef.grupo.parent) ef.grupo.parent.remove(ef.grupo); }catch(e){}
}
//<<< FIM DO TRECHO ORIGINAL 36
//>>> TRECHO ORIGINAL 37
function _refugioDesMarcar(){
  const d = _REF_DES.ativo; if(!d) return;
  if(d.id === 'B') d.alvos.forEach(function(a, i){ a.matE.color.setHex(i === d.idx ? 0xffd23d : 0x9aa7b5); a.matA.opacity = i === d.idx ? 0.9 : 0.25; a.obj.scale.setScalar(i === d.idx ? 1.15 : 1); });
  else if(d.id === 'D') d.alvos.forEach(function(a, i){ if(a.morrer >= 0) return; const atual = i === d.idx; a.obj.visible = atual; a.obj.scale.setScalar(1); if(atual){ const col = d.tipos[i] === 'coletar'; a.matE.color.setHex(col ? 0x5fd0ff : 0xff8a3d); a.sus = !col; } else a.sus = false; });
}
//<<< FIM DO TRECHO ORIGINAL 37
//>>> TRECHO ORIGINAL 38
function _refugioArenaTextoFim(u){
  if(!u) return 'Escolha um desafio.';
  if(u.completo) return (u.medalha ? REFUGIO_MEDALHAS_V375[u.medalha] + '! ' : 'Terminou, mas sem medalha desta vez. ') + 'Desafio ' + u.id + ': ' + (u.id === 'B' || u.id === 'D' ? u.valor.toFixed(1) + ' segundos' : (u.id === 'C' ? u.valor + ' alvos perdidos' : u.valor + ' sustos')) + '.';
  if(u.motivo === 'tempo') return '⏱ O tempo acabou (' + u.acertos + '/' + u.total + ' alvos). Tente de novo!';
  if(u.motivo === 'sem_sustos') return '👻 Acabaram os sustos (' + u.acertos + '/' + u.total + ' alvos). Tente de novo!';
  return 'Desafio parado (' + u.acertos + '/' + u.total + ' alvos).';
}
//<<< FIM DO TRECHO ORIGINAL 38
//>>> TRECHO ORIGINAL 39
function refugioArenaPainelFechar(){ _REF_DES.painel = false; if(_REF_DES.el) _REF_DES.el.classList.remove('ativo'); return true; }
/* Esc: para o desafio; depois fecha o painel; só então deixa o Refúgio sair. → true se consumiu o Esc */
/* ===== [v375.117 · SANTUÁRIO] REGISTRO DOS GUARDIÕES (versão simples; a etapa 4 amplia com história e afinidade). Painel DOM único criado sob demanda. Só leitura (camada dos Guardiões); nada de save. ===== */
const _REF_REG = { el:null, aberto:false, chip:false, aberturas:0, detalhe:null, detalhes:0 };
//<<< FIM DO TRECHO ORIGINAL 39
//>>> TRECHO ORIGINAL 40
function refugioCapitulosV375(g, r){
  if(!g || !r) return [];
  const lib = !!g.libertado, esc = g.estado === 'hidden', v = Number(g.vinculo) || 0, niv = ECOS_CFG_V375.niveis, v3 = niv[1], v4 = niv[3];
  return [
    { n:1, titulo:'Primeiro sinal', aberto:!esc, texto: esc ? null : r.descoberta.pista, bloqueio:'Encontre os sinais dele no Horizonte.' },
    { n:2, titulo:'A missão', aberto:lib, texto: lib ? r.missao.nome + ': ' + r.missao.resumo : null, bloqueio:'Liberte-o para abrir.' },
    { n:3, titulo:'Os poderes', aberto:lib && v >= v3, texto: (lib && v >= v3) ? r.habilidade + ' e o combo ' + r.combo + '.' : null, bloqueio: lib ? 'Vínculo ' + v3 + ' (faltam ' + Math.max(0, v3 - v) + ').' : 'Liberte-o para abrir.' },
    { n:4, titulo:'Confiança total', aberto:lib && v >= v4, texto: (lib && v >= v4) ? 'No controle direto: ' + r.controleDireto + '.' : null, bloqueio: lib ? 'Vínculo ' + v4 + ' (faltam ' + Math.max(0, v4 - v) + ').' : 'Liberte-o para abrir.' }
  ];
}
function refugioRegistroDetalheV375(g, r){
  if(!g || !r) return null;
  const nv = ECOS_CFG_V375.niveis, prox = nv.find(function(x){ return x > g.vinculo; }), esc = g.estado === 'hidden', desc = g.estado === 'discovered' || g.estado === 'rescuing';
  const afin = g.libertado ? { vinculo:g.vinculo, nivel:g.nivel, nomeNivel:g.nomeNivel, falta: prox === undefined ? 0 : prox - g.vinculo, max:ECOS_CFG_V375.vinculoMax } : null;
  return {
    id:g.id, emoji: r.emoji, nome:g.nome, titulo: esc ? 'Ainda escondido no Horizonte' : g.titulo,
    status: g.libertado ? '✔ Libertado' : (esc ? '🔒 Ainda escondido' : '🔓 Descoberto — falta libertar'),
    historia: esc ? 'Ninguém sabe muito sobre ele ainda. Continue explorando o Horizonte.' : (g.libertado ? g.titulo + '. ' + r.missao.nome + ': ' + r.missao.resumo : r.descoberta.pista),
    dica: esc ? 'Dica: explore o Horizonte e fique de olho em sinais estranhos.' : (g.libertado ? 'Missão concluída. Cuide da amizade para ganhar vínculo.' : 'Dica: ' + r.descoberta.condicao),
    afinidade: afin,
    capitulos: refugioCapitulosV375(g, r),
    habilidade: esc ? '???' : (r.habilidade + ' (combo: ' + r.combo + ')'),
    habilidadeNota: esc ? '' : (g.habilidade.real && g.habilidade.ajuda ? 'Ajuda real na Arena dos Chefes: ' + g.habilidade.ajuda.texto + '. No Santuário ela é só uma demonstração de teste.' : 'Neste Santuário há só uma demonstração de teste. A habilidade real ainda não está no jogo.'),
    controle: esc ? '' : (g.libertado ? (g.vinculo >= GUARDIOES_CFG_V375.vinculoControle ? 'Controle direto: liberado pelo vínculo (ainda sem uso no jogo).' : 'Controle direto: precisa de vínculo ' + GUARDIOES_CFG_V375.vinculoControle + ' (faltam ' + (GUARDIOES_CFG_V375.vinculoControle - g.vinculo) + ').') : 'Controle direto: só depois de libertado.')
  };
}
function _refugioRegistroTxt(pai, cls, t){ const n = document.createElement('div'); n.className = cls; n.textContent = t; pai.appendChild(n); return n; }
//<<< FIM DO TRECHO ORIGINAL 40
//>>> TRECHO ORIGINAL 41
function guardioesAtivoV375(busca){
  if(!ecosAtivoV375(busca)) return false;
  try{ const v = (new URLSearchParams(busca !== undefined ? busca : location.search).get('guardioesSecretos') || '').toLowerCase(); return !(v === 'off' || v === '0' || v === 'false'); }catch(e){ return true; }
}
/* PURA: s = estado saneado do ECOS. → { ok, motivo, modo? } */
function guardioesPodeV375(s, id, ctx){
  if(GUARDIOES_CFG_V375.contextos.indexOf(ctx) < 0) return { ok:false, motivo:'contexto-invalido' };
  const c = typeof id === 'string' && s && s.companheiros && Object.prototype.hasOwnProperty.call(s.companheiros, id) ? s.companheiros[id] : null;
  if(!c) return { ok:false, motivo:'id-invalido' };
  const lib = ECOS_LIBERTADOS_V375.indexOf(c.estado) >= 0, sel = s.selecionado === id;
  if(ctx === 'apresentacao') return { ok:true, motivo:'ok', modo: lib ? 'completo' : 'silhueta' };
  if(ctx === 'narrativa') return c.estado === 'hidden' ? { ok:false, motivo:'escondido' } : { ok:true, motivo:'ok' };
  if(!lib) return { ok:false, motivo:'nao-libertado' };
  if(c.estado === 'resting') return { ok:false, motivo:'descansando' };
  if(ctx === 'acompanhamento' || ctx === 'exploracao') return { ok:true, motivo:'ok' };
  if(!sel) return { ok:false, motivo:'nao-selecionado' };
  if(ctx === 'controle' && !(c.vinculo >= GUARDIOES_CFG_V375.vinculoControle)) return { ok:false, motivo:'vinculo-baixo', vinculo:c.vinculo, minimo:GUARDIOES_CFG_V375.vinculoControle };
  return { ok:true, motivo:'ok' };
}
/* PURA: contexto sugerido para o mundo ativo. temAcompanhante = há Guardião selecionado e libertado. */
function guardioesContextoPorMundoV375(mundo, temAcompanhante){
  if(mundo === 'refugio') return 'apresentacao';
  if(!temAcompanhante) return 'apresentacao';
  if(mundo === 'arenaChefes') return 'combate';
  if(mundo === 'hub') return 'acompanhamento';
  return 'exploracao';   // caverna / oceano / submersa: o acompanhante segue (v375.124)
}
//<<< FIM DO TRECHO ORIGINAL 41

export { listarAudiosPendentes, formatarRelatorioAudiosPendentes, carregarAudioSerReal, tentarCarregarTodosAudiosPendentes, tocarAudioSerReal, tocarSomMordidaLobo, SOM_APROXIMACAO_DRAGAO_DATAURL, reverterRupturaVeuObscuron, _albumFontePerto, obterNpcExpostoMaisProximoMaligno, idadeInicialNpcNomeado, faseVidaNpcNomeado, nomeadoElegivelParaCasamento, florSombriaAlvo, florSombriaVinheta, _csE3Tunel, _csE4Fontes, _csE4Dist, _csE4Top2, _csE4Conta, arenaChefesDanoArma, ARENA_OCEANO_CFG, arenaOceanoNovaLuta, arenaOceanoDano, arenaCMedirCorpo, arenaCCorpo, arenaCArmasLista, arenaCAjustarModelo, _arenaDragaoEscolher, arenaDragaoAtualizar, _arenaObscuronEscolher, arenaObscuronAtualizar, _cv375AbrirJanela, registrarAcertoV375, _cv375EncerrarGolpe, _arVivo, criarPoolArcoE5, ajustarMovimentoV375, restaurarMovimentoPadraoV375, movimentoV375Config, _ecosGeo, _ecosMat, _ecosTom, _ecosSup, _ecosCtx, _ecosNimbo, _ecosTrovao, _ecosFinalizar, _ecosLiberarCache, ECOS_SEGUIR_CFG_V375, _ECOS_SEG, _ecosSegMemo, ecosSeguirAtivoV375, _ecosAngDif, ecosSeguirPassoV375, ecosSelecionarPuroV375, ecosFalaV375, _ecosRefDia, _ecosChipRemover, ecosNimboFragPosV375, ecosNimboSanearV375, ecosNimboDecidirV375, _ecosNimDispor, _ecosNimChipRemover, _ecosNimDescartar, ecosAlbumAtivoV375, ecosAlbumLinhasV375, _ecosAlbumRemoverBotao, ecosAlbumFecharV375, _ecosAlbumParar, _ecosAlbumEl, _santuarioInteriorV375, _SANT_TER, santuarioTerrenoDefinirV375, SANTUARIO_DEGRAU_QUEDA_V375, santuarioAereoV375, _santuarioTerrenoTesteV375, santuarioCriaturaPoseV375, santuarioCriaturaPassoV375, santuarioCriaturaAtingirV375, santuarioCriaturasRuntimeV375, santuarioM7bNaMargemV375, santuarioM7bAlvoV375, santuarioProgressoV375, _sant8Cont, _sant8Orun, testarSantuarioCoopRedeLocalV375, testarSantuarioQuedaV375, refugioPodeUsarHabilidadeV375, _REF_HAB, _refugioHabDescartar, _refugioDesMarcar, _refugioArenaTextoFim, refugioArenaPainelFechar, _REF_REG, refugioCapitulosV375, refugioRegistroDetalheV375, _refugioRegistroTxt, guardioesAtivoV375, guardioesPodeV375, guardioesContextoPorMundoV375 };
concluir('lote-folha-19', __t0);
