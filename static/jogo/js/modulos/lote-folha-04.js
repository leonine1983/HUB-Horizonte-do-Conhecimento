// [M5 Etapa 6] Lote de funções/constantes folha (fechadas: só usam o próprio lote, THREE e globais do navegador), movidas na Etapa 6. Os trechos entre os marcadores são ORIGINAIS de modulo-principal.js,
// movidos sem alterar a lógica (sha256 no manifesto).
import { marcar, concluir } from '../nucleo/registro-modulos.js';
import { THREE } from '../nucleo/carregador-three.js';
const __t0 = marcar('lote-folha-04');
//>>> TRECHO ORIGINAL 1
const DURACAO_INVULNERAVEL_POS_DANO_INIMIGO_MS = 120;
// [NOVO — Fase 6, Etapa 6.2: Sistema de Dano Unificado] Núcleo MECÂNICO
// mínimo compartilhado por todo dano que usa o formato `ent.ia.hp`
// (subtrair HP + atualizar texto do sprite + informar se o alvo
// morreu). Extraído a partir da AUDITORIA-FASE6_1-sistema-dano.md, que
// encontrou 4 pontos do código reimplementando essa mesma sequência
// byte a byte: mordida de lobo em índio caçador (abaixo),
// aplicarDanoNpcPorMaligno, aplicarDanoNpcErrante e a defesa da aldeia
// contra maligno invasor (dentro de atualizarInvasoesAldeia).
// Só a parte mecânica foi unificada — cada chamador continua decidindo
// por conta própria QUAL função de morte chamar e QUAIS efeitos extras
// disparar (balão de fala, formato de emoji etc.), porque isso é
// intencionalmente diferente entre eles (documentado na auditoria).
// `textoSprite` é uma função `(ia) => string`; passe `null` pra pular a
// atualização de sprite (caso da defesa da aldeia, que nunca teve
// sprite próprio nesse ponto).
// NÃO usado por: aplicarAcertoArma (dano de arma do jogador — tem
// combo/finisher/maestria próprios), aplicarDanoStatusEffectAEntidade
// (queimadura etc. — não deve acionar combo/finisher), o combate do
// lobo aliado (fórmula própria de dano por força+nível, ver
// aplicarAtaqueLoboAliadoEmAlvo), o Errante-como-ALVO (usa `alvo.hp`
// direto, sem `.ia`) nem o Dragão de montanha (`dragao.hp` transiente,
// `undefined`=cheio) — decisão de escopo da auditoria 6.1, formatos de
// dado incompatíveis não valem o risco de adaptar agora.
function aplicarDanoIaComSprite(ia, dano, textoSprite){
  if(!ia || ia.hp === undefined || ia.hp <= 0) return false;
  // [NOVO — Etapa 6.3] ver comentário grande acima da constante.
  const agora = Date.now();
  if(ia._invulneravelAteMs && agora < ia._invulneravelAteMs) return false;
  ia.hp -= dano;
  ia._invulneravelAteMs = agora + DURACAO_INVULNERAVEL_POS_DANO_INIMIGO_MS;
  if(textoSprite && ia.sprite && ia.sprite.userData && ia.sprite.userData.atualizarTexto){
    ia.sprite.userData.atualizarTexto(textoSprite(ia));
    ia.sprite.visible = true;
  }
  return ia.hp <= 0;
}
// Chamada a cada mordida do estado 'atacar' do lobo quando a ameaça mais
// perto é um índio caçador (ver atualizarLobosSelvagens) — mesmo dano
// (DANO_ATAQUE_LOBO) usado contra o avatar, sem uma fórmula separada.
// [NOVO — Fase 14, "Flores de Fogo/Gelo para NPCs" (item 6)] Decisão do
// usuário sobre quem reage: índios caçadores (contra lobo) e índios de
// aldeia (contra Errante/maligno) — a vila da Fábrica (Marcos/Juliane/Sr.
// Rufino etc.) não leva dano de NENHUM inimigo hoje, então ficou de fora
// por não ter cenário real pra reagir. Sem o "sistema de coleta/
// inventário de NPC" citado como dependência no roadmap (não existe no
// jogo): cada NPC elegível "já carrega" ou não uma Flor de Fogo/Gelo,
// sorteado uma única vez por instância — mesmo padrão de
// hashEstavelIdNpc(...) < X já usado por ia._corajosoCombate — e guardado
// em ia._temFlorDefesa. Só reage numa situação de perigo de verdade (HP
// já <= 50%, LIMIAR_HP_DEFESA_FLOR_NPC) e só UMA vez por NPC
// (ia._florDefesaUsada) — não vira um NPC combatente permanente, só um
// susto pontual que devolve um golpe só (DANO_FLOR_DEFESA_NPC) no
// agressor. Sem projétil visual novo: reaproveita 100% o mesmo
// explodirEstrelas() já usado em todo o jogo pra impacto (cor de
// fogo/gelo sorteada) e as funções de dano/morte que cada inimigo já
// tinha antes desta etapa (matarLoboPorArma/removerMaligno/
// derrotarErrante) — nenhuma delas foi alterada.
const CHANCE_NPC_TEM_FLOR_DEFESA = 0.35; // ~1/3 dos NPCs elegíveis carrega uma flor
const LIMIAR_HP_DEFESA_FLOR_NPC = 0.5;   // só reage com HP <= 50% do máximo
const DANO_FLOR_DEFESA_NPC = 14;//<<< FIM DO TRECHO ORIGINAL 1
//>>> TRECHO ORIGINAL 2
const TEMPO_MEMORIA_AMEACA_LOBO_ALIADO = 6; // segundos que o lobo continua defendendo depois do último dano ao jogador, antes de "esquecer" e voltar a seguir
const DISTANCIA_ABANDONO_DEFESA_LOBO_ALIADO = 18; // se a ameaça ficar mais longe que isso DO JOGADOR, o lobo desiste (evita puxar o aliado pro mapa inteiro atrás de um inimigo em fuga)
const DANO_CONTRA_LOBO_ALIADO = 5; // [DECISÃO] contra-ataque simplificado: um valor único pra qualquer tipo de ameaça, em vez de ler a fórmula de dano própria de cada uma (índio/lobo/verme/maligno) — suficiente pra dar peso real ao HP do aliado sem duplicar 4 sistemas de combate diferentes
// [DECISÃO DE ESCOPO — 9b] o escaneamento de ameaça do aliado cobre
// índios caçadores hostis, lobos selvagens, vermes da areia e malignos
// comuns — NÃO inclui chefes (chefesAtivos) nem lacaios do Obscuron
// (lacaiosObscuronAtivos): esses têm fases/temporizadores próprios
// (`emBatalha`, invocação de lacaios etc.) não verificados pra
// interação seguura com um atacante externo ao combate scriptado do
// jogador. Registrado como pendência/decisão em aberto pro usuário no
// checkpoint desta etapa, caso queira expandir depois.
// =====================================================================
// [NOVO — PLANO "SISTEMA DE LOBOS", Etapa 9/12 — Lobo Aliado,
// =====================================================================
// Decisões do usuário: (1) `nivelAliado` melhora TUDO combinado — dano,
// HP máximo e velocidade — escalado junto por nível, em vez de um
// atributo isolado; (2) várias fontes de XP, mas o item de treino
// (3ª fonte, prevista desde a 9a) fica FORA de escopo desta sub-etapa —
// só combate + convívio agora; (3) curva gradual, vários níveis (10+).
const NIVEL_MAX_ALIADO = 10; // teto de evolução — decisão do usuário: "vários níveis (10+), curva mais gradual"
const XP_BASE_NIVEL_ALIADO = 20; // constante da curva de XP necessária por nível
const EXPOENTE_CURVA_NIVEL_ALIADO = 1.4; // XP necessária cresce como nível^1.4 — gradual, sem ficar trivial nos níveis altos nem impossível nos baixos
const BONUS_POR_NIVEL_ALIADO = 0.07; // 7% de bônus (dano/HP máx/velocidade) por nível acima do 1º — no nível 10 = +63%
const XP_COMBATE_ALIADO_POR_TIPO = { indio: 15, lobo: 10, verme: 12, maligno: 20 }; // XP por abate feito PELO aliado; índio/maligno valem mais por serem ameaças mais "caras" de enfrentar
const XP_CONVIVIO_ALIADO_POR_MINUTO = 2; // XP ganho por minuto com o lobo ATIVO (seguindo OU defendendo), independente de combate
// XP necessária pra sair do `nivel` atual pro próximo.
function xpNecessariaProximoNivelAliado(nivel){
  return Math.round(XP_BASE_NIVEL_ALIADO * Math.pow(nivel, EXPOENTE_CURVA_NIVEL_ALIADO));
}
// Multiplicador combinado de dano/HP máximo/velocidade pelo nível do
// aliado (decisão do usuário: nível melhora "tudo combinado", não um
// atributo isolado).
function multiplicadorNivelAliado(lobo){
  return 1 + (lobo.nivelAliado - 1) * BONUS_POR_NIVEL_ALIADO;
}
// Recalcula hpMax do aliado a partir da base individual por `forca`
// (fixada na primeira vez que ele entra em combate — ver
// `_hpBaseAliado` em entrarEmDefesaLoboAtivo) e do multiplicador de
// nível atual. O ganho de HP máximo por nível é somado direto ao HP
// atual (nunca reduz o HP atual, nunca cura de graça além do ganho).
function recalcularStatsCombateAliado(lobo){
  if(!lobo.ia._hpBaseAliado) return; // ainda não iniciou combate como aliado (ver entrarEmDefesaLoboAtivo) — nada a recalcular ainda
  const novoHpMax = Math.round(lobo.ia._hpBaseAliado * multiplicadorNivelAliado(lobo));
  const delta = novoHpMax - (lobo.ia.hpMax || novoHpMax);
  lobo.ia.hpMax = novoHpMax;
  lobo.ia.hp = Math.min(novoHpMax, (lobo.ia.hp || novoHpMax) + Math.max(0, delta));
}
//<<< FIM DO TRECHO ORIGINAL 2
//>>> TRECHO ORIGINAL 3
const LIMIAR_AGRESSIVIDADE_MATILHA_PERIGOSA = 0.65;
const FATOR_RAIO_ALERTA_MATILHA_INDIO = 1.4; // zona em que o índio decide evitar
const FATOR_RAIO_SAIDA_MATILHA_INDIO = 1.6; // zona em que ele considera "livre" de novo (histerese, evita flicker)
// considerar uma aldeia aborígene como "aldeia de origem" de um índio
// caçador morto (ver morrerIndioCacadorPorQueda). LIMITE CONHECIDO
// (mesmo espírito do limite já documentado na 7.3): `indiosCacadores` é
// uma lista solta, sem vínculo real de nascimento com nenhuma aldeia
// específica (diferente dos NPCs DE DENTRO da aldeia, que já nascem
// com `ia.grupoAldeia`, ver criarNpcAborigene). Como as aldeias só
// existem em `gruposAldeiasAborigenes` enquanto o chunk delas está
// carregado (ver RAIO_CHUNKS_ATIVOS ≈ 128-160 unidades ao redor do
// avatar), o melhor vínculo possível — sem reescrever todo o sistema de
// índios caçadores pra nascerem atrelados a uma aldeia — é aproximar
// pela aldeia carregada mais próxima da posição de morte. Se nenhuma
// aldeia estiver carregada dentro deste raio no momento da morte (ex.:
// índio caçando longe, sozinho, no meio do Vale), não há reposição —
// documentado como comportamento esperado, não bug.
const RAIO_VINCULO_TRIBO_INDIO_CACADOR = 220;
// Tempo de "luto" da aldeia até repor o caçador perdido com um novo
// nascimento (ver bloco 4 de atualizarVidaSocialAldeia) — mais rápido
// que o cooldown de nascimento orgânico normal (grupo.timerNascimento,
// 90-180s), porque este é um evento pontual e não concorre com ele.
const TEMPO_LUTO_NASCIMENTO_TRIBO_MIN = 60;
const TEMPO_LUTO_NASCIMENTO_TRIBO_MAX = 130;
// NOVO (checkpoint v48, pedido do usuário: "índios dançando ao redor da
// fogueira da aldeia à noite"). Reaproveita gruposAldeiasAborigenes (já
// existente, ver talvezCriarAldeiaAborigene) só para ler o centro da
// fogueira central de cada aldeia — nenhum campo novo criado nela.
// Raio de detecção comparável ao raio de alerta de defesa da aldeia
// (grupoAldeia.raio = raioAldeia+6 = 14), pra um caçador que já anda
// perto da aldeia à noite ter chance de notar a fogueira e ir dançar.
const RAIO_DETECCAO_FOGUEIRA_DANCA = 14;
const RAIO_ORBITA_DANCA = 2.8;
const VEL_ANGULAR_DANCA = 0.6; // rad/s
// =====================================================================
// [NOVO — Item 20/20, Ecologia Índio↔Elefante — Fome da Aldeia + Caça em
// capaz de matar um elefante, devem trabalhar em grupos. Eles conseguem
// matar e alimentam a aldeia. A aldeia [tem] níveis que indicam se os
// membros estão com fome ou não, isso serviria para incentivar o índio
// a caçar." Decisões confirmadas pelo usuário: mínimo de 4 índios
// disponíveis (mais que o mínimo de 3 lobos — elefante já mostrou
// resistir à matilha inteira no Item 19); caçada só começa quando a
// fome da ALDEIA está alta (incentivo real, não oportunismo constante);
// elefante abatido em grupo morre de vez (loot de comida pra aldeia,
// some do mundo — diferente do espírito não-letal do lobo/avatar).
// LIMITE CONHECIDO (mesmo já documentado em RAIO_VINCULO_TRIBO_INDIO_
// CACADOR): `indiosCacadores` não nasce vinculado a uma aldeia
// específica — a "disponibilidade" de um índio pra uma caçada é
// aproximada por proximidade ao centro da aldeia no momento, não por
// pertencimento real de tribo.
// =====================================================================
const MIN_INDIOS_PARA_CACAR_ELEFANTE = 4;
const RAIO_DETECCAO_ELEFANTE_ALDEIA = 45; // maior que RAIO_DETECCAO_ELEFANTE_LOBO (24) — aldeia é um alvo fixo, pode "notar" de mais longe
const LIMIAR_FOME_ALDEIA_CACA_ELEFANTE = 60; // 0-100 — abaixo disso a aldeia não sai caçando elefante
const GANHO_FOME_ALDEIA_POR_SEGUNDO = 100/900; // ~15 min pra ir de 0 a 100 — bem mais devagar que lobo/elefante individual, aldeia inteira não passa fome rápido
const REDUCAO_FOME_ALDEIA_POR_CACA_ELEFANTE = 70; // 1 elefante alimenta bem a aldeia (não zera sozinho se a fome já tiver batido no teto)
const TEMPO_COOLDOWN_CACA_ELEFANTE_ALDEIA = 240; // por par aldeia/elefante — evita a mesma aldeia perseguir o mesmo indivíduo em loop
const TEMPO_CERCO_ELEFANTE_INDIO_MIN = 9, TEMPO_CERCO_ELEFANTE_INDIO_MAX = 14; // mais longo que o cerco do lobo (7-11s) — à distância, com flecha, não mordida
const RAIO_CERCO_ELEFANTE_INDIO = 5.5; // maior que RAIO_CERCO_ELEFANTE_LOBO (3.2) — índio ataca à distância, mantém segurança
const VELOCIDADE_GIRO_CERCO_ELEFANTE_INDIO = 0.35;
const VELOCIDADE_CERCO_ELEFANTE_INDIO = 1.6;
const DANO_FLECHA_INDIO_ELEFANTE = 12; // elefante tem 90 hp (Item 19) — ~8 flechas divididas entre os 4 caçadores derrubam
const INTERVALO_TIRO_CERCO_ELEFANTE_INDIO_MIN = 1.6, INTERVALO_TIRO_CERCO_ELEFANTE_INDIO_MAX = 2.6;
//<<< FIM DO TRECHO ORIGINAL 3
//>>> TRECHO ORIGINAL 4
const HUB_SOM_LAB = (function(){
function hubPlay(ctx,dest,P){
  const R=Math.random,C=ctx._h||(ctx._h={}),T=ctx.currentTime+.03;
  const nb=c=>{
    if(C[c])return C[c];
    const L=ctx.sampleRate*2,B=ctx.createBuffer(1,L,ctx.sampleRate),d=B.getChannelData(0);
    let a=0,b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0;
    for(let i=0;i<L;i++){
      const w=R()*2-1;
      if(c=='brown'){a=(a+.02*w)/1.02;d[i]=a*3.5}
      else if(c=='pink'){b0=.99886*b0+w*.0555179;b1=.99332*b1+w*.0750759;b2=.969*b2+w*.153852;b3=.8665*b3+w*.3104856;b4=.55*b4+w*.5329522;b5=-.7616*b5-w*.016898;d[i]=(b0+b1+b2+b3+b4+b5+b6+w*.5362)*.11;b6=w*.115926}
      else d[i]=w}
    return C[c]=B};
  const out=ctx.createGain();out.gain.value=P.vol==null?1:P.vol;out.connect(dest);
  if(P.rev>0){
    const rd=P.rd||1.8,k='ir'+rd;
    if(!C[k]){const L=Math.floor(ctx.sampleRate*rd),B=ctx.createBuffer(2,L,ctx.sampleRate);
      for(let ch=0;ch<2;ch++){const d=B.getChannelData(ch);let lp=0;
        for(let i=0;i<L;i++){lp+=((R()*2-1)-lp)*(.75-.6*i/L);d[i]=lp*Math.pow(1-i/L,3)*1.6}}
      C[k]=B}
    const cv=ctx.createConvolver(),s=ctx.createGain();cv.buffer=C[k];s.gain.value=P.rev;
    out.connect(s);s.connect(cv);cv.connect(dest)}
  const pit=Math.pow(2,(P.pit||0)/12)*(1+(R()-.5)*.03);let end=0;
  for(const L of P.L){
    if(L.m)continue;
    const n=L.n||1,noise=L.t=='n',a=Math.max(L.a||.002,.002),d=L.d||.1;
    const vs=L.pt&&!noise?L.pt.map(p=>({r:p[0],g:(L.g??.3)*p[1],d:d*p[2]})):[{r:1,g:L.g??.3,d}];
    for(let i=0;i<n;i++){
      const t=T+(L.at||0)+i*(L.gap||0)+R()*(L.jt||0),pf=pit*(1+(R()*2-1)*(L.pj||0));
      for(const v of vs){
        const e=t+a+v.d;end=Math.max(end,e+.05-T);let src;
        if(noise){src=ctx.createBufferSource();src.buffer=nb(L.s||'white');src.loop=true}
        else{src=ctx.createOscillator();src.type=L.s||'sine';
          src.frequency.setValueAtTime(L.f*v.r*pf,t);
          if(L.f2)src.frequency.exponentialRampToValueAtTime(L.f2*v.r*pf,e);
          if(L.vb){const o=ctx.createOscillator(),vg=ctx.createGain();o.frequency.value=L.vr||5.5;vg.gain.value=L.vb*pf;o.connect(vg);vg.connect(src.frequency);o.start(t);o.stop(e+.05)}}
        let node=src;
        if(L.ft){const f=ctx.createBiquadFilter();f.type=L.ft;f.frequency.setValueAtTime(L.fh||1000,t);
          if(L.fh2)f.frequency.exponentialRampToValueAtTime(L.fh2,e);f.Q.value=L.q||1;node.connect(f);node=f}
        if(L.am){const am=ctx.createGain(),o=ctx.createOscillator(),lg=ctx.createGain(),ad=L.ad??.7;
          am.gain.value=1-ad/2;o.frequency.value=L.am;lg.gain.value=ad/2;o.connect(lg);lg.connect(am.gain);o.start(t);o.stop(e+.05);node.connect(am);node=am}
        const g=ctx.createGain();g.gain.setValueAtTime(.0001,t);
        g.gain.linearRampToValueAtTime(Math.max(v.g,.0002),t+a);g.gain.exponentialRampToValueAtTime(.0001,e);
        node.connect(g);node=g;
        if(L.pn&&ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=(R()*2-1)*L.pn;node.connect(p);node=p}
        node.connect(out);
        if(noise)src.start(t,R()*1.5);else src.start(t);
        src.stop(e+.05)}}}
  return end}
const N=(s,o)=>({t:'n',s,...o}),O=(s,f,o)=>({t:'o',s,f,...o});
const BUB=(at,n,f,f2,g,gap)=>O('sine',f,{f2,g,at,n,gap,jt:gap*1.5,pj:.5,a:.004,d:.08});
const BELL=(f,pt,o)=>O('sine',f,{pt,...o});
const MET=[[1,1,1],[2.76,.55,.6],[5.4,.3,.4],[8.93,.15,.25]],WOOD=[[1,1,1],[1.6,.5,.7],[2.4,.3,.5]];
const DEF={
agua_calma:{m:'agua',nm:'Água calma',rev:.2,L:[N('pink',{ft:'bandpass',fh:420,fh2:600,q:.7,g:.14,a:.8,d:1.6}),N('pink',{ft:'lowpass',fh:1200,g:.05,a:1,d:1.5}),BUB(.1,12,650,1100,.03,.14)]},
splash_pequeno:{m:'agua',nm:'Splash pequeno',rev:.1,L:[N('white',{ft:'bandpass',fh:3000,fh2:1200,q:.8,g:.4,d:.16}),N('pink',{ft:'lowpass',fh:900,g:.25,d:.12}),BUB(.03,6,600,1500,.08,.03)]},
splash_medio:{m:'agua',nm:'Splash médio',rev:.15,L:[N('white',{ft:'bandpass',fh:2000,fh2:700,q:.7,g:.55,d:.3}),N('pink',{ft:'lowpass',fh:1000,g:.4,d:.35}),N('white',{ft:'highpass',fh:4000,g:.12,a:.01,d:.25}),BUB(.04,10,450,1300,.08,.04)]},
splash_grande:{m:'agua',nm:'Splash grande',rev:.25,rd:2.5,L:[N('brown',{ft:'lowpass',fh:700,fh2:200,g:.9,d:.8}),N('white',{ft:'bandpass',fh:1800,fh2:500,q:.6,g:.5,d:.6}),N('pink',{ft:'bandpass',fh:2500,fh2:1200,q:.5,g:.2,at:.05,a:.08,d:.7}),BUB(.1,16,250,700,.08,.04),O('sine',70,{f2:40,g:.5,d:.4})]},
bracada:{m:'agua',nm:'Braçada',L:[N('pink',{ft:'bandpass',fh:500,fh2:1600,q:.9,g:.28,a:.09,d:.2}),N('white',{ft:'highpass',fh:3500,g:.05,a:.08,d:.15}),BUB(.12,3,500,900,.05,.06)]},
submersao:{m:'agua',nm:'Submersão',rev:.2,L:[N('pink',{ft:'lowpass',fh:2500,fh2:250,q:.5,g:.5,a:.01,d:.8}),O('sine',120,{f2:60,g:.35,d:.4}),BUB(.05,8,300,800,.07,.07)]},
bolhas:{m:'agua',nm:'Bolhas',rev:.15,L:[BUB(0,10,500,1200,.12,.09),BUB(.05,6,250,600,.08,.12)]},
falta_ar:{m:'agua',nm:'Falta de ar',L:[O('sine',70,{f2:38,g:.65,d:.16,n:3,gap:.55}),O('sine',55,{f2:35,g:.45,at:.22,d:.14,n:3,gap:.55}),N('pink',{ft:'bandpass',fh:1800,fh2:800,q:1.2,g:.22,at:.1,a:.5,d:.4})]},
passo:{m:'avatar',nm:'Passo',L:[O('sine',120,{f2:55,g:.4,d:.09,pj:.15}),N('brown',{ft:'lowpass',fh:600,g:.35,d:.1,pn:.2}),N('white',{ft:'bandpass',fh:1600,fh2:600,q:1.2,g:.25,d:.09})]},
passo_rapido:{m:'avatar',nm:'Passo rápido',L:[O('sine',150,{f2:80,g:.3,d:.06,pj:.2}),N('brown',{ft:'lowpass',fh:800,g:.25,d:.06,pn:.2}),N('white',{ft:'bandpass',fh:2400,fh2:900,q:1.5,g:.25,d:.05})]},
pulo:{m:'avatar',nm:'Pulo',L:[O('sawtooth',150,{f2:290,ft:'bandpass',fh:700,fh2:1100,q:3,g:.22,a:.02,d:.15,vb:6}),N('pink',{ft:'bandpass',fh:500,fh2:1600,q:.8,g:.18,a:.05,d:.15})]},
pouso:{m:'avatar',nm:'Pouso',L:[O('sine',90,{f2:42,g:.8,d:.18}),N('brown',{ft:'lowpass',fh:420,g:.6,d:.16}),N('white',{ft:'bandpass',fh:1300,fh2:500,q:1,g:.25,d:.06})]},
dano:{m:'avatar',nm:'Dano',L:[O('sawtooth',260,{f2:140,ft:'bandpass',fh:900,fh2:600,q:3,g:.3,a:.01,d:.25,vb:9,vr:7}),O('sawtooth',262,{f2:141,ft:'bandpass',fh:2200,q:4,g:.14,a:.01,d:.22,vb:9,vr:7}),N('white',{ft:'bandpass',fh:1400,q:1,g:.15,d:.06}),O('sine',85,{f2:45,g:.4,d:.12})]},
morte:{m:'avatar',nm:'Morte',rev:.2,L:[O('sawtooth',220,{f2:55,ft:'bandpass',fh:800,fh2:250,q:3,g:.3,a:.03,d:1.1,vb:6}),N('pink',{ft:'bandpass',fh:900,fh2:300,q:1,g:.15,a:.05,d:.9}),O('sine',70,{f2:32,g:.8,at:.9,d:.4}),N('brown',{ft:'lowpass',fh:300,g:.6,at:.9,d:.35}),N('white',{ft:'bandpass',fh:1000,g:.2,at:.88,d:.05})]},
asas_batendo:{m:'avatar',nm:'Asas batendo (voo)',rev:.1,L:[N('pink',{ft:'bandpass',fh:300,fh2:900,q:.8,g:.4,a:.05,d:.12,n:6,gap:.22,jt:.015,pn:.3}),O('sine',70,{f2:45,g:.25,at:.03,d:.1,n:6,gap:.22,jt:.015}),N('white',{ft:'highpass',fh:2500,g:.06,at:.02,a:.03,d:.1,n:6,gap:.22,jt:.015,pn:.4}),N('pink',{ft:'lowpass',fh:500,g:.1,a:.3,d:1.1,am:4.5,ad:.6})]},
picareta_terra:{m:'mineracao',nm:'Picareta (terra)',L:[O('sine',130,{f2:65,g:.45,d:.1}),N('brown',{ft:'lowpass',fh:800,g:.55,d:.14}),N('white',{ft:'bandpass',fh:1800,fh2:600,q:.8,g:.22,d:.09}),N('white',{ft:'highpass',fh:2500,g:.05,at:.07,n:4,gap:.04,jt:.05,d:.03})]},
picareta_pedra:{m:'mineracao',nm:'Picareta (pedra)',L:[N('white',{ft:'bandpass',fh:3800,q:1.4,g:.45,a:.001,d:.03}),BELL(900,[[1,1,1],[2.3,.5,.6],[3.7,.3,.4]],{g:.3,d:.14}),O('sine',160,{f2:80,g:.4,d:.08})]},
picareta_minerio:{m:'mineracao',nm:'Picareta (minério)',rev:.15,L:[N('white',{ft:'bandpass',fh:3800,q:1.4,g:.4,a:.001,d:.03}),BELL(2100,MET,{g:.25,at:.01,d:.6}),O('sine',160,{f2:85,g:.4,d:.08})]},
bloco_quebrando:{m:'mineracao',nm:'Bloco quebrando',L:[N('white',{ft:'bandpass',fh:2800,fh2:800,q:.8,g:.45,d:.12}),N('white',{ft:'highpass',fh:1800,g:.18,at:.05,n:10,gap:.03,jt:.15,d:.04}),N('brown',{ft:'lowpass',fh:500,g:.45,d:.3}),O('sine',100,{f2:50,g:.5,d:.14})]},
item_coletado:{m:'mineracao',nm:'Item coletado',rev:.15,L:[O('sine',600,{f2:1200,g:.3,d:.09}),BELL(1760,[[1,1,1],[2,.4,.6],[3,.2,.4]],{g:.18,at:.05,d:.3})]},
machado_cortando:{m:'ferramentas',nm:'Machado cortando',L:[N('white',{ft:'bandpass',fh:1800,fh2:500,q:.8,g:.5,d:.09}),O('sine',180,{f2:90,g:.5,d:.12}),N('pink',{ft:'lowpass',fh:900,g:.4,d:.14}),BELL(240,WOOD,{g:.3,d:.22})]},
arvore_caindo:{m:'ferramentas',nm:'Árvore caindo',rev:.15,L:[O('sawtooth',70,{f2:130,ft:'bandpass',fh:300,fh2:700,q:6,g:.15,a:.4,d:.8,vb:3,vr:14}),N('white',{ft:'highpass',fh:2200,g:.12,at:.1,n:14,gap:.05,jt:.1,d:.02}),N('brown',{ft:'lowpass',fh:250,g:.9,at:1.2,d:.7}),O('sine',60,{f2:30,g:.8,at:1.2,d:.5}),N('pink',{ft:'bandpass',fh:4000,q:.5,g:.2,at:1.15,a:.05,d:.6})]},
madeira_coletada:{m:'ferramentas',nm:'Madeira coletada',L:[BELL(420,[[1,1,1],[2.1,.4,.5]],{g:.3,d:.12}),O('sine',120,{f2:70,g:.3,d:.07}),N('white',{ft:'bandpass',fh:1800,q:1,g:.15,d:.02})]},
bloco_colocado:{m:'construcao',nm:'Bloco colocado',L:[O('sine',120,{f2:70,g:.55,d:.09}),N('white',{ft:'bandpass',fh:1000,q:.8,g:.3,d:.05}),N('brown',{ft:'lowpass',fh:600,g:.4,d:.11})]},
estrutura_pronta:{m:'construcao',nm:'Estrutura pronta',rev:.35,rd:2.5,L:[O('triangle',392,{g:.2,a:.01,d:.6}),O('triangle',494,{g:.2,at:.1,a:.01,d:.6}),O('triangle',587,{g:.2,at:.2,a:.01,d:.6}),O('triangle',784,{g:.22,at:.3,a:.01,d:1}),O('sine',98,{g:.3,d:1}),BELL(1568,[[1,1,1],[2,.3,.5]],{g:.1,at:.3,d:1})]},
lobo_uivo:{m:'animais',nm:'Lobo uivando',rev:.35,rd:2.5,L:[O('sawtooth',330,{f2:640,ft:'lowpass',fh:1500,g:.22,a:.9,d:.4,vb:6,vr:5}),O('sawtooth',640,{f2:300,ft:'lowpass',fh:1400,g:.22,at:1.3,a:.05,d:1.4,vb:7,vr:5.5}),N('white',{ft:'bandpass',fh:1400,q:2,g:.06,a:.8,d:2})]},
lobo_rosnado:{m:'animais',nm:'Lobo rosnando',L:[O('sawtooth',75,{f2:58,ft:'lowpass',fh:700,q:2,g:.45,a:.1,d:.9,am:28,ad:.8,vb:3}),N('brown',{ft:'bandpass',fh:400,q:1,g:.35,a:.1,d:.9,am:30,ad:.7}),O('sawtooth',150,{f2:115,ft:'bandpass',fh:500,q:3,g:.12,a:.1,d:.9,am:26})]},
passaro:{m:'animais',nm:'Pássaro',rev:.2,L:[O('sine',3000,{f2:4500,g:.15,a:.005,d:.09,n:3,gap:.15,jt:.03,pj:.12}),O('sine',4300,{f2:3300,g:.08,at:.05,d:.07,n:3,gap:.15,jt:.03}),O('sine',3600,{f2:5000,g:.1,at:.7,d:.07,n:2,gap:.12,pj:.1})]},
elefante_trombeta:{m:'animais',nm:'Elefante (trombeta)',rev:.25,L:[O('sawtooth',300,{f2:520,ft:'bandpass',fh:900,q:1.5,g:.3,a:.15,d:.55,vb:12,vr:18}),O('sawtooth',306,{f2:535,ft:'bandpass',fh:1100,q:1.5,g:.2,a:.15,d:.55,vb:12,vr:18}),O('sawtooth',520,{f2:250,ft:'bandpass',fh:900,fh2:500,q:1.5,g:.3,at:.6,a:.02,d:.7,vb:12,vr:18}),N('white',{ft:'bandpass',fh:1500,q:1.5,g:.1,a:.1,d:1})]},
dragao_rugido:{m:'animais',nm:'Dragão (rugido)',rev:.35,rd:2.5,L:[O('sawtooth',90,{f2:55,ft:'bandpass',fh:400,fh2:250,q:3,g:.45,a:.15,d:1.4,am:25,ad:.7,vb:4}),O('sawtooth',180,{f2:110,ft:'bandpass',fh:900,q:3,g:.2,a:.15,d:1.3,am:25,ad:.6}),N('brown',{ft:'lowpass',fh:600,g:.4,a:.1,d:1.4,am:22,ad:.6}),N('white',{ft:'bandpass',fh:1800,fh2:600,q:.8,g:.15,a:.2,d:1.2}),O('sine',45,{g:.5,a:.1,d:1.5})]},
dragao_grito:{m:'animais',nm:'Dragão (grito)',rev:.4,rd:2.5,L:[O('sawtooth',620,{f2:1450,ft:'bandpass',fh:1600,q:4,g:.22,a:.05,d:.7,vb:20,vr:12}),O('sawtooth',300,{f2:700,ft:'lowpass',fh:1200,g:.2,a:.05,d:.7,vb:10,vr:12}),N('white',{ft:'bandpass',fh:3000,q:2,g:.08,a:.05,d:.7})]},
dragao_fogo:{m:'animais',nm:'Dragão (sopro de fogo)',rev:.3,L:[N('white',{ft:'bandpass',fh:600,fh2:2000,q:.5,g:.5,a:.3,d:1.2}),N('brown',{ft:'lowpass',fh:400,g:.6,a:.2,d:1.3,am:14,ad:.5}),N('white',{ft:'highpass',fh:3000,g:.07,n:40,gap:.03,jt:.3,d:.015})]},
elefante_grave:{m:'animais',nm:'Elefante (ronco grave)',L:[O('sine',35,{f2:28,g:.5,a:.3,d:1.5,am:14,ad:.6}),O('sawtooth',60,{f2:50,ft:'lowpass',fh:200,g:.35,a:.3,d:1.4,am:16,ad:.6}),N('brown',{ft:'lowpass',fh:150,g:.5,a:.3,d:1.4})]},
elefante_passos:{m:'animais',nm:'Elefante (passos)',L:[O('sine',55,{f2:35,g:.7,d:.3,n:2,gap:.7,jt:.03}),N('brown',{ft:'lowpass',fh:180,g:.7,d:.35,n:2,gap:.7,jt:.03}),N('pink',{ft:'bandpass',fh:400,q:.8,g:.15,d:.2,n:2,gap:.7,jt:.03})]},
leao_rugido:{m:'animais',nm:'Leão (rugido)',rev:.3,L:[O('sawtooth',110,{f2:70,ft:'bandpass',fh:500,fh2:300,q:2.5,g:.4,a:.1,d:1.3,am:24,ad:.6,vb:4}),O('sawtooth',220,{f2:140,ft:'bandpass',fh:900,q:3,g:.18,a:.1,d:1.3,am:24,ad:.6}),N('white',{ft:'bandpass',fh:1000,q:.8,g:.15,a:.1,d:1.2,am:26,ad:.6}),N('brown',{ft:'lowpass',fh:400,g:.3,a:.1,d:1.3})]},
urso_rugido:{m:'animais',nm:'Urso (rugido)',rev:.2,L:[O('sawtooth',70,{f2:50,ft:'bandpass',fh:350,q:2.5,g:.45,a:.1,d:1.2,am:20,ad:.6}),N('brown',{ft:'lowpass',fh:400,g:.5,a:.1,d:1.2}),N('white',{ft:'bandpass',fh:900,q:.8,g:.1,a:.1,d:1.1})]},
cachorro_latido:{m:'animais',nm:'Cachorro (latido)',rev:.1,L:[O('sawtooth',400,{f2:250,ft:'bandpass',fh:900,q:3,g:.35,a:.005,d:.12,n:2,gap:.3,jt:.02,pj:.05}),O('sawtooth',402,{f2:251,ft:'bandpass',fh:1800,q:4,g:.15,a:.005,d:.1,n:2,gap:.3,jt:.02}),N('white',{ft:'bandpass',fh:1500,q:1,g:.15,a:.003,d:.05,n:2,gap:.3,jt:.02})]},
gato_miado:{m:'animais',nm:'Gato (miado)',rev:.1,L:[O('sawtooth',450,{f2:850,ft:'bandpass',fh:1200,fh2:2200,q:4,g:.25,a:.15,d:.25,vb:6}),O('sawtooth',850,{f2:500,ft:'bandpass',fh:1800,fh2:1000,q:4,g:.25,at:.4,a:.02,d:.4,vb:6}),N('white',{ft:'highpass',fh:4000,g:.03,a:.1,d:.6})]},
vaca_mugido:{m:'animais',nm:'Vaca (mugido)',rev:.2,L:[O('sawtooth',95,{f2:120,ft:'bandpass',fh:400,fh2:600,q:4,g:.4,a:.3,d:1.2,vb:4,vr:4}),O('sawtooth',96,{f2:119,ft:'bandpass',fh:900,fh2:1100,q:4,g:.2,a:.3,d:1.2,vb:4,vr:4}),N('pink',{ft:'bandpass',fh:500,q:1,g:.08,a:.3,d:1.1})]},
cavalo_relincho:{m:'animais',nm:'Cavalo (relincho)',rev:.2,L:[O('sawtooth',500,{f2:1100,ft:'bandpass',fh:1400,q:3,g:.25,a:.1,d:.3,vb:14,vr:10}),O('sawtooth',1100,{f2:400,ft:'bandpass',fh:1200,fh2:700,q:3,g:.25,at:.4,a:.02,d:.6,vb:14,vr:10}),N('white',{ft:'bandpass',fh:2500,q:1,g:.1,a:.05,d:.9,am:12,ad:.6})]},
porco:{m:'animais',nm:'Porco (grunhido)',L:[O('sawtooth',120,{f2:90,ft:'bandpass',fh:600,q:4,g:.35,a:.02,d:.25,n:3,gap:.3,jt:.05,am:30,ad:.7}),N('pink',{ft:'bandpass',fh:1200,q:2,g:.15,a:.02,d:.2,n:3,gap:.3,jt:.05})]},
galinha:{m:'animais',nm:'Galinha (cacarejo)',rev:.1,L:[O('sawtooth',600,{f2:450,ft:'bandpass',fh:1500,q:4,g:.22,a:.005,d:.08,n:5,gap:.1,jt:.02,pj:.12}),O('sawtooth',800,{f2:1100,ft:'bandpass',fh:1800,q:4,g:.2,at:.6,a:.01,d:.12,n:3,gap:.13,pj:.1})]},
sapo:{m:'animais',nm:'Sapo (coaxar)',rev:.15,L:[O('sawtooth',140,{f2:120,ft:'bandpass',fh:400,q:3,g:.35,a:.01,d:.12,n:3,gap:.25,am:38,ad:.9}),O('sine',180,{f2:150,g:.15,d:.1,n:3,gap:.25,am:40,ad:.9})]},
coruja:{m:'animais',nm:'Coruja',rev:.4,rd:2.5,L:[O('sine',400,{f2:380,ft:'lowpass',fh:900,g:.4,a:.12,d:.35,n:3,gap:.5,jt:.01,vb:3}),N('pink',{ft:'bandpass',fh:500,q:1,g:.05,a:.1,d:.3,n:3,gap:.5})]},
cobra_chiado:{m:'animais',nm:'Cobra (chiado)',L:[N('white',{ft:'bandpass',fh:6000,q:.7,g:.25,a:.15,d:1}),N('white',{ft:'bandpass',fh:4000,q:.5,g:.15,a:.15,d:.9})]},
zumbi_gemido:{m:'inimigos',nm:'Zumbi gemendo',rev:.15,L:[O('sawtooth',110,{f2:70,ft:'bandpass',fh:500,fh2:350,q:4,g:.4,a:.15,d:1,vb:6,vr:5,am:11,ad:.4}),O('sawtooth',111,{f2:70,ft:'bandpass',fh:1100,fh2:800,q:4,g:.2,a:.15,d:1,vb:6,vr:5}),N('pink',{ft:'bandpass',fh:600,q:1,g:.12,a:.2,d:.9})]},
errante_alerta:{m:'inimigos',nm:'Errante alerta',rev:.4,L:[O('triangle',520,{f2:880,g:.25,a:.3,d:.6,vb:14,vr:7}),O('sawtooth',523,{f2:890,ft:'lowpass',fh:1500,q:1,g:.12,a:.3,d:.6,vb:14,vr:7}),N('white',{ft:'bandpass',fh:2500,q:3,g:.07,a:.3,d:.7})]},
verme_emergindo:{m:'inimigos',nm:'Verme emergindo',L:[N('brown',{ft:'lowpass',fh:500,fh2:200,g:.8,a:.15,d:.7}),N('white',{ft:'bandpass',fh:1200,fh2:400,q:.8,g:.22,a:.1,d:.5}),O('sine',120,{f2:280,g:.3,at:.2,d:.4,am:18,ad:.8}),N('white',{ft:'highpass',fh:2000,g:.06,at:.1,n:12,gap:.04,jt:.2,d:.03})]},
soco:{m:'combate',nm:'Soco',L:[N('pink',{ft:'bandpass',fh:400,fh2:1200,q:.8,g:.18,a:.06,d:.1}),O('sine',110,{f2:50,g:.75,at:.1,d:.14}),N('brown',{ft:'lowpass',fh:500,g:.55,at:.1,d:.12}),N('white',{ft:'bandpass',fh:1500,q:1,g:.25,at:.1,d:.04})]},
espada:{m:'combate',nm:'Espada',rev:.15,L:[N('white',{ft:'bandpass',fh:1500,fh2:5000,q:1,g:.3,a:.1,d:.12}),N('white',{ft:'highpass',fh:3500,g:.3,at:.15,d:.05}),BELL(2800,[[1,1,1],[2.4,.5,.7],[4.1,.3,.5],[6.6,.2,.3]],{g:.18,at:.15,d:.6})]},
impacto_corpo:{m:'combate',nm:'Impacto no corpo',L:[O('sine',90,{f2:45,g:.8,d:.18}),N('brown',{ft:'lowpass',fh:350,g:.65,d:.18}),N('pink',{ft:'bandpass',fh:900,q:.8,g:.3,d:.07})]},
bola_fogo:{m:'combate',nm:'Bola de fogo',rev:.25,L:[N('white',{ft:'bandpass',fh:400,fh2:2500,q:.7,g:.5,a:.15,d:.5}),N('brown',{ft:'lowpass',fh:500,g:.5,a:.1,d:.7,am:18,ad:.6}),N('white',{ft:'highpass',fh:3000,g:.08,at:.05,n:20,gap:.03,jt:.3,d:.015}),O('sine',90,{f2:200,g:.4,d:.3})]},
bola_gelo:{m:'combate',nm:'Bola de gelo',rev:.35,L:[N('white',{ft:'bandpass',fh:2500,fh2:6000,q:1.5,g:.3,a:.12,d:.4}),BELL(2400,MET,{g:.15,at:.05,d:.6}),BELL(3600,[[1,1,1],[2.3,.4,.5]],{g:.08,at:.1,d:.5}),N('white',{ft:'highpass',fh:6000,g:.05,n:12,gap:.02,jt:.15,d:.01}),O('sine',300,{f2:700,g:.2,d:.25})]},
flecha:{m:'combate',nm:'Flecha disparada',rev:.1,L:[BELL(220,[[1,1,1],[2,.6,.8],[3,.4,.6],[4,.3,.4]],{g:.3,d:.25}),N('white',{ft:'bandpass',fh:2500,q:1.5,g:.3,a:.001,d:.02}),N('white',{ft:'bandpass',fh:3000,fh2:1500,q:2,g:.15,at:.03,a:.05,d:.3,pn:.6})]},
caverna_eco:{m:'cavernas',nm:'Eco de caverna',rev:.8,rd:3.5,L:[BELL(1500,[[1,1,1],[2.3,.4,.5]],{g:.2,d:.25}),BELL(1500,[[1,1,1],[2.3,.4,.5]],{g:.1,at:.4,d:.25}),BELL(1500,[[1,1,1],[2.3,.4,.5]],{g:.05,at:.8,d:.25})]},
gota_dagua:{m:'cavernas',nm:'Gota d\'água',rev:.7,rd:3,L:[O('sine',900,{f2:1700,g:.3,a:.003,d:.08}),N('white',{ft:'highpass',fh:5000,g:.1,a:.001,d:.01})]},
vento_subterraneo:{m:'cavernas',nm:'Vento subterrâneo',rev:.4,rd:3,L:[N('pink',{ft:'bandpass',fh:250,fh2:600,q:3,g:.35,a:1,d:1.5}),N('pink',{ft:'bandpass',fh:700,fh2:300,q:4,g:.25,at:.3,a:.8,d:1.7}),O('sine',140,{g:.05,a:1,d:1.5,vb:8,vr:.3})]},
abismo:{m:'cavernas',nm:'Abismo',rev:.5,rd:4,L:[N('brown',{ft:'lowpass',fh:120,g:.7,a:1,d:1.5}),O('sine',38,{f2:32,g:.55,a:.8,d:1.8}),O('sine',55,{f2:50,g:.3,a:.9,d:1.6}),N('pink',{ft:'bandpass',fh:200,q:2,g:.15,a:1,d:1.5,am:.4,ad:.5})]},
cristal:{m:'itens',nm:'Cristal',rev:.4,rd:2.5,L:[BELL(1800,MET,{g:.22,d:1.2}),N('white',{ft:'highpass',fh:6000,g:.1,d:.02})]},
bau_abrindo:{m:'itens',nm:'Baú abrindo',rev:.15,L:[O('sawtooth',180,{f2:330,ft:'bandpass',fh:700,fh2:1500,q:5,g:.14,a:.1,d:.5,vb:25,vr:25}),N('white',{ft:'bandpass',fh:2500,q:2,g:.22,at:.05,d:.02}),O('sine',100,{f2:60,g:.45,at:.55,d:.12}),N('brown',{ft:'lowpass',fh:500,g:.3,at:.55,d:.1}),BELL(2400,[[1,1,1],[2.4,.4,.5]],{g:.1,at:.62,d:.5})]},
tesouro:{m:'itens',nm:'Tesouro',rev:.3,L:[BELL(3000,[[1,1,1],[1.51,.6,.7],[2.8,.4,.5]],{g:.1,a:.001,d:.35,n:7,gap:.06,jt:.08,pj:.15}),O('triangle',1047,{g:.18,at:.3,d:.35}),O('triangle',1319,{g:.18,at:.38,d:.35}),O('triangle',1568,{g:.18,at:.46,d:.6})]},
floresta:{m:'ambientes',nm:'Floresta',rev:.3,L:[N('pink',{ft:'bandpass',fh:700,fh2:1200,q:.5,g:.2,a:1,d:1.5}),N('pink',{ft:'highpass',fh:3000,g:.06,a:.5,d:1.8,am:3,ad:.8}),O('sine',3400,{f2:4400,g:.05,at:.3,d:.08,n:3,gap:.5,jt:.4,pj:.15}),O('sine',4200,{g:.03,a:.5,d:1.8,am:30,ad:.9})]},
chuva:{m:'ambientes',nm:'Chuva',rev:.2,L:[N('white',{ft:'bandpass',fh:4500,q:.4,g:.14,a:.3,d:1.5}),N('pink',{ft:'lowpass',fh:600,g:.12,a:.3,d:1.4}),N('white',{ft:'bandpass',fh:2500,q:1,g:.07,a:.001,d:.015,n:40,gap:.04,jt:.05})]},
trovao:{m:'ambientes',nm:'Trovão',rev:.5,rd:3.5,L:[N('brown',{ft:'lowpass',fh:250,fh2:80,g:.9,a:.03,d:2.5}),N('white',{ft:'bandpass',fh:3000,fh2:600,q:.8,g:.5,a:.001,d:.25}),N('brown',{ft:'lowpass',fh:180,g:.6,at:.35,a:.4,d:2.2,am:7,ad:.5})]},
click:{m:'interface',nm:'Click',L:[O('sine',1800,{g:.18,a:.001,d:.025}),N('white',{ft:'bandpass',fh:4000,q:1,g:.14,a:.001,d:.012})]},
confirm:{m:'interface',nm:'Confirmar',rev:.15,L:[BELL(660,[[1,1,1],[2,.25,.5]],{g:.18,d:.3}),BELL(880,[[1,1,1],[2,.25,.5]],{g:.18,at:.09,d:.35})]},
error:{m:'interface',nm:'Erro',L:[O('square',180,{f2:140,ft:'lowpass',fh:900,q:1,g:.2,a:.003,d:.14,n:2,gap:.15}),O('sine',90,{g:.25,d:.3})]}
};
return { hubPlay: hubPlay, DEF: DEF, sha: "e825dfb635" };
})();
/*SOMLAB:END*/
// ===== [SOM-LAB] API DO LABORATÓRIO DE SONS — todo som do jogo vem do `HUB_Sound_Lab.html` (fonte única); aqui só o ENCAIXE no áudio do jogo =====
// O bloco SOMLAB (gerado) logo acima é GERADO (motor `hubPlay` + catálogo `DEF` copiados do Lab; nunca editar à mão).
// Regras: (1) som novo nasce NO LAB (nome + categoria) e chega aqui por `sincronizar-som-lab.js`; (2) toca pelo MESMO contexto/mestre do jogo (`ctxAudio`/`masterGainAudio`) → respeita volume mestre×sons e o botão de mudo;
// Uso: tocarSomLab('passo'); tocarSomLab('lobo_uivo', { vol: 0.6, pit: -2, dist: 30 }) — `dist` (u) atenua por distância (0 = sem atenuação; ≥ CS_SOM_LAB_DIST_MAX = silêncio).
const SOM_LAB_MAX_VOZES = 14;          // ASSUMIDO: teto de sons do Lab tocando ao mesmo tempo (celular)
const SOM_LAB_REPETICAO_MIN = 0.045;   // s: mesmo id dentro deste intervalo é ignorado (evita rajada de 10 passos no mesmo frame)
const SOM_LAB_DIST_MAX = 90;           // u: acima disto o som de entidade é inaudível (não toca)
const somLabUltimo = {}, somLabVozes = [];
//<<< FIM DO TRECHO ORIGINAL 4
//>>> TRECHO ORIGINAL 5
const CHANCE_PIADA_LUMI = 0.25; // 25% das falas periódicas viram piada
const FRASE_AVISO_INDIO_LUMI = 'Cuidado! Os índios são bem cismados e podem atacar. Nunca se aproxime deles com uma arma em punho!';
// NOVO (Item 14 — Companheiros Mágicos, pedido do usuário): aviso quando
// um lobo em estado de AMEAÇA (alerta/perseguindo/atacar — nunca um lobo
// domesticado, que já não é mais perigo, ver `domesticarLobo`) está a até
// `RAIO_AVISO_LOBO_LUMI` metros do Avatar. Mesmo espírito 100% reaproveitado
// dos avisos de índio/portal/verme acima (mostrarBalaoFala + borda de
// subida) — a "joaninha companheira" do Item 14 É a Lumi já existente
// (Fase L5, "Joaninhas Guardiãs"), não um pet novo (decisão confirmada
// com o usuário nesta sessão). `loboAmeacaMaisPertoDoAvatar()` é definida
// logo acima de atualizarLumi(), reaproveitando o array global
// `lobosSelvagens` já mantido por todo o sistema de lobos.
const RAIO_AVISO_LOBO_LUMI = 10;
const FRASE_AVISO_LOBO_LUMI = '🐺 Cuidado, tem um lobo por perto e ele não parece nada amigável!';
const FRASE_AVISO_PORTAL_LUMI = 'Esse portal conduz para algum lugar bem distante!';
// NOVO (pedido do usuário): aviso ao ENTRAR na areia sobre o "período de
// trânsito" — os Vermes da Areia vivem enterrados por baixo do solo
// nessas zonas e podem emergir de repente. Mesmo padrão de borda de
// subida dos avisos de índio/portal (uma vez por aproximação).
const FRASE_AVISO_AREIA_VERME_LUMI = 'Cuidado! Estamos entrando em território de Vermes da Areia — eles ficam escondidos sob a areia e podem emergir a qualquer momento. Atravesse com atenção!';
// NOVO (v257, pedido do usuário): dica de sobrevivência mostrada logo
// depois do aviso acima — reaproveita o mesmo fato já usado pela IA do
// verme (escolherAlvoVerme só escolhe o avatar como alvo se
// calcularVibracaoAvatar()>0, ou seja, ele "sente vibração de passos", não
// "vê" o avatar parado — ver auditoria do CHECKPOINT-v256), agora explicado
// pro jogador como dica jogável. Não existe nenhum NPC humano no bioma
// deserto — reaproveitado o mesmo canal de fala da Lumi já usado pra todos
// os outros avisos de zona (índio/portal/verme).
const FRASE_DICA_IMOBILIDADE_VERME_LUMI = 'Os Vermes da Areia são cegos — eles só sentem quem se move pela areia. Se um aparecer perto de você, fique completamente imóvel!';
// NOVO (pedido do usuário): aviso urgente quando um verme já está
// erguido/em pose de bote mirando o AVATAR (prestes a atacar de verdade)
// — ver vermeAmeacandoAvatarGlobal, calculado em atualizarVermesAreia().
const FRASE_AVISO_ATAQUE_VERME_LUMI = '🚨 CORRA! O Verme da Areia vai atacar!';
// NOVO (v277, pedido do usuário): avisos de vida baixa, em tom irônico/
// zombeteiro (a Lumi implica com o Avatar, mas sempre explicando O QUE
// FAZER de verdade: descansar/afastar-se do perigo por um tempo — ver
// atualizarRegeneracaoPassiva, regen passiva fora de combate — OU tomar
// uma Poção de Cura já existente no jogo (Menor/Maior, ver
// CATALOGO_RECEITAS/ITENS_CONSUMIVEIS, craftável com madeira/pedra/flor
// e usável pelo inventário). Nenhuma mecânica de "remédio" nova foi
// criada — só a fala reaproveita o que já existe.
const LIMIAR_VIDA_BAIXA_LUMI = 0.35; // abaixo de 35% de vida
const FRASES_VIDA_BAIXA_LUMI = [
  '😏 Nossa, olha esse tanto de vida que sobrou... Descansa um pouco ou toma logo uma Poção de Cura, vai que cola!',
  'Sabe aquele ditado "cuide da sua saúde"? Pois é, seria uma ótima hora pra lembrar disso. 💊 Tem Poção de Cura no seu inventário?',
  'Se você continuar desse jeitinho, vai acabar desmaiando nos próximos segundos. Mas relaxa, eu só estou sendo... realista. 🙃',
  'Ei, gênio, sua vida está lá embaixo. Fica longe do perigo um pouco pra regenerar, ou bebe uma Poção de Cura — não precisa ser orgulhoso!',
];
//<<< FIM DO TRECHO ORIGINAL 5
//>>> TRECHO ORIGINAL 6
const TUTORIAL_JAULA_TAMANHO = 3; // metros — jaula pequena, de propósito (pedido do usuário)
const TUTORIAL_JAULA_OFFSET = { x: 0, z: -5 }; // metros, relativo à posicaoHub padrão (0,0,18)
// =====================================================================
// [v375.100 · ETAPA E] Início do jogo no centro da vila, Lumi presa e
// jaula com colisão. Kill-switch: ?etapaE=off (volta ao comportamento
// antigo: avatar nasce dentro da jaula, sem colisão, Lumi já acompanha).
//  (18) Com o tutorial ativo o avatar nasce no CENTRO DA VILA (praça da
//       fogueira), nunca dentro da jaula; a jaula fica num ponto FIXO do
//       mundo (antes dependia de posicaoHub, que muda com o save).
//  (19) Enquanto a Lumi está presa, a companheira (grupoLumi, filha do
//       avatar) fica OCULTA: só existe a Lumi da bolha. Ao libertar, a
//       companheira aparece. Saves que já concluíram o tutorial
//       (tutorialAtivo=false) NÃO são tocados (nenhum progresso é apagado).
//  (20) A jaula tem colisão (paredes contínuas). Só o Step 2 (pular perto
//       da jaula) quebra a barra de saída e abre a passagem; a colisão
//       some junto com a jaula ao libertar a Lumi.
// =====================================================================
const TUTORIAL_JAULA_FIXA_E = { x: 0, z: 13 };       // = posicaoHub padrão (0,18) + offset (0,-5)
const TUTORIAL_SPAWN_CENTRO_E = { x: 0, z: 3.5 };     // praça da fogueira (0,0) com folga da fogueira (raio 1,5)
const TUTORIAL_ALCANCE_FORA_E = 3.2;                  // Step 1: chegar perto da jaula (de fora)
const TUTORIAL_ALCANCE_PULO_E = 5.0;                  // Step 2: o pulo só vale perto da jaula
const TUTORIAL_PAREDE_FOLGA_E = 0.1;                  // folga extra além do raio do avatar
function tutorialEAtivaV375(){
  try{ return !/[?&]etapaE=off(&|$)/.test(location.search); }catch(e){ return true; }
}
// Núcleo PURO da colisão: empurra (px,pz) para fora de segmentos/postes.
// segs = [[x1,z1,x2,z2],...] e postes = [[x,z],...] em coordenadas do mundo.
function jaulaEmpurrarPuraE(px, pz, segs, postes, r){
  let x = px, z = pz, n = 0;
  for(const s of segs){
    const ax = s[0], az = s[1], bx = s[2], bz = s[3];
    const abx = bx-ax, abz = bz-az;
    const L2 = abx*abx + abz*abz;
    let t = L2 > 0 ? ((x-ax)*abx + (z-az)*abz) / L2 : 0;
    t = Math.max(0, Math.min(1, t));
    const qx = ax + abx*t, qz = az + abz*t;
    let dx = x - qx, dz = z - qz;
    const d = Math.hypot(dx, dz);
    if(d < r){
      if(d > 1e-6){ x = qx + dx/d*r; z = qz + dz/d*r; }
      else { const L = Math.sqrt(L2) || 1; x = qx + (-abz/L)*r; z = qz + (abx/L)*r; }
      n++;
    }
  }
  for(const p of postes){
    const dx = x - p[0], dz = z - p[1];
    const d = Math.hypot(dx, dz);
    if(d < r){
      if(d > 1e-6){ x = p[0] + dx/d*r; z = p[1] + dz/d*r; }
      else { x = p[0] + r; }
      n++;
    }
  }
  return { x, z, n };
}
// Geometria da jaula no mundo. Fechada: 4 paredes. Aberta (barra de saída
// quebrada): sem a parede da frente (+z); ficam só os 2 postes dos cantos.
function jaulaColisoresE(cx, cz, m, aberta){
  const segs = [ [cx-m,cz-m, cx+m,cz-m], [cx-m,cz-m, cx-m,cz+m], [cx+m,cz-m, cx+m,cz+m] ];
  const postes = [];
  if(aberta){ postes.push([cx-m, cz+m], [cx+m, cz+m]); }
  else { segs.push([cx-m,cz+m, cx+m,cz+m]); }
  return { segs, postes };
}
//<<< FIM DO TRECHO ORIGINAL 6
//>>> TRECHO ORIGINAL 7
const DESLOCAMENTO_FRENTE_PRIMEIRA = 0.30; // (2) era 0.12 (só evitava clipping); agora também afasta do centro do corpo
const VIES_OLHAR_BAIXO_PRIMEIRA = 0.10; // leve viés padrão pra baixo, mesmo sem input do jogador
const MULTIPLICADOR_OLHAR_BAIXO_PRIMEIRA = 1.6; // (3) só amplifica o lado "pra baixo"; olhar pra cima não muda
// =====================================================================
// ANIMAÇÃO DE RECONHECIMENTO DAS MÃOS — [NOVO v359, pedido do usuário:
// pequena animação cinematográfica ao entrar em 1ª pessoa, transmitindo
// "meu personagem acabou de perceber que está dentro daquele corpo"].
// É uma animação SÓ DE CÂMERA (gira/inclina a câmera pra enquadrar as
// mãos JÁ EXISTENTES do avatar, `bracoEsquerdo`/`bracoDireito` — ver
// criação delas mais acima, seção AVATAR DO JOGADOR); nenhuma mão nova é
// criada e nenhum outro sistema (física, mundo, avatar) é pausado —
// só a leitura de input de olhar (mouse/toque) fica temporariamente
// ignorada, pra o jogador não conseguir brigar com a animação e
// "quebrá-la" no meio (ver os 3 pontos de leitura de yaw/pitch mais
// abaixo, cada um com `if(reconhecimentoPrimeiraPessoa.ativo) return;`).
// Disparada em UM único lugar: `alternarPerspectiva()`, e só na
// transição real 'terceira' → 'primeira' — nunca ao carregar o jogo,
// entrar em VR, montar, sair do Exocraft ou em qualquer outro ponto que
// force `modoCamera` (conferido: `alternarPerspectiva()` é o único
// lugar do arquivo inteiro que atribui `estadoJogador.modoCamera`).
const reconhecimentoPrimeiraPessoa = { ativo: false, tempo: 0, duracao: 1.5 }; // 1.5s, dentro da faixa pedida (1.2-1.8s)
const OFFSET_YAW_RECONHECIMENTO_MAO = 0.5; // rad (~28,6°) — giro de câmera pra enquadrar cada mão
const OFFSET_PITCH_RECONHECIMENTO_MAO = 0.35; // rad extra pra baixo, além do olhar normal, ao mirar cada mão
// câmera pro SOCO em 1ª pessoa (documento "Evolução do Avatar", seção 11:
// "deixar o punho mais evidente entrando no campo de visão"). Mesma escala
// pequena do reconhecimento das mãos acima, mas com valores bem menores
// (isto acontece a cada soco, dezenas de vezes por minuto — precisa ser
// sutil, não pode disorientar a mira). Usado em atualizarCamera(), ver ali.
const OFFSET_YAW_SOCO_PRIMEIRA = 0.09;   // rad (~5°) — giro de câmera na direção do braço que soca
const OFFSET_PITCH_SOCO_PRIMEIRA = 0.05; // rad extra pra baixo/frente, só no pico do golpe
// Curva do "olhar": devolve um fator -1..1 conforme o progresso p (0..1)
// da animação. +1 = olhando pra mão ESQUERDA (yaw positivo, ver dedução
// no comentário de `atualizarCamera`), -1 = mão DIREITA, 0 = centro.
// Sequência: centro → mão esquerda (segura) → centro → mão direita
// (segura) → centro, com transições suavizadas por `suavizar()` (mesma
// função smoothstep já usada na introdução cinematográfica).
const SEGMENTOS_RECONHECIMENTO_MAOS = [
  { ini:0.00, fim:0.26, de: 0, para: 1 },  // vai olhar pra mão esquerda
  { ini:0.26, fim:0.40, de: 1, para: 1 },  // segura o olhar na mão esquerda
  { ini:0.40, fim:0.54, de: 1, para: 0 },  // volta ao centro
  { ini:0.54, fim:0.66, de: 0, para:-1 },  // vai olhar pra mão direita
  { ini:0.66, fim:0.80, de:-1, para:-1 },  // segura o olhar na mão direita
  { ini:0.80, fim:1.00, de:-1, para: 0 },  // volta ao centro
];
//<<< FIM DO TRECHO ORIGINAL 7
//>>> TRECHO ORIGINAL 8
const OFICINA_FERREIRO_POS = new THREE.Vector3(0, 0, 280);
const RAIO_SEGURANCA_OFICINA_FERREIRO_VIDA_SELVAGEM = 70;
// =====================================================================
// FASE 4c.3 — Distrito Cívico (Banco + Templo fixos + rua/calçada)
// =====================================================================
// Pedido do usuário (CHECKPOINT-v373_120, seção "PRÓXIMA ETAPA"): decidir
// ONDE Banco e Templo (hoje só itens compráveis da Galeria, subtipos
// 'banco'/'casa_templo' — geometria pronta, nunca instanciados como
// fixture do mapa) devem ficar fixos, com funcionário próprio ligado a
// cada um; e, aproveitando a oportunidade, criar um sistema de ruas com
// calçadas (ver criarTrechoRuaCalcada/criarDistritoCivico, perto de
// construirVila()).
// LOCALIZAÇÃO ESCOLHIDA: 110m a OESTE do centro da vila (0,0). Ao
// contrário da Vila das Profissões (que tinha um raio livre óbvio ao
// redor da fogueira), aqui não existe um "espaço vazio reservado" —
// decisão de design desta sessão, não confirmada com Rogério ainda.
// Critério (histórico, pré-Etapa E4): a Vila das Profissões ocupava um
// anel de raio 20-39 EM TODAS AS DIREÇÕES ao redor da origem (20 NPCs a
// cada 18°, incluindo o oeste exato), então a rua só começava a partir
// do raio 44 (~5m de folga da borda externa dos estabelecimentos, raio
// 39,25) — nunca atravessava esse anel. ATUALIZADO (Etapa E4, 8/9/26):
// a Vila das Profissões deixou de ocupar esse anel na origem — virou 2
// aglomerados afastados (ver CENTRO_VILA_PROFISSOES_A/B). A rua abaixo
// (inicioRua fixo em x=-44) não precisou mudar — nunca dependeu da
// posição da Vila das Profissões em tempo de execução, só usava o
// mesmo raio 44 como coordenada fixa — mas o CRITÉRIO original (evitar
// o anel) ficou obsoleto; documentado aqui só como histórico. A Oficina
// do Ferreiro fica a LESTE (100,0); o Distrito Cívico, a
// oeste, fica a ~210m dela — sem colisão com nenhum landmark fixo
// conhecido do mapa autoral (LIMITE_MAPA_FIXO=200; anel de montanhas só
// começa em raio 150-195). Altura/bioma real do terreno nesse ponto
// específico NÃO foi simulado fora do jogo (sem acesso a
// alturaTerrenoAvatar/obterBioma fora do browser) — pendência de
// playtest, registrada no CHECKPOINT desta versão.
// ATUALIZADO (Etapa E3 da frente "Espaçamento Mínimo de 100 Unidades",
// 8/9/26): x mudou de -110 para -310. Simulação numérica mostrou que só
// afastar Banco/Templo entre si (ver posBanco/posTemplo em
// criarDistritoCivico) não bastava pra garantir 100+ de folga até a
// Vila Central pós-Etapa E2 (FATOR_ESPACAMENTO_CASAS_VILA=9,3) — a casa
// mais próxima nesse eixo barrava qualquer posição entre x=-140 e
// x≈-320. Com x=-310 (e offset de Banco/Templo em ±55, ver adiante), a
// folga calculada é de ~107 até a casa mais próxima da Vila Central e
// ~279 até o anel da Vila das Profissões — ambas ≥100. Efeito colateral
// (decisão do Rogério: aceitar a posição e criar exclusão de spawn, ver
// RAIO_SEGURANCA_DISTRITO_CIVICO_VIDA_SELVAGEM abaixo): a essa distância
// da origem (~315) o Distrito entra na faixa de spawn de elefante
// (RAIO_ALEM_MONTANHAS_ELEFANTE=260) e semente de planta carnívora
// (RAIO_ALEM_MONTANHAS_PLANTA_CARNIVORA=240).
const CENTRO_DISTRITO_CIVICO = new THREE.Vector3(-310, 0, 0);
// NOVO (Etapa E3): raio de exclusão de spawn de vida selvagem "além das
// montanhas" ao redor do Distrito Cívico — consumido por
// talvezCriarManadaElefanteChunk/talvezCriarSementePlantaCarnivoraChunk
// (mesmo padrão já usado por essas funções para excluir aldeias
// indígenas, ver RAIO_SEGURANCA_VILA_ELEFANTE). 90 cobre o offset de
// Banco/Templo (±55) com folga extra pra área de trânsito ao redor dos
// 2 prédios.
const RAIO_SEGURANCA_DISTRITO_CIVICO_VIDA_SELVAGEM = 90;
// NOVO (Etapa E4 da frente "Espaçamento Mínimo de 100 Unidades", 8/9/26):
// decisão do Rogério — dividir a Vila das Profissões em 2 aglomerados de
// 10 casas cada (antes: 1 círculo só de 20, centrado na origem). Um
// círculo só de 20 não dava pra cumprir a exigência de 100+ unidades até
// QUALQUER outra casa/instituição do hub: raio pequeno fica perto demais
// da Vila Central (que cerca a origem, casa mais próxima a 130,2 — ver
// POSICOES_CASAS_VILA); raio grande o bastante pra escapar da Vila
// Central faria um círculo de 20 crescer demais e esbarrar no Distrito
// Cívico (agora em x=-310, ver CENTRO_DISTRITO_CIVICO). Resolvido
// dividindo em 2 aglomerados menores (10 casas cada, mesmos raios locais
// de antes: NPC 20/casa 27/trabalho 36 — ver criarVilaProfissoes) e
// afastando os 2 centros da origem no sentido OPOSTO ao Distrito Cívico
// (que ocupa o vão angular perto de 180°).
// Simulação numérica (script Node isolado, fora do jogo — ver CHECKPOINT
// desta versão): testados raio e ângulo dos 2 centros até achar uma
// combinação que zere as 3 possíveis violações ao mesmo tempo —
// distância de QUALQUER casa/estabelecimento de um aglomerado até (a) a
// casa mais próxima da Vila Central, (b) Banco/Templo do Distrito
// Cívico e (c) qualquer casa/estabelecimento do OUTRO aglomerado.
// Resultado: raio 310 (mesma ordem de grandeza do Distrito Cívico),
// ângulos +45°/-45° — aglomerado A em (219,2; 219,2), aglomerado B em
// (219,2; -219,2). Pior folga medida entre OBJETOS REAIS (não só centro
// a centro): ~109,8, entre um estabelecimento do aglomerado A e a casa
// da Vila Central em (204,6; 74,4) — a mais próxima de todas. Folga
// aglomerado A ↔ aglomerado B: ~354. Folga até Banco/Templo: >180 nos
// dois aglomerados (Distrito fica praticamente do lado oposto do mapa).
// Efeito colateral aceito (mesmo padrão do Distrito Cívico na Etapa E3):
// raio 310 > RAIO_ALEM_MONTANHAS_ELEFANTE (260) e >
// RAIO_ALEM_MONTANHAS_PLANTA_CARNIVORA (240) — os 2 aglomerados entram
// na faixa "além das montanhas", exigindo a mesma exclusão de spawn já
// usada pelo Distrito (ver RAIO_SEGURANCA_VILA_PROFISSOES_VIDA_SELVAGEM
// logo abaixo, consumida em talvezCriarManadaElefanteChunk/
// talvezCriarSementePlantaCarnivoraChunk).
const RAIO_CLUSTER_VILA_PROFISSOES = 310;
const ANGULO_CLUSTER_VILA_PROFISSOES_A = Math.PI / 4;   // 45°
const ANGULO_CLUSTER_VILA_PROFISSOES_B = -Math.PI / 4;  // -45°
const CENTRO_VILA_PROFISSOES_A = new THREE.Vector3(
  RAIO_CLUSTER_VILA_PROFISSOES * Math.cos(ANGULO_CLUSTER_VILA_PROFISSOES_A), 0,
  RAIO_CLUSTER_VILA_PROFISSOES * Math.sin(ANGULO_CLUSTER_VILA_PROFISSOES_A)
);
const CENTRO_VILA_PROFISSOES_B = new THREE.Vector3(
  RAIO_CLUSTER_VILA_PROFISSOES * Math.cos(ANGULO_CLUSTER_VILA_PROFISSOES_B), 0,
  RAIO_CLUSTER_VILA_PROFISSOES * Math.sin(ANGULO_CLUSTER_VILA_PROFISSOES_B)
);
const CENTROS_VILA_PROFISSOES = [CENTRO_VILA_PROFISSOES_A, CENTRO_VILA_PROFISSOES_B];
// Raio de exclusão de spawn de vida selvagem "além das montanhas" ao
// redor de CADA aglomerado — mesmo padrão de
// RAIO_SEGURANCA_DISTRITO_CIVICO_VIDA_SELVAGEM (Etapa E3). Cobre o raio
// local máximo de construção do aglomerado (RAIO_TRABALHO_PROFISSOES=36,
// ver criarVilaProfissoes) com folga extra de ~34 pra área de trânsito.
const RAIO_SEGURANCA_VILA_PROFISSOES_VIDA_SELVAGEM = 70;
//<<< FIM DO TRECHO ORIGINAL 8
//>>> TRECHO ORIGINAL 9
const matPedraCastelo = new THREE.MeshStandardMaterial({ color: 0xd9c9a3, roughness: 0.85 });
const matPedraEscuraCastelo = new THREE.MeshStandardMaterial({ color: 0xb89f72, roughness: 0.88 });
const matTelhadoCastelo = new THREE.MeshStandardMaterial({ color: 0x3d6fb0, roughness: 0.55 });
const matBandeiraCastelo = new THREE.MeshStandardMaterial({ color: 0xf2b705, roughness: 0.5, side: THREE.DoubleSide });
const matChamaCastelo = new THREE.MeshStandardMaterial({ color: 0xff6633, emissive: 0xff4400, emissiveIntensity: 1.6, roughness: 0.5 });
// =====================================================================
// =====================================================================
// Decisão do usuário (ver CONTROLE, "Decisão pendente" da Fase 1 → opção 2):
// trocar a iluminação decorativa de "só emissivo" por THREE.PointLight
// REAL, mas com limite rígido e throttling (item 29 do prompt: nada de
// dezenas de luzes dinâmicas, Android é a plataforma crítica). Isso
// SUBSTITUI a regra antiga "sem THREE.PointLight nova" citada nos
// comentários das tochas abaixo — só para este pool.
//
// Como funciona (mesmo gatilho dia/noite dos postes e da fogueira da
// vila: ehNoiteDeSpawn()):
//  1) As 6 chamas do castelo (2 tochas do portão, lareira do Obscuron e
//     3 tochas de parede do salão) se registram via
//     registrarFonteLuzCastelo11() logo após serem criadas.
//  2) Existe um POOL FIXO de LUZES_CASTELO_MAX_11 (=2) PointLights,
//     criadas uma única vez, invisíveis (visible=false → custo ZERO pro
//     mundo inteiro) enquanto for dia ou o avatar estiver longe.
//  3) A cada 0,25s (throttling) escolhe-se as fontes mais próximas do
//     avatar dentro do raio de ativação de cada uma (histerese +10 pra
//     não piscar na borda) e atribui-se um slot do pool a cada uma.
//  4) Trocar de fonte nunca "pula": o slot faz fade-out, só então muda de
//     posição e faz fade-in. Cintilação sutil de intensidade por frame
//     (2 luzes, custo desprezível).
//  5) Sem sombra (castShadow=false) — luz de ambientação, não de gameplay.
//  6) Sozinho o material das chamas (emissivo) sobe de 1,6 → 2,4 à noite;
//     de dia volta ao 1,6 de sempre (zero mudança visual de dia).
// Custo conhecido: ligar/desligar uma PointLight muda o nº de luzes da
// cena e o Three.js recompila os materiais uma vez por combinação — pode
// haver um "soluço" curto ao chegar perto do castelo à noite (mesmo
// comportamento já existente na fogueira da vila). Só acontece na
// entrada/saída do raio, nunca por frame.
// Todos os números abaixo são chutes de partida, pendentes de playtest.
const LUZES_CASTELO_MAX_11 = 2;             // teto rígido de PointLights simultâneas
const INTERVALO_ESCOLHA_LUZ_CASTELO_11 = 0.25; // s — throttling da escolha das fontes
const HISTERESE_LUZ_CASTELO_11 = 10;        // un. — folga extra pra fonte já acesa não piscar na borda do raio
const FADE_IN_LUZ_CASTELO_11 = 1.5;         // nível/s (≈0,67s até o brilho cheio)
const FADE_OUT_LUZ_CASTELO_11 = 3.0;        // nível/s (≈0,33s até apagar)
const EMISSIVO_CHAMA_CASTELO_DIA_11 = 1.6;  // idêntico ao valor original de matChamaCastelo
const EMISSIVO_CHAMA_CASTELO_NOITE_11 = 2.4;
const COR_LUZ_CASTELO_11 = 0xff9a4a;
const PERFIL_LUZ_CASTELO_11 = {
  exterior: { intensidade: 3.4, alcance: 26, raioAtivar: 55 }, // tochas do portão (a céu aberto, castelo em escala 2x)
  interior: { intensidade: 2.2, alcance: 15, raioAtivar: 30 }  // lareira + tochas de parede do salão do trono
};
const fontesLuzCastelo11 = []; // { malha, interior, pos:THREE.Vector3|null, fase:number }
const estadoLuzCastelo11 = { noiteAnterior: null, acumulador: 0, slots: null };
function registrarFonteLuzCastelo11(malhaChama, interior){
  if(!malhaChama) return;
  fontesLuzCastelo11.push({ malha: malhaChama, interior: !!interior, pos: null, fase: fontesLuzCastelo11.length * 1.7 });
}
//<<< FIM DO TRECHO ORIGINAL 9
//>>> TRECHO ORIGINAL 10
const HUB_ILHAS_CFG = Object.freeze({
  raioAncora: Object.freeze([142, 152, 162, 172]),          // distâncias ao centro do arquipélago legado (0,-260) — anel externo às inabitadas (105..122 + raio ≤ 12)
  numCandidatos: 14, maxIlhotes: 10, grupos: 4,              // candidatos determinísticos; máx. de ilhotes; agrupamentos (1 InstancedMesh cada)
  zMax: -228, folgaBorda: 8,                                 // disco inteiro além do mapa fixo + blend (200 + 24) com folga
  montanha: Object.freeze({ x: -420, z: -420, raio: 260, folga: 30 }),   // Montanha Gigante (HR2c)
  separacao: 10, folgaLegadas: 12,                           // folga entre ilhotes / até ilhas legadas
  alturaExtra: Object.freeze([-1, 5]),                       // relativo a BASE_Y_ILHAS_FLUTUANTES (legado: -1..+3)
  modulos: Object.freeze([                                   // discos [dx, dz, fatorRaio, dy] relativos ao centro do módulo (raio base r)
    Object.freeze({ id: 'unica',  rMin: 6.0, rMax: 9.5, discos: Object.freeze([[0, 0, 1.0, 0]]) }),
    Object.freeze({ id: 'dupla',  rMin: 5.0, rMax: 7.0, discos: Object.freeze([[-0.55, 0, 1.0, 0], [0.62, 0.15, 0.72, 0.8]]) }),
    Object.freeze({ id: 'trio',   rMin: 4.5, rMax: 6.0, discos: Object.freeze([[0, -0.62, 1.0, 0], [0.62, 0.38, 0.78, -0.6], [-0.6, 0.4, 0.7, 0.9]]) })
  ]),
  segmentos: 14, profundidade: 1.35, espessuraAro: 0.12,     // geometria: lados do disco; profundidade da rocha (× raio); altura do aro de grama (× raio)
  ativarExtra: 150, desativarExtra: 190, intervalo: 0.5,     // proximidade: raio do agrupamento + isto; histerese; segundos entre verificações
  cores: Object.freeze({ grama: 0x4a9c4f, gramaBorda: 0x3d7f41, aro: 0x3a6b33, rochaA: 0x6b6558, rochaB: 0x7a7468, rochaC: 0x585247 })
});
function _hubIlhasHash(s){ let h = 2166136261 >>> 0; for(let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return (h % 100000) / 100000; }
function _hubIlhasCor(h){ return [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255]; }
function hubIlhasGerarModulo(){   // PURA: geometria unitária do disco (topo em y=0, rocha até y=-profundidade), cor por vértice, índices anti-horários vistos de fora
  const C = HUB_ILHAS_CFG, N = C.segmentos, pos = [], col = [], idx = [];
  const cG = _hubIlhasCor(C.cores.grama), cGB = _hubIlhasCor(C.cores.gramaBorda), cA = _hubIlhasCor(C.cores.aro);
  const cR = [_hubIlhasCor(C.cores.rochaA), _hubIlhasCor(C.cores.rochaB), _hubIlhasCor(C.cores.rochaC)];
  const push = (x, y, z, c) => { pos.push(x, y, z); col.push(c[0], c[1], c[2]); return pos.length / 3 - 1; };
  const th = g => g * Math.PI * 2 / N;
  const centro = push(0, 0, 0, cG);
  const topo = []; for(let g = 0; g < N; g++) topo.push(push(Math.cos(th(g)), 0, Math.sin(th(g)), cGB));          // aro de cima: raio EXATO 1
  const aro = []; for(let g = 0; g < N; g++) aro.push(push(Math.cos(th(g)), -C.espessuraAro, Math.sin(th(g)), cA)); // pé do aro de grama
  const aneis = [[-0.45, 0.82], [-0.9, 0.52], [-C.profundidade * 0.88, 0.2]], rs = [];
  aneis.forEach((a, k) => { const r = []; for(let g = 0; g < N; g++){ const j = 0.88 + _hubIlhasHash('anel' + k + '_' + g) * 0.24, c = cR[(g + k) % 3]; r.push(push(Math.cos(th(g)) * a[1] * j, a[0] * (0.95 + _hubIlhasHash('alt' + k + '_' + g) * 0.1), Math.sin(th(g)) * a[1] * j, c)); } rs.push(r); });
  const apice = push(0, -C.profundidade, 0, cR[2]);
  for(let g = 0; g < N; g++){ const g1 = (g + 1) % N; idx.push(centro, g1 === 0 ? topo[0] : topo[g1], topo[g]); }                      // topo (normal +y)
  const faixa = (A, B) => { for(let g = 0; g < N; g++){ const g1 = (g + 1) % N; idx.push(A[g], A[g1], B[g], A[g1], B[g1], B[g]); } };   // lateral (normal para fora)
  faixa(topo, aro); faixa(aro, rs[0]); faixa(rs[0], rs[1]); faixa(rs[1], rs[2]);
  for(let g = 0; g < N; g++){ const g1 = (g + 1) % N; idx.push(rs[2][g], rs[2][g1], apice); }
  return { posicoes: new Float32Array(pos), cores: new Float32Array(col), indices: idx };
}
//<<< FIM DO TRECHO ORIGINAL 10
//>>> TRECHO ORIGINAL 11
const HUB_FLORES_CFG = Object.freeze({
  regiao: 'vale-das-flores', centro: Object.freeze([95, 45]),
  trilha: Object.freeze({ raioAncora: 26, angulos: Object.freeze([20, 140, 320]), buscaMax: 15, raioToque: 3.5, altura: 9, raio: 0.35, cor: 0xff8fc8, opacidade: 0.35, escalaVisitado: 0.35 }),
  plantas: Object.freeze({ raioAncora: 36, angulos: Object.freeze([200, 90, 260, 330]), max: 2, distMinTrilha: 14, distMinEntre: 20 }),
  colheita: Object.freeze({ meta: 3 }), intervalo: 0.25,
  microaventuras: Object.freeze([
    Object.freeze({ id: 'flores-chegada',  titulo: 'Bem-vindo ao Vale das Flores', meta: 1, rec: 20 }),
    Object.freeze({ id: 'flores-trilha',   titulo: 'Trilha das Flores (3 faróis)', meta: 3, rec: 40 }),
    Object.freeze({ id: 'flores-colheita', titulo: 'Colha 3 flores no Vale',       meta: 3, rec: 40 })
  ])
});
function hubFloresPontos(achar){   // PURA: [{x,z}] dos faróis (achar(ax,az) -> [x,z] | null)
  const T = HUB_FLORES_CFG.trilha, c = HUB_FLORES_CFG.centro, out = [];
  T.angulos.forEach(g => { const a = g * Math.PI / 180, p = achar(c[0] + Math.cos(a) * T.raioAncora, c[1] + Math.sin(a) * T.raioAncora, T.buscaMax); if(p) out.push({ x: p[0], z: p[1] }); });
  return out;
}
function hubFloresPlantasPosicoes(achar, regiaoEm, pontos){   // PURA: [{x,z}] das plantas (achar({x,z}) -> {x,z} | null)
  const P = HUB_FLORES_CFG.plantas, c = HUB_FLORES_CFG.centro, out = [];
  for(let i = 0; i < P.angulos.length && out.length < P.max; i++){
    const a = P.angulos[i] * Math.PI / 180, p = achar({ x: c[0] + Math.cos(a) * P.raioAncora, z: c[1] + Math.sin(a) * P.raioAncora }); if(!p) continue;
    if(regiaoEm(p.x, p.z) !== HUB_FLORES_CFG.regiao) continue;
    if(pontos.some(q => Math.hypot(q.x - p.x, q.z - p.z) < P.distMinTrilha)) continue;
    if(out.some(q => Math.hypot(q.x - p.x, q.z - p.z) < P.distMinEntre)) continue;
    out.push({ x: p.x, z: p.z });
  }
  return out;
}
function hubMicroEstadoInicial(){ const o = {}; HUB_FLORES_CFG.microaventuras.forEach(d => { o[d.id] = { progresso: 0, concluida: false, visitados: [] }; }); return o; }
function hubMicroEvento(sv, def, ev){   // PURA (muta sv): devolve true se ESTE evento concluiu a microaventura
  const s = sv[def.id]; if(!s || s.concluida) return false; let mudou = false;
  if(def.id === 'flores-chegada' && ev.tipo === 'regiao' && ev.regiao === HUB_FLORES_CFG.regiao){ s.progresso = 1; mudou = true; }
  else if(def.id === 'flores-trilha' && ev.tipo === 'farol' && Number.isInteger(ev.idx) && ev.idx >= 0 && s.visitados.indexOf(ev.idx) < 0){ s.visitados.push(ev.idx); s.progresso = s.visitados.length; mudou = true; }
  else if(def.id === 'flores-colheita' && ev.tipo === 'flor' && ev.regiao === HUB_FLORES_CFG.regiao){ s.progresso = Math.min(def.meta, s.progresso + 1); mudou = true; }
  if(mudou && s.progresso >= def.meta){ s.concluida = true; return true; }
  return false;
}
const HUB_FLORES = { ativo: false, pontos: [], plantasPosicoes: [], plantas: [], malha: null, sv: null, acumulador: 0, concluidasNaSessao: 0 };
//<<< FIM DO TRECHO ORIGINAL 11
//>>> TRECHO ORIGINAL 12
const HUB_RAIZES_CFG = Object.freeze({
  regiao: 'floresta-das-raizes', centro: Object.freeze([-45, 45]),
  trilha: Object.freeze({ raioAncora: 24, angulos: Object.freeze([0, 60, 300]), buscaMax: 15, raioToque: 3.5, altura: 10, raio: 0.35, cor: 0x7be07b, opacidade: 0.38, escalaVisitado: 0.35, distMin: 12 }),
  plantas: Object.freeze({ raioAncora: 30, angulos: Object.freeze([200, 320, 80, 120, 160, 0]), max: 2, distMinTrilha: 14, distMinEntre: 20, inclinacaoMax: 0.5 }),
  intervalo: 0.25,
  microaventuras: Object.freeze([
    Object.freeze({ id: 'raizes-chegada',  titulo: 'Bem-vindo à Floresta das Raízes', meta: 1,  rec: 20, tipo: 'regiao' }),
    Object.freeze({ id: 'raizes-trilha',   titulo: 'Trilha das Raízes (3 faróis)',    meta: 3,  rec: 40, tipo: 'farol' }),
    Object.freeze({ id: 'raizes-explorar', titulo: 'Explore a floresta (20 s)',       meta: 20, rec: 50, tipo: 'tempo' })
  ])
});
function hubRaizesPontos(achar){   // PURA: [{x,z}] dos faróis (achar(ax,az,rmax) -> [x,z] | null); descarta pontos a < distMin de outro
  const T = HUB_RAIZES_CFG.trilha, c = HUB_RAIZES_CFG.centro, out = [];
  T.angulos.forEach(g => { const a = g * Math.PI / 180, p = achar(c[0] + Math.cos(a) * T.raioAncora, c[1] + Math.sin(a) * T.raioAncora, T.buscaMax); if(p && !out.some(q => Math.hypot(q.x - p[0], q.z - p[1]) < T.distMin)) out.push({ x: p[0], z: p[1] }); });
  return out;
}
function hubRaizesPlantasPosicoes(achar, regiaoEm, pontos, inclinacao){   // PURA: [{x,z}] (achar({x,z}) -> {x,z} | null; inclinacao(x,z) -> u por u)
  const P = HUB_RAIZES_CFG.plantas, c = HUB_RAIZES_CFG.centro, out = [];
  for(let i = 0; i < P.angulos.length && out.length < P.max; i++){
    const a = P.angulos[i] * Math.PI / 180, p = achar({ x: c[0] + Math.cos(a) * P.raioAncora, z: c[1] + Math.sin(a) * P.raioAncora }); if(!p) continue;
    if(regiaoEm(p.x, p.z) !== HUB_RAIZES_CFG.regiao) continue;
    if(inclinacao(p.x, p.z) > P.inclinacaoMax) continue;
    if(pontos.some(q => Math.hypot(q.x - p.x, q.z - p.z) < P.distMinTrilha)) continue;
    if(out.some(q => Math.hypot(q.x - p.x, q.z - p.z) < P.distMinEntre)) continue;
    out.push({ x: p.x, z: p.z });
  }
  return out;
}
function hubRaizesEstadoInicial(){ const o = {}; HUB_RAIZES_CFG.microaventuras.forEach(d => { o[d.id] = { progresso: 0, concluida: false, visitados: [], tempo: 0 }; }); return o; }
function hubRaizesEvento(sv, def, ev){   // PURA (muta sv): true se ESTE evento concluiu a microaventura
  const s = sv[def.id]; if(!s || s.concluida) return false; let mudou = false;
  if(def.id === 'raizes-chegada' && ev.tipo === 'regiao' && ev.regiao === HUB_RAIZES_CFG.regiao){ s.progresso = 1; mudou = true; }
  else if(def.id === 'raizes-trilha' && ev.tipo === 'farol' && Number.isInteger(ev.idx) && ev.idx >= 0 && s.visitados.indexOf(ev.idx) < 0){ s.visitados.push(ev.idx); s.progresso = s.visitados.length; mudou = true; }
  else if(def.id === 'raizes-explorar' && ev.tipo === 'explorar' && Number.isFinite(ev.dt) && ev.dt > 0 && ev.dt < 5){ s.tempo = (s.tempo || 0) + ev.dt; const p = Math.min(def.meta, Math.floor(s.tempo)); if(p !== s.progresso){ s.progresso = p; } mudou = true; }
  if(mudou && s.progresso >= def.meta){ s.concluida = true; return true; }
  return false;
}
const HUB_RAIZES = { ativo: false, pontos: [], plantasPosicoes: [], plantas: [], malha: null, sv: null, acumulador: 0, concluidasNaSessao: 0, avisouExplorar: false };
//<<< FIM DO TRECHO ORIGINAL 12
//>>> TRECHO ORIGINAL 13
const HUB_CHEFE_VEL_JOGADOR_REF = 4.5, HUB_CHEFE_ACORDA = 1.1, HUB_CHEFE_DESISTE = 2.0, HUB_CHEFE_ALERTA = 1.0, HUB_CHEFE_INVUL = 0.6, HUB_CHEFE_ALCANCE_GOLPE = 3.2, HUB_CHEFE_CURA = 0.4;
const HUB_CHEFE_CFG_PADRAO = Object.freeze({
  nome: 'Chefe Regional', raio: 14, hp: 8, vel: 3.0, investida: 7.0, alcance: 2.6, onda: 5.5, dano: 1,
  tel: [1.5, 1.3, 1.1], exausto: [3.4, 2.9, 2.4], pausa: [2.2, 1.8, 1.4],
  ataques: [['investida'], ['investida', 'onda'], ['onda', 'investida', 'investida']]
});
function hubChefeFase3(hp, hpMax){ const r = hpMax > 0 ? Math.max(0, Math.min(1, hp / hpMax)) : 0; return r <= 1 / 3 ? 3 : (r <= 2 / 3 ? 2 : 1); }   // PURA
function hubChefePRNG(semente){ let a = semente >>> 0; return function(){ a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }   // PURA (mulberry32)
function _hubChefeNum(v, padrao, mn, mx){ v = Number(v); if(!isFinite(v)) v = padrao; return Math.max(mn, Math.min(mx, v)); }
function _hubChefeTrio(v, padrao, mn, mx){ const o = []; for(let i = 0; i < 3; i++) o.push(_hubChefeNum(Array.isArray(v) ? v[i] : undefined, padrao[i], mn, mx)); return o; }
function hubChefeCfg(c){   // PURA → cfg normalizada (valores inválidos viram padrão; limites seguros); nunca lança
  c = c && typeof c === 'object' ? c : {}; const P = HUB_CHEFE_CFG_PADRAO;
  const ataques = [0, 1, 2].map(function(i){ const l = Array.isArray(c.ataques) && Array.isArray(c.ataques[i]) ? c.ataques[i].filter(function(a){ return a === 'investida' || a === 'onda'; }) : []; return l.length ? l : P.ataques[i].slice(); });
  return { nome: typeof c.nome === 'string' && c.nome ? c.nome : P.nome, raio: _hubChefeNum(c.raio, P.raio, 6, 40), hp: Math.floor(_hubChefeNum(c.hp, P.hp, 3, 60)), vel: _hubChefeNum(c.vel, P.vel, 0.5, 8),
    investida: _hubChefeNum(c.investida, P.investida, 2, 14), alcance: _hubChefeNum(c.alcance, P.alcance, 1, 8), onda: _hubChefeNum(c.onda, P.onda, 2, 14), dano: Math.floor(_hubChefeNum(c.dano, P.dano, 1, 5)),
    tel: _hubChefeTrio(c.tel, P.tel, 0.3, 4), exausto: _hubChefeTrio(c.exausto, P.exausto, 0.8, 8), pausa: _hubChefeTrio(c.pausa, P.pausa, 0.3, 6), ataques: ataques };
}
function hubChefeValidarCfg(c){   // PURA → { ok, erros[] } (regras de justiça)
  const er = []; if(!c || typeof c !== 'object') return { ok: false, erros: ['cfg_vazia'] };
  if(!(c.hp >= 3)) er.push('hp_baixo'); if(!(c.vel < HUB_CHEFE_VEL_JOGADOR_REF)) er.push('vel_injusta');
  if(!Array.isArray(c.tel) || c.tel.some(function(t){ return !(t >= 0.8); })) er.push('aviso_curto');
  if(!Array.isArray(c.exausto) || c.exausto.some(function(t){ return !(t >= 1.5); })) er.push('janela_curta');
  if(!Array.isArray(c.ataques) || c.ataques.length !== 3 || c.ataques.some(function(l){ return !Array.isArray(l) || !l.length; })) er.push('ataques_invalidos');
  if(!(c.investida > c.vel)) er.push('investida_lenta'); if(!(c.onda <= c.raio)) er.push('onda_maior_que_arena');
  return { ok: er.length === 0, erros: er };
}
// Arena: mede o relevo em volta da âncora (centro + 8 pontos no raio + 8 a meio raio) com alturaEm(x,z) → altura (água/oco = abaixo de `alturaMin`). → { ok, x, z, y, raio, desnivel, motivo? }
function hubChefeArenaMedir(ancora, raio, alturaEm, opc){
  const o = Object.assign({ alturaMin: 1.8, desnivelMax: 2.2 }, opc || {});
  try{
    if(!ancora || typeof alturaEm !== 'function' || !isFinite(ancora.x) || !isFinite(ancora.z)) return { ok: false, motivo: 'entrada_invalida' };
    raio = _hubChefeNum(raio, 14, 6, 40); const y0 = Number(alturaEm(ancora.x, ancora.z)); if(!isFinite(y0)) return { ok: false, motivo: 'altura_invalida' };
    let mn = y0, mx = y0;
    for(let k = 0; k < 8; k++){ const a = k * 0.7853981633974483; for(const f of [1, 0.5]){ const h = Number(alturaEm(ancora.x + Math.cos(a) * raio * f, ancora.z + Math.sin(a) * raio * f)); if(!isFinite(h)) return { ok: false, motivo: 'altura_invalida' }; if(h < mn) mn = h; if(h > mx) mx = h; } }
    const r = { ok: true, x: +ancora.x.toFixed(2), z: +ancora.z.toFixed(2), y: +y0.toFixed(2), raio: raio, desnivel: +(mx - mn).toFixed(2) };
    if(mn < o.alturaMin){ r.ok = false; r.motivo = 'agua_ou_baixo'; } else if(mx - mn > o.desnivelMax){ r.ok = false; r.motivo = 'desnivel'; }
    return r;
  }catch(e){ return { ok: false, motivo: 'erro' }; }
}
function hubChefeCriar(cfg, arena, seed){   // → chefe | null (arena inválida ou cfg injusta)
  const c = hubChefeCfg(cfg); if(!arena || !arena.ok || !hubChefeValidarCfg(c).ok) return null;
  return { cfg: c, arena: arena, seed: (seed >>> 0), estado: 'dormindo', t: 0, ciclo: 0, hp: c.hp, hpMax: c.hp, fase: 1, invul: 0, x: arena.x, y: arena.y, z: arena.z, yaw: 0,
    ataque: null, dirX: 0, dirZ: 0, restante: 0, acertou: false, exaustoDur: 0, curaAcc: 0, stats: { acordou: 0, ataques: 0, acertos: 0, golpes: 0, desistiu: 0 } };
}
function _hubChefeEscolherAtaque(m){ const lista = m.cfg.ataques[m.fase - 1], r = hubChefePRNG((m.seed + m.ciclo * 104729 + m.fase * 7919) >>> 0); return lista[Math.floor(r() * lista.length) % lista.length]; }
function _hubChefeMover(m, dx, dz, passo, limite){   // anda `passo` na direção (dx,dz), mantendo o chefe a ≤ limite do centro da arena
  const n = Math.hypot(dx, dz); if(!(n > 1e-6) || !(passo > 0)) return; const k = Math.min(passo, n) / n; m.x += dx * k; m.z += dz * k;
  const hx = m.x - m.arena.x, hz = m.z - m.arena.z, h = Math.hypot(hx, hz); if(h > limite){ m.x = m.arena.x + hx / h * limite; m.z = m.arena.z + hz / h * limite; }
}
function _hubChefeCurar(m, dt){ if(m.hp >= m.hpMax) return; m.curaAcc += HUB_CHEFE_CURA * dt; const teto = Math.floor(m.hpMax * (4 - m.fase) / 3); if(m.curaAcc >= 1){ const n = Math.floor(m.curaAcc); m.hp = Math.min(Math.max(m.hp, teto), m.hp + n); m.curaAcc -= n; } }
//<<< FIM DO TRECHO ORIGINAL 13
//>>> TRECHO ORIGINAL 14
const HUB_FLORIDO_POSES = Object.freeze(['dormindo', 'normal', 'agressivo', 'telegrafando', 'atacando', 'exausto']);
const HUB_FLORIDO_CORES = Object.freeze({ verde: 0x4be08a, verde2: 0x2fb36a, verdeMau: 0x2a9d55, rosa: 0xff5fa2, rosa2: 0xff8fc4, vinho: 0xd01c5a, amarelo: 0xffd93d, laranja: 0xff7a2f, laranjaMau: 0xffb02e, branco: 0xffffff, preto: 0x1b1030, marrom: 0x9a5b2e, vermelho: 0xd01c3c, roxo: 0xa56bff });
function hubChefePoseVisual(estado, fase){   // PURA: estado do núcleo (HR7d) + fase → pose visual
  if(estado === 'dormindo' || estado === 'recuando') return 'dormindo';
  if(estado === 'telegrafando') return 'telegrafando';
  if(estado === 'atacando') return 'atacando';
  if(estado === 'exausto' || estado === 'derrotado') return 'exausto';
  return fase >= 3 ? 'agressivo' : 'normal';   // alerta, perseguindo
}
function hubChefePecasFlorido(pose){   // PURA → lista de peças | null (pose desconhecida). [v375.101 · ETAPA F] REDESIGN aprovado no Three.js Viewer (25-10-26): rosto fofo, nariz, boca grande, pernas maiores. Mesmo contrato (6 poses, tipos e/y/k/c, frente +z).
  if(HUB_FLORIDO_POSES.indexOf(pose) < 0) return null;
  const C = Object.assign({}, HUB_FLORIDO_CORES, { creme: 0xfff1b8, marrom2: 0x6e4526, boca: 0x5a1020 });
  const P = [], KE = 1.25, DY = 1.74 * KE - 1.7;   // escala do protótipo → jogo; DY mantém os pés no mesmo chão de antes (y≈-1,7)
  const dorm = pose === 'dormindo', tel = pose === 'telegrafando', ex = pose === 'exausto', atk = pose === 'atacando', agr = pose === 'agressivo', mau = tel || atk || agr;
  const add = function(t, p, s, cor, rot){ const o = { t: t, p: [p[0] * KE, p[1] * KE + DY, p[2] * KE], s: [s[0] * KE, s[1] * KE, s[2] * KE], cor: cor }; if(rot) o.rot = rot; P.push(o); return o; };
  const E = function(p, s, cor, rot){ return add('e', p, s, cor, rot); };
  const Y = function(p, s, cor, rot){ return add('y', p, s, cor, rot); };
  const N = function(p, s, cor, rot){ return add('k', p, s, cor, rot); };
  const B = function(p, s, cor, rot){ return add('c', p, s, cor, rot); };
  const sq = ex ? 0.85 : 1, by = dorm ? -0.15 : tel ? 0.2 : atk ? -0.1 : agr ? 0.03 : 0, bz = atk ? 0.25 : 0;
  const corpo = mau ? C.verdeMau : C.verde;
  // corpo + barriguinha
  E([0, by, bz], [1.15 * (agr ? 1.08 : 1), 1.0 * sq * (atk ? 0.92 : 1), 1.05], corpo);
  E([0, by - 0.5 * sq, bz + 0.8], [0.78, 0.5 * sq, 0.3], C.creme);
  // pernas (ligadas ao corpo) + pés grandes
  const footY = -1.5 + (ex ? 0.2 : 0) + (atk ? 0.1 : 0), footZ = 0.28 + (atk ? 0.3 : 0), legTop = by - 0.7 * sq;
  [-1, 1].forEach(function(s){
    Y([s * 0.55, (legTop + footY) / 2, footZ - 0.16], [0.27, legTop - footY, 0.27], C.marrom);
    E([s * 0.55, footY, footZ], [0.46, 0.24, 0.62], C.marrom2);
    // braço-folha (+ garra quando bravo)
    const up = tel ? 1.0 : ex ? -0.6 : atk ? -0.9 : agr ? 0.9 : 0.2, ay = by + 0.15 + up * 0.4, az = bz + (atk ? -0.35 : 0);
    E([s * 1.3, ay, az], [0.55, 0.15, 0.28], mau ? C.verdeMau : C.verde2, [0, 0, s * (0.5 + up * 0.5)]);
    if(agr || atk) N([s * 1.85, ay + 0.05, az], [0.08, 0.3, 0.08], C.vinho, [0, 0, -s * 1.4]);
    E([s * 0.8, by + 0.0, bz + 0.85], [0.2, 0.12, 0.06], mau ? C.vinho : C.rosa);   // bochecha
    // olhos
    const ox = s * 0.4, oy = by + 0.4 * sq, oz = bz;
    if(dorm){ E([ox, oy - 0.05, oz + 0.99], [0.26, 0.05, 0.06], C.preto); }
    else if(ex){ B([ox, oy, oz + 1.0], [0.08, 0.5, 0.06], C.preto, [0, 0, 0.78]); B([ox, oy, oz + 1.0], [0.08, 0.5, 0.06], C.preto, [0, 0, -0.78]); }
    else if(mau){
      E([ox, oy, oz + 0.9], [0.3, 0.3, 0.2], C.branco);
      E([ox, oy - 0.03, oz + 1.04], [0.17, 0.2, 0.1], C.vermelho);
      E([ox, oy - 0.03, oz + 1.12], [0.07, 0.09, 0.04], C.preto);
      B([ox, oy + 0.5, oz + 1.0], [0.5, 0.09, 0.07], C.preto, [0, 0, s * -0.55]);
    } else {
      E([ox, oy, oz + 0.9], [0.3, 0.38, 0.2], C.branco);
      E([ox + s * 0.02, oy - 0.02, oz + 1.04], [0.17, 0.22, 0.1], C.preto);
      E([ox + 0.07, oy + 0.1, oz + 1.12], [0.06, 0.06, 0.04], C.branco);   // brilho do olhar
    }
  });
  // nariz
  E([0, by + 0.15 * sq, bz + 1.06], [0.13, 0.1, 0.1], C.laranja);
  E([-0.04, by + 0.18 * sq, bz + 1.15], [0.035, 0.03, 0.03], C.branco);
  // boca grande
  const my = by - 0.27 * sq, mz = bz + 0.98;
  if(dorm){ E([0, my, mz], [0.3, 0.1, 0.1], C.boca); }
  else if(ex){ E([0, my, mz], [0.4, 0.18, 0.1], C.boca); E([0.14, my - 0.22, mz + 0.05], [0.14, 0.26, 0.07], C.rosa2); }
  else if(agr || atk || tel){
    const gr = atk ? 1.1 : tel ? 0.75 : 1;
    E([0, my, mz], [0.58 * gr, (atk ? 0.4 : 0.3) * (tel ? 0.85 : 1), 0.12], C.boca);
    const nd = tel ? 3 : 5;
    for(let i = 0; i < nd; i++) N([(i - (nd - 1) / 2) * 0.15 * gr, my + 0.17, mz + 0.08], [0.06, 0.22, 0.06], C.branco, [Math.PI, 0, 0]);
    if(!tel) for(let i = 0; i < 4; i++) N([(i - 1.5) * 0.15 * gr, my - (atk ? 0.22 : 0.17), mz + 0.08], [0.05, 0.17, 0.05], C.branco);
    if(atk) E([0, my - 0.15, mz + 0.06], [0.24, 0.1, 0.08], C.rosa2);
  } else {
    E([0, my, mz], [0.46, 0.34, 0.12], C.boca);
    E([0, my - 0.18, mz + 0.06], [0.24, 0.12, 0.08], C.rosa2);
    E([0, my + 0.2, mz + 0.07], [0.36, 0.08, 0.06], C.branco);
  }
  // coroa de pétalas
  const topY = by + 0.95 * sq, nP = 8;
  const r0 = dorm ? 0.3 : tel ? 1.0 : ex ? 0.9 : atk ? 1.3 : agr ? 0.9 : 0.85;
  const tilt = dorm ? 1.3 : tel ? 1.0 : ex ? -1.0 : atk ? -0.1 : agr ? -0.25 : 0.3;
  for(let i = 0; i < nP; i++){
    const an = i / nP * Math.PI * 2, cor = mau ? (i % 2 ? C.vinho : C.vermelho) : (i % 2 ? C.rosa : C.rosa2);
    E([Math.cos(an) * r0, topY + (dorm ? 0.25 : 0.12), Math.sin(an) * r0 + bz * 0.5], atk ? [0.7, 0.08, 0.28] : [0.5, 0.17, 0.3], cor, [0, -an, tilt]);
    if(agr) N([Math.cos(an) * (r0 + 0.55), topY + 0.35, Math.sin(an) * (r0 + 0.55)], [0.08, 0.3, 0.08], C.vinho);
  }
  E([0, topY + 0.12, bz * 0.5], [0.42, 0.3, 0.42], mau ? C.laranja : C.amarelo);
  if(agr) for(let i = 0; i < 5; i++){ const an = (i - 2) * 0.45; N([Math.sin(an) * 1.0, by + 0.75, bz - 0.7], [0.1, 0.38, 0.1], C.vinho, [-0.7, 0, 0]); }   // espinhos nas costas
  if(ex){ E([-0.8, topY + 1.0, 0.2], [0.17, 0.17, 0.17], C.amarelo); E([0, topY + 1.3, -0.1], [0.17, 0.17, 0.17], C.roxo); E([0.8, topY + 1.0, 0.2], [0.17, 0.17, 0.17], C.amarelo); }   // estrelas
  if(tel) for(let i = 0; i < 3; i++) Y([-0.4 + i * 0.4, topY + 1.2, 0.3], [0.07, 0.35, 0.07], C.vermelho);   // "!" de aviso
  if(atk) for(let i = 0; i < 4; i++) Y([0, by - 0.15 + (i - 1.5) * 0.3, -1.4 - i * 0.25], [0.04, 0.7, 0.04], C.branco, [Math.PI / 2, 0, 0]);   // rastros de velocidade
  return P;
}
//<<< FIM DO TRECHO ORIGINAL 14
//>>> TRECHO ORIGINAL 15
const HUB_GVENTOS_POSES = Object.freeze(['dormindo', 'normal', 'agressivo', 'telegrafando', 'atacando', 'exausto']);
const HUB_GVENTOS_CORES = Object.freeze({ corpo: 0x4aa3ff, corpo2: 0x2f6fd6, barriga: 0xdff4ff, pena: 0x9fd8ff, penaEscura: 0x1f4fb0, crista: 0xff6fa8, rocha: 0x8a909c, rocha2: 0x646b78, pata: 0xffb62e, garra: 0xf3e9d2, bico: 0xffc83d,
  dente: 0xfffcf0, boca: 0x7a1236, lingua: 0xff6b8b, branco: 0xffffff, preto: 0x1b1030, vermelho: 0xd01c3c, iris: 0xffd23d, nuvem: 0xeaf8ff, estrela: 0xffe14d });
function hubChefePecasGVentos(pose, opc){   // PURA → lista de peças | null (pose desconhecida). [v375.96] opc.asas === 'fechadas' dobra as asas (só a Arena usa). [v375.102 · ETAPA F2] REDESIGN aprovado no Three.js Viewer (25-10-26): ave rechonchuda, olhos ENORMES com brilhos, cachecol, óculos de aviador, espiral de vento, topete rosa
  if(HUB_GVENTOS_POSES.indexOf(pose) < 0) return null;
  const fech = !!(opc && opc.asas === 'fechadas'), C = HUB_GVENTOS_CORES, P = [], KE = 1.4, DY = -0.3, dorm = pose === 'dormindo', tel = pose === 'telegrafando', ex = pose === 'exausto', atk = pose === 'atacando', agr = pose === 'agressivo', mau = tel || atk || agr;
  const N2 = { crista2: 0xffb0cf, bochecha: 0xff8fb5, cachecol: 0xff5a4d, cachecol2: 0xffe14d, lente: 0x7fe0ff, aro: 0xffb62e, iris: 0xffa51f, nuvem: C.nuvem };
  const A = function(t, p, s, cor, rot){ const o = { t: t, p: [p[0] * KE, p[1] * KE + DY, p[2] * KE], s: [s[0] * KE, s[1] * KE, s[2] * KE], cor: cor }; if(rot) o.rot = rot; P.push(o); return o; };
  const E = function(p, s, cor, rot){ return A('e', p, s, cor, rot); };
  const Y = function(p, s, cor, rot){ return A('y', p, [s[0], s[1], s[0]], cor, rot); };
  const N = function(p, s, cor, rot){ return A('k', p, s, cor, rot); };
  const B = function(p, s, cor, rot){ return A('c', p, s, cor, rot); };
  const by = ex ? -0.2 : dorm ? -0.35 : tel ? 0.3 : atk ? -0.05 : agr ? 0.1 : 0, dz = atk ? 0.4 : 0, inc = atk ? 0.3 : 0;
  // corpo rechonchudo + barriga + espiral de vento (emblema) + 3 gominhos de pena no peito
  E([0, by + 0.2, dz], [1.45 * (ex ? 1.06 : 1), 1.4 * (ex ? 0.9 : 1), 1.3], C.corpo, inc ? [inc, 0, 0] : undefined);
  E([0, by - 0.05, 0.75 + dz], [0.95, 0.95 * (ex ? 0.9 : 1), 0.7], C.barriga);
  for(let i = 0; i < 6; i++){ const a = i * 0.9, r = 0.08 + i * 0.07; B([Math.cos(a) * r, by - 0.05 + Math.sin(a) * r, 1.43 + dz], [0.15, 0.09, 0.06], C.corpo, [0, 0, a + Math.PI / 2]); }
  for(let i = -1; i <= 1; i++) N([i * 0.4, by + 0.55, 1.0 + dz], [0.17, 0.5, 0.1], C.pena, [Math.PI * 0.95, 0, 0]);
  // cauda em leque (5 penas)
  for(let i = -2; i <= 2; i++) N([i * 0.34, by + 0.35, -1.55], [0.24, 1.5 - Math.abs(i) * 0.1, 0.15], i % 2 ? C.corpo2 : C.penaEscura, [-1.15, i * 0.28, 0]);
  // pernas curtas e pés grandes (chão em y = -2,4)
  [-1, 1].forEach(function(s){
    Y([s * 0.6, -1.05, 0.1 + dz * 0.5], [0.22, 0.5], C.pata);
    E([s * 0.6, -1.32, 0.5 + dz * 0.5], [0.55, 0.17, 0.68], C.pata);
    for(let i = -1; i <= 1; i++) N([s * 0.6 + i * 0.3, -1.3, 1.1 + dz * 0.5], [0.11, 0.38, 0.11], C.garra, [Math.PI / 2, 0, -i * 0.25]);
  });
  // asas: leque de 5 penas por lado (aberta / dobrada / levantada / caída)
  const modo = fech || dorm ? 'fechada' : ex ? 'caida' : tel ? 'susto' : 'aberta', Lm = atk ? 1.35 : tel ? 1.4 : agr ? 1.1 : 1;
  [-1, 1].forEach(function(s){
    const bx = s * 1.6, byy = by + 0.15, bz = -0.1;
    E([bx + s * 0.25, byy, bz], [0.55, 0.5, 0.6], C.corpo2);
    for(let i = 0; i < 5; i++){
      let ang, len = (2.3 - Math.abs(i - 2) * 0.15) * Lm;
      if(modo === 'fechada'){ ang = -1.25 - i * 0.04; len = dorm ? 1.6 : 1.9; }
      else if(modo === 'caida'){ ang = -0.5 - i * 0.22; len = 2.0; }
      else if(modo === 'susto') ang = 0.95 + i * 0.25;
      else ang = (atk ? 0.15 : 0.3) + i * 0.3;
      const dx = s * Math.cos(ang), dy = Math.sin(ang);
      if(dy < -0.05 && byy + dy * len < -1.46) len = (-1.46 - byy) / dy;   // asas penduradas não furam o chão
      N([bx + s * 0.3 + dx * len / 2, byy + dy * len / 2, bz - 0.15 - i * 0.08], [0.36, len, 0.2], i % 2 ? C.pena : C.penaEscura, [0, 0, Math.atan2(-dx, dy)]);
    }
  });
  // cabeça grande e redonda
  const hy = by + (dorm ? 1.35 : ex ? 1.6 : 1.85), ey = hy + 0.12, hz = dz;
  E([0, hy, 0.25 + hz], [1.6, 1.45, 1.35], C.corpo);
  E([0, hy - 0.5, 0.9 + hz], [1.0, 0.6, 0.6], C.barriga);
  // cachecol vermelho/amarelo: anel de 8 blocos no pescoço + ponta que voa para trás
  for(let k = 0; k < 8; k++){ const a = k / 8 * Math.PI * 2; B([Math.cos(a) * 1.05, hy - 1.2, 0.3 + hz + Math.sin(a) * 1.05], [0.62, 0.5, 0.5], k % 2 ? N2.cachecol2 : N2.cachecol, [0, -a, 0]); }
  for(let i = 0; i < 4; i++) B([1.0, hy - 1.2 + Math.sin(i * 0.9) * 0.25 + (ex ? -0.2 : 0), -0.5 - i * 0.42 + hz], [0.4 - i * 0.04, 0.3, 0.45], i % 2 ? N2.cachecol2 : N2.cachecol);
  // óculos de aviador na testa (anéis de 6 blocos + lente + tira)
  const th = -0.5, ct = Math.cos(th), st = Math.sin(th), gy = hy + 0.95, gz = 0.95 + hz;
  const OG = function(x, y, z){ return [x, gy + y * ct - z * st, gz + y * st + z * ct]; };
  [-1, 1].forEach(function(s){
    for(let k = 0; k < 6; k++){ const a = k / 6 * Math.PI * 2; B(OG(s * 0.5 + Math.cos(a) * 0.32, Math.sin(a) * 0.32, 0), [0.2, 0.2, 0.14], N2.aro, [th, 0, 0]); }
    B(OG(s * 0.5, 0, 0.02), [0.5, 0.5, 0.06], N2.lente, [th, 0, 0]);
  });
  B(OG(0, 0, 0), [0.3, 0.12, 0.12], N2.aro, [th, 0, 0]);
  B(OG(0, 0, -0.9), [2.3, 0.1, 0.1], C.preto, [th, 0, 0]);
  // topete rebelde: 3 plumas rosa
  const arr = (atk || agr || tel) ? 0.55 : ex ? -0.7 : 0;
  [-1, 0, 1].forEach(function(i){ N([i * 0.3, hy + 1.35, 0.0 + hz], [0.2, 1.1 + (i === 0 ? 0.5 : 0), 0.15], C.crista, [-0.35, 0, -i * 0.3 + arr * i * 0.5]); });
  [-1, 1].forEach(function(s){ E([s * 1.1, hy - 0.55, 1.0 + hz], [0.3, 0.2, 0.12], N2.bochecha); });
  // OLHOS ENORMES (esclera + íris + pupila + 2 brilhos) e sobrancelhas
  [-1, 1].forEach(function(s){
    const x = s * 0.68, z0 = 1.0 + hz;
    if(dorm){ B([x, ey - 0.1, z0 + 0.5], [0.7, 0.08, 0.1], C.preto); B([x + s * 0.3, ey - 0.02, z0 + 0.5], [0.2, 0.08, 0.1], C.preto, [0, 0, s * 0.5]); return; }
    E([x, ey, z0 + 0.15], [0.7, 0.8, 0.42], C.branco);
    if(ex){ [0.7, -0.7].forEach(function(a){ Y([x, ey, z0 + 0.6], [0.07, 1.0], C.preto, [0, 0, a]); }); Y([x, ey + 0.95, z0 + 0.15], [0.06, 0.7], C.preto, [0, 0, Math.PI / 2 - s * 0.3]); return; }
    E([x, ey - 0.03, z0 + 0.5], [0.5, 0.56, 0.1], mau ? C.vermelho : N2.iris);
    E([x, ey - 0.03, z0 + 0.6], [mau ? 0.3 : 0.3, 0.34, 0.08], C.preto);
    B([x - s * 0.17, ey + 0.2, z0 + 0.72], [0.2, 0.2, 0.05], C.branco); B([x + s * 0.14, ey - 0.17, z0 + 0.72], [0.1, 0.1, 0.05], C.branco);
    if(mau){ E([x - s * 0.18, ey + 0.62, z0 + 0.52], [0.85, 0.38, 0.2], C.corpo, [0, 0, s * 0.5]); Y([x, ey + 0.95, z0 + 0.25], [0.11, 0.95], C.preto, [0, 0, Math.PI / 2 + s * 0.62]); }
    else { E([x, ey - 0.72, z0 + 0.5], [0.7, 0.22, 0.2], C.corpo); Y([x, ey + 1.0, z0 + 0.15], [0.08, 0.75], C.preto, [0, 0, Math.PI / 2 + s * 0.2]); }
  });
  // bico e boca
  if(mau){   // bravo: bico aberto, interior vinho e 2 presinhas (atacando abre mais)
    const ab = atk ? 0.75 : 0.45;
    E([0, hy - 0.55, 1.4 + hz], [0.45, 0.14, 0.45], C.bico); E([0, hy - 0.55 - ab - 0.0, 1.3 + hz], [0.42, 0.14, 0.42], C.bico); E([0, hy - 0.55 - ab / 2, 1.22 + hz], [0.3, 0.12 + ab / 2, 0.22], C.boca);
    [-0.2, 0.2].forEach(function(x){ N([x, hy - 0.68, 1.55 + hz], [0.07, 0.22, 0.07], C.dente, [Math.PI, 0, 0]); });
  } else if(pose === 'normal'){   // alegre: sorrisão com língua
    N([0, hy - 0.5, 1.6 + hz], [0.24, 0.5, 0.24], C.bico, [Math.PI / 2, 0, 0]);
    E([0, hy - 0.92, 1.28 + hz], [0.6, 0.28, 0.3], C.boca); E([0, hy - 1.02, 1.42 + hz], [0.32, 0.13, 0.14], C.lingua);
  } else {   // dormindo / exausto: bico pequeno + boquinha mole
    E([0, hy - 0.6, 1.35 + hz], [0.36, 0.1, 0.22], C.preto); E([0.05, hy - 0.78, 1.35 + hz], [0.14, 0.1, 0.1], C.lingua); N([0, hy - 0.35, 1.6 + hz], [0.22, 0.45, 0.22], C.bico, [Math.PI / 2, 0, 0]);
  }
  // extras por pose
  if(tel){ for(let k = 0; k < 2; k++) for(let i = 0; i < 8; i++){ const a = i / 8 * Math.PI * 2 + k * 0.4, r = 3.0 + k * 0.6; B([Math.cos(a) * r, -0.2 + k * 1.0, Math.sin(a) * r], [1.1, 0.12, 0.35], N2.nuvem, [0, -a - Math.PI / 2, 0]); } }   // 16 anéis de vento
  if(atk) for(let i = 0; i < 3; i++) B([(i - 1) * 0.8, by + 0.4, -2.9 - i * 0.2], [0.12, 0.12, 1.0], N2.nuvem);   // rastros de velocidade
  if(ex) [[-0.8, hy + 2.1, 0.3], [0.2, hy + 2.5, 0], [0.9, hy + 2.05, 0.4]].forEach(function(p, i){ B(p, [0.3, 0.3, 0.3], C.estrela, [0.4 + i, 0.6, 0.3]); });   // 3 estrelas
  return P;
}
//<<< FIM DO TRECHO ORIGINAL 15
//>>> TRECHO ORIGINAL 16
const HUB_GRAIZES_POSES = Object.freeze(['dormindo', 'normal', 'agressivo', 'telegrafando', 'atacando', 'exausto']);
const HUB_GRAIZES_CORES = Object.freeze({ casca: 0x8a5a2b, casca2: 0x5e3a1c, miolo: 0xd9a066, folha: 0x3fbf4a, folha2: 0x1f7a30, folhaSeca: 0xb7a02e, musgo: 0x7fd35a, raiz: 0x6b4423, raizPonta: 0xc98a4b,
  dente: 0xfffcf0, boca: 0x6a1030, lingua: 0xff6b8b, branco: 0xffffff, preto: 0x1b1030, vermelho: 0xd01c3c, iris: 0x7be04a, cogu: 0xff5a5a, estrela: 0xffe14d });
function hubGRaizesMatEuler(r){   // Euler XYZ (convenção do Three: R = Rx·Ry·Rz) → matriz 3x3 [linha][coluna]
  const a = r[0] || 0, b = r[1] || 0, c = r[2] || 0, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c);
  return [[cb * cc, -cb * sc, sb], [ca * sc + sa * sb * cc, ca * cc - sa * sb * sc, -sa * cb], [sa * sc - ca * sb * cc, sa * cc + ca * sb * sc, ca * cb]];
}
function hubGRaizesMatMul(A, B){ const R = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; for(let i = 0; i < 3; i++) for(let j = 0; j < 3; j++) R[i][j] = A[i][0] * B[0][j] + A[i][1] * B[1][j] + A[i][2] * B[2][j]; return R; }
function hubGRaizesEulerDeMat(m){   // matriz → Euler XYZ (mesmo algoritmo do Three)
  const y = Math.asin(Math.max(-1, Math.min(1, m[0][2])));
  if(Math.abs(m[0][2]) < 0.9999999) return [Math.atan2(-m[1][2], m[2][2]), y, Math.atan2(-m[0][1], m[0][0])];
  return [Math.atan2(m[2][1], m[1][1]), y, 0];
}
function hubChefePecasGRaizes(pose){   // PURA → lista de peças | null (pose desconhecida). [v375.103 · ETAPA F3] REDESIGN aprovado no Three.js Viewer (25-10-26): toquinho rechonchudo, olhos ENORMES com brilhos, brotinho, cogumelo, anéis de tronco na barriga
  if(HUB_GRAIZES_POSES.indexOf(pose) < 0) return null;
  const C = HUB_GRAIZES_CORES, P = [], DY = -0.77, dorm = pose === 'dormindo', tel = pose === 'telegrafando', ex = pose === 'exausto', atk = pose === 'atacando', agr = pose === 'agressivo', mau = tel || atk || agr;
  const N2 = { casca: 0x9a6431, miolo: 0xe3b073, bochecha: 0xff9a8a, broto: 0x9be564, flor: 0xffd1e6, iris: 0x4cc24c, cogu: 0xe0453a, seca: 0xb7a02e };
  const by = dorm ? -0.5 : tel ? 0.2 : ex ? -0.25 : 0;
  const corpoT = { p: [0, 0, 0], r: [atk ? 0.3 : 0, 0, ex ? 0.15 : 0] };   // grupo do corpo (rotação sobre a origem)
  const mk = function(tipo, grupos){   // construtor de peça com a pilha de grupos (do mais interno para o mais externo) assada na peça
    return function(p, s, cor, rot){
      let v = [p[0], p[1], p[2]], M = hubGRaizesMatEuler(rot || [0, 0, 0]);
      for(let g = 0; g < grupos.length; g++){ const T = grupos[g], R = hubGRaizesMatEuler(T.r); v = [R[0][0] * v[0] + R[0][1] * v[1] + R[0][2] * v[2] + T.p[0], R[1][0] * v[0] + R[1][1] * v[1] + R[1][2] * v[2] + T.p[1], R[2][0] * v[0] + R[2][1] * v[1] + R[2][2] * v[2] + T.p[2]]; M = hubGRaizesMatMul(R, M); }
      const o = { t: tipo, p: [v[0], v[1] + DY, v[2]], s: s, cor: cor }, e = hubGRaizesEulerDeMat(M); if(Math.abs(e[0]) + Math.abs(e[1]) + Math.abs(e[2]) > 1e-6) o.rot = e;
      P.push(o); return o;
    };
  };
  const bg = [corpoT], E = mk('e', bg), Y = mk('y', bg), N = mk('k', bg), B = mk('c', bg);                 // peças do corpo (grupo do corpo)
  const E0 = mk('e', []), N0 = mk('k', []), B0 = mk('c', []);                                              // peças soltas (pés, raízes do chão, estrelas)
  const YR = function(p, r, h, cor, rot){ return Y(p, [r, h, r], cor, rot); };
  // tronco rechonchudo + barriga clara com anéis de árvore (emblema: 4 discos concentrados)
  E([0, by + 0.2, 0], [1.8, 1.5, 1.6], C.casca);
  E([0, by - 0.05, 0.85], [1.1, 1.0, 0.7], N2.miolo);
  [[0.62, C.casca2], [0.5, N2.miolo], [0.34, C.casca2], [0.2, N2.miolo]].forEach(function(q, i){ YR([0, by - 0.05, 1.5 + i * 0.02], q[0], 0.06, q[1], [Math.PI / 2, 0, 0]); });
  // musgo nos ombros + cogumelinho
  E([-1.15, by + 1.25, 0.2], [0.7, 0.32, 0.7], C.musgo); E([1.2, by + 1.1, -0.3], [0.55, 0.28, 0.55], C.musgo);
  YR([-1.15, by + 1.6, 0.2], 0.1, 0.5, C.branco); E([-1.15, by + 1.9, 0.2], [0.4, 0.25, 0.4], N2.cogu); [[-1.3, 2.05, 0.3], [-1.0, 2.0, 0.1]].forEach(function(q){ B([q[0], by + q[1], q[2]], [0.16, 0.1, 0.16], C.branco); });
  // pés de raiz (2 patas grandes com 3 dedos) + 3 raízes no chão
  [-1, 1].forEach(function(s){ E0([s * 0.85, -1.15, 0.3], [0.65, 0.4, 0.85], C.raiz); for(let i = -1; i <= 1; i++) N0([s * 0.85 + i * 0.32, -1.2, 1.05], [0.15, 0.55, 0.15], C.raizPonta, [Math.PI / 2, 0, -i * 0.25]); });
  [[-1.5, -0.9], [1.5, -0.9], [0, -1.7]].forEach(function(q){ N0([q[0], -1.35, q[1]], [0.3, 1.3, 0.3], C.raiz, [(q[1] < 0 ? -1.2 : 0), q[0] * 0.3, q[0] * 0.4]); });
  // braços de raiz com mãozinha de folha (grupo do braço dentro do grupo do corpo)
  [-1, 1].forEach(function(s){
    const rx = tel ? 0.2 : atk ? -1.4 : dorm ? -0.2 : agr ? -0.5 : 0, rz = s * (tel ? 2.7 : atk ? 0.35 : dorm ? 0.5 : ex ? 0.5 : agr ? 2.0 : 2.3), La = (dorm || ex) ? 0.6 : 1;   // braços pendurados ficam mais curtos (não furam o chão)
    const g = [{ p: [s * 1.85, by + 0.4, 0.2], r: [rx, 0, rz] }, corpoT], Ya = mk('y', g), Ea = mk('e', g), Na = mk('k', g);
    Ya([0, -0.9 * La, 0], [0.33, 1.8 * La, 0.33], C.raiz); Ea([0, -1.85 * La, 0], [0.46, 0.42, 0.46], C.casca2);
    for(let i = -1; i <= 1; i++){ Na([i * 0.3, -2.3 * La, 0], [0.14, 0.7, 0.14], C.raizPonta, [0, 0, Math.PI + i * 0.3]); if(atk || agr) Na([i * 0.3, -2.75 * La, 0], [0.07, 0.3, 0.07], C.dente, [0, 0, Math.PI + i * 0.3]); }
    Ea([0, -2.55 * La, 0], [0.28, 0.55, 0.12], ex ? N2.seca : C.folha);
  });
  // cabeça grande + queixo claro
  const hy = by + (dorm ? 1.7 : 1.9), ey = hy + 0.18;
  E([0, hy, 0.2], [1.95, 1.6, 1.45], C.casca);
  E([0, hy - 0.65, 0.95], [1.15, 0.55, 0.55], N2.miolo);
  // coroa de folhas fofas + brotinho (flor quando alegre; secos quando exausto)
  const cf = ex ? N2.seca : C.folha, cf2 = ex ? N2.seca : C.musgo, cd = ex ? -0.3 : 0;
  [[0, 1.45, 0, 1.05], [-1.1, 1.25, 0.1, 0.8], [1.1, 1.25, 0.1, 0.8], [-0.55, 1.6, -0.5, 0.7], [0.6, 1.6, -0.5, 0.7]].forEach(function(q, i){ E([q[0], hy + q[1] + (Math.abs(q[0]) > 0.9 ? cd : 0), q[2]], [q[3], q[3] * 0.62, q[3]], i % 2 ? cf : cf2); });
  const sy = hy + 2.2, sc0 = ex ? N2.seca : N2.broto;
  YR([0.15, sy + 0.35, 0.3], 0.09, 0.9, sc0);
  E([-0.23, sy + 0.85, 0.3], [0.42, 0.14, 0.2], ex ? N2.seca : C.folha, [0, 0, 0.5 + (ex ? -0.9 : 0)]); E([0.53, sy + 0.85, 0.3], [0.42, 0.14, 0.2], ex ? N2.seca : C.folha, [0, 0, -0.5 - (ex ? -0.9 : 0)]);
  if(pose === 'normal') E([0.15, sy + 1.05, 0.3], [0.22, 0.22, 0.22], N2.flor);
  [-1, 1].forEach(function(s){ E([s * 1.4, hy - 0.6, 0.95], [0.3, 0.2, 0.12], N2.bochecha); });
  // OLHOS ENORMES (esclera + íris + pupila + 2 brilhos) e sobrancelhas de galho
  const KO = 1.25;
  [-1, 1].forEach(function(s){
    const x = s * 0.82;
    if(dorm){ B([x, ey - 0.1, 1.55], [0.9, 0.09, 0.12], C.preto); B([x + s * 0.4, ey - 0.02, 1.55], [0.25, 0.09, 0.12], C.preto, [0, 0, s * 0.5]); return; }
    E([x, ey, 1.15], [0.7 * KO, 0.8 * KO, 0.42], C.branco);
    if(ex){ [0.7, -0.7].forEach(function(a){ YR([x, ey, 1.62], 0.08, 1.25, C.preto, [0, 0, a]); }); }
    else {
      E([x, ey - 0.04, 1.5], [0.5 * KO, 0.56 * KO, 0.1], mau ? C.vermelho : N2.iris);
      E([x, ey - 0.04, 1.62], [0.3 * KO, 0.345 * KO, 0.08], C.preto);
      B([x - s * 0.17 * KO, ey + 0.25, 1.75], [0.24, 0.24, 0.05], C.branco); B([x + s * 0.14 * KO, ey - 0.21, 1.75], [0.12, 0.12, 0.05], C.branco);
      if(mau) E([x - s * 0.18 * KO, ey + 0.62 * KO, 1.52], [0.85 * KO, 0.38 * KO, 0.2], C.casca, [0, 0, s * 0.5]);
      else E([x, ey - 0.72 * KO, 1.5], [0.7 * KO, 0.22 * KO, 0.2], C.casca);
    }
    const yb = ey + (mau ? 1.2 : ex ? 1.3 : 1.25), rot = mau ? Math.PI / 2 + s * 0.6 : ex ? Math.PI / 2 - s * 0.3 : Math.PI / 2 + s * 0.15;
    YR([x, yb, 1.25], 0.11, 1.05, C.casca2, [0, 0, rot]);
    if(!ex) N([x, yb + 0.2, 1.3], [0.07, 0.3, 0.07], C.folha2);
  });
  // nariz de nó + boca
  E([0, hy - 0.38, 1.5], [0.24, 0.2, 0.24], C.casca2);
  const my = hy - 1.0;
  if(mau){ E([0, my, 1.15], [0.7, 0.35, 0.3], C.boca); [-0.4, -0.13, 0.13, 0.4].forEach(function(x){ N([x, my + 0.23, 1.35], [0.1, 0.3, 0.1], C.dente, [Math.PI, 0, 0]); }); }
  else if(pose === 'normal'){ E([0, my, 1.2], [0.62, 0.3, 0.3], C.boca); E([0, my - 0.1, 1.34], [0.34, 0.13, 0.14], C.lingua); }
  else { E([0, my, 1.2], [0.4, 0.1, 0.22], C.preto); E([0.05, my - 0.15, 1.25], [0.14, 0.1, 0.1], C.lingua); }
  // extras por pose
  if(tel){ for(let i = 0; i < 8; i++){ const a = i / 8 * Math.PI * 2, r = 3.8 + (i % 2) * 0.6; N0([Math.cos(a) * r, -0.43, Math.sin(a) * r], [0.35, 2.4 + (i % 3) * 0.5, 0.35], C.raiz, [Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35]); } }   // 8 raízes brotando
  if(atk){ for(let i = 0; i < 5; i++) N0([(i - 2) * 1.1, -0.83, 3.8 + Math.abs(i - 2) * 0.3], [0.3, 1.8, 0.3], C.raiz, [-0.3, 0, 0]); }   // 5 raízes à frente
  if(ex){ [[-0.8, 2.3], [0.2, 2.7], [0.9, 2.25]].forEach(function(q, i){ B0([q[0], hy + q[1], 0.3 + i * 0.1], [0.34, 0.34, 0.12], C.estrela, [0, 0, 0.4 + i]); }); }   // 3 estrelas
  return P;
}
//<<< FIM DO TRECHO ORIGINAL 16
//>>> TRECHO ORIGINAL 17
const HUB_CASA_COG_CFG = Object.freeze({
  seed: 7311, anelCasa: 6.2, angulosCasa: Object.freeze([20, 110, 200, 290]), livreCasa: 2.2, raioCasa: 3.3, livreHabitante: 0.9, livreJardim: 0.5, habitantesMin: 3,
  habitantes: Object.freeze([
    Object.freeze({ id: 'anciao', nome: 'Musguito', cores: Object.freeze([0xE8B84B, 0xC08F2A]), ang: 270, anel: 3.0 }),
    Object.freeze({ id: 'curandeira', nome: 'Azulzinha', cores: Object.freeze([0x7FB2E8, 0x3A6BC5]), ang: 330, anel: 3.4 }),
    Object.freeze({ id: 'cozinheiro', nome: 'Cogumelito', cores: Object.freeze([0xE0574F, 0xB03A34]), ang: 150, anel: 3.2 }),
    Object.freeze({ id: 'crianca-1', nome: 'Pintadinha', cores: Object.freeze([0xA678E0, 0x6F4BB3]), ang: 205, anel: 3.4 })
  ]),
  cogumelosAltos: Object.freeze([[4.1, 1.4, 1.15, 1.3, 0.08], [-3.9, 2.2, 0.95, 1.05, -0.06], [-3.1, -2.9, 0.8, 0.9, 0.1]]),
  flores: Object.freeze([[2.6, 3.4, 1.5, 0x7AB8E8], [-2.4, 3.8, 1.2, 0x8FC8F0], [3.3, -1.2, 1.7, 0x7AB8E8], [-4.2, 0.6, 1.4, 0x6FA8D8], [1.8, -3.6, 1.3, 0x8FC8F0]]),
  arbustos: Object.freeze([[2.2, 2.2, 0.8], [-2.5, 1.5, 1.0], [0.5, -3.4, 0.9], [-1.8, -2.6, 0.7], [5.3, 0.1, 0.85], [-5.4, -0.9, 1.0]]),
  pedras: Object.freeze([[1.2, 4.6, 0.35], [-3.3, 3.4, 0.28], [5.0, 2.6, 0.42], [-5.2, -1.8, 0.5], [2.9, -3.9, 0.3], [-1.0, 5.4, 0.24]]),
  cores: Object.freeze({ pedra: 0x6f6f78, chama: 0xffa23a })
});
const HUB_CASA_COG_EST = { ligado: true, construidas: 0, falhas: 0, motivo: null, tris: 0, anima: [], habitantes: [], janela: null, porta: null, t: 0, ativo: false, quadros: 0, passeio: true, casaPos: null, obstaculos: [], clareira: null, passos: 0, chegadas: 0 };
function hubCcRng(seed){ let s = (seed >>> 0) || 1; return function(){ s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function hubCcTextura(tam, desenhar, repX, repY){   // textura de canvas 2D pequena (cache não é preciso: 2 por Tribo)
  const c = document.createElement('canvas'); c.width = c.height = tam; const g = c.getContext('2d'); desenhar(g, tam);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repX || 1, repY || 1); return t;
}
function hubCcArco(largura, altura){ const h = largura / 2, s = new THREE.Shape(); s.moveTo(-h, 0); s.lineTo(-h, altura); s.absarc(0, altura, h, Math.PI, 0, true); s.lineTo(h, 0); s.closePath(); return s; }   // PURA: contorno em arco (porta/janela)
function hubCcMat(cor, extra){ return new THREE.MeshLambertMaterial(Object.assign({ color: cor }, extra || {})); }
function hubCcChapeu(raio, achatamento, nManchas, corTopo, corBase, rng, seg){   // chapéu de cogumelo: calota com cor em degradê (vertex color) + manchas — porta do GK do arquivo
  seg = seg || { w: 32, h: 16, m: 10, mh: 6 };
  const g = new THREE.Group(), geo = new THREE.SphereGeometry(raio, seg.w, seg.h, 0, Math.PI * 2, 0, Math.PI * 0.54); geo.scale(1, achatamento, 1);
  const pos = geo.attributes.position, cores = new Float32Array(pos.count * 3), cT = new THREE.Color(corTopo), cB = new THREE.Color(corBase), tmp = new THREE.Color();
  geo.computeBoundingBox(); const bb = geo.boundingBox;
  for(let i = 0; i < pos.count; i++){ const k = (pos.getY(i) - bb.min.y) / ((bb.max.y - bb.min.y) || 1); tmp.lerpColors(cB, cT, Math.min(1, Math.max(0, k))); cores[i * 3] = tmp.r; cores[i * 3 + 1] = tmp.g; cores[i * 3 + 2] = tmp.b; }
  geo.setAttribute('color', new THREE.BufferAttribute(cores, 3));
  g.add(new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true })));
  const cor2 = [0xF7F0E4, 0xF3E8C0], mMancha = [hubCcMat(cor2[0]), hubCcMat(cor2[1])], geoMancha = new THREE.SphereGeometry(1, seg.m, seg.mh), cima = new THREE.Vector3(0, 1, 0);
  for(let i = 0; i < nManchas; i++){
    const a = 0.22 + rng() * 0.95, b = rng() * Math.PI * 2, r = raio * (0.96 + rng() * 0.08);
    const p = new THREE.Vector3(r * Math.sin(a) * Math.cos(b), r * Math.cos(a) * achatamento, r * Math.sin(a) * Math.sin(b));
    const n = new THREE.Vector3(Math.sin(a) * Math.cos(b), Math.cos(a) / achatamento, Math.sin(a) * Math.sin(b)).normalize(), f = 0.16 + rng() * 0.17;
    const m = new THREE.Mesh(geoMancha, mMancha[i % 2]); m.scale.set(f, f * 0.38, f); m.position.copy(p).addScaledVector(n, 0.015); m.quaternion.setFromUnitVectors(cima, n); g.add(m);
  }
  return g;
}
function hubCcCogumeloAlto(raio, altura, rng){   // cogumelo alto de jardim (pé + colar + chapéu) — porta do Vf
  const g = new THREE.Group(), pe = new THREE.Mesh(new THREE.CylinderGeometry(raio * 0.3, raio * 0.46, altura, 14), hubCcMat(0xE6D3C6)); pe.position.y = altura / 2; g.add(pe);
  const colar = new THREE.Mesh(new THREE.CylinderGeometry(raio * 0.95, raio * 0.34, raio * 0.34, 16), hubCcMat(0xD9C7B8)); colar.position.y = altura - raio * 0.12; g.add(colar);
  const ch = hubCcChapeu(raio, 0.62, Math.max(3, Math.round(raio * 4)), 0x7FA8E8, 0x3A5CC5, rng, { w: 20, h: 10, m: 6, mh: 4 }); ch.position.y = altura - 0.04; g.add(ch); return g;
}
function hubCcFlor(cor, altura, rng, anima){   // flor azul de jardim — porta do x$
  const g = new THREE.Group(), mv = hubCcMat(0x5F9E52), caule = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, altura, 6), mv); caule.position.y = altura / 2; g.add(caule);
  const folha = new THREE.Mesh(new THREE.SphereGeometry(0.22, 6, 4), mv); folha.scale.set(1, 0.35, 0.55); folha.position.set(0.2, altura * 0.45, 0); folha.rotation.z = -0.5; g.add(folha);
  const cab = new THREE.Group(); cab.position.y = altura; const geoP = new THREE.SphereGeometry(0.32, 7, 4); geoP.scale(1, 0.32, 1.6); const mP = hubCcMat(cor);
  for(let i = 0; i < 6; i++){ const a = i / 6 * Math.PI * 2, p = new THREE.Mesh(geoP, mP); p.position.set(Math.cos(a) * 0.45, 0.06, Math.sin(a) * 0.45); p.rotation.order = 'YXZ'; p.rotation.y = Math.PI / 2 - a; p.rotation.x = -0.38; cab.add(p); }
  const centro = new THREE.Mesh(new THREE.SphereGeometry(0.2, 7, 5), hubCcMat(0xFFD76A)); centro.position.y = 0.12; cab.add(centro); g.add(cab);
  g.rotation.y = rng() * Math.PI * 2; anima.push({ obj: g, phase: rng() * Math.PI * 2, amp: 0.055, speed: 1.15 }); return g;
}
function hubCcArbusto(escala, rng, anima){   // arbusto de bolinhas — porta do xE
  const g = new THREE.Group(), cores = [0x7BA6E1, 0x8FB9F8, 0x5DA84F, 0x9AB284];
  for(let i = 0; i < 6; i++){ const r = (0.34 + rng() * 0.3) * escala, b = new THREE.Mesh(new THREE.SphereGeometry(r, 7, 5), hubCcMat(cores[i % cores.length])); b.position.set((rng() - 0.5) * 1.25 * escala, r * 0.55, (rng() - 0.5) * 1.25 * escala); b.scale.y = 0.72; g.add(b); }
  anima.push({ obj: g, phase: rng() * Math.PI * 2, amp: 0.014, speed: 0.9 }); return g;
}
//<<< FIM DO TRECHO ORIGINAL 17
//>>> TRECHO ORIGINAL 18
const HUB_TRIBO_CONF_CFG = Object.freeze({
  raioFalar: 3.4, raioPerto: 9, passivoGanho: 0.5, passivoTeto: 30, armaPerda: 1.0, falarGanho: 4, falarTeto: 45, falarCooldownMs: 45000, limiares: Object.freeze([0, 25, 50, 80]), nomes: Object.freeze(['desconfiada', 'curiosa', 'amiga', 'família']),
  avisoArmaMs: 9000, salvarMs: 15000, alturaFala: 2.7, alturaCoracao: 3.5, distCoracao: 30
});
const HUB_TRIBO_FALAS = Object.freeze({
  anciao: Object.freeze(['Fique aí, forasteiro. Os cogumelos nos observam.', 'Você não nos feriu... talvez seja diferente.', 'Os cogumelos azuis gostam de você, amigo.', 'Você é família agora. Nossa fogueira é sua.']),
  curandeira: Object.freeze(['Não chegue perto. Eu cuido de quem é nosso.', 'Você parece bem. Cogumelo azul cura, sabia?', 'Machucado? Deixe que eu cuido de você.', 'Família não carrega dor sozinha. Venha cá.']),
  cacador: Object.freeze(['Guarde a arma. Aqui não se caça visitante.', 'Sigo rastros desde criança. E você, o que busca?', 'Boa gente. Posso ensinar a ler as pegadas.', 'Irmão! Com você, nenhuma trilha é perigosa.']),
  cozinheiro: Object.freeze(['Hum... não temos sopa para estranhos.', 'O segredo da sopa? Cogumelo azul e paciência.', 'Sente aí! A sopa está quase pronta.', 'Para a família, a maior tigela! 🍲']),
  'crianca-1': Object.freeze(['(se esconde atrás do chapéu)', 'Você é grandão! Tem cogumelo aí?', 'Quer ver o meu cogumelo favorito?', 'Brinca comigo? Você é meu amigo!']),
  'crianca-2': Object.freeze(['...', 'Meu chapéu é azul. Você não tem chapéu?', 'Eu sabia que você era legal!', 'Vem, vem! Vou te mostrar um segredo!'])
});
const HUB_TRIBO_FALA_ARMADO = 'Guarde a arma primeiro, forasteiro.';
const HUB_TRIBO_CONF_EST = { ativo: false, ligado: true, interacao: true, nivelAnterior: 0, ultimoSalvo: 0, ultimoAvisoArma: -1e9, conversas: {}, sujo: false, coracao: null, coracaoNivel: 0, coracaoFalhou: false, falas: 0, ganhos: { passivo: 0, conversa: 0 }, perdas: 0, avisosArma: 0, subidas: 0 };
function hubTriboNivel(c, C){   // PURA → 1..4 (desconfiada, curiosa, amiga, família)
  C = C || HUB_TRIBO_CONF_CFG; c = Math.max(0, Math.min(100, +c || 0)); let n = 1; for(let i = 1; i < C.limiares.length; i++){ if(c >= C.limiares[i]) n = i + 1; } return n;
}
function hubTriboConfPasso(c, dt, perto, armado, C){   // PURA → { c, ev: 'arma' | null, delta }
  C = C || HUB_TRIBO_CONF_CFG; c = Math.max(0, Math.min(100, +c || 0)); dt = Math.max(0, Math.min(0.25, +dt || 0)); if(!perto || !(dt > 0)) return { c: c, ev: null, delta: 0 };
  if(armado){ const c2 = Math.max(0, c - C.armaPerda * dt); return { c: c2, ev: 'arma', delta: c2 - c }; }
  if(c >= C.passivoTeto) return { c: c, ev: null, delta: 0 };
  const c3 = Math.min(C.passivoTeto, c + C.passivoGanho * dt); return { c: c3, ev: null, delta: c3 - c };
}
function hubTriboConversaGanho(c, agora, ultimo, C){   // PURA → { c, ganhou } (cooldown por morador; teto de conversa)
  C = C || HUB_TRIBO_CONF_CFG; c = Math.max(0, Math.min(100, +c || 0)); if(agora - ultimo < C.falarCooldownMs || c >= C.falarTeto) return { c: c, ganhou: false };
  return { c: Math.min(C.falarTeto, c + C.falarGanho), ganhou: true };
}
function hubTriboFalaPara(id, nivel){ const L = HUB_TRIBO_FALAS[id]; if(!L) return null; return L[Math.max(1, Math.min(4, nivel | 0)) - 1]; }
//<<< FIM DO TRECHO ORIGINAL 18
//>>> TRECHO ORIGINAL 19
const HUB_TRIBO_REA_CFG = Object.freeze({ regiao: 'vale-dos-cogumelos-azuis', intervalo: 1, falaCooldownMs: 35000, raioFala: 7, raioFesta: 30, limiarNevoa: 0.5, alturaFala: 2.7, duracaoMs: 4200, duracaoFestaMs: 5200 });
const HUB_TRIBO_REA_FALAS = Object.freeze({
  anciao: Object.freeze({ nevoa: Object.freeze(['A névoa escura sufoca os cogumelos...', 'Algo sombrio respira sobre o Vale.']), alivio: Object.freeze(['O ar está limpo outra vez. Os cogumelos cantam.', 'Restou só um resquício de sombra. Você a afastou.']), festa: 'A névoa se foi! O Vale respira de novo!' }),
  curandeira: Object.freeze({ nevoa: Object.freeze(['Os azuis estão murchando com essa sombra.', 'Cuide-se, a névoa deixa tudo mais frio.']), alivio: Object.freeze(['Os cogumelos voltaram a brilhar!', 'Agora sim, dá para colher sem medo.']), festa: 'Os azuis voltaram a brilhar! Obrigada!' }),
  cacador: Object.freeze({ nevoa: Object.freeze(['Os rastros somem nessa névoa. Mau sinal.', 'Fique alerta, forasteiro.']), alivio: Object.freeze(['As trilhas estão claras de novo.', 'A floresta está tranquila. Boa caçada!']), festa: 'Trilhas livres! Hoje eu convido a caçada!' }),
  cozinheiro: Object.freeze({ nevoa: Object.freeze(['Até a sopa esfriou com essa sombra...', 'Sem cogumelo bom, sem sopa boa.']), alivio: Object.freeze(['A sopa voltou a ferver! 🍲', 'Cheiro de cogumelo fresco, que beleza!']), festa: 'Sopa para todo mundo! 🍲' }),
  'crianca-1': Object.freeze({ nevoa: Object.freeze(['Tô com medo da neblina...', 'Fica perto, tá?']), alivio: Object.freeze(['A neblina foi embora!', 'Dá pra brincar de novo!']), festa: 'Yaaay! Acabou a neblina!' }),
  'crianca-2': Object.freeze({ nevoa: Object.freeze(['...(segura o chapéu com força)', 'A sombra me dá arrepio.']), alivio: Object.freeze(['Meu chapéu azul voltou a brilhar.', 'Eu sabia que você ia conseguir!']), festa: 'Vem dançar com a gente!' })
});
const HUB_TRIBO_REA_EST = { ativo: false, ligado: true, acumulador: 0, ultimaFala: -1e9, rodizio: {}, estadoAnterior: null, falas: 0, festas: 0 };
function hubTriboReaEstado(presenca, dominada, C){   // PURA → 'nevoa' | 'alivio' | 'calma'
  C = C || HUB_TRIBO_REA_CFG; const p = Math.max(0, Math.min(1, +presenca || 0));
  if(p >= C.limiarNevoa && !dominada) return 'nevoa';
  return dominada === true ? 'alivio' : 'calma';
}
function hubTriboReaFalaPara(id, estado, n){   // PURA → fala em rodízio (n = contador do morador) | null
  const m = HUB_TRIBO_REA_FALAS[id]; if(!m) return null;
  if(estado === 'festa') return m.festa || null; const L = m[estado]; if(!L || !L.length) return null;
  return L[Math.max(0, Math.floor(+n || 0)) % L.length];
}
function hubTriboReaEscolher(est, estado, idPerto, agora, C){   // PURA (muta est) → { id, texto } | null
  C = C || HUB_TRIBO_REA_CFG; if(estado !== 'nevoa' && estado !== 'alivio') return null; if(!idPerto) return null;
  if(agora - est.ultimaFala < C.falaCooldownMs) return null;
  const n = est.rodizio[idPerto] || 0, texto = hubTriboReaFalaPara(idPerto, estado, n); if(!texto) return null;
  est.rodizio[idPerto] = n + 1; est.ultimaFala = agora; return { id: idPerto, texto: texto };
}
//<<< FIM DO TRECHO ORIGINAL 19

