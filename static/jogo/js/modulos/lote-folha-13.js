// [M5 Etapa 6] Lote de funções/constantes folha (fechadas: só usam o próprio lote, THREE e globais do navegador), movidas na Etapa 6. Os trechos entre os marcadores são ORIGINAIS de modulo-principal.js,
// movidos sem alterar a lógica (sha256 no manifesto).
import { marcar, concluir } from '../nucleo/registro-modulos.js';
import { THREE } from '../nucleo/carregador-three.js';
const __t0 = marcar('lote-folha-13');
//>>> TRECHO ORIGINAL 1
function construirGrupoAcessorio(tipo){
  if(tipo === 'nenhum' || !tipo) return null;
  const g = new THREE.Group();
  g.position.set(0, 1.7, 0);
  if(tipo === 'chapeu'){
    const aba = new THREE.Mesh(new THREE.CylinderGeometry(0.34,0.34,0.03,18), new THREE.MeshStandardMaterial({color:0x1c1c1c, roughness:0.5}));
    aba.position.y = 0.27;
    const copa = new THREE.Mesh(new THREE.CylinderGeometry(0.17,0.2,0.3,18), new THREE.MeshStandardMaterial({color:0x1c1c1c, roughness:0.5}));
    copa.position.y = 0.45;
    g.add(aba, copa);
  }else if(tipo === 'bone'){
    const domo = new THREE.Mesh(new THREE.SphereGeometry(0.28,16,10,0,Math.PI*2,0,Math.PI*0.5), new THREE.MeshStandardMaterial({color:0xd23c3c, roughness:0.6}));
    domo.position.y = 0.27;
    const aba = new THREE.Mesh(new THREE.BoxGeometry(0.22,0.03,0.16), new THREE.MeshStandardMaterial({color:0xd23c3c, roughness:0.6}));
    aba.position.set(0, 0.24, 0.26);
    g.add(domo, aba);
  }else if(tipo === 'coroa'){
    const matOuro = new THREE.MeshStandardMaterial({color:0xf4c542, roughness:0.3, metalness:0.6});
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22,0.22,0.14,16), matOuro);
    base.position.y = 0.32;
    g.add(base);
    for(let i=0;i<6;i++){
      const ang = (i/6)*Math.PI*2;
      const espinho = new THREE.Mesh(new THREE.ConeGeometry(0.035,0.12,6), matOuro);
      espinho.position.set(Math.cos(ang)*0.2, 0.44, Math.sin(ang)*0.2);
      g.add(espinho);
    }
  }
  g.traverse(o=>{ if(o.isMesh) o.castShadow = true; });
  return g;
}
//<<< FIM DO TRECHO ORIGINAL 1
//>>> TRECHO ORIGINAL 2
const ALTURA_VETOR_VELOCIDADE_PREVIEW_AVATAR = 1.6; // acima do pivô-base do avatar, ~altura do torso — estimado visualmente
const LIMIAR_MINIMO_VETOR_VELOCIDADE_PREVIEW_AVATAR = 0.05; // abaixo disso considera "parado" e esconde a seta — evita "tremer" com ruído numérico perto de zero
const ESCALA_VETOR_VELOCIDADE_PREVIEW_AVATAR = 0.6; // metros de comprimento visual por m/s — estimado visualmente, mesma categoria de constante "a calibrar depois" já usada em outras etapas desta frente (ex. squash/stretch da 3.4)
const COMPRIMENTO_MIN_VETOR_VELOCIDADE_PREVIEW_AVATAR = 0.5;
const COMPRIMENTO_MAX_VETOR_VELOCIDADE_PREVIEW_AVATAR = 4;
const COR_VETOR_VELOCIDADE_PREVIEW_AVATAR = 0xffdd00;
//<<< FIM DO TRECHO ORIGINAL 2
//>>> TRECHO ORIGINAL 3
function atualizarBotaoPreviewWireframeEditorAvatar(ativo){
  const btn = document.getElementById('editor-avatar-toggle-preview-wireframe');
  if(!btn) return;
  btn.textContent = ativo ? 'Ativado' : 'Desativado';
}
// [NOVO — Etapa 8.4/10, plano "Editor de Dinâmica/Física/Rig"] Mesmo
// padrão exato de atualizarBotaoPreviewWireframeEditorAvatar acima —
// só troca o texto do botão, zero lógica de jogo (essa já vive em
// aplicarPreviewOverlaysAvatar desde a 8.4).
function atualizarBotaoPreviewEixosEditorAvatar(ativo){
  const btn = document.getElementById('editor-avatar-toggle-preview-eixos');
  if(!btn) return;
  btn.textContent = ativo ? 'Ativado' : 'Desativado';
}
// [NOVO — Etapa 8.5/10, plano "Editor de Dinâmica/Física/Rig"] Mesmo
// padrão exato das duas funções acima — só troca o texto do botão, zero
// lógica de jogo (essa vive em atualizarPreviewVetorVelocidadeAvatar,
// chamada do loop principal, não daqui).
function atualizarBotaoPreviewVetorVelocidadeEditorAvatar(ativo){
  const btn = document.getElementById('editor-avatar-toggle-preview-vetorVelocidade');
  if(!btn) return;
  btn.textContent = ativo ? 'Ativado' : 'Desativado';
}
// [NOVO — Etapa 8.6/10, plano "Editor de Dinâmica/Física/Rig"] Mesmo
// padrão exato das três funções acima — só troca o texto do botão, zero
// lógica de jogo (essa vive em atualizarPreviewFpsAvatar, chamada do
// loop principal, não daqui).
function atualizarBotaoPreviewFpsEditorAvatar(ativo){
  const btn = document.getElementById('editor-avatar-toggle-preview-fps');
  if(!btn) return;
  btn.textContent = ativo ? 'Ativado' : 'Desativado';
}
// [NOVO — Etapa 8.7/10, plano "Editor de Dinâmica/Física/Rig"] Mesmo
// padrão exato das quatro funções acima — só troca o texto do botão,
// zero lógica de jogo (essa vive em atualizarPreviewCameraExtraAvatar,
// chamada do loop principal, não daqui).
function atualizarBotaoPreviewCameraExtraEditorAvatar(ativo){
  const btn = document.getElementById('editor-avatar-toggle-preview-cameraExtra');
  if(!btn) return;
  btn.textContent = ativo ? 'Ativado' : 'Desativado';
}
// [NOVO — Etapa 8.8/10, plano "Editor de Dinâmica/Física/Rig"] Mesmo
// padrão exato das cinco funções acima — só troca o texto do botão, zero
// lógica de jogo (essa vive em atualizarClonesComparacaoPadraoAvatar,
// chamada do loop do mundo de teste do editor, não daqui).
function atualizarBotaoPreviewComparacaoPadraoEditorAvatar(ativo){
  const btn = document.getElementById('editor-avatar-toggle-preview-comparacaoPadrao');
  if(!btn) return;
  btn.textContent = ativo ? 'Ativado' : 'Desativado';
}
//<<< FIM DO TRECHO ORIGINAL 3
//>>> TRECHO ORIGINAL 4
const DURACAO_ESQUIVA = 0.3;           // segundos de invulnerabilidade + dash
const COOLDOWN_ESQUIVA = 1.0;          // segundos até poder esquivar de novo
const MULTIPLICADOR_ESQUIVA = 3.0;     // velocidade durante a esquiva (x VELOCIDADE_AVATAR)
const DURACAO_INVULNERAVEL_POS_DANO = 0.5; // "hit stun" — evita levar 2 hits no mesmo frame/segundo
const REDUCAO_DANO_BLOQUEIO = 0.8;     // bloqueio absorve 80% do dano recebido
// [NOVO — Fase 2.4 / Parry] Janela curta de bloqueio perfeito. Reaproveita
// o mesmo estado de bloqueio e a mesma API central de dano; não cria uma
// segunda defesa nem altera a redução normal do bloqueio.
const DURACAO_JANELA_PARRY = 0.18;//<<< FIM DO TRECHO ORIGINAL 4
//>>> TRECHO ORIGINAL 5
function calcularEstadosCoracoes(vida, vidaMax){
  if(!vidaMax || vidaMax <= 0) return new Array(10).fill(0);
  const fracao = Math.max(0, Math.min(1, vida / vidaMax));
  const totalArredondado = Math.round(fracao * 10 * 2) / 2; // múltiplos de 0.5, faixa 0..10
  const estados = [];
  for(let i = 0; i < 10; i++){
    if(totalArredondado >= i + 1) estados.push(100);
    else if(totalArredondado > i) estados.push(50);
    else estados.push(0);
  }
  return estados;
}
// Desenha/atualiza uma fileira de 10 corações num container. Os 10 nós
// só são criados na primeira chamada (evita recriar DOM a cada dano/cura,
// que pode disparar várias vezes por segundo em combate); nas chamadas
// seguintes só ajusta a largura (%) do glifo preenchido de cada coração.
function renderizarFileiraCoracoes(containerEl, estados){
  if(!containerEl) return;
  let unidades = containerEl.querySelectorAll('.coracao-preenchido');
  if(unidades.length !== 10){
    containerEl.innerHTML = estados.map(() =>
      '<span class="coracao-unidade"><span class="coracao-fundo">🤍</span><span class="coracao-preenchido">❤️</span></span>'
    ).join('');
    unidades = containerEl.querySelectorAll('.coracao-preenchido');
  }
  unidades.forEach((el, i) => { el.style.width = estados[i] + '%'; });
}
//<<< FIM DO TRECHO ORIGINAL 5
//>>> TRECHO ORIGINAL 6
const ARVORE_TALENTOS = {
  combate1:       { ramo:'combate',       ordem:1, nome:'Fúria Inicial',           desc:'+10% de dano contra malignos.',                          requer:null },
  combate2:       { ramo:'combate',       ordem:2, nome:'Reflexos',                desc:'-20% no cooldown de esquiva.',                           requer:'combate1' },
  combate3:       { ramo:'combate',       ordem:3, nome:'Contra-Ataque',          desc:'Bloqueio reduz 90% do dano (em vez de 80%).',            requer:'combate2' },
  exploracao1:    { ramo:'exploracao',    ordem:1, nome:'Passo Leve',              desc:'+15% de velocidade ao correr.',                          requer:null },
  exploracao2:    { ramo:'exploracao',    ordem:2, nome:'Faro para Recompensas',   desc:'+20% de moedas/diamantes ao derrotar malignos.',         requer:'exploracao1' },
  exploracao3:    { ramo:'exploracao',    ordem:3, nome:'Instinto de Sobrevivência', desc:'Regenera 1 HP a cada 5s fora de combate.',             requer:'exploracao2' },
  sobrevivencia1: { ramo:'sobrevivencia', ordem:1, nome:'Vigor Extra',             desc:'+20 de vida máxima (imediato).',                         requer:null },
  sobrevivencia2: { ramo:'sobrevivencia', ordem:2, nome:'Resistência',            desc:'-10% de todo dano recebido.',                            requer:'sobrevivencia1' },
  sobrevivencia3: { ramo:'sobrevivencia', ordem:3, nome:'Segunda Chance',         desc:'Nocaute recupera 75% da vida (em vez de 50%).',          requer:'sobrevivencia2' }
};
//<<< FIM DO TRECHO ORIGINAL 6
//>>> TRECHO ORIGINAL 7
function hubLojaEstrela(raioExt, raioInt, prof){   // PURA: estrela de 5 pontas extrudada (emblema ⭐ sobre a porta)
  const s = new THREE.Shape();
  for(let i = 0; i < 10; i++){ const a = Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? raioInt : raioExt, px = Math.cos(a) * rr, py = Math.sin(a) * rr; if(i === 0) s.moveTo(px, py); else s.lineTo(px, py); }
  s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: prof, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 1 });
}
//<<< FIM DO TRECHO ORIGINAL 7
//>>> TRECHO ORIGINAL 8
function hubLojaMontarSecoes(catalogo, categorias){   // PURA → [{ id, titulo, itens }] só com seções que têm ao menos 1 item à venda
  const vende = function(i){ return !!i && (i.preco || 0) > 0 && !Object.keys(i).some(function(k){ return /^obtidoPor/.test(k); }); };
  return (categorias || []).filter(function(c){ return c && c.id !== 'todos'; }).map(function(c){ return { id: c.id, titulo: c.titulo, itens: (catalogo || []).filter(function(i){ return vende(i) && i.categoria === c.id; }) }; }).filter(function(s){ return s.itens.length > 0; });
}
function hubLojaSlotsVitrine(n, nEstantes, cfg){   // PURA → [{ est, nivel, col }] para os n primeiros itens (nível do meio primeiro, espalhando pelas estantes)
  const r = [], ord = cfg.ordemEstantes.filter(function(e){ return e < nEstantes; });
  for(let nv = 0; nv < cfg.niveis.length; nv++) for(const e of ord) for(let c = 0; c < cfg.xs.length; c++){ if(r.length >= n) return r; r.push({ est: e, nivel: nv, col: c }); }
  return r;
}
function hubLojaItemMaisPerto(slots, ax, az, raio){   // PURA → índice do slot mais perto dentro do raio, ou -1
  let melhor = -1, dm = raio;
  for(let i = 0; i < slots.length; i++){ const d = Math.hypot(ax - slots[i].wx, az - slots[i].wz); if(d < dm){ dm = d; melhor = i; } }
  return melhor;
}
//<<< FIM DO TRECHO ORIGINAL 8
//>>> TRECHO ORIGINAL 9
const HUB_LOJA_VEND = { grupo: null, braco: null, balao: null, x: 0, z: -9.6, t0: 0, ang: 0 };
const HUB_LOJA_FALAS = [
  'Olá! Eu sou o Musguito. Cada corredor da loja é uma categoria: passeie e toque em Ver para conhecer cada peça.',
  'Picaretas, pás e machados ficam nas Ferramentas. Armas, no corredor das Armas. É só seguir as placas!',
  'Roupas e tons de pele? Estão na Personalização, na parede da esquerda. Capriche no visual!',
  'Junte ⭐ explorando o mundo e voltem aqui: sempre chega novidade nas estantes.',
  'Quem compra e usa bem as ferramentas chega mais longe. Boa sorte, explorador!'
];
function hubLojaM(cor, extra){ return new THREE.MeshStandardMaterial(Object.assign({ color: cor, roughness: 0.7, metalness: 0.05 }, extra || {})); }
function hubLojaCx(g, geo, cor, x, y, z, extra){ const m = new THREE.Mesh(geo, hubLojaM(cor, extra)); m.position.set(x, y, z); g.add(m); return m; }
function hubLojaCaixa(g, w, h, d, cor, x, y, z, extra){ return hubLojaCx(g, new THREE.BoxGeometry(w, h, d), cor, x, y, z, extra); }
function hubLojaCil(g, rt, rb, h, cor, x, y, z, extra){ return hubLojaCx(g, new THREE.CylinderGeometry(rt, rb, h, 14), cor, x, y, z, extra); }
function hubLojaCabo(g, comp, y0){ return hubLojaCil(g, 0.05, 0.06, comp, 0x8b5a2b, 0, (y0 || 0) + comp / 2, 0); }
const HUB_LOJA_METAL = { roughness: 0.35, metalness: 0.7 };
//<<< FIM DO TRECHO ORIGINAL 9
//>>> TRECHO ORIGINAL 10
function hubLojaChapeuCogumelo(E, Q, n, cTopo, cBase){
  const g = new THREE.Group(), geo = new THREE.SphereGeometry(E, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.54); geo.scale(1, Q, 1);
  const pos = geo.attributes.position, cores = new Float32Array(pos.count * 3), cT = new THREE.Color(cTopo), cB = new THREE.Color(cBase), tmp = new THREE.Color();
  geo.computeBoundingBox(); const bb = geo.boundingBox;
  for(let i = 0; i < pos.count; i++){ const k = (pos.getY(i) - bb.min.y) / (bb.max.y - bb.min.y); tmp.lerpColors(cB, cT, THREE.MathUtils.clamp(k, 0, 1)); cores[i * 3] = tmp.r; cores[i * 3 + 1] = tmp.g; cores[i * 3 + 2] = tmp.b; }
  geo.setAttribute('color', new THREE.BufferAttribute(cores, 3));
  const topo = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 })); topo.castShadow = true; g.add(topo);
  let seed = 7; const rnd = function(){ seed = (seed * 16807) % 2147483647; return seed / 2147483647; };   // pintinhas sempre iguais
  const cp = [16249572, 15984320], up = new THREE.Vector3(0, 1, 0);
  for(let i = 0; i < n; i++){
    const K = 0.22 + rnd() * 0.95, O = rnd() * Math.PI * 2, G = E * (0.96 + rnd() * 0.08);
    const w = new THREE.Vector3(G * Math.sin(K) * Math.cos(O), G * Math.cos(K) * Q, G * Math.sin(K) * Math.sin(O));
    const P = new THREE.Vector3(Math.sin(K) * Math.cos(O), Math.cos(K) / Q, Math.sin(K) * Math.sin(O)).normalize(), f = 0.16 + rnd() * 0.17;
    const pinta = new THREE.Mesh(new THREE.SphereGeometry(f, 16, 12), new THREE.MeshStandardMaterial({ color: cp[i % 2], roughness: 0.85 }));
    pinta.scale.set(1, 0.38, 1); pinta.position.copy(w).addScaledVector(P, 0.015); pinta.quaternion.setFromUnitVectors(up, P); g.add(pinta);
  }
  return g;
}
//<<< FIM DO TRECHO ORIGINAL 10
//>>> TRECHO ORIGINAL 11
function hubLojaEmpurrarCaixas(caixas, px, pz, ra){   // PURA: leva (px,pz) para fora de caixas {cx,cz,hx,hz} e círculos {cx,cz,r} (raio do avatar = ra) → { x, z, tocou }
  let x = px, z = pz, tocou = false;
  for(let it = 0; it < 3; it++){
    let mexeu = false;
    for(let i = 0; i < caixas.length; i++){
      const c = caixas[i];
      if(c.r !== undefined){
        const dx = x - c.cx, dz = z - c.cz, d = Math.hypot(dx, dz), m = c.r + ra;
        if(d < m){ if(d > 1e-4){ x = c.cx + dx / d * m; z = c.cz + dz / d * m; } else { x = c.cx + m; } mexeu = true; tocou = true; }
        continue;
      }
      const ox = c.hx + ra - Math.abs(x - c.cx), oz = c.hz + ra - Math.abs(z - c.cz);
      if(ox > 0 && oz > 0){ if(ox < oz) x += (x >= c.cx ? 1 : -1) * ox; else z += (z >= c.cz ? 1 : -1) * oz; mexeu = true; tocou = true; }
    }
    if(!mexeu) break;
  }
  return { x: x, z: z, tocou: tocou };
}
//<<< FIM DO TRECHO ORIGINAL 11
//>>> TRECHO ORIGINAL 12
function ljxCapZona(d){ return (d.lugar === 'ilha' ? (d.ilhas ? d.ilhas.length : 1) * 2 : d.pos.length) * 9; }   // PURA: vagas da zona (9 por estante)
function ljxObstaculos(metade){   // PURA: caixas fixas da sala que nenhuma estante pode tocar (balcão em U, vasos da porta, mapa)
  const m = metade || 17, o = [{ cx: 0, cz: -m + 4.3, hx: 2.85, hz: 0.65 }];
  [-1, 1].forEach(function(s){ o.push({ cx: s * 2.6, cz: -m + 2.0, hx: 0.35, hz: 1.85 }); });
  [-3.6, 3.6].forEach(function(x){ o.push({ cx: x, cz: m - 1.2, hx: 0.5, hz: 0.5 }); });
  o.push({ cx: 5.4, cz: m - 4.6, hx: 1.4, hz: 0.25 });
  return o;
}
function ljxSobrepoe(a, b, folga){ const f = folga || 0; return Math.abs(a.cx - b.cx) < a.hx + b.hx - f && Math.abs(a.cz - b.cz) < a.hz + b.hz - f; }//<<< FIM DO TRECHO ORIGINAL 12
//>>> TRECHO ORIGINAL 13
function ljxTapFolga(){ return window.LOJA_EXPANSIVEL ? -0.1 : 0.4; }   // tapetes de zonas vizinhas não se sobrepõem (evita z-fighting) quando a loja é expansível
function ljxRetsZona(d){   // PURA: retângulos (tapete) da zona no mundo da sala → [{x0,x1,z0,z1,v}]
  const e = 16.9, r = [];
  if(d.lugar === 'ilha'){ (d.ilhas || [d.pos]).forEach(function(p){ r.push({ x0: p[0] - 2.4, x1: p[0] + 2.4, z0: p[1] - 2.3, z1: p[1] + 2.3, v: false }); }); return r; }
  const lo = Math.min.apply(null, d.pos) - 1.7, hi = Math.max.apply(null, d.pos) + 1.7;
  if(d.lugar === 'esq') r.push({ x0: -e - 0.1, x1: -e + 2.6, z0: lo, z1: hi, v: true });
  else if(d.lugar === 'dir') r.push({ x0: e - 2.6, x1: e + 0.1, z0: lo, z1: hi, v: true });
  else r.push({ x0: lo, x1: hi, z0: -e - 0.1, z1: -e + 2.6, v: false });
  return r;
}
//<<< FIM DO TRECHO ORIGINAL 13
//>>> TRECHO ORIGINAL 14
const LJX_SETORES = Object.freeze([
  { id: 'visual',       titulo: '🧑 Visual',                 zonas: ['personalizacao'] },
  { id: 'companheiros', titulo: '🐾 Companheiros',           zonas: ['nfts', 'animais'] },
  { id: 'mundo',        titulo: '🏡 Mundo e Construção',     zonas: ['construcoes', 'natureza', 'plantio', 'decorativos', 'portais'] },
  { id: 'combate',      titulo: '⚔️ Combate e Ferramentas',  zonas: ['armas', 'ferramentas', 'explosivos', 'classicos'] },
  { id: 'poderes',      titulo: '⚡ Poderes',                zonas: ['powerups'] }
]);
function ljxSetorDe(catId){ for(let i = 0; i < LJX_SETORES.length; i++){ if(LJX_SETORES[i].zonas.indexOf(catId) >= 0) return LJX_SETORES[i].id; } return 'outros'; }//<<< FIM DO TRECHO ORIGINAL 14
//>>> TRECHO ORIGINAL 15
const LJX_LUMI_FALAS = Object.freeze({
  entrada: 'Que loja linda! O Tobias sabe de tudo — fala com ele! ✨',
  visual: 'Ooh, roupas! Você vai ficar lindo! ✨',
  companheiros: 'Companheiros e bichinhos! Posso brincar com eles? 🐾',
  mundo: 'Aqui dá pra construir e plantar o seu mundo! 🏡',
  combate: 'Cuidado com as pontas, hein! Use com sabedoria. ⚔️',
  poderes: 'Poderes temporários! Quanta energia! ⚡'
});
const LJX_GUIA_ESTADO = { falas: 0, visita: 0, setoresDitos: {}, ultimaLumi: 0, dentro: false, erro: null };
function ljxGuiaZonaPerto(ax, az, zonas, maxR){   // PURA → { id, d } da zona mais próxima dentro de maxR | null
  let m = null; (zonas || []).forEach(function(z){ const d = Math.hypot(ax - z.cx, az - z.cz); if(d < Math.min(z.raio || maxR, maxR) && (!m || d < m.d)) m = { id: z.id, d: d }; }); return m;
}
//<<< FIM DO TRECHO ORIGINAL 15
//>>> TRECHO ORIGINAL 16
const LJX_USO_CURADO = Object.freeze({   // grupo representativo (8): texto tirado das descrições reais dos itens
  arma_espada:      { classe: 'corpo_a_corpo',    dica: 'Equilibrada: ótima para começar.' },
  arma_escudo:      { classe: 'defesa',           dica: 'Segure o botão (ou Z) para bloquear; toque rápido para golpear.' },
  arma_arco:        { classe: 'distancia',        dica: 'A flecha viaja pelo mundo e pode errar: mire com calma.' },
  arma_tridente:    { classe: 'corpo_a_corpo',    dica: 'Lendária: uma das armas corpo a corpo mais poderosas.' },
  arma_anti_dragao: { classe: 'corpo_a_corpo',    dica: 'A única arma que fere e afugenta os dragões da montanha.' },
  ferr_picareta:    { classe: 'ferramenta_mundo', dica: 'Equipe e aponte com a mira para minerar.' },
  ferr_machado:     { classe: 'ferramenta_mundo', dica: 'Corta árvores frutíferas do Pomar e serve contra Errantes.' },
  ferr_cajado:      { classe: 'magica',           dica: 'Poder à distância contra Errantes (tecla V), com recarga.' }
});
const LJX_USO_CLASSES = Object.freeze({ corpo_a_corpo: '⚔️ Corpo a corpo', distancia: '🏹 À distância', defesa: '🛡️ Defesa', magica: '🪄 Mágica', area: '💥 Área', ferramenta_mundo: '⛏️ Ferramenta do mundo', utilitario: '🧰 Utilitário' });
function ljxUsoDe(r){   // PURA → { classe, classeTitulo, comprimentoM, dica, alvo } | null (só armas e ferramentas "de uso")
  if(!r || (r.tipo !== 'arma' && r.tipo !== 'ferramenta')) return null;
  const cur = LJX_USO_CURADO[r.id], d = r.descricao || '', sub = r.subtipo || '';
  let classe = cur ? cur.classe : null;
  if(!classe){
    if(/^(arco|besta)$/.test(sub)) classe = 'distancia';
    else if(sub === 'escudo') classe = 'defesa';
    else if(/^(bomba|firewall)$/.test(sub)) classe = 'area';
    else if(sub === 'antivirus') classe = 'distancia';
    else if(/^(picareta|enxada|pa|marreta)$/.test(sub)) classe = 'ferramenta_mundo';
    else if(r.tipo === 'arma') classe = 'corpo_a_corpo';
    else classe = 'utilitario';
  }
  const m = /\((\d+(?:[.,]\d+)?)\s*m\b/.exec(d), comp = m ? parseFloat(m[1].replace(',', '.')) : null;   // "(1.2x0.6m)" não casa de propósito
  const a = /(Fake News|Malwares?|Phishing|Spam-bot|Errantes|drag[õo]es)/i.exec(d);
  let dica = cur ? cur.dica : null;
  if(!dica){   // resto: 1ª frase que NÃO é só aparência "(1.2m)"; se não houver, a primeira
    const fr = d.replace(/^\[[^\]]*\]\s*/, '').split(/(?<=[.!?])\s/), uso = fr.filter(function(x){ return !/\(\d[^)]*m\b/.test(x); })[0] || fr[0] || '';
    dica = uso.length > 110 ? uso.slice(0, 107).replace(/[\s—,;:-]*\S*$/, '').replace(/[\s—,;:-]+$/, '') + '…' : uso;
  }
  return { classe: classe, classeTitulo: LJX_USO_CLASSES[classe], comprimentoM: comp, dica: dica || null, alvo: a ? a[1] : null };
}
function ljxUsoLinha(u){   // PURA → "⚔️ Corpo a corpo · 1,2 m — dica"
  if(!u) return '';
  return u.classeTitulo + (u.comprimentoM ? ' · ' + String(u.comprimentoM).replace('.', ',') + ' m' : '') + (u.dica ? ' — ' + u.dica : '');
}
//<<< FIM DO TRECHO ORIGINAL 16
//>>> TRECHO ORIGINAL 17
const LJX_BOMBA_GRUPOS = Object.freeze({ explosivo: '💥 Explosivo', engenhoca: '⚙️ Engenhoca' });
const LJX_ENGENHOCA_CURADA = Object.freeze({   // texto tirado das descrições reais dos itens
  constr_trampolim: { dica: 'Pise sobre ele para ser lançado bem alto: ótimo para alcançar os cristais que flutuam nas alturas.' },
  portal_viagem:    { dica: 'Coloque onde quiser e dê um nome; ao atravessar o Portal do Topo da Montanha, você pode viajar até ele.' }
});
function ljxBombaDestaques(lista){   // PURA: lista [{id, dano, raioM, pavioS}] → { id: ['maior dano', ...] } (só comparações entre os próprios dados)
  const dest = {}; if(!lista || !lista.length) return dest;
  const add = function(id, t){ (dest[id] = dest[id] || []).push(t); };
  const mx = function(k){ return Math.max.apply(null, lista.map(function(x){ return x[k]; })); }, mn = function(k){ return Math.min.apply(null, lista.map(function(x){ return x[k]; })); };
  const dMax = mx('dano'), rMax = mx('raioM'), pMin = mn('pavioS'), pMax = mx('pavioS');
  lista.forEach(function(x){
    if(x.dano === dMax) add(x.id, 'maior dano');
    if(x.raioM === rMax) add(x.id, 'maior alcance');
    if(x.pavioS === pMin) add(x.id, 'pavio mais curto');
    if(x.pavioS === pMax) add(x.id, 'pavio mais longo');
  });
  return dest;
}
function ljxBombaDe(r, it, destaques){   // PURA → { grupo, grupoTitulo, dano, raioM, pavioS, destaques, dica } | null
  if(!r) return null;
  if(r.tipo === 'explosivo_decorativo'){
    const num = function(v){ return typeof v === 'number' && isFinite(v) && v > 0 ? v : null; };
    const dano = it ? num(it.danoExplosao) : null, raio = it ? num(it.raioExplosao) : null, pavio = it ? num(it.fusivelSegundos) : null;
    const dst = (destaques && destaques[r.id]) || [];
    const dica = (raio ? 'Afaste-se além de ' + String(raio).replace('.', ',') + ' m: a' : 'A') + ' explosão também atinge você.';
    return { grupo: 'explosivo', grupoTitulo: LJX_BOMBA_GRUPOS.explosivo, dano: dano, raioM: raio, pavioS: pavio, destaques: dst, dica: dica };
  }
  const cur = LJX_ENGENHOCA_CURADA[r.id];
  if(cur) return { grupo: 'engenhoca', grupoTitulo: LJX_BOMBA_GRUPOS.engenhoca, dano: null, raioM: null, pavioS: null, destaques: [], dica: cur.dica };
  return null;
}
function ljxBombaLinha(b){   // PURA → "💥 Explosivo · ⏱️ 3 s · 💢 8 de dano · ⭕ raio 4 m (maior dano) — dica"
  if(!b) return '';
  const p = [b.grupoTitulo];
  if(b.pavioS) p.push('⏱️ ' + String(b.pavioS).replace('.', ',') + ' s');
  if(b.dano) p.push('💢 ' + String(b.dano).replace('.', ',') + ' de dano');
  if(b.raioM) p.push('⭕ raio ' + String(b.raioM).replace('.', ',') + ' m');
  let s = p.join(' · ');
  if(b.destaques && b.destaques.length) s += ' (' + b.destaques.join(', ') + ')';
  return s + (b.dica ? ' — ' + b.dica : '');
}
//<<< FIM DO TRECHO ORIGINAL 17
//>>> TRECHO ORIGINAL 18
function ljxTransQtd(s, id){ return (s.inv || []).reduce(function(t, x){ return x && x.id === id ? t + (x.qtd || 0) : t; }, 0); }   // PURA
function ljxTransAvaliar(it, a, d, ok, emp){   // PURA → { ok:true } | { ok:false, motivo }
  if(!it || !a || !d) return { ok: false, motivo: 'dados ausentes' };
  const igual = a.estrelas === d.estrelas && JSON.stringify(a.comprados) === JSON.stringify(d.comprados) && JSON.stringify(a.inv) === JSON.stringify(d.inv);
  if(!ok) return igual ? { ok: true } : { ok: false, motivo: 'a compra falhou mas o estado mudou (efeito parcial)' };
  if(!(typeof d.estrelas === 'number' && isFinite(d.estrelas) && d.estrelas >= 0)) return { ok: false, motivo: 'saldo inválido depois da compra' };
  if(emp){ if(ljxTransQtd(d, it.id) !== ljxTransQtd(a, it.id) + 1) return { ok: false, motivo: 'pagou mas o item não chegou à mochila' }; }
  else if(a.comprados.indexOf(it.id) < 0 && d.comprados.indexOf(it.id) < 0) return { ok: false, motivo: 'pagou mas o item não foi registrado' };
  return { ok: true };
}
//<<< FIM DO TRECHO ORIGINAL 18
//>>> TRECHO ORIGINAL 19
function ljxArenaDist(ax, az, bx, bz){ return Math.sqrt((ax - bx) * (ax - bx) + (az - bz) * (az - bz)); }
function ljxArenaBombaSimular(plano, cx, cz, alvos, jx, jz){   // → { atingidos:[ids], dano, jogadorNoAlcance }  (todos dentro do raio levam o dano real; sem curva inventada)
  if(!plano || plano.tipo !== 'bomba') return { atingidos: [], dano: 0, jogadorNoAlcance: false };
  const at = []; (alvos || []).forEach(function(a){ if(ljxArenaDist(a.x, a.z, cx, cz) <= plano.raioM) at.push(a.id); });
  return { atingidos: at, dano: plano.dano, jogadorNoAlcance: ljxArenaDist(jx, jz, cx, cz) <= plano.raioM };
}
function ljxArenaMult(poder, alvo, agoraS){   // PURA: produto dos multiplicadores reais do poder para o `alvo` ('velocidade'|'salto'), 1 se expirou
  if(!poder || !(agoraS < poder.fimS)) return 1;
  let m = 1; (poder.efeitos || []).forEach(function(e){ if(e.alvo === alvo && e.mult > 0) m *= e.mult; }); return m;
}
function ljxArenaClamp(x, z, r){ const d = Math.sqrt(x * x + z * z); if(d <= r || d === 0) return { x: x, z: z }; return { x: x / d * r, z: z / d * r }; }
function ljxArenaPodeEntrar(c){   // PURA → { ok, motivo }
  if(!c || !c.flag) return { ok: false, motivo: 'flag_off' };
  if(!c.plano) return { ok: false, motivo: 'sem_plano' };
  if(c.dentro) return { ok: false, motivo: 'ja_dentro' };
  if(c.mundo !== 'hub') return { ok: false, motivo: 'fora_do_hub' };
  if(c.transicao) return { ok: false, motivo: 'transicao' };
  return { ok: true, motivo: 'ok' };
}
//<<< FIM DO TRECHO ORIGINAL 19
//>>> TRECHO ORIGINAL 20
const CHX_CFG = { ligado: true, exigeExausto: false, danoGelo: 1, tetoBombaFracHp: 1 / 3, fracDanoNpc: 0.5, margemInvestidaNpc: 0.6,
  raioMedo: 22, raioFugaForcadaCorajoso: 10, fatorSegura: 1.5, duracaoMaxFuga: 8, cooldownMedo: 20, intervaloMedo: 0.5, raioPerigoFlor: 16, corajosos: true };
