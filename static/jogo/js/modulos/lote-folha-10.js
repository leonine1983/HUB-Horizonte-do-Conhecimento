// [M5 Etapa 6] Lote de funções/constantes folha (fechadas: só usam o próprio lote, THREE e globais do navegador), movidas na Etapa 6. Os trechos entre os marcadores são ORIGINAIS de modulo-principal.js,
// movidos sem alterar a lógica (sha256 no manifesto).
import { marcar, concluir } from '../nucleo/registro-modulos.js';
import { THREE } from '../nucleo/carregador-three.js';
const __t0 = marcar('lote-folha-10');
//>>> TRECHO ORIGINAL 1
const MODOS_CAMERA_MUNDO_DINAMICA_VALIDOS = ['terceira', 'primeira', 'vr'];
// [NOVO — MD12.1] Validador simples e sem estado — devolve true/false, não
// altera nada. Reservado pras próximas sub-etapas de VR (MD12.2+); não
// chamado em lugar nenhum ainda nesta etapa.
function modoCameraMundoDinamicaEhValido(modo){
  return MODOS_CAMERA_MUNDO_DINAMICA_VALIDOS.includes(modo);
}
// [NOVO — MD12.2, Fase 3/VR — diagnóstico] Verificação de suporte WebXR
// reaproveitável pro Mundo de Dinâmica. Só leitura/diagnóstico — não
// solicita sessão, não altera nenhum comportamento visível, não é chamada
// em lugar nenhum ainda nesta etapa (MD12.4 é quem vai chamar, ao mostrar
// o botão "🥽 Entrar em VR").
//
// ACHADO DE ARQUITETURA (importante pra MD12.3-12.5): o plano original
// desta sub-etapa (`CONTROLE-ETAPAS-MUNDO-DINAMICA-AVATAR.md`) previa
// checar suporte "tendo como alvo `rendererMundoDinamica`" — mas esse
// renderer separado NÃO EXISTE. O Mundo de Dinâmica reaproveita o MESMO
// `renderer` único do jogo principal (ver `renderer.xr.enabled = true`
// logo no início do módulo) — só troca qual cena/câmera são passadas pra
// `renderer.render()` conforme `dentroMundoDinamica` (ver o render()
// condicional perto do fim do arquivo). Ou seja:
//   1) O suporte WebXR é do NAVEGADOR/dispositivo, não da cena — a mesma
//      checagem `navigator.xr.isSessionSupported('immersive-vr')` já
//      usada pelo botão VR do jogo principal serve sem adaptação (por
//      isso esta função só a encapsula, sem reinventar).
//   2) Como o renderer é compartilhado, uma sessão WebXR ativa
//      (`renderer.xr.setSession`) vale pro jogo inteiro, não só pra uma
//      cena — então MD12.3+ não precisa (e não deve) criar uma 2ª sessão
//      XR separada pro Mundo de Dinâmica.
//   3) RISCO REAL identificado (a resolver em MD12.4/12.5, não aqui): os
//      handlers já existentes `renderer.xr.addEventListener('sessionstart'
//      /'sessionend', ...)` (ver bloco "SUPORTE VR" do jogo principal) são
//      hardcoded pro mundo principal — mexem em `grupoAvatar`,
//      `grupoCabecaAvatar` e `cameraRig` do jogo real, sem checar
//      `dentroMundoDinamica`. Se o jogador entrar em VR estando dentro do
//      Mundo de Dinâmica hoje, esses handlers rodariam do jeito errado
//      (mexendo no avatar do mundo principal, não no clone isolado). As
//      próximas sub-etapas precisam adicionar uma checagem de
//      `dentroMundoDinamica` nesses handlers (ou um handler próprio) antes
//      de ativar o botão "🥽 Entrar em VR" de dentro do Mundo de
//      Dinâmica — não é seguro plugar direto sem esse guard.
function verificarSuporteWebXRMundoDinamica(callback){
  if(!('xr' in navigator)){ callback(false); return; }
  navigator.xr.isSessionSupported('immersive-vr')
    .then(suportado => callback(!!suportado))
    .catch(() => callback(false));
}
//<<< FIM DO TRECHO ORIGINAL 1
//>>> TRECHO ORIGINAL 2
function mostrarFalhaCriacaoWebGL(erro){
  try{
    registrarLinhaConsoleCarga('💥 Falha ao criar contexto WebGL: ' + (erro && erro.message || erro), 'erro');
    baixarErroComoTxtCarga('Falha ao criar contexto WebGL (após 2 tentativas)', String(erro && (erro.stack || erro.message) || erro));
  }catch(erroAoLogarFalhaWebGL){ /* nunca deixar o próprio log quebrar a tela de fallback */ }
  const overlay = document.createElement('div');
  overlay.style.cssText = 'position:fixed;inset:0;z-index:999999;background:#0b0f14;color:#eee;'
    + 'display:flex;flex-direction:column;align-items:center;justify-content:center;'
    + 'text-align:center;padding:24px;font-family:system-ui,sans-serif;';
  overlay.innerHTML =
    '<div style="font-size:42px;margin-bottom:12px;">🎮⚠️</div>'
    + '<div style="font-size:19px;font-weight:600;margin-bottom:10px;">Não foi possível iniciar os gráficos 3D</div>'
    + '<div style="max-width:440px;opacity:0.85;line-height:1.5;margin-bottom:20px;">'
    + 'Seu navegador recusou abrir o contexto WebGL — geralmente por falta de memória de vídeo, '
    + 'muitas abas/aplicativos com gráficos 3D abertos ao mesmo tempo, ou o acelerador de GPU '
    + 'temporariamente travado. Tente fechar outras abas, reiniciar o navegador (ou o aparelho) '
    + 'e tocar em "Tentar novamente".</div>'
    + '<button id="btn-recarregar-falha-webgl" style="padding:12px 28px;font-size:16px;border-radius:10px;'
    + 'border:none;background:#3d7fff;color:#fff;font-weight:600;">🔄 Tentar novamente</button>';
  document.body.appendChild(overlay);
  const btn = overlay.querySelector('#btn-recarregar-falha-webgl');
  if(btn) btn.addEventListener('click', () => location.reload());
}
function criarRendererComFallback(opcoesPreferidas){
  try{
    return new THREE.WebGLRenderer(opcoesPreferidas);
  }catch(erroPrimeiraTentativa){
    registrarLinhaConsoleCarga('⚠️ 1ª tentativa de criar o renderer falhou, tentando modo conservador…', 'aviso');
    // 2ª tentativa deliberadamente mais simples (sem antialias, sem pedir
    // GPU de alta performance) — algumas GPUs/drivers recusam a
    // combinação "de luxo" mas aceitam a mínima.
    return new THREE.WebGLRenderer({ antialias: false, powerPreference: 'default' });
  }
}
//<<< FIM DO TRECHO ORIGINAL 2
//>>> TRECHO ORIGINAL 3
const uniformsEstrelas = {
  uOpacidadeGeral: { value: 0 },
  uTempo: { value: 0 }
};
const materialEstrelas = new THREE.ShaderMaterial({
  uniforms: uniformsEstrelas,
  transparent: true,
  depthWrite: false,
  vertexShader: `
    attribute float aTamanho;
    attribute float aBrilho;
    attribute float aFase;
    attribute float aVelocidade;
    attribute float aPiscante;
    uniform float uTempo;
    varying float vBrilhoFinal;
    void main(){
      float brilhoFinal = aBrilho;
      if(aPiscante > 0.5){
        float onda = 0.5 + 0.5 * sin(uTempo * aVelocidade + aFase);
        brilhoFinal *= mix(0.22, 1.0, onda);
      }
      vBrilhoFinal = brilhoFinal;
      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      gl_PointSize = aTamanho * (300.0 / -mvPosition.z);
      gl_Position = projectionMatrix * mvPosition;
    }
  `,
  fragmentShader: `
    uniform float uOpacidadeGeral;
    varying float vBrilhoFinal;
    void main(){
      vec2 centro = gl_PointCoord - vec2(0.5);
      float dist = length(centro);
      float halo = smoothstep(0.5, 0.0, dist);
      if(halo <= 0.0) discard;
      gl_FragColor = vec4(vec3(1.0), halo * vBrilhoFinal * uOpacidadeGeral);
    }
  `
});
//<<< FIM DO TRECHO ORIGINAL 3
//>>> TRECHO ORIGINAL 4
function gerarTexturaViaLactea(){
  const largura = 1024, altura = 256;
  const cv = document.createElement('canvas');
  cv.width = largura; cv.height = altura;
  const ctx = cv.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, altura);
  grad.addColorStop(0.0, 'rgba(180,200,255,0)');
  grad.addColorStop(0.42, 'rgba(200,210,255,0.16)');
  grad.addColorStop(0.5, 'rgba(230,225,255,0.32)');
  grad.addColorStop(0.58, 'rgba(200,210,255,0.16)');
  grad.addColorStop(1.0, 'rgba(180,200,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, largura, altura);
  // poeira estelar: pontos claros irregulares concentrados na faixa central
  for(let i=0;i<900;i++){
    const x = Math.random()*largura;
    const faixaY = altura/2 + (Math.random()-0.5)*altura*0.55;
    const r = Math.random()*1.4 + 0.3;
    const distCentro = Math.abs(faixaY - altura/2) / (altura*0.35);
    const alpha = Math.max(0, (1 - distCentro)) * (0.25 + Math.random()*0.5);
    ctx.fillStyle = `rgba(255,255,255,${alpha.toFixed(3)})`;
    ctx.beginPath(); ctx.arc(x, faixaY, r, 0, Math.PI*2); ctx.fill();
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}
const texturaViaLactea = gerarTexturaViaLactea();
const materialViaLactea = new THREE.MeshBasicMaterial({
  map: texturaViaLactea, transparent: true, opacity: 0, depthWrite: false,
  side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false
});
const viaLacteaMesh = new THREE.Mesh(
  new THREE.CylinderGeometry(830, 830, 340, 48, 1, true),
  materialViaLactea
);
//<<< FIM DO TRECHO ORIGINAL 4
//>>> TRECHO ORIGINAL 5
const TAMANHO_TEXTURA_ROSTO = 128;
// Gera uma textura de rosto (Sol ou Lua) num canvas transparente. Parâmetros:
// corTraco: cor das sobrancelhas/contorno da boca/pupilas;
// direcaoOlhar: -1 (esquerda), 0 (centro), 1 (direita);
// olhosFechados: true durante o piscar;
// estiloLua: true desenha um rosto um pouco mais suave/maternal (cílios).
function gerarTexturaRostoCeleste(corTraco, direcaoOlhar, olhosFechados, estiloLua){
  const tam = TAMANHO_TEXTURA_ROSTO;
  const cv = document.createElement('canvas');
  cv.width = tam; cv.height = tam;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0,0,tam,tam);
  const cx1 = tam*0.36, cx2 = tam*0.64, cyOlhos = tam*0.46;
  const raioOlho = tam*0.09;
  const deslocPupila = direcaoOlhar * raioOlho*0.42;
  ctx.strokeStyle = corTraco;
  ctx.fillStyle = corTraco;
  ctx.lineWidth = tam*0.028;
  ctx.lineCap = 'round';
  // Sobrancelhas — levemente arqueadas, mais "acolhedoras" que sérias
  [cx1, cx2].forEach(cx=>{
    ctx.beginPath();
    ctx.arc(cx, cyOlhos - raioOlho*1.7, raioOlho*1.05, Math.PI*1.15, Math.PI*1.85);
    ctx.stroke();
  });
  // Olhos
  [cx1, cx2].forEach(cx=>{
    if(olhosFechados){
      ctx.beginPath();
      ctx.arc(cx, cyOlhos, raioOlho*0.9, Math.PI*0.15, Math.PI*0.85);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.ellipse(cx, cyOlhos, raioOlho, raioOlho*0.82, 0, 0, Math.PI*2);
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.fill();
      ctx.fillStyle = corTraco;
      ctx.beginPath();
      ctx.arc(cx + deslocPupila, cyOlhos, raioOlho*0.42, 0, Math.PI*2);
      ctx.fill();
      if(estiloLua){
        // cílios sutis, só na Lua — visual mais maternal pedido no roteiro
        ctx.beginPath();
        ctx.moveTo(cx - raioOlho*0.9, cyOlhos - raioOlho*0.5);
        ctx.lineTo(cx - raioOlho*1.3, cyOlhos - raioOlho*0.9);
        ctx.moveTo(cx + raioOlho*0.9, cyOlhos - raioOlho*0.5);
        ctx.lineTo(cx + raioOlho*1.3, cyOlhos - raioOlho*0.9);
        ctx.lineWidth = tam*0.018;
        ctx.stroke();
        ctx.lineWidth = tam*0.028;
      }
    }
  });
  // Sorriso — curva suave, nunca séria/assustadora
  ctx.beginPath();
  ctx.arc(tam*0.5, tam*0.56, tam*0.19, Math.PI*0.12, Math.PI*0.88);
  ctx.stroke();
  // Bochechas leves (Sol) — dois toques de cor quente
  if(!estiloLua){
    ctx.fillStyle = 'rgba(255,140,90,0.35)';
    ctx.beginPath(); ctx.ellipse(cx1 - raioOlho*0.3, cyOlhos + raioOlho*1.5, raioOlho*0.7, raioOlho*0.45, 0, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx2 + raioOlho*0.3, cyOlhos + raioOlho*1.5, raioOlho*0.7, raioOlho*0.45, 0, 0, Math.PI*2); ctx.fill();
  }
  return new THREE.CanvasTexture(cv);
}
// Pré-gera as 6 combinações (3 direções × 2 estados de piscar) para Sol e
// Lua — geração única no carregamento, troca de referência é praticamente
// grátis em tempo de execução.
const TEXTURAS_ROSTO_SOL = {};
const TEXTURAS_ROSTO_LUA = {};
//<<< FIM DO TRECHO ORIGINAL 5
//>>> TRECHO ORIGINAL 6
function gerarTexturaHaloCeleste(corCentro, corMeio){
  const tam = 256;
  const cv = document.createElement('canvas');
  cv.width = tam; cv.height = tam;
  const ctx = cv.getContext('2d');
  const grad = ctx.createRadialGradient(tam/2,tam/2,0, tam/2,tam/2,tam/2);
  grad.addColorStop(0, corCentro);
  grad.addColorStop(0.45, corMeio);
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0,0,tam,tam);
  return new THREE.CanvasTexture(cv);
}
const texturaHaloSol = gerarTexturaHaloCeleste('rgba(255,225,160,0.85)', 'rgba(255,150,80,0.35)');
const materialHaloSol = new THREE.SpriteMaterial({
  map: texturaHaloSol, transparent:true, depthWrite:false,
  blending: THREE.AdditiveBlending, opacity: 0
});
const spriteHaloSol = new THREE.Sprite(materialHaloSol);
//<<< FIM DO TRECHO ORIGINAL 6
//>>> TRECHO ORIGINAL 7
const PERSONAGENS_HISTORIA_LUA = [
  'uma raposa muito esperta', 'um corvo orgulhoso do próprio canto',
  'uma lebre apressada', 'uma tartaruga paciente', 'um menino que dividiu seu pão',
  'duas formigas irmãs', 'um velho pescador silencioso', 'uma coruja que só falava a verdade',
  'um pastor de ovelhas distraído', 'uma andorinha que insistia em avisar o inverno'
];
const LUGARES_HISTORIA_LUA = [
  'à beira de um rio calmo', 'no topo da colina mais alta da vila',
  'perto de um moinho velho', 'numa clareira cheia de vaga-lumes',
  'no mercado movimentado da manhã', 'debaixo de uma figueira centenária',
  'na margem de um lago congelado', 'num campo de trigo dourado'
];
const ACOES_HISTORIA_LUA = [
  'tentou enganar um amigo, mas acabou aprendendo a lição sozinho',
  'dividiu tudo o que tinha, mesmo sendo pouco',
  'apostou uma corrida contra alguém que parecia bem mais lento',
  'escutou um conselho que não queria ouvir, e ainda bem que escutou',
  'ajudou um estranho sem esperar nada em troca',
  'guardou um segredo importante com muito cuidado',
  'descobriu, tarde demais, que a pressa não valia a pena',
  'encontrou coragem exatamente quando pensava que não tinha mais nenhuma'
];
const LICOES_HISTORIA_LUA = [
  'Às vezes, o caminho mais devagar é o que chega mais longe.',
  'A gentileza plantada hoje costuma florescer quando menos se espera.',
  'Orgulho é um véu fino — a verdade sempre aparece por baixo dele.',
  'Um segredo bem guardado vale mais do que mil promessas.',
  'A paciência é uma amiga silenciosa, mas raramente chega atrasada.',
  'Quem divide o pouco que tem, geralmente descobre que tinha o bastante.'
];
const REFLEXOES_LUA = [
  'sobre como a coragem, às vezes, é só continuar tentando mais uma vez.',
  'sobre a diferença entre parecer forte e ser gentil.',
  'sobre como pequenos gestos viajam mais longe do que grandes discursos.',
  'sobre a paciência de esperar a maré certa para cada coisa.',
  'sobre como toda noite escura, cedo ou tarde, encontra sua manhã.'
];
function sortear(lista){ return lista[Math.floor(Math.random()*lista.length)]; }
function gerarHistoriaLua(){
  // Duas "formas" possíveis: fábula curta completa, ou reflexão poética
  // mais curta (variedade estrutural, não só de conteúdo).
  if(Math.random() < 0.65){
    const personagem = sortear(PERSONAGENS_HISTORIA_LUA);
    const lugar = sortear(LUGARES_HISTORIA_LUA);
    const acao = sortear(ACOES_HISTORIA_LUA);
    const licao = sortear(LICOES_HISTORIA_LUA);
    return `Há um tempo, ${personagem} ${acao}, ${lugar}. ${licao}`;
  } else {
    const reflexao = sortear(REFLEXOES_LUA);
    return `As estrelas ainda comentam ${reflexao}`;
  }
}
//<<< FIM DO TRECHO ORIGINAL 7
//>>> TRECHO ORIGINAL 8
function gerarTexturaRastroEstrela(){
  const larg = 256, alt = 64;
  const cv = document.createElement('canvas');
  cv.width = larg; cv.height = alt;
  const ctx = cv.getContext('2d');
  const grad = ctx.createLinearGradient(0, alt/2, larg, alt/2);
  grad.addColorStop(0, 'rgba(255,238,190,0)');
  grad.addColorStop(0.55, 'rgba(255,238,190,0.35)');
  grad.addColorStop(1, 'rgba(255,255,255,0.9)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(larg*0.6, alt/2, larg*0.6, alt*0.16, 0, 0, Math.PI*2);
  ctx.fill();
  return new THREE.CanvasTexture(cv);
}
const TEXTURA_RASTRO_ESTRELA = gerarTexturaRastroEstrela();
// Rastro (atrás) e corpo com rosto (na frente) — dois Sprites simples,
// nenhuma geometria/luz nova. renderOrder consistente com o resto do
// módulo Céu Vivo (rostos do Sol/Lua em 999, sombra da fase em 998).
const materialRastroEstrela = new THREE.SpriteMaterial({ map: TEXTURA_RASTRO_ESTRELA, transparent:true, depthWrite:false, opacity:0 });
const spriteRastroEstrela = new THREE.Sprite(materialRastroEstrela);
//<<< FIM DO TRECHO ORIGINAL 8
//>>> TRECHO ORIGINAL 9
const ABERTURAS_DESEJO = [
  'Você fecha os olhos por um instante e sussurra o seu desejo ao céu.',
  'Antes que a luz se apague, você faz um pedido silencioso.',
  'Você aponta para o rastro de luz e guarda um desejo só seu.',
  'Num piscar, você deixa seu desejo viajar junto com a estrela.'
];
const TEMAS_DESEJO = [
  'a coragem que você procura já mora um pouco em você — só precisa de espaço para crescer.',
  'as amizades verdadeiras se reconhecem pela vontade de ficar, não pela pressa de impressionar.',
  'toda pergunta boa vale mais do que uma resposta pronta — continue perguntando.',
  'as coisas boas raramente chegam correndo, mas quase sempre chegam.',
  'o que se dá com as duas mãos, geralmente volta em dobro, de um jeito que a gente não espera.',
  'as melhores ideias nascem quando você para de tentar acertar de primeira.',
  'um gesto gentil pode ser pequeno pra você e enorme pra quem recebe.',
  'você já superou coisas difíceis antes — isso conta mais do que parece.'
];
//<<< FIM DO TRECHO ORIGINAL 9
//>>> TRECHO ORIGINAL 10
const HUB_REGIOES_CFG = Object.freeze({
  raioJanela: Object.freeze([125, 148]),          // além disto vale só o anel de montanhas legado
  // posições escolhidas sobre a TERRA do mapa fixo legado (norte/oeste são mar): leste, sul, oeste-do-centro e faixa nordeste
  regioes: Object.freeze([
    Object.freeze({ id:'vale-central',            nome:'Vale Central',            centro:Object.freeze([0, 0]),    raio:30 }),
    Object.freeze({ id:'vale-das-flores',         nome:'Vale das Flores',         centro:Object.freeze([95, 45]),  raio:55 }),
    Object.freeze({ id:'penhascos-do-vento',      nome:'Penhascos do Vento',      centro:Object.freeze([54, -24]), raio:45 }),
    Object.freeze({ id:'floresta-das-raizes',     nome:'Floresta das Raízes',     centro:Object.freeze([-45, 45]), raio:45 }),
    Object.freeze({ id:'vale-dos-cogumelos-azuis',nome:'Vale dos Cogumelos Azuis',centro:Object.freeze([10, 112]), raio:55 }),
    Object.freeze({ id:'ilhas-do-ceu',            nome:'Ilhas do Céu',            centro:Object.freeze([0, -260]), raio:70, foraDoMapaFixo:true })   // ilhas flutuantes legadas (a HR4 as integra)
  ]),
  mesas: Object.freeze([ Object.freeze({ centro:Object.freeze([66, -36]), raio:19, rampa:11, altura:4.0 }), Object.freeze({ centro:Object.freeze([42, -12]), raio:10, rampa:7, altura:2.6 }) ]),   // Penhascos (faixa nordeste, onde há terra): platôs com rampas suaves; o vão entre eles vira ponte na HR4
  // caminhos lisos do centro até cada região (reta + ondulação lateral de 8 u)
  caminhos: Object.freeze([ Object.freeze({ id:'flores', alvo:Object.freeze([95, 45]), fase:0.3 }), Object.freeze({ id:'penhascos', alvo:Object.freeze([66, -36]), fase:1.7 }), Object.freeze({ id:'raizes', alvo:Object.freeze([-45, 45]), fase:2.9 }), Object.freeze({ id:'cogumelos', alvo:Object.freeze([10, 112]), fase:4.1 }) ]),
  caminho: Object.freeze({ largura:4, borda:9, alvoMin:0.9, inicio:[24, 32], ondulacao:8 })
});
function hubRegiaoEm(x, z){   // região mais próxima (por centro/raio); usada por progressão, HUD, eventos nas próximas etapas
  let melhor = null, melhorD = Infinity;
  for(const r of HUB_REGIOES_CFG.regioes){ const d = Math.hypot(x - r.centro[0], z - r.centro[1]); if(d <= r.raio * 1.25 && d / r.raio < melhorD){ melhorD = d / r.raio; melhor = r.id; } }
  return melhor;
}
function _hubBaixaFreq(x, z){ return Math.sin(x * 0.015 + 1.7) * Math.cos(z * 0.018) * 3.0 + Math.sin(x * 0.004 + z * 0.006) * 4.0; }//<<< FIM DO TRECHO ORIGINAL 10
//>>> TRECHO ORIGINAL 11
const TIPOS_BIOMA = {
  OCEANO:   { id:'oceano',   nome:'Oceano',        cor:0x1f7fae, densidadeVegetacao:0.00 },
  PRAIA:    { id:'praia',    nome:'Praia',         cor:0xe8d9a0, densidadeVegetacao:0.05 },
  DESERTO:  { id:'deserto',  nome:'Deserto',       cor:0xd9b06a, densidadeVegetacao:0.05 },
  PLANICIE: { id:'planicie', nome:'Planície',      cor:0x4a7a4c, densidadeVegetacao:0.30 },
  // NOVO (sessão #37): densidade 0.85 -> 1.0 — pedido do usuário pra deixar
  // a floresta mais fechada/densa (referência: imagem de mata fechada com
  // vegetação cobrindo o chão quase todo). Ver também MAX_ARVORES_POR_CHUNK
  // e o novo sistema de vegetação rasteira (arbustos/samambaias) logo abaixo.
  FLORESTA: { id:'floresta', nome:'Floresta',      cor:0x2e5c33, densidadeVegetacao:1.00 },
  PANTANO:  { id:'pantano',  nome:'Pântano',       cor:0x4a5c3a, densidadeVegetacao:0.60 },
  MONTANHA: { id:'montanha', nome:'Montanha',      cor:0x8a8f97, densidadeVegetacao:0.10 },
  TUNDRA:   { id:'tundra',   nome:'Tundra Nevada', cor:0xe8f2f5, densidadeVegetacao:0.02 }
};
//<<< FIM DO TRECHO ORIGINAL 11
//>>> TRECHO ORIGINAL 12
function _ruidoAnelE2(x, z, k){
  return Math.sin(x * 0.021 + k * 1.3) * Math.cos(z * 0.017 - k * 0.7) * 0.45
       + Math.sin(x * 0.043 - z * 0.037 + k * 2.1) * 0.30
       + Math.sin(x * 0.009 + z * 0.011 + k * 3.3) * 0.25;
}
const ANEL_BACIAS_E2 = (function(){
  // [ângulo°, raio u, semi-eixo x, semi-eixo z, profundidade u] — lagos do anel (ângulo 0 = +x, 90 = +z)
  return [[200, 255, 62, 48, 5.2], [330, 270, 34, 26, 3.6], [100, 285, 30, 24, 3.4]].map(function(b){
    const a = b[0] * Math.PI / 180; return { cx: Math.cos(a) * b[1], cz: Math.sin(a) * b[1], rx: b[2], rz: b[3], prof: b[4] };
  });
})();
// Termo ADITIVO de altura somado dentro de alturaAnelHubE2 (única fonte de altura): vale em r>=~248, zero no núcleo e na transição (identidade garantida).
// 5 maciços (ângulo°, raio u, raio do maciço u, altura u, desvio° do desfiladeiro). Cada maciço é cortado por um desfiladeiro sinuoso de piso ao nível do vale (andável),
// de modo que as paredes ficam íngremes e o piso do corte continua conectado. O vale central e os lagos do anel não são tocados (máscara por raio e distância aos lagos).
// Kill-switch: ?expansaoE4=off (recarregar). Ligado só se a Etapa 2 estiver ligada.
const EXPANSAO_HUB_E4 = { ligado: !/[?&]expansaoHub=off/.test(location.search) && !/[?&]expansaoE4=off/.test(location.search) };
const MACICOS_E4 = [[300, 266, 32, 16, 18], [352, 262, 30, 13, -12], [165, 264, 32, 14, 25], [250, 264, 34, 17, 0], [50, 266, 30, 12, -20]].map(function(m, i){
  const a = m[0] * Math.PI / 180, ar = (m[0] + m[4]) * Math.PI / 180;   // eixo radial do corte (desviado do eixo do maciço)
  return { cx: Math.cos(a) * m[1], cz: Math.sin(a) * m[1], R: m[2], H: m[3], ux: Math.cos(ar), uz: Math.sin(ar), semente: 11 + i * 3.7 };
});
//<<< FIM DO TRECHO ORIGINAL 12
//>>> TRECHO ORIGINAL 13
const CORES_FLOR_CHUNK = [0xffe08a, 0xc9a0ff, 0xff9ecf, 0xffffff, 0xffd166];
// Paleta de poucos materiais compartilhados (um por cor), em vez de mutar
// a cor de um único material compartilhado (o que repintaria TODAS as
// flores já plantadas sempre que uma nova nascesse) ou de clonar um
// material por flor (custo desnecessário em memória).
const materiaisFlorChunk = CORES_FLOR_CHUNK.map(cor => new THREE.MeshStandardMaterial({ color: cor, roughness:0.6 }));
const MAX_ARVORES_POR_CHUNK = 16; // NOVO (sessão #37): era 10 — mata mais fechada, pedido do usuário
const MAX_FLORES_POR_CHUNK = 16;  // flores são mais numerosas e não colidem, custo baixo
// NOVO (sessão #37): vegetação rasteira (samambaias/arbustos baixos) —
// cobre o chão da floresta, junto com as árvores e flores já existentes,
// pra dar a sensação de mata fechada pedida pelo usuário (referência:
// imagem de floresta densa com vegetação cobrindo o chão). Geometria
// simples e barata (um cone achatado + esferazinha, tipo touceira), sem
// colisão (mesmo critério das flores — são pequenas e decorativas, não
// vale a pena pagar o custo de colisão pra elas).
const geoTouceira = new THREE.ConeGeometry(0.45, 0.55, 6);
//<<< FIM DO TRECHO ORIGINAL 13
//>>> TRECHO ORIGINAL 14
function swLerp(a,b,t){ return a+(b-a)*t; }
// NOVO (v245): diferença angular pelo caminho mais curto (-PI..PI) — usado
// pra girar o verme suavemente em direção ao avatar depois de engolir um
// NPC, sem dar a volta "errada" quando o ângulo cruza o limite -PI/PI.
function swAngDiff(a,b){ let d=(b-a)%(Math.PI*2); if(d>Math.PI) d-=Math.PI*2; if(d<-Math.PI) d+=Math.PI*2; return d; }
function swEaseInOutQuad(t){ return t<0.5 ? 2*t*t : 1-Math.pow(-2*t+2,2)/2; }
function swEaseOutQuad(t){ return 1-(1-t)*(1-t); }
//<<< FIM DO TRECHO ORIGINAL 14
//>>> TRECHO ORIGINAL 15
function piscarBrancoEntidade(obj, duracaoSeg){
  try{
    if(!obj || typeof obj.traverse !== 'function') return;
    const duracaoMs = (duracaoSeg || 0.12) * 1000;
    obj.traverse(function(filho){
      if(!filho.isMesh || !filho.material) return;
      const materiais = Array.isArray(filho.material) ? filho.material : [filho.material];
      materiais.forEach(function(mat){
        if(!mat || !mat.emissive) return; // só materiais com canal emissive (MeshStandardMaterial etc.)
        if(!mat.userData) mat.userData = {};
        if(mat.userData._timerPiscarBranco) clearTimeout(mat.userData._timerPiscarBranco);
        if(!mat.userData._piscandoBranco){
          mat.userData._corEmissivaOriginal = mat.emissive.clone();
          mat.userData._intensidadeEmissivaOriginal = mat.emissiveIntensity;
          mat.userData._piscandoBranco = true;
        }
        mat.emissive.setHex(0xffffff);
        mat.emissiveIntensity = 1.6;
        mat.userData._timerPiscarBranco = setTimeout(function(){
          mat.emissive.copy(mat.userData._corEmissivaOriginal);
          mat.emissiveIntensity = mat.userData._intensidadeEmissivaOriginal;
          mat.userData._piscandoBranco = false;
        }, duracaoMs);
      });
    });
  }catch(erro){
    console.error('[Piscar Branco] Erro ao aplicar flash na entidade:', erro);
  }
}
//<<< FIM DO TRECHO ORIGINAL 15
//>>> TRECHO ORIGINAL 16
const DIST_MIN_ALDEIA_CHUNKS = 3;   // nunca nasce perto do Vale/mapa fixo
// ATUALIZADO (pedido do usuário: "reduzir o número de aldeias em 20%"):
// 0.10 -> 0.08 (fator 0.8), preservando o mesmo hash determinístico (mesma
// semente => mesmo mapa de aldeias, só com o limiar mais baixo) — reduz a
// frequência esperada de aldeias por chunk elegível em 20%.
const PROB_ALDEIA_POR_CHUNK = 0.08; // ~1 em cada 12.5 chunks elegíveis (era 0.10, ~1 em 10)
// NOVO (sessão #26, pedido do usuário: "Gritarem como índio se a aldeia
// for atacada com grito de guerra. Perseguirem o invasor"). Cada aldeia
// ativa (uma por chunk que a gerou, ver talvezCriarAldeiaAborigene)
// ganha um "grupo" com centro/raio/lista de NPCs — usado por
// atualizarAldeiasAborigenes pra detectar ataque e coordenar a defesa.
// Removido de volta pela mesma lógica de descarregarChunk que já
// desfazia entidadesAldeia (aldeias são efêmeras: nascem e somem com o
// chunk, mesma filosofia do resto do mundo procedural).
const gruposAldeiasAborigenes = [];
//<<< FIM DO TRECHO ORIGINAL 16
//>>> TRECHO ORIGINAL 17
const NOMES_NPC_MUNDO = [
  'Lucas','Marina','Rafael','Beatriz','Thiago','Camila','Bruno','Larissa',
  'Diego','Fernanda','Gustavo','Juliana','Mateus','Patrícia','Rodrigo',
  'Vanessa','Felipe','Aline','Leandro','Priscila','André','Sabrina',
  'Vinícius','Débora','Caio','Renata','Otávio','Cristina','Hugo','Bianca'
];
// Bancos curtos de diálogo (lore genérica de "morador do mundo aberto"),
// sorteado por NPC — combina com a memória do jogador já existente em
// interagirComNPC (prefixo de saudação 1ª vez/retorno/amigo).
const FALAS_NPC_MUNDO = [
  ['Ainda estou conhecendo esta região.', 'O terreno por aqui muda bastante.', 'Já viu como o mundo é grande?'],
  ['Gosto de caminhar por essas terras.', 'Sempre tem algo novo pra descobrir.', 'Você também está explorando?'],
  ['Moro por aqui há pouco tempo.', 'O clima muda direto nesta área.', 'Ainda bem que a vila não é tão longe.'],
  ['Prefiro os lugares mais afastados.', 'Dizem que tem tesouro escondido por aqui.', 'Cuidado com o terreno mais à frente.']
];
//<<< FIM DO TRECHO ORIGINAL 17
//>>> TRECHO ORIGINAL 18
const PERFIS_GRAFICOS = {
  realista:  { nome: 'Realista',   descricao: 'Máxima distância e sombras. Só para aparelhos fortes.',      pixelRatioMax: 2,    sombras: true,  fogDensidade: 0.0012, cameraFar: 2000, raioChunks: 5, raioChunksVoxel: 3 },
  media:     { nome: 'Média',      descricao: 'Equilíbrio entre visual e desempenho (padrão recomendado).', pixelRatioMax: 1.5,  sombras: true,  fogDensidade: 0.0016, cameraFar: 1600, raioChunks: 4, raioChunksVoxel: 2 },
  simples:   { nome: 'Simples',    descricao: 'Sem sombras, menos distância — bom pra celulares médios.',   pixelRatioMax: 1,    sombras: false, fogDensidade: 0.0026, cameraFar: 1000, raioChunks: 3, raioChunksVoxel: 2 },
  // CORREÇÃO (sessão "fix-ceu-clipping"): cameraFar era 650, MENOR que o
  // raio do domo do céu (geometriaCeu = SphereGeometry(900,...)) e do campo
  // de estrelas (raio 850). Isso cortava o domo pelo plano de corte
  // distante da câmera — como não há nada desenhado além dele (clear color
  // padrão preta), aparecia uma mancha/triângulo preto sólido no céu,
  // mais visível em ângulos de câmera baixos/oblíquos e no entardecer.
  // Subido para 950 (> 900 do domo e > 850 das estrelas) — resolve o corte
  // sem impacto de performance perceptível, já que o domo/estrelas são
  // geometria muito leve (a distância de terreno real continua controlada
  // por raioChunks/raioChunksVoxel, não por cameraFar).
  ultraleve: { nome: 'Ultra Leve', descricao: 'Máximo desempenho — usa se o jogo estiver travando muito.',  pixelRatioMax: 0.85, sombras: false, fogDensidade: 0.0038, cameraFar: 950,  raioChunks: 2, raioChunksVoxel: 1 }
};
//<<< FIM DO TRECHO ORIGINAL 18
//>>> TRECHO ORIGINAL 19
const _perfilJanela5H = { capacidade:120, dados:[], cursor:0, total:0, soma:0, max:0 };
function registrarAmostraPerformance5H(ms){
  if(!Number.isFinite(ms)) return;
  const valor=Math.max(0, ms);
  if(_perfilJanela5H.total < _perfilJanela5H.capacidade){
    _perfilJanela5H.dados.push(valor);
    _perfilJanela5H.total++;
    _perfilJanela5H.soma+=valor;
  } else {
    const antigo=_perfilJanela5H.dados[_perfilJanela5H.cursor];
    _perfilJanela5H.soma+=valor-antigo;
    _perfilJanela5H.dados[_perfilJanela5H.cursor]=valor;
    _perfilJanela5H.cursor=(_perfilJanela5H.cursor+1)%_perfilJanela5H.capacidade;
  }
  if(valor>_perfilJanela5H.max) _perfilJanela5H.max=valor;
}
//<<< FIM DO TRECHO ORIGINAL 19
//>>> TRECHO ORIGINAL 20
const chunksVoxelAtivos = new Map(); // chave "cx,cy,cz" -> { tipos: Uint8Array(16*16*16) }
// [NOVO v307 — Terreno Voxel Destrutível, Fase 6] Índice auxiliar: quais
// colunas (x,z) do mundo já tiveram pelo menos 1 voxel alterado (minerado)
// alguma vez. Usado só como ATALHO DE PERFORMANCE pela Fase 6 (colisão +
// descida real, ver obterAlturaPocoVoxelReal/colidirComVoxelReal mais
// abaixo) — sem ele, cada uma dessas checagens precisaria escavar a
// coluna inteira em busca de um "poço" em TODA coluna do mundo, a cada
// frame, para todo jogador, mesmo quem nunca ligou o Modo Editar. Com o
// índice, a resposta pro caso comum ("essa coluna nunca foi minerada") é
// O(1) e não toca em nenhum chunk. Populado de 2 formas: (a)
// reconstruído 1x na carga da página a partir do save já existente
// (estadoJogador.mundoVoxelModificado, ver o loop logo abaixo), e (b)
// atualizado incrementalmente a cada nova mineração (ver
// registrarModificacaoVoxel, seção Fase 3).
const colunasVoxelModificadas = new Set();
//<<< FIM DO TRECHO ORIGINAL 20
//>>> TRECHO ORIGINAL 21
const geometriaCuboVoxelPreview = new THREE.BoxGeometry(0.9, 0.9, 0.9); // levemente menor que 1 unidade, para dar contraste entre cubos vizinhos
const materiaisPreviewVoxelPorTipo = {}; // cache id-do-tipo -> material, reaproveitado entre reconstruções (nunca recriado à toa)
function obterMaterialPreviewVoxel(def){
  if(!materiaisPreviewVoxelPorTipo[def.id]){
    const opcoes = { color: def.cor || 0xffffff, roughness:0.9 };
    // NOVO (v316): Água (e qualquer líquido futuro que ganhe dropId, ex.
    // lava) agora pode aparecer na malha real (ver defVoxelEhSolida) — sem
    // isto ela renderizaria como um cubo opaco idêntico a pedra/terra, o
    // que não pareceria água nenhuma. Mesmo material usado pelo oceano de
    // superfície (materialOceano, ver seção OCEANO), só que por bloco.
    if(def.liquido){ opcoes.transparent = true; opcoes.opacity = 0.78; opcoes.roughness = 0.25; opcoes.metalness = 0.05; }
    materiaisPreviewVoxelPorTipo[def.id] = new THREE.MeshStandardMaterial(opcoes);
  }
  return materiaisPreviewVoxelPorTipo[def.id];
}
//<<< FIM DO TRECHO ORIGINAL 21
//>>> TRECHO ORIGINAL 22
const raycasterMineracaoVoxel = new THREE.Raycaster();
const ALCANCE_MINERACAO_VOXEL = 12; // um pouco maior que ALCANCE_MULTITOOL (9) porque a fatia pode estar mais afastada do avatar que o alvo típico do multitool de superfície
// [NOVO v304 — Fase 4] Ícone de mochila por dropId de bloco voxel — cada
// TIPOS_BLOCO_VOXEL sólido já trazia `dropId` reservado desde a Fase 1
// (pensando nesta integração futura), só faltava o ícone pra usar com
// adicionarItemInventario(id, icone) (mesma função genérica já usada por
// madeira/pedra/flor — nenhuma função nova de inventário foi criada).
// Blocos sem dropId (Ar, Lava, Água) não entram aqui de propósito: não
// têm item coletável ainda, então minerá-los continua só removendo o
// voxel, sem tentar adicionar nada à mochila (ver minerarBlocoVoxelAlvo).
const ICONES_DROP_VOXEL = {
  bloco_terra:    '🟫',
  bloco_areia:    '🟨',
  bloco_argila:   '🧱',
  bloco_cascalho: '⚪',
  bloco_pedra:    '🪨',
  bloco_granito:  '🗿',
  bloco_basalto:  '⬛',
  bloco_obsidiana:'🌑',
  minerio_carvao: '⚫',
  minerio_ferro:  '⚙️',
  minerio_cobre:  '🟠',
  minerio_ouro:   '🟡',
  cristal_azul:   '🔵',
  cristal_verde:  '🟢',
  diamante:       '🔷', // ícone diferente do 💎 (moeda premium) para não confundir mineral coletável com a moeda diamantes
  bloco_agua:     '💧', // NOVO (v316): Água agora tem dropId, ver TIPOS_BLOCO_VOXEL.AGUA_VOXEL
};
//<<< FIM DO TRECHO ORIGINAL 22
//>>> TRECHO ORIGINAL 23
const NIVEL_OCEANO = (function(){ try{ if(/[?&]oceano=antigo\b/.test(location.search)) return 0.0600; }catch(e){} return -0.2000; })();
const corFundoLago = new THREE.Color(0xC2A878); // areia/lodo de fundo de lago
// [NOVO — pedido do usuário: "as casas não devem ficar submersas, se for
// o caso, deve ficar sobre uma ilha (ou terreno seco)"] Antes, casas
// geradas automaticamente pelo mundo (vila central, NPCs de profissão,
// banco, templo etc.) usavam a posição fixa/calculada sem checar se
// aquele ponto do terreno está debaixo d'água — isso ficou mais visível
// depois que FATOR_ESPACAMENTO_CASAS_VILA (ver POSICOES_CASAS_VILA)
// passou a jogar as casas mais externas do anel da vila para além de
// LIMITE_MAPA_FIXO, onde o terreno é procedural (alturaTerrenoChunk) e
// pode conter lagos/oceano em qualquer ponto. A posição da casa agora é preservada. Se o lote natural estiver abaixo
// do nível do oceano, `criarIlhaCasaSegura` cria uma plataforma seca no
// próprio ponto e tenta conectá-la ao continente por uma ponte. A função
// `encontrarPosicaoSecaProxima` permanece disponível para outros sistemas
// que realmente precisem encontrar terreno seco, mas não é mais usada
// para deslocar casas automaticamente.
const MARGEM_SEGURANCA_SUBMERSAO = 0.45;
//<<< FIM DO TRECHO ORIGINAL 23
//>>> TRECHO ORIGINAL 24
const cenaCavernaInterior = new THREE.Scene();
// [NOVO — 22-9-26] Iluminação BASE do interior das cavernas — pendência
// dos interiors novos"). Até agora `cenaCavernaInterior` não tinha
// NENHUMA luz própria (luzSol/luzAmbiente/etc. só existem em `cena`, o
// mundo externo — uma THREE.Light só ilumina objetos da MESMA cena em
// que foi adicionada), então tecnicamente todo interior de caverna
// (inclusive a de teste C1.3) renderizava completamente preto, por mais
// que a geometria/textura estivesse correta. Duas luzes fracas, fixas,
// adicionadas 1x aqui (nunca por caverna — continuam válidas pra
// qualquer interior novo que passe a existir no futuro):
//   - AmbientLight bem fraca: garante um piso mínimo de visibilidade em
//     qualquer canto, mesmo longe de tocha/cristal.
//   - HemisphereLight sutil (azulado por cima / marrom por baixo): dá
//     uma variação natural entre teto e piso sem custo de luz dinâmica
//     (mesma família de luz already usada em `cena`, luzHemisferio).
// Decoração pontual (cristais luminosos/tochas) fica por conta de cada
// interior individualmente — ver `gerarInteriorCavernaProcedural` mais
// abaixo, que agora adiciona alguns pontos de luz mais fortes ao longo
// do percurso.
const luzAmbienteCaverna = new THREE.AmbientLight(0x8a94a0, 0.55);
//<<< FIM DO TRECHO ORIGINAL 24
//>>> TRECHO ORIGINAL 25
const TIPOS_CAVERNA_C2 = ['natural', 'antiga', 'profunda', 'umida', 'tesouro', 'criaturas', 'vulcanica'];
const _CRIST_PADRAO_C2 = [0x6fd8ff, 0x8fffb0, 0xffb36f];
const PERFIS_CAVERNA_C2 = {
  natural:  { parede:0x4a4038, teto:0x2e2822, piso:0x5a4c3c, pedra:0x6a5c4c, cristais:_CRIST_PADRAO_C2,
              fundo:0x07090c, fog:0x0b0e12, fogDens:0.040, amb:0x8a94a0, ambInt:0.55, hemiCima:0x445566, hemiBaixo:0x2a2018, hemiInt:0.5 },
  antiga:   { parede:0x5a5040, teto:0x3a3226, piso:0x6a5c44, pedra:0x8a7a5c, cristais:[0xffd36f, 0xffb36f, 0xe8e0b0],
              fundo:0x0d0a06, fog:0x14100a, fogDens:0.035, amb:0xa08a60, ambInt:0.60, hemiCima:0x665a3c, hemiBaixo:0x2a2214, hemiInt:0.5 },
  profunda: { parede:0x2c3038, teto:0x181b22, piso:0x353a44, pedra:0x444a58, cristais:[0x9f6fff, 0x6f8fff, 0xff6fd8],
              fundo:0x030408, fog:0x05070b, fogDens:0.055, amb:0x5a6a90, ambInt:0.40, hemiCima:0x2a3350, hemiBaixo:0x121620, hemiInt:0.35 },
  umida:    { parede:0x3a4a44, teto:0x232e2a, piso:0x445248, pedra:0x4f6258, cristais:[0x6fd8ff, 0x6fffd0, 0x8fffb0], agua:0x1c5a6a,
              fundo:0x060d0c, fog:0x0a1412, fogDens:0.045, amb:0x7aa090, ambInt:0.55, hemiCima:0x3a5a58, hemiBaixo:0x1a2a24, hemiInt:0.5 },
  // [NOVO — CE3, "Sistema de Cavernas Evolutivas", 27-9-26] "Caverna do
  // Coração de Magma" (seção 9 do prompt original do Rogério): tons
  // quentes de rocha vulcânica (não preto/cinza — pedra arroxeada
  // escura com veios claros, iluminada por baixo pela própria lava via
  // `amb`/`hemiBaixo` alaranjados), cristais coloridos e vivos (azul,
  // roxo, verde, dourado — mesmo espírito colorido/alegre pedido),
  // névoa mais densa (vapor da lava). Campo `lava` é NOVO nesta etapa,
  // não lido ainda por `aplicarPerfilCavernaC2` — reservado pra CE10
  // (módulos de desafio, ex.: lava ascendente) usar a mesma cor.
  vulcanica:{ parede:0x4a2c28, teto:0x2e1a18, piso:0x3a1f1a, pedra:0x5c3428, cristais:[0x6fd8ff, 0x9f6fff, 0x6fffb0, 0xffd36f],
              lava:0xff5522, fundo:0x0d0503, fog:0x140a06, fogDens:0.050, amb:0xff8a55, ambInt:0.55, hemiCima:0xff6a3a, hemiBaixo:0x2a1006, hemiInt:0.55 }
};
//<<< FIM DO TRECHO ORIGINAL 25
//>>> TRECHO ORIGINAL 26
function logCS(categoria, ...args){
  try{ if(window.DEBUG_CS) console.log('[CS:' + categoria + ']', ...args); }catch(e){ /* nunca trava o jogo por log */ }
}
const cenaSubmersaInterior = new THREE.Scene();
// Visual base COLORIDO e legível (prompt item 53: sem água preta, sem fog pesado).
// Ajustável; o perfil por tema (rochosa/vulcânica/floresta/costeira/cristalina)
// entra na CS4.2 sobrescrevendo estas cores.
const PERFIL_VISUAL_SUBMERSA_BASE = Object.freeze({
  fundo: 0x0f5f7a, fog: 0x1a7f9c, fogDens: 0.018,
  luzAmbCor: 0xbfefff, luzAmbInt: 0.85,
  hemiCeu: 0x7fe8ff, hemiChao: 0x6a4fb0, hemiInt: 0.7
});
//<<< FIM DO TRECHO ORIGINAL 26
//>>> TRECHO ORIGINAL 27
function criarDadosSubmersaTesteCS(){
  return {
    trechos: [
      { id:'A',  tipo:'camara', cx:0,  cy:0, cz:0, hw:6, hh:4, hl:6 },
      { id:'T1', tipo:'tunel',  cx:9, cy:0, cz:0, hw:3, hh:1.5, hl:1.5 },
      { id:'B',  tipo:'camara', cx:18, cy:0, cz:0, hw:6, hh:4, hl:6 },
      { id:'T2', tipo:'tunel',  cx:27, cy:0, cz:0, hw:3, hh:1.5, hl:1.5 },
      { id:'C',  tipo:'camara', cx:36, cy:0, cz:0, hw:6, hh:4, hl:6 }
    ],
    bolsoes: [ { id:'BA1', tipo:'natural', cx:18, cy:3, cz:0, hw:4, hh:1, hl:4, ySuperficie:2.5 } ]
  };
}
// ===== [CS3.1] PROBABILIDADE GEOLÓGICA DE ENTRADA SUBMERSA (funções PURAS + amostrador) =====
// Nenhum sistema chama isso ainda (inerte). Núcleo puro `calcularProbabilidadeGeologicaCS(sinais)`
// não lê o mundo: recebe sinais normalizados e devolve probabilidades — testável em Node.
// `coletarSinaisGeologicosCS(x,z)` lê o mundo (bioma, altura NATURAL sem escavação, lagos).
// Regra do prompt: "a maioria das poças deve permanecer apenas poça" → P(entrada|poça) ≤ 0,25.
const CS_ENTRADA_COND_MAX = 0.25;      // teto de P(entrada | poça) na geologia ideal
const CS_PASSO_AMOSTRA_INCLINACAO = 3; // unidades do mundo
const CS_RAIO_DEPRESSAO = 6;           // anel para medir depressão
const CS_RAIO_AGUA_PROXIMA = 10;       // anel para medir água vizinha
const CS_CELULA_SORTEIO = 4;           // sorteio determinístico por célula de 4x4 unidades
const CS_FATOR_SOLO_POCA = { argila:1, terra:0.7, rocha:0.5, areia:0.4, neve:0.3 };
function _csClamp01(v){ return v < 0 ? 0 : (v > 1 ? 1 : v); }
//<<< FIM DO TRECHO ORIGINAL 27
//>>> TRECHO ORIGINAL 28
const CS_NAT_TIPOS = ['depressao', 'nascente', 'rocha_fraturada'];
const CS_NAT_SAL_DESEMPATE = 20;      // sal do hash (CS3.1 usa 1,2,3; CS12.1 usa 100+)
const CS_NAT_MARGEM_DESEMPATE = 0.08; // tipos a menos que isto do melhor entram no desempate
const CS_NAT_APARENCIA = {
  depressao:       { nome: 'Depressão alagada',  raioPoca: 1.9, examinar: 'A água se acumula numa bacia e desce devagar por baixo da terra.', sequencia: 'A água gira no fundo da bacia e some pela terra fofa...' },
  nascente:        { nome: 'Nascente escondida', raioPoca: 1.3, examinar: 'A água brota e some de novo: há um caminho por baixo daqui.',      sequencia: 'A água borbulha, foge para o lado e abre um veio no chão...' },
  rocha_fraturada: { nome: 'Rocha fraturada',    raioPoca: 1.1, examinar: 'A água escorre para dentro de uma fenda estreita na rocha.',        sequencia: 'A água corre pela fissura e alarga a fenda...' }
};
//<<< FIM DO TRECHO ORIGINAL 28
//>>> TRECHO ORIGINAL 29
const CS_VERSAO_DNA = 1;
const CS_ESTRUTURAS_DNA = ['camaras', 'labirinto', 'vertical', 'tuneis_longos', 'floresta_submersa'];
const CS_ESPECIES_DNA = ['peixe_lanterna', 'peixe_cristal', 'piranha_coral', 'agua_viva', 'caranguejo_cristal', 'engolidor_bolhas', 'serpente_corrente', 'guardiao_abismo'];
const CS_CHAVES_RECOMPENSA = ['cristais', 'conchas', 'fragmentos', 'materiais', 'baus', 'raros'];
const CS_MAX_SEMENTES_VISITA = 30;
function _csArred(v, casas){ const f = Math.pow(10, casas || 2); return Math.round(v * f) / f; }
// Classe geológica (insumo do tema na CS4.2). Pura.
function classificarGeologiaCS(s){
  if(!s) return 'comum';
  if((s.montanha || 0) >= 0.6 || s.solo === 'rocha') return 'montanhosa';
  if((s.rocha || 0) >= 0.55) return 'rochosa';
  if(s.solo === 'areia' && (s.aguaProxima || 0) >= 0.2) return 'costeira';
  if((s.umidade || 0) >= 0.35 || (s.aguaProxima || 0) >= 0.4) return 'umida';
  return 'comum';
}
//<<< FIM DO TRECHO ORIGINAL 29
//>>> TRECHO ORIGINAL 30
const CS_TEMAS_SUBMERSA = ['rochosa', 'vulcanica', 'floresta', 'costeira', 'cristalina'];
const CS_RAIO_REGIAO_TEMATICA = 90; // ASSUMIDO: raio de influência (unid.) das zonas Vulcão/Gelo/Cristal em volta do ponto da zona
const PERFIS_TEMA_SUBMERSA_CS = {
  rochosa:    { baseC2:'natural',  fundo:0x17607a, fog:0x2a86a3, fogDens:0.022, luzAmbCor:0xcfeaff, luzAmbInt:0.80, hemiCeu:0x9fd8ff, hemiChao:0x5a5f80, hemiInt:0.65,
                aguaCor:0x3aa0c8, temperaturaAgua:'fria',   multLarguraTunel:0.8, correnteBase:0.25,
                elementos:['cristais','paredes_rochosas','tuneis_estreitos'],
                viesRecompensas:{ cristais:1.5, fragmentos:1.3 }, afinidadeEspecies:['peixe_cristal','caranguejo_cristal'] },
  vulcanica:  { baseC2:'vulcanica', fundo:0x2a5a66, fog:0x3f8a86, fogDens:0.024, luzAmbCor:0xffe2c0, luzAmbInt:0.85, hemiCeu:0xffc27a, hemiChao:0xd84a2a, hemiInt:0.70,
                aguaCor:0x4fc0a8, temperaturaAgua:'quente', multLarguraTunel:1.0, correnteBase:0.35,
                elementos:['vapor','cristais_vulcanicos','fontes_termais'],
                viesRecompensas:{ fragmentos:1.5, raros:1.2 }, afinidadeEspecies:['piranha_coral','serpente_corrente'] },
  floresta:   { baseC2:'umida',    fundo:0x0f6a60, fog:0x2a9a7a, fogDens:0.026, luzAmbCor:0xd8ffd0, luzAmbInt:0.80, hemiCeu:0x8fffb0, hemiChao:0x2f6a4a, hemiInt:0.70,
                aguaCor:0x2fb08a, temperaturaAgua:'morna',  multLarguraTunel:1.2, correnteBase:0.15,
                elementos:['raizes','plantas_aquaticas','vegetacao_gigante'],
                viesRecompensas:{ materiais:1.5, baus:1.2 }, afinidadeEspecies:['peixe_lanterna','engolidor_bolhas'] },
  costeira:   { baseC2:'umida',    fundo:0x0d75a0, fog:0x2aa8d0, fogDens:0.016, luzAmbCor:0xe8fbff, luzAmbInt:0.95, hemiCeu:0x8feaff, hemiChao:0xffb38a, hemiInt:0.70,
                aguaCor:0x3ad0e8, temperaturaAgua:'morna',  multLarguraTunel:1.1, correnteBase:0.55,
                elementos:['corais','conchas','fauna_marinha','correntes'],
                viesRecompensas:{ conchas:1.6, baus:1.1 }, afinidadeEspecies:['agua_viva','caranguejo_cristal','serpente_corrente'] },
  cristalina: { baseC2:'profunda', fundo:0x2a4a9a, fog:0x5a6ad0, fogDens:0.020, luzAmbCor:0xf0e0ff, luzAmbInt:0.95, hemiCeu:0xc09fff, hemiChao:0x4fd8ff, hemiInt:0.80,
                aguaCor:0x7aa8ff, temperaturaAgua:'fria',   multLarguraTunel:0.9, correnteBase:0.10,
                elementos:['cristais_luminosos','reflexos','peixes_brilhantes','cores_vivas'],
                viesRecompensas:{ cristais:1.6, raros:1.4 }, afinidadeEspecies:['peixe_cristal','peixe_lanterna'] }
};
//<<< FIM DO TRECHO ORIGINAL 30
//>>> TRECHO ORIGINAL 31
const CS_BOLSAO_TODA_CAMARA = true;
const CS_DIRS_GRAFO = [[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,-1,0],[0,1,0]]; // (i,j,k): j = nível vertical (j<0 = mais fundo)
const CS_MODULOS_POR_ESTRUTURA = { labirinto: ['labirinto', 'rotas_alternativas'], vertical: ['camara_vertical', 'sequencia_bolhas'],
  tuneis_longos: ['correnteza', 'obstaculos_moveis'], floresta_submersa: ['floresta_submersa', 'baixa_visibilidade'], camaras: ['portoes_coral', 'cardume_guia'] };
const CS_MODULOS_POR_TEMA = { costeira: ['correnteza', 'portoes_coral'], vulcanica: ['obstaculos_moveis', 'area_predadores'], floresta: ['floresta_submersa', 'baixa_visibilidade'],
  rochosa: ['labirinto', 'camara_vertical'], cristalina: ['cardume_guia', 'sequencia_bolhas'] };
const CS_SAIDA_POR_TEMA = { costeira: 'costa', rochosa: 'abertura_montanha', floresta: 'nascente', vulcanica: 'nascente', cristalina: 'lago_subterraneo' };
function _csEscolhaPonderada(itens, pesos, rng){
  let soma = 0; for(let i = 0; i < itens.length; i++) soma += Math.max(0, pesos[i]);
  if(!(soma > 0)) return itens[Math.floor(rng() * itens.length)];
  let alvo = rng() * soma;
  for(let i = 0; i < itens.length; i++){ alvo -= Math.max(0, pesos[i]); if(alvo <= 0) return itens[i]; }
  return itens[itens.length - 1];
}
function _csTemEspecie(dna, id){ return !!(dna && Array.isArray(dna.especies) && dna.especies.indexOf(id) >= 0); }
//<<< FIM DO TRECHO ORIGINAL 31
//>>> TRECHO ORIGINAL 32
function _csObjetivosDe(obj){ return obj.tipo === 'missao_hibrida' ? obj.secundarios : [obj.tipo]; }
// ---- Papéis da trilha principal (prompt seção 12) ----
function montarPapeisSubmersaCS(nExtras, temGuardiao){
  const A = Math.ceil(nExtras / 2), B = nExtras - A, papeis = ['entrada', 'exploracao'];
  for(let i = 0; i < A; i++) papeis.push('area');
  papeis.push('bolsao1', 'desafio1');
  for(let i = 0; i < B; i++) papeis.push('area');
  papeis.push('bolsao2', 'profundo', 'principal');
  if(temGuardiao) papeis.push('guardiao');
  papeis.push('saida');
  return papeis;
}
const _csChave = (c) => c.i + ',' + c.j + ',' + c.k;
//<<< FIM DO TRECHO ORIGINAL 32
//>>> TRECHO ORIGINAL 33
function _csDadosDoGrafo(no, L){
  return { cx: no.i * L.stepXZ, cy: no.j * L.stepY, cz: no.k * L.stepXZ };
}
// Bolsão dentro da câmara do nó (topo da câmara; nunca fora dela). espessura = altura do ar acima da superfície.
function _csCriarBolsao(no, tipo, cam){
  const espBase = { natural: 1.4, camara_inundada: 2.6, fissura_bolhas: 1.0, planta_bolhas: 1.0, criatura_bolhas: 1.2, camara_seguranca: 2.0 }[tipo] || 1.4;
  const esp = Math.min(espBase, cam.hh * 0.55);
  const alturaCaixa = esp + 0.4, hhB = alturaCaixa / 2, topo = cam.cy + cam.hh;
  const frac = { natural: 0.6, camara_inundada: 0.85, camara_seguranca: 0.5 }[tipo];
  const hwB = frac ? cam.hw * frac : Math.min(cam.hw * 0.85, { fissura_bolhas: 1.6, planta_bolhas: 1.6, criatura_bolhas: 2.2 }[tipo] || 1.6);
  const hlB = frac ? cam.hl * frac : Math.min(cam.hl * 0.85, { fissura_bolhas: 1.6, planta_bolhas: 1.6, criatura_bolhas: 2.2 }[tipo] || 1.6);
  return { id: 'B' + no.id.slice(1), tipo, no: no.id, cx: cam.cx, cy: topo - hhB, cz: cam.cz, hw: hwB, hh: hhB, hl: hlB, ySuperficie: topo - esp };
}
// Constrói UMA tentativa completa (grafo + geometria). `tentativa` altera só o sal da semente da visita.
const CS_ABISMO_ESC = (function(){ if(/[?&]abismoV375=off/.test(location.search)) return 1; const m = /[?&]abismoEsc=([0-9.]+)/.exec(location.search); const v = m ? parseFloat(m[1]) : 1.3; return (v >= 1 && v <= 2) ? v : 1.3; })();
function _csLayoutAbismoV375(L){ if(!(CS_ABISMO_ESC > 1)) return L; return Object.assign({}, L, { stepXZ: Math.min(64, L.stepXZ * CS_ABISMO_ESC), hMin: L.hMin * CS_ABISMO_ESC, hMax: L.hMax * CS_ABISMO_ESC }); }
//<<< FIM DO TRECHO ORIGINAL 33
//>>> TRECHO ORIGINAL 34
const ESTADOS_NADO_CS = Object.freeze({
  IDLE:'SWIM_IDLE', FORWARD:'SWIM_FORWARD', FAST:'SWIM_FAST', UP:'SWIM_UP', DOWN:'SWIM_DOWN',
  TURN:'SWIM_TURN', HIT:'SWIM_HIT', DASH:'SWIM_DASH', LOW_OXYGEN:'SWIM_LOW_OXYGEN', EMERGE:'SWIM_EMERGE'
});
// Todas as grandezas são configuráveis (prompt seção 21): passe `cfg` parcial em `criarNadadorCS`.
const CFG_NADO_CS_PADRAO = Object.freeze({
  velMax: 5.0,          // u/s de nado normal (bate com CS_ALCANCE_OXIGENIO = 75 ≈ 5 u/s × 15 s)
  fatorRapido: 1.6,     // "acelerar": velMax × fatorRapido
  velVertical: 3.2,     // u/s subindo/descendo
  velDash: 12.0,        // u/s durante a investida
  duracaoDash: 0.35,    // s
  recargaDash: 1.4,     // s entre investidas
  aceleracao: 9.0,      // u/s² ao ganhar velocidade (maior = mais ágil)
  desaceleracao: 3.5,   // u/s² ao soltar o comando (menor = desliza mais — a inércia da seção 21)
  velGiro: 2.6,         // rad/s
  fatorBaixoOxigenio: 0.8, // multiplicador de velocidade com oxigênio baixo (sem punir demais)
  duracaoImpacto: 0.45, // s sem controle após SWIM_HIT
  duracaoEmergir: 0.5,  // s de SWIM_EMERGE ao chegar ao ar de um bolsão
  raio: null            // null = RAIO_AVATAR_SUBMERSA (CS2.3)
});
function normalizarCfgNadoCS(parcial){
  const c = Object.assign({}, CFG_NADO_CS_PADRAO), p = parcial || {};
  Object.keys(CFG_NADO_CS_PADRAO).forEach(k => {
    if(k === 'raio'){ if(typeof p.raio === 'number' && p.raio > 0) c.raio = p.raio; return; }
    if(typeof p[k] === 'number' && isFinite(p[k]) && p[k] >= 0) c[k] = p[k];
  });
  c.velMax = Math.max(0.1, c.velMax); c.aceleracao = Math.max(0.1, c.aceleracao); c.desaceleracao = Math.max(0.1, c.desaceleracao);
  return c;
}
// Cria um nadador. `cfg` parcial opcional (por espécie/NPC). Reutilizável por qualquer entidade.
function criarNadadorCS(pos, yaw, cfg){
  const p = pos || {};
  return {
    x: +p.x || 0, y: +p.y || 0, z: +p.z || 0,
    vx: 0, vy: 0, vz: 0,          // velocidade PRÓPRIA (inércia); sem corrente
    yaw: +yaw || 0,
    estado: ESTADOS_NADO_CS.IDLE,
    tDash: 0, recargaDash: 0, tImpacto: 0, tEmergir: 0,
    noAr: false, bateu: false, velocidadeFinal: 0,
    cfg: normalizarCfgNadoCS(cfg)
  };
}
function _csDifAngulo(a, b){ let d = (b - a) % (Math.PI * 2); if(d > Math.PI) d -= Math.PI * 2; if(d < -Math.PI) d += Math.PI * 2; return d; }
function _csAproximar(v, alvo, passo){ return v < alvo ? Math.min(alvo, v + passo) : Math.max(alvo, v - passo); }
// Empurrão (dano, criatura, explosão): perde o controle por `duracaoImpacto` e é lançado em `dir` (x,y,z) × `forca` u/s.
function aplicarImpactoNadadorCS(n, dir, forca){
  if(!n) return;
  const d = dir || { x: 0, y: 0, z: 0 }, m = Math.hypot(d.x || 0, d.y || 0, d.z || 0) || 1, f = +forca || 0;
  n.vx += (d.x || 0) / m * f; n.vy += (d.y || 0) / m * f; n.vz += (d.z || 0) / m * f;
  n.tImpacto = n.cfg.duracaoImpacto; n.tDash = 0;
}
//<<< FIM DO TRECHO ORIGINAL 34
//>>> TRECHO ORIGINAL 35
const CS_CORRENTE_TIPOS = ['fraca', 'media', 'forte', 'vertical', 'circular', 'turbulenta'];
const CS_CORRENTE_VEL = Object.freeze({ fraca: 0.8, media: 2.0, forte: 3.6, vertical: 1.6, circular: 2.0, turbulenta: 2.6 }); // u/s (nado normal = 5, rápido = 8)
const CS_CORRENTE_MAX = 4.5;      // teto do módulo do vetor final (somando volumes sobrepostos)
const CS_CORRENTE_AVISO = 4;      // u de "zona de aviso" a montante (corrente cresce gradualmente: seção 5)
const CS_CORRENTE_PISO_RAMPA = 0.15; // fração da força no início da rampa
// Vetor de corrente de UM volume no ponto (x,y,z) no instante `t` (s). Retorna {x,y,z} (0 fora do volume).
function correnteDoVolumeCS(v, x, y, z, t){
  if(!v || Math.abs(x - v.cx) > v.hw || Math.abs(y - v.cy) > v.hh || Math.abs(z - v.cz) > v.hl) return { x: 0, y: 0, z: 0 };
  const F = v.forca || 0;
  if(v.tipo === 'vertical') return { x: 0, y: (v.sinal || 1) * F, z: 0 };
  if(v.tipo === 'circular'){
    const dx = x - v.cx, dz = z - v.cz, r = Math.hypot(dx, dz), R = Math.min(v.hw, v.hl);
    if(r >= R) return { x: 0, y: 0, z: 0 };
    const k = Math.min(1, r / (0.35 * R)) * Math.min(1, (1 - r / R) / 0.3); // 0 no eixo (sem singularidade) e 0 na borda
    const s = (v.sinal || 1) * F * k / (r || 1);
    return { x: dz * s, y: 0, z: -dx * s };
  }
  // direcionais (fraca/media/forte/turbulenta): dir × força × rampa (0,15→1 ao longo do fluxo = "cresce gradualmente")
  const d = v.dir || { x: 0, y: 0, z: 0 };
  let f = 1;
  if(v.perfil === 'rampa' && v.compr > 0){
    const p = ((x - v.inicio.x) * d.x + (y - v.inicio.y) * d.y + (z - v.inicio.z) * d.z) / v.compr;
    f = CS_CORRENTE_PISO_RAMPA + (1 - CS_CORRENTE_PISO_RAMPA) * Math.max(0, Math.min(1, p));
  }
  if(v.tipo === 'turbulenta'){
    const ph = v.fase || 0, tt = +t || 0;
    const nx = Math.sin(1.7 * tt + ph + 0.31 * x), ny = 0.5 * Math.sin(2.3 * tt + ph * 1.3 + 0.27 * y), nz = Math.cos(1.3 * tt + ph * 0.7 + 0.29 * z);
    return { x: (d.x * 0.6 + nx * 0.8) * F * f, y: (d.y * 0.6 + ny * 0.8) * F * f, z: (d.z * 0.6 + nz * 0.8) * F * f };
  }
  return { x: d.x * F * f, y: d.y * F * f, z: d.z * F * f };
}
//<<< FIM DO TRECHO ORIGINAL 35
//>>> TRECHO ORIGINAL 36
function _csDistanciasAteSaida(dados){
  const g = dados.grafo, adj = {}, dist = {};
  g.arestas.forEach(function(e){ (adj[e.a] = adj[e.a] || []).push(e.b); (adj[e.b] = adj[e.b] || []).push(e.a); });
  const sai = (dados.saidas || []).find(s => s.principal) || (dados.saidas || [])[0];
  if(!sai) return dist;
  dist[sai.no] = 0; const fila = [sai.no];
  while(fila.length){ const c = fila.shift(); (adj[c] || []).forEach(function(v){ if(!(v in dist)){ dist[v] = dist[c] + 1; fila.push(v); } }); }
  return dist;
}
//<<< FIM DO TRECHO ORIGINAL 36
//>>> TRECHO ORIGINAL 37
const CS_MAX_TENTATIVAS_CAVERNA = 6;
const CS_MARGEM_ALCANCE_OXIGENIO = 0.95; // usa no máx. 95% do alcance de nado de um tanque cheio
function _csDistNos(dados){ // Dijkstra sobre o grafo (peso = distância entre centros); arestas ocultas contam
  const nos = {}; dados.grafo.nos.forEach(function(n){ nos[n.id] = n; });
  const adj = {}; dados.grafo.arestas.forEach(function(e){
    const a = nos[e.a], b = nos[e.b]; if(!a || !b) return;
    const w = Math.hypot(a.cx - b.cx, a.cy - b.cy, a.cz - b.cz);
    (adj[e.a] = adj[e.a] || []).push([e.b, w]); (adj[e.b] = adj[e.b] || []).push([e.a, w]);
  });
  return { nos: nos, adj: adj };
}
function _csDijkstra(g, origens){
  const d = {}; Object.keys(g.nos).forEach(function(k){ d[k] = Infinity; });
  const fila = []; origens.forEach(function(o){ d[o] = 0; fila.push(o); });
  while(fila.length){
    fila.sort(function(a, b){ return d[a] - d[b]; }); const u = fila.shift();
    (g.adj[u] || []).forEach(function(p){ if(d[u] + p[1] < d[p[0]]){ d[p[0]] = d[u] + p[1]; fila.push(p[0]); } });
  }
  return d;
}
// Pontos de checkpoint candidatos (a CS14 grava): entrada, câmaras de segurança, alvo de NPC, saída.
function pontosCheckpointCS(dados){
  const p = [{ tipo: 'entrada', no: 'N0' }];
  (dados.bolsoes || []).forEach(function(b){ if(b.tipo === 'camara_seguranca') p.push({ tipo: 'camara_seguranca', no: b.no, bolsao: b.id }); });
  // Área profunda (papel 'profundo', sempre com bolsão pela CS4.3) = checkpoint "área profunda" do prompt item 50,
  // mesmo quando o tipo sorteado do bolsão não é 'camara_seguranca'.
  ((dados.grafo && dados.grafo.nos) || []).forEach(function(n){ if(n.papel === 'profundo' && n.bolsao) p.push({ tipo: 'area_profunda', no: n.id }); });
  ((dados.objetivo && dados.objetivo.alvos) || []).forEach(function(a){ if(a.tipo === 'resgatar_npc') p.push({ tipo: 'npc_encontrado', no: a.no }); });
  (dados.saidas || []).forEach(function(s){ p.push({ tipo: 'saida', no: s.no }); });
  return p;
}
//<<< FIM DO TRECHO ORIGINAL 37
//>>> TRECHO ORIGINAL 38
const CS_NAV_FATOR_MIN = 0.7;        // menor multiplicador de custo (a favor da corrente) → heurística admissível
const CS_NAV_TOL_INTERMEDIARIO = 1.2; // u: distância p/ considerar o waypoint intermediário alcançado
const CS_NAV_TOL_FINAL = 0.7;
function _csChaveAresta(a, b){ return a < b ? a + '|' + b : b + '|' + a; }
// Grafo de navegação: nós com posição e bolsão; arestas com peso geométrico. Só leitura de `dados`.
function criarGrafoNavegacaoCS(dados){
  const g = { nos: {}, adj: {}, arestas: {}, refis: [], entrada: 'N0', saidas: [] };
  if(!dados || !dados.grafo || !Array.isArray(dados.grafo.nos)) return g;
  dados.grafo.nos.forEach(function(n){
    const b = n.bolsao ? (dados.bolsoes || []).find(function(x){ return x.no === n.id; }) : null;
    g.nos[n.id] = { id: n.id, x: n.cx, y: n.cy, z: n.cz, papel: n.papel, oculto: !!n.oculto, bolsaoId: b ? b.id : null,
                    ar: b ? { x: b.cx, y: b.ySuperficie + 0.05, z: b.cz } : null };
    g.adj[n.id] = [];
    if(b) g.refis.push(n.id);
  });
  dados.grafo.arestas.forEach(function(e){
    const A = g.nos[e.a], B = g.nos[e.b]; if(!A || !B) return;
    const w = Math.hypot(A.x - B.x, A.y - B.y, A.z - B.z), k = _csChaveAresta(e.a, e.b);
    g.arestas[k] = { a: e.a, b: e.b, w: w, oculta: !!e.oculta, laco: !!e.laco, correnteza: e.correnteza || null, tunelId: e.tunelId };
    g.adj[e.a].push({ para: e.b, k: k }); g.adj[e.b].push({ para: e.a, k: k });
  });
  g.saidas = (dados.saidas || []).map(function(s){ return s.no; });
  return g;
}
//<<< FIM DO TRECHO ORIGINAL 38
//>>> TRECHO ORIGINAL 39
const CS_ESTADOS_MISSAO_NPC = ['preso', 'resgatado', 'seguindo', 'em_seguranca', 'em_perigo', 'concluida', 'falhou'];
// ASSUMIDOS (calibrar no playtest): NPC é um pouco mais lento que o avatar (4,2 × 1,4 acelerando = 5,9 u/s) e gasta 55% do ar
// (≈ 27 s de ar; as cavernas são projetadas para o avatar — 15 s a 5 u/s — e o NPC nada mais devagar e sobe mais devagar, então precisa
// de mais ar para o MESMO trecho); janela de emergência de 4 s (o jogador tem tempo de ajudar).
const CS_NPC_CFG_NADO = Object.freeze({ velMax: 4.2, fatorRapido: 1.4, velVertical: 3.0, velDash: 8, aceleracao: 6, desaceleracao: 5, velGiro: 2.2, fatorBaixoOxigenio: 0.85 });
const CS_NPC_CFG_OXIGENIO = Object.freeze({ consumoMult: 0.55, janela: 4.0 });
const CS_NPC_MARGEM_ALCANCE = 0.95;  // só conta com 95% do ar restante
const CS_NPC_INEFICIENCIA = 1.25;    // o nado real leva ~25% mais que o ideal (inércia, curvas, subida) — planeja com isso
const CS_NPC_FOLGA_ESPERA = 5;       // s: parado na água, sai para o ar quando o ar restante ≤ tempo até o bolsão + isto
const CS_NPC_FOLGA_VOLTA = 2;        // s: para ir até o jogador o ar precisa cobrir ida + VOLTA ao bolsão mais próximo dele + isto
const CS_NPC_ANTECEDENCIA = 2.5;     // s: com o último bolsão alcançável a menos disso, comete-se a reabastecer nele
const CS_NPC_RECUPERA_ATE = 0.98;    // fração do máximo: em ar, só volta a nadar depois de respirar quase até o cheio (~3 s)
const CS_NPC_REPLAN = 0.6;           // s entre reavaliações
const CS_NPC_DIST_ESPERA = 3.4;      // u: perto do jogador com linha livre = espera (não fica colado)
const CS_NPC_MOVEU_ALVO = 2.5;       // u: quanto o jogador precisa andar para replanejar a rota de seguir
function cfgNpcNadoCS(parcial){ return Object.assign({}, CS_NPC_CFG_NADO, parcial || {}); }
//<<< FIM DO TRECHO ORIGINAL 39
//>>> TRECHO ORIGINAL 40
function resgatarNpcSubmersoCS(npc){ if(npc && npc.estadoMissao === 'preso'){ npc.estadoMissao = 'resgatado'; npc.ordem = 'seguir'; return true; } return false; }
function comandarNpcSubmersoCS(npc, ordem){
  if(!npc || ['ficar', 'seguir', 'saida'].indexOf(ordem) < 0) return false;
  npc.ordem = ordem; npc.seguidor = null; npc.replanT = 0;
  if(ordem === 'seguir' && npc.estadoMissao === 'em_seguranca') npc.estadoMissao = 'seguindo';
  return true;
}
// Bloqueios (a CS6.2/CS9 chamam: engolidor de bolhas, criatura na passagem…): o NPC replaneja na hora.
function bloquearBolsaoNpcCS(npc, noId){ if(npc.bloqueio.bolsoesBloqueados.indexOf(noId) < 0){ npc.bloqueio.bolsoesBloqueados.push(noId); npc.versaoBloqueio++; } }
function liberarBolsaoNpcCS(npc, noId){ const i = npc.bloqueio.bolsoesBloqueados.indexOf(noId); if(i >= 0){ npc.bloqueio.bolsoesBloqueados.splice(i, 1); npc.versaoBloqueio++; } }
function bloquearNoNpcCS(npc, noId, sim){
  const l = npc.bloqueio.evitarNos, i = l.indexOf(noId);
  if(sim && i < 0){ l.push(noId); npc.versaoBloqueio++; } else if(!sim && i >= 0){ l.splice(i, 1); npc.versaoBloqueio++; }
}
//<<< FIM DO TRECHO ORIGINAL 40
//>>> TRECHO ORIGINAL 41
function segundosDeArNpcCS(npc){ return npc.oxigenio.valor / npc.oxigenio.cfg.consumo; }
function tempoEntrePontosNpcCS(a, b, cfgNado){ return Math.hypot(b.x - a.x, b.z - a.z) / cfgNado.velMax + Math.abs(b.y - a.y) / cfgNado.velVertical; }
// Tempo de nado ao longo de uma rota do grafo; `ateAr` soma a subida do centro do nó até a linha d'água do bolsão.
function tempoRotaNpcCS(g, rota, cfgNado, ateAr){
  if(!rota || !rota.ok) return Infinity;
  let t = 0;
  for(let i = 1; i < rota.nos.length; i++) t += tempoEntrePontosNpcCS(g.nos[rota.nos[i - 1]], g.nos[rota.nos[i]], cfgNado);
  const ult = g.nos[rota.nos[rota.nos.length - 1]];
  if(ateAr && ult && ult.ar) t += tempoEntrePontosNpcCS(ult, ult.ar, cfgNado);
  return t;
}
//<<< FIM DO TRECHO ORIGINAL 41
//>>> TRECHO ORIGINAL 42
const CS_BOLSAO_INTERMITENTE = { planta_bolhas: { periodo: [16, 26], fracao: [0.55, 0.75] }, criatura_bolhas: { periodo: [22, 34], fracao: [0.7, 0.88] } };   // ASSUMIDO (s / fração aberta)
const CS_BOLSAO_AVISO = 2;              // s de aviso antes de fechar/abrir (HUD/bolhas piscando)
const CS_BOLSAO_FOLGA_CHEGADA = 3;      // s: o NPC só conta com bolsão intermitente aberto na chegada E 3 s depois
const CS_BOLSAO_ROTA_FATOR = 1.4;       // reta × 1,4 ≈ distância real de nado (estimativa de chegada do NPC)
const CS_BLOQUEIO_FRACAO_ALCANCE = 0.75; // ASSUMIDO: um bloqueio nunca leva o pior nó para além de 75% do alcance de um tanque cheio (≈ ineficiência de 1,25 do nado real)... a não ser que a caverna JÁ seja mais dura que isso sem bloqueio (visitas altas): aí o bloqueio não a torna pior
const CS_BLOQUEIO_DURACAO = 25;         // s (padrão de um bloqueio)
const CS_BLOQUEIO_MODULO_MAX = 90;      // s: o módulo `bolsoes_bloqueados` solta sozinho (até a CS9.4 existir a criatura que libera)
const CS_EVENTO_BOLSAO_VISITA_MIN = 3;  // evento emergente só a partir da 3ª visita
const CS_EVENTO_BOLSAO_INTERVALO = [60, 150];
const CS_EVENTO_BOLSAO_DURACAO = [18, 35];
function _csHashStr(s){ let h = 2166136261 >>> 0; for(let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; }
//<<< FIM DO TRECHO ORIGINAL 42
//>>> TRECHO ORIGINAL 43
function _csBolqueadoEmItem(it, t){ for(let i = 0; i < it.bloqueios.length; i++) if(it.bloqueios[i].ate > t) return it.bloqueios[i]; return null; }
// Estado do bolsão no instante t: disponível? por quê? em quantos segundos muda o ciclo?
function _csBolsaoEstadoEm(it, t){
  const bloq = _csBolqueadoEmItem(it, t); let ativo = true, segAte = Infinity;
  if(it.dinamico){
    let ph = ((t / it.periodo) + it.fase) % 1; if(ph < 0) ph += 1;
    ativo = ph < it.fracao; segAte = (ativo ? (it.fracao - ph) : (1 - ph)) * it.periodo;
  }
  return { disponivel: !bloq && ativo, motivo: bloq ? 'bloqueado' : (ativo ? 'ok' : 'murcho'), bloqueio: bloq ? bloq.motivo : null, ciclo: ativo, segAte: segAte };
}
//<<< FIM DO TRECHO ORIGINAL 43
//>>> TRECHO ORIGINAL 44
function liberarBolsaoCS(estado, id, motivo){
  const it = estado && estado.itens && estado.itens[id]; if(!it) return 0;
  const antes = it.bloqueios.length;
  it.bloqueios = it.bloqueios.filter(function(b){ return motivo != null && b.motivo !== motivo; });
  if(it.bloqueios.length !== antes) estado.mudancas++;
  return antes - it.bloqueios.length;
}
// Nós cujo bolsão contém (ou está a ≤2 u de) alguma das posições {x,y,z}: passe em `protegerNos` para um evento/criatura NÃO tirar o ar de quem
// está respirando naquele exato momento (jogador e NPC).
function nosDeBolsoesOcupadosCS(estado, dados, posicoes){
  const r = [];
  (posicoes || []).forEach(function(p){
    if(!p) return;
    estado.ordem.forEach(function(id){
      const b = ((dados && dados.bolsoes) || []).find(function(x){ return x.id === id; }); if(!b) return;
      if(Math.abs(p.x - b.cx) <= b.hw + 2 && Math.abs(p.z - b.cz) <= b.hl + 2 && p.y >= b.ySuperficie - 2 && p.y <= b.cy + b.hh + 2 && r.indexOf(b.no) < 0) r.push(b.no);
    });
  });
  return r;
}
//<<< FIM DO TRECHO ORIGINAL 44
//>>> TRECHO ORIGINAL 45
const CS_CARDUME_ESPECIES = Object.freeze({   // ASSUMIDO (calibrar no playtest): tamanho do grupo, velocidade (u/s), espalhamento (u), luz própria, faixa de altura (0=piso, 1=teto)
  peixe_lanterna: Object.freeze({ n: [10, 18], vel: [1.1, 1.8], esp: [0.9, 1.5], luz: true,  yPref: [0.35, 0.75] }),
  peixe_cristal:  Object.freeze({ n: [8, 14],  vel: [0.9, 1.5], esp: [0.8, 1.3], luz: false, yPref: [0.25, 0.70] }),
  peixe_comum:    Object.freeze({ n: [10, 20], vel: [1.2, 2.1], esp: [1.0, 1.7], luz: false, yPref: [0.20, 0.80] })   // só quando o DNA não traz espécie de cardume
});
const CS_CARDUME_PAPEIS = ['ambiente', 'segue_corrente'];   // 'guia' e 'ilumina' entram na CS9.1b
const CS_CARDUME_MAX = 6;               // cardumes por caverna (prompt seção 57: poucos ativos)
const CS_CARDUME_MAX_PEIXES = 90;       // teto duro de peixes visuais somados
const CS_CARDUME_RAIO_COLISAO = 0.5;    // u: raio do líder no volume
const CS_CARDUME_MARGEM_TUNEL = 0.35;   // u: folga entre a borda do grupo e a parede do túnel
const CS_CARDUME_DIST_ATIVA = 55;       // u: mais longe que isto do jogador, atualiza só em passo grosso (IA por proximidade)
const CS_CARDUME_PASSO_LONGE = 0.5;     // s
const CS_CARDUME_PASSO_MAX = 0.25;      // s: maior passo de integração (evita atravessar parede em quadro lento)
const CS_CARDUME_ACEL = 2.2;            // u/s²
const CS_CARDUME_GIRO = 1.6;            // rad/s
const CS_CARDUME_ARRASTO_CORRENTE = 0.6;// fração da corrente que carrega um cardume 'ambiente'
const CS_CARDUME_CHANCE_LOCAL = 0.3;    // chance de vagar dentro da câmara em vez de trocar de câmara
const CS_CARDUME_TOL_WP = 1.4;          // u: tolerância de waypoint intermediário
const CS_CARDUME_TOL_FIM = 1.2;         // u: tolerância do último waypoint
const CS_CARDUME_TEMPO_PRESO = 2.5;     // s sem progresso → novo destino
function _csCardumeEspecies(dna){
  const l = (dna && Array.isArray(dna.especies)) ? dna.especies.filter(function(e){ return e !== 'peixe_comum' && !!CS_CARDUME_ESPECIES[e]; }) : [];
  return l.length ? l : ['peixe_comum'];
}
function _csCardumeSorteio(a, rng){ return a[0] + (a[1] - a[0]) * rng(); }
//<<< FIM DO TRECHO ORIGINAL 45
//>>> TRECHO ORIGINAL 46
const CS_CARDUME_RAIO_MEDO = 9;         // u: distância em que uma ameaça assusta (ameaca.raio sobrescreve)
const CS_CARDUME_FATOR_CALMA = 1.5;     // só deixa de fugir quando a ameaça passa de raio × 1,5
const CS_CARDUME_TEMPO_CALMA = 3;       // s fora do raio de calma → volta ao normal
const CS_CARDUME_MULT_FUGA = 1.7;       // × velocidade de nado durante a fuga
const CS_CARDUME_REPLANO_FUGA = 0.8;    // s: intervalo mínimo entre novos planos de fuga
const CS_GUIA_DIST_ATIVA = 20;          // u: só guia com o jogador a esta distância ou menos
const CS_GUIA_DIST_ESPERA = 9;          // u: jogador mais longe que isto → o guia quase para (espera)
const CS_GUIA_MULT_ESPERA = 0.2;        // × velocidade enquanto espera
const CS_GUIA_MULT_ANDA = 0.9;          // × velocidade enquanto guia com o jogador perto
const CS_GUIA_CHANCE = 0.6;             // chance de cada candidato virar guia
const CS_GUIA_CHANCE_VERDADE = 0.6;     // chance de o guia dizer a verdade
const CS_GUIA_RAIO_CHEGADA = 3;         // u: chegou ao nó-alvo
const CS_GUIA_REPLANO = 5;              // s: nova tentativa quando não há rota segura
const CS_CARDUME_LUZ_MAX = 2;           // pontos de luz simultâneos (pool fixo do consumidor)
const CS_CARDUME_LUZ = Object.freeze({ cor: 0x7fe9ff, intensidade: 0.9, raio: 6 });
//<<< FIM DO TRECHO ORIGINAL 46
//>>> TRECHO ORIGINAL 47
const CS_MALHA_ESTILO = Object.freeze({   // comprimento do peixe (u) + cores. `modelo:true` = geometria final com COR POR VÉRTICE (CS9.2b); `corpo` é só do placeholder (peixe_comum)
  peixe_lanterna: Object.freeze({ comp: 0.34, corpo: 0xffffff, ponta: 0xfff56a, emissivo: 0x404040, emissivoInt: 0.6, modelo: true }),   // CS9.2b: 0,34 u (pequeno)
  peixe_cristal:  Object.freeze({ comp: 0.55, corpo: 0xffffff, ponta: 0xffe14a, emissivo: 0x404040, emissivoInt: 0.6, modelo: true }),   // CS9.2b: 0,55 u (MAIOR que a lanterna, como na especificação)
  peixe_comum:    Object.freeze({ comp: 0.46, corpo: 0xe8a04a, ponta: 0xffe6b0, emissivo: 0x000000, emissivoInt: 0 })
});
const CS_MALHA_DIST_VISIVEL = 75;      // u: cardume mais longe que isto do jogador não é desenhado (o fog já o esconde)
const CS_MALHA_VARIACAO_TAMANHO = 0.15;// ±15% de tamanho por peixe (determinístico, sai da fase do peixe)
const CS_MALHA_COMP_GEO = 1.1;//<<< FIM DO TRECHO ORIGINAL 47
//>>> TRECHO ORIGINAL 48
const CS_CRIATURAS_ESCALA = Object.freeze({ piranha_coral: 0.5, agua_viva: 0.8 });   // ASSUMIDO — calibrar no teste final (piranha ≈0,6 u de comprimento; sino da água-viva ≈1,2 u)
function _csClamp01Seg(x){ x = +x; return (x > 0) ? (x < 1 ? x : 1) : 0; }
function _csSuaveCS(x){ x = _csClamp01Seg(x); return x * x * (3 - 2 * x); }
// ---- PIRANHA: ciclo guarda → telegrafa → investida → mordida → recuo (território, ataque previsível, recuo, retorno) ----
const CS_PIRANHA_CICLO = Object.freeze({ guarda: 3.0, telegrafa: 0.9, investida: 0.3, mordida: 0.3, recuo: 1.5 });   // segundos (6,0 s no total, como no protótipo)
const CS_PIRANHA_FASES = Object.freeze(['guarda', 'telegrafa', 'investida', 'mordida', 'recuo']);
function faseCicloPiranhaCS(f){
  let total = 0; CS_PIRANHA_FASES.forEach(function(n){ total += CS_PIRANHA_CICLO[n]; });
  let t = isFinite(f) ? (((f % total) + total) % total) : 0;
  for(let i = 0; i < CS_PIRANHA_FASES.length; i++){
    const n = CS_PIRANHA_FASES[i], d = CS_PIRANHA_CICLO[n];
    if(t < d) return { fase: n, k: d > 0 ? t / d : 0 };
    t -= d;
  }
  return { fase: 'guarda', k: 0 };
}
// Pose (unidades do modelo, antes da escala): avanco = deslocamento em +z; boca = ângulo da mandíbula (rad); perigosa = só investida/mordida (única hora em que pode causar dano).
function posePiranhaCS(fase, k, t){
  k = _csClamp01Seg(k); t = isFinite(t) ? t : 0;
  let avanco = 0, boca = 0.12, inclina = 0, tremor = 0, s;
  if(fase === 'telegrafa'){ s = _csSuaveCS(k); avanco = -0.28 * s; boca = 0.12 + 0.55 * s; inclina = -0.12 * s; tremor = 0.015 * s; }
  else if(fase === 'investida'){ s = _csSuaveCS(k); avanco = -0.28 + 0.98 * s; boca = 0.67 - 0.6 * s; inclina = -0.12 + 0.12 * s; }
  else if(fase === 'mordida'){ avanco = 0.7; boca = 0.07 + 0.35 * Math.abs(Math.sin(k * 0.3 * 20)); }
  else if(fase === 'recuo'){ s = _csSuaveCS(k); avanco = 0.7 * (1 - s); boca = 0.1; }
  else { fase = 'guarda'; boca = 0.12 + 0.12 * Math.max(0, Math.sin(t * 3)); }
  const ataque = (fase === 'investida' || fase === 'mordida');
  const veloc = ataque ? 14 : (fase === 'telegrafa' ? 10 : 6);
  return { fase: fase, avanco: avanco, boca: boca, inclina: inclina, tremor: tremor, perigosa: ataque,
           veloc: veloc, caudaAmp: ataque ? 0.7 : 0.45, y: Math.sin(t * 2.0) * 0.035, rolar: Math.sin(t * 1.3) * 0.04 };
}
//<<< FIM DO TRECHO ORIGINAL 48
//>>> TRECHO ORIGINAL 49
function aplicarPosePiranhaCS(m, pose, t){
  if(!m || !pose) return false;
  m.criatura.position.set(pose.tremor ? pose.tremor * Math.sin(t * 90) : 0, pose.y, pose.avanco);   // tremor determinístico (sem random)
  m.criatura.rotation.x = pose.inclina; m.criatura.rotation.z = pose.rolar;
  m.mandibula.rotation.x = pose.boca;
  m.cauda.rotation.y = Math.sin(t * pose.veloc) * pose.caudaAmp;
  m.peitorais.forEach(function(p){ p.mesh.rotation.z = p.s * (0.2 + Math.sin(t * (pose.veloc - 0.5) + (p.s > 0 ? 0 : 0.6)) * 0.45); });
  return true;
}
// ---- ÁGUA-VIVA: `perigo` 0..1 (0 = inofensiva neon suave, 1 = perigosa vermelho-neon com zona de perigo). A IA decide o alvo; a transição é gradual (aviso ao jogador). ----
const CS_AGUA_VIVA_RAIO_ZONA = 1.4;        // unidades do modelo (× escala = raio real da zona de perigo) — ASSUMIDO, calibrar
const CS_AGUA_VIVA_TRANSICAO_S = 1.2;//<<< FIM DO TRECHO ORIGINAL 49
//>>> TRECHO ORIGINAL 50
function ondularBordaAguaVivaCS(m, t, contr){   // borda do sino ondula (só vértices baixos); CPU leve (16x8 segmentos)
  if(!m || !m.sinoGeo) return false;
  const pp = m.sinoGeo.attributes.position, p0 = m.sinoPos0;
  for(let i = 0; i < pp.count; i++){
    const y0 = p0[i * 3 + 1]; if(y0 >= 0.25) { pp.setY(i, y0); continue; }
    const ang = Math.atan2(p0[i * 3 + 2], p0[i * 3]), k = (0.25 - y0) / 0.25;
    pp.setY(i, y0 + Math.sin(ang * 6 + t * 5) * 0.025 * k - (contr || 0) * 0.05 * k);
  }
  pp.needsUpdate = true; return true;
}
function descartarModeloCriaturaCS(m){
  if(!m) return false;
  const vistos = [];
  if(m.raiz && m.raiz.traverse) m.raiz.traverse(function(o){ if(o.geometry && vistos.indexOf(o.geometry) < 0){ vistos.push(o.geometry); o.geometry.dispose(); } });
  (m.materiais || []).forEach(function(x){ x.dispose(); });
  (m.geometrias || []).forEach(function(g){ if(vistos.indexOf(g) < 0) g.dispose(); });
  if(m.raiz && m.raiz.parent) m.raiz.parent.remove(m.raiz);
  return true;
}
//<<< FIM DO TRECHO ORIGINAL 50
//>>> TRECHO ORIGINAL 51
const CS_CARANGUEJO_ESCALA = 0.55;         // ASSUMIDO — calibrar no teste final (≈0,9 u de largura com as garras)
const CS_CARANGUEJO_CICLO = Object.freeze({ patrulha: 4.5, alerta: 1.0, esconde: 0.8, escondido: 2.5, emerge: 1.0, exposto: 2.2 });   // segundos (12,0 no total, como no protótipo)
const CS_CARANGUEJO_FASES = Object.freeze(['patrulha', 'alerta', 'esconde', 'escondido', 'emerge', 'exposto']);
const CS_CARANGUEJO_BLINDADO_MIN = 0.6;    // esconder >= isto = blindado (golpe não causa dano) — ASSUMIDO
const CS_CARANGUEJO_VULNERAVEL_MIN = 0.4;  // exposto  >= isto = janela de ataque aberta — ASSUMIDO
const CS_CARANGUEJO_PONTO_FRACO_TRAS = Object.freeze([0, 0.5, -0.36]);   // local do modelo (os outros 2 ficam nos pulsos das garras e se mexem: usar a posição do mesh)
function faseCicloCaranguejoCS(f){
  let total = 0; CS_CARANGUEJO_FASES.forEach(function(n){ total += CS_CARANGUEJO_CICLO[n]; });
  let t = isFinite(f) ? (((f % total) + total) % total) : 0;
  for(let i = 0; i < CS_CARANGUEJO_FASES.length; i++){
    const n = CS_CARANGUEJO_FASES[i], d = CS_CARANGUEJO_CICLO[n];
    if(t < d) return { fase: n, k: d > 0 ? t / d : 0 };
    t -= d;
  }
  return { fase: 'patrulha', k: 0 };
}
//<<< FIM DO TRECHO ORIGINAL 51
//>>> TRECHO ORIGINAL 52
function brilhoCristalCaranguejoCS(pose, i, t){ return 0.35 + 0.25 * Math.sin(t * 2 + i) + 0.9 * pose.esconder + 0.3 * pose.alerta; }
function pontoFracoCaranguejoCS(pose, i, t){   // escala ≈ 0 quando escondido (ponto some); brilho forte quando exposto
  const vis = 1 - pose.esconder, forca = 0.25 + 0.75 * pose.exposto;
  return { escala: Math.max(0.001, vis * (0.8 + 0.6 * forca + 0.15 * Math.sin(t * (4 + pose.exposto * 6) + i))), brilho: 0.5 + 1.4 * forca * (0.7 + 0.3 * Math.sin(t * 8 + i)) };
}
function poseGarraCaranguejoCS(pose, s, t){
  const estala = pose.esconder > 0.5 ? 0 : (pose.alerta > 0.1 ? 0.7 : 0.18 + 0.22 * Math.max(0, Math.sin(t * (pose.cansado ? 2.5 : 6) + (s > 0 ? 0 : 1.5))));
  return { bracoY: s * (0.45 - 1.15 * pose.esconder), bracoX: -0.9 * pose.alerta - 0.2 * pose.esconder + (pose.cansado ? 0.35 * pose.exposto : 0),
           dedoY: -s * estala, maoZ: s * 0.2 * (1 - pose.esconder) };
}
function posePernaCaranguejoCS(pose, s, ph, t){
  const lev = pose.andando ? Math.max(0, Math.sin(pose.passo + ph)) : 0, e = pose.esconder;
  return { quadrilZ: s * ((0.4 + 0.45 * lev) * (1 - e) - 0.7 * e), quadrilY: (pose.andando ? Math.sin(pose.passo + ph) * 0.3 : 0) * (1 - e),
           joelhoZ: s * (-0.35 + 0.5 * lev - 1.1 * e), esc: 1 - 0.35 * e };
}
function _csGCor3(geo, c0, c1, c2, corte){   // gradiente em 3 paradas por altura normalizada (0..1); `corte` = onde fica a cor do meio
  const p = geo.attributes.position; let mn = 1e9, mx = -1e9;
  for(let i = 0; i < p.count; i++){ const y = p.getY(i); if(y < mn) mn = y; if(y > mx) mx = y; }
  const a = new THREE.Color(c0), b = new THREE.Color(c1), c = new THREE.Color(c2), t = new THREE.Color(), col = new Float32Array(p.count * 3);
  for(let i = 0; i < p.count; i++){ const u = (p.getY(i) - mn) / ((mx - mn) || 1);
    if(u < corte) t.copy(a).lerp(b, u / corte); else t.copy(b).lerp(c, (u - corte) / (1 - corte));
    col[i * 3] = t.r; col[i * 3 + 1] = t.g; col[i * 3 + 2] = t.b; }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); return geo;
}
//<<< FIM DO TRECHO ORIGINAL 52
//>>> TRECHO ORIGINAL 53
const CS_ENGOLIDOR_ESCALA = 0.45;        // ASSUMIDO — calibrar no teste final (≈1,1 u de corpo, ≈1,5 u com a cauda; maior que as outras criaturas)
const CS_ENGOLIDOR_CICLO = Object.freeze({ nada: 2.5, aspira: 3.0, cheio: 2.0, solta: 2.0, volta: 0.5 });   // segundos (10,0 no total, como no protótipo)
const CS_ENGOLIDOR_FASES = Object.freeze(['nada', 'aspira', 'cheio', 'solta', 'volta']);
const CS_ENGOLIDOR_BOLHAS = 18, CS_ENGOLIDOR_BOLHAS_BARRIGA = 9;
const CS_ENGOLIDOR_BOCA = Object.freeze([0, -0.1, 1.3]);   // local do modelo: de onde as bolhas entram/saem
function _csFracCS(x){ return x - Math.floor(x); }
function faseCicloEngolidorCS(f){
  let total = 0; CS_ENGOLIDOR_FASES.forEach(function(n){ total += CS_ENGOLIDOR_CICLO[n]; });
  let t = isFinite(f) ? (((f % total) + total) % total) : 0;
  for(let i = 0; i < CS_ENGOLIDOR_FASES.length; i++){
    const n = CS_ENGOLIDOR_FASES[i], d = CS_ENGOLIDOR_CICLO[n];
    if(t < d) return { fase: n, k: d > 0 ? t / d : 0 };
    t -= d;
  }
  return { fase: 'nada', k: 0 };
}
//<<< FIM DO TRECHO ORIGINAL 53
//>>> TRECHO ORIGINAL 54
const CS_SERPENTE_ESCALA = 1.0;          // ASSUMIDO — ≈7 u de comprimento e ≈0,8–1 u de largura na cabeça; precisa de túnel/câmara larga (túnel mínimo = 2 u)
const CS_SERPENTE_SEGMENTOS = 14, CS_SERPENTE_ESPACO = 0.5, CS_SERPENTE_ANEIS = 12;
const CS_SERPENTE_CICLO = Object.freeze({ rota: 5.0, pulso: 3.0, volta: 1.0 });   // segundos (9,0 no total, como no protótipo)
const CS_SERPENTE_FASES = Object.freeze(['rota', 'pulso', 'volta']);
const CS_SERPENTE_VEL = Object.freeze({ rota: 1.6, pulso: 1.0 });                  // u/s no tamanho do modelo (× escala no jogo) — ASSUMIDO
function faseCicloSerpenteCS(f){
  let total = 0; CS_SERPENTE_FASES.forEach(function(n){ total += CS_SERPENTE_CICLO[n]; });
  let t = isFinite(f) ? (((f % total) + total) % total) : 0;
  for(let i = 0; i < CS_SERPENTE_FASES.length; i++){
    const n = CS_SERPENTE_FASES[i], d = CS_SERPENTE_CICLO[n];
    if(t < d) return { fase: n, k: d > 0 ? t / d : 0 };
    t -= d;
  }
  return { fase: 'rota', k: 0 };
}
//<<< FIM DO TRECHO ORIGINAL 54
//>>> TRECHO ORIGINAL 55
function criarRotaSerpenteCS(pontos, fechada){
  const pts = []; (Array.isArray(pontos) ? pontos : []).forEach(function(p){ if(p && isFinite(p.x) && isFinite(p.y) && isFinite(p.z)) pts.push({ x: +p.x, y: +p.y, z: +p.z }); });
  if(pts.length < 2) return null;
  const n = pts.length, cum = [0], ult = fechada ? n : n - 1; let tot = 0;
  for(let k = 0; k < ult; k++){ const a = pts[k], b = pts[(k + 1) % n]; tot += Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z); cum.push(tot); }
  if(!(tot > 1e-6)) return null;
  return { pts: pts, cum: cum, total: tot, fechada: !!fechada };
}
function pontoNaRotaSerpenteCS(rota, d, out, o){   // escreve x,y,z em out[o..o+2]
  const n = rota.pts.length; let dd = isFinite(d) ? d : 0;
  dd = rota.fechada ? (((dd % rota.total) + rota.total) % rota.total) : Math.min(rota.total, Math.max(0, dd));
  let k = 0; while(k < rota.cum.length - 2 && rota.cum[k + 1] < dd) k++;
  const a = rota.pts[k], b = rota.pts[(k + 1) % n], L = rota.cum[k + 1] - rota.cum[k], u = L > 0 ? Math.min(1, Math.max(0, (dd - rota.cum[k]) / L)) : 0;
  out[o] = a.x + (b.x - a.x) * u; out[o + 1] = a.y + (b.y - a.y) * u; out[o + 2] = a.z + (b.z - a.z) * u;
  return k;
}
//<<< FIM DO TRECHO ORIGINAL 55
//>>> TRECHO ORIGINAL 56
const CS_GUARDIAO_ESCALA = 1.0;          // ASSUMIDO — calibrar no teste final (≈3,5 u de largura, ≈5 u de altura com os braços; a câmara do guardião é a maior da caverna)
const CS_GUARDIAO_FASES = Object.freeze(['ondas', 'correntes', 'bloqueio', 'passagem']);   // índice 0..3 = fase 1..4
const CS_GUARDIAO_TRANSICAO = 1.2;       // s para uma fase entrar/sair — ASSUMIDO
const CS_GUARDIAO_ONDAS = 3, CS_GUARDIAO_SETAS = 8, CS_GUARDIAO_BOLHAS = 10;
const CS_GUARDIAO_COR_NUCLEO = Object.freeze([[1.0, 0.31, 0.85], [0.31, 0.78, 1.0], [1.0, 0.70, 0.28], [0.36, 1.0, 0.63]]);   // fase 1..4: rosa · ciano · âmbar · verde
const CS_GUARDIAO_COR_CORPO = Object.freeze([[0.29, 0.38, 0.85], [0.29, 0.54, 0.85]]);//<<< FIM DO TRECHO ORIGINAL 56
//>>> TRECHO ORIGINAL 57
const FLAG_BALANCO_PEIXES_CS = true;
const CS_BALANCO_PEIXE = Object.freeze({   // ASSUMIDO (calibrar no teste final): freq (rad/s), cauda (amplitude lateral, unid. da geometria ~1,1), nadadeira (amplitude vertical)
  peixe_lanterna: Object.freeze({ freq: 7.5, cauda: 0.16, nadadeira: 0.10 }),
  peixe_cristal:  Object.freeze({ freq: 5.5, cauda: 0.13, nadadeira: 0.07 })
});
const _csMalhaTempoU = { value: 0 };       // uniform compartilhado por todos os materiais balançantes (atualizado 1x por frame em atualizarMalhaCardumesCS)
function _csGlslBalancoPeixe(b){
  const f = function(n){ return Number(n).toFixed(4); };
  return '\n  float csW = smoothstep(-0.25, -0.68, transformed.z);\n'
       + '  float csFase = uTempoPeixeCS * ' + f(b.freq) + ' + instanceMatrix[3].x * 1.7 + instanceMatrix[3].z * 1.3;\n'
       + '  transformed.x += sin(csFase + transformed.z * 3.0) * ' + f(b.cauda) + ' * csW * csW;\n'
       + '  float csN = clamp((abs(transformed.x) - 0.30) * 3.0, 0.0, 1.0);\n'
       + '  transformed.y += sin(csFase * 1.3 + 1.0) * ' + f(b.nadadeira) + ' * csN;\n';
}
// Espelho em JS da MESMA fórmula (só para o teste offline; não é usado no jogo).
function _csBalancoPeixeJS(esp, x, y, z, t, ix, iz){
  const b = CS_BALANCO_PEIXE[esp]; if(!b) return [x, y, z];
  const sm = function(a, c, v){ const k = Math.min(1, Math.max(0, (v - a) / (c - a))); return k * k * (3 - 2 * k); };
  const w = sm(-0.25, -0.68, z), fase = t * b.freq + ix * 1.7 + iz * 1.3;
  let nx = x + Math.sin(fase + z * 3.0) * b.cauda * w * w;
  const n = Math.min(1, Math.max(0, (Math.abs(nx) - 0.30) * 3.0));
  return [nx, y + Math.sin(fase * 1.3 + 1.0) * b.nadadeira * n, z];
}
//<<< FIM DO TRECHO ORIGINAL 57
//>>> TRECHO ORIGINAL 58
function vincularMalhaCardumesCS(malha, estado, cenaAlvo){
  if(!malha || !estado || !Array.isArray(estado.cardumes)) return null;
  if(malha.montada && malha.estado !== estado) desvincularMalhaCardumesCS(malha);
  malha.estado = estado;
  if(cenaAlvo && malha.grupo.parent !== cenaAlvo) cenaAlvo.add(malha.grupo);
  malha.montada = true;
  return malha;
}
// Saída da caverna: tira da cena e zera tudo (não libera GPU — o pool volta na próxima entrada).
function desvincularMalhaCardumesCS(malha){
  if(!malha) return false;
  if(malha.grupo.parent) malha.grupo.parent.remove(malha.grupo);
  Object.keys(malha.meshes).forEach(function(k){ const m = malha.meshes[k]; m.count = 0; m.visible = false; malha.contagem[k] = 0; });
  malha.luzes.forEach(function(l){ l.intensity = 0; });
  malha.estado = null; malha.montada = false; malha.desenhados = 0; malha.cardumesVisiveis = 0;
  return true;
}
// Escreve a matriz (posição + rotação yaw/pitch + escala) direto no array da instância — sem Object3D, sem alocação.
// Rotação = Ry(yaw) · Rx(−pitch): coluna z = rumo do peixe (sy·cp, sin(pitch), cy·cp), igual à convenção de `amostrarPeixesCardumeCS`.
function _csMalhaEscreverMatriz(arr, o, x, y, z, yaw, pitch, s){
  const sy = Math.sin(yaw), cy = Math.cos(yaw), ca = Math.cos(pitch), sa = -Math.sin(pitch);   // a = −pitch
  arr[o] = cy * s;        arr[o + 1] = 0;        arr[o + 2] = -sy * s;       arr[o + 3] = 0;
  arr[o + 4] = sy * sa * s; arr[o + 5] = ca * s; arr[o + 6] = cy * sa * s;   arr[o + 7] = 0;
  arr[o + 8] = sy * ca * s; arr[o + 9] = -sa * s; arr[o + 10] = cy * ca * s; arr[o + 11] = 0;
  arr[o + 12] = x; arr[o + 13] = y; arr[o + 14] = z; arr[o + 15] = 1;
}
//<<< FIM DO TRECHO ORIGINAL 58
//>>> TRECHO ORIGINAL 59
const CS_TESOURO_MAX = 12;               // tesouros simultâneos por caverna/visita (teto duro)
const CS_TESOURO_RAIO_COLETA = 1.6;      // u (ASSUMIDO)
const CS_TESOURO_MARGEM = 0.45;          // u: folga do tesouro até a parede
const CS_TESOURO_MAX_DESCOBERTAS = 60;   // limite do histórico salvo por caverna
// Tabela de pagamento por chave de recompensa (ASSUMIDO — calibrar no playtest). `item` = id no inventário existente (ou novo id no MESMO inventário);
// `estrelas` = moeda única já existente. Os ids `cristal_*`/`diamante` já existem (minério do mundo); os demais são itens novos do mesmo inventário.
const CS_TESOURO_PAGAMENTO = Object.freeze({
  cristais:   Object.freeze({ nome: 'Cristal',           qtd: [1, 2], estrelas: [0, 0],   itens: Object.freeze({ azul: ['cristal_azul', '🔵'], verde: ['cristal_verde', '🟢'] }) }),
  conchas:    Object.freeze({ nome: 'Concha',            qtd: [1, 3], estrelas: [0, 0],   itens: Object.freeze({ unico: ['concha_submersa', '🐚'] }) }),
  fragmentos: Object.freeze({ nome: 'Fragmento cristalino', qtd: [1, 1], estrelas: [0, 0], itens: Object.freeze({ unico: ['fragmento_cristalino', '💠'] }) }),
  materiais:  Object.freeze({ nome: 'Alga luminosa',     qtd: [1, 2], estrelas: [0, 0],   itens: Object.freeze({ unico: ['alga_luminosa', '🌿'] }) }),
  baus:       Object.freeze({ nome: 'Baú submerso',      qtd: [0, 0], estrelas: [8, 16],  itens: Object.freeze({}) }),
  raros:      Object.freeze({ nome: 'Relíquia rara',     qtd: [1, 1], estrelas: [15, 25], itens: Object.freeze({ unico: ['diamante', '🔷'] }) })
});
const CS_TESOURO_BONUS_VISITA = 0.25;//<<< FIM DO TRECHO ORIGINAL 59
//>>> TRECHO ORIGINAL 60
const CS_EVENTOS_EMERGENTES = Object.freeze({   // ASSUMIDO: visita mínima, duração (s) e peso; `implementado:false` = precisa de sistema futuro
  bolsao_bloqueado:        { desde: 3, dur: [18, 35], peso: 1.0, implementado: true },
  cardume_foge:            { desde: 2, dur: [8, 14],  peso: 1.4, implementado: true },
  corrente_muda:           { desde: 2, dur: [15, 30], peso: 1.0, implementado: true },
  nova_passagem:           { desde: 3, dur: null,     peso: 0.8, implementado: true },
  tesouro_evento:          { desde: 2, dur: null,     peso: 0.9, implementado: true },
  npc_pede_ajuda:          { desde: 2, dur: null,     peso: 1.0, implementado: false },
  criatura_bloqueia:       { desde: 3, dur: [20, 40], peso: 0.8, implementado: false },
  criatura_amiga_bolhas:   { desde: 2, dur: [20, 40], peso: 0.8, implementado: false }
});
const CS_EVENTOS_PRIMEIRO = [40, 80];       // s até o 1º evento
const CS_EVENTOS_INTERVALO = [70, 160];     // s entre eventos
const CS_EVENTO_CORRENTE_RAMPA = 3;         // s para a corrente ir ao fator alvo (sem salto: seção 5)
const CS_EVENTO_CORRENTE_FATORES = Object.freeze({ acalma: 0.4, forte: 1.35 });
const CS_EVENTO_CARDUME_DIST = 5;//<<< FIM DO TRECHO ORIGINAL 60
//>>> TRECHO ORIGINAL 61
const CS_CHUVA_CAVERNA = Object.freeze({    // ASSUMIDO: todos os valores abaixo precisam de calibração em jogo
  visitaMin: 2,          // visita 1 fica calma
  atraso: 12,            // s entre começar a chover fora e a água dentro reagir (infiltração)
  rampaEntrada: 10,      // s para o efeito ir de 0 ao alvo
  rampaSaida: 18,        // s para escoar de volta a 0 (mais lento que a entrada)
  fatorCorrenteMax: 1.3, // correntes de túnel ×1,0..×1,3 (sempre limitadas a CS_CORRENTE_VEL.forte)
  turbidezMax: 0.3,      // 0..1 somado à turbidez base (só sugestão para o visual da CS2.2/CS5.3)
  goteiraMax: 1.0,       // 0..1 volume relativo do gotejamento (som/partículas)
  escalaVisita: [0, 0.7, 0.85, 1.0, 1.0, 1.0] // intensidade relativa por visita (índice v-1; v>6 = 1,0)
});
function criarEstadoChuvaCavernaCS(dados, dna, visita){
  const v = Math.max(1, visita | 0 || 1), esc = CS_CHUVA_CAVERNA.escalaVisita;
  return { versao: 1, visita: v, tema: (dna && dna.tema) || null, escala: (v < CS_CHUVA_CAVERNA.visitaMin) ? 0 : esc[Math.min(v, esc.length) - 1],
           chovendo: false, desde: null, fim: null, tUlt: null, nivel: 0, atraso: CS_CHUVA_CAVERNA.atraso, ciclos: 0, mudancas: 0, cacheView: null };
}
//<<< FIM DO TRECHO ORIGINAL 61
//>>> TRECHO ORIGINAL 62
function resumoSessaoSubmersaCS(s){
  if(!s) return null;
  return { ok: s.ok, motivoFalha: s.motivoFalha, visita: s.visita, t: +s.t.toFixed(1), quadros: s.quadros, tema: s.dnaV && s.dnaV.tema || null,
           criaturas: s.selecao ? s.selecao.ids : [], nos: s.dados ? s.dados.grafo.nos.length : 0, bolsoes: s.dados ? s.dados.bolsoes.length : 0, bolsoesRemovidos: s.geracao ? s.geracao.bolsoesRemovidos.length : 0,
           cardumes: s.cardumes && s.cardumes.cardumes ? s.cardumes.cardumes.length : 0, tesouros: s.tesouros ? s.tesouros.itens.length : 0, coletados: s.coletados.length,
           eventos: s.eventos ? s.eventos.emitidos : 0, eventosMax: s.eventos ? s.eventos.max : 0, chuvaNivel: s.chuva ? +s.chuva.nivel.toFixed(2) : 0, npc: s.npc ? s.npc.estadoMissao : null };
}
//<<< FIM DO TRECHO ORIGINAL 62
//>>> TRECHO ORIGINAL 63
const FLAG_CRIATURAS_PRIORIZAM_NPC_CS11B = true;
const CS_PRIORIDADE_NPC = Object.freeze({ piranha_coral: 1.6, serpente_corrente: 1.4, engolidor_bolhas: 1.3, caranguejo_cristal: 0, agua_viva: 0, guardiao_abismo: 1.2, peixe_lanterna: 0, peixe_cristal: 0 });
const CS_PRIORIDADE_ALCANCE = 14, CS_PRIORIDADE_RAIO_ESCOLTA = 4, CS_PRIORIDADE_FATOR_ESCOLTA = 0.8, CS_PRIORIDADE_FATOR_SEM_AR = 1.25, CS_PRIORIDADE_AR_BAIXO = 0.35;
function _csPrioDist(a, b){ return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z); }
function _csPrioPtOk(p){ return !!p && isFinite(p.x) && isFinite(p.y) && isFinite(p.z); }
function pesoPrioridadeNpcCS(especie){ const w = CS_PRIORIDADE_NPC[especie]; return (typeof w === 'number' && w > 0) ? w : 0; }
//<<< FIM DO TRECHO ORIGINAL 63
//>>> TRECHO ORIGINAL 64
function _csIaDist(a, b){ return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z); }
function _csIaOk(p){ return !!p && isFinite(p.x) && isFinite(p.y) && isFinite(p.z); }
function _csIaPosAlvo(alvo, J, N){ if(alvo === 'jogador') return _csIaOk(J) ? J : null; if(alvo === 'npc') return (N && _csIaOk(N.nadador)) ? N.nadador : null; return null; }
function _csIaYawPara(dx, dz, atual, passoMax){   // gira `atual` em direção a atan2(dx,dz) no máx. `passoMax` rad
  if(Math.abs(dx) + Math.abs(dz) < 1e-6) return atual;
  let d = Math.atan2(dx, dz) - atual; while(d > Math.PI) d -= 2 * Math.PI; while(d < -Math.PI) d += 2 * Math.PI;
  return atual + Math.max(-passoMax, Math.min(passoMax, d));
}
//<<< FIM DO TRECHO ORIGINAL 64
//>>> TRECHO ORIGINAL 65
function _csIaAtacar(est, c, alvo, cfg, out, tipo, origemPos, dirCorpo){   // aplica 1 golpe se o alvo não está imune; devolve true se feriu
  if(est.imune[alvo] > est.t) return false;
  est.imune[alvo] = est.t + cfg.imuneS;
  let dx = dirCorpo.x, dy = dirCorpo.y, dz = dirCorpo.z; const m = Math.hypot(dx, dy, dz) || 1;
  out.danos.push({ alvo: alvo, perdaAr: cfg.perdaAr, empurrao: { x: dx / m * cfg.empurrao, y: dy / m * cfg.empurrao, z: dz / m * cfg.empurrao }, lentidao: 0, origem: c.id, tipo: tipo });
  out.eventos.push({ tipo: tipo === 'pinca' ? 'pinca' : 'mordida', id: c.id, especie: c.especie, alvo: alvo });
  return true;
}
//<<< FIM DO TRECHO ORIGINAL 65
//>>> TRECHO ORIGINAL 66
const FLAG_IA_ESPECIAIS_CS9_4E = true;
const CS_IA_ESPECIAIS_CS94 = Object.freeze(['engolidor_bolhas', 'serpente_corrente']);
const CS_IA_CFG94 = Object.freeze({
  engolidor_bolhas:  Object.freeze({ raioAlerta: 9, raioSegura: 11, raioPatrulha: 1.4, velPatrulha: 0.7, giro: 3, segurarMaxS: 10, graciaS: 1.0, recargaS: 4, recargaGolpeS: 7, recargaDesisteS: 2, multSolta: 2.5, multDesiste: 1.5, retentarS: 1.0, motivo: 'engolidor', raioCorpo: 0.7 }),
  serpente_corrente: Object.freeze({ raioInteresse: 14, forcaPulso: 3.2, folgaCaixa: 1.4, raioPassa: 2.2, passaIntervaloS: 4, raioCorpo: 0.5, rotaMinima: 20, raioAmeaca: 3, insetTunel: 0.4, passoValidar: 0.4 })
});
const CS_ENG94_F_CHEIO = 5.7, CS_ENG94_F_SOLTA = 7.5, CS_ENG94_F_TOTAL = 10;
const CS_ENG94_RECUSA_FIXA = Object.freeze(['inexistente', 'camara_seguranca']);//<<< FIM DO TRECHO ORIGINAL 66
//>>> TRECHO ORIGINAL 67
const _CS_EIXO94 = Object.freeze({ x: ['cx', 'hw'], y: ['cy', 'hh'], z: ['cz', 'hl'] });
function _csIaCentroNo94(n, bolsoes){ const b = (bolsoes || []).find(function(x){ return x.no === n.id; }); return { x: n.cx, y: b ? Math.min(n.cy, b.ySuperficie - 1.2) : n.cy, z: n.cz }; }
function _csIaPontosTunel94(A, B, e, t, inset){   // [boca, saída] na linha central do túnel, no sentido A → B
  const k = _CS_EIXO94[e.eixo], lo = t[k[0]] - t[k[1]] + inset, hi = t[k[0]] + t[k[1]] - inset, ida = B[k[0]] >= A[k[0]];
  const mk = function(v){ const p = { x: t.cx, y: t.cy, z: t.cz }; p[e.eixo] = v; return p; };
  return ida ? [mk(lo), mk(hi)] : [mk(hi), mk(lo)];
}
//<<< FIM DO TRECHO ORIGINAL 67
//>>> TRECHO ORIGINAL 68
const FLAG_IA_GUARDIAO_CS9_5C = true;
const CS_IA_CFG95 = Object.freeze({
  guardiao_abismo: Object.freeze({
    raioDespertar: 12, raioAdormecer: 18, adormecerS: 4, raioCorpo: 1.9, giro: 1.2, raioAmeaca: 8,
    golpesPorFase: 2, cicloS: Object.freeze([10, 10, 12]), expostoS: 3, suavizaS: 0.15, golpeCdS: 0.8, nucleoRaio: 0.9, alcanceGolpe: 0.7,
    onda: Object.freeze({ espessura: 0.8, alturaY: 1.1, perdaAr: 0.07, empurrao: 2.2, kMax: 0.92 }),
    corrente: Object.freeze({ forca: 3.4, rampaS: 0.8, raioMax: 8 }),
    bloqueio: Object.freeze({ max: 2, retentarS: 1.0, folgaS: 4 }),
    passagemS: 2.0
  })
});
const CS_G95_ONDA_VEL = 0.28;                                     // igual a `ondaGuardiaoCS` (k = frac(t × 0,28 + i/3)) — o teste confere
const CS_G95_NUCLEO = Object.freeze([0, -0.35, 1.45]);            // posição do núcleo no modelo (criarModeloGuardiaoCS)
const CS_G95_RECUSA_FIXA = Object.freeze(['inexistente', 'camara_seguranca']);   // recusas que não adianta repetir
// Classifica o instante `f` (s) do ciclo da fase: { padrao, exposto, T, k }. Fase 4 não tem ciclo.
function faseCicloGuardiaoCS(fase, f){
  const cfg = CS_IA_CFG95.guardiao_abismo, i = Math.min(4, Math.max(1, Math.round(isFinite(fase) ? fase : 1)));
  if(i >= 4) return { padrao: false, exposto: false, T: 0, k: 0 };
  const T = cfg.cicloS[i - 1], ff = isFinite(f) ? Math.max(0, f) : 0, x = ff >= T ? ff % T : ff, ini = T - cfg.expostoS;
  return { padrao: x < ini, exposto: x >= ini, T: T, k: x / T };
}
//<<< FIM DO TRECHO ORIGINAL 68
//>>> TRECHO ORIGINAL 69
const FLAG_NPC_FALAS_CS11 = true;
const CS_FALA_DURACAO = 3.6;      // s — ASSUMIDO
const CS_FALA_INTERVALO_MIN = 1.2; // s entre falas (anti-spam)
const CS_FALA_ALTURA = 1.75;      // u acima do centro do NPC
const CS_FALAS_NPC = {
  npc_encontrado: ['Socorro! Aqui!', 'Alguém aí? Estou preso!', 'Aqui dentro! Me ajude!'],
  npc_pede_ajuda: ['Preciso de ar!', 'Um bolsão… depressa!', 'Não aguento muito mais…'],
  npc_libertado: ['Obrigado! Eu sigo você!', 'Que alívio! Vamos embora!', 'Você me salvou! Vamos!'],
  npc_ficar: ['Certo, espero aqui.', 'Fico por aqui, tá?', 'Pode ir, eu aguardo.'],
  npc_seguir: ['Estou indo!', 'Vamos juntos!', 'Já vou!'],
  npc_em_seguranca: ['Ufa… já respiro melhor.', 'Que ar gostoso!'],
  npc_falhou: ['…'],
  npc_concluida: ['Conseguimos! Obrigado!', 'Superfície à vista! 🎉', 'Estou salvo! Valeu!'],
  npc_preso_caminho: ['O caminho fechou!', 'Não consigo passar!']
};
//<<< FIM DO TRECHO ORIGINAL 69
//>>> TRECHO ORIGINAL 70
function _csDesenharBalaoCS(texto){
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; const c = cv.getContext('2d');
  c.font = 'bold 34px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const w = Math.min(496, c.measureText(texto).width + 48), x = (512 - w) / 2, y = 8, h = 84, r = 22;
  c.fillStyle = 'rgba(255,255,255,0.94)'; c.strokeStyle = 'rgba(20,60,90,0.9)'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(236, y + h - 1); c.lineTo(256, 120); c.lineTo(276, y + h - 1); c.closePath(); c.fill(); c.stroke();   // rabinho
  c.fillStyle = '#12324a'; c.fillText(texto, 256, y + h / 2 + 1, 470);
  return cv;
}
//<<< FIM DO TRECHO ORIGINAL 70
//>>> TRECHO ORIGINAL 71
const CS_CHECKPOINT_VERSAO = 1;
const CS_CHECKPOINT_RANK = Object.freeze({ entrada: 0, camara_seguranca: 1, area_profunda: 2, npc_encontrado: 3, npc_resgatado: 4, objetivo_concluido: 5, antes_guardiao: 6, saida: 7 });
const CS_CHECKPOINT_MAX_COLETADOS = 60;   // mesmo teto de `recompensasDescobertas`
const CS_CHECKPOINT_ALTURA_AR = 0.6;      // ASSUMIDO: u acima da linha d'água ao renascer num bolsão (cabeça no ar → oxigênio recarrega)
function _csNumOkCP(n){ return typeof n === 'number' && isFinite(n); }
function _csPontoCPValidoCS(p){ return !!p && _csNumOkCP(p.x) && _csNumOkCP(p.y) && _csNumOkCP(p.z); }
//<<< FIM DO TRECHO ORIGINAL 71
//>>> TRECHO ORIGINAL 72
function opcoesFalhaCS(motivo, ctx){
  const c = ctx || {}, resgateFalhou = !!(c.npcFalhou || motivo === 'npc_falhou');
  const titulos = { sem_oxigenio: 'Você ficou sem ar!', npc_falhou: 'A missão de resgate falhou', dano: 'Você foi derrotado', preso: 'Você ficou preso' };
  const msg = resgateFalhou ? 'A missão de resgate falhou: a pessoa ficou sem ar antes de chegar em segurança.' : (c.temNpc ? 'Você não conseguiu levar a pessoa em segurança.' : 'Escolha o que fazer agora.');
  return { motivo: motivo, titulo: titulos[motivo] || 'A exploração parou', mensagem: msg, missaoResgateFalhou: resgateFalhou,
           opcoes: [ { id: 'checkpoint', rotulo: 'Voltar ao checkpoint', disponivel: !!c.checkpointValido },
                     { id: 'tentar_novamente', rotulo: 'Tentar novamente', disponivel: true },
                     { id: 'sair', rotulo: 'Sair da caverna', disponivel: true } ] };
}
function resumoCheckpointsCS(est){
  if(!est) return null;
  return { visita: est.visita, candidatos: est.candidatos.map(function(k){ return k.tipo + '@' + k.no + (k.alcancado ? '✓' : ''); }), atual: est.atual ? est.atual.tipo + '@' + est.atual.no : null, historico: est.historico.length };
}
//<<< FIM DO TRECHO ORIGINAL 72
//>>> TRECHO ORIGINAL 73
const CS_DECOR_TRIS_MAX = { pc: 110000, toque: 45000 };
const CS_PAL = {
  agua: 0x2b7f8e, fog: 0x2f8c9b, fogDens: 0.0075, luzAmb: 0xcff5ff, luzAmbInt: 0.8, hemiCeu: 0x9ff0ff, hemiChao: 0x8a7a5a, hemiInt: 0.6,
  chao: 0xc9a977, parede: 0x3f7280, teto: 0x2a525e,
  chapeu: [0xd8202a, 0xc41a26, 0xe23a3a], bolinha: 0xfff0c8, haste: 0xe6d8bb, hasteBase: 0xc9b89a, lamela: 0xefe2c4,
  coral: [0xe2434f, 0xc0397f, 0x8a4fc0, 0x4f7be0, 0xf08a2e, 0xe8667a, 0xd04a9a], prato: [0xe56b1f, 0xf29a38, 0xd8541a],
  esfera: [0x8b4fb8, 0xf2b33a, 0x6d5fc0, 0xf08a2e], alga: [0x4f8a4a, 0x6aa84f, 0x3f7a58, 0x5a9a6a],
  pedra: [0x6f8f95, 0x5d7c86, 0x7a9aa0, 0x4f6c78], copa: [0xcf2230, 0xe0404a, 0xa8182a, 0xbf1f35], tronco: [0x5a4a42, 0x6e5a4e], ilha: 0x4a7a6a
};
//<<< FIM DO TRECHO ORIGINAL 73
//>>> TRECHO ORIGINAL 74
const _csvGeo = {};   // geometrias-base não indexadas, criadas 1x e reaproveitadas (nunca entram na cena)
function _csvBase(nome){
  if(_csvGeo[nome]) return _csvGeo[nome];
  let g;
  switch(nome){
    case 'cil':    g = new THREE.CylinderGeometry(1, 1, 1, 7, 1); break;
    case 'haste':  g = new THREE.CylinderGeometry(0.7, 1, 1, 7, 1); break;
    case 'galho':  g = new THREE.CylinderGeometry(0.55, 1, 1, 5, 1); break;
    case 'disco':  g = new THREE.CylinderGeometry(1, 0.9, 1, 9, 1); break;
    case 'chapeu': g = new THREE.SphereGeometry(1, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2); break;
    case 'esfera': g = new THREE.IcosahedronGeometry(1, 1); break;
    case 'pedra':  g = new THREE.IcosahedronGeometry(1, 0); break;
    case 'cone':   g = new THREE.ConeGeometry(1, 1, 6, 1); break;
    default:       g = new THREE.BoxGeometry(1, 1, 1);
  }
  g = g.index ? g.toNonIndexed() : g; _csvGeo[nome] = g; return g;
}
const _csvM = new THREE.Matrix4(), _csvN = new THREE.Matrix3(), _csvV = new THREE.Vector3(), _csvC = new THREE.Color(), _csvQ = new THREE.Quaternion(),
      _csvE = new THREE.Euler(), _csvS = new THREE.Vector3(), _csvP = new THREE.Vector3(), _csvUp = new THREE.Vector3(0, 1, 0), _csvD = new THREE.Vector3();
