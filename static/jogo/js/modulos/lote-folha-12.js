// [M5 Etapa 6] Lote de funções/constantes folha (fechadas: só usam o próprio lote, THREE e globais do navegador), movidas na Etapa 6. Os trechos entre os marcadores são ORIGINAIS de modulo-principal.js,
// movidos sem alterar a lógica (sha256 no manifesto).
import { marcar, concluir } from '../nucleo/registro-modulos.js';
import { THREE } from '../nucleo/carregador-three.js';
const __t0 = marcar('lote-folha-12');
//>>> TRECHO ORIGINAL 1
function animarCabeloElemental(chama, delta, tempoTotalAtual){
  for(const p of chama.pontas){
    const pulso = 1 + Math.sin(tempoTotalAtual*6 + p.fase)*0.22;
    p.mesh.scale.setScalar(p.escalaBase * pulso);
    p.mesh.rotation.z = Math.sin(tempoTotalAtual*4.5 + p.fase)*0.3;
    p.mesh.position.y = p.yBase + Math.sin(tempoTotalAtual*5 + p.fase)*0.025;
  }
}
// Paletas: fogo = amarelo-dourado → laranja → vermelho; gelo = branco →
// azul bem claro (fogo branco/congelado, nunca um cabelo só "pintado de
// branco" — ver pedido seção 2).
const PALETA_CHAMA_FOGO = [0xffe066, 0xff9a3d, 0xff5a1e, 0xffcc33, 0xff7a2e];
const PALETA_CHAMA_GELO = [0xffffff, 0xdff6ff, 0x9fdcff, 0xf2fcff, 0xbfe9ff];
//<<< FIM DO TRECHO ORIGINAL 1
//>>> TRECHO ORIGINAL 2
const CORES_ELEMENTAL_CABELO = { fogo: 0xff6a1e, gelo: 0xaee7ff };
const _corCabeloAlvoTemp = new THREE.Color(); // buffer reutilizado no lerp por frame, mesmo padrão de _corRoupaAlvoTemp
// ---------------------------------------------------------------------
// o braço/perna como uma única peça rígida" — reorganizar o avatar numa
// hierarquia de articulações (ombro→cotovelo→pulso, quadril→joelho→
// tornozelo), reutilizável por TODO o sistema de animação (não só o
// soco). DECISÃO DE RISCO MÍNIMO: os pivôs de nível superior continuam
// se chamando exatamente `bracoEsquerdo`/`bracoDireito`/`pernaEsquerda`/
// `pernaDireita` — os MESMOS objetos (mesmo tipo THREE.Group, mesma
// posição/pivô de ombro/quadril) que já eram lidos e escritos em
// dezenas de lugares no arquivo (caminhada, corrida, natação, voo,
// mineração, poses sentado/deitado, item na mão, etc.). Nenhum desses
// pontos precisou ser tocado: eles continuam girando só o ombro/quadril,
// exatamente como sempre — a diferença é que agora cada um TEM, por
// dentro, uma 2ª e 3ª articulação (cotovelo/pulso, joelho/tornozelo)
// que ficam em rotação 0 (repouso) a menos que algo as anime
// explicitamente (por ora, só o soco, ver animarMembrosAvatar). Os
// comprimentos de cada segmento foram calculados para somar EXATAMENTE
// o mesmo alcance ombro→mão / quadril→pé de antes, então com as novas
// articulações em 0 o avatar tem a MESMA silhueta visual de antes.
// [NOVO — Etapa 4/10, 24-8-26] Constantes de posição-base do ombro/quadril
// extraídas dos valores mágicos que já existiam (lado*0.29/lado*0.155),
// sem mudar nenhum valor — só dão nome pra elas poderem ser reaproveitadas
// por aplicarProporcoesCorpoAvatar() (mais abaixo) na hora de recalcular a
// LARGURA de ombro/quadril a partir do slider do jogador, sem duplicar o
// número mágico em dois lugares.
const OMBRO_X_BASE = 0.29;
const QUADRIL_X_BASE = 0.155;
//<<< FIM DO TRECHO ORIGINAL 2
//>>> TRECHO ORIGINAL 3
const texturaEmblemaAvatar = (function(){
  const tam = 128;
  const cv = document.createElement('canvas');
  cv.width = tam; cv.height = tam;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#e9c94a';
  ctx.beginPath();
  ctx.moveTo(tam*0.5, tam*0.05);
  ctx.lineTo(tam*0.93, tam*0.27);
  ctx.lineTo(tam*0.93, tam*0.62);
  ctx.quadraticCurveTo(tam*0.5, tam*1.03, tam*0.07, tam*0.62);
  ctx.lineTo(tam*0.07, tam*0.27);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7a5a12';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = '#1c3a6b';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ZC', tam*0.5, tam*0.44);
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('HUB', tam*0.5, tam*0.66);
  return new THREE.CanvasTexture(cv);
})();
const emblemaAvatar = new THREE.Mesh(
  new THREE.PlaneGeometry(0.095, 0.095),
  new THREE.MeshBasicMaterial({ map:texturaEmblemaAvatar, transparent:true, depthWrite:false })
);
//<<< FIM DO TRECHO ORIGINAL 3
//>>> TRECHO ORIGINAL 4
const materiaisLumi = {
  corpo:       new THREE.MeshStandardMaterial({ color:0xE3342B, roughness:0.35 }),
  cabeca:      new THREE.MeshStandardMaterial({ color:0x141414, roughness:0.5 }),
  pinta:       new THREE.MeshStandardMaterial({ color:0x141414, roughness:0.5 }),
  linhaDorsal: new THREE.MeshStandardMaterial({ color:0x141414, roughness:0.5 }),
  olho:        new THREE.MeshStandardMaterial({ color:0xffffff, roughness:0.2 }),
  pupila:      new THREE.MeshStandardMaterial({ color:0x0a0a0a, roughness:0.2 }),
  antena:      new THREE.MeshStandardMaterial({ color:0x222222, roughness:0.5 }),
  asa:         new THREE.MeshStandardMaterial({ color:0xffffff, roughness:0.15, transparent:true, opacity:0.55 }),
};
//<<< FIM DO TRECHO ORIGINAL 4
//>>> TRECHO ORIGINAL 5
const DURACAO_SILENCIO_LUMI_MS = 90000; // 90s de silêncio por pedido do avatar
const REACOES_SILENCIO_LUMI = [
  'Tá bom, tá bom... 🤐',
  'Ok, fico quietinha!',
  'Combinado, silêncio! 🤫',
];
// Fase L4.1 — 35% de chance de, na hora da fala periódica, ser o AVATAR
// quem fala em vez da Lumi: ele reclama que ela é tagarela e manda ela
// calar por conta própria (mesma duração de silêncio da tecla M), sem
// precisar do jogador apertar nada. Reaproveita o mesmo temporizador
// `_lumiProximaFalaEm`/`lumiPodeFalar()` da fala periódica — não é um
// gatilho novo. Balão nasce em cima do AVATAR (grupoAvatar), não da
// Lumi, e não dispara o toast nem a reaçãozinha de `mandarLumiCalar()`
// (essas duas coisas são exclusivas do pedido manual via tecla M), pra
// não nascerem dois balões ao mesmo tempo.
const CHANCE_AVATAR_MANDA_CALAR_TAGARELA = 0.35;
const FRASES_AVATAR_TAGARELA_LUMI = [
  'Lumi, você é muito tagarela! Um pouco de silêncio, por favor! 😅',
  'Pera aí, Lumi... será que dá pra ficar quietinha um pouquinho?',
  'Nossa, Lumi, você não para de falar! Preciso de um instante de paz!',
  'Lumi, sua tagarela! Deixa eu curtir o silêncio um pouquinho! 🤭',
];
//<<< FIM DO TRECHO ORIGINAL 5
//>>> TRECHO ORIGINAL 6
function linhaSliderConfigGlobal(chave, rotulo, valor, min, max, passo, inteiro){
  const exibicao = inteiro ? Math.round(valor) : valor.toFixed(2);
  return `<div style="margin-bottom:12px;">
    <div style="display:flex; justify-content:space-between; font-size:12px; margin-bottom:4px;"><span>${rotulo}</span><span style="opacity:0.7;">${exibicao}</span></div>
    <input type="range" data-slider-config-global="${chaveParaCampoConfig(chave)}" min="${min}" max="${max}" step="${passo}" value="${valor}" style="width:100%;">
  </div>`;
}
function linhaToggleConfigGlobal(chave, rotulo, valor, desabilitado){
  const campo = chaveParaCampoConfig(chave);
  return `<label style="display:flex; align-items:center; justify-content:space-between; gap:10px; padding:8px 0; font-size:12px; ${desabilitado?'opacity:0.5;':''}">
    <span>${rotulo}</span>
    <input type="checkbox" data-toggle-config-global="${campo}" ${valor?'checked':''} ${desabilitado?'disabled':''}>
  </label>`;
}
function chaveParaCampoConfig(chaveKebab){
  const MAPA_CAMPOS_CONFIG_GLOBAL = {
    'volume-mestre':'volumeMestre', 'volume-sons':'volumeSons', 'volume-musica':'volumeMusica', 'volume-voz-npc':'volumeVozNpc',
    'permitir-domesticar-lobos':'permitirDomesticarLobos', 'raio-aviso-lobo':'raioAvisoLoboLumi',
    'auto-save-ativo':'autoSaveAtivo', 'fases-lua-ativo':'fasesLuaAtivo'
  };
  return MAPA_CAMPOS_CONFIG_GLOBAL[chaveKebab] || chaveKebab;
}
// Recalcula e aplica os 3 ganhos de áudio + volume do NPCVoiceManager a
// partir de estadoJogador.configuracaoGlobal — chamada ao mover qualquer
// slider de áudio e 1x no boot (ver chamada perto de aplicarPerfilGrafico
// no boot). Preserva os valores-base de cada sistema (0.35 do
// masterGainAudio etc.) multiplicando por cima, em vez de substituí-los —
// assim nenhum balanceamento de áudio já calibrado é perdido.
const _VOLUME_BASE_SONS_NATURAIS = 0.35;//<<< FIM DO TRECHO ORIGINAL 6
//>>> TRECHO ORIGINAL 7
const DISTANCIA_ALCANCE_LUMI_TUTORIAL = 1.3; // metros
// Seta 3D simples (cone amarelo boiando, girando devagar) que aponta pro
// alvo atual do tutorial — primeiro a bolha da Lumi (Step 1), depois a
// barra de saída da jaula (Step 2). Reaproveita o mesmo padrão de
// mostrarBalaoFala() (anexar como filho do objeto-alvo em vez de calcular
// posição/mundo manualmente todo frame).
function criarSetaGuiaTutorial(){
  const seta = new THREE.Mesh(
    new THREE.ConeGeometry(0.12, 0.3, 8),
    new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0x664400, emissiveIntensity: 0.6 })
  );
  seta.rotation.x = Math.PI; // ponta pra baixo, apontando pro alvo logo abaixo dela
  seta.name = 'setaGuiaTutorial';
  return seta;
}
//<<< FIM DO TRECHO ORIGINAL 7
//>>> TRECHO ORIGINAL 8
function limparObjetoTutorial(objeto){
  if(!objeto) return;
  try{
    objeto.traverse(function(filho){
      if(!filho.isMesh) return;
      if(filho.geometry) filho.geometry.dispose();
      let dentroDoCloneLumi = false;
      let p = filho;
      while(p){ if(p.name === 'Lumi'){ dentroDoCloneLumi = true; break; } p = p.parent; }
      if(!dentroDoCloneLumi && filho.material){
        if(Array.isArray(filho.material)) filho.material.forEach(function(m){ m.dispose(); });
        else filho.material.dispose();
      }
    });
  }catch(erro){
    console.error('[Tutorial Lumi] Erro ao descartar geometrias/materiais (objeto será removido da cena mesmo assim):', erro);
  }
}
//<<< FIM DO TRECHO ORIGINAL 8
//>>> TRECHO ORIGINAL 9
const texturaSombraAvatar = (function(){
  const tam = 64;
  const cv = document.createElement('canvas');
  cv.width = tam; cv.height = tam;
  const ctx = cv.getContext('2d');
  const grad = ctx.createRadialGradient(tam/2,tam/2,0,tam/2,tam/2,tam/2);
  grad.addColorStop(0, 'rgba(0,0,0,0.45)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0,0,tam,tam);
  return new THREE.CanvasTexture(cv);
})();
const sombraAvatar = new THREE.Mesh(
  new THREE.PlaneGeometry(0.7, 0.7),
  new THREE.MeshBasicMaterial({ map:texturaSombraAvatar, transparent:true, depthWrite:false })
);
//<<< FIM DO TRECHO ORIGINAL 9
//>>> TRECHO ORIGINAL 10
const matPenaAsaMagica = new THREE.MeshStandardMaterial({
  color:0xffffff, emissive:0xffe9c2, emissiveIntensity:0.5, roughness:0.4,
  transparent:true, opacity:0.92, side:THREE.DoubleSide
});
function criarAsaLadoMagica(lado){
  const asa = new THREE.Group();
  const nPenas = 5;
  for(let i=0;i<nPenas;i++){
    const t = i/(nPenas-1);
    const largura = 0.1 + t*0.05;
    const comprimento = 0.55 - t*0.22;
    const pena = new THREE.Mesh(new THREE.PlaneGeometry(largura, comprimento), matPenaAsaMagica);
    pena.position.set(lado*(0.1 + t*0.42), 0.05 + t*0.12, 0);
    pena.rotation.z = lado * (0.15 + t*0.5);
    pena.rotation.y = lado * 0.3;
    asa.add(pena);
  }
  return asa;
}
//<<< FIM DO TRECHO ORIGINAL 10
//>>> TRECHO ORIGINAL 11
const NUM_FLORES_COLETAVEIS = 100;
// [NOVO — pedido do usuário: "deixa as flores de fogo e gelo maiores"]
// Fator aplicado por CIMA de FATOR_ESCALA_MUNDO (que já escala o mundo
// todo em +5%) só para estas flores — deixa a silhueta (pétalas + caule
// + centro + brilho + partículas) ~75% maior, sem tocar nas geometrias
// compartilhadas (geoPetalaFlorColetavel etc.) nem nos valores internos
// de escala de cada pétala/caule dentro de criarFlorColetavel(): só a
// escala do GRUPO inteiro de cada flor plantada é multiplicada por este
// fator (ver uso em flor.grupo.scale.setScalar(...) no laço de plantio).
const ESCALA_VISUAL_FLOR_COLETAVEL = 1.75;
//<<< FIM DO TRECHO ORIGINAL 11
//>>> TRECHO ORIGINAL 12
const geoPetalaFlorColetavel = new THREE.SphereGeometry(0.5, 6, 5, 0, Math.PI*2, 0, Math.PI*0.55);
const geoCauleFlorColetavel = new THREE.CylinderGeometry(0.025, 0.035, 1, 5);
const geoCentroFlorColetavel = new THREE.SphereGeometry(0.14, 8, 6);
const matCauleFlorColetavel = new THREE.MeshStandardMaterial({ color:0x2f6b2a, roughness:0.85 });
const MATERIAIS_FLOR_COLETAVEL = {
  fogo: {
    petala: new THREE.MeshStandardMaterial({ color:0xff5a2e, emissive:0xaa2200, emissiveIntensity:0.35, roughness:0.5, side:THREE.DoubleSide }),
    centro: new THREE.MeshStandardMaterial({ color:0xfff2b0, emissive:0xffb020, emissiveIntensity:0.9, roughness:0.3 }),
    brilho: 0xff7a3d,
  },
  gelo: {
    petala: new THREE.MeshStandardMaterial({ color:0x7fd4ff, emissive:0x2277aa, emissiveIntensity:0.3, roughness:0.35, side:THREE.DoubleSide }),
    centro: new THREE.MeshStandardMaterial({ color:0xffffff, emissive:0x9fe8ff, emissiveIntensity:0.8, roughness:0.2 }),
    brilho: 0x8fe1ff,
  }
};
//<<< FIM DO TRECHO ORIGINAL 12
//>>> TRECHO ORIGINAL 13
const ALTURA_TUBO_AURA_ELEMENTAL = 1.55;
// [NOVO v366 — pedido do usuário: "pôr as partículas pra cobrirem a
// cabeça do avatar como se fosse uma chama de fogo"] Faixa de altura e
// raio exclusiva das PARTÍCULAS (não mexe no tubo acima, que o v362
// fixou de propósito pra não passar da altura da cabeça — isso continua
// valendo, a chama fica por cima dele). A base da faixa (1.55) emenda
// exatamente onde o tubo termina; o topo (2.3) fica bem acima do cabelo
// do avatar (cabeça real ≈ y 1.75–1.8 neste mesmo espaço de coordenadas,
// ver ANCORA_CABECA/grupoCabecaAvatar). O raio começa largo o bastante
// pra abraçar a cabeça toda e afunila até quase 0 no topo — é essa
// afunilagem que lê como "chama", não uma nuvem cilíndrica.
const ALTURA_FLAMA_CABECA_MIN = 1.55;
// [AJUSTADO v367 — pedido do usuário: "aumentar mais a altura da área
// sobre a cabeça em duas vezes a altura atual"] MAX era 2.3 (faixa de
// 0.75 acima do MIN). Dobrando só a ALTURA da faixa (mantendo a BASE em
// 1.55, emendada no topo do tubo): nova faixa = 0.75*2 = 1.5, então
// MAX = 1.55 + 1.5 = 3.05. A chama fica bem mais alta/esticada acima da
// cabeça; raio/escala continuam afunilando de 0 (base) a 1 (topo) pela
// mesma lógica de normH, só que agora ao longo de uma faixa 2x maior.
const ALTURA_FLAMA_CABECA_MAX = 3.05;
const ALTURA_FLAMA_CABECA_RANGE = ALTURA_FLAMA_CABECA_MAX - ALTURA_FLAMA_CABECA_MIN;
//<<< FIM DO TRECHO ORIGINAL 13
//>>> TRECHO ORIGINAL 14
const GRAVIDADE_PULO = -22;
// [NOVO v140] ALTURA DO PULO — pedido do usuário: "aumentar a altura do
// pulo do avatar 1/5 andando, 2 vezes correndo". Como a altura máxima do
// pulo é v²/(2*|g|), pra multiplicar a altura por um fator k basta
// multiplicar a velocidade inicial por √k (não por k direto). Parado
// continua exatamente igual a antes (7.2 → ~1.18 de altura extra).
// [ALTERADO — pedido do usuário, backlog de animação do avatar] "aumentar
// a altura do pulo em 1/2 acrescido ao valor do pulo atual" — altura-base
// (parado) ×1,5 (~1.18 → ~1.76). Mesma matemática do comentário acima
// (multiplicar ALTURA por k exige multiplicar VELOCIDADE por √k): base
// 7.2 → 7.2*√1.5 ≈ 8.8. Os multiplicadores relativos de andando (√1.2) e
// correndo (√2) não mudaram — o aumento de 50% se propaga automaticamente
// pros 3 estados (ver valores recalculados nos comentários abaixo).
// altura ORIGINAL (antes do aumento de 50% acima, não a partir dos ~1.76
// já aumentados) — altura-base (parado) ×2 sobre a original (~1.18 → ~2.36).
// Mesma matemática: base 7.2 → 7.2*√2 ≈ 10.2. Os multiplicadores relativos
// de andando (√1.2) e correndo (√2) não mudaram — o dobro se propaga
// automaticamente pros 3 estados (ver valores recalculados abaixo).
// Mesma matemática: base 10.2 → 10.2*√2 ≈ 14.4. Os multiplicadores
// relativos de andando (√1.2) e correndo (√2) não mudaram — o dobro se
// propaga automaticamente pros 3 estados (ver valores recalculados abaixo).
// esclarecido com o Rogério que significa o TETO ATUAL do slider
// (max="15" do painel Editor de Avatar), sem subir esse limite. Valor
// direto (não é mais múltiplo de outro por √k, é o teto em si):
// relativos de andando (√1.2) e correndo (√2) não mudaram.
// do slider. Rogério confirmou subir o teto do slider (min 2/max 15→21.2)
// só o necessário, sem folga extra. Base 15 → 15*√2 ≈ 21.2. Multiplicadores
// relativos de andando (√1.2) e correndo (√2) não mudaram.
// confirmado sobre a base ATUAL (21.2, ~10.21m), de novo já no teto do
// slider. Rogério confirmou subir o teto (min 2/max 21.2→30) só o
// necessário. Base 21.2 → 21.2*√2 ≈ 30.0. Multiplicadores relativos
// não mudaram. NOTA: altura resultante (~20.45m parado, ~40.9m correndo)
// é claramente fora de qualquer escala realista de personagem — 6ª
// mudança seguida sem nenhum teste real, ver alerta no checkpoint.
const VELOCIDADE_INICIAL_PULO = 30.0; // parado: altura-base (~20.45) — de novo igual ao teto do slider (agora max=30); zero folga outra vez
const VELOCIDADE_INICIAL_PULO_ANDANDO = VELOCIDADE_INICIAL_PULO * Math.sqrt(1.2); // ~32.86 → altura ×1,2 (+1/5) sobre a nova base (~24.55)
const VELOCIDADE_INICIAL_PULO_CORRENDO = VELOCIDADE_INICIAL_PULO * Math.sqrt(2);//<<< FIM DO TRECHO ORIGINAL 14
//>>> TRECHO ORIGINAL 15
const GANHO_SPRING_CAMERA_VOO = 3; // suavização da distância (≈1/3s pra convergir)
const GANHO_LERP_FOV_VOO = 4; // suavização do FOV (um pouco mais responsivo que a distância)
// [NOVO — D1.4, "Câmera Inteligente de Retorno", 25-9-26] Velocidade PRÓPRIA
// do retorno de `controleCamera.yaw` até `anguloAlvoRetornoCamera` (ver
// declaração da variável logo antes de atualizarCamera()). Não reaproveita
// `obterVelocidadeRotacaoAvatar()` direto (decisão registrada em D1.4/
// CONTROLE-ETAPAS-CINEMATOGRAFIA.md): a câmera pode precisar de um ganho
// diferente do corpo do avatar. Valor inicial igual ao ganho padrão do
// corpo (ver obterVelocidadeRotacaoAvatar()) — ajustar aqui em playtest se
// o retorno da câmera parecer rápido/lento demais.
const GANHO_RETORNO_CAMERA_YAW = 5;
// [NOVO — D1.6, "Câmera Inteligente de Retorno", 25-9-26] Atraso (em
// segundos) entre o alvo de retorno ficar válido e o yaw da câmera
// começar de fato a se mover (ver `tempoAlvoRetornoCameraAtivo` acima
// de atualizarCamera()). Evita retorno perceptível no meio de um toque
// rápido/passo curto — só depois de andar por mais que este tempo,
// continuamente sem mexer na câmera, o retorno começa.
const ATRASO_INICIO_RETORNO_CAMERA = 0.2;
// VFX de linhas de vento durante o voo em alta velocidade. Nenhum sistema
// de "linhas de vento" existia no jogo (só pools temáticos de partícula
// dentro de FabricaYora — brasa/fumo/gelo/pena — usados pra timelines de
// morte de NPC, sem relação visual com isso); em vez de forçar reuso de
// uma pool com geometria/cor erradas pro efeito, este bloco replica o
// MESMO padrão de "pool" (array fixo, sem alocar/destruir por frame) já
// usado no resto do jogo, só que auto-contido e simples o bastante pra
// não precisar de toda a infraestrutura da fábrica. As linhas são filhas
// da própria `camera` (grupoLinhasVentoVoo.position/rotation sempre em
// 0, herdando a pose da câmera automaticamente) — funciona igual em 1ª e
// 3ª pessoa sem nenhum código extra, e não exige recalcular posição
// mundial por frame.
const NUM_LINHAS_VENTO_VOO = 22;
const LIMIAR_ATIVACAO_LINHAS_VENTO_VOO = 0.35; // só aparece a partir de velocidade razoável — evita "poluir" a tela em voo lento/parado
const VELOCIDADE_LINHAS_VENTO_VOO = 14; // unidades/seg no espaço LOCAL da câmera (não tem relação com VELOCIDADE_AVATAR — é só a velocidade visual do traço)
const OPACIDADE_MAX_LINHAS_VENTO_VOO = 0.65;
const grupoLinhasVentoVoo = new THREE.Group();
//<<< FIM DO TRECHO ORIGINAL 15
//>>> TRECHO ORIGINAL 16
const geoLinhaVentoVoo = new THREE.PlaneGeometry(0.012, 1);
const linhasVentoVoo = [];
function novaPosicaoLinhaVentoVoo(l){
  // Nasce longe (Z bem negativo, "na frente" da câmera) num anel ao redor
  // do eixo de visão (ângulo/raio aleatórios) e depois desliza em direção
  // à câmera (Z crescendo) — mesmo princípio visual de "hyperspace"/chuva
  // na estrada, só que radial em vez de vertical.
  const ang = Math.random()*Math.PI*2;
  const raio = 0.6 + Math.random()*1.6;
  l.mesh.position.set(Math.cos(ang)*raio, Math.sin(ang)*raio, -(2+Math.random()*7));
  l.mesh.rotation.set(Math.PI/2, 0, ang); // deita a linha ao longo do eixo Z e alinha o ângulo radialmente
}
//<<< FIM DO TRECHO ORIGINAL 16
//>>> TRECHO ORIGINAL 17
const posSpawnIntro = new THREE.Vector3();
const ALTURA_PORTAL_INTRO = 85; // metros acima do chão de onde o personagem cai
const FRACAO_QUEDA_FIM = 0.30;  // progresso da intro em que o personagem já pousou
function criarPortalIntroCeu(pos){
  const grupo = new THREE.Group();
  const geoAnel = new THREE.TorusGeometry(6, 0.55, 12, 32);
  const matAnel = new THREE.MeshStandardMaterial({
    color: 0x7ee8ff, emissive: 0x2ea8ff, emissiveIntensity: 1.6, roughness: 0.3, metalness: 0.2
  });
  const anel = new THREE.Mesh(geoAnel, matAnel);
  grupo.add(anel);
  const geoNucleo = new THREE.CircleGeometry(5.6, 28);
  const matNucleo = new THREE.MeshBasicMaterial({ color: 0xdfffff, transparent: true, opacity: 0.55, side: THREE.DoubleSide });
  const nucleo = new THREE.Mesh(geoNucleo, matNucleo);
  grupo.add(nucleo);
  grupo.rotation.x = Math.PI / 2; // deitado, encarando o chão — personagem "cai através" do disco
  grupo.position.copy(pos);
  grupo.scale.setScalar(0.001); // começa fechado; abre em atualizarIntroCinematica()
  return grupo;
}
//<<< FIM DO TRECHO ORIGINAL 17
//>>> TRECHO ORIGINAL 18
const AMOSTRAS_T_COLISAO_VERME = [0.15, 0.5, 0.85]; // cabeça / meio / cauda
// Espelha raioCorpo(t) de construirTemplateVermeAreia (closure privada, não
// acessível daqui) — MESMA fórmula, só duplicada pra cálculo de colisão.
function raioCorpoColisaoVerme(t){
  const perfil = Math.sin(Math.min(t*3.6,1)*Math.PI*0.5) * Math.sin(Math.min((1-t)*2.2,1)*Math.PI*0.5);
  return 0.35 + perfil*1.55;
}
function pontosColisaoVerme(verme){
  const escala = verme._escalaBase || 1;
  const pts = [];
  for(const t of AMOSTRAS_T_COLISAO_VERME){
    // Mesmo eixo/curva local usado na construção do template (pontosCurva):
    // x = sin(t*2.3π)*1.4, z = t*22-11.
    const local = new THREE.Vector3(Math.sin(t*Math.PI*2.3)*1.4, 0, t*22-11).multiplyScalar(escala);
    local.applyEuler(verme.grupo.rotation); // mesma rotação (order 'YXZ') do grupo — bote + direção do alvo
    pts.push({
      x: verme.grupo.position.x + local.x,
      y: verme.grupo.position.y + local.y,
      z: verme.grupo.position.z + local.z,
      r: raioCorpoColisaoVerme(t) * escala,
    });
  }
  return pts;
}
//<<< FIM DO TRECHO ORIGINAL 18
//>>> TRECHO ORIGINAL 19
const MOVEIS_ASSENTO = ['cadeira', 'sofa'];
function pontoAncoragemMovel(ent){
  const dados = MOVEIS_ASSENTO.includes(ent.item.subtipo) ? ent.obj.userData.pontoSentar : ent.obj.userData.pontoDeitar;
  if(!dados) return null;
  ent.obj.updateMatrixWorld(true);
  const mundo = new THREE.Vector3(dados.x, dados.y, dados.z).applyMatrix4(ent.obj.matrixWorld);
  return { pos: mundo, rotY: ent.obj.rotation.y + dados.rotY };
}
// NOVO (v72, pedido "assistir tv"/"tomar banho"/tudo que é feito dentro de
// casa): móveis de AÇÃO INSTANTÂNEA — diferente de cadeira/sofá/cama, que
// travam o avatar numa pose até apertar E de novo (ver poseAvatarJogador),
// estes só mostram um toast na hora (sem travar movimento), porque não têm
// uma pose própria no rig do avatar ainda. 'mesa' cobre o pedido de
// "almoçar" (reaproveita o móvel que já existia pra isso).
const MOVEIS_ACAO_INSTANTANEA = {
  tv:       '📺 Você ligou a TV e assistiu um pouco.',
  banheira: '🛁 Você tomou um banho revigorante!',
  mesa:     '🍽️ Você almoçou! Prato do dia: comida típica de Vera Cruz-BA.'
};
//<<< FIM DO TRECHO ORIGINAL 19
//>>> TRECHO ORIGINAL 20
const DEFINICAO_ZONAS = [
  { id:'logica', nome:'Ruínas da Lógica', cor:0x8b5cf6, posicao:new THREE.Vector3(-90,0,-90), arquivo:'zona-logica.html', competencia:'Pensamento Computacional' },
  { id:'digital', nome:'Fábrica Digital', cor:0x2fd1c6, posicao:new THREE.Vector3(90,0,-90), arquivo:'zona-digital.html', competencia:'Mundo Digital' },
  { id:'cultura', nome:'Distrito das Fontes', cor:0xffb84d, posicao:new THREE.Vector3(90,0,90), arquivo:'zona-cultura.html', competencia:'Cultura Digital' },
  { id:'mercado', nome:'Bolsa do Arquipélago', cor:0x2fd16a, posicao:new THREE.Vector3(-90,0,90), arquivo:'zona-mercado.html', competencia:'Educação Financeira' }
];
const portaisInteragiveis = [];
const containerRotulos = document.getElementById('rotulos-mundo');
//<<< FIM DO TRECHO ORIGINAL 20
//>>> TRECHO ORIGINAL 21
const matPedraFogueiraZona = new THREE.MeshStandardMaterial({ color:0x6e6e6e, roughness:0.95 });
const matTroncoFogueiraZona = new THREE.MeshStandardMaterial({ color:0x4a3220, roughness:0.9 });
// Mesma paleta emissiva já usada pela chama da fogueira do Hub
// (construirVila(): 0xff6600/0xff4400) — reforça visualmente que é o
// mesmo tipo de objeto ("fogueira"), mesmo sem luz dinâmica própria.
const matChamaFogueiraZona = new THREE.MeshStandardMaterial({ color:0xff6600, emissive:0xff4400, emissiveIntensity:2, transparent:true, opacity:0.85 });
//<<< FIM DO TRECHO ORIGINAL 21
//>>> TRECHO ORIGINAL 22
const matRochaIlha = new THREE.MeshStandardMaterial({ color: 0x6b6558, roughness: 0.95 });
const matGramaIlha = new THREE.MeshStandardMaterial({ color: 0x4a9c4f, roughness: 0.85 });
const geoPedraSolta = new THREE.IcosahedronGeometry(1, 0);
const matPedraSolta = new THREE.MeshStandardMaterial({ color: 0x7a7468, roughness: 0.9 });
const matVinha = new THREE.MeshStandardMaterial({ color: 0x3d6b35, roughness: 0.9 });
const geoChapeuCogumeloIlha = new THREE.SphereGeometry(1, 12, 8, 0, Math.PI*2, 0, Math.PI*0.55);
const matChapeuCogumeloIlha = new THREE.MeshStandardMaterial({ color: 0xd6532e, roughness: 0.6 });
const geoPintaCogumeloIlha = new THREE.SphereGeometry(1, 8, 8);
const matPintaCogumeloIlha = new THREE.MeshStandardMaterial({ color: 0xfff6e6, roughness: 0.7 });
const geoPeCogumeloIlha = new THREE.CylinderGeometry(0.35, 0.42, 1, 10);
const matPeCogumeloIlha = new THREE.MeshStandardMaterial({ color: 0xf3ead8, roughness: 0.8 });
// [NOVO v57] Nome distinto de criarCogumeloGigante() já existente no jogo
// (cogumelo colecionável bom/ruim, ver `cogumelosGigantes`) — este aqui é
// puramente decorativo, sem qualquer lógica de coleta/recompensa.
function criarCogumeloDecorativoIlha(escala){
  const grupo = new THREE.Group();
  const pe = new THREE.Mesh(geoPeCogumeloIlha, matPeCogumeloIlha);
  pe.position.y = 0.5;
  pe.castShadow = true;
  grupo.add(pe);
  const chapeu = new THREE.Mesh(geoChapeuCogumeloIlha, matChapeuCogumeloIlha);
  chapeu.position.y = 1;
  chapeu.castShadow = true;
  grupo.add(chapeu);
  const numPintas = 4 + Math.floor(Math.random()*3);
  for(let i=0; i<numPintas; i++){
    const pinta = new THREE.Mesh(geoPintaCogumeloIlha, matPintaCogumeloIlha);
    const ang = Math.random()*Math.PI*2;
    const raioPinta = Math.random()*0.6;
    pinta.position.set(Math.cos(ang)*raioPinta, 1 + Math.random()*0.35, Math.sin(ang)*raioPinta);
    pinta.scale.setScalar(0.12 + Math.random()*0.06);
    grupo.add(pinta);
  }
  grupo.scale.setScalar(escala);
  return grupo;
}
// Uma árvore de topo de ilha reaproveita EXATAMENTE a mesma geometria e a
// mesma função corCopaRedonda() já usadas na vegetação do resto do mundo
// (ver v56) — garante consistência visual, sem duplicar paletas de cor.
// [v62] Colisão das árvores de topo de ilha — populada durante a
// construção de cada ilha (criarIlhaFlutuante), com posição em
// coordenadas de MUNDO (def.centro + posição local, já que o grupo da
// ilha não tem rotação). Consultada em colidirComIlhasFlutuantes.
const COLISAO_ARVORES_ILHAS = [];
//<<< FIM DO TRECHO ORIGINAL 22
//>>> TRECHO ORIGINAL 23
const DEFINICAO_PLACAS_DESCOBERTA = [
  { id:'pd-logica', icone:'🧩', titulo:'Pensamento Computacional',
    texto:'Decompor um problema grande em partes menores é a base da programação — os cientistas chamam isso de "decomposição".',
    posicao:new THREE.Vector3(0,0,-55) },
  { id:'pd-digital', icone:'💻', titulo:'Mundo Digital',
    texto:'Todo texto, imagem e som que você vê num computador vira, no fim, sequências de 0s e 1s: o código binário.',
    posicao:new THREE.Vector3(55,0,0) },
  { id:'pd-cultura', icone:'🌐', titulo:'Cultura Digital',
    texto:'Ser um bom cidadão digital é pensar antes de postar: suas palavras online afetam pessoas reais do outro lado da tela.',
    posicao:new THREE.Vector3(0,0,55) },
  { id:'pd-mercado', icone:'💰', titulo:'Educação Financeira',
    texto:'Guardar uma parte do que você ganha, mesmo pouco, é o primeiro passo para realizar sonhos maiores no futuro.',
    posicao:new THREE.Vector3(-55,0,0) },
  { id:'pd-geral1', icone:'🤝', titulo:'Trabalho em Equipe',
    texto:'Formar um esquadrão com amigos ajuda a resolver desafios que seriam difíceis demais para uma pessoa só.',
    posicao:new THREE.Vector3(38,0,-38) },
  { id:'pd-geral2', icone:'🔎', titulo:'Curiosidade Científica',
    texto:'Fazer perguntas é o começo de toda descoberta: cientistas passam mais tempo perguntando do que respondendo.',
    posicao:new THREE.Vector3(-38,0,38) }
];
const pontosDescoberta = [];
//<<< FIM DO TRECHO ORIGINAL 23
//>>> TRECHO ORIGINAL 24
function criarTexturaAguaFluida(){
  const cv = document.createElement('canvas');
  cv.width = 32; cv.height = 64;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = 'rgba(140,205,255,0.4)';
  ctx.fillRect(0,0,32,64);
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 3;
  for(let i=0; i<7; i++){
    const y = i*10 + (i%2)*4;
    ctx.beginPath();
    ctx.moveTo(0,y);
    ctx.lineTo(32,y+7);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}
// --- Constrói uma faixa plana (rio/cachoeira) seguindo uma curva suave
// seguindo `pontos`. Cada segmento vira 2 vértices (esquerda/direita,
// perpendiculares à direção do percurso), como uma trilha de tábuas da
// ponte de corda (v57), só que sem geometria repetida por peça. ---
function criarFaixaAguaFluida(pontos, largura, cor){
  const curva = new THREE.CatmullRomCurve3(pontos);
  const numAmostras = Math.max(pontos.length * 5, 24);
  const amostras = curva.getPoints(numAmostras);
  const cima = new THREE.Vector3(0,1,0);
  const posicoes = [], uvs = [];
  for(let i=0; i<amostras.length; i++){
    const p = amostras[i];
    const pProx = amostras[Math.min(i+1, amostras.length-1)];
    const pAnt = amostras[Math.max(i-1, 0)];
    const tangente = pProx.clone().sub(pAnt).setY(0);
    if(tangente.lengthSq() < 0.0001) tangente.set(0,0,1);
    tangente.normalize();
    const lateral = new THREE.Vector3().crossVectors(cima, tangente).normalize().multiplyScalar(largura/2);
    const esq = p.clone().add(lateral), dir = p.clone().sub(lateral);
    posicoes.push(esq.x, esq.y, esq.z, dir.x, dir.y, dir.z);
    const v = (i/(amostras.length-1)) * (pontos.length * 1.5);
    uvs.push(0, v, 1, v);
  }
  const indices = [];
  for(let i=0; i<amostras.length-1; i++){
    const a=i*2, b=i*2+1, c=i*2+2, d=i*2+3;
    indices.push(a,b,c, b,d,c);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(posicoes, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const textura = criarTexturaAguaFluida();
  const material = new THREE.MeshStandardMaterial({
    color: cor, map: textura, transparent: true, opacity: 0.85,
    roughness: 0.25, metalness: 0.05, emissive: cor, emissiveIntensity: 0.35,
    side: THREE.DoubleSide
  });
  const malha = new THREE.Mesh(geo, material);
  malha.renderOrder = 1;
  return { malha, material, textura };
}
//<<< FIM DO TRECHO ORIGINAL 24
//>>> TRECHO ORIGINAL 25
const CENTRO_NUVEM_CASTELO = new THREE.Vector3(0, 0, -650); // bem além de CENTRO_ILHAS_FLUTUANTES (z=-260) e do anel de montanhas (varredura de PICO_MONTANHA fica dentro de ±190)
// CORREÇÃO (v105, pedido do usuário: "reduzir um pouco a altitude da
// nuvem que contém o castelo"). Valor anterior: 150. Reduzido pra 100
// (~33% mais baixo) — ainda bem mais alto que as Ilhas Flutuantes
// (OFFSET_ALTURA_ILHAS=19), mantendo a sensação de "no alto do céu",
// só um pouco mais perto do chão. Único ponto de mudança: TUDO que
// depende de BASE_Y_NUVEM_CASTELO (piso do pátio, muralhas, torres,
// soldados, portal de chegada) se ajusta sozinho.
const OFFSET_ALTURA_NUVEM_CASTELO = 100;//<<< FIM DO TRECHO ORIGINAL 25
//>>> TRECHO ORIGINAL 26
const FATOR_REDUCAO_CASTELO_5 = 0.9;
const ESCALA_CASTELO = 2 * FATOR_REDUCAO_CASTELO_5; // 1,8 (era 2)
// [v254] Pedido do usuário: "reduza a altura do castelo em 1 terço do
// tamanho original". Fator aplicado SÓ às dimensões e deslocamentos
// verticais das estruturas externas do castelo (muralhas, torres,
// telhados, portões, bandeira, pé-direito da sala do topo) — a pegada
// (largura/profundidade, ESCALA_CASTELO sozinho) NÃO muda, só a altura.
// [v255] Pedido do usuário: "reduza em 1/4 da altura ATUAL" (não da
// original) — aplicado sobre o resultado da v254: 2/3 * 3/4 = 1/2.
// Fator final = metade da altura original do castelo.
const FATOR_ALTURA_CASTELO = 1/2;
const RAIO_NUVEM_CASTELO = 46 * ESCALA_CASTELO; // raio andável do topo da nuvem (compare: ilha central flutuante tem raio 14-18)
// CORREÇÃO (bug: aldeia nascendo sob o castelo, disparando "descoberta"
// por coincidência de X/Z mesmo com o avatar 150 unidades acima, na
// plataforma flutuante) — usado por talvezCriarAldeiaAborigene, bem mais
// acima no arquivo; seguro por estar em escopo de módulo (a função só
// roda em runtime, bem depois deste `const` já estar inicializado).
const RAIO_EXCLUSAO_ALDEIA_CASTELO = RAIO_NUVEM_CASTELO + 20;
const MARGEM_POUSO_NUVEM_CASTELO = 4; // mesmo espírito de MARGEM_POUSO_ILHA — só "gruda" vindo de cima, dá pra voar por baixo
const grupoNuvemCastelo = new THREE.Group();
//<<< FIM DO TRECHO ORIGINAL 26
//>>> TRECHO ORIGINAL 27
const matMadeiraObscuron = new THREE.MeshStandardMaterial({ color: 0x3d2b1f, roughness: 0.85 });
const matMadeiraClaraObscuron = new THREE.MeshStandardMaterial({ color: 0x5c4030, roughness: 0.8 });
const matTecidoObscuron = new THREE.MeshStandardMaterial({ color: 0x3a1030, roughness: 0.9 });
const matOuroObscuron = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.35, metalness: 0.7 });
const matFerroObscuron = new THREE.MeshStandardMaterial({ color: 0x2b2b30, roughness: 0.5, metalness: 0.6 });
const matLaminaObscuron = new THREE.MeshStandardMaterial({ color: 0xb8bdc4, roughness: 0.3, metalness: 0.8 });
//<<< FIM DO TRECHO ORIGINAL 27
//>>> TRECHO ORIGINAL 28
function criarTexturaVitralObscuron(){
  const cv = document.createElement('canvas');
  cv.width = 256; cv.height = 256;
  const ctx = cv.getContext('2d');
  const cx = 128, cy = 128, r = 124;
  const cores = ['#6a1fd9','#9b3fff','#c9a53a','#3d1a66'];
  const gomos = 8;
  for(let i=0;i<gomos;i++){
    const a0 = (i/gomos) * Math.PI*2;
    const a1 = ((i+1)/gomos) * Math.PI*2;
    ctx.beginPath();
    ctx.moveTo(cx,cy);
    ctx.arc(cx,cy,r,a0,a1);
    ctx.closePath();
    ctx.fillStyle = cores[i % cores.length];
    ctx.fill();
  }
  ctx.beginPath(); ctx.arc(cx,cy,28,0,Math.PI*2); ctx.fillStyle = '#e8c85a'; ctx.fill();
  ctx.strokeStyle = '#0a0a0a'; ctx.lineWidth = 5;
  for(let i=0;i<gomos;i++){
    const a = (i/gomos) * Math.PI*2;
    ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(cx + r*Math.cos(a), cy + r*Math.sin(a)); ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(cx,cy,r,0,Math.PI*2); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx,cy,28,0,Math.PI*2); ctx.stroke();
  return new THREE.CanvasTexture(cv);
}
const texturaVitralObscuron = criarTexturaVitralObscuron();
const matVitralObscuron = new THREE.MeshStandardMaterial({
  map: texturaVitralObscuron, transparent: true, side: THREE.DoubleSide,
  roughness: 0.3, emissive: 0x4a1f8a, emissiveMap: texturaVitralObscuron, emissiveIntensity: 0.35
});
//<<< FIM DO TRECHO ORIGINAL 28
//>>> TRECHO ORIGINAL 29
function gerarColisoresLinhaCastelo(cx, cz, comprimento, rotY, raioColisor, espacamento){
  const pontos = [];
  const n = Math.max(1, Math.round(comprimento/espacamento));
  // CORREÇÃO DE BUG (v100, relatada pelo usuário: "algumas paredes do
  // castelo não são sólidas" perto do vão do portão, mesmo após a
  // correção do raio das torres na v99). Causa raiz: os pontos das
  // PONTAS da fileira ficavam exatamente em t=∓comprimento/2 (ponta real
  // da muralha) — mas cada ponto tem um raio de colisão próprio, que
  // soma um alcance extra ALÉM da posição do ponto. Isso fazia a fileira
  // "vazar" raioColisor unidades além do comprimento nominal. No lado que
  // termina numa esquina/torre isso não incomoda (a torre cobre a
  // sobra), mas no lado que termina num VÃO aberto (portão), essa mesma
  // sobra empurrava o avatar de volta pra dentro do vão, encolhendo a
  // largura realmente livre em até 2×raioColisor (no vão de 4 unidades,
  // ~2.3 unidades a menos, quase fechando a passagem de novo mesmo com
  // a porta aberta e as torres já corrigidas). Agora os pontos das pontas
  // são recuados por raioColisor, então o ALCANCE real da fileira
  // (posição do ponto ± raioColisor) bate exatamente com o comprimento
  // nominal da muralha — nem vaza no vão, nem abre brecha na esquina
  // (a torre de canto, raio 4.6, cobre essa área com folga de sobra).
  const meio = Math.max(0, comprimento/2 - raioColisor);
  const cosR = Math.cos(rotY||0), sinR = Math.sin(rotY||0);
  for(let i=0;i<=n;i++){
    const t = -meio + (2*meio*i/n);
    pontos.push({ x: cx + t*cosR, z: cz - t*sinR, raio: raioColisor });
  }
  return pontos;
}
function gerarColisoresRetanguloCastelo(cx, cz, larguraX, larguraZ, raioColisor, espacamento){
  const pontos = [];
  const hx = larguraX/2, hz = larguraZ/2;
  const cantos = [[-hx,-hz],[hx,-hz],[hx,hz],[-hx,hz]];
  for(let e=0;e<4;e++){
    const [x1,z1] = cantos[e];
    const [x2,z2] = cantos[(e+1)%4];
    const comprimento = Math.hypot(x2-x1, z2-z1);
    const n = Math.max(1, Math.round(comprimento/espacamento));
    for(let i=0;i<n;i++){
      const t = i/n;
      pontos.push({ x: cx + x1 + (x2-x1)*t, z: cz + z1 + (z2-z1)*t, raio: raioColisor });
    }
  }
  return pontos;
}
const COLISORES_MURALHAS_CASTELO = [];
//<<< FIM DO TRECHO ORIGINAL 29
//>>> TRECHO ORIGINAL 30
const matMantoObscuron = new THREE.MeshStandardMaterial({ color: 0x241a33, roughness: 0.75 });
const matPeleObscuron = new THREE.MeshStandardMaterial({ color: 0x8d8a99, roughness: 0.6 });
const matCoroaObscuron = new THREE.MeshStandardMaterial({ color: 0x1a1a1f, roughness: 0.3, metalness: 0.85 });
const matOlhoObscuron = new THREE.MeshStandardMaterial({ color: 0xaa33ff, emissive: 0xaa33ff, emissiveIntensity: 1.8, roughness: 0.4 });
const matCajadoObscuron = new THREE.MeshStandardMaterial({ color: 0x2a2018, roughness: 0.7 });
const matOrbCajadoObscuron = new THREE.MeshStandardMaterial({ color: 0x9b3fff, emissive: 0x9b3fff, emissiveIntensity: 2.0, roughness: 0.3 });
const matPedestalObscuron = new THREE.MeshStandardMaterial({ color: 0x2e2a33, roughness: 0.9 });
//<<< FIM DO TRECHO ORIGINAL 30
//>>> TRECHO ORIGINAL 31
const NUVENS_AREA_DE_RISCO_ATIVA = true;
const NUM_BAUS_NUVENS_DRAGAO = 4;
const RAIO_MIN_BAU_NUVENS_DRAGAO = 30;  // longe do ponto de chegada do dragão (centro) — precisa andar até o baú
const RAIO_MAX_BAU_NUVENS_DRAGAO = 70;  // e longe da borda (faixa de perigo começa em 0,9 * RAIO_NUVENS_DRAGAO = 81)
const ESTRELAS_BAU_NUVEM_MIN = 100;
const ESTRELAS_BAU_NUVEM_MAX = 1000;
const FRACAO_BORDA_PERIGO_NUVENS_DRAGAO = 0.9;
const TEMPO_AVISO_ENTRADA_RISCO_NUVENS = 3.6;  // depois do toast de dica das Asas de Reserva (3,2s), pra um não apagar o outro
const TEMPO_ENTRE_AVISOS_ENTRADA_NUVENS = 60;
const TEMPO_ENTRE_AVISOS_BORDA_NUVENS = 12;
// Posições (determinísticas) dos baús — id/x/z apenas; o TIPO 'nuvem' é
// passado explicitamente em inicializarBaus4L (TIPOS_BAU_4L só existe
// mais abaixo — mesma cautela de TDZ dos baús das ilhas inabitadas).
const BAUS_4L_NUVENS_DRAGAO = [];
//<<< FIM DO TRECHO ORIGINAL 31
//>>> TRECHO ORIGINAL 32
const HUB_REGIOES_META = Object.freeze({
  'vale-central': Object.freeze({ icone: '🏡', nome: 'Vale Central' }), 'vale-das-flores': Object.freeze({ icone: '🌸', nome: 'Vale das Flores' }),
  'penhascos-do-vento': Object.freeze({ icone: '🌬️', nome: 'Penhascos do Vento' }), 'floresta-das-raizes': Object.freeze({ icone: '🌳', nome: 'Floresta das Raízes' }),
  'vale-dos-cogumelos-azuis': Object.freeze({ icone: '🍄', nome: 'Vale dos Cogumelos Azuis' }), 'ilhas-do-ceu': Object.freeze({ icone: '☁️', nome: 'Ilhas do Céu' })
});
const HUB_MARCOS_ANCORAS = Object.freeze([   // âncora de cada região (a busca parte dela); Penhascos = topo da mesa grande
  Object.freeze({ id: 'vale-das-flores', ancora: Object.freeze([95, 45]) }), Object.freeze({ id: 'penhascos-do-vento', ancora: Object.freeze([66, -36]) }),
  Object.freeze({ id: 'floresta-das-raizes', ancora: Object.freeze([-45, 45]) }), Object.freeze({ id: 'vale-dos-cogumelos-azuis', ancora: Object.freeze([10, 112]) })
]);
function hubAcharPontoSeguro(ax, az, hLegado, hNovo, raioMax){   // terra firme (legado >= 2,2, vizinhos >= 1,8, inclinação local <= 1,2 u em 3 u); espiral determinística
  const ok = (x, z) => {
    const h = hLegado(x, z); if(!(h >= 2.2)) return false;
    for(let k = 0; k < 8; k++){ const a = k * Math.PI / 4, hx = x + Math.cos(a) * 3, hz = z + Math.sin(a) * 3; if(!(hLegado(hx, hz) >= 1.8)) return false; if(Math.abs(hNovo(hx, hz) - hNovo(x, z)) > 1.2) return false; }
    return true;
  };
  if(ok(ax, az)) return [ax, az];
  for(let r = 3; r <= raioMax; r += 3){ const n = Math.max(8, Math.round(r * 1.2)); for(let k = 0; k < n; k++){ const a = k / n * Math.PI * 2, x = ax + Math.cos(a) * r, z = az + Math.sin(a) * r; if(ok(x, z)) return [x, z]; } }
  return null;
}
const HUB_VALE_CENTRAL = { marcos: [], ativo: false, regiaoAtual: null, ultimoAviso: -1e9, avisos: 0 };
//<<< FIM DO TRECHO ORIGINAL 32
//>>> TRECHO ORIGINAL 33
const HUB_AGULHAS_CFG = Object.freeze({
  raioAncora: 178, angulos: Object.freeze([20, 75, 130, 200, 250, 310]),      // graus (x = cos, z = sin)
  raios: Object.freeze([9, 7.5, 10, 8, 11, 7]), alturas: Object.freeze([46, 38, 52, 42, 55, 40]),
  limite: 186, distPortal: 40, distRegiaoExtra: 10, separacao: 45, buscaMax: 40,
  giros: 20, aneis: 9, fatorColisao: 0.88, folga: 0.6, corA: 0x8d857b, corB: 0x6e675f, corBase: 0x5b6b45, corNeve: 0xe9edf0
});
const HUB_FACES_COR = Object.freeze({ a: 0x8a7f73, b: 0x6f665d, c: 0x9b8f7c });
function _hubCorHex(h){ return [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255]; }
function _hubMisturar(a, b, t){ return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
//<<< FIM DO TRECHO ORIGINAL 33
//>>> TRECHO ORIGINAL 34
function hubIlhasAgrupar(ilhotes){   // PURA: [{id, ilhotes, discos, cx, cz, raio}] só dos agrupamentos não vazios; círculo que cobre todos os discos
  const mapa = {}; ilhotes.forEach(o => { (mapa[o.grupo] = mapa[o.grupo] || []).push(o); });
  return Object.keys(mapa).map(k => {
    const L = mapa[k], D = [].concat.apply([], L.map(o => o.discos.map(d => Object.assign({ ilhote: o.id }, d))));
    const cx = D.reduce((s, d) => s + d.x, 0) / D.length, cz = D.reduce((s, d) => s + d.z, 0) / D.length;
    return { id: 'grupo_' + k, ilhotes: L.map(o => o.id), discos: D, cx, cz, raio: Math.max.apply(null, D.map(d => Math.hypot(d.x - cx, d.z - cz) + d.r)) };
  });
}
//<<< FIM DO TRECHO ORIGINAL 34
//>>> TRECHO ORIGINAL 35
const HUB_VENTOS_CFG = Object.freeze({
  regiao: 'penhascos-do-vento',
  trilha: Object.freeze({ ancoras: Object.freeze([Object.freeze([54, -24]), Object.freeze([66, -36]), Object.freeze([42, -12])]), buscaMax: 6, raioToque: 3.5, altura: 10, raio: 0.35, cor: 0xbfe9ff, opacidade: 0.38, escalaVisitado: 0.35, distMin: 12 }),
  topo: Object.freeze({ centro: Object.freeze([66, -36]), raio: 8, folgaAbaixo: 0.8, folgaAcima: 2.5 }),   // platô plano da mesa grande (raio - rampa = 19 - 11)
  plantas: Object.freeze({ raioAncora: 30, angulos: Object.freeze([0, 240, 280, 80, 120]), max: 2, distMinTrilha: 14, distMinEntre: 20, inclinacaoMax: 0.5, folgaMesa: 2 }),
  intervalo: 0.25,
  microaventuras: Object.freeze([
    Object.freeze({ id: 'ventos-chegada',  titulo: 'Bem-vindo aos Penhascos do Vento', meta: 1, rec: 20, tipo: 'regiao' }),
    Object.freeze({ id: 'ventos-trilha',   titulo: 'Trilha dos Ventos (3 faróis)',     meta: 3, rec: 40, tipo: 'farol' }),
    Object.freeze({ id: 'ventos-resistir', titulo: 'Resista ao vento no topo (6 s)',   meta: 6, rec: 50, tipo: 'tempo' })
  ])
});
function hubVentosPontos(achar){   // PURA: [{x,z}] dos faróis (achar(ax,az,rmax) -> [x,z] | null); descarta pontos a < distMin de outro
  const T = HUB_VENTOS_CFG.trilha, out = [];
  T.ancoras.forEach(a => { const p = achar(a[0], a[1], T.buscaMax); if(p && !out.some(q => Math.hypot(q.x - p[0], q.z - p[1]) < T.distMin)) out.push({ x: p[0], z: p[1] }); });
  return out;
}
//<<< FIM DO TRECHO ORIGINAL 35
//>>> TRECHO ORIGINAL 36
const HUB_CORRENTES_CFG = Object.freeze({
  espaco: 3, altura: 1.1, yMin: 0.3, raioNo: 0.25, escalaDormente: 0.6, opacidadeDormente: 0.28, opacidadeDesperta: 0.85, corDormente: 0x9fb4c8, raioProximidade: 4, intervalo: 0.5, margemFim: 8,
  correntes: Object.freeze([
    Object.freeze({ id: 'flores',    regiao: 'vale-das-flores',          nome: 'Corrente das Flores',          cor: 0xff8fc8, dica: 'Conclua as 3 microaventuras do Vale das Flores para despertá-la.' }),
    Object.freeze({ id: 'penhascos', regiao: 'penhascos-do-vento',       nome: 'Corrente dos Ventos',          cor: 0xbfe9ff, dica: 'Conclua as 3 microaventuras dos Penhascos do Vento para despertá-la.' }),
    Object.freeze({ id: 'raizes',    regiao: 'floresta-das-raizes',      nome: 'Corrente das Raízes',          cor: 0x7be07b, dica: 'Conclua as 3 microaventuras da Floresta das Raízes para despertá-la.' }),
    Object.freeze({ id: 'cogumelos', regiao: 'vale-dos-cogumelos-azuis', nome: 'Corrente dos Cogumelos Azuis', cor: 0x5aa8ff, dica: 'Ela só despertará quando a Tribo dos Cogumelos Azuis chegar ao HUB.' })
  ])
});
//<<< FIM DO TRECHO ORIGINAL 36
//>>> TRECHO ORIGINAL 37
const HUB_SURF_CFG = Object.freeze({ raio: 2.6, margemCaixa: 4, bonusAlinhado: 0.6, bonusLateral: 0.2, fatorCorrida: 0.6, limiarCorrida: 1.25, tEntrada: 0.35, tSaida: 0.8, passoExtraMax: 0.5, multMax: 1.75, velMin: 0.4, yFolga: 2.5, velRefPadrao: 5 });
function hubSurfTangente(nos, i){   // PURA: sentido local da fita (vizinhos i-1..i+1, extremos presos) -> vetor unitário no plano XZ
  if(!nos || nos.length < 2 || !(i >= 0 && i < nos.length)) return { x: 0, z: 0 };
  const a = nos[Math.max(0, i - 1)], b = nos[Math.min(nos.length - 1, i + 1)], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz);
  return l > 1e-6 ? { x: dx / l, z: dz / l } : { x: 0, z: 0 };
}
function hubSurfAchar(nos, x, z, raio){   // PURA: nó mais próximo dentro do raio -> { i, d } ou null
  if(!nos || !Number.isFinite(x) || !Number.isFinite(z)) return null;
  let bi = -1, bd = raio * raio;
  for(let i = 0; i < nos.length; i++){ const dx = nos[i].x - x, dz = nos[i].z - z, d2 = dx * dx + dz * dz; if(d2 <= bd){ bd = d2; bi = i; } }
  return bi < 0 ? null : { i: bi, d: Math.sqrt(bd) };
}
function hubSurfBonusAlvo(vx, vz, tan, walkRef, K){   // PURA: bônus (>= 0) pelo alinhamento da velocidade real com a fita e pela marcha
  const sp = Math.hypot(vx, vz); if(!Number.isFinite(sp)) return 0;
  const a = (sp > K.velMin && tan) ? Math.min(1, Math.abs((vx * tan.x + vz * tan.z) / sp)) : 0;
  let b = K.bonusLateral + (K.bonusAlinhado - K.bonusLateral) * a;
  if(sp > walkRef * K.limiarCorrida) b *= K.fatorCorrida;
  return b;
}
function hubSurfSuavizar(inten, alvo, dt, K){   // PURA: sobe em tEntrada, desce em tSaida; sempre em [0,1]
  if(!(dt > 0)) return Math.min(1, Math.max(0, inten || 0));
  const i0 = Math.min(1, Math.max(0, inten || 0)), a0 = alvo > 0 ? 1 : 0;
  if(a0 === i0) return i0;   // já no alvo: não oscila
  const passo = a0 > i0 ? dt / K.tEntrada : -dt / K.tSaida;
  return Math.min(1, Math.max(0, i0 + passo));
}
function hubSurfLimitar(extra, velRef, dt, K){   // PURA: multiplicador final (>= 1): passo extra <= passoExtraMax por quadro e total <= multMax
  const d = Math.max(+dt || 0, 1 / 240), teto = K.passoExtraMax / (Math.max(+velRef || 0, 0.5) * d);
  const e = Math.max(0, Math.min(+extra || 0, teto, K.multMax - 1));
  return 1 + e;
}
const HUB_SURF = { ativo: false, ligado: true, intensidade: 0, bonus: 0, corrente: null, dt: 1 / 60, velRef: HUB_SURF_CFG.velRefPadrao, caixas: {}, avisou: false };
function hubSurfMultiplicador(){
  const S = HUB_SURF;
  if(!S.ligado || !(S.intensidade > 0) || !(S.bonus > 0)) return 1;
  return hubSurfLimitar(S.bonus * S.intensidade, S.velRef, S.dt, HUB_SURF_CFG);
}
//<<< FIM DO TRECHO ORIGINAL 37
//>>> TRECHO ORIGINAL 38
const HUB_OBSC_CFG = Object.freeze({ plena: 1, resquicio: 0.15, ausente: 0 });
function hubObscPresencaRegiao(prog, micros, id){   // PURA → 0..1
  const C = HUB_OBSC_CFG;
  if(!micros || !Array.isArray(micros[id]) || micros[id].length === 0) return C.ausente;
  const r = prog && prog.regioes ? prog.regioes[id] : null;
  return (r && r.dominada === true) ? C.resquicio : C.plena;
}
function hubObscPresencaGeral(prog, micros){   // PURA → { nivel 0..1 (média das regiões com microaventuras), estagio, regioes:{id:nivel} }
  const ids = Object.keys(micros || {}).filter(id => Array.isArray(micros[id]) && micros[id].length > 0), regioes = {};
  let soma = 0; ids.forEach(id => { regioes[id] = hubObscPresencaRegiao(prog, micros, id); soma += regioes[id]; });
  const nivel = ids.length > 0 ? soma / ids.length : 0;
  const estagio = ids.length === 0 ? 'ausente' : nivel >= 0.99 ? 'plena' : nivel > 0.6 ? 'forte' : nivel > 0.3 ? 'fraca' : 'resquicio';
  return { nivel: nivel, estagio: estagio, regioes: regioes };
}
const HUB_OBSC = { ativo: false };
//<<< FIM DO TRECHO ORIGINAL 38
//>>> TRECHO ORIGINAL 39
const HUB_OBSC_VIS_CFG = Object.freeze({
  celula: 9, janela: 2, raioMax: 24, intervalo: 0.25, escalaBase: 2.4, achatamento: 0.45, alturaAcima: 0.9, flutuacao: 0.25,
  cor: 0x2a0d3d, opacidade: 0.32, instanciasMax: 12,
  maxPorPerfil: Object.freeze({ realista: 12, media: 8, simples: 4, ultraleve: 0 })
});
function hubObscHash(i, j, k){   // PURA: 0..1 determinístico
  let h = (Math.imul(i | 0, 374761393) + Math.imul(j | 0, 668265263) + Math.imul(k | 0, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177); h = h ^ (h >>> 16);
  return (h >>> 0) / 4294967296;
}
function hubObscWispsPlanejar(px, pz, presencaEm, alturaEm, max, C){   // PURA → [{x,y,z,esc,fase}] (mais fortes primeiro, no máx. `max`)
  const out = []; if(!(max > 0)) return out;
  const ci = Math.floor(px / C.celula), cj = Math.floor(pz / C.celula);
  for(let di = -C.janela; di <= C.janela; di++) for(let dj = -C.janela; dj <= C.janela; dj++){
    const i = ci + di, j = cj + dj;
    const x = (i + 0.15 + 0.7 * hubObscHash(i, j, 1)) * C.celula, z = (j + 0.15 + 0.7 * hubObscHash(i, j, 2)) * C.celula;
    const d = Math.hypot(x - px, z - pz); if(d > C.raioMax) continue;
    const p = presencaEm(x, z); if(!(p > 0)) continue;
    const esc = C.escalaBase * (0.6 + 0.8 * hubObscHash(i, j, 3)) * Math.min(1, p) * (1 - d / C.raioMax);
    if(esc < 0.05) continue;
    out.push({ x: x, y: alturaEm(x, z), z: z, esc: esc, fase: hubObscHash(i, j, 4) * 6.283 });
  }
  out.sort((a, b) => b.esc - a.esc);
  return out.length > max ? out.slice(0, max) : out;
}
function hubObscMatriz(arr, k, x, y, z, sx, sy){   // escreve matriz de instância (coluna-maior, sem Matrix4)
  const o = k * 16; arr[o] = sx; arr[o + 1] = 0; arr[o + 2] = 0; arr[o + 3] = 0; arr[o + 4] = 0; arr[o + 5] = sy; arr[o + 6] = 0; arr[o + 7] = 0;
  arr[o + 8] = 0; arr[o + 9] = 0; arr[o + 10] = sx; arr[o + 11] = 0; arr[o + 12] = x; arr[o + 13] = y; arr[o + 14] = z; arr[o + 15] = 1;
}
const HUB_OBSC_VIS = { ativo: false, ligado: true, malha: null, plano: [], acumulador: 0, t: 0, max: 0 };
//<<< FIM DO TRECHO ORIGINAL 39
//>>> TRECHO ORIGINAL 40
const HUB_OBSC_NAR_CFG = Object.freeze({
  intervalo: 0.5, cooldown: 20, atrasoRecuo: 2.5,
  entrada: Object.freeze({
    plena: '🔮 Uma névoa sombria paira aqui... o Obscuron observa de longe. Conclua as microaventuras para afastá-lo.',
    forte: '🔮 O Obscuron ainda espreita esta região. Faltam microaventuras para expulsá-lo.',
    fraca: '🔮 Restam poucas sombras do Obscuron. Continue — falta pouco!'
  }),
  recuo: Object.freeze({
    forte: '🌫️ A névoa recua em uma região. O Obscuron sente o seu avanço.',
    fraca: '🌫️ Duas regiões livres! O poder do Obscuron enfraquece.',
    resquicio: '🌅 As sombras quase sumiram. O Obscuron se recolhe ao castelo... por enquanto.'
  })
});
const HUB_OBSC_ORDEM = Object.freeze({ ausente: 0, resquicio: 1, fraca: 2, forte: 3, plena: 4 });
function hubObscNarEstadoInicial(){ return { estagio: null, avisadas: {}, ultimo: -1e9, pendente: null }; }
function hubObscNarrar(est, geral, regiaoId, presencaRegiao, agora, C){   // PURA (muta est) → texto | null
  const ord = HUB_OBSC_ORDEM;
  if(est.estagio === null){ est.estagio = geral.estagio; return null; }   // 1ª leitura: silêncio (save carregado)
  if(ord[geral.estagio] < ord[est.estagio]){   // enfraqueceu → aviso de recuo (adiado)
    est.pendente = C.recuo[geral.estagio] ? { texto: C.recuo[geral.estagio], quando: agora + C.atrasoRecuo } : null;
    est.estagio = geral.estagio;
  } else if(ord[geral.estagio] > ord[est.estagio]){ est.estagio = geral.estagio; est.pendente = null; }   // voltou a crescer (ex.: save trocado): sem aviso
  if(est.pendente && agora >= est.pendente.quando){ const t = est.pendente.texto; est.pendente = null; est.ultimo = agora; return t; }
  if(est.pendente) return null;
  if(regiaoId && presencaRegiao >= 1 && !est.avisadas[regiaoId] && agora - est.ultimo >= C.cooldown && C.entrada[geral.estagio]){
    est.avisadas[regiaoId] = true; est.ultimo = agora; return C.entrada[geral.estagio];
  }
  return null;
}
const HUB_OBSC_NAR = { ativo: false, ligado: true, est: hubObscNarEstadoInicial(), acumulador: 0, agora: 0, avisos: 0 };
//<<< FIM DO TRECHO ORIGINAL 40
//>>> TRECHO ORIGINAL 41
const HUB_CHEFES = { ativo: false, ligado: true, lista: [], idAnterior: null, faseAnterior: null, desenhando: null };
function hubChefeEmCombatePadrao(ent){   // PURA
  const ia = ent && ent.ia; if(!ia || ia.estado === 'derrotado') return false;
  return ia.emBatalha === true || (Number(ia.hp) < Number(ia.hpMax));
}
function hubChefeStatusPadrao(fase){   // PURA (mesma linguagem do HUD original)
  return fase >= 3 ? '⚠️ Fúria ativa — mantenha distância e reaja aos ataques.' : fase === 2 ? '⚔️ Segunda fase — padrões de ataque ampliados.' : '🎯 Combate iniciado — observe os sinais e ataque nas aberturas.';
}
function hubChefeValidarDef(def){   // PURA → true | false
  return !!def && typeof def.id === 'string' && def.id.length > 0 && typeof def.nome === 'string' && def.nome.length > 0 && typeof def.obter === 'function'
    && (def.emCombate === undefined || typeof def.emCombate === 'function') && (def.status === undefined || typeof def.status === 'function');
}
function hubChefeResumo(def){   // PURA → {id,nome,fase,hp,hpMax,pct,status} | null (nunca lança)
  try{
    const ent = def.obter(); if(!ent || !ent.ia) return null;
    if(!(def.emCombate || hubChefeEmCombatePadrao)(ent)) return null;
    const ia = ent.ia, fase = Math.max(1, Number(ia.fase) || 1), hpMax = Math.max(1, Number(ia.hpMax) || 1), hp = Math.max(0, Math.min(hpMax, Number(ia.hp) || 0));
    let status = ''; try{ status = def.status ? String(def.status(ent, fase) || '') : ''; }catch(e){ status = ''; }
    return { id: def.id, nome: (def.icone ? def.icone + ' ' : '') + def.nome, fase: fase, hp: hp, hpMax: hpMax, pct: Math.round(hp / hpMax * 100), status: status || hubChefeStatusPadrao(fase) };
  }catch(e){ return null; }
}
function hubChefeEscolher(lista){ for(const def of lista){ const r = hubChefeResumo(def); if(r) return r; } return null; }   // PURA: 1º registrado em combate
function hubChefeRegistrar(def){   // → true | false (duplicado/ inválido recusado)
  if(!hubChefeValidarDef(def) || HUB_CHEFES.lista.some(d => d.id === def.id)) return false;
  HUB_CHEFES.lista.push(def); return true;
}
//<<< FIM DO TRECHO ORIGINAL 41
//>>> TRECHO ORIGINAL 42
function hubChefeVulneravel(m){ return !!m && m.estado === 'exausto' && !(m.invul > 0); }   // PURA (para o visual/dica da HR7e+)
function hubChefeComoEntidade(m){   // PURA: adapta o núcleo ao formato do registro da HR7c (hubChefeRegistrar → obter: () => hubChefeComoEntidade(m))
  if(!m) return null; const emb = m.estado !== 'dormindo' && m.estado !== 'recuando' && m.estado !== 'derrotado';
  return { ia: { estado: m.estado === 'derrotado' ? 'derrotado' : (emb ? 'combate' : 'ocioso'), hp: m.hp, hpMax: m.hpMax, fase: m.fase, emBatalha: emb }, x: m.x, y: m.y, z: m.z };
}
function hubChefeResumoNucleo(m){ return m ? { estado: m.estado, fase: m.fase, hp: m.hp, hpMax: m.hpMax, x: +m.x.toFixed(2), y: +m.y.toFixed(2), z: +m.z.toFixed(2), ataque: m.ataque, ciclo: m.ciclo, stats: Object.assign({}, m.stats) } : null; }
//<<< FIM DO TRECHO ORIGINAL 42
//>>> TRECHO ORIGINAL 43
const HUB_FLORIDO_CFG = Object.freeze({
  id: 'guardiao-florido', regiao: 'vale-das-flores', centro: Object.freeze([95, 45]), raioArena: 14, distMinOcupados: 22, obstaculosMax: 2, distAtivar: 90, distDesativar: 110, esc: 1.6, seed: 7351,
  aneis: Object.freeze({ de: 10, ate: 62, passo: 4, angulos: 24 }),
  nucleo: Object.freeze({ nome: 'Guardião Florido', raio: 14, hp: 8, vel: 3.0, investida: 7.0, alcance: 3.8, onda: 6.5, dano: 1 })   // alcance/onda maiores que o padrão: o corpo visual tem escala 1,6
});
//<<< FIM DO TRECHO ORIGINAL 43
//>>> TRECHO ORIGINAL 44
const HUB_GVENTOS_CFG = Object.freeze({
  id: 'guardiao-dos-ventos', regiao: 'penhascos-do-vento', centro: Object.freeze([54, -24]), raioArena: 14, distMinOcupados: 22, obstaculosMax: 2, distAtivar: 90, distDesativar: 110, esc: 1.3, seed: 7352,
  aneis: Object.freeze({ de: 10, ate: 45, passo: 3, angulos: 24 }),
  nucleo: Object.freeze({ nome: 'Guardião dos Ventos', raio: 14, hp: 10, vel: 3.4, investida: 8.0, alcance: 4.6, onda: 9.0, dano: 1,
    tel: Object.freeze([1.4, 1.2, 1.0]), exausto: Object.freeze([3.2, 2.7, 2.2]), pausa: Object.freeze([2.0, 1.6, 1.3]),
    ataques: Object.freeze([Object.freeze(['investida', 'onda']), Object.freeze(['onda', 'investida']), Object.freeze(['onda', 'investida', 'investida'])]) })
});
//<<< FIM DO TRECHO ORIGINAL 44
//>>> TRECHO ORIGINAL 45
const HUB_GRAIZES_CFG = Object.freeze({
  id: 'guardiao-das-raizes', regiao: 'floresta-das-raizes', centro: Object.freeze([-45, 45]), raioArena: 14, distMinOcupados: 22, obstaculosMax: 2, distAtivar: 90, distDesativar: 110, esc: 1.2, seed: 7353,
  aneis: Object.freeze({ de: 10, ate: 45, passo: 3, angulos: 24 }),
  tentativas: Object.freeze([ Object.freeze({ raio: 14, dm: 22, obs: 2 }), Object.freeze({ raio: 12, dm: 18, obs: 3 }), Object.freeze({ raio: 12, dm: 14, obs: 4 }), Object.freeze({ raio: 11, dm: 12, obs: 5 }), Object.freeze({ raio: 10, dm: 10, obs: 6 }) ]),
  nucleo: Object.freeze({ nome: 'Guardião das Raízes', raio: 14, hp: 10, vel: 3.0, investida: 7.5, alcance: 4.6, onda: 9.0, dano: 1,
    tel: Object.freeze([1.4, 1.2, 1.0]), exausto: Object.freeze([3.2, 2.7, 2.2]), pausa: Object.freeze([2.0, 1.6, 1.3]),
    ataques: Object.freeze([Object.freeze(['investida', 'onda']), Object.freeze(['onda', 'investida']), Object.freeze(['onda', 'investida', 'investida'])]) })
});
//<<< FIM DO TRECHO ORIGINAL 45
//>>> TRECHO ORIGINAL 46
const HUB_TRIBO_CFG = Object.freeze({
  id: 'tribo-cogumelos-azuis', regiao: 'vale-dos-cogumelos-azuis', centro: Object.freeze([10, 112]), distAtivar: 90, distDesativar: 110, distAviso: 45, distMinMarco: 14, seed: 8101,
  aneis: Object.freeze({ de: 8, ate: 46, passo: 3, angulos: 24 }),
  tentativas: Object.freeze([ Object.freeze({ raio: 11, desnivel: 1.6, dmCasa: 14, obs: 1, lado: true }), Object.freeze({ raio: 10, desnivel: 1.4, dmCasa: 13, obs: 2, lado: true }), Object.freeze({ raio: 9, desnivel: 1.2, dmCasa: 12, obs: 3, lado: true }),
    Object.freeze({ raio: 11, desnivel: 1.6, dmCasa: 14, obs: 1, lado: false }), Object.freeze({ raio: 10, desnivel: 1.4, dmCasa: 13, obs: 2, lado: false }), Object.freeze({ raio: 9, desnivel: 1.2, dmCasa: 12, obs: 3, lado: false }),
    Object.freeze({ raio: 9, desnivel: 2.2, dmCasa: 12, obs: 4, lado: true }), Object.freeze({ raio: 8, desnivel: 2.2, dmCasa: 12, obs: 5, lado: false }) ]),
  cabanas: Object.freeze({ max: 4, min: 2, anel: 7.2, angulos: Object.freeze([20, 110, 200, 290]), corpoR: 1.9, corpoH: 2.0, chapeuR: 3.0, chapeuH: 1.7, livre: 2.2 }),
  moradores: Object.freeze([
    Object.freeze({ id: 'anciao', nome: 'Ancião', preset: 'idoso', ang: 270, anel: 3.0, chapeu: 1.35 }), Object.freeze({ id: 'curandeira', nome: 'Curandeira', preset: 'medica', ang: 330, anel: 3.4, chapeu: 1.0 }),
    Object.freeze({ id: 'cacador', nome: 'Caçador', preset: 'cacador', ang: 60, anel: 3.5, chapeu: 1.0 }), Object.freeze({ id: 'cozinheiro', nome: 'Cozinheiro', preset: 'chefe', ang: 150, anel: 3.2, chapeu: 1.0 }),
    Object.freeze({ id: 'crianca-1', nome: 'Criança', preset: 'criancaM', ang: 205, anel: 3.4, chapeu: 1.0 }), Object.freeze({ id: 'crianca-2', nome: 'Criança', preset: 'criancaF', ang: 100, anel: 3.6, chapeu: 1.0 })
  ]), moradoresMin: 4, livreMorador: 0.9,
  cores: Object.freeze({ corpo: 0x7a5a3c, chapeu: 0x3f7fe0, chapeuAnciao: 0x2a5cc0, porta: 0x2a1c12, pedra: 0x6f6f78, chama: 0xffa23a })
});
//<<< FIM DO TRECHO ORIGINAL 46
//>>> TRECHO ORIGINAL 47
function hubTriboLivre(lista, x, z, folga){ for(let i = 0; i < lista.length; i++){ if(Math.hypot(lista[i].x - x, lista[i].z - z) < folga + lista[i].r) return false; } return true; }
function hubTriboAcharLugar(lista, cx, cz, anel, angGraus, folga, ocupados){   // PURA → {x,z,ang} | null: tenta o ângulo e desloca ±15° … ±60°
  const desl = [0, 15, -15, 30, -30, 45, -45, 60, -60];
  for(let i = 0; i < desl.length; i++){
    const ang = (angGraus + desl[i]) * Math.PI / 180, x = cx + Math.cos(ang) * anel, z = cz + Math.sin(ang) * anel;
    if(!hubTriboLivre(lista, x, z, folga)) continue;
    let bate = false; for(let j = 0; j < ocupados.length; j++){ if(Math.hypot(ocupados[j].x - x, ocupados[j].z - z) < ocupados[j].r + folga * 0.5){ bate = true; break; } } if(bate) continue;
    return { x: x, z: z, ang: angGraus + desl[i] };
  }
  return null;
}
//<<< FIM DO TRECHO ORIGINAL 47
//>>> TRECHO ORIGINAL 48
const HUB_CASA_COG_PASSEIO = Object.freeze({ distParar: 4.5, velMin: 0.75, velMax: 1.1, giro: 4.5, esperaMin: 1, esperaMax: 3.5, chegou: 0.15, tentativas: 10, folgaTrajeto: 0.8, raioCasa: 3.5, raioFogo: 1.5, margem: 1.0, pulo: 0.1, passada: 11 });
function hubCcSegLivre(ax, az, bx, bz, circulos){   // PURA: o segmento A→B não atravessa nenhum círculo {x,z,r}
  const dx = bx - ax, dz = bz - az, q = dx * dx + dz * dz;
  for(let i = 0; i < circulos.length; i++){ const c = circulos[i]; let u = q > 1e-9 ? ((c.x - ax) * dx + (c.z - az) * dz) / q : 0; u = Math.max(0, Math.min(1, u)); if(Math.hypot(ax + dx * u - c.x, az + dz * u - c.z) < c.r) return false; }
  return true;
}
//<<< FIM DO TRECHO ORIGINAL 48
//>>> TRECHO ORIGINAL 49
function hubCcSeparar(pts, distMin, maxPasso){   // PURA: [{x,z}] → [{dx,dz}] (repulsão par a par, cada deslocamento limitado a maxPasso)
  const out = pts.map(function(){ return { dx: 0, dz: 0 }; });
  for(let i = 0; i < pts.length; i++){ for(let j = i + 1; j < pts.length; j++){
    const ax = pts[i].x - pts[j].x, az = pts[i].z - pts[j].z, d = Math.hypot(ax, az); if(d >= distMin) continue;
    const ux = d < 1e-4 ? Math.cos(i * 2.4 + j) : ax / d, uz = d < 1e-4 ? Math.sin(i * 2.4 + j) : az / d, f = (distMin - d) / 2;
    out[i].dx += ux * f; out[i].dz += uz * f; out[j].dx -= ux * f; out[j].dz -= uz * f;
  } }
  for(let k = 0; k < out.length; k++){ const m = Math.hypot(out[k].dx, out[k].dz); if(m > maxPasso && m > 1e-9){ out[k].dx *= maxPasso / m; out[k].dz *= maxPasso / m; } }
  return out;
}
function hubCcRestringir(S, x, z, D){   // PURA: mantém (x,z) dentro da clareira e fora da casa e da fogueira
  const C = S.clareira, L = S.casaPos, rmax = Math.max(1, C.raio - D.margemClareira);
  let dx = x - C.x, dz = z - C.z, d = Math.hypot(dx, dz); if(d > rmax){ x = C.x + dx / d * rmax; z = C.z + dz / d * rmax; }
  dx = x - L.x; dz = z - L.z; d = Math.hypot(dx, dz); if(d < D.raioCasa && d > 1e-4){ x = L.x + dx / d * D.raioCasa; z = L.z + dz / d * D.raioCasa; }
  dx = x - C.x; dz = z - C.z; d = Math.hypot(dx, dz); if(d < D.raioFogo && d > 1e-4){ x = C.x + dx / d * D.raioFogo; z = C.z + dz / d * D.raioFogo; }
  return { x: x, z: z };
}
//<<< FIM DO TRECHO ORIGINAL 49
//>>> TRECHO ORIGINAL 50
function hubCcFumacaVida(u){   // PURA: u 0..1 → { opac (0..1 do máx.), escala (0..1), y (0..1) }; opac sobe rápido e desce suave
  u = Math.max(0, Math.min(1, u)); return { opac: u < 0.15 ? u / 0.15 : (1 - u) / 0.85, escala: u, y: u };
}
function hubCcFumacaTextura(S){
  if(S.fumTex) return S.fumTex; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (S.fumTex = t);
}
//<<< FIM DO TRECHO ORIGINAL 50
//>>> TRECHO ORIGINAL 51
const HUB_TRIBO_OFE_CFG = Object.freeze({ regiao: 'vale-dos-cogumelos-azuis', cestaMax: 6, ganho: 10, cooldownMs: 1200, alturaFala: 2.7 });
const HUB_TRIBO_OFE_FALAS = Object.freeze({
  anciao: 'Um cogumelo azul... a floresta fala por você, forasteiro.', curandeira: 'Que lindo! Vou guardá-lo para quem mais precisar.', cacador: 'Hm. Você colhe com respeito. Isso conta.',
  cozinheiro: 'Perfeito para a sopa! Obrigado, amigo!', 'crianca-1': 'Uau, um azulzinho! Posso ficar com ele?', 'crianca-2': 'Obrigada... (sorri por baixo do chapéu)'
});
const HUB_TRIBO_OFE_EST = { ativo: false, ligado: true, ultimoOferecer: -1e9, coletas: 0, coletasForaDoVale: 0, cestaCheia: 0, ofertas: 0, ganhoTotal: 0 };
function hubTriboCestaDe(coletados, entregues){ const c = Math.max(0, Math.floor(+coletados || 0)), e = Math.max(0, Math.floor(+entregues || 0)); return Math.max(0, c - e); }   // PURA
function hubTriboOfertaPasso(conf, cesta, armado, C){   // PURA → { ok, motivo, c, cesta, ganho }
  C = C || HUB_TRIBO_OFE_CFG; conf = Math.max(0, Math.min(100, +conf || 0)); cesta = Math.max(0, Math.floor(+cesta || 0));
  if(armado) return { ok: false, motivo: 'armado', c: conf, cesta: cesta, ganho: 0 };
  if(cesta <= 0) return { ok: false, motivo: 'sem_cogumelo', c: conf, cesta: 0, ganho: 0 };
  if(conf >= 100) return { ok: false, motivo: 'confianca_maxima', c: conf, cesta: cesta, ganho: 0 };
  const c2 = Math.min(100, conf + C.ganho); return { ok: true, motivo: null, c: c2, cesta: cesta - 1, ganho: c2 - conf };
}
//<<< FIM DO TRECHO ORIGINAL 51
//>>> TRECHO ORIGINAL 52
const HUB_TRIBO_MICRO_CFG = Object.freeze({
  regiao: 'vale-dos-cogumelos-azuis', intervalo: 0.5, raioChegadaExtra: 4,
  microaventuras: Object.freeze([
    Object.freeze({ id: 'cogumelos-chegada', titulo: 'Chegar à clareira da Tribo', meta: 1, rec: 20 }),
    Object.freeze({ id: 'cogumelos-confianca', titulo: 'Ganhar a amizade da Tribo', meta: 3, rec: 50 }),
    Object.freeze({ id: 'cogumelos-entrega', titulo: 'Entregar 3 Cogumelos Azuis', meta: 3, rec: 60 })
  ])
});
const HUB_TRIBO_MICRO_EST = { ativo: false, ligado: true, acumulador: 0, concluidasNaSessao: 0, tentouDominio: 0 };
function hubTriboMicroProgresso(def, ctx){   // PURA → 0..meta (progresso atual da microaventura dada a situação)
  if(def.id === 'cogumelos-chegada') return ctx && ctx.naClareira ? 1 : 0;
  if(def.id === 'cogumelos-confianca'){ const c = Math.max(0, Math.min(100, +(ctx && ctx.confianca) || 0)); return Math.min(def.meta, c >= 50 ? (c >= 80 ? 3 : 2) : (c >= 25 ? 1 : 0)); }
  if(def.id === 'cogumelos-entrega') return Math.min(def.meta, Math.max(0, Math.floor(+(ctx && ctx.entregues) || 0)));
  return 0;
}
function hubTriboMicroAvaliar(sv, ctx, C){   // PURA (muta sv): devolve defs recém-concluídas. Concluída é para sempre; progresso nunca diminui.
  C = C || HUB_TRIBO_MICRO_CFG; const novas = [];
  C.microaventuras.forEach(def => {
    let s = sv[def.id]; if(!s || typeof s !== 'object') s = sv[def.id] = { progresso: 0, meta: def.meta, concluida: false };
    s.meta = def.meta; if(s.concluida === true) return;
    const p = hubTriboMicroProgresso(def, ctx); if(p > (+s.progresso || 0)) s.progresso = p;
    // "amiga" exige nível 3 (confiança ≥ 50): progresso 2 = amiga, 3 = família; concluir em amiga
    const feito = def.id === 'cogumelos-confianca' ? (+s.progresso || 0) >= 2 : (+s.progresso || 0) >= def.meta;
    if(feito){ s.concluida = true; if(def.id === 'cogumelos-confianca') s.progresso = Math.max(s.progresso, 2); novas.push(def); }
  });
  return novas;
}
//<<< FIM DO TRECHO ORIGINAL 52
//>>> TRECHO ORIGINAL 53
const HUB_TRIBO_COM_CFG = Object.freeze({
  nivelMin: 3, nivelDesconto: 4, desconto: 0.2,
  itens: Object.freeze([
    Object.freeze({ id: 'pocao-cogumelo', vendedor: 'curandeira', nome: 'Poção de Cogumelo', icone: '🧪', preco: 15, cura: 40 }),
    Object.freeze({ id: 'estrela-magica', vendedor: 'anciao', nome: 'Estrela Mágica', icone: '🌟', preco: 120, cura: 0 })
  ])
});
const HUB_TRIBO_COM_EST = { ativo: false, ligado: true, compras: 0, gasto: 0, recusas: {}, ultimaCompra: null };
function hubTriboComItem(id, C){ C = C || HUB_TRIBO_COM_CFG; for(let i = 0; i < C.itens.length; i++){ if(C.itens[i].id === id) return C.itens[i]; } return null; }//<<< FIM DO TRECHO ORIGINAL 53
//>>> TRECHO ORIGINAL 54
const HUB_TRIBO_LOJA_CFG = Object.freeze({ cooldownMs: 1200, alturaFala: 2.7, duracaoMs: 4200 });
const HUB_TRIBO_LOJA_FALAS = Object.freeze({
  curandeira: Object.freeze({ ok: 'Beba devagar. Cogumelo azul cura quem merece.', sem_estrelas: 'Faltam ⭐, amigo. Volte quando puder.', vida_cheia: 'Você está inteiro! Guarde suas ⭐.' }),
  anciao: Object.freeze({ ok: 'A luz das estrelas é sua, forasteiro. Use com sabedoria.', sem_estrelas: 'Estrela custa estrela, forasteiro... ainda não.', mochila_cheia: 'Você já carrega uma estrela. Use-a antes.' })
});
const HUB_TRIBO_LOJA_EST = { ativo: false, ligado: true, ultimo: -1e9, compras: 0, recusas: 0, passou: 0, cedeuOferta: 0 };
function hubTriboLojaDecidir(motivo){   // PURA → 'comprou' | 'recusa' (consome o E) | 'passar' (devolve o E à conversa/recusa da 8b-2a)
  if(motivo === null || motivo === undefined) return 'comprou';
  return (motivo === 'sem_estrelas' || motivo === 'vida_cheia' || motivo === 'mochila_cheia' || motivo === 'falha_entrega') ? 'recusa' : 'passar';
}
function hubTriboLojaFala(vendedor, chave){ const v = HUB_TRIBO_LOJA_FALAS[vendedor]; return (v && (v[chave] || (chave === 'falha_entrega' ? v.mochila_cheia : null))) || (chave === 'ok' ? 'Pronto, forasteiro.' : 'Hoje não, forasteiro.'); }//<<< FIM DO TRECHO ORIGINAL 54
//>>> TRECHO ORIGINAL 55
const HUB_EVT_CFG = Object.freeze({ intervalo: 0.5, primeiro: Object.freeze([40, 80]), entre: Object.freeze([90, 180]), avisoPadraoS: 3, duracaoMin: 3, duracaoMax: 60, seed: 90210 });
const HUB_EVT_EST = { ativo: false, ligado: true, registro: {}, ordem: [], fase: 'idle', atual: null, tFase: 0, espera: 0, acumulador: 0, rng: null, quarentena: {}, iniciados: 0, encerrados: 0, erros: 0, ultimoMotivo: null };
function hubEvtPRNG(seed){ let a = (seed >>> 0) || 1; return function(){ a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function hubEvtSorteioEntre(par, rng){ const a = +par[0] || 0, b = +par[1] || a; return a + (b - a) * Math.max(0, Math.min(0.999999, rng())); }
function hubEvtNormalizar(def){   // PURA → def normalizada | null (não aceita lixo)
  if(!def || typeof def !== 'object' || typeof def.id !== 'string' || !def.id) return null; const C = HUB_EVT_CFG;
  return { id: def.id, regiao: (typeof def.regiao === 'string' && def.regiao) ? def.regiao : null, duracao: Math.max(C.duracaoMin, Math.min(C.duracaoMax, +def.duracao || 10)), peso: def.peso === undefined ? 1 : Math.max(0, +def.peso || 0), avisoS: Math.max(0, Math.min(10, def.avisoS === undefined ? C.avisoPadraoS : +def.avisoS || 0)),
    requisito: typeof def.requisito === 'function' ? def.requisito : null, aviso: typeof def.aviso === 'function' ? def.aviso : null, iniciar: typeof def.iniciar === 'function' ? def.iniciar : null, tick: typeof def.tick === 'function' ? def.tick : null, fim: typeof def.fim === 'function' ? def.fim : null };
}
function hubEvtEscolher(lista, regiao, ctx, rng, quarentena){   // PURA (só consome rng) → id | null; peso 0 e quarentena fora
  const el = []; let soma = 0;
  for(let i = 0; i < lista.length; i++){ const d = lista[i]; if(!d || d.peso <= 0) continue; if(quarentena && quarentena[d.id]) continue; if(d.regiao && d.regiao !== regiao) continue;
    if(d.requisito){ let okR = false; try{ okR = !!d.requisito(ctx); }catch(e){ okR = false; } if(!okR) continue; } el.push(d); soma += d.peso; }
  if(!el.length) return null; let r = rng() * soma; for(let i = 0; i < el.length; i++){ r -= el[i].peso; if(r < 0) return el[i].id; } return el[el.length - 1].id;
}
function hubEvtPodeRodar(c){   // PURA: c = { noHub, emCasa, intro, painel, chefe, mundoEspecial }
  return !!c && c.noHub === true && !c.emCasa && !c.intro && !c.painel && !c.chefe && !c.mundoEspecial;
}
//<<< FIM DO TRECHO ORIGINAL 55
//>>> TRECHO ORIGINAL 56
const HUB_WONDER_CFG = Object.freeze({ id: 'wonder-flores', regiao: 'vale-das-flores', duracaoEvento: 50, avisoS: 2, janelaToqueS: 30, efeitoS: 15, distSpawn: Object.freeze([8, 13]), folga: 1.2, tentativas: 10, raioToque: 2.2, estrelas: 10, maxEstrelasSessao: 60, brotos: 18, raioBrotos: Object.freeze([2.5, 7]), crescerS: 1.2, cores: Object.freeze([0xff8fc8, 0xffe066, 0x8fd9ff, 0xc9a6ff, 0xff9f6e]) });
const HUB_WONDER_EST = { ativo: false, ligado: true, fase: 'nenhum', t: 0, flor: null, brotos: [], centro: null, estrelasSessao: 0, toques: 0, murchas: 0, semLugar: 0, geo: null };
function hubWonderPosFlor(jog, rng, lista, alturaFn, aguaFn, C){   // PURA → {x,y,z} | null
  C = C || HUB_WONDER_CFG; if(!jog) return null;
  for(let i = 0; i < C.tentativas; i++){
    const ang = rng() * Math.PI * 2, d = C.distSpawn[0] + (C.distSpawn[1] - C.distSpawn[0]) * rng(), x = jog.x + Math.cos(ang) * d, z = jog.z + Math.sin(ang) * d;
    let livre = true; for(let k = 0; k < (lista || []).length; k++){ if(Math.hypot(lista[k].x - x, lista[k].z - z) < C.folga + (lista[k].r || 0)){ livre = false; break; } } if(!livre) continue;
    let agua = false; try{ agua = aguaFn ? !!aguaFn(x, z) : false; }catch(e){ agua = true; } if(agua) continue;
    let y = 0; try{ y = alturaFn ? +alturaFn(x, z) : 0; }catch(e){ continue; } if(!isFinite(y)) continue; return { x: x, y: y, z: z };
  }
  return null;
}
function hubWonderBrotos(cx, cz, n, rmin, rmax, rng, cores){   // PURA → [{ x, z, atraso, fase, cor, alt }]
  const r = []; for(let i = 0; i < n; i++){ const ang = (i / n) * Math.PI * 2 + (rng() - 0.5) * 0.5, d = rmin + (rmax - rmin) * rng(); r.push({ x: cx + Math.cos(ang) * d, z: cz + Math.sin(ang) * d, atraso: (i / n) * 1.5 + rng() * 0.2, fase: rng() * 6.28, cor: cores[i % cores.length], alt: 0.7 + rng() * 0.7 }); } return r;
}
function hubWonderCrescimento(t, atraso, dur){   // PURA → 0..~1.1 (sobe com leve "salto" e assenta em 1)
  const u = Math.max(0, Math.min(1, ((+t || 0) - (+atraso || 0)) / Math.max(0.05, +dur || 1))); if(u <= 0) return 0; if(u >= 1) return 1; const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2);
}
function hubWonderPodePagar(pagas, max, q){ return (+pagas || 0) + (+q || 0) <= (+max || 0); }   // PURA
function hubWonderGeo(){   // cria 1x geometrias/materiais compartilhados
  const E = HUB_WONDER_EST; if(E.geo) return E.geo; const C = HUB_WONDER_CFG, M = function(c, o){ return new THREE.MeshBasicMaterial(Object.assign({ color: c }, o || {})); };
  E.geo = { haste: new THREE.CylinderGeometry(0.05, 0.07, 1, 6), petala: new THREE.SphereGeometry(0.22, 8, 6), miolo: new THREE.SphereGeometry(0.2, 8, 6), halo: new THREE.SphereGeometry(0.9, 12, 8), cabeca: new THREE.SphereGeometry(0.22, 8, 6),
    mVerde: M(0x4caf50), mPetala: M(0xff8fc8), mMiolo: M(0xffe066), mHalo: M(0xfff1a8, { transparent: true, opacity: 0.2, depthWrite: false }), mCab: C.cores.map(function(c){ return M(c); }) }; return E.geo;
}
//<<< FIM DO TRECHO ORIGINAL 56
//>>> TRECHO ORIGINAL 57
const HUB_WONDER_VAR_CFG = Object.freeze({
  'penhascos-do-vento': Object.freeze({ id: 'wonder-penhascos', texto: '🍃✨ Flor Maravilha! O vento canta e as folhas dançam!', cores: Object.freeze([0xbfe9ff, 0xe6f7a8, 0xfff1a8]), peso: 1 }),
  'floresta-das-raizes': Object.freeze({ id: 'wonder-raizes', texto: '🌳✨ Flor Maravilha! As raízes despertam e brilham!', cores: Object.freeze([0x7be07b, 0x9dffb0, 0xd4ff7a]), peso: 1 }),
  'vale-dos-cogumelos-azuis': Object.freeze({ id: 'wonder-cogumelos', texto: '🍄✨ Flor Maravilha! Os cogumelos pulam de alegria!', cores: Object.freeze([0x5aa8ff, 0x8fd0ff, 0xb59cff]), peso: 1 })
});
const HUB_WONDER_VAR_EST = { geo: null, aplicados: 0, vt: 0, faseVista: null, toquesVistos: 0, quadro: false, quadros: 0 };
function hubWonderVarSalto(t, fase, k, alt){   // PURA → deslocamento vertical do pulo (0 se ainda não cresceu)
  if(!(k >= 1)) return 0; return Math.abs(Math.sin((+t || 0) * 5 + (+fase || 0))) * (+alt || 0.35);
}
function hubWonderVarGeo(){
  const V = HUB_WONDER_VAR_EST; if(V.geo) return V.geo; const M = function(c, o){ return new THREE.MeshBasicMaterial(Object.assign({ color: c }, o || {})); };
  V.geo = { hasteFina: new THREE.CylinderGeometry(0.02, 0.03, 1, 5), hasteGrossa: new THREE.CylinderGeometry(0.09, 0.13, 1, 6), pe: new THREE.CylinderGeometry(0.08, 0.1, 1, 6), folha: new THREE.SphereGeometry(0.16, 6, 4), no: new THREE.SphereGeometry(0.2, 8, 6), chapeu: new THREE.SphereGeometry(0.34, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2),
    mAzulClaro: M(0xbfe9ff), mVerdeRaiz: M(0x2e8b57), mBranco: M(0xf5f5ff), mCor: {} };
  return V.geo;
}
function hubWonderVarMat(cor){ const g = hubWonderVarGeo(); if(!g.mCor[cor]) g.mCor[cor] = new THREE.MeshBasicMaterial({ color: cor }); return g.mCor[cor]; }
//<<< FIM DO TRECHO ORIGINAL 57
//>>> TRECHO ORIGINAL 58
const HUB_SERP3_CFG = Object.freeze({
  dormir: 32, curiosa: 19, alerta: 11, bote: 7, histerese: 1.5, dwell: 0.8, alertaAntesDoBote: 1.2, cicloBote: 1.8, botesPorRodada: 2, respiro: 2.0, hzAtivo: 30, suav: 3,
  estados: Object.freeze(['parada', 'curiosa', 'alerta', 'bote', 'feliz', 'dormindo']), aviso: '🐍 Cuidado! A Serpente do Vale está de olho em você!'
});
const HUB_SERP_BAIXO = Object.freeze([[-1.58, .50, -.30], [-1.20, .45, -.50], [-.70, .42, -.40], [-.20, .42, -.10], [.20, .42, .10], [.45, .45, .18], [.62, .47, .22], [.78, .48, .26]]);
const HUB_SERP3_EST = { estado: 'parada', t: 0, tAlerta: 0, respiro: 0, forcado: null, v: { altura: 1, cur: 0, ale: 0, cap: 0, rai: 0, fel: 0, son: 0 }, golpe: 0, recuo: 0, ph: 0, dist: Infinity, alvoL: null, dir: [1, 0, 0], linguaT: 0, linguaV: 0, trocas: 0, historico: [], avisou: false, partes: null, cicloVisual: true };
function hubSerpBanda(d, C){ return d > C.dormir ? 'dormindo' : d > C.curiosa ? 'parada' : d > C.alerta ? 'curiosa' : d > C.bote ? 'alerta' : 'bote'; }//<<< FIM DO TRECHO ORIGINAL 58
//>>> TRECHO ORIGINAL 59
const HUB_SERP5_CFG = Object.freeze({ distSomMax: 45, vol: .2, correntesParaFeliz: 4, cadaS: 1, aviso: '🐍 A energia voltou a fluir: a Serpente do Vale está feliz!' });
const HUB_SERP5_EST = { som: true, pac: null, pacCalc: false, acc: 0, avisou: false, tocados: 0, lab: 0, sintese: 0, ultimoSom: null, golpeTocou: false, aplicado: false, erro: null };
function hubSerpVolume(d, C){ return !(d >= 0) || d >= C.distSomMax ? 0 : C.vol * (1 - d / C.distSomMax); }   // PURA: volume por distância (0 além do alcance)
function hubSerpRuido(n, sem){ const o = new Float32Array(n); let s = sem >>> 0 || 1; for(let i = 0; i < n; i++){ s = (Math.imul(s, 1664525) + 1013904223) >>> 0; o[i] = ((s >>> 8) / 8388608 - 1) * (1 - i / n); } return o; }   // PURA: ruído determinístico (LCG) com decaimento
function hubSerpPacificada(contagem, total, C, forcar){ return forcar === true || (forcar !== false && total > 0 && contagem >= Math.min(C.correntesParaFeliz, total)); }//<<< FIM DO TRECHO ORIGINAL 59
//>>> TRECHO ORIGINAL 60
const HUB_CINE_CFG = Object.freeze({ durMin: 3, durMax: 8, mistura: .7, guardaPular: .8, cooldown: 1.2, esperaMax: 20, filaMax: 3, barra: 11, tickGatilho: .5,
  cenas: Object.freeze({
    'corrente': Object.freeze({ dur: 5.5, pontos: Object.freeze([{ t: 0, r: 9, a: 2.6, h: 5, lh: 1.2 }, { t: .5, r: 12, a: 2.0, h: 8, lh: 2 }, { t: 1, r: 15, a: 1.5, h: 11, lh: 3 }]) }),
    'todas': Object.freeze({ dur: 8, pontos: Object.freeze([{ t: 0, r: 18, a: 0, h: 6, lh: 3 }, { t: .5, r: 22, a: 2.0, h: 10, lh: 5 }, { t: 1, r: 24, a: 3.8, h: 14, lh: 8 }]) }),
    'serpente-feliz': Object.freeze({ dur: 4, pontos: Object.freeze([{ t: 0, r: 7, a: -.6, h: 2.5, lh: 1.6 }, { t: 1, r: 5, a: .2, h: 2, lh: 1.6 }]) }) }) });
const HUB_CINE_EST = { ativo: false, ligado: true, aplicado: false, fila: [], atual: null, base: false, acc: 0, espera: 0, cool: 0, tocadas: 0, puladas: 0, abortadas: 0, ultima: null, erro: null, barras: null, vistasMem: {}, prevDesp: {}, prevTodas: false, escutando: false };
function hubCineNormalizar(def){   // PURA → def com dur travada em [3,8] e pontos válidos (t crescente) | null
  if(!def || !Array.isArray(def.pontos) || def.pontos.length < 2) return null; const P = def.pontos.map(function(p){ return { t: +p.t, r: +p.r, a: +p.a, h: +p.h, lh: +p.lh }; });
  if(P.some(function(p){ return !['t', 'r', 'a', 'h', 'lh'].every(function(k){ return Number.isFinite(p[k]); }) || p.t < 0 || p.t > 1; })) return null; for(let i = 1; i < P.length; i++) if(!(P[i].t > P[i - 1].t)) return null;
  const C = HUB_CINE_CFG, d = Number.isFinite(+def.dur) ? +def.dur : 5; return { dur: Math.max(C.durMin, Math.min(C.durMax, d)), pontos: P };
}
function hubCineSuave(x){ x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }   // PURA
function hubCinePeso(t, dur, mist){ if(!(dur > 0)) return 0; const m = Math.min(mist, dur / 2); return Math.min(hubCineSuave(t / m), hubCineSuave((dur - t) / m)); }   // PURA: 0 nas pontas, 1 no meio (entrada/saída suaves)
function hubCineAmostra(def, base, F, t, alt){   // PURA: pose (pos, look) no instante t (s); câmera nunca abaixo do terreno+1,5
  const P = def.pontos, u = Math.max(0, Math.min(1, t / def.dur)); let i = 0; while(i < P.length - 2 && u > P[i + 1].t) i++; const A = P[i], B = P[i + 1], k = hubCineSuave((u - A.t) / (B.t - A.t)), L = function(a, b){ return a + (b - a) * k; };
  const r = L(A.r, B.r), a = base + L(A.a, B.a), h = L(A.h, B.h), lh = L(A.lh, B.lh), x = F[0] + Math.cos(a) * r, z = F[2] + Math.sin(a) * r; let y = F[1] + h; if(typeof alt === 'function') y = Math.max(y, alt(x, z) + 1.5);
  return { pos: [x, y, z], look: [F[0], F[1] + lh, F[2]] };
}
function hubCineMisturar(a, b, w){ return [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w, a[2] + (b[2] - a[2]) * w]; }//<<< FIM DO TRECHO ORIGINAL 60
//>>> TRECHO ORIGINAL 61
const HUB_PERF_CFG = Object.freeze({
  perfis: Object.freeze({
    realista:  Object.freeze({ drawCallsHR: 30, serpenteHzAtiva: 30, serpenteHzParada: 12, correntesPassoNos: 1, feixes: true,  agulhas: true,  wonderQuadro: true  }),
    media:     Object.freeze({ drawCallsHR: 24, serpenteHzAtiva: 24, serpenteHzParada: 12, correntesPassoNos: 1, feixes: true,  agulhas: true,  wonderQuadro: true  }),
    simples:   Object.freeze({ drawCallsHR: 16, serpenteHzAtiva: 15, serpenteHzParada: 8,  correntesPassoNos: 2, feixes: true,  agulhas: false, wonderQuadro: false }),
    ultraleve: Object.freeze({ drawCallsHR: 10, serpenteHzAtiva: 12, serpenteHzParada: 6,  correntesPassoNos: 3, feixes: false, agulhas: false, wonderQuadro: false })
  }),
  padrao: 'media', intervalo: 1, maxAmostras: 120
});
const HUB_PERF_EST = { aplicado: false, ligado: true, gravando: false, instalado: false, acum: 0, amostras: [], erros: 0 };
function hubPerfOrcamento(nome){   // pura: nome inválido => perfil padrão; sempre devolve objeto congelado
  const P = HUB_PERF_CFG.perfis; return (typeof nome === 'string' && Object.prototype.hasOwnProperty.call(P, nome)) ? P[nome] : P[HUB_PERF_CFG.padrao];
}
function hubPerfPercentil(arr, p){   // pura: ignora não finitos; vazio => 0
  const v = (Array.isArray(arr) ? arr : []).filter(x => Number.isFinite(x)).sort((a, b) => a - b); if(!v.length) return 0;
  const q = Math.min(1, Math.max(0, Number.isFinite(p) ? p : 0.95)); return v[Math.min(v.length - 1, Math.floor(v.length * q))];
}
function hubPerfResumir(amostras){   // pura: agrupa por região; amostras inválidas são ignoradas
  const por = {}, lista = Array.isArray(amostras) ? amostras : [];
  for(const a of lista){ if(!a || !Number.isFinite(a.ms)) continue; const k = a.regiao || 'fora-de-regiao'; (por[k] = por[k] || { n: 0, ms: [], callsMax: 0, trisMax: 0 }); const g = por[k]; g.n++; g.ms.push(a.ms); if(Number.isFinite(a.calls) && a.calls > g.callsMax) g.callsMax = a.calls; if(Number.isFinite(a.tris) && a.tris > g.trisMax) g.trisMax = a.tris; }
  const r = {}; for(const k of Object.keys(por)){ const g = por[k]; r[k] = { n: g.n, msMedia: +(g.ms.reduce((s, x) => s + x, 0) / g.n).toFixed(2), msP95: +hubPerfPercentil(g.ms, 0.95).toFixed(2), callsMax: g.callsMax, trisMax: g.trisMax }; }
  return r;
}
//<<< FIM DO TRECHO ORIGINAL 61
//>>> TRECHO ORIGINAL 62
const HUB_IN_CFG = Object.freeze({ botoesPular: Object.freeze([9, 8, 1]), tickXR: .5, perfilXR: 'ultraleve', botao: Object.freeze({ texto: '⏭ Pular', altura: 44 }) });
const HUB_IN_EST = { aplicado: false, ligado: true, prev: null, botao: null, acumXR: 0, xr: false, forcouXR: false, forcadoAntes: null, puladasPad: 0, puladasBotao: 0, xrEntradas: 0, erro: null };
function hubInBotoes(pad){ const r = {}; if(!pad || !pad.buttons) return r; HUB_IN_CFG.botoesPular.forEach(function(i){ r[i] = !!(pad.buttons[i] && pad.buttons[i].pressed); }); return r; }   // PURA: {indice: pressionado}
function hubInBorda(prev, atual){ if(!prev || !atual) return false; return HUB_IN_CFG.botoesPular.some(function(i){ return atual[i] === true && prev[i] !== true; }); }   // PURA: algum botão de pular acabou de ser apertado
function hubInPads(){ let lista = []; try{ if(typeof navigator !== 'undefined' && navigator.getGamepads){ const g = navigator.getGamepads(); for(let i = 0; g && i < g.length; i++) if(g[i]) lista.push(g[i]); } }catch(e){} return lista; }
function hubInSnapshot(){ const s = {}; hubInPads().forEach(function(p){ const b = hubInBotoes(p); Object.keys(b).forEach(function(i){ s[i] = s[i] || b[i]; }); }); return s; }
//<<< FIM DO TRECHO ORIGINAL 62
//>>> TRECHO ORIGINAL 63
const HUB_GAT_CFG = Object.freeze({ botao: 7, limiar: .5 });
const HUB_GAT_EST = { aplicado: false, ligado: true, segurando: false, prev: false, vendo: false, inicios: 0, fins: 0, cancelamentos: 0, bloqueados: 0, erro: null };
function hubGatPressionado(pad){ if(!pad || !pad.buttons) return false; const b = pad.buttons[HUB_GAT_CFG.botao]; return !!b && (b.pressed === true || (Number.isFinite(+b.value) && +b.value >= HUB_GAT_CFG.limiar)); }   // PURA: RT/R2 apertado (botão digital ou analógico >= limiar)
function hubGatBloqueio(c){ return !!(c && (c.mapa || c.galeria || c.editor || c.quiz || c.construcao || c.modoEditar || c.intro || c.cine)); }//<<< FIM DO TRECHO ORIGINAL 63
//>>> TRECHO ORIGINAL 64
const HUB_FINAL_CFG = Object.freeze({ intervalo: 2, estrelas: 300, conquistaId: 'hub_horizonte_restaurado', chefesTotal: 3 });
const HUB_SAVE_CFG = Object.freeze({
  chavesConhecidas: Object.freeze(['microaventuras', 'progressao', 'correntes', 'chefes', 'tribo', 'eventos', 'cinematicas', 'final']),
  maxChavesDesconhecidas: 8, maxBytesDesconhecida: 2048, maxBytesTotal: 65536, maxEntradas: 40, maxId: 64, maxLista: 64, numMax: 1000000, estrelasMax: 100000, tipoMax: 24
});
const HUB_FINAL_EST = { aplicado: false, ligado: true, acumulador: 0, avaliacoes: 0, concedidos: 0, conqOk: false, erro: null };
const HUB_SAVE_EST = { ligado: true, rodou: false, relatorio: null };
// ---------- FINAL (A) ----------
function hubFinalCondicoes(explorador, chefesFeitos, chefesTotal, correntesDesp, correntesTotal){   // PURA: → { explorador, chefes, correntes, completo }
  const ch = (chefesTotal | 0) > 0 && (chefesFeitos | 0) >= (chefesTotal | 0), co = (correntesTotal | 0) > 0 && (correntesDesp | 0) >= (correntesTotal | 0);
  return { explorador: explorador === true, chefes: ch, correntes: co, completo: explorador === true && ch && co };
}
function hubFinalAvaliar(sv, completo, rec){   // PURA (muta sv): → { concedeu, rec } (só na 1ª vez em que completo && !recompensado)
  if(!sv || typeof sv !== 'object') return { concedeu: false, rec: 0 };
  if(completo !== true) return { concedeu: false, rec: 0 };
  sv.concluido = true; if(sv.recompensado === true) return { concedeu: false, rec: 0 };
  sv.recompensado = true; sv.estrelas = Math.max(0, rec | 0); return { concedeu: true, rec: Math.max(0, rec | 0) };
}
//<<< FIM DO TRECHO ORIGINAL 64
//>>> TRECHO ORIGINAL 65
const HUB_SAVE_PERIGO = Object.freeze(['__proto__', 'constructor', 'prototype']);
function hubSavePlano(o){ return !!o && typeof o === 'object' && !Array.isArray(o); }
function hubSaveNum(v, min, max, pad){ v = +v; if(!Number.isFinite(v)) return pad; return Math.min(max, Math.max(min, v)); }
function hubSaveInt(v, min, max, pad){ return Math.floor(hubSaveNum(v, min, max, pad)); }
function hubSaveBytes(v){ try{ const s = JSON.stringify(v); return s === undefined ? 0 : s.length; }catch(e){ return Infinity; } }
function hubSaveCopiaNomeadas(arr){ const o = {}; Object.keys(arr).forEach(k => { if(!/^\d+$/.test(k) && HUB_SAVE_PERIGO.indexOf(k) < 0) o[k] = arr[k]; }); return o; }
function hubSaveObj(pai, chave, rel, caminho){   // garante objeto simples em pai[chave] (se existir). → o objeto ou null (ausente/removido)
  if(!Object.prototype.hasOwnProperty.call(pai, chave)) return null; const v = pai[chave];
  if(hubSavePlano(v)) return v;
  if(Array.isArray(v)){ pai[chave] = hubSaveCopiaNomeadas(v); rel.corrigidos++; rel.detalhes.push(caminho + ': array -> objeto'); return pai[chave]; }
  delete pai[chave]; rel.removidos++; rel.detalhes.push(caminho + ': tipo inválido removido'); return null;
}
//<<< FIM DO TRECHO ORIGINAL 65
//>>> TRECHO ORIGINAL 66
const HUB_CHK_ITENS = Object.freeze([
  ['Reconstrução (flags/módulos)', 'diagnosticarHubReconstrucao'], ['Regiões', 'diagnosticarRegioesHub'], ['Relevo', 'diagnosticarRelevoHub'], ['Vale Central', 'diagnosticarValeCentralHub'], ['Ilhas do céu', 'diagnosticarIlhasHub'],
  ['Montanha', 'diagnosticarMontanhaHub'], ['Penhascos', 'diagnosticarPenhascosHub'], ['Flores', 'diagnosticarFloresHub'], ['Ventos', 'diagnosticarVentosHub'], ['Raízes', 'diagnosticarRaizesHub'],
  ['Progressão regional', 'diagnosticarProgressoHub'], ['Correntes', 'diagnosticarCorrentesHub'], ['Surf', 'diagnosticarSurfHub'], ['Obscuron (presença)', 'diagnosticarObscuronPresencaHub'], ['Chefes', 'diagnosticarChefesHub'],
  ['Tribo dos Cogumelos', 'diagnosticarTriboCogumelosHub'], ['Tribo: confiança', 'diagnosticarConfiancaTriboHub'], ['Tribo: comércio', 'diagnosticarComercioTriboHub'], ['Tribo: microaventuras', 'diagnosticarMicroTriboHub'],
  ['Eventos', 'diagnosticarEventosHub'], ['Wonder', 'diagnosticarWonderHub'], ['Serpente', 'diagnosticarSerpenteHub'], ['Serpente: dano', 'diagnosticarDanoSerpenteHub'], ['Serpente: som', 'diagnosticarSomSerpenteHub'],
  ['Cinemáticas', 'diagnosticarCinematicasHub'], ['Desempenho (orçamento)', 'diagnosticarDesempenhoHub'], ['Perfil aplicado', 'diagnosticarPerfAplicadoHub'], ['Entrada (VR/cinemática)', 'diagnosticarInputHub'], ['Gatilho RT/R2', 'diagnosticarGatilhoAcaoHub'], ['Final do HUB', 'diagnosticarFinalHub']
]);
function hubChkClassificar(r, lancou){   // PURA → { estado: 'PASSA'|'FALHA'|'N/A', motivo }
  if(lancou) return { estado: 'FALHA', motivo: 'lançou: ' + String(lancou).slice(0, 80) };
  if(r === undefined || r === null || r === 'ausente') return { estado: 'N/A', motivo: 'sem diagnóstico' };
  if(typeof r !== 'object') return { estado: 'PASSA', motivo: String(r).slice(0, 60) };
  if(r.erro) return { estado: 'FALHA', motivo: 'erro: ' + String(r.erro).slice(0, 80) };
  const k = ['ativo', 'aplicado', 'ligado'].filter(x => r[x] === false); if(k.length) return { estado: 'FALHA', motivo: k.join('/') + ' = false' };
  return { estado: 'PASSA', motivo: '' };
}
//<<< FIM DO TRECHO ORIGINAL 66
//>>> TRECHO ORIGINAL 67
const HUB_TVR_CFG = Object.freeze({ largura: .9, altura: .225, dist: 1.4, baixo: .38, canvasW: 512, canvasH: 128, duracao: 3.2, duracaoAnimado: 4.2, maxChars: 90, fonte: 700 });
const HUB_TVR_EST = { aplicado: false, ligado: true, malha: null, canvas: null, tex: null, texto: '', restante: 0, mostrados: 0, ignoradosForaDeVR: 0, erro: null };
function hubTvrLinhas(texto, maxPorLinha){   // PURA: quebra em até 2 linhas por palavras; corta com reticências
  const t = String(texto == null ? '' : texto).replace(/\s+/g, ' ').trim().slice(0, HUB_TVR_CFG.maxChars); if(!t) return [];
  const p = t.split(' '), lin = ['']; p.forEach(function(w){ const a = lin[lin.length - 1]; if((a + ' ' + w).trim().length <= maxPorLinha || !a){ lin[lin.length - 1] = (a + ' ' + w).trim(); } else if(lin.length < 2){ lin.push(w); } else { lin[1] = (lin[1] + ' ' + w).trim(); } });
  return lin.map(function(x){ return x.length > maxPorLinha ? x.slice(0, maxPorLinha - 1) + '…' : x; });
}
function hubTvrPose(camPos, camFrente, camCima){   // PURA: posição do painel = olhar + frente*dist − cima*baixo (arrays [x,y,z])
  const c = HUB_TVR_CFG; return [camPos[0] + camFrente[0] * c.dist - camCima[0] * c.baixo, camPos[1] + camFrente[1] * c.dist - camCima[1] * c.baixo, camPos[2] + camFrente[2] * c.dist - camCima[2] * c.baixo];
}
//<<< FIM DO TRECHO ORIGINAL 67
//>>> TRECHO ORIGINAL 68
const ICONE_VIAGEM_RAPIDA_POR_ZONA = { logica:'🧩', digital:'💾', cultura:'🏛️', mercado:'💰' };
// Pequeno deslocamento em relação ao núcleo do portal da zona (mesmo
// raciocínio já usado em DESTINO_NA_MONTANHA/DESTINO_NA_MONTANHA_CASTELO
// — chegar exatamente sobre o núcleo do portal seria visualmente estranho
// mas não causa loop de teleporte, já que portais de zona BNCC não têm
// `tipo:'teleporte'` e não disparam outro transporte ao interagir).
// NOVO (Etapa 4.2): ícone por zona temática, mesmo raciocínio de
// ICONE_VIAGEM_RAPIDA_POR_ZONA acima — id já tem prefixo 'zona_' (ver
// DEFINICAO_ZONAS_TEMATICAS), então mapeado direto pelo id completo.
const ICONE_VIAGEM_RAPIDA_POR_ZONA_TEMATICA = { zona_vulcao:'🌋', zona_gelo:'❄️', zona_cristal:'💎' };
//<<< FIM DO TRECHO ORIGINAL 68
//>>> TRECHO ORIGINAL 69
function dataDeHojeStr(){
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
}
function dataDeOntemStr(){
  const d = new Date(Date.now() - 86400000);
  return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
}
// --- LOGIN BÔNUS (sequência de até 7 dias) -----------------------------
const RECOMPENSAS_LOGIN_DIARIO = [
  { dia:1, moeda:'moeda',    valor:50  },
  { dia:2, moeda:'moeda',    valor:70  },
  { dia:3, moeda:'moeda',    valor:90  },
  { dia:4, moeda:'diamante', valor:50   },
  { dia:5, moeda:'moeda',    valor:120 },
  { dia:6, moeda:'moeda',    valor:150 },
  { dia:7, moeda:'diamante', valor:200  }
];
//<<< FIM DO TRECHO ORIGINAL 69
//>>> TRECHO ORIGINAL 70
const DEFINICAO_MISSOES_DIARIAS = [
  { id:'diaria_derrotar', tipo:'derrotar_qualquer',    meta:3, titulo:'Neutralize 3 ameaças digitais', descricao:'Derrote 3 malignos de qualquer tipo hoje.',            recompensa:{ moeda:'moeda',    valor:60 } },
  { id:'diaria_explorar', tipo:'explorar_mapa',        meta:8, titulo:'Explore novas áreas',            descricao:'Revele 8 novas células do mapa hoje.',                 recompensa:{ moeda:'moeda',    valor:50 } },
  { id:'diaria_comprar',  tipo:'comprar_qualquer_dia', meta:1, titulo:'Visite a Galeria',                descricao:'Compre 1 item na Galeria hoje.',                       recompensa:{ moeda:'diamante', valor:50  } },
  { id:'diaria_quiz',     tipo:'quiz_qualquer_dia',    meta:1, titulo:'Estude um pouco',                 descricao:'Acerte 1 pergunta do Quiz BNCC hoje.',                 recompensa:{ moeda:'moeda',    valor:40 } },
  // NOVO (Etapa 5 — Fabricação, v166): 5ª missão diária, mesmo formato das
  // 4 anteriores. Gancho plugado dentro de fabricarItem() (ver bloco
  // ETAPA 5 — FABRICAÇÃO), sem criar um ponto de disparo novo separado.
  { id:'diaria_fabricar', tipo:'fabricar_qualquer_dia', meta:1, titulo:'Ligue a bancada de fabricação',   descricao:'Fabrique 1 item na Fabricação hoje.',                  recompensa:{ moeda:'moeda',    valor:50 } }
];
//<<< FIM DO TRECHO ORIGINAL 70
//>>> TRECHO ORIGINAL 71
const TIERS_RANK_CONQUISTAS = [
  { min:1.00, emoji:'👑', nome:'Lendário' },
  { min:0.75, emoji:'💠', nome:'Platina'  },
  { min:0.50, emoji:'🥇', nome:'Ouro'     },
  { min:0.25, emoji:'🥈', nome:'Prata'    },
  { min:0.01, emoji:'🥉', nome:'Bronze'   },
  { min:0,    emoji:'🔹', nome:'Iniciante' },
];
function obterRankConquistas(qtdDesbloqueadas, total){
  const proporcao = total > 0 ? qtdDesbloqueadas/total : 0;
  return TIERS_RANK_CONQUISTAS.find(tier => proporcao >= tier.min) || TIERS_RANK_CONQUISTAS[TIERS_RANK_CONQUISTAS.length-1];
}
//<<< FIM DO TRECHO ORIGINAL 71
//>>> TRECHO ORIGINAL 72
const ICONES_FRAGMENTOS = {
  logica: '🧩', digital: '💾', cultura: '📖', financeira: '💰', coragem: '🛡️'
};
const LORE_FRAGMENTOS = {
  logica: 'Um cristal geométrico que pulsa em padrões lógicos perfeitos — prova de que você domina o Pensamento Computacional.',
  digital: 'Um pequeno disco de circuitos vivos, presente do Ferreiro João. Guarda o conhecimento do Mundo Digital.',
  cultura: 'Uma página antiga e luminosa, confiada pela Bibliotecária Ana — carrega a memória da Cultura Digital da vila.',
  financeira: 'Uma moeda entalhada com o símbolo da vila, doada em nome da Prefeita Lúcia pela Educação Financeira.',
  coragem: 'Uma pena de NFT maligno derrotado, transformada em amuleto pelo Vigia Pedro — símbolo da Coragem digital.'
};
// NOVO (v260 — parte "MUNDO" da extensão física, completando o pedido
// original "Fragmento físico no mundo/mochila"): uma cor por Fragmento,
// usada só no efeito de partículas no momento da entrega (ver
// tentarInteracaoFragmento, logo abaixo).
const CORES_FRAGMENTOS = {
  logica: 0x42a5f5, digital: 0x66bb6a, cultura: 0xffb74d, financeira: 0xffd54f, coragem: 0xef5350
};
//<<< FIM DO TRECHO ORIGINAL 72
//>>> TRECHO ORIGINAL 73
const SistemaRastroMissao = {
  ativo: false,
  destinoAtual: null,
  caminho: null,
  grafo: null,
  pontos: null,
  trechoVisivelIni: 0,
  origemUltimaTentativa: null,
  marcadorFim: null
};
function inicializarSistemaRastroMissao(){
  SistemaRastroMissao.ativo = false;
  SistemaRastroMissao.destinoAtual = null;
  SistemaRastroMissao.caminho = null;
  SistemaRastroMissao.grafo = null;
  SistemaRastroMissao.pontos = null;
  SistemaRastroMissao.trechoVisivelIni = 0;
  SistemaRastroMissao.origemUltimaTentativa = null;
  SistemaRastroMissao.marcadorFim = null;
}
//<<< FIM DO TRECHO ORIGINAL 73
//>>> TRECHO ORIGINAL 74
const LIMIAR_MUDANCA_DESTINO_RASTRO = 0.5; // metros — acima disso, objetivo mudou/etapa avançou (não é só ruído de ponto flutuante)
const LIMIAR_DESVIO_CAMINHO_RASTRO = 8.0; // metros — acima disso (jogador saiu do corredor do caminho calculado), recalcula
// Distância mínima do ponto `pos` {x,z} a qualquer SEGMENTO do caminho
// (não só aos pontos/nós) — evita falso positivo de "desviou" quando o
// jogador está perfeitamente sobre um trecho reto entre dois nós
// distantes um do outro.
function distanciaJogadorAoCaminhoRastro(pos, caminho){
  if(!caminho || caminho.length === 0) return Infinity;
  if(caminho.length === 1) return Math.hypot(pos.x - caminho[0].x, pos.z - caminho[0].z);
  let menorDistancia = Infinity;
  for(let i=1;i<caminho.length;i++){
    const a = caminho[i-1], b = caminho[i];
    const dx = b.x - a.x, dz = b.z - a.z;
    const comprimentoQuadrado = dx*dx + dz*dz;
    let t = comprimentoQuadrado > 0 ? ((pos.x - a.x)*dx + (pos.z - a.z)*dz) / comprimentoQuadrado : 0;
    t = Math.max(0, Math.min(1, t));
    const px = a.x + dx*t, pz = a.z + dz*t;
    const distancia = Math.hypot(pos.x - px, pos.z - pz);
    if(distancia < menorDistancia) menorDistancia = distancia;
  }
  return menorDistancia;
}
//<<< FIM DO TRECHO ORIGINAL 74
//>>> TRECHO ORIGINAL 75
function obterIndiceMaisProximoNoCaminho(caminho, posicaoJogador){
  if(!caminho || caminho.length === 0) return null;
  if(!posicaoJogador || !Number.isFinite(posicaoJogador.x) || !Number.isFinite(posicaoJogador.z)) return null;
  let melhorIndice = -1;
  let melhorDistancia = Infinity;
  for(let i=0;i<caminho.length;i++){
    const p = caminho[i];
    if(!p || !Number.isFinite(p.x) || !Number.isFinite(p.z)) continue;
    const distancia = Math.hypot(posicaoJogador.x - p.x, posicaoJogador.z - p.z);
    if(distancia < melhorDistancia){
      melhorDistancia = distancia;
      melhorIndice = i;
    }
  }
  if(melhorIndice === -1) return null; // nenhum ponto válido no caminho
  const denominador = caminho.length > 1 ? (caminho.length - 1) : 1;
  return caminho.length > 1 ? (melhorIndice / denominador) : 0;
}
//<<< FIM DO TRECHO ORIGINAL 75
//>>> TRECHO ORIGINAL 76
const RAIO_MARCADOR_FIM_RASTRO_MISSAO = 3.0; // raio do círculo — mesma ordem de grandeza do anel genérico (2.6 a 3.2), pra não destoar visualmente se os dois coexistirem no mesmo objetivo
const VELOCIDADE_PULSO_MARCADOR_FIM_RASTRO_MISSAO = 1.6; // velocidade da pulsação própria do marcador (independente da pulsação/onda das partículas do rastro)
// jogador↔marcador que modula a intensidade do halo. DECISÃO desta
// etapa (não deixada explícita pelo controle de etapas, resolvida ao
// abrir R6.2): o efeito de proximidade vale SÓ para este marcador, não
// para o rastro inteiro (`criarRastroMissao()`/R4-R5 permanecem
// intocados) — o pedido original e o título da frente R6 ("Marcador do
// Objetivo Final") escopam a melhoria ao marcador, e mexer também no
// brilho das partículas do rastro (R4.1/R4.2/R5.1, já concluídas e
// validadas em etapas anteriores) seria alterar comportamento fora do
// escopo desta sub-etapa sem necessidade.
const DISTANCIA_PROXIMA_MARCADOR_FIM_RASTRO_MISSAO = 15.0; // a partir daqui (e mais perto), intensidade máxima (1.0)
const DISTANCIA_DISTANTE_MARCADOR_FIM_RASTRO_MISSAO = 80.0; // a partir daqui (e mais longe), intensidade mínima
const INTENSIDADE_MINIMA_PROXIMIDADE_MARCADOR_FIM_RASTRO_MISSAO = 0.35;//<<< FIM DO TRECHO ORIGINAL 76
//>>> TRECHO ORIGINAL 77
function atualizarAlturaHotbarVar(){
  const hotbarEl = document.getElementById('hotbar');
  if(!hotbarEl) return;
  const altura = hotbarEl.getBoundingClientRect().height;
  // Só escreve se a medição for válida (>0) — evita gravar 0px durante
  // um frame em que o elemento ainda esteja oculto/sem layout (ex.: antes
  // do primeiro paint), o que empurraria a barra pra cima do Hotbar de
  // volta ao bug original.
  if(altura > 0){
    document.documentElement.style.setProperty('--altura-hotbar', altura + 'px');
  }
}
//<<< FIM DO TRECHO ORIGINAL 77
//>>> TRECHO ORIGINAL 78
const DURACAO_QUEDA_BAU = 1.4; // segundos, do início da queda até o pouso
const ALTURA_QUEDA_BAU = 14;   // metros acima do chão de onde o baú nasce
const matMadeiraBau = new THREE.MeshStandardMaterial({ color:0x6b4226, roughness:0.85 });
const matFerroBau = new THREE.MeshStandardMaterial({ color:0x2b2b2b, roughness:0.6, metalness:0.4 });
// Mesmo tom "dourado vivo" já usado nas moedas (obterMaterialMoedaDourada,
// mesma linguagem de cor do resto do jogo.
const matOuroBau = new THREE.MeshStandardMaterial({ color:0xffd54f, metalness:1.0, roughness:0.15, emissive:0x8a6a10, emissiveIntensity:0.5 });
//<<< FIM DO TRECHO ORIGINAL 78
//>>> TRECHO ORIGINAL 79
const matBau4LMadeira = new THREE.MeshStandardMaterial({color:0x6b4226, roughness:0.88});
const matBau4LFerro = new THREE.MeshStandardMaterial({color:0x333840, roughness:0.38, metalness:0.72});
const matBau4LOuro = new THREE.MeshStandardMaterial({color:0xd4af37, roughness:0.32, metalness:0.65});
const matBau4LFecho = new THREE.MeshStandardMaterial({color:0xf2d36b, roughness:0.28, metalness:0.75});
const matBau4LArmadilha = new THREE.MeshStandardMaterial({color:0x8a2e2e, roughness:0.8});
// [NOVO — Fase 24] feixe dourado do Baú das Nuvens (MeshBasic aditivo — sem PointLight).
const matBau4LFeixeNuvem = new THREE.MeshBasicMaterial({color:0xffe27a, transparent:true, opacity:0.26, depthWrite:false, blending:THREE.AdditiveBlending, side:THREE.DoubleSide});
function rotuloTipoBau4L(tipo){ return tipo==='nuvem' ? 'das Nuvens' : tipo; } // [NOVO — Fase 24] texto amigável (prompt/toast)
const geoBau4LCaixa = new THREE.BoxGeometry(1.55,0.72,1.12);
const geoBau4LTampa = new THREE.BoxGeometry(1.62,0.18,1.18);
const geoBau4LFaixa = new THREE.BoxGeometry(0.12,0.78,1.18);
const geoBau4LFecho = new THREE.BoxGeometry(0.20,0.28,0.10);
//<<< FIM DO TRECHO ORIGINAL 79
//>>> TRECHO ORIGINAL 80
const DURACAO_RUNA_PROTECAO = 600; // 10 minutos — expiração por duração definida
const MAX_RUNAS_PROTECAO_ATIVAS = 3; // mesmo espírito de teto de segurança já usado em MAX_INCENDIOS_SIMULTANEOS
const VELOCIDADE_RECUO_MALIGNO_RUNA = 3.4; // m/s aproximados, recuo dos malignos pra fora da área protegida
const RUNAS_PROTECAO_ATIVAS = [];
const matRunaProtecaoAnel = new THREE.MeshStandardMaterial({ color:0x4fd6ff, emissive:0x2fa8e0, emissiveIntensity:0.9, roughness:0.4, metalness:0.1, transparent:true, opacity:0.85 });
const matRunaProtecaoPedra = new THREE.MeshStandardMaterial({ color:0x2a2a3a, roughness:0.85 });
const geoRunaProtecaoAnel = new THREE.TorusGeometry(1.1, 0.08, 8, 24);
const geoRunaProtecaoPedra = new THREE.BoxGeometry(0.18, 0.55, 0.18);
function criarModeloRunaProtecao(){
  const g = new THREE.Group();
  const anel = new THREE.Mesh(geoRunaProtecaoAnel, matRunaProtecaoAnel);
  anel.rotation.x = Math.PI/2;
  anel.position.y = 0.05;
  g.add(anel);
  for(let i=0;i<4;i++){
    const a = (i/4)*Math.PI*2;
    const pedra = new THREE.Mesh(geoRunaProtecaoPedra, matRunaProtecaoPedra);
    pedra.position.set(Math.cos(a)*1.1, 0.28, Math.sin(a)*1.1);
    pedra.castShadow = true;
    g.add(pedra);
  }
  g.userData.ehRunaProtecao = true;
  return g;
}
//<<< FIM DO TRECHO ORIGINAL 80
//>>> TRECHO ORIGINAL 81
const ACOES_REMAPEAVEIS = {
  esquiva:        { tecla:'x', nome:'Esquivar / Rolar' },
  bloqueio:       { tecla:'z', nome:'Bloquear (segurar)' },
  ataque:         { tecla:'g', nome:'Atacar (multitool)' },
  interagir:      { tecla:'e', nome:'Interagir / Domar' },
  arremessar:     { tecla:'f', nome:'Arremesso de tinta' },
  agachar:        { tecla:'q', nome:'Agachar' },
  progressao:     { tecla:'t', nome:'Painel de Progressão' },
  montar:         { tecla:'b', nome:'Montar / Desmontar' },
  viagemRapida:   { tecla:'r', nome:'Viagem Rápida' },
  missoesDiarias: { tecla:'h', nome:'Missões Diárias' },
  fabricacao:     { tecla:'k', nome:'Fabricação' },
  tutorial:       { tecla:'i', nome:'Guia do Jogo' },
  mochila:        { tecla:'j', nome:'Mochila' }
};
// Teclas nunca disponíveis para remapeamento (movimento/sistema já usam).
const TECLAS_RESERVADAS_REMAPEAMENTO = ['w','a','s','d','q',' ','shift','c','1','2','3','4','5','6','7','8','9','arrowup','arrowdown','arrowleft','arrowright','f1'];
//<<< FIM DO TRECHO ORIGINAL 81
//>>> TRECHO ORIGINAL 82
function criarTexturaBalaoFala(texto){
  // AJUSTE (pedido do usuário: "texto muito pequeno, ilegível, tanto na
  // Lumi quanto nos NPCs" — mesma função compartilhada por ambos). Fonte
  // aumentada de 22px para 30px; largura máxima de quebra de linha (em
  // caracteres) reduzida de 22 para 16 pra compensar o texto mais largo
  // e não estourar a largura fixa do balão (larguraCv não mudou, então o
  // tamanho do balão na tela continua o mesmo — só as letras ficam
  // maiores e mais legíveis dentro dele).
  const larguraMax = 16;
  const palavras = texto.split(' ');
  const linhas = [];
  let linhaAtual = '';
  palavras.forEach(p=>{
    const tentativa = (linhaAtual + ' ' + p).trim();
    if(tentativa.length > larguraMax && linhaAtual){
      linhas.push(linhaAtual);
      linhaAtual = p;
    }else{
      linhaAtual = tentativa;
    }
  });
  if(linhaAtual) linhas.push(linhaAtual);
  const larguraCv = 320, alturaLinha = 44, paddingV = 28, rabicho = 16;
  const alturaCv = paddingV*2 + linhas.length*alturaLinha + rabicho;
  const cv = document.createElement('canvas');
  cv.width = larguraCv; cv.height = alturaCv;
  const ctx = cv.getContext('2d');
  const raio = 18;
  ctx.fillStyle = 'rgba(255,255,255,0.96)';
  ctx.strokeStyle = 'rgba(40,40,50,0.9)';
  ctx.lineWidth = 3;
  const alturaCorpo = alturaCv - rabicho;
  ctx.beginPath();
  ctx.moveTo(raio, 4);
  ctx.lineTo(larguraCv-raio, 4);
  ctx.quadraticCurveTo(larguraCv-4, 4, larguraCv-4, raio+4);
  ctx.lineTo(larguraCv-4, alturaCorpo-raio);
  ctx.quadraticCurveTo(larguraCv-4, alturaCorpo, larguraCv-raio-4, alturaCorpo);
  ctx.lineTo(larguraCv/2+14, alturaCorpo);
  ctx.lineTo(larguraCv/2, alturaCorpo+rabicho-2);
  ctx.lineTo(larguraCv/2-14, alturaCorpo);
  ctx.lineTo(raio+4, alturaCorpo);
  ctx.quadraticCurveTo(4, alturaCorpo, 4, alturaCorpo-raio);
  ctx.lineTo(4, raio+4);
  ctx.quadraticCurveTo(4, 4, raio, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#1c1c26';
  ctx.font = 'bold 30px sans-serif'; // AJUSTE: era 22px, aumentado a pedido do usuário (ilegível)
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  linhas.forEach((linha, i)=>{
    ctx.fillText(linha, larguraCv/2, paddingV + alturaLinha/2 + i*alturaLinha);
  });
  return { tex: new THREE.CanvasTexture(cv), aspecto: larguraCv/alturaCv };
}
// Balões ativos no momento — lista simples, checada uma vez por frame em
// atualizarBaloesFala() pra remover os que já expiraram (mesmo padrão
// "criar → metadados → limpar" já usado por outras entidades temporárias
// do jogo, ex. partículas).
const baloesFalaAtivos = [];
//<<< FIM DO TRECHO ORIGINAL 82
//>>> TRECHO ORIGINAL 83
const DEFINICAO_MUNDOS = [
  {
    id: 'mundo_castelo',
    nome: 'Castelo de Obscuron',
    zonaTematicaId: null, // castelo não faz parte de DEFINICAO_ZONAS_TEMATICAS
    fases: ['fase_castelo_obscuron']
  }
];
const DEFINICAO_FASES = [
  {
    id: 'fase_castelo_obscuron',
    nome: 'O Trono de Obscuron',
    mundoId: 'mundo_castelo',
    pontoEntrada: null, // [PENDENTE] preencher com coordenada real de entrada do castelo quando a Etapa 2 (marco visual) mapear o ponto de acesso
    pontoObjetivo: null, // [PENDENTE] mesmo motivo — marco visual ainda não existe (Etapa 2)
    checkpointsInternos: ['fogueira_hub'], // fogueira mais próxima do castelo hoje; revisar quando o Mundo Castelo tiver fogueira própria
    bossId: 'obscuron',
    condicaoConclusao: 'derrotar_boss',
    eventoWonder: null, // [PENDENTE] nenhum evento Wonder desenhado ainda pra esta fase de exemplo
    insigniasPermitidas: [] // RESERVADO — sem sistema de Insígnias nesta etapa
  }
];
function obterDefinicaoMundo(mundoId){
  return DEFINICAO_MUNDOS.find(m => m.id === mundoId) || null;
}
function obterDefinicaoFase(faseId){
  return DEFINICAO_FASES.find(f => f.id === faseId) || null;
}
function getDefaultConfigFases(){
  return { faseAtualId: null, mundos: {} };
}
// Merge raso por padrão (mesmo espírito de normalizarConfigAvatarDynamics
// — ver comentário lá sobre o risco de merge raso apagar campos-irmãos).
// Aqui `mundos` é normalizado chave a chave pra nunca perder o progresso
// de um mundo ao gravar o de outro.
function normalizarConfigFases(cfg){
  const padrao = getDefaultConfigFases();
  const base = (cfg && typeof cfg === 'object') ? cfg : {};
  const faseAtualId = (typeof base.faseAtualId === 'string') ? base.faseAtualId : padrao.faseAtualId;
  const mundos = {};
  const origemMundos = (base.mundos && typeof base.mundos === 'object') ? base.mundos : {};
  for(const mundoId in origemMundos){
    const m = origemMundos[mundoId];
    mundos[mundoId] = { fasesConcluidas: Array.isArray(m && m.fasesConcluidas) ? m.fasesConcluidas.slice() : [] };
  }
  return { faseAtualId, mundos };
}
//<<< FIM DO TRECHO ORIGINAL 83
//>>> TRECHO ORIGINAL 84
const BIBLIOTECA_EASING_AVATAR_DYNAMICS = {
  linear:        t => t,
  easeInQuad:    t => t*t,
  easeOutQuad:   t => t*(2-t),
  easeInOutQuad: t => t<0.5 ? 2*t*t : -1+(4-2*t)*t,
  easeInCubic:   t => t*t*t,
  easeOutCubic:  t => (--t)*t*t+1,
  easeInOutCubic:t => t<0.5 ? 4*t*t*t : (t-1)*(2*t-2)*(2*t-2)+1
};
// Lista de nomes válidos, na mesma ordem acima — usada pelo painel (7.4)
// pra montar o <select> sem duplicar a lista de chaves.
const NOMES_EASING_AVATAR_DYNAMICS = Object.keys(BIBLIOTECA_EASING_AVATAR_DYNAMICS);
//<<< FIM DO TRECHO ORIGINAL 84
//>>> TRECHO ORIGINAL 85
const mapaCanvas = document.getElementById('mapa-canvas');
const ctxMapaCompleto = mapaCanvas.getContext('2d');
function corCelulaPorAltura(h){
  if(h > 9) return '#dfeff2';
  if(h > 3.2) return '#8a8f97';
  return '#3f6b42';
}
// [CORREÇÃO v288 — BUG REAL confirmado: marcador do jogador "sumido" do
// mapa] `ctx.fillStyle = 'var(--cor-texto-hud)'` NUNCA funcionou de
// verdade: o Canvas 2D (diferente do CSS de um elemento HTML) não
// resolve `var(--x)` dentro de fillStyle/strokeStyle — é uma string de
// cor inválida pro canvas, que a especificação manda IGNORAR
// silenciosamente, mantendo o fillStyle anterior (nenhum erro no
// console, nada visível de errado — só o marcador saindo com a cor
// errada/desbotada, dependendo do que foi desenhado por último antes
// dele). Existem 3 pontos no arquivo com esse mesmo engano (marcador do
// jogador no mapa, contorno dos marcadores de portal, letras da
// bússola) — os 3 corrigidos nesta sessão trocando a string var(--x)
// por esta função, que usa getComputedStyle (que SIM resolve variáveis
// CSS de verdade) pra ler o valor real de --cor-texto-hud no tema atual
// (claro ou escuro, ver body.tema-escuro) e devolve um hex utilizável
// pelo canvas.
function obterCorTextoHudResolvida(){
  const v = getComputedStyle(document.body).getPropertyValue('--cor-texto-hud').trim();
  return v || '#eafcff';
}
//<<< FIM DO TRECHO ORIGINAL 85

export { animarCabeloElemental, PALETA_CHAMA_FOGO, PALETA_CHAMA_GELO, CORES_ELEMENTAL_CABELO, _corCabeloAlvoTemp, OMBRO_X_BASE, QUADRIL_X_BASE, texturaEmblemaAvatar, emblemaAvatar, materiaisLumi, DURACAO_SILENCIO_LUMI_MS, REACOES_SILENCIO_LUMI, CHANCE_AVATAR_MANDA_CALAR_TAGARELA, FRASES_AVATAR_TAGARELA_LUMI, linhaSliderConfigGlobal, linhaToggleConfigGlobal, chaveParaCampoConfig, _VOLUME_BASE_SONS_NATURAIS, DISTANCIA_ALCANCE_LUMI_TUTORIAL, criarSetaGuiaTutorial, limparObjetoTutorial, texturaSombraAvatar, sombraAvatar, matPenaAsaMagica, criarAsaLadoMagica, NUM_FLORES_COLETAVEIS, ESCALA_VISUAL_FLOR_COLETAVEL, geoPetalaFlorColetavel, geoCauleFlorColetavel, geoCentroFlorColetavel, matCauleFlorColetavel, MATERIAIS_FLOR_COLETAVEL, ALTURA_TUBO_AURA_ELEMENTAL, ALTURA_FLAMA_CABECA_MIN, ALTURA_FLAMA_CABECA_MAX, ALTURA_FLAMA_CABECA_RANGE, GRAVIDADE_PULO, VELOCIDADE_INICIAL_PULO, VELOCIDADE_INICIAL_PULO_ANDANDO, VELOCIDADE_INICIAL_PULO_CORRENDO, GANHO_SPRING_CAMERA_VOO, GANHO_LERP_FOV_VOO, GANHO_RETORNO_CAMERA_YAW, ATRASO_INICIO_RETORNO_CAMERA, NUM_LINHAS_VENTO_VOO, LIMIAR_ATIVACAO_LINHAS_VENTO_VOO, VELOCIDADE_LINHAS_VENTO_VOO, OPACIDADE_MAX_LINHAS_VENTO_VOO, grupoLinhasVentoVoo, geoLinhaVentoVoo, linhasVentoVoo, novaPosicaoLinhaVentoVoo, posSpawnIntro, ALTURA_PORTAL_INTRO, FRACAO_QUEDA_FIM, criarPortalIntroCeu, AMOSTRAS_T_COLISAO_VERME, raioCorpoColisaoVerme, pontosColisaoVerme, MOVEIS_ASSENTO, pontoAncoragemMovel, MOVEIS_ACAO_INSTANTANEA, DEFINICAO_ZONAS, portaisInteragiveis, containerRotulos, matPedraFogueiraZona, matTroncoFogueiraZona, matChamaFogueiraZona, matRochaIlha, matGramaIlha, geoPedraSolta, matPedraSolta, matVinha, geoChapeuCogumeloIlha, matChapeuCogumeloIlha, geoPintaCogumeloIlha, matPintaCogumeloIlha, geoPeCogumeloIlha, matPeCogumeloIlha, criarCogumeloDecorativoIlha, COLISAO_ARVORES_ILHAS, DEFINICAO_PLACAS_DESCOBERTA, pontosDescoberta, criarTexturaAguaFluida, criarFaixaAguaFluida, CENTRO_NUVEM_CASTELO, OFFSET_ALTURA_NUVEM_CASTELO, FATOR_REDUCAO_CASTELO_5, ESCALA_CASTELO, FATOR_ALTURA_CASTELO, RAIO_NUVEM_CASTELO, RAIO_EXCLUSAO_ALDEIA_CASTELO, MARGEM_POUSO_NUVEM_CASTELO, grupoNuvemCastelo, matMadeiraObscuron, matMadeiraClaraObscuron, matTecidoObscuron, matOuroObscuron, matFerroObscuron, matLaminaObscuron, criarTexturaVitralObscuron, texturaVitralObscuron, matVitralObscuron, gerarColisoresLinhaCastelo, gerarColisoresRetanguloCastelo, COLISORES_MURALHAS_CASTELO, matMantoObscuron, matPeleObscuron, matCoroaObscuron, matOlhoObscuron, matCajadoObscuron, matOrbCajadoObscuron, matPedestalObscuron, NUVENS_AREA_DE_RISCO_ATIVA, NUM_BAUS_NUVENS_DRAGAO, RAIO_MIN_BAU_NUVENS_DRAGAO, RAIO_MAX_BAU_NUVENS_DRAGAO, ESTRELAS_BAU_NUVEM_MIN, ESTRELAS_BAU_NUVEM_MAX, FRACAO_BORDA_PERIGO_NUVENS_DRAGAO, TEMPO_AVISO_ENTRADA_RISCO_NUVENS, TEMPO_ENTRE_AVISOS_ENTRADA_NUVENS, TEMPO_ENTRE_AVISOS_BORDA_NUVENS, BAUS_4L_NUVENS_DRAGAO, HUB_REGIOES_META, HUB_MARCOS_ANCORAS, hubAcharPontoSeguro, HUB_VALE_CENTRAL, HUB_AGULHAS_CFG, HUB_FACES_COR, _hubCorHex, _hubMisturar, hubIlhasAgrupar, HUB_VENTOS_CFG, hubVentosPontos, HUB_CORRENTES_CFG, HUB_SURF_CFG, hubSurfTangente, hubSurfAchar, hubSurfBonusAlvo, hubSurfSuavizar, hubSurfLimitar, HUB_SURF, hubSurfMultiplicador, HUB_OBSC_CFG, hubObscPresencaRegiao, hubObscPresencaGeral, HUB_OBSC, HUB_OBSC_VIS_CFG, hubObscHash, hubObscWispsPlanejar, hubObscMatriz, HUB_OBSC_VIS, HUB_OBSC_NAR_CFG, HUB_OBSC_ORDEM, hubObscNarEstadoInicial, hubObscNarrar, HUB_OBSC_NAR, HUB_CHEFES, hubChefeEmCombatePadrao, hubChefeStatusPadrao, hubChefeValidarDef, hubChefeResumo, hubChefeEscolher, hubChefeRegistrar, hubChefeVulneravel, hubChefeComoEntidade, hubChefeResumoNucleo, HUB_FLORIDO_CFG, HUB_GVENTOS_CFG, HUB_GRAIZES_CFG, HUB_TRIBO_CFG, hubTriboLivre, hubTriboAcharLugar, HUB_CASA_COG_PASSEIO, hubCcSegLivre, hubCcSeparar, hubCcRestringir, hubCcFumacaVida, hubCcFumacaTextura, HUB_TRIBO_OFE_CFG, HUB_TRIBO_OFE_FALAS, HUB_TRIBO_OFE_EST, hubTriboCestaDe, hubTriboOfertaPasso, HUB_TRIBO_MICRO_CFG, HUB_TRIBO_MICRO_EST, hubTriboMicroProgresso, hubTriboMicroAvaliar, HUB_TRIBO_COM_CFG, HUB_TRIBO_COM_EST, hubTriboComItem, HUB_TRIBO_LOJA_CFG, HUB_TRIBO_LOJA_FALAS, HUB_TRIBO_LOJA_EST, hubTriboLojaDecidir, hubTriboLojaFala, HUB_EVT_CFG, HUB_EVT_EST, hubEvtPRNG, hubEvtSorteioEntre, hubEvtNormalizar, hubEvtEscolher, hubEvtPodeRodar, HUB_WONDER_CFG, HUB_WONDER_EST, hubWonderPosFlor, hubWonderBrotos, hubWonderCrescimento, hubWonderPodePagar, hubWonderGeo, HUB_WONDER_VAR_CFG, HUB_WONDER_VAR_EST, hubWonderVarSalto, hubWonderVarGeo, hubWonderVarMat, HUB_SERP3_CFG, HUB_SERP_BAIXO, HUB_SERP3_EST, hubSerpBanda, HUB_SERP5_CFG, HUB_SERP5_EST, hubSerpVolume, hubSerpRuido, hubSerpPacificada, HUB_CINE_CFG, HUB_CINE_EST, hubCineNormalizar, hubCineSuave, hubCinePeso, hubCineAmostra, hubCineMisturar, HUB_PERF_CFG, HUB_PERF_EST, hubPerfOrcamento, hubPerfPercentil, hubPerfResumir, HUB_IN_CFG, HUB_IN_EST, hubInBotoes, hubInBorda, hubInPads, hubInSnapshot, HUB_GAT_CFG, HUB_GAT_EST, hubGatPressionado, hubGatBloqueio, HUB_FINAL_CFG, HUB_SAVE_CFG, HUB_FINAL_EST, HUB_SAVE_EST, hubFinalCondicoes, hubFinalAvaliar, HUB_SAVE_PERIGO, hubSavePlano, hubSaveNum, hubSaveInt, hubSaveBytes, hubSaveCopiaNomeadas, hubSaveObj, HUB_CHK_ITENS, hubChkClassificar, HUB_TVR_CFG, HUB_TVR_EST, hubTvrLinhas, hubTvrPose, ICONE_VIAGEM_RAPIDA_POR_ZONA, ICONE_VIAGEM_RAPIDA_POR_ZONA_TEMATICA, dataDeHojeStr, dataDeOntemStr, RECOMPENSAS_LOGIN_DIARIO, DEFINICAO_MISSOES_DIARIAS, TIERS_RANK_CONQUISTAS, obterRankConquistas, ICONES_FRAGMENTOS, LORE_FRAGMENTOS, CORES_FRAGMENTOS, SistemaRastroMissao, inicializarSistemaRastroMissao, LIMIAR_MUDANCA_DESTINO_RASTRO, LIMIAR_DESVIO_CAMINHO_RASTRO, distanciaJogadorAoCaminhoRastro, obterIndiceMaisProximoNoCaminho, RAIO_MARCADOR_FIM_RASTRO_MISSAO, VELOCIDADE_PULSO_MARCADOR_FIM_RASTRO_MISSAO, DISTANCIA_PROXIMA_MARCADOR_FIM_RASTRO_MISSAO, DISTANCIA_DISTANTE_MARCADOR_FIM_RASTRO_MISSAO, INTENSIDADE_MINIMA_PROXIMIDADE_MARCADOR_FIM_RASTRO_MISSAO, atualizarAlturaHotbarVar, DURACAO_QUEDA_BAU, ALTURA_QUEDA_BAU, matMadeiraBau, matFerroBau, matOuroBau, matBau4LMadeira, matBau4LFerro, matBau4LOuro, matBau4LFecho, matBau4LArmadilha, matBau4LFeixeNuvem, rotuloTipoBau4L, geoBau4LCaixa, geoBau4LTampa, geoBau4LFaixa, geoBau4LFecho, DURACAO_RUNA_PROTECAO, MAX_RUNAS_PROTECAO_ATIVAS, VELOCIDADE_RECUO_MALIGNO_RUNA, RUNAS_PROTECAO_ATIVAS, matRunaProtecaoAnel, matRunaProtecaoPedra, geoRunaProtecaoAnel, geoRunaProtecaoPedra, criarModeloRunaProtecao, ACOES_REMAPEAVEIS, TECLAS_RESERVADAS_REMAPEAMENTO, criarTexturaBalaoFala, baloesFalaAtivos, DEFINICAO_MUNDOS, DEFINICAO_FASES, obterDefinicaoMundo, obterDefinicaoFase, getDefaultConfigFases, normalizarConfigFases, BIBLIOTECA_EASING_AVATAR_DYNAMICS, NOMES_EASING_AVATAR_DYNAMICS, mapaCanvas, ctxMapaCompleto, corCelulaPorAltura, obterCorTextoHudResolvida };
concluir('lote-folha-12', __t0);