const CHX = { emAtirar: false, danoArma: 0, acum: 0, emMedo: new Set(), erro: null, instalados: [],
  stats: { golpes: 0, fogo: 0, gelo: 0, arma: 0, distancia: 0, flecha: 0, bomba: 0, florNpc: 0, npcsFeridos: 0, medo: 0, fugasCasa: 0, fugasCorrendo: 0, observando: 0, florTiros: 0, erros: 0 } };
//<<< FIM DO TRECHO ORIGINAL 20
//>>> TRECHO ORIGINAL 21
function ljnEscolherItem(moedas, catalogo, rnd){   // PURA → arma que o NPC consegue pagar | null
  const L = (catalogo || []).filter(function(i){ return i && i.tipo === 'arma' && (i.preco || 0) > 0 && i.preco <= moedas; });
  if(!L.length) return null; const r = typeof rnd === 'number' ? rnd : Math.random(); return L[Math.min(L.length - 1, Math.floor(Math.max(0, Math.min(0.999999, r)) * L.length))];
}
function ljnPosicaoFila(Q){ return (Q.atendendo ? 1 : 0) + Q.fila.length; }   // PURA: quantos há na frente de quem chegar agora
function ljnEntrarFila(Q, tkt){ Q.fila.push(tkt); return ljnPosicaoFila(Q); }   // → posição (1 = próximo a ser chamado se ninguém atendendo; conta o atendimento atual)
function ljnAvancarFila(Q){ if(Q.atendendo || !Q.fila.length) return null; Q.atendendo = Q.fila.shift(); return Q.atendendo; }   // PURA: chama o próximo (um por vez)
function ljnTemAvatarNaFila(Q){ return Q.fila.some(function(t){ return t.tipo === 'avatar'; }); }
function ljnRemoverAvatar(Q){ const n = Q.fila.length; Q.fila = Q.fila.filter(function(t){ return t.tipo !== 'avatar'; }); return n - Q.fila.length; }
//<<< FIM DO TRECHO ORIGINAL 21
//>>> TRECHO ORIGINAL 22
function lj5Alvo(tipo, e){   // normaliza maligno/errante → { tipo, e, hp, hpMax, pos } | null
  try{
    if(!e || !e.obj || !e.obj.position) return null;
    if(tipo === 'maligno'){ const ia = e.ia; if(!ia || ia._removido || !(ia.hp > 0)) return null; return { tipo: tipo, e: e, hp: ia.hp, hpMax: ia.hpMax || ia.hp, pos: e.obj.position }; }
    if(!(e.hp > 0)) return null; return { tipo: 'errante', e: e, hp: e.hp, hpMax: e.hpMax || e.hp, pos: e.obj.position };
  }catch(_){ return null; }
}
function lj5MaisPerto(x, z, alvos, raio){ let melhor = null, menor = raio; for(const a of alvos){ if(!a) continue; const d = Math.hypot(a.pos.x - x, a.pos.z - z); if(d <= menor){ menor = d; melhor = a; } } return melhor; }//<<< FIM DO TRECHO ORIGINAL 22
//>>> TRECHO ORIGINAL 23
const CH6_CFG = { ligado: true,
  npc: { limiar: 4, decaiPorS: 0.3, duracao: 4, imuneS: 8, pesoArma: 1, pesoFlor: 2 },
  serp: { hp: 24, renasceS: 180, invulS: 0.25, danoFogo: 2, danoGelo: 1, tetoBombaFrac: 1 / 3,
    limiar: 6, decaiPorS: 0.8, duracao: 4, imuneS: 6, pesoGolpe: 1, pesoPesado: 2, pesoFogo: 2, pesoGelo: 1, pesoFlecha: 1, pesoBomba: 3,
    alcanceMelee: 2.5, folgaMelee: 0.6, margemCorpo: 0.35, bandaY: 4.4,
    raioNpcAlvo: 11, intervaloBusca: 0.4, alcanceNpc: 2.0, alcancePescocoNpc: 1.2, dzNpc: 2.6, fracDanoNpc: 0.5, maxNpcsPorGolpe: 4 } };
const CH6 = { instalados: [], erro: null, pressao: {}, buscaT: 0,
  serp: { hp: 24, hpMax: 24, derrotada: false, renasceEm: 0, atordoadaAte: 0, forcadoAnt: null, invulAte: 0, pressao: { v: 0, t: 0, imuneAte: 0 }, alvoNpc: null, swap: null,
    golpe: { viu: false, tentou: false }, derrotas: 0 },
  stats: { pressoes: 0, atordoados: 0, serpFerida: 0, serpAtordoada: 0, npcsFeridosSerp: 0, erros: 0 } };