export { DURACAO_INVULNERAVEL_POS_DANO_INIMIGO_MS, aplicarDanoIaComSprite, CHANCE_NPC_TEM_FLOR_DEFESA, LIMIAR_HP_DEFESA_FLOR_NPC, DANO_FLOR_DEFESA_NPC, TEMPO_MEMORIA_AMEACA_LOBO_ALIADO, DISTANCIA_ABANDONO_DEFESA_LOBO_ALIADO, DANO_CONTRA_LOBO_ALIADO, NIVEL_MAX_ALIADO, XP_BASE_NIVEL_ALIADO, EXPOENTE_CURVA_NIVEL_ALIADO, BONUS_POR_NIVEL_ALIADO, XP_COMBATE_ALIADO_POR_TIPO, XP_CONVIVIO_ALIADO_POR_MINUTO, xpNecessariaProximoNivelAliado, multiplicadorNivelAliado, recalcularStatsCombateAliado, LIMIAR_AGRESSIVIDADE_MATILHA_PERIGOSA, FATOR_RAIO_ALERTA_MATILHA_INDIO, FATOR_RAIO_SAIDA_MATILHA_INDIO, RAIO_VINCULO_TRIBO_INDIO_CACADOR, TEMPO_LUTO_NASCIMENTO_TRIBO_MIN, TEMPO_LUTO_NASCIMENTO_TRIBO_MAX, RAIO_DETECCAO_FOGUEIRA_DANCA, RAIO_ORBITA_DANCA, VEL_ANGULAR_DANCA, MIN_INDIOS_PARA_CACAR_ELEFANTE, RAIO_DETECCAO_ELEFANTE_ALDEIA, LIMIAR_FOME_ALDEIA_CACA_ELEFANTE, GANHO_FOME_ALDEIA_POR_SEGUNDO, REDUCAO_FOME_ALDEIA_POR_CACA_ELEFANTE, TEMPO_COOLDOWN_CACA_ELEFANTE_ALDEIA, TEMPO_CERCO_ELEFANTE_INDIO_MIN, TEMPO_CERCO_ELEFANTE_INDIO_MAX, RAIO_CERCO_ELEFANTE_INDIO, VELOCIDADE_GIRO_CERCO_ELEFANTE_INDIO, VELOCIDADE_CERCO_ELEFANTE_INDIO, DANO_FLECHA_INDIO_ELEFANTE, INTERVALO_TIRO_CERCO_ELEFANTE_INDIO_MIN, INTERVALO_TIRO_CERCO_ELEFANTE_INDIO_MAX, HUB_SOM_LAB, SOM_LAB_MAX_VOZES, SOM_LAB_REPETICAO_MIN, SOM_LAB_DIST_MAX, somLabUltimo, somLabVozes, CHANCE_PIADA_LUMI, FRASE_AVISO_INDIO_LUMI, RAIO_AVISO_LOBO_LUMI, FRASE_AVISO_LOBO_LUMI, FRASE_AVISO_PORTAL_LUMI, FRASE_AVISO_AREIA_VERME_LUMI, FRASE_DICA_IMOBILIDADE_VERME_LUMI, FRASE_AVISO_ATAQUE_VERME_LUMI, LIMIAR_VIDA_BAIXA_LUMI, FRASES_VIDA_BAIXA_LUMI, TUTORIAL_JAULA_TAMANHO, TUTORIAL_JAULA_OFFSET, TUTORIAL_JAULA_FIXA_E, TUTORIAL_SPAWN_CENTRO_E, TUTORIAL_ALCANCE_FORA_E, TUTORIAL_ALCANCE_PULO_E, TUTORIAL_PAREDE_FOLGA_E, tutorialEAtivaV375, jaulaEmpurrarPuraE, jaulaColisoresE, DESLOCAMENTO_FRENTE_PRIMEIRA, VIES_OLHAR_BAIXO_PRIMEIRA, MULTIPLICADOR_OLHAR_BAIXO_PRIMEIRA, reconhecimentoPrimeiraPessoa, OFFSET_YAW_RECONHECIMENTO_MAO, OFFSET_PITCH_RECONHECIMENTO_MAO, OFFSET_YAW_SOCO_PRIMEIRA, OFFSET_PITCH_SOCO_PRIMEIRA, SEGMENTOS_RECONHECIMENTO_MAOS, OFICINA_FERREIRO_POS, RAIO_SEGURANCA_OFICINA_FERREIRO_VIDA_SELVAGEM, CENTRO_DISTRITO_CIVICO, RAIO_SEGURANCA_DISTRITO_CIVICO_VIDA_SELVAGEM, RAIO_CLUSTER_VILA_PROFISSOES, ANGULO_CLUSTER_VILA_PROFISSOES_A, ANGULO_CLUSTER_VILA_PROFISSOES_B, CENTRO_VILA_PROFISSOES_A, CENTRO_VILA_PROFISSOES_B, CENTROS_VILA_PROFISSOES, RAIO_SEGURANCA_VILA_PROFISSOES_VIDA_SELVAGEM, matPedraCastelo, matPedraEscuraCastelo, matTelhadoCastelo, matBandeiraCastelo, matChamaCastelo, LUZES_CASTELO_MAX_11, INTERVALO_ESCOLHA_LUZ_CASTELO_11, HISTERESE_LUZ_CASTELO_11, FADE_IN_LUZ_CASTELO_11, FADE_OUT_LUZ_CASTELO_11, EMISSIVO_CHAMA_CASTELO_DIA_11, EMISSIVO_CHAMA_CASTELO_NOITE_11, COR_LUZ_CASTELO_11, PERFIL_LUZ_CASTELO_11, fontesLuzCastelo11, estadoLuzCastelo11, registrarFonteLuzCastelo11, HUB_ILHAS_CFG, _hubIlhasHash, _hubIlhasCor, hubIlhasGerarModulo, HUB_FLORES_CFG, hubFloresPontos, hubFloresPlantasPosicoes, hubMicroEstadoInicial, hubMicroEvento, HUB_FLORES, HUB_RAIZES_CFG, hubRaizesPontos, hubRaizesPlantasPosicoes, hubRaizesEstadoInicial, hubRaizesEvento, HUB_RAIZES, HUB_CHEFE_VEL_JOGADOR_REF, HUB_CHEFE_ACORDA, HUB_CHEFE_DESISTE, HUB_CHEFE_ALERTA, HUB_CHEFE_INVUL, HUB_CHEFE_ALCANCE_GOLPE, HUB_CHEFE_CURA, HUB_CHEFE_CFG_PADRAO, hubChefeFase3, hubChefePRNG, _hubChefeNum, _hubChefeTrio, hubChefeCfg, hubChefeValidarCfg, hubChefeArenaMedir, hubChefeCriar, _hubChefeEscolherAtaque, _hubChefeMover, _hubChefeCurar, HUB_FLORIDO_POSES, HUB_FLORIDO_CORES, hubChefePoseVisual, hubChefePecasFlorido, HUB_GVENTOS_POSES, HUB_GVENTOS_CORES, hubChefePecasGVentos, HUB_GRAIZES_POSES, HUB_GRAIZES_CORES, hubGRaizesMatEuler, hubGRaizesMatMul, hubGRaizesEulerDeMat, hubChefePecasGRaizes, HUB_CASA_COG_CFG, HUB_CASA_COG_EST, hubCcRng, hubCcTextura, hubCcArco, hubCcMat, hubCcChapeu, hubCcCogumeloAlto, hubCcFlor, hubCcArbusto, HUB_TRIBO_CONF_CFG, HUB_TRIBO_FALAS, HUB_TRIBO_FALA_ARMADO, HUB_TRIBO_CONF_EST, hubTriboNivel, hubTriboConfPasso, hubTriboConversaGanho, hubTriboFalaPara, HUB_TRIBO_REA_CFG, HUB_TRIBO_REA_FALAS, HUB_TRIBO_REA_EST, hubTriboReaEstado, hubTriboReaFalaPara, hubTriboReaEscolher };
concluir('lote-folha-04', __t0);