function _csvAcum(){ return { pos: [], nor: [], col: [], tris: 0 }; }
// Cada triângulo recebe um de 3 tons (pixel-art): f = 1 + (−1|0|+1)·ruído.
function _csvAddM(A, nome, hex, rng, ruido){
  const g = _csvBase(nome), P = g.attributes.position, N = g.attributes.normal, n = P.count, ru = (ruido == null ? 0.12 : ruido);
  _csvN.getNormalMatrix(_csvM); _csvC.setHex(hex);
  for(let i = 0; i < n; i += 3){
    const f = 1 + (Math.floor((rng ? rng() : 0.5) * 2.999) - 1) * ru;
    for(let k = 0; k < 3; k++){
      _csvV.fromBufferAttribute(P, i + k).applyMatrix4(_csvM); A.pos.push(_csvV.x, _csvV.y, _csvV.z);
      _csvV.fromBufferAttribute(N, i + k).applyMatrix3(_csvN).normalize(); A.nor.push(_csvV.x, _csvV.y, _csvV.z);
      A.col.push(Math.min(1, _csvC.r * f), Math.min(1, _csvC.g * f), Math.min(1, _csvC.b * f));
    }
  }
  A.tris += n / 3;
}
function _csvAdd(A, nome, x, y, z, sx, sy, sz, rx, ry, rz, hex, rng, ruido){
  _csvE.set(rx || 0, ry || 0, rz || 0); _csvQ.setFromEuler(_csvE); _csvP.set(x, y, z); _csvS.set(sx, sy, sz); _csvM.compose(_csvP, _csvQ, _csvS);
  _csvAddM(A, nome, hex, rng, ruido);
}
// Segmento (cilindro afinando) de p0 a p1 com raio de base r.
function _csvSeg(A, nome, x0, y0, z0, x1, y1, z1, r, hex, rng){
  _csvD.set(x1 - x0, y1 - y0, z1 - z0); const len = _csvD.length(); if(len < 1e-4) return;
  _csvQ.setFromUnitVectors(_csvUp, _csvD.normalize()); _csvP.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); _csvS.set(r, len, r); _csvM.compose(_csvP, _csvQ, _csvS);
  _csvAddM(A, nome, hex, rng, 0.1);
}
//<<< FIM DO TRECHO ORIGINAL 74
//>>> TRECHO ORIGINAL 75
const FLAG_LIGACAO_CRIATURAS_CS9_3E = true;
const FLAG_ESPECIAIS_CS_V375 = !/[?&]especiaisCS=off/.test(location.search);
const FLAG_LIGACAO_GUARDIAO_CS9_5D = true;
const CS_CRIATURA_RAIO_VISIVEL = 60;      // u — além disso o modelo fica oculto e a pose não é atualizada
const CS_EMPURRAO_TEMPO = 0.35;           // s — empurrão (u, da IA) ÷ este tempo = velocidade (u/s) dada ao nadador
const CS_LENTIDAO_RESIDUO = 0.5;          // s — a lentidão da zona persiste um pouco depois de sair
const CS_GOLPE_RAIO = Object.freeze({ piranha_coral: 0.55, caranguejo_cristal: 0.8 });   // u — raio de acerto do soco (água-viva não é golpeável)
const CS_GOLPE_RAIO_FRACO = 0.3;          // u — raio de acerto do ponto fraco aceso
const CS_GOLPE_DANO = 1, CS_GOLPE_DANO_PESADO = 2;
//<<< FIM DO TRECHO ORIGINAL 75
//>>> TRECHO ORIGINAL 76
const OC_MUNDO_TAM = 640;
const OC_ENTRADA_LIVRE = 30;        // u — nenhuma estrutura/corrente perto da entrada
const OC_MAX_GRUPOS_FLORA = 192, OC_MAX_ESTRUTURAS = 72, OC_MAX_TESOUROS = 14;
const OC_ESTRUTURA_RAIO = Object.freeze({ templo: 14, torre: 8, portao: 8, estatua: 4, cidade_abandonada: 30, navio: 14, navio_enterrado: 14, navio_naufrago: 22, caverna_aberta: 16, ponte_natural: 20, tunel: 18, parede: 24, chamine_termal: 5, fenda: 14, aglomerado_cristal: 10, topo_de_ilha: 25 });
const OC_RELEVO_AMP = Object.freeze({ recife_colorido: 2.5, jardins_submarinos: 2, floresta_algas: 5, planicie_arenosa: 1.5, regiao_corais: 3, campo_cristais: 4, ruinas_submersas: 3, naufragio: 3, caverna_marinha: 6, canion_submarino: 16, aguas_profundas: 7, fonte_termal: 4, area_vulcanica: 9, abismo: 6, ilha_submersa: 5 });
function _ocHash2(seed, a, b){ let h = ((seed >>> 0) ^ Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263)) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function _ocRuido(seed, x, z, cel){   // value-noise suave 0..1
  const gx = x / cel, gz = z / cel, ix = Math.floor(gx), iz = Math.floor(gz), fx = gx - ix, fz = gz - iz, sx = fx * fx * (3 - 2 * fx), sz = fz * fz * (3 - 2 * fz);
  const a = _ocHash2(seed, ix, iz), b = _ocHash2(seed, ix + 1, iz), c = _ocHash2(seed, ix, iz + 1), d = _ocHash2(seed, ix + 1, iz + 1);
  return (a + (b - a) * sx) + ((c + (d - c) * sx) - (a + (b - a) * sx)) * sz;
}
//<<< FIM DO TRECHO ORIGINAL 76
//>>> TRECHO ORIGINAL 77
const OC_PROF_MIN_ENTRADA = 0.4;
function avaliarEntradaOceanoOC(c){   // → { ok, motivo, profundidade, entrada:{x,z,profundidadeLocal}|null }
  const x = c || {}, prof = (+x.nivelOceano) - (+x.alturaTerreno), falha = function(m){ return { ok: false, motivo: m, profundidade: isFinite(prof) ? prof : 0, entrada: null }; };
  if(x.transicao) return falha('transicao');
  if(x.dentroSubmersa || x.dentroOceano) return falha('ja_dentro');
  if(x.dentroCaverna || x.dentroCasa || x.dentroMundoDinamica || x.dentroExocraft) return falha('mundo_ocupado');
  if(x.dentroBarco) return falha('no_barco');
  if(x.voando) return falha('voando');
  if(x.sobreIlhaOuPonte) return falha('sobre_ilha_ou_ponte');
  if(x.aguaCongelada) return falha('agua_congelada');
  if(x.lago) return falha('lago');
  if(!x.ehOceano) return falha('nao_oceano');
  if(!x.nadando) return falha('nao_nadando');
  if(!isFinite(prof) || prof < OC_PROF_MIN_ENTRADA) return falha('raso');
  return { ok: true, motivo: 'ok', profundidade: prof, entrada: { x: +x.x || 0, z: +x.z || 0, profundidadeLocal: prof } };
}
//<<< FIM DO TRECHO ORIGINAL 77
//>>> TRECHO ORIGINAL 78
function _letreiroPlacaE7(nome, icone){
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const c = cv.getContext('2d');
  c.fillStyle = '#5b3a1e'; c.fillRect(0, 0, 256, 128); c.strokeStyle = '#e8c27a'; c.lineWidth = 6; c.strokeRect(5, 5, 246, 118);
  c.fillStyle = '#fff3d6'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = 'bold 30px sans-serif'; c.fillText('EXPLORAR', 128, 40);
  c.font = 'bold 26px sans-serif'; c.fillText(icone + ' ' + nome, 128, 88);
  const tex = new THREE.CanvasTexture(cv); if(THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace; return tex;
}
//<<< FIM DO TRECHO ORIGINAL 78
//>>> TRECHO ORIGINAL 79
function KR_criarFluxoChunks(D){
  const mapa = new Map(); const raio = D.raio, orc = D.orcamento || 1, orcDesc = D.orcamentoDescarte || 2, T = D.tamanho;
  const chave = function(cx, cz){ return cx + ',' + cz; };
  function anel(x, z, r){ const ox = Math.floor(x / T), oz = Math.floor(z / T), L = []; for(let dz = -r; dz <= r; dz++) for(let dx = -r; dx <= r; dx++){ const d2 = dx * dx + dz * dz; if(d2 <= r * r) L.push({ cx:ox + dx, cz:oz + dz, d2:d2 }); } L.sort(function(a, b){ return a.d2 - b.d2 || a.cx - b.cx || a.cz - b.cz; }); return L; }
  function atualizar(x, z){
    let construidos = 0, descartados = 0; const querer = anel(x, z, raio), manter = new Set(anel(x, z, raio + 1).map(function(c){ return chave(c.cx, c.cz); }));
    for(let i = 0; i < querer.length && construidos < orc; i++){ const c = querer[i], k = chave(c.cx, c.cz); if(!mapa.has(k)){ mapa.set(k, D.construir(c.cx, c.cz)); construidos++; } }
    for(const k of Array.from(mapa.keys())){ if(descartados >= orcDesc) break; if(!manter.has(k)){ const p = k.split(','); D.descartar(mapa.get(k), +p[0], +p[1]); mapa.delete(k); descartados++; } }
    return { construidos:construidos, descartados:descartados, ativos:mapa.size, completo:querer.every(function(c){ return mapa.has(chave(c.cx, c.cz)); }) };
  }
  return { atualizar:atualizar, carregarIniciais:function(x, z){ const q = anel(x, z, raio); q.forEach(function(c){ const k = chave(c.cx, c.cz); if(!mapa.has(k)) mapa.set(k, D.construir(c.cx, c.cz)); }); return { ok:true, n:q.length, lista:q.map(function(c){ return { cx:c.cx, cz:c.cz }; }) }; },
    descartarTudo:function(){ const n = mapa.size; Array.from(mapa.keys()).forEach(function(k){ const p = k.split(','); D.descartar(mapa.get(k), +p[0], +p[1]); }); mapa.clear(); return n; },
    ativos:function(){ return mapa.size; }, tem:function(cx, cz){ return mapa.has(chave(cx, cz)); }, objetos:function(){ return Array.from(mapa.values()); } };
}
//<<< FIM DO TRECHO ORIGINAL 79
//>>> TRECHO ORIGINAL 80
function _krLetrasEmpurrar(P, c, R){   // círculo (P, raio R) contra a caixa do glifo; altera P in place
  const co = Math.cos(c.rot), si = Math.sin(c.rot), dx = P.x - c.x, dz = P.z - c.z, lx = dx * co - dz * si, lz = dx * si + dz * co, hw = 2.5 * c.k * (c.fw || 1), hd = 0.5 * c.k;
  const px = Math.max(-hw, Math.min(hw, lx)), pz = Math.max(-hd, Math.min(hd, lz)); let nx = lx - px, nz = lz - pz, d = Math.hypot(nx, nz), ex, ez;
  if(d >= R) return false;
  if(d > 1e-6){ ex = px + nx / d * R; ez = pz + nz / d * R; }
  else { const sx = hw - Math.abs(lx), sz = hd - Math.abs(lz); if(sx < sz){ ex = (lx >= 0 ? 1 : -1) * (hw + R); ez = lz; } else { ex = lx; ez = (lz >= 0 ? 1 : -1) * (hd + R); } }
  P.x = c.x + ex * co + ez * si; P.z = c.z - ex * si + ez * co; return true;
}
//<<< FIM DO TRECHO ORIGINAL 80
//>>> TRECHO ORIGINAL 81
const KR_ARV_CEL = 48, KR_ARV_GRADE = 24, KR_ARV_ABISMO_Y = -40, KR_ARV_PASSO = 0.7, KR_ARV_CARGA = 140, KR_ARV_DESCARGA = 185, KR_ARV_CELS = 6;
const KR_ARV_NIVEIS = {   /* [KR-EAV8] níveis de qualidade: raio de carga/descarga dos chunks, névoa e detalhe das árvores */
  alto:{ carga:140, descarga:185, fogPerto:45, fogLonge:150, copas:2, detCopa:1, segTronco:9 },
  medio:{ carga:118, descarga:158, fogPerto:40, fogLonge:120, copas:2, detCopa:1, segTronco:7 },
  baixo:{ carga:100, descarga:135, fogPerto:32, fogLonge:95, copas:1, detCopa:1, segTronco:6 }
};
const KR_ARV_Q = { nivel:'alto', forcar:null, carga:140, descarga:185, fogPerto:45, fogLonge:150, copas:2, detCopa:1, segTronco:9 };
//<<< FIM DO TRECHO ORIGINAL 81
//>>> TRECHO ORIGINAL 82
const KR_ARV_REGIOES = [
  { id:'clareira', nome:'Clareira Ancestral', x:0, z:0, r:42, mx:8, mz:-6, cor:0xf2e2a0 },
  { id:'raizes', nome:'Raízes Fechadas', x:-110, z:-60, r:48, mx:-110, mz:-60, cor:0xc98b4a },
  { id:'copas', nome:'Copas e Pontes', x:100, z:-95, r:60, mx:60, mz:-70, cor:0x7ad6a0 },
  { id:'rio', nome:'Rio Seco e Cachoeira', x:20, z:140, r:60, mx:20, mz:118, cor:0x6fb7e8 },
  { id:'coracao', nome:'Coração da Árvore', x:0, z:-210, r:48, mx:20, mz:-180, cor:0xff9ad0 }
];
function _krArvRng(s){ let a = s >>> 0; return function(){ a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function _krArvSm(t){ t = t < 0 ? 0 : (t > 1 ? 1 : t); return t * t * (3 - 2 * t); }
function _krArvRioZ(x){ return 140 + 12 * Math.sin(x * 0.03); }
//<<< FIM DO TRECHO ORIGINAL 82
//>>> TRECHO ORIGINAL 83
const KR_ARV_GUARD = {
  nome:'Guardião Ancestral', ic:'🌳', local:{ x:20, z:-180 }, raio:7,
  simbolos:[ { id:'sol', ic:'☀️', nome:'Sol' }, { id:'agua', ic:'💧', nome:'Água' }, { id:'terra', ic:'🌱', nome:'Terra' } ],
  rodadas:[ ['sol', 'agua'], ['agua', 'terra', 'sol'], ['terra', 'sol', 'agua', 'terra'] ],
  causa:{
    sinais:'👀 Você observa o Guardião: as raízes estão secas, o rio sumiu, os bichos foram embora e o brilho do Coração quase apagou.',
    q:'Qual é a causa de tudo isso?',
    opcoes:[ { t:'A água parou de circular e as raízes não conseguem beber' }, { t:'As folhas ficaram verdes demais' }, { t:'Apareceram bichos demais na floresta' } ],
    certa:0, dica:'Olhe os sinais de novo: raízes secas e rio sumido. O que falta chegar até as raízes?',
    explica:'Isso! Sem água circulando, as raízes secam, a árvore enfraquece e os bichos perdem comida e abrigo. Tudo depende de tudo.'
  },
  cadeia:[
    { q:'☀️ Sol  →  🌿 Planta  →  ❓', opcoes:[ { t:'🐆 Onça' }, { t:'🐇 Cutia, que come as plantas' }, { t:'🍄 Fungo' } ], certa:1, dica:'Quem se alimenta direto das plantas? Pense em um bicho que come folhas e frutos.', explica:'Isso! A cutia é herbívora: ela vive das plantas.' },
    { q:'🌿 Planta  →  🐇 Cutia  →  ❓', opcoes:[ { t:'🐆 Onça, que caça a cutia' }, { t:'☀️ Sol' }, { t:'🌱 Semente' } ], certa:0, dica:'Quem se alimenta da cutia? Um predador.', explica:'Isso! A onça é predadora e ajuda a manter os bichos em equilíbrio.' },
    { q:'🐆 Onça  →  ❓  →  de volta ao solo e às plantas', opcoes:[ { t:'🍄 Fungos e outros decompositores devolvem nutrientes ao solo' }, { t:'🌫️ Névoa' }, { t:'🪨 Pedras' } ], certa:0, dica:'O que acontece com folhas e bichos que caem no chão? Quem transforma isso em adubo?', explica:'Isso! Os decompositores fecham o ciclo: o que cai vira adubo e a floresta cresce de novo.' }
  ],
  libertacao:[
    'O Guardião respira fundo. As raízes bebem a água que voltou a correr e o brilho do Coração se acende, quente e dourado.',
    'Você não lutou: você observou, entendeu a causa e restaurou o ciclo. Foi assim que o Guardião foi libertado.'
  ],
  encerramento:{
    titulo:'Protetora da Vida', fragmento:'Fragmento da Vida',
    linhas:[
      'As raízes se reconectam, as cachoeiras voltam a cair e flores brotam por toda a clareira. Os bichos retornam, um a um.',
      'O Fragmento da Vida repousa em suas mãos e Dona Jatobá sorri: a partir de hoje você é a Protetora da Vida.',
      '🌊 Mas o Fragmento do Ritmo pulsa no mar... O Reino Submarino precisa de você.'
    ]
  }
};
//<<< FIM DO TRECHO ORIGINAL 83

export { MODOS_CAMERA_MUNDO_DINAMICA_VALIDOS, modoCameraMundoDinamicaEhValido, verificarSuporteWebXRMundoDinamica, mostrarFalhaCriacaoWebGL, criarRendererComFallback, uniformsEstrelas, materialEstrelas, gerarTexturaViaLactea, texturaViaLactea, materialViaLactea, viaLacteaMesh, TAMANHO_TEXTURA_ROSTO, gerarTexturaRostoCeleste, TEXTURAS_ROSTO_SOL, TEXTURAS_ROSTO_LUA, gerarTexturaHaloCeleste, texturaHaloSol, materialHaloSol, spriteHaloSol, PERSONAGENS_HISTORIA_LUA, LUGARES_HISTORIA_LUA, ACOES_HISTORIA_LUA, LICOES_HISTORIA_LUA, REFLEXOES_LUA, sortear, gerarHistoriaLua, gerarTexturaRastroEstrela, TEXTURA_RASTRO_ESTRELA, materialRastroEstrela, spriteRastroEstrela, ABERTURAS_DESEJO, TEMAS_DESEJO, HUB_REGIOES_CFG, hubRegiaoEm, _hubBaixaFreq, TIPOS_BIOMA, _ruidoAnelE2, ANEL_BACIAS_E2, EXPANSAO_HUB_E4, MACICOS_E4, CORES_FLOR_CHUNK, materiaisFlorChunk, MAX_ARVORES_POR_CHUNK, MAX_FLORES_POR_CHUNK, geoTouceira, swLerp, swAngDiff, swEaseInOutQuad, swEaseOutQuad, piscarBrancoEntidade, DIST_MIN_ALDEIA_CHUNKS, PROB_ALDEIA_POR_CHUNK, gruposAldeiasAborigenes, NOMES_NPC_MUNDO, FALAS_NPC_MUNDO, PERFIS_GRAFICOS, _perfilJanela5H, registrarAmostraPerformance5H, chunksVoxelAtivos, colunasVoxelModificadas, geometriaCuboVoxelPreview, materiaisPreviewVoxelPorTipo, obterMaterialPreviewVoxel, raycasterMineracaoVoxel, ALCANCE_MINERACAO_VOXEL, ICONES_DROP_VOXEL, NIVEL_OCEANO, corFundoLago, MARGEM_SEGURANCA_SUBMERSAO, cenaCavernaInterior, luzAmbienteCaverna, TIPOS_CAVERNA_C2, _CRIST_PADRAO_C2, PERFIS_CAVERNA_C2, logCS, cenaSubmersaInterior, PERFIL_VISUAL_SUBMERSA_BASE, criarDadosSubmersaTesteCS, CS_ENTRADA_COND_MAX, CS_PASSO_AMOSTRA_INCLINACAO, CS_RAIO_DEPRESSAO, CS_RAIO_AGUA_PROXIMA, CS_CELULA_SORTEIO, CS_FATOR_SOLO_POCA, _csClamp01, CS_NAT_TIPOS, CS_NAT_SAL_DESEMPATE, CS_NAT_MARGEM_DESEMPATE, CS_NAT_APARENCIA, CS_VERSAO_DNA, CS_ESTRUTURAS_DNA, CS_ESPECIES_DNA, CS_CHAVES_RECOMPENSA, CS_MAX_SEMENTES_VISITA, _csArred, classificarGeologiaCS, CS_TEMAS_SUBMERSA, CS_RAIO_REGIAO_TEMATICA, PERFIS_TEMA_SUBMERSA_CS, CS_BOLSAO_TODA_CAMARA, CS_DIRS_GRAFO, CS_MODULOS_POR_ESTRUTURA, CS_MODULOS_POR_TEMA, CS_SAIDA_POR_TEMA, _csEscolhaPonderada, _csTemEspecie, _csObjetivosDe, montarPapeisSubmersaCS, _csChave, _csDadosDoGrafo, _csCriarBolsao, CS_ABISMO_ESC, _csLayoutAbismoV375, ESTADOS_NADO_CS, CFG_NADO_CS_PADRAO, normalizarCfgNadoCS, criarNadadorCS, _csDifAngulo, _csAproximar, aplicarImpactoNadadorCS, CS_CORRENTE_TIPOS, CS_CORRENTE_VEL, CS_CORRENTE_MAX, CS_CORRENTE_AVISO, CS_CORRENTE_PISO_RAMPA, correnteDoVolumeCS, _csDistanciasAteSaida, CS_MAX_TENTATIVAS_CAVERNA, CS_MARGEM_ALCANCE_OXIGENIO, _csDistNos, _csDijkstra, pontosCheckpointCS, CS_NAV_FATOR_MIN, CS_NAV_TOL_INTERMEDIARIO, CS_NAV_TOL_FINAL, _csChaveAresta, criarGrafoNavegacaoCS, CS_ESTADOS_MISSAO_NPC, CS_NPC_CFG_NADO, CS_NPC_CFG_OXIGENIO, CS_NPC_MARGEM_ALCANCE, CS_NPC_INEFICIENCIA, CS_NPC_FOLGA_ESPERA, CS_NPC_FOLGA_VOLTA, CS_NPC_ANTECEDENCIA, CS_NPC_RECUPERA_ATE, CS_NPC_REPLAN, CS_NPC_DIST_ESPERA, CS_NPC_MOVEU_ALVO, cfgNpcNadoCS, resgatarNpcSubmersoCS, comandarNpcSubmersoCS, bloquearBolsaoNpcCS, liberarBolsaoNpcCS, bloquearNoNpcCS, segundosDeArNpcCS, tempoEntrePontosNpcCS, tempoRotaNpcCS, CS_BOLSAO_INTERMITENTE, CS_BOLSAO_AVISO, CS_BOLSAO_FOLGA_CHEGADA, CS_BOLSAO_ROTA_FATOR, CS_BLOQUEIO_FRACAO_ALCANCE, CS_BLOQUEIO_DURACAO, CS_BLOQUEIO_MODULO_MAX, CS_EVENTO_BOLSAO_VISITA_MIN, CS_EVENTO_BOLSAO_INTERVALO, CS_EVENTO_BOLSAO_DURACAO, _csHashStr, _csBolqueadoEmItem, _csBolsaoEstadoEm, liberarBolsaoCS, nosDeBolsoesOcupadosCS, CS_CARDUME_ESPECIES, CS_CARDUME_PAPEIS, CS_CARDUME_MAX, CS_CARDUME_MAX_PEIXES, CS_CARDUME_RAIO_COLISAO, CS_CARDUME_MARGEM_TUNEL, CS_CARDUME_DIST_ATIVA, CS_CARDUME_PASSO_LONGE, CS_CARDUME_PASSO_MAX, CS_CARDUME_ACEL, CS_CARDUME_GIRO, CS_CARDUME_ARRASTO_CORRENTE, CS_CARDUME_CHANCE_LOCAL, CS_CARDUME_TOL_WP, CS_CARDUME_TOL_FIM, CS_CARDUME_TEMPO_PRESO, _csCardumeEspecies, _csCardumeSorteio, CS_CARDUME_RAIO_MEDO, CS_CARDUME_FATOR_CALMA, CS_CARDUME_TEMPO_CALMA, CS_CARDUME_MULT_FUGA, CS_CARDUME_REPLANO_FUGA, CS_GUIA_DIST_ATIVA, CS_GUIA_DIST_ESPERA, CS_GUIA_MULT_ESPERA, CS_GUIA_MULT_ANDA, CS_GUIA_CHANCE, CS_GUIA_CHANCE_VERDADE, CS_GUIA_RAIO_CHEGADA, CS_GUIA_REPLANO, CS_CARDUME_LUZ_MAX, CS_CARDUME_LUZ, CS_MALHA_ESTILO, CS_MALHA_DIST_VISIVEL, CS_MALHA_VARIACAO_TAMANHO, CS_MALHA_COMP_GEO, CS_CRIATURAS_ESCALA, _csClamp01Seg, _csSuaveCS, CS_PIRANHA_CICLO, CS_PIRANHA_FASES, faseCicloPiranhaCS, posePiranhaCS, aplicarPosePiranhaCS, CS_AGUA_VIVA_RAIO_ZONA, CS_AGUA_VIVA_TRANSICAO_S, ondularBordaAguaVivaCS, descartarModeloCriaturaCS, CS_CARANGUEJO_ESCALA, CS_CARANGUEJO_CICLO, CS_CARANGUEJO_FASES, CS_CARANGUEJO_BLINDADO_MIN, CS_CARANGUEJO_VULNERAVEL_MIN, CS_CARANGUEJO_PONTO_FRACO_TRAS, faseCicloCaranguejoCS, brilhoCristalCaranguejoCS, pontoFracoCaranguejoCS, poseGarraCaranguejoCS, posePernaCaranguejoCS, _csGCor3, CS_ENGOLIDOR_ESCALA, CS_ENGOLIDOR_CICLO, CS_ENGOLIDOR_FASES, CS_ENGOLIDOR_BOLHAS, CS_ENGOLIDOR_BOLHAS_BARRIGA, CS_ENGOLIDOR_BOCA, _csFracCS, faseCicloEngolidorCS, CS_SERPENTE_ESCALA, CS_SERPENTE_SEGMENTOS, CS_SERPENTE_ESPACO, CS_SERPENTE_ANEIS, CS_SERPENTE_CICLO, CS_SERPENTE_FASES, CS_SERPENTE_VEL, faseCicloSerpenteCS, criarRotaSerpenteCS, pontoNaRotaSerpenteCS, CS_GUARDIAO_ESCALA, CS_GUARDIAO_FASES, CS_GUARDIAO_TRANSICAO, CS_GUARDIAO_ONDAS, CS_GUARDIAO_SETAS, CS_GUARDIAO_BOLHAS, CS_GUARDIAO_COR_NUCLEO, CS_GUARDIAO_COR_CORPO, FLAG_BALANCO_PEIXES_CS, CS_BALANCO_PEIXE, _csMalhaTempoU, _csGlslBalancoPeixe, _csBalancoPeixeJS, vincularMalhaCardumesCS, desvincularMalhaCardumesCS, _csMalhaEscreverMatriz, CS_TESOURO_MAX, CS_TESOURO_RAIO_COLETA, CS_TESOURO_MARGEM, CS_TESOURO_MAX_DESCOBERTAS, CS_TESOURO_PAGAMENTO, CS_TESOURO_BONUS_VISITA, CS_EVENTOS_EMERGENTES, CS_EVENTOS_PRIMEIRO, CS_EVENTOS_INTERVALO, CS_EVENTO_CORRENTE_RAMPA, CS_EVENTO_CORRENTE_FATORES, CS_EVENTO_CARDUME_DIST, CS_CHUVA_CAVERNA, criarEstadoChuvaCavernaCS, resumoSessaoSubmersaCS, FLAG_CRIATURAS_PRIORIZAM_NPC_CS11B, CS_PRIORIDADE_NPC, CS_PRIORIDADE_ALCANCE, CS_PRIORIDADE_RAIO_ESCOLTA, CS_PRIORIDADE_FATOR_ESCOLTA, CS_PRIORIDADE_FATOR_SEM_AR, CS_PRIORIDADE_AR_BAIXO, _csPrioDist, _csPrioPtOk, pesoPrioridadeNpcCS, _csIaDist, _csIaOk, _csIaPosAlvo, _csIaYawPara, _csIaAtacar, FLAG_IA_ESPECIAIS_CS9_4E, CS_IA_ESPECIAIS_CS94, CS_IA_CFG94, CS_ENG94_F_CHEIO, CS_ENG94_F_SOLTA, CS_ENG94_F_TOTAL, CS_ENG94_RECUSA_FIXA, _CS_EIXO94, _csIaCentroNo94, _csIaPontosTunel94, FLAG_IA_GUARDIAO_CS9_5C, CS_IA_CFG95, CS_G95_ONDA_VEL, CS_G95_NUCLEO, CS_G95_RECUSA_FIXA, faseCicloGuardiaoCS, FLAG_NPC_FALAS_CS11, CS_FALA_DURACAO, CS_FALA_INTERVALO_MIN, CS_FALA_ALTURA, CS_FALAS_NPC, _csDesenharBalaoCS, CS_CHECKPOINT_VERSAO, CS_CHECKPOINT_RANK, CS_CHECKPOINT_MAX_COLETADOS, CS_CHECKPOINT_ALTURA_AR, _csNumOkCP, _csPontoCPValidoCS, opcoesFalhaCS, resumoCheckpointsCS, CS_DECOR_TRIS_MAX, CS_PAL, _csvGeo, _csvBase, _csvM, _csvN, _csvV, _csvC, _csvQ, _csvE, _csvS, _csvP, _csvUp, _csvD, _csvAcum, _csvAddM, _csvAdd, _csvSeg, FLAG_LIGACAO_CRIATURAS_CS9_3E, FLAG_ESPECIAIS_CS_V375, FLAG_LIGACAO_GUARDIAO_CS9_5D, CS_CRIATURA_RAIO_VISIVEL, CS_EMPURRAO_TEMPO, CS_LENTIDAO_RESIDUO, CS_GOLPE_RAIO, CS_GOLPE_RAIO_FRACO, CS_GOLPE_DANO, CS_GOLPE_DANO_PESADO, OC_MUNDO_TAM, OC_ENTRADA_LIVRE, OC_MAX_GRUPOS_FLORA, OC_MAX_ESTRUTURAS, OC_MAX_TESOUROS, OC_ESTRUTURA_RAIO, OC_RELEVO_AMP, _ocHash2, _ocRuido, OC_PROF_MIN_ENTRADA, avaliarEntradaOceanoOC, _letreiroPlacaE7, KR_criarFluxoChunks, _krLetrasEmpurrar, KR_ARV_CEL, KR_ARV_GRADE, KR_ARV_ABISMO_Y, KR_ARV_PASSO, KR_ARV_CARGA, KR_ARV_DESCARGA, KR_ARV_CELS, KR_ARV_NIVEIS, KR_ARV_Q, KR_ARV_REGIOES, _krArvRng, _krArvSm, _krArvRioZ, KR_ARV_GUARD };
concluir('lote-folha-10', __t0);