//<<< FIM DO TRECHO ORIGINAL 23
//>>> TRECHO ORIGINAL 24
function ch6Pressao(p, agora, peso, C){   // PURA → { v, t, imuneAte, atordoou }: soma `peso`, com decaimento no tempo; ao atingir o limiar → atordoou (zera e fica imune duracao + imuneS)
  p = p || {}; const v0 = Math.max(0, (+p.v || 0) - C.decaiPorS * Math.max(0, agora - (+p.t || 0)));
  const r = { v: v0, t: agora, imuneAte: +p.imuneAte || 0, atordoou: false };
  if(agora < r.imuneAte){ r.v = 0; return r; }   // imune: não acumula
  r.v = v0 + Math.max(0, +peso || 0);
  if(r.v >= C.limiar){ r.v = 0; r.atordoou = true; r.imuneAte = agora + C.duracao + C.imuneS; }
  return r;
}
function ch6DanoSerp(s, dano, agora, C){   // PURA sobre { hp, derrotada, invulAte } → { acertou, motivo, hp, derrotado }
  const r = { acertou: false, motivo: null, hp: s.hp, derrotado: false };
  if(s.derrotada || !(s.hp > 0)){ r.motivo = 'derrotada'; return r; }
  if(agora < s.invulAte){ r.motivo = 'invulneravel'; return r; }
  const d = Math.max(1, Math.floor(+dano || 1)); s.hp = Math.max(0, s.hp - d); s.invulAte = agora + C.invulS; r.acertou = true; r.hp = s.hp;
  if(s.hp <= 0){ s.derrotada = true; r.derrotado = true; }
  return r;
}
function ch6SerpAlvoVAtordoada(){ return { altura: 0.12, cur: 0, ale: 0, cap: 0, rai: 0, fel: 0, son: 0 }; }//<<< FIM DO TRECHO ORIGINAL 24
//>>> TRECHO ORIGINAL 25
const HUB_CA_K = (function(){ try{ const m = /[?&]centralK=([0-9.]+)/.exec(location.search); const v = m ? parseFloat(m[1]) : 2; return (v >= 1 && v <= 3) ? v : 2; }catch(e){ return 2; } })();   // PLAT-13v: Central 2× (?centralK=1 volta ao original)
const HUB_CA_CFG = Object.freeze({
  seed: 9137, escala: 1.25 * HUB_CA_K, raioPegada: (function(){ try{ const m = /[?&]centralR=([0-9.]+)/.exec(location.search); return m ? parseFloat(m[1]) : 4.5 * HUB_CA_K; }catch(e){ return 4.5 * HUB_CA_K; } })(), raioRua: (function(){ try{ const m = /[?&]centralRua=([0-9.]+)/.exec(location.search); return m ? parseFloat(m[1]) : 4.25 * HUB_CA_K; }catch(e){ return 4.25 * HUB_CA_K; } })(), raioLimpeza: 9 * HUB_CA_K, distPorta: 6.2 * HUB_CA_K, variacaoMax: (function(){ try{ const m = /[?&]centralVar=([0-9.]+)/.exec(location.search); return m ? parseFloat(m[1]) : 1.1 * HUB_CA_K; }catch(e){ return 1.1 * HUB_CA_K; } })(), distMinPraca: 16 + 5.4 * (HUB_CA_K - 1), margemRua: 0.8, distMinEntidade: 11 + 5.4 * (HUB_CA_K - 1), distMinLoja: 24 + 10 * (HUB_CA_K - 1), orcamentoTris: 6000,
  candidatos: Object.freeze([[28, -1], [29, -1], [27, -1], [30, -2], [31, -2], [26, 0], [32, -2], [34, -4]].map(function(c){ return Object.freeze(c); })),
  arco: Object.freeze({ raios: Object.freeze([26, 28, 30, 32, 34, 36, 38, 40, 44, 48, 52, 56, 60, 66, 72]), passoGraus: 10 }),
  circulos: Object.freeze({ xs: Object.freeze([-2.5, -0.85, 0.85, 2.5]), zs: Object.freeze([-1.5, 0.1, 1.7]), raio: 1.35 }),   // referencial da casa, ANTES da escala (+z = porta)
  cores: Object.freeze({ pedra: 0x9C8B6E, madeiraTex: '#C9955B', veio: '#8A5A34', poste: 0x7A5230, telhado: 0x2E6FB7, cumeeira: 0xF2B84B, porta: 0x6E3B1F, batente: 0xB98A55, vao: 0x2A1A0E, vidro: 0xFFD76A, degrau: 0xB8A27A, ouro: 0xF2B84B })
});
const HUB_CA_EST = { ligado: true, construida: false, motivo: null, tentativas: 0, grupo: null, pivo: null, marca: null, marcaY: 0, t: 0, x: null, z: null, y: null, rotY: null, portaX: null, portaZ: null, origem: null, variacao: null, lote: null, recursosLimpos: 0, tris: -1, circulos: null, rejeitados: [] };
function hubCaOrdemAngulos(passo){ const r = [0]; for(let a = passo; a <= 180; a += passo){ r.push(a); if(a < 180) r.push(-a); } return r; }   // PURA: 0 (leste), ±passo, ±2·passo… até 180 (oeste)
function hubCaParaMundo(L, ry, lx, lz){ const s = Math.sin(ry), c = Math.cos(ry); return { x: L.x + lx * c + lz * s, z: L.z - lx * s + lz * c }; }   // PURA: referencial da casa → mundo (mesma fórmula da loja)
function hubCaCirculosMundo(L, ry, esc){ const K = HUB_CA_CFG.circulos, r = []; for(const lz of K.zs) for(const lx of K.xs){ const p = hubCaParaMundo(L, ry, lx * esc, lz * esc); r.push({ x: p.x, z: p.z, r: K.raio * esc }); } return r; }//<<< FIM DO TRECHO ORIGINAL 25
//>>> TRECHO ORIGINAL 26
const HUB_CA_FALAS = Object.freeze({
  primeira: 'Olá! Eu sou a Aurora, a coruja guia da Central de Aventuras. É aqui que as missões do HUB se encontram!',
  volta: 'Que bom ver você de novo! Pronto para mais uma aventura?',
  dicas: Object.freeze([
    'Aquele é o Quadro de Aventuras, na parede: ele mostra as suas missões.',
    'Suas missões também ficam no botão 📜, se você preferir.',
    'Toda grande aventura começa com um passo. Explore, aprenda e ajude os outros!',
    'Volte sempre! Novas missões chegam com o tempo.'
  ])
});
//<<< FIM DO TRECHO ORIGINAL 26
//>>> TRECHO ORIGINAL 27
function hubCaAurora(){   // personagem-coruja → { grupo, asa }
  const G = new THREE.Group(), mat = function(c, r){ return new THREE.MeshStandardMaterial({ color: c, roughness: r }); };
  const pena = mat(0x8A6A4A, 0.9), barriga = mat(0xF1E4C8, 0.9), bico = mat(0xF2B84B, 0.6), azul = mat(0x2E6FB7, 0.8);
  const corpo = new THREE.Mesh(new THREE.SphereGeometry(0.46, 24, 18), pena); corpo.scale.set(1, 1.2, 0.95); corpo.position.y = 0.62; corpo.castShadow = true; G.add(corpo);
  const bar = new THREE.Mesh(new THREE.SphereGeometry(0.33, 20, 14), barriga); bar.scale.set(1, 1.15, 0.6); bar.position.set(0, 0.55, 0.28); G.add(bar);
  const cab = new THREE.Mesh(new THREE.SphereGeometry(0.4, 24, 18), pena); cab.scale.set(1.1, 0.9, 1); cab.position.y = 1.2; cab.castShadow = true; G.add(cab);
  [-1, 1].forEach(function(w){
    const ol = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), barriga); ol.position.set(w * 0.19, 1.25, 0.3); G.add(ol);
    const pu = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), mat(0x2A1F18, 0.3)); pu.position.set(w * 0.19, 1.25, 0.43); G.add(pu);
    const br = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff })); br.position.set(w * 0.19 + 0.03, 1.29, 0.5); G.add(br);
    const tufo = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.28, 8), pena); tufo.position.set(w * 0.3, 1.58, 0.02); tufo.rotation.z = -w * 0.35; G.add(tufo);
    const pe = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.2, 8), bico); pe.position.set(w * 0.18, 0.1, 0.1); G.add(pe);
  });
  const bc = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.2, 8), bico); bc.position.set(0, 1.14, 0.47); bc.rotation.x = Math.PI / 2; G.add(bc);
  const asas = [];
  [-1, 1].forEach(function(w){ const pv = new THREE.Group(); pv.position.set(w * 0.46, 0.85, 0); const a = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), pena); a.scale.set(0.5, 1.6, 0.9); a.position.y = -0.3; a.castShadow = true; pv.add(a); G.add(pv); asas.push(pv); });
  const cach = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.1, 16), azul); cach.position.y = 0.98; G.add(cach);   // cachecol azul da Central
  return { grupo: G, asa: asas[1] };
}
//<<< FIM DO TRECHO ORIGINAL 27
//>>> TRECHO ORIGINAL 28
const HUB_CA_ICONES_TIPO = Object.freeze({ visitar: '🚪', explorar: '🧭', colocar: '🏗️', comprar: '🛒', comprar_qualquer: '🪙', derrotar: '⚔️' });
function hubCaEstadoMissao(prog){   // PURA: 'coletar' | 'andamento' | 'nova' | 'coletada'
  if(!prog) return 'nova';
  if(prog.concluida && prog.coletada) return 'coletada';
  if(prog.concluida) return 'coletar';
  return (prog.progresso > 0) ? 'andamento' : 'nova';
}
function hubCaSelecionarCartazes(defs, missoes, max){   // PURA → [{ id, titulo, estado, progresso, meta, valor, zonaId, tipo }] (até max, na ordem de prioridade)
  if(!Array.isArray(defs)) return [];
  const g = { coletar: [], andamento: [], nova: [], coletada: [] };
  defs.forEach(function(d){
    if(!d || !d.id) return;
    const p = missoes && missoes[d.id], e = hubCaEstadoMissao(p), meta = Math.max(1, +d.meta || 1);
    g[e].push({ id: d.id, titulo: String(d.titulo || d.id), estado: e, progresso: Math.max(0, Math.min(meta, p ? (+p.progresso || 0) : 0)), meta: meta, valor: (d.recompensa && +d.recompensa.valor) || 0, zonaId: d.zonaId || null, tipo: d.tipo || null });
  });
  const novas = [], vistas = {}, resto = [];   // 1ª passada: uma por zona; 2ª: o restante
  g.nova.forEach(function(c){ if(!vistas[c.zonaId]){ vistas[c.zonaId] = true; novas.push(c); } else resto.push(c); });
  return g.coletar.concat(g.andamento, novas, resto, g.coletada).slice(0, Math.max(0, max | 0));
}
function hubCaResumoMissoes(defs, missoes){   // PURA → { total, concluidas, coletadas, pendentes }
  const r = { total: 0, concluidas: 0, coletadas: 0, pendentes: 0 };
  if(!Array.isArray(defs)) return r;
  defs.forEach(function(d){ if(!d || !d.id) return; r.total++; const p = missoes && missoes[d.id]; if(p && p.concluida){ r.concluidas++; if(p.coletada) r.coletadas++; else r.pendentes++; } });
  return r;
}
function hubCaQuebrar(texto, maxW, medir, maxLinhas){   // PURA: quebra por palavras em até maxLinhas; a última leva "…" se faltar espaço
  const pal = String(texto || '').split(/\s+/).filter(Boolean), linhas = []; let atual = '';
  for(let i = 0; i < pal.length; i++){
    const t = atual ? atual + ' ' + pal[i] : pal[i];
    if(medir(t) <= maxW || !atual){ atual = t; } else { linhas.push(atual); atual = pal[i]; }
  }
  if(atual) linhas.push(atual);
  if(linhas.length > maxLinhas){ linhas.length = maxLinhas; let u = linhas[maxLinhas - 1]; while(u.length > 1 && medir(u + '…') > maxW) u = u.slice(0, -1); linhas[maxLinhas - 1] = u + '…'; }
  return linhas.map(function(l){ let u = l; if(medir(u) > maxW){ while(u.length > 1 && medir(u + '…') > maxW) u = u.slice(0, -1); u += '…'; } return u; });
}
//<<< FIM DO TRECHO ORIGINAL 28
//>>> TRECHO ORIGINAL 29
function hubLeoContorno(a, b){   // contorna a lona (círculo R≈5.2) quando o trecho a→b a atravessaria
  const R = 5.2, dx = b.x - a.x, dz = b.z - a.z, l2 = dx * dx + dz * dz || 1e-6;
  let t = -(a.x * dx + a.z * dz) / l2; t = Math.max(0, Math.min(1, t));
  const px = a.x + dx * t, pz = a.z + dz * t;
  if(Math.hypot(px, pz) >= R || Math.hypot(a.x, a.z) < R - 0.2 || Math.hypot(b.x, b.z) < R - 0.2) return [];
  let mx = a.x + b.x, mz = a.z + b.z, ml = Math.hypot(mx, mz);
  if(ml < 0.5){ mx = -a.z; mz = a.x; ml = Math.hypot(mx, mz) || 1; }
  return [{ x: mx / ml * (R + 1.0), z: mz / ml * (R + 1.0), d: false }];
}
function hubLeoCaminho(a, dentroA, b, dentroB){   // → [{x,z,d}] local (d = dentro da tenda)
  const fora = { x: 0.2, z: 6.0, d: false }, meio = { x: 0.2, z: 4.4, d: true }, dentro = { x: 0.2, z: 3.2, d: true }, pts = [];
  if(dentroA === dentroB){
    if(!dentroA) hubLeoContorno(a, b).forEach(function(p){ pts.push(p); });
    pts.push({ x: b.x, z: b.z, d: dentroB });
  }else if(dentroB){
    hubLeoContorno(a, fora).forEach(function(p){ pts.push(p); }); pts.push(fora, meio, dentro, { x: b.x, z: b.z, d: true });
  }else{
    pts.push(dentro, meio, fora); hubLeoContorno(fora, b).forEach(function(p){ pts.push(p); }); pts.push({ x: b.x, z: b.z, d: false });
  }
  return pts;
}
// ---- o que o Léo sabe fazer ----
const HUB_LEO_ACOES = {
  mesa:      { est: [2.25, 5.3], dentro: false, secs: 4,  txt: 'Olha o que eu achei na mesa!', pose: 'mostrar' },
  barril:    { est: [6.6, 1.3],  dentro: false, secs: 3.5, txt: 'Hmm, que sede!', pose: 'beber' },
  roda:      { est: [4.0, 3.5],  dentro: false, secs: 4,  txt: 'Essa roda gira que é uma beleza!', pose: 'girar', fx: 'roda' },
  pipoca:    { est: null,        dentro: false, secs: 4,  txt: 'Pipoca, vem comer!', pose: 'agachar', fx: 'galinha' },
  mar:       { est: [0.3, 9.6],  dentro: false, secs: 5,  txt: 'Será que hoje tem peixe grande?', pose: 'olhar' },
  ler:       { est: [-0.2, 1.9], dentro: true,  secs: 6,  txt: 'Esse livro é muito bom!', pose: 'ler' },
  lamparina: { est: [0.9, 0.9],  dentro: true,  secs: 3.5, txt: 'Agora a casa ficou quentinha!', pose: 'olhar', fx: 'lamp' },
  dormir:    { est: [-2.15, -0.6], dentro: true, secs: 1e9, txt: '', pose: 'dormir' }
};
//<<< FIM DO TRECHO ORIGINAL 29
//>>> TRECHO ORIGINAL 30
function hubLeoDecidir(b, ctx){
  const cand = [], add = function(k, s){ cand.push({ k: k, s: s * (0.7 + Math.random() * 0.6) * (k === b.ultimaAcao ? 0.15 : 1) }); };
  add('mesa', 1.0 + b.curiosidade * 0.8); add('barril', 0.8 + (1 - b.energia) * 0.8); add('roda', 0.8 + b.curiosidade * 0.6);
  add('pipoca', 1.1 + ((ctx.hora > 16 || ctx.hora < 9) ? 0.5 : 0)); add('mar', 0.7 + ((b.familia.estado !== 'em_casa') ? 1.2 : 0));
  add('ler', 0.6 + (1 - b.energia) * 0.9 + (ctx.noite ? 0.6 : 0)); add('lamparina', ctx.escurecendo ? 2.2 : 0.15);
  cand.sort(function(x, y){ return y.s - x.s; }); return cand[0].k;
}
//<<< FIM DO TRECHO ORIGINAL 30
//>>> TRECHO ORIGINAL 31
function hubCaCoopRecompensaDisponivel(est, jogadorId){   // PURA: concluída, o jogador contribuiu e ainda não coletou
  return !!(est && est.estado === 'concluida' && typeof jogadorId === 'string' && (est.contrib[jogadorId] || 0) > 0 && !est.coletou[jogadorId]);
}
function hubCaCoopMarcarColetada(est, jogadorId){   // PURA → novo estado (ou o mesmo se não havia o que coletar)
  if(!hubCaCoopRecompensaDisponivel(est, jogadorId)) return est;
  const c = Object.assign({}, est.coletou); c[jogadorId] = true; return Object.assign({}, est, { coletou: c });
}
//<<< FIM DO TRECHO ORIGINAL 31
//>>> TRECHO ORIGINAL 32
function hubCaPaginaDe(agoraMs, t0Ms, total, porPag, trocaMs){   // PURA → { pagina, paginas }
  const np = Math.max(1, Math.ceil((+total || 0) / Math.max(1, porPag)));
  if(np === 1 || !Number.isFinite(agoraMs) || !Number.isFinite(t0Ms)) return { pagina: 0, paginas: np };
  return { pagina: Math.floor(Math.max(0, agoraMs - t0Ms) / Math.max(1, trocaMs)) % np, paginas: np };
}
function hubCaAgoraPg(){ return (typeof window.hubCaAgoraTeste === 'function') ? window.hubCaAgoraTeste() : Date.now(); }
//<<< FIM DO TRECHO ORIGINAL 32
//>>> TRECHO ORIGINAL 33
const HUB_CV = Object.freeze({ maxAtores: 3, intervaloMin: 10, intervaloMax: 22, velFora: 2.6, velDentro: 2.3, distAtiva: 110, distSpawnMin: 16, leituraMin: 5, leituraMax: 8.5, afixarDur: 2.4, escalaNPC: 1.35, slots: 16, notasIniciais: 7, balaoSeg: 5, extSpawnExtra: 9 });
const HUB_CV_PAPEL = [0xFFF1B8, 0xCFE8FF, 0xFFD3DC, 0xD6F5C9, 0xFFE0B0];
const HUB_CV_TITULOS = Object.freeze(['Ajudar na biblioteca da praça', 'Coletar 5 madeiras para a ponte', 'Levar um recado ao Musguito', 'Achar o cristal perdido', 'Resolver o enigma do portão', 'Plantar 3 mudas no jardim', 'Organizar as moedas da feira', 'Consertar o farol azul', 'Entregar o pacote ao professor', 'Mapear a trilha das flores', 'Criar uma senha forte', 'Programar o robô da escola', 'Identificar uma notícia falsa', 'Trocar fibras por cristais', 'Pintar a placa da escola', 'Guiar o visitante perdido', 'Respeitar o direito autoral', 'Desenhar o mapa do vale', 'Montar uma rota segura', 'Calcular o troco da feira', 'Cuidar dos cogumelos azuis', 'Citar a fonte de uma imagem', 'Usar a internet com segurança', 'Ensinar um vizinho a usar o app']);
const HUB_CV_LOOKS = Object.freeze([
  { pele: 0xE0B48C, roupa: 0x2E6FB7, calca: 0x3A3A55, cabelo: 0x3B2416, chapeu: 0 }, { pele: 0x8D5A3C, roupa: 0xB84A4A, calca: 0x2F2F2F, cabelo: 0x161212, chapeu: 1 },
  { pele: 0xF1C9A5, roupa: 0x3E8E4A, calca: 0x5A4632, cabelo: 0xC9892E, chapeu: 0 }, { pele: 0x6B4429, roupa: 0xE0A92E, calca: 0x3B3B6B, cabelo: 0x0F0A08, chapeu: 2 },
  { pele: 0xD9A27A, roupa: 0x7B4BB5, calca: 0x2A3A4A, cabelo: 0x5A2E1A, chapeu: 0 }, { pele: 0xB57A52, roupa: 0x2A9D9D, calca: 0x4A3A2A, cabelo: 0x222222, chapeu: 1 }
]);
const HUB_CV_EST = { ligado: true, moveis: true, npcs: true, tUlt: 0, tSpawn: 6, atores: [], notas: [], visitas: 0, fixadas: 0, pegas: 0, erro: null, int: null, seq: 0, ultimaNota: null, montagens: 0, lookIdx: 0 };
//<<< FIM DO TRECHO ORIGINAL 33
//>>> TRECHO ORIGINAL 34
function hubCvCaminho(pts){   // → { pts, cum, total } (pts = [{x,z}])
  const cum = [0]; for(let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z));
  return { pts: pts, cum: cum, total: cum[cum.length - 1] };
}
function hubCvPontoEm(cam, d){   // → { x, z, ang } (ang = direção do movimento, 0 = +z)
  const n = cam.pts.length; if(n === 1) return { x: cam.pts[0].x, z: cam.pts[0].z, ang: 0 };
  const dd = Math.max(0, Math.min(cam.total, d)); let i = 1; while(i < n - 1 && cam.cum[i] < dd) i++;
  const a = cam.pts[i - 1], b = cam.pts[i], seg = cam.cum[i] - cam.cum[i - 1], t = seg > 1e-6 ? (dd - cam.cum[i - 1]) / seg : 1;
  return { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, ang: Math.atan2(b.x - a.x, b.z - a.z) };
}
function hubCvSlotPos(i, lado){   // posição (z,y) do recado nº i (0..15) nas faixas laterais do quadro; referencial da sala. Colunas z=±5,±5,9; linhas y=1,8..5,4
  const col = i % 4, lin = Math.floor(i / 4), zs = [-5.9, -5.0, 5.0, 5.9], ys = [1.8, 3.0, 4.2, 5.4];
  return { x: -lado / 2 + 0.17, y: ys[lin % 4], z: zs[col] };
}
//<<< FIM DO TRECHO ORIGINAL 34
//>>> TRECHO ORIGINAL 35
function hubCvAnimar(g, a, dt){   // pose por estado; só rotações (barato)
  const v = g.userData.v; if(!v) return; v.ph += dt * (a.andando ? 7.5 : 1.5);
  const s = a.andando ? Math.sin(v.ph) : 0, sw = a.andando ? 0.6 : 0;
  v.pernas[0].rotation.x = s * sw; v.pernas[1].rotation.x = -s * sw;
  v.bracos[0].rotation.x = -s * sw * 0.8; v.bracos[1].rotation.x = a.fase === 'afixar' ? -2.4 + Math.sin(v.ph * 4) * 0.25 : (a.fase === 'ler' && a.papel === 'leitor' ? -1.25 + Math.sin(v.ph) * 0.05 : s * sw * 0.8);
  v.cabeca.rotation.x = a.fase === 'ler' ? -0.18 + Math.sin(v.ph * 0.7) * 0.06 : 0; v.cabeca.rotation.y = a.fase === 'ler' ? Math.sin(v.ph * 0.5) * 0.35 : 0;
  g.position.y += a.andando ? Math.abs(Math.sin(v.ph)) * 0.04 : 0;
  v.rolo.visible = !!a.rolo;
}
//<<< FIM DO TRECHO ORIGINAL 35
//>>> TRECHO ORIGINAL 36
function hubCvMapaTex(){
  const c = document.createElement('canvas'); c.width = 256; c.height = 160; const x = c.getContext('2d');
  x.fillStyle = '#E9D5A1'; x.fillRect(0, 0, 256, 160); x.strokeStyle = '#8A5A34'; x.lineWidth = 6; x.strokeRect(3, 3, 250, 154);
  x.fillStyle = '#8FC28A'; x.beginPath(); x.moveTo(30, 120); x.quadraticCurveTo(60, 40, 120, 60); x.quadraticCurveTo(190, 30, 226, 90); x.quadraticCurveTo(200, 140, 130, 128); x.quadraticCurveTo(70, 145, 30, 120); x.fill();
  x.fillStyle = '#7FB3E0'; x.beginPath(); x.ellipse(150, 92, 22, 12, 0.3, 0, Math.PI * 2); x.fill();
  x.strokeStyle = '#7A4A2A'; x.setLineDash([6, 5]); x.lineWidth = 3; x.beginPath(); x.moveTo(50, 118); x.quadraticCurveTo(90, 70, 130, 70); x.quadraticCurveTo(170, 60, 205, 90); x.stroke(); x.setLineDash([]);
  x.strokeStyle = '#B22'; x.lineWidth = 5; x.beginPath(); x.moveTo(196, 80); x.lineTo(212, 98); x.moveTo(212, 80); x.lineTo(196, 98); x.stroke();
  x.fillStyle = '#4A3322'; x.font = 'bold 18px sans-serif'; x.textAlign = 'center'; x.fillText('Mapa do Vale', 128, 22);
  const t = new THREE.CanvasTexture(c); if(THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace; return t;
}
function hubCvNotaTex(){
  const c = document.createElement('canvas'); c.width = 128; c.height = 160; const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, 128, 160); x.fillStyle = '#6a5a44'; x.fillRect(14, 18, 70, 9); x.fillStyle = '#9b8c75'; for(let i = 0; i < 6; i++) x.fillRect(14, 44 + i * 16, 100 - (i % 3) * 18, 5);
  x.fillStyle = '#D9A21E'; x.beginPath(); for(let i = 0; i < 10; i++){ const an = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 6 : 13; const px = 104 + Math.cos(an) * r, py = 26 + Math.sin(an) * r; if(i === 0) x.moveTo(px, py); else x.lineTo(px, py); } x.fill();
  const t = new THREE.CanvasTexture(c); if(THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace; return t;
}
//<<< FIM DO TRECHO ORIGINAL 36
//>>> TRECHO ORIGINAL 37
function hubMqFaseAtiva(o){ return !!o && (o.fase === 'inicio' || o.fase === 'micro' || o.fase === 'chefe') && !!o.instrucao; }
function hubMqLinhaHud(o){ const p = (o.progresso && o.progresso.meta > 1) ? ' (' + o.progresso.atual + '/' + o.progresso.meta + ')' : ''; return '🌅 ' + o.instrucao + p; }
function hubMqComporHud(prev, o){   // PURA: texto do HUD dado o texto anterior (cadeia original+E6) e o objetivo da campanha
  if(!hubMqFaseAtiva(o) && !(o && o.fase === 'aguardando' && o.instrucao)) return prev;
  const linha = hubMqLinhaHud(o);
  if(typeof prev !== 'string' || prev === '') return linha;
  if(prev.indexOf('🎁') === 0) return prev;
  if(prev.indexOf('📌') === 0){ const i = prev.indexOf('  ·  🧩'); return (i >= 0 ? prev.slice(0, i) : prev) + '  ·  ' + linha; }
  return linha;
}
function hubMqDecidirCartao(E, o, pode, vr, agora){   // PURA (muta E): → 'nada' | 'cartao' | 'toast'
  if(!hubMqFaseAtiva(o)) return 'nada';
  if(o.chave !== E.ultimaChave){
    E.ultimaChave = o.chave;
    if(!E.baseOk){ E.baseOk = true; if(o.fase !== 'inicio'){ E.visto[o.chave] = true; return 'nada'; } }
    if(!E.visto[o.chave]) E.pendente = o.chave;
  }
  if(E.pendente === o.chave && pode === true && (agora - E.tUltimo) >= E.minIntervaloMs){ E.visto[o.chave] = true; E.pendente = null; E.tUltimo = agora; return vr ? 'toast' : 'cartao'; }
  return 'nada';
}
function hubMqCartaoCss(){
  if(document.getElementById('mq-cartao-css')) return;
  const st = document.createElement('style'); st.id = 'mq-cartao-css';
  st.textContent = '#mq-cartao{position:fixed;left:50%;transform:translateX(-50%);z-index:21;width:min(360px,86vw);max-height:18vh;overflow:hidden;box-sizing:border-box;padding:8px 12px 10px;border-radius:16px;border:3px solid #fff;background:linear-gradient(135deg,#ff9f1c,#ff5d8f 60%,#7b5cff);color:#fff;text-align:center;font-family:Nunito,Arial,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.35);pointer-events:none;display:none}'
    + '#mq-cartao.mq-on{display:block}#mq-cartao .mq-t{font-weight:900;font-size:clamp(13px,3.6vw,17px);letter-spacing:.06em;text-shadow:0 2px 0 rgba(0,0,0,.3)}#mq-cartao .mq-i{font-size:clamp(14px,4vw,18px);font-weight:800;line-height:1.2;margin-top:4px;text-shadow:0 1px 0 rgba(0,0,0,.35)}'
    + '#mq-cartao .mq-b{height:7px;border-radius:5px;background:rgba(0,0,0,.28);margin-top:7px;overflow:hidden}#mq-cartao .mq-b i{display:block;height:100%;background:#fff;border-radius:5px}'
    + '@media (orientation:landscape){#mq-cartao{width:min(420px,60vw);max-height:30vh}}'
    + '@keyframes mq-entra{0%{opacity:0;transform:translateX(-50%) translateY(-14px) scale(.9)}60%{opacity:1;transform:translateX(-50%) translateY(2px) scale(1.03)}100%{opacity:1;transform:translateX(-50%) translateY(0) scale(1)}}'
    + '#mq-cartao.mq-anim{animation:mq-entra .45s ease-out}@media (prefers-reduced-motion:reduce){#mq-cartao.mq-anim{animation:none}}';
  document.head.appendChild(st);
}
//<<< FIM DO TRECHO ORIGINAL 37
//>>> TRECHO ORIGINAL 38
function hubMq3Css(){
  if(document.getElementById('mq-caminho-css')) return;
  const st = document.createElement('style'); st.id = 'mq-caminho-css';
  st.textContent = '#mq-caminho{position:fixed;left:50%;transform:translateX(-50%);z-index:21;display:none;box-sizing:border-box;min-height:40px;padding:8px 16px;border-radius:20px;border:3px solid #fff;background:linear-gradient(135deg,#2fd1c6,#4a8bff);color:#fff;font-weight:900;font-size:clamp(13px,3.6vw,16px);font-family:inherit;text-shadow:0 1px 0 rgba(0,0,0,.35);box-shadow:0 3px 10px rgba(0,0,0,.35);cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}'
    + '#mq-caminho.mq-on{display:block}#mq-caminho:active{filter:brightness(1.15)}';
  document.head.appendChild(st);
}
//<<< FIM DO TRECHO ORIGINAL 38
//>>> TRECHO ORIGINAL 39
const HUB_MQ4_LUMI = Object.freeze({   // chave do objetivo (hubMqObjetivo().chave) → fala curta da Lumi (balão cabe ~4 linhas de 16 letras: ≤ 56 caracteres)
  'micro:flores-chegada': 'Vamos! O Vale das Flores é por ali! 🌸',
  'micro:flores-trilha': 'Os faróis rosa brilham! Toque neles! ✨',
  'micro:flores-colheita': 'Que cheirinho! Vamos colher flores! 🌼',
  'micro:ventos-chegada': 'Segure firme! Lá vêm os Penhascos! 🌬️',
  'micro:ventos-trilha': 'Faróis azuis! Eu vou com você! 💙',
  'micro:ventos-resistir': 'No topo o vento é forte. Aguenta firme! 💪',
  'micro:raizes-chegada': 'A Floresta das Raízes! Que silêncio... 🌳',
  'micro:raizes-trilha': 'Faróis verdes entre as árvores! Vamos! 💚',
  'micro:raizes-explorar': 'Vamos olhar tudo com calma por aqui! 🔍',
  'micro:cogumelos-chegada': 'Olha! A Tribo dos Cogumelos Azuis! 🍄',
  'micro:cogumelos-confianca': 'Converse com eles. Amigos são o melhor! 💬',
  'micro:cogumelos-entrega': 'Procure cogumelos azuis para a Tribo! 🍄',
  'chefe:guardiao-florido': 'Cuidado! O Guardião Florido é forte! 🛡️',
  'chefe:guardiao-dos-ventos': 'Cuidado! O Guardião dos Ventos vem aí! 🛡️',
  'chefe:guardiao-das-raizes': 'Cuidado! O Guardião das Raízes é durão! 🛡️',
  'aguardando:correntes': 'Ainda tem Correntes de Energia dormindo! ⚡',
  'aguardando:final': 'Sinto o Horizonte despertando! 🌅'
});
function hubMq4Prio(o){ return (o && o.fase === 'chefe') ? 3 : ((o && o.fase === 'inicio') ? 2 : 1); }
function hubMq4NomeTobias(){ try{ if(typeof LJX_GUIA !== 'undefined' && LJX_GUIA && typeof LJX_GUIA.nome === 'string' && LJX_GUIA.nome) return LJX_GUIA.nome; }catch(e){} return 'Tobias'; }
//<<< FIM DO TRECHO ORIGINAL 39
//>>> TRECHO ORIGINAL 40
function hubMq4Enfileirar(E, item, agora){   // PURA (muta E): → boolean
  if(!E || !item || typeof item.texto !== 'string' || !item.texto || typeof item.id !== 'string' || !item.id) return false;
  if(E.ditas[item.id]) return false;
  for(let i = 0; i < E.fila.length; i++){ if(E.fila[i].id === item.id) return false; }
  E.fila.push({ id: item.id, quem: item.quem === 'lumi' || item.quem === 'tobias' ? item.quem : 'toast', texto: item.texto, prio: Number.isFinite(+item.prio) ? +item.prio : 0, objChave: item.objChave || null, t: agora });
  E.fila.sort(function(a, b){ return (b.prio - a.prio) || (a.t - b.t); });
  while(E.fila.length > E.maxFila){ E.fila.pop(); E.descartadas++; }
  return true;
}
//<<< FIM DO TRECHO ORIGINAL 40
//>>> TRECHO ORIGINAL 41
function hubMq4Escolher(E, c){   // PURA (muta E): c = { agora, pode, vr, lumi:'ok'|'calada'|'ausente', chaveAtual } → { item, via:'balao'|'toast' } | null
  for(let i = E.fila.length - 1; i >= 0; i--){   // limpeza: velha, de objetivo que já mudou, ou Lumi pedida para calar
    const it = E.fila[i];
    if((c.agora - it.t) > E.validadeMs || (it.objChave && c.chaveAtual && it.objChave !== c.chaveAtual) || (it.quem === 'lumi' && c.lumi === 'calada')){ E.fila.splice(i, 1); E.descartadas++; }
  }
  if(!E.fila.length || c.pode !== true) return null;
  if((c.agora - E.ultimaFala) < E.cooldownMs || (c.agora - E.tToast) < E.esperaToastMs) return null;
  const it = E.fila[0];
  let via = 'toast';
  if(it.quem === 'lumi' && !c.vr && c.lumi === 'ok'){ if((c.agora - E.tBalao) < E.esperaBalaoMs) return null; via = 'balao'; }
  E.fila.shift(); E.ditas[it.id] = true; E.ultimaFala = c.agora; E.falas++;
  return { item: it, via: via };
}
function hubMq4TextoToast(it){ return it.quem === 'lumi' ? '✨ Lumi: ' + it.texto : it.texto; }
//<<< FIM DO TRECHO ORIGINAL 41
//>>> TRECHO ORIGINAL 42
const HUB_MQ5_DESCOBERTA = Object.freeze({   // id da região (HUB_PROG_CFG.regioes) → fala da Lumi (≤ 56 caracteres); 'vale-central' fica sem fala de propósito
  'vale-das-flores': 'Quantas flores! Que lugar lindo! 🌸',
  'penhascos-do-vento': 'Uau, que ventania! Cuidado nas alturas! 🌬️',
  'floresta-das-raizes': 'Aqui as árvores parecem sussurrar... 🌳',
  'vale-dos-cogumelos-azuis': 'Cogumelos azuis brilhando! Que lindo! 🍄',
  'ilhas-do-ceu': 'Estamos tão alto! Olha só as ilhas! ☁️'
});
const HUB_MQ5_DICAS = Object.freeze({
  janela: { id: 'mq5:dica-janela', texto: 'Ele só fica fraco depois de atacar. Desvie e espere! 💫', prio: 3 },
  fogo: { id: 'mq5:dica-fogo', texto: 'Dica: o fogo machuca ele. O gelo só atrasa! 🔥', prio: 2 }
});
//<<< FIM DO TRECHO ORIGINAL 42
//>>> TRECHO ORIGINAL 43
function hubMq6Css(){
  if(document.getElementById('mq-celebra-css')) return;
  const st = document.createElement('style'); st.id = 'mq-celebra-css';
  st.textContent = '#mq-celebra{position:fixed;left:50%;transform:translateX(-50%);z-index:22;width:min(380px,90vw);max-height:18vh;overflow:hidden;box-sizing:border-box;padding:9px 12px 11px;border-radius:18px;border:3px solid #fff;background:linear-gradient(135deg,#ffd23f,#ff9f1c 55%,#ff5d8f);color:#4a2a00;text-align:center;font-family:Nunito,Arial,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.4);pointer-events:none;display:none}'
    + '#mq-celebra.mq-on{display:block}#mq-celebra .mq-t{font-weight:900;font-size:clamp(15px,4.2vw,20px);letter-spacing:.05em;color:#fff;text-shadow:0 2px 0 rgba(0,0,0,.35)}#mq-celebra .mq-l{font-size:clamp(13px,3.7vw,17px);font-weight:800;line-height:1.2;margin-top:4px}#mq-celebra .mq-s{font-size:clamp(14px,4vw,18px);font-weight:900;margin-top:4px;color:#fff;text-shadow:0 1px 0 rgba(0,0,0,.35)}'
    + '@media (orientation:landscape){#mq-celebra{width:min(440px,62vw);max-height:30vh}}'
    + '@keyframes mq-celebra-entra{0%{opacity:0;transform:translateX(-50%) scale(.7)}55%{opacity:1;transform:translateX(-50%) scale(1.08)}100%{opacity:1;transform:translateX(-50%) scale(1)}}'
    + '#mq-celebra.mq-anim{animation:mq-celebra-entra .55s ease-out}@media (prefers-reduced-motion:reduce){#mq-celebra.mq-anim{animation:none}}';
  document.head.appendChild(st);
}
//<<< FIM DO TRECHO ORIGINAL 43
//>>> TRECHO ORIGINAL 44
function hubMq7BaseEstavel(el){   // base (px) do elemento fixed SEM transform; NaN se não der para saber
  try{ if(!el) return NaN; const t = parseFloat(el.style.top), h = el.offsetHeight; return (Number.isFinite(t) && Number.isFinite(h) && h > 0) ? t + h : NaN; }catch(e){ return NaN; }
}
function hubMq7Css(){
  if(document.getElementById('mq7-css')) return;
  const st = document.createElement('style'); st.id = 'mq7-css';
  st.textContent = '#mq-cartao,#mq-celebra,#mq-caminho{max-width:calc(100vw - var(--inset-esquerda,0px) - var(--inset-direita,0px) - 16px)}';
  document.head.appendChild(st);
}
//<<< FIM DO TRECHO ORIGINAL 44
//>>> TRECHO ORIGINAL 45
const POSES_EDITOR_AVATAR = [
  { id:'tpose', nome:'T-pose', icone:'🧍' },
  { id:'acenando', nome:'Acenando', icone:'👋' },
  { id:'dancando', nome:'Dançando', icone:'💃' },
  { id:'sentado', nome:'Sentado', icone:'🪑' },
  { id:'correndo', nome:'Correndo', icone:'🏃' },
  // usuário nesta sessão). Entram em AMBOS os conjuntos (prévia E idle
  // real, decisão do usuário) — mesmos ângulos usados aqui e em
  // POSES_IDLE_REAL_AVATAR/aplicarPoseIdleReal() logo abaixo, mesma leitura
  // visual entre prévia e jogo real (mesmo espírito de 'acenando'/
  // 'dancando' desde a Etapa 5/8).
  { id:'pensativo', nome:'Pensativo', icone:'🤔' },
  { id:'bravo', nome:'Bravo', icone:'😠' },
  { id:'triste', nome:'Triste', icone:'😢' },
  { id:'saudando', nome:'Saudando', icone:'🫡' },
  { id:'aplaudindo', nome:'Aplaudindo', icone:'👏' },
  { id:'espreguicando', nome:'Espreguiçando', icone:'🙆' },
  { id:'cochilando', nome:'Cochilando em pé', icone:'😴' },
  { id:'comemorando', nome:'Comemorando', icone:'🙌' },
  { id:'confuso', nome:'Confuso', icone:'😵\u200d💫' },
  { id:'orgulhoso', nome:'Orgulhoso', icone:'🧍\u200d♂️' },
  { id:'meditando', nome:'Meditando', icone:'🧘' },
  { id:'surpreso', nome:'Surpreso', icone:'😲' }
];
//<<< FIM DO TRECHO ORIGINAL 45
//>>> TRECHO ORIGINAL 46
const POSES_IDLE_REAL_AVATAR = [
  { id:'nenhuma',  nome:'Padrão',   icone:'🧍' },
  { id:'acenando', nome:'Acenando', icone:'👋' },
  { id:'dancando',  nome:'Dançando', icone:'💃' },
  // acima (decisão do usuário: ambos os conjuntos). Como os 4 slots do HUD
  // (Item 9-B) já leem `POSES_IDLE_REAL_AVATAR` via `infoPoseIdlePorId()`
  // sem lista própria (ver comentário na seção dos slots, mais abaixo),
  // estas 12 poses ficam automaticamente arrastáveis pros slots também —
  // nenhuma mudança adicional necessária ali.
  { id:'pensativo', nome:'Pensativo', icone:'🤔' },
  { id:'bravo', nome:'Bravo', icone:'😠' },
  { id:'triste', nome:'Triste', icone:'😢' },
  { id:'saudando', nome:'Saudando', icone:'🫡' },
  { id:'aplaudindo', nome:'Aplaudindo', icone:'👏' },
  { id:'espreguicando', nome:'Espreguiçando', icone:'🙆' },
  { id:'cochilando', nome:'Cochilando em pé', icone:'😴' },
  { id:'comemorando', nome:'Comemorando', icone:'🙌' },
  { id:'confuso', nome:'Confuso', icone:'😵\u200d💫' },
  { id:'orgulhoso', nome:'Orgulhoso', icone:'🧍\u200d♂️' },
  { id:'meditando', nome:'Meditando', icone:'🧘' },
  { id:'surpreso', nome:'Surpreso', icone:'😲' },
  // Pose especial: ao contrário das poses acima (ângulos fixos escritos no
  // código), esta lê estadoJogador.avatar.dinamica.articulacoes em tempo
  // real (ver branch 'personalizada' em aplicarPoseIdleReal(), logo
  // abaixo) — é o resultado direto de mexer nos sliders do painel
  // "🦴 Articulações" — todos os 8 grupos (braços, pernas, tronco, cabeça)
  // ganharam painel real entre as Etapas 5.2-5.4. Decisão do usuário
  // (5.2): mexer num slider NÃO ativa esta pose sozinho — precisa ser
  // selecionada aqui na grade, igual a qualquer outra. Reaproveita 100%
  // a infraestrutura já existente de seleção/persistência/reaplicação ao
  // carregar — nenhum sistema novo de seleção de pose foi criado.
  { id:'personalizada', nome:'Personalizada', icone:'🦴' }
];
//<<< FIM DO TRECHO ORIGINAL 46
//>>> TRECHO ORIGINAL 47
function atualizarPillSliderEditorAvatar(idInput){
  const el = document.getElementById(idInput);
  const pill = document.getElementById('pill-' + idInput.replace('editor-avatar-slider-', ''));
  if(!el || !pill) return;
  const valor = parseFloat(el.value);
  if(idInput === 'editor-avatar-slider-altura-olhos'){
    pill.textContent = (valor >= 0 ? '+' : '') + valor.toFixed(3);
    pill.classList.remove('exag');
    return;
  }
  const pct = Math.round(valor * 100);
  pill.textContent = pct + '%';
  pill.classList.toggle('exag', valor > 1);
}
//<<< FIM DO TRECHO ORIGINAL 47
//>>> TRECHO ORIGINAL 48
const MAPA_SLIDERS_LOCOMOCAO_EDITOR_AVATAR = {
  'editor-avatar-slider-vel-caminhada': ['caminhada','velocidade'],
  'editor-avatar-slider-mult-corrida':  ['corrida','multiplicador'],
  'editor-avatar-slider-mult-agachado': ['agachamento','multiplicador'],
  'editor-avatar-slider-mult-esquiva':  ['esquiva','multiplicador'],
  'editor-avatar-slider-vel-rotacao':   ['rotacao','velocidade'],
};
function atualizarPillSliderLocomocaoEditorAvatar(idInput, valor){
  const pill = document.getElementById('pill-' + idInput);
  if(!pill) return;
  const casasDecimais = idInput.includes('mult-') ? 2 : 1;
  const sufixo = idInput.includes('mult-') ? '×' : '';
  pill.textContent = Number(valor).toFixed(casasDecimais) + sufixo;
}
//<<< FIM DO TRECHO ORIGINAL 48
//>>> TRECHO ORIGINAL 49
const MAPA_SLIDERS_SALTO_EDITOR_AVATAR = {
  'editor-avatar-slider-impulso-inicial': ['salto','impulsoInicial'],
  'editor-avatar-slider-gravidade-pulo':  ['salto','gravidade'],
  'editor-avatar-slider-coyote-time':     ['salto','coyoteTime'],
  'editor-avatar-slider-jump-buffer':     ['salto','jumpBuffer'],
};
function atualizarPillSliderSaltoEditorAvatar(idInput, valor){
  const pill = document.getElementById('pill-' + idInput);
  if(!pill) return;
  if(idInput.includes('coyote-time') || idInput.includes('jump-buffer')){
    pill.textContent = Number(valor).toFixed(2) + 's';
  } else if(idInput.includes('impulso-inicial')){
    pill.textContent = Number(valor).toFixed(1);
  } else {
    pill.textContent = Number(valor).toFixed(0);
  }
}
function atualizarBotaoAlturaVariavelEditorAvatar(ativa){
  const btn = document.getElementById('editor-avatar-toggle-altura-variavel');
  if(!btn) return;
  btn.textContent = ativa ? 'Ativada' : 'Desativada';
}
//<<< FIM DO TRECHO ORIGINAL 49
//>>> TRECHO ORIGINAL 50
const MAPA_SLIDERS_VOO_EDITOR_AVATAR = {
  'editor-avatar-slider-velocidade-voo':    ['voo','velocidadeMaxima'],
  'editor-avatar-slider-aceleracao-voo':    ['voo','aceleracao'],
  'editor-avatar-slider-arrasto-voo':       ['voo','arrasto'],
  'editor-avatar-slider-altura-maxima-voo': ['voo','alturaMaxima'],
};
function atualizarPillSliderVooEditorAvatar(idInput, valor){
  const pill = document.getElementById('pill-' + idInput);
  if(!pill) return;
  if(idInput.includes('aceleracao-voo')){
    pill.textContent = Number(valor).toFixed(2);
  } else if(idInput.includes('arrasto-voo')){
    pill.textContent = Number(valor).toFixed(3);
  } else if(idInput.includes('velocidade-voo')){
    pill.textContent = Number(valor).toFixed(1);
  } else {
    pill.textContent = Number(valor).toFixed(0);
  }
}
//<<< FIM DO TRECHO ORIGINAL 50
//>>> TRECHO ORIGINAL 51
const MAPA_SLIDERS_ARTICULACOES_BRACOS_EDITOR_AVATAR = {
  'editor-avatar-slider-artic-ombro-esq-x':    ['bracos','esquerdo','ombro','x'],
  'editor-avatar-slider-artic-ombro-esq-y':    ['bracos','esquerdo','ombro','y'],
  'editor-avatar-slider-artic-ombro-esq-z':    ['bracos','esquerdo','ombro','z'],
  'editor-avatar-slider-artic-cotovelo-esq-x': ['bracos','esquerdo','cotovelo','x'],
  'editor-avatar-slider-artic-cotovelo-esq-y': ['bracos','esquerdo','cotovelo','y'],
  'editor-avatar-slider-artic-cotovelo-esq-z': ['bracos','esquerdo','cotovelo','z'],
  'editor-avatar-slider-artic-pulso-esq-x':    ['bracos','esquerdo','pulso','x'],
  'editor-avatar-slider-artic-pulso-esq-y':    ['bracos','esquerdo','pulso','y'],
  'editor-avatar-slider-artic-pulso-esq-z':    ['bracos','esquerdo','pulso','z'],
  'editor-avatar-slider-artic-ombro-dir-x':    ['bracos','direito','ombro','x'],
  'editor-avatar-slider-artic-ombro-dir-y':    ['bracos','direito','ombro','y'],
  'editor-avatar-slider-artic-ombro-dir-z':    ['bracos','direito','ombro','z'],
  'editor-avatar-slider-artic-cotovelo-dir-x': ['bracos','direito','cotovelo','x'],
  'editor-avatar-slider-artic-cotovelo-dir-y': ['bracos','direito','cotovelo','y'],
  'editor-avatar-slider-artic-cotovelo-dir-z': ['bracos','direito','cotovelo','z'],
  'editor-avatar-slider-artic-pulso-dir-x':    ['bracos','direito','pulso','x'],
  'editor-avatar-slider-artic-pulso-dir-y':    ['bracos','direito','pulso','y'],
  'editor-avatar-slider-artic-pulso-dir-z':    ['bracos','direito','pulso','z'],
};
function obterValorArticulacaoEditorAvatar(cfg, caminho){
  let o = cfg.articulacoes;
  for(const p of caminho) o = (o && o[p] !== undefined) ? o[p] : 0;
  return (typeof o === 'number') ? o : 0;
}
function definirValorArticulacaoEditorAvatar(cfg, caminho, valor){
  let o = cfg.articulacoes;
  for(let i=0;i<caminho.length-1;i++) o = o[caminho[i]];
  o[caminho[caminho.length-1]] = valor;
}
function atualizarPillSliderArticulacaoEditorAvatar(idInput, valor){
  const pill = document.getElementById('pill-' + idInput);
  if(pill) pill.textContent = Number(valor).toFixed(0) + '°';
}
//<<< FIM DO TRECHO ORIGINAL 51
//>>> TRECHO ORIGINAL 52
const MAPA_SLIDERS_ARTICULACOES_PERNAS_EDITOR_AVATAR = {
  'editor-avatar-slider-artic-quadril-esq-x':   ['pernas','esquerdo','quadril','x'],
  'editor-avatar-slider-artic-quadril-esq-y':   ['pernas','esquerdo','quadril','y'],
  'editor-avatar-slider-artic-quadril-esq-z':   ['pernas','esquerdo','quadril','z'],
  'editor-avatar-slider-artic-joelho-esq-x':    ['pernas','esquerdo','joelho','x'],
  'editor-avatar-slider-artic-joelho-esq-y':    ['pernas','esquerdo','joelho','y'],
  'editor-avatar-slider-artic-joelho-esq-z':    ['pernas','esquerdo','joelho','z'],
  'editor-avatar-slider-artic-tornozelo-esq-x': ['pernas','esquerdo','tornozelo','x'],
  'editor-avatar-slider-artic-tornozelo-esq-y': ['pernas','esquerdo','tornozelo','y'],
  'editor-avatar-slider-artic-tornozelo-esq-z': ['pernas','esquerdo','tornozelo','z'],
  'editor-avatar-slider-artic-quadril-dir-x':   ['pernas','direito','quadril','x'],
  'editor-avatar-slider-artic-quadril-dir-y':   ['pernas','direito','quadril','y'],
  'editor-avatar-slider-artic-quadril-dir-z':   ['pernas','direito','quadril','z'],
  'editor-avatar-slider-artic-joelho-dir-x':    ['pernas','direito','joelho','x'],
  'editor-avatar-slider-artic-joelho-dir-y':    ['pernas','direito','joelho','y'],
  'editor-avatar-slider-artic-joelho-dir-z':    ['pernas','direito','joelho','z'],
  'editor-avatar-slider-artic-tornozelo-dir-x': ['pernas','direito','tornozelo','x'],
  'editor-avatar-slider-artic-tornozelo-dir-y': ['pernas','direito','tornozelo','y'],
  'editor-avatar-slider-artic-tornozelo-dir-z': ['pernas','direito','tornozelo','z'],
};
//<<< FIM DO TRECHO ORIGINAL 52
//>>> TRECHO ORIGINAL 53
const MAPA_SLIDERS_SOCO_EDITOR_AVATAR = {
  'editor-avatar-slider-soco-alcance':      ['soco','alcance'],
  'editor-avatar-slider-soco-dano':         ['soco','dano'],
  'editor-avatar-slider-soco-cooldown':     ['soco','cooldown'],
  'editor-avatar-slider-soco-fase-recuo':   ['soco','fases','recuo'],
  'editor-avatar-slider-soco-fase-avanco':  ['soco','fases','avanco'],
  'editor-avatar-slider-soco-fase-retorno': ['soco','fases','retorno'],
  // [NOVO — Etapa 6.5/10] 3 poses-chave (guarda/armado/impacto) — ver
  // obterPoseSocoAvatar() e o schema padrão (getDefaultConfigAvatarDynamics)
  // pra contexto completo. Mesmo par get/set genérico por caminho de
  // sempre, só que agora com 3 segmentos dentro de `articulacoes`.
  'editor-avatar-slider-soco-guarda-ombro':     ['soco','articulacoes','guarda','ombro'],
  'editor-avatar-slider-soco-guarda-cotovelo':  ['soco','articulacoes','guarda','cotovelo'],
  'editor-avatar-slider-soco-armado-ombro':     ['soco','articulacoes','armado','ombro'],
  'editor-avatar-slider-soco-armado-cotovelo':  ['soco','articulacoes','armado','cotovelo'],
  'editor-avatar-slider-soco-impacto-ombro':    ['soco','articulacoes','impacto','ombro'],
  'editor-avatar-slider-soco-impacto-cotovelo': ['soco','articulacoes','impacto','cotovelo'],
  'editor-avatar-slider-soco-impacto-pulso':    ['soco','articulacoes','impacto','pulso'],
};
function obterValorAtaqueEditorAvatar(cfg, caminho){
  let o = cfg.ataques;
  for(const p of caminho) o = (o && o[p] !== undefined) ? o[p] : 0;
  return (typeof o === 'number') ? o : 0;
}
function definirValorAtaqueEditorAvatar(cfg, caminho, valor){
  let o = cfg.ataques;
  for(let i=0;i<caminho.length-1;i++) o = o[caminho[i]];
  o[caminho[caminho.length-1]] = valor;
}
function atualizarPillSliderSocoEditorAvatar(idInput, valor){
  const pill = document.getElementById('pill-' + idInput);
  if(!pill) return;
  const ehSegundos = idInput.includes('cooldown') || idInput.includes('fase-');
  pill.textContent = Number(valor).toFixed(2) + (ehSegundos ? 's' : '');
}
//<<< FIM DO TRECHO ORIGINAL 53
//>>> TRECHO ORIGINAL 54
function abrirAbaEditorAvatar(nomeAba){
  document.querySelectorAll('.editor-avatar-tab-principal').forEach(botao=>{
    botao.classList.toggle('ativa', botao.dataset.abaPrincipal === nomeAba);
  });
  document.querySelectorAll('.editor-avatar-conteudo-aba').forEach(conteudo=>{
    conteudo.classList.toggle('ativa', conteudo.dataset.abaPrincipal === nomeAba);
  });
  // [NOVO — Item "UI mobile do Editor de Avatar"] Ao escolher uma aba em
  // tela de celular (<=768px, mesmo breakpoint do CSS novo perto de
  // #editor-avatar-tabs-principais), a barra de abas recolhe sozinha de
  // volta — o pedido do usuário foi "abas ocultando e aparecendo com um
  // botão... mais espaço pro preview", e isso só rende espaço de verdade
  // se a barra não ficar aberta o tempo todo depois de escolhida. Em
  // telas maiores a classe `.aberta-mobile` não tem efeito no CSS, então
  // esta linha é inofensiva lá (não muda nada visualmente no desktop).
  if(window.innerWidth <= 768){
    document.getElementById('editor-avatar-tabs-principais')?.classList.remove('aberta-mobile');
  }
}
//<<< FIM DO TRECHO ORIGINAL 54
//>>> TRECHO ORIGINAL 55
const CATEGORIAS_PAINEL_MUNDO_DINAMICA = [
  { id: 'locomocao',   icone: '🏃', rotulo: 'Locomoção',    contentId: 'editor-avatar-locomocao' },
  { id: 'salto',       icone: '🦘', rotulo: 'Salto',        contentId: 'editor-avatar-salto' },
  { id: 'voo',         icone: '🕊️', rotulo: 'Voo',          contentId: 'editor-avatar-voo' },
  { id: 'bracos',      icone: '🦴', rotulo: 'Braços',       contentId: 'editor-avatar-articulacoes-bracos' },
  { id: 'pernas',      icone: '🦴', rotulo: 'Pernas',       contentId: 'editor-avatar-articulacoes-pernas' },
  { id: 'torsoCabeca', icone: '🦴', rotulo: 'Torso/Cabeça', contentId: 'editor-avatar-articulacoes-torso-cabeca' },
  { id: 'soco',        icone: '👊', rotulo: 'Soco',         contentId: 'editor-avatar-soco' },
  { id: 'curvas',      icone: '🌀', rotulo: 'Curvas',       contentId: 'editor-avatar-curvas' },
  { id: 'preview',     icone: '👁️', rotulo: 'Preview',      contentId: 'editor-avatar-preview-overlays' },
];
//<<< FIM DO TRECHO ORIGINAL 55
//>>> TRECHO ORIGINAL 56
function ehCasa(item){
  // NOVO (pedido do usuário: "deveria ser possível entrar nas ocas dos
  // índios") — 'oca_indigena' entra no mesmo pipeline de entrar/sair já
  // usado pelas casas (entrarNaCasa/entrarNaCasaImediata/sairDaCasa),
  // sem precisar de nenhuma função nova de entrada/saída.
  // NOVO (v76): 'casa_papelao' também entra nesse pipeline — pedido do
  // usuário: "ao abrir a porta, o personagem deveria ser transportado pra
  // dentro, como acontece com as outras casas". Antes (v71-v75) a Casa de
  // Papelão só abria porta+janelas+luz num hotspot único, sem teleportar
  // (ver toggleCasaPapelao/atualizarCasasPapelao) — isso foi substituído
  // pelo pipeline padrão. Ver criarCasaPapelao() (userData.portaPivot) e
  // definirJanelasLuzPapelao() (janelas/luz continuam abrindo, agora
  // amarradas a entrar/sair em vez de a um toggle independente).
  // a oficina do ferreiro devem ser interativas, deve ser possível o
  // avatar entrar"): 'oficina_ferreiro' entra na mesma lista — o modelo
  // (branch 'oficina_ferreiro' em construirModeloMundo) já constrói porta
  // com criarPortaComPivo/userData.portaPivot como qualquer outra casa,
  // só nunca tinha sido incluída aqui, então nunca era reconhecida como
  // "casa" pelo pipeline padrão de entrar/sair.
  // NOVO (Fase 4c.1, mesmo critério da inclusão de 'oficina_ferreiro' na
  // etc. — ver CATALOGO_ESTABELECIMENTOS_TRABALHO) também constrói porta
  // com criarPortaComPivo/userData.portaPivot como qualquer outra casa,
  // então entra no mesmo pipeline padrão de entrar/sair.
  return !!item && item.tipo === 'construcao' && (item.subtipo === 'casa_simples' || item.subtipo === 'casa_luxo' || item.subtipo === 'casa_vila' || item.subtipo === 'oca_indigena' || item.subtipo === 'casa_papelao' || item.subtipo === 'casa_cozy' || item.subtipo === 'casa_craftsman' || item.subtipo === 'casa_family_fence' || item.subtipo === 'casa_l_villa' || item.subtipo === 'casa_templo' || item.subtipo === 'oficina_ferreiro' || item.subtipo === 'estabelecimento_trabalho');
}
//<<< FIM DO TRECHO ORIGINAL 56
//>>> TRECHO ORIGINAL 57
function criarPortaComPivo({ largura, altura, x, y, z, corMadeira }){
  const pivo = new THREE.Group();
  pivo.position.set(x - largura/2, 0, z);
  const folha = new THREE.Mesh(
    new THREE.BoxGeometry(largura, altura, 0.06),
    new THREE.MeshStandardMaterial({ color: corMadeira, roughness:0.75 })
  );
  folha.position.set(largura/2, y, 0);
  folha.castShadow = true; folha.receiveShadow = true;
  const contorno = new THREE.LineSegments(
    new THREE.EdgesGeometry(folha.geometry),
    new THREE.LineBasicMaterial({ color:0x2fd1c6, transparent:true, opacity:0.55 })
  );
  contorno.position.copy(folha.position);
  pivo.add(folha, contorno);
  pivo.userData.aberta = false;
  return pivo;
}
//<<< FIM DO TRECHO ORIGINAL 57
//>>> TRECHO ORIGINAL 58
function definirJanelasLuzPapelao(obj, aberta){
  const p = obj && obj.userData && obj.userData.papelao;
  if(!p) return;
  p.aberta = aberta;
  [1,2,3].forEach(id=>{
    const j = p.janelas[id];
    if(!j) return;
    j.aberta = aberta;
    j.anguloAlvo = aberta ? -Math.PI/3 : 0;
  });
  p.luzAlvo = aberta ? 3.0 : 0;
}
// [LEGADO v71-v75, não é mais chamada — mantida só como histórico] Antes
// alternava, num hotspot único, a porta + as 3 janelas da fachada
// principal + a luz interna da Casa de Papelão, sem teleportar o jogador
// pra dentro. Substituída no v76 por ehCasa()+entrarNaCasa() (porta) e
// definirJanelasLuzPapelao() (janelas/luz), ver CHECKPOINT-v76.md.
function toggleCasaPapelao(ent){
  const p = ent.obj.userData.papelao;
  if(!p) return;
  p.aberta = !p.aberta;
  [1,2,3].forEach(id=>{
    const j = p.janelas[id];
    if(!j) return;
    j.aberta = p.aberta;
    j.anguloAlvo = p.aberta ? -Math.PI/3 : 0;
  });
  p.luzAlvo = p.aberta ? 3.0 : 0;
}
//<<< FIM DO TRECHO ORIGINAL 58
//>>> TRECHO ORIGINAL 59
const CATALOGO_MOVEIS = [
  { id:'movel_cama',     nome:'Cama',      icone:'🛏️', subtipo:'cama' },
  { id:'movel_cadeira',  nome:'Cadeira',   icone:'🪑', subtipo:'cadeira' },
  { id:'movel_sofa',     nome:'Sofá',      icone:'🛋️', subtipo:'sofa' },
  { id:'movel_mesa',     nome:'Mesa',      icone:'🪑', subtipo:'mesa' },
  { id:'movel_tv',       nome:'TV',        icone:'📺', subtipo:'tv' },
  { id:'movel_banheira', nome:'Banheira',  icone:'🛁', subtipo:'banheira' },
  { id:'movel_armario',  nome:'Armário',   icone:'🗄️', subtipo:'armario' },
  { id:'movel_tapete',   nome:'Tapete',    icone:'🟥', subtipo:'tapete' },
  { id:'movel_planta',   nome:'Planta',    icone:'🪴', subtipo:'planta' },
  { id:'movel_estante',  nome:'Estante',   icone:'📚', subtipo:'estante' }
];
//<<< FIM DO TRECHO ORIGINAL 59
//>>> TRECHO ORIGINAL 60
const NUM_SALAMANDRAS_CAVERNA_INTERIOR = 2;      // por caverna vulcânica
const VIDA_SALAMANDRA_MAGMA = 30;
const DANO_SALAMANDRA_MAGMA = 8;                 // dano no avatar por salto de contato
const VELOCIDADE_SALAMANDRA_MAGMA = 2.2;
const RAIO_OBSTACULO_SALAMANDRA = 0.42;
const RAIO_PERSEGUICAO_SALAMANDRA = 7;           // detecta o avatar dentro desse raio (só em LOD PERTO/MÉDIO)
const RAIO_ATAQUE_SALAMANDRA = 1.55;             // distância do salto de contato
const COOLDOWN_ATAQUE_SALAMANDRA = 1.8;
const DURACAO_SALTO_ATAQUE_SALAMANDRA = 0.32;
const LIMITE_PERSEGUICAO_SALAMANDRA = 6;         // segundos perseguindo antes de desistir e mergulhar — "sem perseguir indefinidamente"
const DURACAO_MERGULHO_SALAMANDRA = 0.9;         // metade encolhendo, metade reaparecendo
const RECOMPENSA_ESTRELAS_SALAMANDRA = 5;
const DANO_ARMA_LEVE_CAVERNA = 12;               // dano do ataque corpo a corpo leve do jogador dentro da caverna
const DANO_ARMA_PESADA_CAVERNA = 20;
const DANO_PROJETIL_ELEMENTAL_CAVERNA = 15;
const DANO_FLECHA_CAVERNA = 10;
const DANO_BOMBA_CAVERNA = 25;
// LOD por distância (seção 23 do prompt original — mesmo padrão de
// 3 faixas já validado pelos lobos, aqui com a 4ª faixa "FORA" explícita
// porque a Salamandra tem obstáculo dinâmico que precisa parar de vez
// quando ninguém está por perto, não só congelar a IA).
const RAIO_LOD_SALAMANDRA_PERTO = 15;   // IA completa, todo frame
const RAIO_LOD_SALAMANDRA_MEDIO = 40;   // IA throttled (INTERVALO abaixo)
const RAIO_LOD_SALAMANDRA_LONGE = 80;   // só posição/obstáculo mantidos, sem decisão nova
const INTERVALO_LOD_SALAMANDRA_THROTTLE = 0.35;
//<<< FIM DO TRECHO ORIGINAL 60
//>>> TRECHO ORIGINAL 61
const NUM_MORCEGOS_CRISTALINO_CAVERNA_INTERIOR = 2;
const VIDA_MORCEGO_CRISTALINO = 18;
const DANO_MORCEGO_CRISTALINO = 6;
const VELOCIDADE_MORCEGO_CRISTALINO = 2.0;
const VELOCIDADE_MERGULHO_MORCEGO_CRISTALINO = 5.5;
const RAIO_OBSTACULO_MORCEGO_CRISTALINO = 0.22;
const RAIO_DETECCAO_MORCEGO_CRISTALINO = 6;
const RAIO_ATAQUE_MORCEGO_CRISTALINO = 1.1;
const COOLDOWN_ATAQUE_MORCEGO_CRISTALINO = 2.2;
const DURACAO_MERGULHO_MORCEGO_CRISTALINO = 0.6;
const RECOMPENSA_ESTRELAS_MORCEGO_CRISTALINO = 4;
const RAIO_LOD_MORCEGO_CRISTALINO_PERTO = 15;
const RAIO_LOD_MORCEGO_CRISTALINO_MEDIO = 40;
const RAIO_LOD_MORCEGO_CRISTALINO_LONGE = 80;
const INTERVALO_LOD_MORCEGO_CRISTALINO_THROTTLE = 0.35;
//<<< FIM DO TRECHO ORIGINAL 61
//>>> TRECHO ORIGINAL 62
const NUM_PEDREGULHOS_CAVERNA_INTERIOR = 2;       // por caverna vulcânica
const VIDA_PEDREGULHO_VIVO = 40;                  // mais tanque que a Salamandra (30hp)
const DANO_PEDREGULHO_VIVO = 10;                  // golpe mais pesado que a Salamandra (8)
const VELOCIDADE_PEDREGULHO_VIVO = 1.7;           // mais lento — "pesado", não "evasivo"
const RAIO_OBSTACULO_PEDREGULHO = 0.5;
const RAIO_DESPERTAR_PEDREGULHO = 4.5;            // menor que RAIO_PERSEGUICAO_SALAMANDRA (7) — emboscada, não perseguição de longe
const RAIO_ATAQUE_PEDREGULHO = 1.6;
const COOLDOWN_ATAQUE_PEDREGULHO = 2.6;
const DURACAO_INVESTIDA_PEDREGULHO = 0.4;
const DURACAO_ATORDOADO_PEDREGULHO = 2.2;         // janela de vulnerabilidade real
const MULTIPLICADOR_DANO_ATORDOADO_PEDREGULHO = 2;
const LIMITE_PERSEGUICAO_PEDREGULHO = 8;          // sem perseguir indefinidamente, mesma regra da Salamandra
const RECOMPENSA_ESTRELAS_PEDREGULHO = 6;         // maior recompensa, reforça "mais difícil/tanque"
// LOD por distância desde a 1ª versão — mesmo padrão de 4 camadas já
// usado pela Salamandra/Morcego Cristalino, constantes próprias pra
// manter os três tipos ajustáveis de forma independente.
const RAIO_LOD_PEDREGULHO_PERTO = 15;
const RAIO_LOD_PEDREGULHO_MEDIO = 40;
const RAIO_LOD_PEDREGULHO_LONGE = 80;
const INTERVALO_LOD_PEDREGULHO_THROTTLE = 0.35;
//<<< FIM DO TRECHO ORIGINAL 62
//>>> TRECHO ORIGINAL 63
const NUM_LAGARTOS_CAVERNA_INTERIOR = 2;          // por caverna vulcânica
const VIDA_LAGARTO_VULCANICO = 26;
const DANO_LAGARTO_VULCANICO = 9;
const VELOCIDADE_LAGARTO_VULCANICO = 2.5;         // o mais ágil dos quatro tipos de chão/voo
const RAIO_OBSTACULO_LAGARTO = 0.32;
const RAIO_GUARDA_LAGARTO = 6;                    // raio fixo em torno de pontoChao — nunca vai além disso perseguindo
const RAIO_DETECCAO_LAGARTO = 5;
const RAIO_ATAQUE_LAGARTO = 1.4;
const COOLDOWN_ATAQUE_LAGARTO = 2.0;
const DURACAO_PREPARACAO_LAGARTO = 0.8;           // janela de telegraph — tempo real pra reagir/desviar
const DURACAO_INVESTIDA_LAGARTO = 0.3;            // investida rápida, depois do aviso
const RECOMPENSA_ESTRELAS_LAGARTO = 5;
// LOD por distância desde a 1ª versão, mesmo padrão de 4 camadas das
// três criaturas anteriores, constantes próprias.
const RAIO_LOD_LAGARTO_PERTO = 15;
const RAIO_LOD_LAGARTO_MEDIO = 40;
const RAIO_LOD_LAGARTO_LONGE = 80;
const INTERVALO_LOD_LAGARTO_THROTTLE = 0.35;
//<<< FIM DO TRECHO ORIGINAL 63
//>>> TRECHO ORIGINAL 64
const NUM_MINHOCAS_CAVERNA_INTERIOR = 2;         // por caverna vulcânica
const VIDA_MINHOCA_MAGMA = 22;
const DANO_AREA_MINHOCA_MAGMA = 11;
const RAIO_DANO_AREA_MINHOCA = 2.2;
const RAIO_DETECCAO_MINHOCA = 4.5;               // distância do avatar até o pontoChao que dispara a emersão
const RAIO_OBSTACULO_MINHOCA = 0.5;
const DURACAO_EMERGINDO_MINHOCA = 0.6;           // scale 0→1 — o próprio emergir já é o telegraph
const DURACAO_EXPOSTA_MINHOCA = 1.4;             // janela real de ataque/contra-ataque
const DURACAO_SUBMERGINDO_MINHOCA = 0.5;         // scale 1→0
const COOLDOWN_ESCONDIDA_MINHOCA_MIN = 3.5;      // tempo mínimo escondida antes de poder emergir de novo
const COOLDOWN_ESCONDIDA_MINHOCA_VAR = 2.5;
const RECOMPENSA_ESTRELAS_MINHOCA = 6;           // recompensa um pouco maior — janela de ataque mais curta que as outras
// LOD por distância, mesmo padrão de 4 camadas das quatro criaturas
// anteriores, constantes próprias.
const RAIO_LOD_MINHOCA_PERTO = 15;
const RAIO_LOD_MINHOCA_MEDIO = 40;
const RAIO_LOD_MINHOCA_LONGE = 80;
const INTERVALO_LOD_MINHOCA_THROTTLE = 0.35;
//<<< FIM DO TRECHO ORIGINAL 64
//>>> TRECHO ORIGINAL 65
const VIDA_GOLEM_NUCLEO = 140;                     // muito mais tanque que qualquer criatura anterior (máx. anterior: 40, Pedregulho)
const DANO_GOLEM_NUCLEO_FASE = [12, 16, 14];        // soco corpo-a-corpo por fase (fase 2 é um pouco menor pq a investida vira o golpe principal dela)
const DANO_SLAM_GOLEM_NUCLEO = 18;                  // golpe de área — só a partir da fase 1
const DANO_INVESTIDA_GOLEM_NUCLEO = 26;             // golpe de investida — só na fase 2 ("fúria")
const VELOCIDADE_GOLEM_FASE = [1.3, 1.7, 2.3];      // mais rápido a cada fase — parte real da "fúria", não só cosmético
const RAIO_OBSTACULO_GOLEM = 0.85;                  // corpo bem maior que qualquer criatura anterior
const RAIO_GUARDA_GOLEM = 9;                        // raio fixo em torno de pontoChao — miniboss "de sala", não persegue o mapa todo
const RAIO_DETECCAO_GOLEM = 7;
const RAIO_ATAQUE_GOLEM = 1.9;                      // alcance do soco
const RAIO_SLAM_GOLEM = 3.2;                        // alcance do golpe de área (fase 1+)
const RAIO_INVESTIDA_GOLEM = 2.2;                   // alcance do impacto da investida (fase 2)
const COOLDOWN_ATAQUE_GOLEM = 2.2;                  // cooldown único, compartilhado pelos 3 tipos de golpe
const DURACAO_PREPARACAO_GOLEM_FASE = [1.0, 0.85, 0.55]; // telegraph encolhe a cada fase — fica mais perigoso, não só mais forte
const DURACAO_ATAQUE_GOLEM = 0.4;
const DURACAO_SLAM_GOLEM = 0.5;
const DURACAO_PREPARACAO_INVESTIDA_GOLEM = 0.5;
const DURACAO_INVESTIDA_GOLEM = 0.45;
const LIMIAR_FASE2_GOLEM = 0.66;                    // hp <= 66% do hpMax -> entra na fase 1 (rachado)
const LIMIAR_FASE3_GOLEM = 0.33;                    // hp <= 33% do hpMax -> entra na fase 2 (fúria)
const RECOMPENSA_ESTRELAS_GOLEM = 25;               // maior recompensa da frente até agora — reforça "miniboss"
const NIVEL_AMEACA_MINIMO_GOLEM = 1;                // 1º consumidor real de estadoCaverna.nivelAmeaca (ver CE2/CE12)
// LOD por distância — mesmo padrão de 4 camadas das cinco criaturas
// anteriores, raios maiores por ser um miniboss (percebido de mais longe).
const RAIO_LOD_GOLEM_PERTO = 18;
const RAIO_LOD_GOLEM_MEDIO = 45;
const RAIO_LOD_GOLEM_LONGE = 90;
const INTERVALO_LOD_GOLEM_THROTTLE = 0.3;
//<<< FIM DO TRECHO ORIGINAL 65
//>>> TRECHO ORIGINAL 66
const RAIO_CHAO_INSTAVEL_CE10 = 1.8;
const DANO_COLAPSO_CHAO_INSTAVEL_CE10 = 9;
const DURACAO_ESTAVEL_CHAO_INSTAVEL_CE10_MIN = 4.0;
const DURACAO_ESTAVEL_CHAO_INSTAVEL_CE10_VAR = 3.0;
const DURACAO_TREMENDO_CHAO_INSTAVEL_CE10 = 1.2;     // telegraph — tempo real pro jogador sair da área
const DURACAO_COLAPSANDO_CHAO_INSTAVEL_CE10 = 0.9;   // janela de dano
const DURACAO_RECUPERANDO_CHAO_INSTAVEL_CE10 = 1.0;
const COR_CHAO_INSTAVEL_ESTAVEL = 0x3a3228;
const COR_CHAO_INSTAVEL_TREMENDO = 0xcc5522;
const COR_CHAO_INSTAVEL_COLAPSANDO = 0xff3311;
//<<< FIM DO TRECHO ORIGINAL 66
//>>> TRECHO ORIGINAL 67
const RAIO_IMPACTO_ROCHA_CE10 = 1.5;
const DANO_IMPACTO_ROCHA_CE10 = 10;
const DURACAO_PRESA_ROCHA_CE10_MIN = 5.0;
const DURACAO_PRESA_ROCHA_CE10_VAR = 4.0;
const DURACAO_TREMENDO_ROCHA_CE10 = 1.0;         // telegraph — tempo real pro jogador sair de baixo
const DURACAO_CAINDO_ROCHA_CE10 = 0.35;          // queda rápida
const DURACAO_NO_CHAO_ROCHA_CE10 = 4.0;          // tempo bloqueando a passagem
const DURACAO_DISSOLVENDO_ROCHA_CE10 = 0.8;
const RAIO_OBSTACULO_ROCHA_CE10 = 0.6;
const COR_ROCHA_CE10_BASE = 0x2e241c;
const COR_ROCHA_CE10_RACHADURA = 0xff5511;
//<<< FIM DO TRECHO ORIGINAL 67
//>>> TRECHO ORIGINAL 68
const RAIO_LAVA_ASCENDENTE_CE10 = 2.0;
const DANO_TICK_LAVA_ASCENDENTE_CE10 = 5;        // por tick, não instantâneo total
const INTERVALO_TICK_LAVA_ASCENDENTE_CE10 = 0.6; // ritmo do dano contínuo enquanto 'alto'
const DURACAO_BAIXO_LAVA_CE10_MIN = 3.5;
const DURACAO_BAIXO_LAVA_CE10_VAR = 2.5;
const DURACAO_SUBINDO_LAVA_CE10 = 1.4;   // telegraph — tempo real pro jogador sair da área
const DURACAO_ALTO_LAVA_CE10 = 3.0;      // janela de dano contínuo
const DURACAO_DESCENDO_LAVA_CE10 = 1.2;
const ALTURA_MAX_LAVA_ASCENDENTE_CE10 = 1.0;
const ESCALA_LAVA_CE10_BAIXO = 0.06;  // nível raso — visível, mas seguro
const ESCALA_LAVA_CE10_ALTO = 1.0;    // nível máximo — perigoso
const COR_LAVA_CE10_FRIA = 0x3a1a10;      // crosta resfriada
const COR_LAVA_CE10_QUENTE = 0xff5511;//<<< FIM DO TRECHO ORIGINAL 68
//>>> TRECHO ORIGINAL 69
const DIALOGO_PROFESSOR_AULA_HOJE = [
  'Hoje é o meu dia de dar aula na Escola! Passe por lá e olhe pela janela — as crianças estão todas estudando.',
  'Estou lecionando agora, das 7h ao meio-dia. Depois disso volto pra minha rotina normal aqui na vila.',
  'A aula de hoje está sobre as competências da BNCC. Venha ver quando quiser!',
];
// =====================================================================
// NPC CHAMA A ATENÇÃO DO JOGADOR AO AVISTÁ-LO (NOVO v82)
// =====================================================================
// Pedido do usuário: "quando o npc avista o personagem, ele tenta chamar
// a atenção do personagem usando termos como: ei! Ei!, Preciso de
// ajuda!!..." — NPC sozinho (não engajado em conversa com outro NPC)
// solta um balão de fala periódico voltado pro jogador quando ele está
// por perto o bastante pra "avistar", mas ainda fora do alcance de
// interação (tecla E). Isso é o que "denuncia a posição" do NPC à
// distância e convida o jogador a se aproximar. NPCs já em conversa
// entre si (estadoSocial 'conversando'/'indo_conversar') não chamam o
// jogador — eles continuam só conversando entre eles (ver bloco logo
// abaixo em atualizarEntidadesMundo), que já denuncia a posição do
// GRUPO pelo balão de conversa social existente.
const FALAS_CHAMAR_ATENCAO_NPC = [
  'Ei! Ei!', 'Psiu, aqui!', 'Oi! Preciso de ajuda!!', 'Com licença, posso falar com você?',
  'Oi, viu como o dia tá lindo?', 'Você viu um cavalo voador passeando por aí?',
  'Ei, vem cá um instante!', 'Olá, tudo bem por aí?', 'Psiu! Tenho uma novidade!',
  'Oi! Você tem um minuto?', 'Ei, espera um pouco!'
];
// NOVO (v88, pedido do usuário: "balão de diálogo - homem da cara pintada
// aqui não é seu lugar"): pool de falas territoriais, usada no MESMO
// gatilho/timer de "chamar atenção" acima (timerChamarJogador), mas só
// para índios de aldeia (ia.grupoAldeia definido) — reaproveita 100% do
// disparo por proximidade/cooldown já existente, só troca QUAL pool de
// frases é sorteada conforme o tipo de NPC (ver uso em
// atualizarEntidadesMundo). Mantém o tom de aviso/desconfiança de um
// povo que vê o jogador como forasteiro, sem ser hostil (não inicia
// combate — é só flavor de diálogo).
const FALAS_TERRITORIO_ALDEIA = [
  'Homem de cara pintada, aqui não é seu lugar.',
  'Forasteiro... o que você busca em nossa aldeia?',
  'Cuidado onde pisa, estas terras são nossas.',
  'Não é daqui, é? Fique de olho em seus passos.',
  'Os espíritos da aldeia observam todo forasteiro.',
  'Respeite nosso povo enquanto estiver aqui.'
];
//<<< FIM DO TRECHO ORIGINAL 69
//>>> TRECHO ORIGINAL 70
const PALETA_ROUPA_NPC = [0x4a6b8a, 0x8a4a4a, 0x4a8a5c, 0x8a7a4a, 0x6a4a8a, 0x4a7f8a, 0x8a4a72];
// NOVO (pedido do usuário: "faltou olhos, cabelos e boca, mais
// amigáveis") — geometrias/materiais compartilhados (reaproveitados por
// TODOS os NPCs genéricos, inclusive as centenas de NPCs de teste),
// pra manter o custo de memória baixo mesmo em grande quantidade — só a
// cor do cabelo varia por NPC (material próprio), o resto é 100%
// compartilhado entre instâncias.
const GEO_OLHO_NPC = new THREE.SphereGeometry(0.026, 6, 6);
const MAT_OLHO_NPC = new THREE.MeshStandardMaterial({ color: 0x1c1712, roughness: 0.35 });
// Boca: metade de um torus (semicírculo) — visto de frente forma uma
// curva tipo "sorriso" (⌣), bem mais amigável que não ter boca nenhuma.
const GEO_BOCA_NPC = new THREE.TorusGeometry(0.045, 0.013, 6, 10, Math.PI);
const MAT_BOCA_NPC = new THREE.MeshStandardMaterial({ color: 0x9a5252, roughness: 0.6 });
// Cabelo: só a calota superior da esfera da cabeça (thetaLength menor
// que PI cobre só o topo), um pouco maior que a cabeça pra "vestir" por
// cima sem fazer z-fighting com a pele.
const GEO_CABELO_NPC = new THREE.SphereGeometry(0.208, 10, 6, 0, Math.PI*2, 0, Math.PI*0.62);
const PALETA_CABELO_NPC = [0x2b1c12, 0x1a1a1a, 0x6b4423, 0xd4a017, 0x8a5a2b, 0x5c5c5c];
//<<< FIM DO TRECHO ORIGINAL 70
//>>> TRECHO ORIGINAL 71
const _pontoCorpoIndioTmp = new THREE.Vector3();
// Mesmo espírito de FabricaYora.pontoCorpo (linha ~35426) — ponto aleatório
// ao redor do corpo do índio, escalado pela altura real dele (indio.scale
// já embute FATOR_ESCALA_MUNDO e a escala menor da criança), pra partículas
// nascerem espalhadas pela silhueta, não todas grudadas no pivô do pé.
function pontoCorpoIndio(ent, out){
  out.copy(ent.obj.position);
  const s = ent.obj.scale.y;
  out.x += (Math.random()-.5)*.5*s; out.y += (2+Math.random()*2.5)*s; out.z += (Math.random()-.5)*.4*s;
  return out;
}
// Fila de índios de aldeia derrubados em combate, aguardando respawn —
// mesmo padrão de NPCS_FABRICA_DERRUBADOS (não removidos de
// entidadesMundo, ficam "pausados" via guard `ia._aldeiaMorto` em
// atualizarEntidadesMundo, voltam sozinhos depois do timer).
const NPCS_ALDEIA_DERRUBADOS = [];
const TEMPO_RESPAWN_INDIO_ALDEIA = 45;//<<< FIM DO TRECHO ORIGINAL 71
//>>> TRECHO ORIGINAL 72
const RAIO_PERCEPCAO_ATAQUE_NPC_FABRICA = 16; // vizinhos dentro deste raio percebem o ataque
const CHANCE_CORAJOSO_NPC_FABRICA = 0.3;      // ~30% observam à distância em vez de fugir
// Hash simples e estável (mesma string sempre gera o mesmo número) só
// pra dar uma "personalidade" fixa por NPC sem precisar guardar mais um
// campo salvo — reaproveita ent.item.id, que já existe e não muda.
function hashEstavelIdNpc(id){
  let h = 0;
  const s = String(id);
  for(let i = 0; i < s.length; i++){ h = (h*31 + s.charCodeAt(i)) | 0; }
  return Math.abs(h) % 100;
}
//<<< FIM DO TRECHO ORIGINAL 72
//>>> TRECHO ORIGINAL 73
const RAIO_MEDO_ELEFANTE_NPC = 18;                // un. — começa a se assustar (um pouco > RAIO_PERCEPCAO_ATAQUE_NPC_FABRICA=16; elefante é 3x)
const RAIO_FUGA_FORCADA_CORAJOSO_ELEFANTE_NPC = 9; // un. — corajoso que observa foge se o elefante chegar tão perto
const FATOR_DISTANCIA_SEGURA_ELEFANTE_NPC = 1.5;  // × raio de medo — fuga a pé termina aqui
const DURACAO_MAX_FUGA_ELEFANTE_NPC = 8;          // s — teto da fuga a pé
const COOLDOWN_MEDO_ELEFANTE_NPC = 20;            // s — sem re-disparo no mesmo NPC
const INTERVALO_VARREDURA_MEDO_ELEFANTE_NPC = 0.5;
const emMedoElefanteNpc = new Set();              // ents com ia._medoElefante ativo
const estatMedoElefanteNpc = { disparos: 0, fugasCasa: 0, fugasCorrendo: 0, observando: 0 };
//<<< FIM DO TRECHO ORIGINAL 73
//>>> TRECHO ORIGINAL 74
const RAIO_OFERECER_FRUTA_ELEFANTE = 9;            // un. — acima do raio de fuga (6), pra dar pra alimentar antes dele recuar
const RAIO_INTERACAO_ELEFANTE_ALIADO = 8;          // un. — "Acariciar" o aliado (corpo 3x)
const LIMIAR_CONFIANCA_ELEFANTE_DOMESTICADO = 5;
const DISTANCIA_SEGUIR_ELEFANTE_ALIADO = 7;        // un. — distância que ele tenta manter do avatar
const DISTANCIA_CORRIDA_ELEFANTE_ALIADO = 16;      // un. — acima disso, acelera pra alcançar
const VELOCIDADE_SEGUIR_ELEFANTE_ALIADO = 2.4;
const VELOCIDADE_ALCANCE_ELEFANTE_ALIADO = 5.2;
const DISTANCIA_TELEPORTE_ELEFANTE_ALIADO = 45;    // un. — se ficar pra trás/preso, reaparece atrás do avatar
const INTERVALO_BUSCA_ELEFANTE_INTERACAO = 0.15;//<<< FIM DO TRECHO ORIGINAL 74
//>>> TRECHO ORIGINAL 75
const RAIO_PERCEPCAO_FLOR_NPC = 40;          // un. — NPC "vê" uma flor colhível
const CHANCE_FORRAGEAR_FLOR_NPC = 0.35;      // por varredura elegível
const INTERVALO_VARREDURA_FLOR_NPC = 1.0;    // s — varredura de forrageio
const DURACAO_MAX_BUSCA_FLOR_NPC = 25;       // s — desiste da flor
const COOLDOWN_FORRAGEIO_FLOR_NPC = 45;      // s — entre buscas do mesmo NPC
const CHANCE_NPC_COMECA_COM_FLOR = 0.25;     // fração que já nasce com 1 flor
const RAIO_PEGAR_FLOR_NPC = 2.2;             // un. — distância pra colher
const RAIO_PERIGO_LOBO_FLOR_NPC = 11;        // un.
const RAIO_PERIGO_HOSTIL_FLOR_NPC = 13;      // un. — maligno/Errante
const RAIO_PERIGO_PLANTA_FLOR_NPC = 16;      // un. — planta mirando o NPC
const INTERVALO_VARREDURA_PERIGO_FLOR_NPC = 0.4; // s — só quem carrega flor
const TEMPO_PREPARO_FLOR_NPC = 0.5;          // s — alerta antes de lançar
const TEMPO_POS_LANCAMENTO_FLOR_NPC = 0.6;   // s — NPC parado depois do lance
const COOLDOWN_USO_FLOR_NPC = 40;            // s — entre usos do mesmo NPC
const VELOCIDADE_PROJETIL_FLOR_NPC = 20;     // un./s
const DURACAO_MAX_PROJETIL_FLOR_NPC = 2.5;   // s — teto de voo
const RAIO_IMPACTO_PROJETIL_FLOR_NPC = 1.3;  // un. (3D, mira 0,9 acima do chão)
const DANO_FLOR_NPC_ERRANTE = 14;            // Errante usa `hp` direto (como na versão simples)
const emFlorNpc = new Set();                 // ents com ia._florNpcEstado ativo (buscando/preparando/pos)
const npcsComFlorReal = new Set();           // ents que carregam flor (varredura de perigo)
const reservasFlorNpc = new Map();           // índice da flor -> NPC que vai buscá-la
const projeteisFlorNpc = [];                 // bolas lançadas por NPCs
const estatFlorNpc = { inicial: 0, buscas: 0, colhidas: 0, defesas: 0, lobo: 0, maligno: 0, errante: 0, planta: 0, semAlvo: 0 };
//<<< FIM DO TRECHO ORIGINAL 75
//>>> TRECHO ORIGINAL 76
const ILHAS_OCEANO_ANCORAS = [
  { id:'baixio_leste', ancoraX: 170, ancoraZ:  55 },
  { id:'baixio_oeste', ancoraX:-170, ancoraZ:  45 },
  { id:'recife_sul',   ancoraX:  45, ancoraZ: 170 },
  { id:'recife_norte', ancoraX: -60, ancoraZ:-150 }
];
// (nem o chão de areia/gramado, nem a casa, o barco e a família de 3 da Fase 26-B): tudo parte de ILHAS_OCEANO, então basta filtrar a lista.
// Ids possíveis: 'baixio_leste', 'baixio_oeste', 'recife_sul', 'recife_norte'. Para trazer uma ilha de volta, tire o id da lista.
const ILHAS_OCEANO_REMOVIDAS = ['recife_norte'];
//<<< FIM DO TRECHO ORIGINAL 76
//>>> TRECHO ORIGINAL 77
function _ruaP5Faixa(A, B, latx, latz, a, b, yA, yB, saia, uT, vA, vB, vT){
  const pos = [], nor = [], uv = [], idx = [];
  const P = function(S, o, y){ return [S.x + latx * o, y, S.z + latz * o]; };
  pos.push.apply(pos, P(A, a, yA)); pos.push.apply(pos, P(A, b, yA)); pos.push.apply(pos, P(B, b, yB)); pos.push.apply(pos, P(B, a, yB));
  for(let i = 0; i < 4; i++) nor.push(0, 1, 0);
  uv.push(a / uT, vA / vT, b / uT, vA / vT, b / uT, vB / vT, a / uT, vB / vT); idx.push(0, 1, 2, 0, 2, 3);
  [[a, -1], [b, 1]].forEach(function(e){
    const o = e[0], sg = e[1], n = pos.length / 3;
    pos.push.apply(pos, P(A, o, yA)); pos.push.apply(pos, P(B, o, yB)); pos.push.apply(pos, P(B, o, yB - saia)); pos.push.apply(pos, P(A, o, yA - saia));
    for(let i = 0; i < 4; i++) nor.push(latx * sg, 0, latz * sg);
    uv.push(o / uT, vA / vT, o / uT, vB / vT, o / uT, vB / vT, o / uT, vA / vT); idx.push(n, n + 1, n + 2, n, n + 2, n + 3);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  return g;
}
//<<< FIM DO TRECHO ORIGINAL 77
//>>> TRECHO ORIGINAL 78
const ESCALA_MINI_DRAGAO_MONTARIA = 0.32; // bem menor que o Dragão Ancião (chefe, ESCALA_CHEFE_DRAGAO_ANCIAO)
const MULTIPLICADOR_VELOCIDADE_MONTARIA_DRAGAO = 1.8; // a mais rara/especial das 3 montarias (cavalo 1.6x, jacaré 1.5x)
// Espelha exatamente `montariaJacareJogador` (obj + montando, estrutura
// independente de `montariaJogador`) — o jogador pode ter cavalo, jacaré
// E dragão ao mesmo tempo, só não pode estar montado em mais de um por
// vez (ver alternarMontaria).
const montariaDragaoJogador = { obj: null, montando: false };
//<<< FIM DO TRECHO ORIGINAL 78
//>>> TRECHO ORIGINAL 79
const RAIO_CULLING_ENTIDADES = 60;
// Regras de segurança: (1) `obj.visible` tem vários donos (coelho, abrigo de NPC, casa, Robô Quiz) → o núcleo só REEXIBE o que ELE mesmo escondeu (`ocultoPeloCulling`) e nunca briga com outra regra;
// (2) hibernar NÃO congela a ecologia por tempo (respawn/reprodução/vingança) — só o custo por-frame, e quem decide isso é o update de cada ser lendo `estadoSerCulling()`; (3) `forcarAtivaCulling` protege seres críticos (missão/evento/chefe em luta);
// (4) referência padrão = AVATAR (não a câmera), aceitando referência alternativa; (5) nunca lança: callback/obj quebrado = ignora e segue.
const CULLING_ESTADO = { ATIVA: 'ativa', HIBERNANDO: 'hibernando', NAO_RENDERIZADA: 'nao_renderizada' };
//<<< FIM DO TRECHO ORIGINAL 79
//>>> TRECHO ORIGINAL 80
function culling_ocultar(s){
  if(s.naoOcultar || s.ocultoPeloCulling) return;                        // `naoOcultar`: o ser só muda de estado (quem decide esconder é outra regra/dono)
  if(!s.obj){ s.ocultoPeloCulling = true; if(s.aoOcultar){ try{ s.aoOcultar(s); }catch(e){} } return; }   // ser "virtual" (ex.: bando): só callbacks
  if(s.obj.visible === false) return;                                     // já escondido por outra regra: não assumimos a posse
  s.obj.visible = false; s.ocultoPeloCulling = true; if(s.aoOcultar){ try{ s.aoOcultar(s); }catch(e){} }
}
function culling_mostrar(s){
  if(!s.ocultoPeloCulling) return;
  s.ocultoPeloCulling = false;
  if(!s.obj){ if(s.aoMostrar){ try{ s.aoMostrar(s); }catch(e){} } return; }
  if(s.obj.visible === false){ s.obj.visible = true; if(s.aoMostrar){ try{ s.aoMostrar(s); }catch(e){} } }   // se outra regra já reexibiu, só soltamos a posse
}
//<<< FIM DO TRECHO ORIGINAL 80
//>>> TRECHO ORIGINAL 81
function jacarePodeDormirCulling(j){
  if(!j || j.montado || j.presoNoGelo || j.falando) return false;
  const e = j.estadoCombate; if(e === 'defendendo' || e === 'fugindo' || e === 'vingando') return false;
  return true;
}
function elefantePodeDormirCulling(el){
  if(!el || el.domesticado || el._emVinganca || el._foiFeridoNestaFuga || el.emConfronto) return false;
  return el.estado === 'pastando';           // 'afastando' (fugindo do avatar) termina sozinho; fome continua subindo fora daqui
}
//<<< FIM DO TRECHO ORIGINAL 81
//>>> TRECHO ORIGINAL 82
function npcPodeDormirCulling(ent){
  const ia = ent && ent.ia; if(!ia || !ent.obj) return false;
  if(ia.estadoSocial !== 'livre' || ia.escondido || ia.emPraca) return false;
  if(ia.timerGesto > 0 || ia.timerNaCasa > 0 || ia.timerVisitaCasa > 0) return false;
  if(ia.parceiroConversa || ia.alvoCasaPos || ia.abrigoChuvaFase || ia.alvoAbrigoChuva || ia.faseRancor || ia._medoElefante || ia._reacaoCombate) return false;
  if(ia.morrendoIndio || ia._aldeiaMorto || ia._fabricaMorto) return false;
  if(typeof ia.hp === 'number' && ia.hp <= 0) return false;
  return true;
}
const npcsCullingLista = [];
//<<< FIM DO TRECHO ORIGINAL 82
//>>> TRECHO ORIGINAL 83
function calcularPlanoGOAP(ent){
  const ia = ent.ia;
  const p = ia.perfil, c = ia.crencas;
  const opcoes = [
    { nome: 'proteger_se',    utilidade: c.ameacado ? 10 + p.agressividade*2 : 0 },
    { nome: 'socializar',     utilidade: (c.ocupado ? 0 : 1) + p.sociabilidade*3 * (c.noite ? 0.3 : 1) },
    { nome: 'trabalhar',      utilidade: (c.noite ? 0.5 : 2) * (1 - p.preguica) },
    { nome: 'descansar',      utilidade: p.preguica*2 + (c.noite ? 1.5 : 0) },
    { nome: 'chamar_jogador', utilidade: (c.jogador_por_perto && !c.jogador_muito_perto) ? (1 + p.sociabilidade) : 0 }
  ];
  let melhor = opcoes[0];
  for(const o of opcoes){ if(o.utilidade > melhor.utilidade) melhor = o; }
  ia.planoAtual = melhor.nome;
}
//<<< FIM DO TRECHO ORIGINAL 83
//>>> TRECHO ORIGINAL 84
const RAIO_BUSCA_CASA_NPC = 35; // não anda o mapa inteiro atrás de uma casa longe demais
// "consumir donoNpcId numa rotina de dia completa"). Até aqui `donoNpcId`
// só era GRAVADO (casa de NPC de profissão, Distrito Cívico, 12+3 casas
// da vila central — ver comentários "só dado disponível pra uma rotina
// futura" em cada um desses pontos) e nunca LIDO por nenhum sistema: o
// sorteio de "melhor" casa logo abaixo tratava todo NPC igual, inclusive
// os que já têm casa própria vinculada — podendo mandar um NPC "visitar"
// (e desaparecer dentro d) a casa de um vizinho em vez da sua.
//
// Subtipos que representam RESIDÊNCIA de verdade — usado só para
// desempatar quando o mesmo `donoNpcId` aparece em 2 entradas de `casas`
// (NPC de profissão tem casa E estabelecimento de trabalho marcados com
// o mesmo dono, ver criarNpcProfissao; `estabelecimento_trabalho` conta
// como "casa" para ehCasa()/obterCasasCache(), mas não é onde o NPC mora).
const SUBTIPOS_RESIDENCIA_NPC_PROPRIA = new Set([
  'casa_simples','casa_luxo','casa_vila','casa_cozy','casa_craftsman',
  'casa_family_fence','casa_l_villa'
]);
// Procura, dentro da lista já filtrada `casas` (mesma passada por
// atualizarVisitaCasasNPCs), a casa vinculada a este NPC via donoNpcId.
// Prioriza subtipo de residência real sobre estabelecimento de trabalho/
// templo quando as duas entradas existirem para o mesmo dono; retorna
// null se o NPC não tiver nenhuma casa vinculada (maioria dos NPCs do
// jogo hoje — só ganham dono os casos explicitamente listados acima).
function encontrarCasaPropriaDoNpc(npcId, casas){
  let candidataQualquer = null;
  for(const c of casas){
    if(!c.item || c.item.donoNpcId !== npcId) continue;
    if(SUBTIPOS_RESIDENCIA_NPC_PROPRIA.has(c.item.subtipo)) return c;
    if(!candidataQualquer) candidataQualquer = c;
  }
  return candidataQualquer;
}
//<<< FIM DO TRECHO ORIGINAL 84
//>>> TRECHO ORIGINAL 85
const M_DRAGAO = {
  corpo:   new THREE.MeshStandardMaterial({ color:0x6B2620, roughness:0.7, metalness:0.1 }),
  barriga: new THREE.MeshStandardMaterial({ color:0xD69B5C, roughness:0.6 }),
  asa:     new THREE.MeshStandardMaterial({ color:0x3A120F, roughness:0.8, side:THREE.DoubleSide }),
  chifre:  new THREE.MeshStandardMaterial({ color:0x342620, roughness:0.5, metalness:0.3 }),
  olho:    new THREE.MeshStandardMaterial({ color:0xFFD700, roughness:0.2, metalness:0.3, emissive:0xFF8800, emissiveIntensity:0.4 }),
  garra:   new THREE.MeshStandardMaterial({ color:0x241f1c, roughness:0.4, metalness:0.6 }),
  dente:   new THREE.MeshStandardMaterial({ color:0xF2ECD8, roughness:0.3 }),
  narina:  new THREE.MeshStandardMaterial({ color:0x1A1210, roughness:0.9 }),
};
//<<< FIM DO TRECHO ORIGINAL 85
//>>> TRECHO ORIGINAL 86
const DRAGAO_NUVENS_CACA_ATIVA = true;
const MAX_DRAGOES_CACANDO_NUVENS = 1;
const GRACA_CHEGADA_NUVENS_DRAGAO = 15;          // s nas nuvens antes de poder ser detectado
const RAIO_DETECCAO_DRAGAO_NUVENS = 140;         // distância horizontal dragão→jogador
const TEMPO_EXPOSICAO_DETECCAO_NUVENS_DRAGAO = 4; // s de exposição acumulada pra ser "avistado"
const COOLDOWN_CACA_NUVENS_DRAGAO = 60;          // s de descanso depois de cada caçada
const ALTURA_ORBITA_DRAGAO_NUVENS = 10;          // acima do avatar ao circular/aproximar
const RAIO_ORBITA_DRAGAO_NUVENS = 20;
const VEL_ANGULAR_ORBITA_DRAGAO_NUVENS = 0.7;    // rad/s
const TEMPO_ORBITA_DRAGAO_NUVENS = 3;            // s circulando antes de cada mergulho
const VEL_APROXIMACAO_DRAGAO_NUVENS = 18;
const VEL_INVESTIDA_DRAGAO_NUVENS = 20;
const DIST_TRAVA_MIRA_INVESTIDA_NUVENS = 16;     // a partir daqui a direção do mergulho não acompanha mais o jogador
const TEMPO_MAX_INVESTIDA_DRAGAO_NUVENS = 3.5;
const OFFSET_ALTURA_INVESTIDA_NUVENS = 3;        // altura do dragão acima do avatar no mergulho (mesma folga da perseguição normal)
const RAIO_CONTATO_INVESTIDA_NUVENS = 3.2;       // mesmo raio de captura já usado pelo dragão (RAIO_CAPTURA_DRAGAO)
const TOLERANCIA_ALTURA_CONTATO_NUVENS = 4.5;
const TEMPO_RECUPERACAO_DRAGAO_NUVENS = 2.2;
const MAX_INVESTIDAS_DRAGAO_NUVENS = 3;
const DANO_INVESTIDA_DRAGAO_NUVENS = 6;          // × fatorDificuldadeGeral()
const CHANCE_CAPTURA_INVESTIDA_NUVENS = 0.35;
const VEL_CARGA_DRAGAO_NUVENS = 17;
//<<< FIM DO TRECHO ORIGINAL 86
//>>> TRECHO ORIGINAL 87
function suavizarAlturaDragaoNuvens(dragao, alvoY, taxa, delta){
  dragao.alturaVooAtual += (alvoY - dragao.alturaVooAtual) * Math.min(1, delta * taxa);
  dragao.obj.position.y = dragao.alturaVooAtual;
}
function virarDragaoNuvens(dragao, anguloAlvo, taxa, delta){
  let diff = anguloAlvo - dragao.obj.rotation.y;
  diff = Math.atan2(Math.sin(diff), Math.cos(diff));
  dragao.obj.rotation.y += diff * Math.min(1, delta * taxa);
}
function inclinarDragaoNuvens(dragao, alvoX, delta){
  dragao.obj.rotation.x += (alvoX - dragao.obj.rotation.x) * Math.min(1, delta * 3);
}
//<<< FIM DO TRECHO ORIGINAL 87
//>>> TRECHO ORIGINAL 88
const dragoesMontanha = [];
const NUM_DRAGOES = 1; // pedido do usuário: "adicione um dragão" (singular)
const RAIO_VOO_DRAGAO_MIN = 150; // mesmo anel fixo de montanhas do mapa
const RAIO_VOO_DRAGAO_MAX = 195; // (ver alturaTerrenoBase, dist 150-195)
const ALTURA_VOO_DRAGAO = 42;    // acima da altura típica dos picos (~35-45)
const RAIO_PERCEPCAO_DRAGAO = 55; // grande: o dragão vê de cima, voando
const RAIO_CAPTURA_DRAGAO = 3.2;
const RAIO_FOGO_DRAGAO = 10; // raio de perigo do jato de fogo pro jogador
// --- NOVO (pedido do usuário): o dragão também enxerga e persegue o
// PRÓPRIO JOGADOR, não só a fauna selvagem. Segue a mesma convenção de
// "dano sem HP" já usada em todo o jogo (perda de moeda), nunca uma morte
// de verdade. Três raios distintos, do mais amplo ao mais estreito:
// ALERTA (avisa o jogador que o dragão está perto, tempo pra reagir),
// VISAO (a partir daqui o dragão "vê" o jogador e parte pra cima dele,
// se ele não estiver escondido) e CAPTURA (mesmo raio de captura da
// fauna, reaproveitado).
const RAIO_ALERTA_DRAGAO_JOGADOR = 38;
const RAIO_VISAO_DRAGAO_JOGADOR = 26;
//<<< FIM DO TRECHO ORIGINAL 88
//>>> TRECHO ORIGINAL 89
const RAIO_ALERTA_DRAGAO_INDIO = 30; // grito/pânico começa aqui
const RAIO_VISAO_DRAGAO_INDIO = 20;  // dragão parte pra cima do índio a partir daqui
const RAIO_QUASE_PEGOU_INDIO_DRAGAO = 3.2; // mesmo raio de captura do jogador/fauna — a partir da 7.3, deixou de ser SÓ um susto (ver CHANCE_CAPTURA_INDIO_DRAGAO)
// MORTE PERMANENTE do índio caçador. Reaproveita o bloco de perseguição
// da 7.1 — só troca o desfecho do "quase pegou": em vez de SEMPRE só
// assustar e recuar, agora há uma chance real de captura de verdade.
// Índio "quase pegou" mas não capturado continua caindo no mesmo susto
// e recuo de sempre (ver bloco 'perseguirIndio' em atualizarDragoes) —
// nem todo encontro precisa ser fatal, senão o Vale ficaria vazio rápido
// demais.
const CHANCE_CAPTURA_INDIO_DRAGAO = 0.35;
// Offset das garras específico pro índio (corpo menor que o do jogador) —
// mesmo espírito de OFFSET_JOGADOR_GARRAS_DRAGAO, valores próprios.
const OFFSET_INDIO_GARRAS_DRAGAO = new THREE.Vector3(0, -2.6, 1.0);
//<<< FIM DO TRECHO ORIGINAL 89
//>>> TRECHO ORIGINAL 90
const GRAVIDADE_QUEDA_INDIO_DRAGAO = -32;
// degrau da prioridade de alvo do dragão: jogador > índio > NPC de aldeia
// > fauna (mesma convenção de dois raios já usada nas etapas 7.1/7.3).
// ALERTA dispara só um susto coletivo (toast + balão de fala + queda de
// humor, sem perseguição real) em qualquer aldeia que o dragão sobrevoe
// perto o bastante; VISÃO faz o dragão de fato escolher um NPC daquela
// aldeia (o mais próximo, de qualquer aldeia carregada) e ir atrás pra
// devorar. IMPORTANTE (escopo desta etapa): a aldeia NUNCA revida contra
// o dragão aqui — isso ficaria misturado com o sistema de dano ao dragão
// da Etapa 7.6 (hoje só a Lança Anti-Dragão fere o dragão; esta etapa não
// muda isso).
const RAIO_ALERTA_DRAGAO_ALDEIA = 34;
const RAIO_VISAO_DRAGAO_ALDEIA = 24;
const RAIO_DEVORAR_NPC_ALDEIA_DRAGAO = 3.2; // mesmo raio de captura já usado pra fauna/índio
const COOLDOWN_TOAST_SUSTO_ALDEIA_DRAGAO = 8;//<<< FIM DO TRECHO ORIGINAL 90

export { construirGrupoAcessorio, ALTURA_VETOR_VELOCIDADE_PREVIEW_AVATAR, LIMIAR_MINIMO_VETOR_VELOCIDADE_PREVIEW_AVATAR, ESCALA_VETOR_VELOCIDADE_PREVIEW_AVATAR, COMPRIMENTO_MIN_VETOR_VELOCIDADE_PREVIEW_AVATAR, COMPRIMENTO_MAX_VETOR_VELOCIDADE_PREVIEW_AVATAR, COR_VETOR_VELOCIDADE_PREVIEW_AVATAR, atualizarBotaoPreviewWireframeEditorAvatar, atualizarBotaoPreviewEixosEditorAvatar, atualizarBotaoPreviewVetorVelocidadeEditorAvatar, atualizarBotaoPreviewFpsEditorAvatar, atualizarBotaoPreviewCameraExtraEditorAvatar, atualizarBotaoPreviewComparacaoPadraoEditorAvatar, DURACAO_ESQUIVA, COOLDOWN_ESQUIVA, MULTIPLICADOR_ESQUIVA, DURACAO_INVULNERAVEL_POS_DANO, REDUCAO_DANO_BLOQUEIO, DURACAO_JANELA_PARRY, calcularEstadosCoracoes, renderizarFileiraCoracoes, ARVORE_TALENTOS, hubLojaEstrela, hubLojaMontarSecoes, hubLojaSlotsVitrine, hubLojaItemMaisPerto, HUB_LOJA_VEND, HUB_LOJA_FALAS, hubLojaM, hubLojaCx, hubLojaCaixa, hubLojaCil, hubLojaCabo, HUB_LOJA_METAL, hubLojaChapeuCogumelo, hubLojaEmpurrarCaixas, ljxCapZona, ljxObstaculos, ljxSobrepoe, ljxTapFolga, ljxRetsZona, LJX_SETORES, ljxSetorDe, LJX_LUMI_FALAS, LJX_GUIA_ESTADO, ljxGuiaZonaPerto, LJX_USO_CURADO, LJX_USO_CLASSES, ljxUsoDe, ljxUsoLinha, LJX_BOMBA_GRUPOS, LJX_ENGENHOCA_CURADA, ljxBombaDestaques, ljxBombaDe, ljxBombaLinha, ljxTransQtd, ljxTransAvaliar, ljxArenaDist, ljxArenaBombaSimular, ljxArenaMult, ljxArenaClamp, ljxArenaPodeEntrar, CHX_CFG, CHX, ljnEscolherItem, ljnPosicaoFila, ljnEntrarFila, ljnAvancarFila, ljnTemAvatarNaFila, ljnRemoverAvatar, lj5Alvo, lj5MaisPerto, CH6_CFG, CH6, ch6Pressao, ch6DanoSerp, ch6SerpAlvoVAtordoada, HUB_CA_K, HUB_CA_CFG, HUB_CA_EST, hubCaOrdemAngulos, hubCaParaMundo, hubCaCirculosMundo, HUB_CA_FALAS, hubCaAurora, HUB_CA_ICONES_TIPO, hubCaEstadoMissao, hubCaSelecionarCartazes, hubCaResumoMissoes, hubCaQuebrar, hubLeoContorno, hubLeoCaminho, HUB_LEO_ACOES, hubLeoDecidir, hubCaCoopRecompensaDisponivel, hubCaCoopMarcarColetada, hubCaPaginaDe, hubCaAgoraPg, HUB_CV, HUB_CV_PAPEL, HUB_CV_TITULOS, HUB_CV_LOOKS, HUB_CV_EST, hubCvCaminho, hubCvPontoEm, hubCvSlotPos, hubCvAnimar, hubCvMapaTex, hubCvNotaTex, hubMqFaseAtiva, hubMqLinhaHud, hubMqComporHud, hubMqDecidirCartao, hubMqCartaoCss, hubMq3Css, HUB_MQ4_LUMI, hubMq4Prio, hubMq4NomeTobias, hubMq4Enfileirar, hubMq4Escolher, hubMq4TextoToast, HUB_MQ5_DESCOBERTA, HUB_MQ5_DICAS, hubMq6Css, hubMq7BaseEstavel, hubMq7Css, POSES_EDITOR_AVATAR, POSES_IDLE_REAL_AVATAR, atualizarPillSliderEditorAvatar, MAPA_SLIDERS_LOCOMOCAO_EDITOR_AVATAR, atualizarPillSliderLocomocaoEditorAvatar, MAPA_SLIDERS_SALTO_EDITOR_AVATAR, atualizarPillSliderSaltoEditorAvatar, atualizarBotaoAlturaVariavelEditorAvatar, MAPA_SLIDERS_VOO_EDITOR_AVATAR, atualizarPillSliderVooEditorAvatar, MAPA_SLIDERS_ARTICULACOES_BRACOS_EDITOR_AVATAR, obterValorArticulacaoEditorAvatar, definirValorArticulacaoEditorAvatar, atualizarPillSliderArticulacaoEditorAvatar, MAPA_SLIDERS_ARTICULACOES_PERNAS_EDITOR_AVATAR, MAPA_SLIDERS_SOCO_EDITOR_AVATAR, obterValorAtaqueEditorAvatar, definirValorAtaqueEditorAvatar, atualizarPillSliderSocoEditorAvatar, abrirAbaEditorAvatar, CATEGORIAS_PAINEL_MUNDO_DINAMICA, ehCasa, criarPortaComPivo, definirJanelasLuzPapelao, toggleCasaPapelao, CATALOGO_MOVEIS, NUM_SALAMANDRAS_CAVERNA_INTERIOR, VIDA_SALAMANDRA_MAGMA, DANO_SALAMANDRA_MAGMA, VELOCIDADE_SALAMANDRA_MAGMA, RAIO_OBSTACULO_SALAMANDRA, RAIO_PERSEGUICAO_SALAMANDRA, RAIO_ATAQUE_SALAMANDRA, COOLDOWN_ATAQUE_SALAMANDRA, DURACAO_SALTO_ATAQUE_SALAMANDRA, LIMITE_PERSEGUICAO_SALAMANDRA, DURACAO_MERGULHO_SALAMANDRA, RECOMPENSA_ESTRELAS_SALAMANDRA, DANO_ARMA_LEVE_CAVERNA, DANO_ARMA_PESADA_CAVERNA, DANO_PROJETIL_ELEMENTAL_CAVERNA, DANO_FLECHA_CAVERNA, DANO_BOMBA_CAVERNA, RAIO_LOD_SALAMANDRA_PERTO, RAIO_LOD_SALAMANDRA_MEDIO, RAIO_LOD_SALAMANDRA_LONGE, INTERVALO_LOD_SALAMANDRA_THROTTLE, NUM_MORCEGOS_CRISTALINO_CAVERNA_INTERIOR, VIDA_MORCEGO_CRISTALINO, DANO_MORCEGO_CRISTALINO, VELOCIDADE_MORCEGO_CRISTALINO, VELOCIDADE_MERGULHO_MORCEGO_CRISTALINO, RAIO_OBSTACULO_MORCEGO_CRISTALINO, RAIO_DETECCAO_MORCEGO_CRISTALINO, RAIO_ATAQUE_MORCEGO_CRISTALINO, COOLDOWN_ATAQUE_MORCEGO_CRISTALINO, DURACAO_MERGULHO_MORCEGO_CRISTALINO, RECOMPENSA_ESTRELAS_MORCEGO_CRISTALINO, RAIO_LOD_MORCEGO_CRISTALINO_PERTO, RAIO_LOD_MORCEGO_CRISTALINO_MEDIO, RAIO_LOD_MORCEGO_CRISTALINO_LONGE, INTERVALO_LOD_MORCEGO_CRISTALINO_THROTTLE, NUM_PEDREGULHOS_CAVERNA_INTERIOR, VIDA_PEDREGULHO_VIVO, DANO_PEDREGULHO_VIVO, VELOCIDADE_PEDREGULHO_VIVO, RAIO_OBSTACULO_PEDREGULHO, RAIO_DESPERTAR_PEDREGULHO, RAIO_ATAQUE_PEDREGULHO, COOLDOWN_ATAQUE_PEDREGULHO, DURACAO_INVESTIDA_PEDREGULHO, DURACAO_ATORDOADO_PEDREGULHO, MULTIPLICADOR_DANO_ATORDOADO_PEDREGULHO, LIMITE_PERSEGUICAO_PEDREGULHO, RECOMPENSA_ESTRELAS_PEDREGULHO, RAIO_LOD_PEDREGULHO_PERTO, RAIO_LOD_PEDREGULHO_MEDIO, RAIO_LOD_PEDREGULHO_LONGE, INTERVALO_LOD_PEDREGULHO_THROTTLE, NUM_LAGARTOS_CAVERNA_INTERIOR, VIDA_LAGARTO_VULCANICO, DANO_LAGARTO_VULCANICO, VELOCIDADE_LAGARTO_VULCANICO, RAIO_OBSTACULO_LAGARTO, RAIO_GUARDA_LAGARTO, RAIO_DETECCAO_LAGARTO, RAIO_ATAQUE_LAGARTO, COOLDOWN_ATAQUE_LAGARTO, DURACAO_PREPARACAO_LAGARTO, DURACAO_INVESTIDA_LAGARTO, RECOMPENSA_ESTRELAS_LAGARTO, RAIO_LOD_LAGARTO_PERTO, RAIO_LOD_LAGARTO_MEDIO, RAIO_LOD_LAGARTO_LONGE, INTERVALO_LOD_LAGARTO_THROTTLE, NUM_MINHOCAS_CAVERNA_INTERIOR, VIDA_MINHOCA_MAGMA, DANO_AREA_MINHOCA_MAGMA, RAIO_DANO_AREA_MINHOCA, RAIO_DETECCAO_MINHOCA, RAIO_OBSTACULO_MINHOCA, DURACAO_EMERGINDO_MINHOCA, DURACAO_EXPOSTA_MINHOCA, DURACAO_SUBMERGINDO_MINHOCA, COOLDOWN_ESCONDIDA_MINHOCA_MIN, COOLDOWN_ESCONDIDA_MINHOCA_VAR, RECOMPENSA_ESTRELAS_MINHOCA, RAIO_LOD_MINHOCA_PERTO, RAIO_LOD_MINHOCA_MEDIO, RAIO_LOD_MINHOCA_LONGE, INTERVALO_LOD_MINHOCA_THROTTLE, VIDA_GOLEM_NUCLEO, DANO_GOLEM_NUCLEO_FASE, DANO_SLAM_GOLEM_NUCLEO, DANO_INVESTIDA_GOLEM_NUCLEO, VELOCIDADE_GOLEM_FASE, RAIO_OBSTACULO_GOLEM, RAIO_GUARDA_GOLEM, RAIO_DETECCAO_GOLEM, RAIO_ATAQUE_GOLEM, RAIO_SLAM_GOLEM, RAIO_INVESTIDA_GOLEM, COOLDOWN_ATAQUE_GOLEM, DURACAO_PREPARACAO_GOLEM_FASE, DURACAO_ATAQUE_GOLEM, DURACAO_SLAM_GOLEM, DURACAO_PREPARACAO_INVESTIDA_GOLEM, DURACAO_INVESTIDA_GOLEM, LIMIAR_FASE2_GOLEM, LIMIAR_FASE3_GOLEM, RECOMPENSA_ESTRELAS_GOLEM, NIVEL_AMEACA_MINIMO_GOLEM, RAIO_LOD_GOLEM_PERTO, RAIO_LOD_GOLEM_MEDIO, RAIO_LOD_GOLEM_LONGE, INTERVALO_LOD_GOLEM_THROTTLE, RAIO_CHAO_INSTAVEL_CE10, DANO_COLAPSO_CHAO_INSTAVEL_CE10, DURACAO_ESTAVEL_CHAO_INSTAVEL_CE10_MIN, DURACAO_ESTAVEL_CHAO_INSTAVEL_CE10_VAR, DURACAO_TREMENDO_CHAO_INSTAVEL_CE10, DURACAO_COLAPSANDO_CHAO_INSTAVEL_CE10, DURACAO_RECUPERANDO_CHAO_INSTAVEL_CE10, COR_CHAO_INSTAVEL_ESTAVEL, COR_CHAO_INSTAVEL_TREMENDO, COR_CHAO_INSTAVEL_COLAPSANDO, RAIO_IMPACTO_ROCHA_CE10, DANO_IMPACTO_ROCHA_CE10, DURACAO_PRESA_ROCHA_CE10_MIN, DURACAO_PRESA_ROCHA_CE10_VAR, DURACAO_TREMENDO_ROCHA_CE10, DURACAO_CAINDO_ROCHA_CE10, DURACAO_NO_CHAO_ROCHA_CE10, DURACAO_DISSOLVENDO_ROCHA_CE10, RAIO_OBSTACULO_ROCHA_CE10, COR_ROCHA_CE10_BASE, COR_ROCHA_CE10_RACHADURA, RAIO_LAVA_ASCENDENTE_CE10, DANO_TICK_LAVA_ASCENDENTE_CE10, INTERVALO_TICK_LAVA_ASCENDENTE_CE10, DURACAO_BAIXO_LAVA_CE10_MIN, DURACAO_BAIXO_LAVA_CE10_VAR, DURACAO_SUBINDO_LAVA_CE10, DURACAO_ALTO_LAVA_CE10, DURACAO_DESCENDO_LAVA_CE10, ALTURA_MAX_LAVA_ASCENDENTE_CE10, ESCALA_LAVA_CE10_BAIXO, ESCALA_LAVA_CE10_ALTO, COR_LAVA_CE10_FRIA, COR_LAVA_CE10_QUENTE, DIALOGO_PROFESSOR_AULA_HOJE, FALAS_CHAMAR_ATENCAO_NPC, FALAS_TERRITORIO_ALDEIA, PALETA_ROUPA_NPC, GEO_OLHO_NPC, MAT_OLHO_NPC, GEO_BOCA_NPC, MAT_BOCA_NPC, GEO_CABELO_NPC, PALETA_CABELO_NPC, _pontoCorpoIndioTmp, pontoCorpoIndio, NPCS_ALDEIA_DERRUBADOS, TEMPO_RESPAWN_INDIO_ALDEIA, RAIO_PERCEPCAO_ATAQUE_NPC_FABRICA, CHANCE_CORAJOSO_NPC_FABRICA, hashEstavelIdNpc, RAIO_MEDO_ELEFANTE_NPC, RAIO_FUGA_FORCADA_CORAJOSO_ELEFANTE_NPC, FATOR_DISTANCIA_SEGURA_ELEFANTE_NPC, DURACAO_MAX_FUGA_ELEFANTE_NPC, COOLDOWN_MEDO_ELEFANTE_NPC, INTERVALO_VARREDURA_MEDO_ELEFANTE_NPC, emMedoElefanteNpc, estatMedoElefanteNpc, RAIO_OFERECER_FRUTA_ELEFANTE, RAIO_INTERACAO_ELEFANTE_ALIADO, LIMIAR_CONFIANCA_ELEFANTE_DOMESTICADO, DISTANCIA_SEGUIR_ELEFANTE_ALIADO, DISTANCIA_CORRIDA_ELEFANTE_ALIADO, VELOCIDADE_SEGUIR_ELEFANTE_ALIADO, VELOCIDADE_ALCANCE_ELEFANTE_ALIADO, DISTANCIA_TELEPORTE_ELEFANTE_ALIADO, INTERVALO_BUSCA_ELEFANTE_INTERACAO, RAIO_PERCEPCAO_FLOR_NPC, CHANCE_FORRAGEAR_FLOR_NPC, INTERVALO_VARREDURA_FLOR_NPC, DURACAO_MAX_BUSCA_FLOR_NPC, COOLDOWN_FORRAGEIO_FLOR_NPC, CHANCE_NPC_COMECA_COM_FLOR, RAIO_PEGAR_FLOR_NPC, RAIO_PERIGO_LOBO_FLOR_NPC, RAIO_PERIGO_HOSTIL_FLOR_NPC, RAIO_PERIGO_PLANTA_FLOR_NPC, INTERVALO_VARREDURA_PERIGO_FLOR_NPC, TEMPO_PREPARO_FLOR_NPC, TEMPO_POS_LANCAMENTO_FLOR_NPC, COOLDOWN_USO_FLOR_NPC, VELOCIDADE_PROJETIL_FLOR_NPC, DURACAO_MAX_PROJETIL_FLOR_NPC, RAIO_IMPACTO_PROJETIL_FLOR_NPC, DANO_FLOR_NPC_ERRANTE, emFlorNpc, npcsComFlorReal, reservasFlorNpc, projeteisFlorNpc, estatFlorNpc, ILHAS_OCEANO_ANCORAS, ILHAS_OCEANO_REMOVIDAS, _ruaP5Faixa, ESCALA_MINI_DRAGAO_MONTARIA, MULTIPLICADOR_VELOCIDADE_MONTARIA_DRAGAO, montariaDragaoJogador, RAIO_CULLING_ENTIDADES, CULLING_ESTADO, culling_ocultar, culling_mostrar, jacarePodeDormirCulling, elefantePodeDormirCulling, npcPodeDormirCulling, npcsCullingLista, calcularPlanoGOAP, RAIO_BUSCA_CASA_NPC, SUBTIPOS_RESIDENCIA_NPC_PROPRIA, encontrarCasaPropriaDoNpc, M_DRAGAO, DRAGAO_NUVENS_CACA_ATIVA, MAX_DRAGOES_CACANDO_NUVENS, GRACA_CHEGADA_NUVENS_DRAGAO, RAIO_DETECCAO_DRAGAO_NUVENS, TEMPO_EXPOSICAO_DETECCAO_NUVENS_DRAGAO, COOLDOWN_CACA_NUVENS_DRAGAO, ALTURA_ORBITA_DRAGAO_NUVENS, RAIO_ORBITA_DRAGAO_NUVENS, VEL_ANGULAR_ORBITA_DRAGAO_NUVENS, TEMPO_ORBITA_DRAGAO_NUVENS, VEL_APROXIMACAO_DRAGAO_NUVENS, VEL_INVESTIDA_DRAGAO_NUVENS, DIST_TRAVA_MIRA_INVESTIDA_NUVENS, TEMPO_MAX_INVESTIDA_DRAGAO_NUVENS, OFFSET_ALTURA_INVESTIDA_NUVENS, RAIO_CONTATO_INVESTIDA_NUVENS, TOLERANCIA_ALTURA_CONTATO_NUVENS, TEMPO_RECUPERACAO_DRAGAO_NUVENS, MAX_INVESTIDAS_DRAGAO_NUVENS, DANO_INVESTIDA_DRAGAO_NUVENS, CHANCE_CAPTURA_INVESTIDA_NUVENS, VEL_CARGA_DRAGAO_NUVENS, suavizarAlturaDragaoNuvens, virarDragaoNuvens, inclinarDragaoNuvens, dragoesMontanha, NUM_DRAGOES, RAIO_VOO_DRAGAO_MIN, RAIO_VOO_DRAGAO_MAX, ALTURA_VOO_DRAGAO, RAIO_PERCEPCAO_DRAGAO, RAIO_CAPTURA_DRAGAO, RAIO_FOGO_DRAGAO, RAIO_ALERTA_DRAGAO_JOGADOR, RAIO_VISAO_DRAGAO_JOGADOR, RAIO_ALERTA_DRAGAO_INDIO, RAIO_VISAO_DRAGAO_INDIO, RAIO_QUASE_PEGOU_INDIO_DRAGAO, CHANCE_CAPTURA_INDIO_DRAGAO, OFFSET_INDIO_GARRAS_DRAGAO, GRAVIDADE_QUEDA_INDIO_DRAGAO, RAIO_ALERTA_DRAGAO_ALDEIA, RAIO_VISAO_DRAGAO_ALDEIA, RAIO_DEVORAR_NPC_ALDEIA_DRAGAO, COOLDOWN_TOAST_SUSTO_ALDEIA_DRAGAO };
concluir('lote-folha-13', __t0);
