// [M5 Etapa 6] Lote de funções/constantes folha (fechadas: só usam o próprio lote, THREE e globais do navegador), movidas na Etapa 6. Os trechos entre os marcadores são ORIGINAIS de modulo-principal.js,
// movidos sem alterar a lógica (sha256 no manifesto).
import { marcar, concluir } from '../nucleo/registro-modulos.js';
import { THREE } from '../nucleo/carregador-three.js';
const __t0 = marcar('lote-folha-01');
//>>> TRECHO ORIGINAL 1
const uniformsCeu = {
  topColor:    { value: new THREE.Color(0x6fb0e6) },
  bottomColor: { value: new THREE.Color(0xe4f2fb) },
  offset:      { value: 20 },
  exponent:    { value: 0.7 },
  sunPosition: { value: new THREE.Vector3(0,1,0) },
  // NOVO NESTA SESSÃO: a Lua nunca teve halo próprio no domo do céu (só o
  // Sol tinha, via `brilhoSol` abaixo) — combinado com o bug do piso de
  // brilho noturno (corrigido em atualizarCicloDiaNoite), isso deixava a
  // Lua pequena demais / discreta demais pra notar contra o céu. `moonGlow`
  // controla a força do halo (0 de dia, sobe à noite — alimentado por
  // `fatorNoite` em atualizarCicloDiaNoite) para não acender halo nenhum
  // durante o dia mesmo que moonPosition esteja tecnicamente acima do
  // horizonte por um instante na transição.
  moonPosition:{ value: new THREE.Vector3(0,-1,0) },
  moonGlow:    { value: 0 }
};
const geometriaCeu = new THREE.SphereGeometry(900, 22, 14); // otimizado: esfera enorme e distante, menos segmentos não altera a percepção
const materialCeu = new THREE.ShaderMaterial({
  uniforms: uniformsCeu,
  vertexShader: `
    varying vec3 vWorldPosition;
    void main(){
      // CORREÇÃO (Etapa E14 — continuação da correção da "mancha
      // escura/clara no horizonte"): ANTES daqui usava-se
      // 'modelMatrix * vec4(position,1.0)' para obter vWorldPosition.
      // Isso funcionava enquanto domeCeu ficava fixo na ORIGEM (0,0,0):
      // nesse caso worldPosition == direção real a partir do centro do
      // domo (que coincidia, ainda que aproximadamente, com a câmera).
      // A Etapa E13 passou a recentrar domeCeu na câmera todo frame
      // (domeCeu.position.copy(camera.position)) pra resolver o buraco
      // de renderização quando o jogador se afasta da origem — MAS isso
      // fez modelMatrix passar a incluir a translação da câmera, então
      // worldPosition = posição_local (±900) + posição_da_câmera. Longe
      // da origem (as missões a 270m+ relatadas por Rogério), o termo da
      // câmera passa a dominar a conta, e normalize(vWorldPosition +
      // offset) — usada tanto pro gradiente do céu (h) quanto pro halo
      // do Sol/Lua (distSol/distLua) — deixa de representar a direção
      // real a partir do domo, distorcendo o resultado e criando um
      // facet/região visivelmente errada (a "mancha", agora clara em vez
      // de preta porque a E12 já corrigiu o clear color). A posição
      // LOCAL ('position', sem modelMatrix) já É a direção certa a
      // partir do centro do domo — o domo não gira nem escala, só
      // translada — então ela continua correta em qualquer distância da
      // câmera em relação à origem do mundo. 'sunPosition'/'moonPosition'
      // já são fornecidas como direções relativas à origem (fixas),
      // então comparar com a posição LOCAL do domo (que agora É a
      // direção real a partir da câmera, já que o domo está centrado
      // nela) é exatamente o que o shader precisa.
      vWorldPosition = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform vec3 topColor;
    uniform vec3 bottomColor;
    uniform float offset;
    uniform float exponent;
    uniform vec3 sunPosition;
    uniform vec3 moonPosition;
    uniform float moonGlow;
    varying vec3 vWorldPosition;
    void main(){
      float h = normalize(vWorldPosition + offset).y;
      float mixVal = max(pow(max(h, 0.0), exponent), 0.0);
      vec3 corCeu = mix(bottomColor, topColor, mixVal);
      float distSol = distance(normalize(vWorldPosition), normalize(sunPosition));
      float brilhoSol = smoothstep(0.25, 0.0, distSol);
      corCeu += vec3(1.0, 0.9, 0.6) * brilhoSol * 0.8;
      // NOVO NESTA SESSÃO: halo da Lua, no mesmo espírito do halo do Sol
      // acima, mas mais frio (azul-esbranquiçado) e mais discreto (raio
      // menor, intensidade menor) — o objetivo é só dar um pouco de
      // "presença" ao redor do disco da Lua no céu escuro, não competir
      // visualmente com o Sol. moonGlow (0 de dia, ~1 de noite fechada)
      // evita qualquer halo residual durante o dia.
      float distLua = distance(normalize(vWorldPosition), normalize(moonPosition));
      float brilhoLua = smoothstep(0.12, 0.0, distLua);
      corCeu += vec3(0.75, 0.82, 1.0) * brilhoLua * 0.5 * moonGlow;
      gl_FragColor = vec4(corCeu, 1.0);
    }
  `,
  side: THREE.BackSide
});
const domeCeu = new THREE.Mesh(geometriaCeu, materialCeu);
//<<< FIM DO TRECHO ORIGINAL 1
//>>> TRECHO ORIGINAL 2
function gerarTexturaGrama(){
  const tam = 256;
  const cv = document.createElement('canvas');
  cv.width = tam; cv.height = tam;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#3d6b3f';
  ctx.fillRect(0,0,tam,tam);
  for(let i=0;i<26;i++){
    const x = Math.random()*tam, y = Math.random()*tam, r = 18+Math.random()*34;
    const tomMancha = Math.random() > 0.5 ? 'rgba(90,150,80,0.18)' : 'rgba(40,80,50,0.22)';
    ctx.fillStyle = tomMancha;
    ctx.beginPath(); ctx.ellipse(x,y,r,r*0.7,Math.random()*Math.PI,0,Math.PI*2); ctx.fill();
  }
  // Manchas de terra batida sugerindo pequenas trilhas naturais
  for(let i=0;i<10;i++){
    const x = Math.random()*tam, y = Math.random()*tam, r = 6+Math.random()*10;
    ctx.fillStyle = 'rgba(120,90,55,0.28)';
    ctx.beginPath(); ctx.ellipse(x,y,r,r*0.6,Math.random()*Math.PI,0,Math.PI*2); ctx.fill();
  }
  for(let i=0;i<4000;i++){
    const x = Math.random()*tam, y = Math.random()*tam;
    const tom = 40 + Math.random()*40;
    ctx.fillStyle = `rgba(${60+tom*0.3},${100+tom},${60+tom*0.3},0.5)`;
    ctx.fillRect(x,y,1.5,1.5);
  }
  // Pedrinhas pequenas espalhadas
  for(let i=0;i<50;i++){
    const x = Math.random()*tam, y = Math.random()*tam, r = 1.2+Math.random()*1.8;
    const cinza = 130 + Math.random()*60;
    ctx.fillStyle = `rgba(${cinza},${cinza},${cinza+6},0.65)`;
    ctx.beginPath(); ctx.ellipse(x,y,r,r*0.8,Math.random()*Math.PI,0,Math.PI*2); ctx.fill();
  }
  // Florzinhas coloridas (amarelas, roxas, rosas, brancas) com miolo
  const coresFlor = ['#ffe08a','#c9a0ff','#ff9ecf','#ffffff','#ffd166'];
  for(let i=0;i<160;i++){
    const x = Math.random()*tam, y = Math.random()*tam;
    const r = 1.6 + Math.random()*1.4;
    const cor = coresFlor[Math.floor(Math.random()*coresFlor.length)];
    // 4-5 pétalas simples ao redor de um centro
    const petalas = 4 + Math.floor(Math.random()*2);
    ctx.fillStyle = cor;
    for(let p=0;p<petalas;p++){
      const ang = (p/petalas)*Math.PI*2;
      ctx.beginPath();
      ctx.ellipse(x+Math.cos(ang)*r*0.9, y+Math.sin(ang)*r*0.9, r*0.6, r*0.4, ang, 0, Math.PI*2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffdd55';
    ctx.beginPath(); ctx.arc(x,y,r*0.5,0,Math.PI*2); ctx.fill();
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(60,60);
  return tex;
}
function gerarTexturaCobblestone(){
  const tam = 256;
  const cv = document.createElement('canvas');
  cv.width = tam; cv.height = tam;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#5a5a5f';
  ctx.fillRect(0,0,tam,tam);
  const linhas = 8;
  for(let ly=0; ly<linhas; ly++){
    const desloc = (ly%2===0)?0:16;
    for(let lx=-1; lx<linhas; lx++){
      const px = lx*32 + desloc, py = ly*32;
      const cinza = 70 + Math.random()*40;
      ctx.fillStyle = `rgb(${cinza},${cinza},${cinza+4})`;
      ctx.beginPath();
      ctx.roundRect(px+2, py+2, 28, 28, 5);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(10,10);
  return tex;
}
// =====================================================================
// TERRENO PRINCIPAL
// =====================================================================
const TAMANHO_MAPA = 400;
const COORDS_PORTAIS = [
  { x:-90, z:-90, cor:0x8b5cf6 },
  { x: 90, z:-90, cor:0x2fd1c6 },
  { x: 90, z: 90, cor:0xffb84d },
  { x:-90, z: 90, cor:0x2fd16a }
];
function suave(edge0, edge1, v){
  const t = THREE.MathUtils.clamp((v-edge0)/(edge1-edge0), 0, 1);
  return t*t*(3-2*t);
}
function ruidoTerreno(x,z){
  return Math.sin(x*0.015+1.7)*Math.cos(z*0.018)*3.0
       + Math.sin(x*0.05 + z*0.04)*1.1
       + Math.sin(x*0.11 - z*0.09 + 4.2)*0.5
       + Math.sin(x*0.004 + z*0.006)*4.0;
}
//<<< FIM DO TRECHO ORIGINAL 2
//>>> TRECHO ORIGINAL 3
const HUB_MONTANHA_CFG = Object.freeze({
  id: 'montanha-gigante', nome: 'Montanha Gigante',
  centro: Object.freeze([-420, -420]), raioBase: 260, altura: 300, expoente: 1.55, saia: 14, profSaia: 40,
  giros: 112, aneis: 44, rugosidade: 0.09, fatorColisao: 0.92, folgaColisao: 0.6,
  corNeve: 0xf2f5f8, corRocha: 0x7d7a78, corMata: 0x4a6e3e, corBase: 0x5b6b45, corNevoa: 0xb9cfe0, mistura: 0.32
});
function hubMontanhaAlturaEnv(r){   // altura (y absoluto) do envelope liso a r u do eixo; 0 na base (r >= raioBase)
  const C = HUB_MONTANHA_CFG; if(!(r < C.raioBase)) return 0;
  return C.altura * Math.pow(1 - Math.max(r, 0) / C.raioBase, C.expoente);
}
function _hubMontanhaRug(th, s){   // ondulação angular determinística em [-1,1]
  return Math.sin(3 * th + 1.3) * 0.5 + Math.sin(5 * th + 2.1 + s * 3) * 0.3 + Math.sin(9 * th + 0.7 - s * 5) * 0.2;
}
function _hubCorMista(hex, a, b, c, t){ // devolve [r,g,b] 0..1 de hex misturado com a cor da névoa por t (0..1)
  const r = ((hex >> 16) & 255) / 255, g = ((hex >> 8) & 255) / 255, bl = (hex & 255) / 255;
  return [r + (a - r) * t, g + (b - g) * t, bl + (c - bl) * t];
}
function hubMontanhaGerarDados(){   // PURA (sem THREE): posições locais (x,y,z), cores e índices
  const C = HUB_MONTANHA_CFG, G = C.giros, A = C.aneis;
  const rings = [{ r: C.raioBase + C.saia, y: -C.profSaia, s: -1 }, { r: C.raioBase, y: 0, s: 0 }];
  for(let i = 1; i <= A; i++){ const s = i / A; rings.push({ r: C.raioBase * (1 - s), y: C.altura * Math.pow(s, C.expoente), s: s }); }
  const nf = ((C.corNevoa >> 16) & 255) / 255, ng = ((C.corNevoa >> 8) & 255) / 255, nb = (C.corNevoa & 255) / 255;
  const pos = new Float32Array(rings.length * (G + 1) * 3), col = new Float32Array(pos.length);
  let k = 0;
  for(let a = 0; a < rings.length; a++){
    const R = rings[a];
    for(let g = 0; g <= G; g++){
      const th = (g % G) / G * Math.PI * 2;
      const amp = R.s > 0 ? C.rugosidade * (1 - R.s * R.s) : 0;
      const n = R.s > 0 ? _hubMontanhaRug(th, R.s) : 0;
      const rr = Math.max(0, R.r * (1 + 0.5 * amp * n)), yy = R.y * (1 + amp * n);
      pos[k] = Math.cos(th) * rr; pos[k + 1] = yy; pos[k + 2] = Math.sin(th) * rr;
      const hn = R.s < 0 ? 0 : Math.pow(R.s, C.expoente);   // altura normalizada do envelope (0..1)
      const sNeve = Math.min(1, Math.max(0, (hn - 0.62) / 0.12)), sRocha = Math.min(1, Math.max(0, (hn - 0.30) / 0.12)), sMata = Math.min(1, Math.max(0, (hn - 0.08) / 0.12));
      const c1 = _hubCorMista(C.corBase, 0, 0, 0, 0), c2 = _hubCorMista(C.corMata, 0, 0, 0, 0), c3 = _hubCorMista(C.corRocha, 0, 0, 0, 0), c4 = _hubCorMista(C.corNeve, 0, 0, 0, 0);
      let m = [0, 1, 2].map(j => c1[j] + (c2[j] - c1[j]) * sMata);       // base -> mata
      m = m.map((v, j) => v + (c3[j] - v) * sRocha);                       // -> rocha
      m = m.map((v, j) => v + (c4[j] - v) * sNeve);                        // -> neve
      const vari = 0.94 + 0.06 * Math.sin(th * 13 + R.s * 17);                 // variação leve por vértice
      const haze = Math.min(0.75, C.mistura + (1 - Math.min(1, hn / 0.2)) * 0.30);   // base mais enevoada (some no chão distante)
      col[k] = (m[0] * vari) + (nf - m[0] * vari) * haze; col[k + 1] = (m[1] * vari) + (ng - m[1] * vari) * haze; col[k + 2] = (m[2] * vari) + (nb - m[2] * vari) * haze;
      k += 3;
    }
  }
  const idx = [];
  for(let a = 0; a < rings.length - 1; a++) for(let g = 0; g < G; g++){
    const i0 = a * (G + 1) + g, i1 = i0 + 1, i2 = (a + 1) * (G + 1) + g, i3 = i2 + 1;
    idx.push(i0, i2, i1, i1, i2, i3);
  }
  return { posicoes: pos, cores: col, indices: idx, aneis: rings.length };
}
function hubMontanhaEmpurrar(p){   // p = {x,y,z} do avatar (muda x,z). true se empurrou. Corpo = envelope*fatorColisao; acima dele (voo/pico) passa.
  const C = HUB_MONTANHA_CFG, dx = p.x - C.centro[0], dz = p.z - C.centro[1], r = Math.hypot(dx, dz);
  if(!(r < C.raioBase)) return false;
  const H = C.altura * C.fatorColisao, yEnv = H * Math.pow(1 - r / C.raioBase, C.expoente);
  if(!(p.y < yEnv)) return false;   // acima da superfície (voo/pico) ou NaN: passa
  let alvo = p.y <= 0 ? C.raioBase : C.raioBase * (1 - Math.pow(Math.min(1, p.y / H), 1 / C.expoente));
  alvo = Math.min(C.raioBase, alvo + C.folgaColisao);
  const ux = r > 1e-6 ? dx / r : 1, uz = r > 1e-6 ? dz / r : 0;
  p.x = C.centro[0] + ux * alvo; p.z = C.centro[1] + uz * alvo; return true;
}
const HUB_MONTANHA = { ativa: false, malha: null, triangulos: 0, vertices: 0 };
//<<< FIM DO TRECHO ORIGINAL 3
//>>> TRECHO ORIGINAL 4
const OBSTACULOS_VEGETACAO_POR_CHUNK = new Map();
// [NOVO — Fase 5.4] chave do chunk -> array de estados de árvore cortável
// daquele chunk (ver criarVegetacaoChunk/construirConteudoPesadoChunk/
// descarregarChunk). Mesmo padrão de Map por chunk já usado acima.
const ARVORES_CHUNK_POR_CHUNK = new Map();
// NOVO (sessão #20): colisão das ocas das aldeias aborígenes — mesmo
// padrão já usado para árvores/rochas da vegetação procedural (Map por
// chunk, populado em carregarChunk, limpo em descarregarChunk). Antes as
// ocas eram só decoração visual: o avatar atravessava as paredes.
const OBSTACULOS_ALDEIA_POR_CHUNK = new Map();
// =====================================================================
// [NOVO v156 — Etapa 1/9 "Vermes da Areia"] DECORAÇÃO DO BIOMA DESERTO
// =====================================================================
// Pedido do usuário: um grande deserto (dunas, rochas gigantescas
// esculpidas pelo vento, cânions, pedras espalhadas, fósseis parcialmente
// enterrados, pouca vegetação) para servir de cenário à nova região
// "Vermes da Areia" (metáfora de ransomware — ver plano completo no
// CHECKPOINT-v156.md). Esta Etapa 1 cobre SÓ o cenário/decoração; o verme,
// a IA, a detecção por vibração, o combate e a mecânica educativa são
// etapas futuras separadas (ver checkpoint), propositalmente.
//
// DECISÃO DE ARQUITETURA: em vez de criar uma região nova isolada (como a
// Ilha Flutuante, ligada por portal), reaproveitamos o bioma DESERTO que
// já existe desde a Fase 1 do mundo procedural por chunks (obterBioma,
// TIPOS_BIOMA.DESERTO) — ele já nasce "depois das montanhas" sempre que o
// jogador anda para fora do mapa fixo (LIMITE_MAPA_FIXO) em qualquer
// direção onde o ruído classifique o clima como quente/seco. Isso atende
// literalmente ao pedido ("depois das montanhas, [...] deserto") sem
// duplicar o sistema de chunks nem inventar uma segunda forma de
// world-building só para esta feature.
//
// "Cânions" nesta etapa são formações rochosas altas e alongadas
// (visual, não recortam o terreno de verdade) — recortar o terreno por
// chunk exigiria mexer em alturaTerrenoChunk()/malha do chunk, risco
// maior de quebrar a costura com o mapa fixo. Se o teste visual pedir
// cânions "de verdade" (vales cavados no chão), isso vira uma etapa
// própria depois, mexendo em alturaTerrenoChunk() com cuidado.
const geoRochaDesertoA = new THREE.IcosahedronGeometry(1, 0);
const geoRochaDesertoB = new THREE.ConeGeometry(0.9, 2.6, 6);
const matRochaDeserto = new THREE.MeshStandardMaterial({ color:0x9c7f5a, roughness:1, flatShading:true });
const matRochaDesertoClaro = new THREE.MeshStandardMaterial({ color:0xb79572, roughness:1, flatShading:true });
const geoPedraSoltaDeserto = new THREE.IcosahedronGeometry(0.28, 0);
const matPedraSoltaDeserto = new THREE.MeshStandardMaterial({ color:0xc9a874, roughness:0.95, flatShading:true });
// [NOVO v248] Objetos temporários reutilizados a cada iteração pra montar a
// matriz de cada instância (InstancedMesh) sem criar lixo de GC a cada
// pedra/arbusto — mesmo padrão recomendado pela documentação do Three.js.
const _matriz248 = new THREE.Matrix4();
const _quat248 = new THREE.Quaternion();
const _euler248 = new THREE.Euler();
const _vec248 = new THREE.Vector3();
const _escalaVec248 = new THREE.Vector3();
const geoFossil = new THREE.TorusGeometry(0.32, 0.045, 5, 8, Math.PI * 1.3);
const matFossil = new THREE.MeshStandardMaterial({ color:0xe8ddc3, roughness:0.8 });
const geoTroncoCacto = new THREE.CylinderGeometry(0.16, 0.19, 1.5, 7);
const geoBracoCacto = new THREE.CylinderGeometry(0.1, 0.12, 0.7, 6);
const matCacto = new THREE.MeshStandardMaterial({ color:0x4f7d4a, roughness:0.85 });
const geoArbustoSeco = new THREE.IcosahedronGeometry(0.3, 0);
const matArbustoSeco = new THREE.MeshStandardMaterial({ color:0x8a6d4b, roughness:1, flatShading:true });
// Cria um cacto tipo "saguaro" simplificado: um tronco central + 0-2
// braços curtos, todos com leve variação de rotação/escala pra não
// parecer "carimbado" quando repetido pelo deserto.
function criarCactoDeserto(){
  const grupo = new THREE.Group();
  const tronco = new THREE.Mesh(geoTroncoCacto, matCacto);
  tronco.position.y = 0.75;
  grupo.add(tronco);
  const numBracos = Math.random() < 0.55 ? (Math.random() < 0.5 ? 1 : 2) : 0;
  for(let i=0;i<numBracos;i++){
    const braco = new THREE.Mesh(geoBracoCacto, matCacto);
    const lado = i === 0 ? 1 : -1;
    braco.position.set(lado*0.22, 0.55 + Math.random()*0.35, 0);
    braco.rotation.z = lado * (0.9 + Math.random()*0.3);
    grupo.add(braco);
  }
  grupo.castShadow = true;
  return grupo;
}
// Formação rochosa "esculpida pelo vento" — cluster de 2-4 rochas
// empilhadas/deslocadas com escalas bem diferentes entre si (o contraste
// de tamanho é o que lê como "esculpido", não a geometria em si).
function criarFormacaoRochosaDeserto(grande){
  const grupo = new THREE.Group();
  const nBlocos = grande ? (3 + Math.floor(Math.random()*2)) : (2 + Math.floor(Math.random()*2));
  let yAcumulado = 0;
  for(let i=0;i<nBlocos;i++){
    const usaCone = Math.random() < 0.4;
    const mesh = new THREE.Mesh(
      usaCone ? geoRochaDesertoB : geoRochaDesertoA,
      Math.random() < 0.5 ? matRochaDeserto : matRochaDesertoClaro
    );
    const escala = (grande ? (1.6 + Math.random()*1.8) : (0.5 + Math.random()*0.6)) * (1 - i*0.18);
    mesh.scale.set(escala*(0.8+Math.random()*0.5), escala, escala*(0.8+Math.random()*0.5));
    mesh.position.set((Math.random()-0.5)*escala*0.6, yAcumulado + escala*0.35, (Math.random()-0.5)*escala*0.6);
    mesh.rotation.set(Math.random()*0.4, Math.random()*Math.PI*2, Math.random()*0.4);
    mesh.castShadow = mesh.receiveShadow = true;
    grupo.add(mesh);
    yAcumulado += escala * 0.55;
  }
  return { grupo, raioColisao: grande ? 1.8 : 0.7, alturaTopo: yAcumulado };
}
//<<< FIM DO TRECHO ORIGINAL 4
//>>> TRECHO ORIGINAL 5
const RAIO_PATRULHA_VERME = 32;           // nunca sai daqui do centro do território (spec) — agora cobre o chunk inteiro (TAMANHO_CHUNK=32)
const RAIO_DETECCAO_BASE_VERME = 20;      // alcance de "escuta" com vibração mínima
const RAIO_ATAQUE_VERME = 2.6;            // distância de mordida
const HP_VERME_NORMAL = 60;
const HP_VERME_GIGANTE = 260;
// NOVO (v240): corpo base bem maior (pedido: "o triplo do tamanho do
// avatar" para os vermes distribuídos, não só o Gigante). ALTURA_AVATAR_
// REFERENCIA=1.98 — ESCALA_VERME_NORMAL=1.8 já deixa o corpo do verme
// normal visivelmente maior que o avatar; o Gigante mantém a MESMA
// proporção relativa de antes (2.4x) só que em cima dessa base maior, então
// fica maior ainda em termos absolutos.
const ESCALA_VERME_NORMAL = 1.8;
const ESCALA_VERME_GIGANTE = 2.4 * ESCALA_VERME_NORMAL;
// [NOVO v256] Pedido do usuário: "reduza em 1/3 o tamanho do verme".
// Fator aplicado sobre a escala final (normal E Gigante, mantendo a
// mesma proporção entre os dois) — não altera as constantes de escala
// acima (que continuam servindo de referência histórica), só multiplica
// no ponto único onde a escala é efetivamente usada (criarVermeAreia).
// 2/3 = reduz 1/3.
const FATOR_TAMANHO_VERME = 2/3;
const CHANCE_VERME_GIGANTE = 0.3;         // 30% dos territórios nascem como chefe (era 6%)
const PROB_TERRITORIO_VERME_POR_CHUNK = 1.0; // TODO chunk de deserto elegível vira território (era 0.85 — pedido do usuário: mais vermes)
// NOVO (pedido do usuário: "aumentar a quantidade de vermes de areia"):
// além do território principal (agora sempre criado), cada chunk de
// deserto tem uma chance extra de nascer com um SEGUNDO verme, em ângulo/
// distância próprios (sais de hash 2004-2007, nunca reaproveitando os já
// usados pelo primeiro verme — 2000-2003 — pra não correlacionar os dois
// sorteios). O segundo verme tem sua PRÓPRIA rolagem de Gigante, então em
// tese um chunk pode ter até 2 Gigantes — raro (0.3 x 0.45), aceito.
const CHANCE_SEGUNDO_VERME_POR_CHUNK = 0.45;
const TEMPO_DESCANSO_MIN_VERME = 20, TEMPO_DESCANSO_MAX_VERME = 55; // spec: "alternar períodos de atividade"
const RAIO_MAX_ATIVO_VERME = 70;          // além disso, LOD desliga o verme por completo
const RAIO_TICK_LENTO_VERME = 40;         // entre 40 e 70, atualiza a cada 6 frames em vez de todo frame
// NOVO (v241): antes o verme só subia em linha reta (position.y) mantendo
// o corpo deitado — pedido do usuário: ele deve se ERGUER como se fosse
// "dar o bote" (postura de cobra prestes a atacar), com a boca/dentes bem
// expostos, e o avatar precisa CONSEGUIR acertá-lo nessa pose. Ângulo de
// inclinação (rotation.x, em torno do centro do corpo) aplicado durante
// emergir/atacar e desfeito ao mergulhar.
const ANGULO_REARING_VERME = THREE.MathUtils.degToRad(52);
// NOVO (v242): pedido do usuário — igual cobra de verdade, o verme deve
// FICAR parado alguns segundos já erguido/ameaçando antes de atacar, pra
// dar tempo do jogador VER o bote chegando (e reagir/contra-atacar), em
// vez de erguer e morder quase no mesmo instante. Gigante segura um pouco
// mais (mais dramático, e HP dele já é bem maior — dar mais chance de
// reação é justo).
// AJUSTE (v245): pedido do usuário — "sempre ficando na vertical por 3
// segundos" antes de atacar, tanto no primeiro bote quanto (novo) no
// segundo bote contra o avatar depois de engolir um NPC. Unificado pra
// 3s tanto normal quanto Gigante (era 1.7s/2.3s — o usuário pediu um
// valor único e mais longo, dando ainda mais tempo de reação).
// AJUSTE (v256): pedido do usuário — "por 5 segundos com o corpo
// levantado mostrando os dentes" antes de atacar avatar OU NPC. Sobe de
// 3s pra 5s, mesma constante única pra normal e Gigante (a boca/dentes
// já ficam visíveis durante todo o estado 'ameacando' desde
// iniciarEmergenciaVerme — só o tempo de espera aumentou).
const TEMPO_AMEACA_VERME = 5;
const TEMPO_AMEACA_VERME_GIGANTE = 5;
// NOVO (v245): sequência de "agarrar e engolir" um NPC — ver estado
// 'engolindo'. TEMPO_AGARRAR_NPC_VERME é quando o grito toca (logo após
// a mordida/agarrão); TEMPO_ENGOLIR_NPC_VERME é a duração total do
// estado (o NPC é puxado até a boca e encolhido ao longo desse tempo,
// sendo removido de verdade só no final).
const TEMPO_AGARRAR_NPC_VERME = 0.35;
const TEMPO_ENGOLIR_NPC_VERME = 1.3;
// NOVO (v245, refatoração sem mudar valor): nomeando o limiar que já
// fazia o verme parar de perseguir e se preparar pra emergir ANTES de
// chegar em cima do alvo — spec desta sessão: "deve se levantar da areia
// a uma certa distância do avatar ou npc". Esse comportamento já existia
// (só estava como número mágico solto em 'perseguindo'); manter o mesmo
// valor (RAIO_ATAQUE_VERME*1.8) preserva o comportamento já aprovado.
const DISTANCIA_EMERGENCIA_VERME = RAIO_ATAQUE_VERME*1.8;
// A cabeça (t=0 da curva, ver construirTemplateVermeAreia) fica no ponto
// local (0,0,-11) SEMPRE, girada ou não — rotação preserva a distância até
// o pivô. Usado para mirar o teste de acerto na cabeça de verdade (onde o
// jogador VÊ a boca), em vez do centro do corpo (que fica longe dela assim
// que o verme se ergue) — ver obterPosMundoCabecaVerme() e atirar().
const PONTO_LOCAL_CABECA_VERME = new THREE.Vector3(0, 0, -11);
function obterPosMundoCabecaVerme(verme){
  verme.grupo.updateMatrixWorld(true);
  return verme.grupo.localToWorld(PONTO_LOCAL_CABECA_VERME.clone());
}
// Tabela de intensidade de vibração — exatamente a do pedido do usuário.
const VIBRACAO = { PARADO:0, ANDANDO:1, CORRENDO:2, PULANDO:4, GOLPEANDO:5, EXPLOSAO:10 };
const LOOT_VERME_AREIA = [
  { id:'dente_verme', icone:'🦷', chance:0.55 },
  { id:'escama_rochosa', icone:'🪨', chance:0.40 },
  { id:'nucleo_sismico', icone:'💠', chance:0.18 },
  { id:'essencia_deserto', icone:'🏜️', chance:0.30 },
  { id:'areia_viva', icone:'⏳', chance:0.22 },
];
//<<< FIM DO TRECHO ORIGINAL 5
//>>> TRECHO ORIGINAL 6
const NOMES_ABORIGENES = ['Cauã','Iara','Potyra','Ubirajara','Jaci','Araci','Piraju','Moema','Yandê','Tainá','Guaraci','Iberê','Anaí','Cauê'];
// Falas educativas e respeitosas, alinhadas ao tom do resto do jogo
// (conhecimento, natureza, comunidade) — cada NPC recebe um conjunto fixo.
const FALAS_ABORIGENES = [
  ['A floresta nos ensina tudo que precisamos saber.', 'Cuidamos da terra, e ela cuida de nós.'],
  ['Cada planta tem um propósito, cada animal um papel na floresta.', 'Aprenda a escutar o vento e o rio.'],
  ['Nossos avós contam histórias sob as estrelas.', 'O conhecimento se passa de geração em geração.'],
  ['Respeite a natureza por onde passar, viajante.', 'Colha só o que precisa, nunca mais que isso.'],
  ['Esta aldeia existe muito antes das muralhas do Vale.', 'Você é bem-vindo aqui, desde que venha em paz.']
];
// Hash determinístico simples (sem dependências externas): o mesmo trio
// (cx, cz, semente) sempre produz o mesmo número em [0,1). Usado tanto
// para decidir SE um chunk tem aldeia quanto para variar posição/tamanho
// dela de forma estável entre recarregamentos.
function hashChunkAldeia(cx, cz, semente, sal){
  let h = Math.sin(cx*127.1 + cz*311.7 + (semente||0)*74.7 + (sal||0)*13.37) * 43758.5453;
  return h - Math.floor(h);
}
// Modelo procedural simples de oca (cone de palha + base cilíndrica),
// consistente com o padrão "geometria primitiva, sem assets externos" já
// usado em todo o resto do jogo.
// NOVO (v89, pedido do usuário: "aumentar o tamanho das ocas") — fator de
// escala extra aplicado só às ocas indígenas, por cima do FATOR_ESCALA_MUNDO
// geral. Usado tanto em criarModeloOca() (visual) quanto em RAIO_COLISAO_OCA
// (talvezCriarAldeiaAborigene), pra colisão continuar do tamanho certo.
const ESCALA_OCA_EXTRA = 1.4;
// NOVO (v199, pedido do usuário: "NPCs devem construir por aí e não ficar
// parados, se comportar como pessoas normais"): pequena estrutura
// decorativa que os próprios NPCs de aldeia erguem periodicamente ao redor
// da aldeia (ver estadoSocial 'indo_construir'/'construindo' em
// atualizarNPCs). 100% procedural (CylinderGeometry/BoxGeometry/
// ConeGeometry + MeshStandardMaterial), sem asset externo, seguindo a
// mesma regra do resto do projeto. Deliberadamente pequena e sem colisão/
// interação (tipo:'cenario') — não é uma casa nova, é só um reforço visual
// de "aldeia em atividade constante" (ver decisão de arquitetura no
// checkpoint desta versão sobre por que uma economia de construção
// completa está fora de escopo).
// NOVO (v199→v200): recebe uma variante opcional ('cerca'|'suporte'|
// 'totem') pra permitir reconstruir exatamente a mesma estrutura salva
// (ver persistência de construções de NPC, v200) — se omitida, sorteia
// como antes (comportamento original, usado ao construir pela 1ª vez).
function criarModeloConstrucaoNpc(varianteForcada){
  const grupo = new THREE.Group();
  const corMadeira = new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.9 });
  const variantes = ['cerca', 'suporte', 'totem'];
  const escolha = variantes.includes(varianteForcada) ? varianteForcada : variantes[Math.floor(Math.random()*variantes.length)];
  grupo.userData.varianteConstrucaoNpc = escolha; // guardado pra quem for persistir saber qual foi usada
  if (escolha === 'cerca') {
    // Trecho de cerca simples: 3 estacas + 1 travessa horizontal.
    for (let i=0; i<3; i++){
      const estaca = new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.06,0.9,6), corMadeira);
      estaca.position.set(-0.5 + i*0.5, 0.45, 0);
      grupo.add(estaca);
    }
    const travessa = new THREE.Mesh(new THREE.BoxGeometry(1.1,0.08,0.08), corMadeira);
    travessa.position.set(0, 0.6, 0);
    grupo.add(travessa);
  } else if (escolha === 'suporte') {
    // Suporte/secador de troncos: base + 4 troncos inclinados formando um tripé aberto.
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.4,0.45,0.15,8), corMadeira);
    base.position.y = 0.075;
    grupo.add(base);
    for (let i=0; i<4; i++){
      const tronco = new THREE.Mesh(new THREE.CylinderGeometry(0.08,0.08,0.7,6), corMadeira);
      const ang = (i/4)*Math.PI*2;
      tronco.position.set(Math.cos(ang)*0.15, 0.5, Math.sin(ang)*0.15);
      tronco.rotation.z = Math.cos(ang)*0.3;
      tronco.rotation.x = Math.sin(ang)*0.3;
      grupo.add(tronco);
    }
  } else {
    // Totem simples: poste + enfeite cônico no topo.
    const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.12,1.3,8), corMadeira);
    poste.position.y = 0.65;
    grupo.add(poste);
    const enfeite = new THREE.Mesh(new THREE.ConeGeometry(0.25,0.4,6), new THREE.MeshStandardMaterial({ color: 0xc9a86a, roughness: 0.8 }));
    enfeite.position.y = 1.4;
    grupo.add(enfeite);
  }
  return grupo;
}
//<<< FIM DO TRECHO ORIGINAL 6
//>>> TRECHO ORIGINAL 7
const _cacheMateriaisIndio = {};
function obterMateriaisIndio(paletaId, cfg){
  if(_cacheMateriaisIndio[paletaId]) return _cacheMateriaisIndio[paletaId];
  const mats = {
    pele: new THREE.MeshStandardMaterial({ color: cfg.corPele, roughness:0.6, emissive:0x331100, emissiveIntensity:0.05 }),
    peleEscura: new THREE.MeshStandardMaterial({ color: cfg.corPeleEscura, roughness:0.6, emissive:0x220800, emissiveIntensity:0.05 }),
    cabelo: new THREE.MeshStandardMaterial({ color: cfg.corCabelo, roughness:0.8 }),
    pintura: new THREE.MeshStandardMaterial({ color: cfg.corPintura, roughness:0.4, emissive:0x330000, emissiveIntensity:0.1 }),
    tanga: new THREE.MeshStandardMaterial({ color: cfg.corTanga, roughness:0.7 }),
    madeira: new THREE.MeshStandardMaterial({ color: 0x6B4226, roughness:0.8 }),
    flechaHaste: new THREE.MeshStandardMaterial({ color: 0x4A2E15, roughness:0.7 }),
    flechaPonta: new THREE.MeshStandardMaterial({ color: 0xAAAAAA, roughness:0.2, metalness:0.9 }),
    colarBranco: new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness:0.3, metalness:0.1 }),
    colarVermelho: new THREE.MeshStandardMaterial({ color: 0xFF3333, roughness:0.3, metalness:0.1 }),
    olhoBranco: new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness:0.2, emissive:0x222222, emissiveIntensity:0.1 }),
    iris: new THREE.MeshStandardMaterial({ color: 0x3D2817, roughness:0.3, metalness:0.1 }),
    pupila: new THREE.MeshStandardMaterial({ color: 0x000000, roughness:0.1, metalness:0.3 }),
    brilhoOlho: new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness:0.0, emissive:0xFFFFFF, emissiveIntensity:0.8 }),
    boca: new THREE.MeshStandardMaterial({ color: 0x8B3A3A, roughness:0.4 }),
    labios: new THREE.MeshStandardMaterial({ color: 0xA0522D, roughness:0.5 }),
    brinco: new THREE.MeshStandardMaterial({ color: 0xFFD700, metalness:0.9, roughness:0.1, emissive:0x332200, emissiveIntensity:0.2 }),
    hasteC: new THREE.MeshStandardMaterial({ color: 0x8B6914, roughness:0.7 }),
    cesto: new THREE.MeshStandardMaterial({ color: 0xC9A15A, roughness:0.9 }),
    corda: new THREE.MeshStandardMaterial({ color: 0xD2B48C, roughness:0.9 }),
    penas: (cfg.coresPenas || [0xFF3333,0xFFCC00,0x33CC33,0x3366FF,0xFF6600]).map(c =>
      new THREE.MeshStandardMaterial({ color:c, roughness:0.5, side:THREE.DoubleSide, emissive:0x220000, emissiveIntensity:0.1 })
    ),
  };
  // [CORREÇÃO vazamento de memória] Estes materiais são CACHEADOS (uma
  // única instância compartilhada por todo índio da mesma paletaId, ver
  // início desta função). Marcamos userData.compartilhado=true pra que
  // descartarObjeto3D() (usada ao descarregar chunks) NUNCA chame
  // .dispose() neles — descartar um material compartilhado quebraria
  // (tela preta/erro) todos os OUTROS índios que ainda estão vivos na
  // cena usando esse mesmo material.
  Object.values(mats).forEach(m=>{
    (Array.isArray(m) ? m : [m]).forEach(mat=>{ mat.userData.compartilhado = true; });
  });
  _cacheMateriaisIndio[paletaId] = mats;
  return mats;
}
const PALETAS_INDIO = {
  cacador:   { corPele:0xC68642, corPeleEscura:0xA0622E, corCabelo:0x1A0F05, corPintura:0xFF2222, corTanga:0x8B4513, coresPenas:[0xFF3333,0xFFCC00,0x33CC33,0x3366FF,0xFF6600] },
  guerreiro: { corPele:0xB5773A, corPeleEscura:0x8F5A28, corCabelo:0x150C05, corPintura:0x1111AA, corTanga:0x5C3A1E, coresPenas:[0xCC0000,0x222222,0xCC0000,0x222222,0xCC0000] },
  anciao:    { corPele:0xA87850, corPeleEscura:0x8A6040, corCabelo:0xCCCCCC, corPintura:0x996633, corTanga:0x6B4226, coresPenas:[0xEEEEEE,0xCCCCCC,0xEEEEEE] },
  coletora:  { corPele:0xCC966B, corPeleEscura:0xA8734E, corCabelo:0x2A1A0A, corPintura:0xCC7722, corTanga:0x9B6B3D, coresPenas:[0xFFCC00,0x33CC33,0xFFCC00] },
  crianca:   { corPele:0xD9A57A, corPeleEscura:0xB5825A, corCabelo:0x1A0F05, corPintura:0xFF6666, corTanga:0x8B4513, coresPenas:[0x33CC33,0xFFCC00] },
};
//<<< FIM DO TRECHO ORIGINAL 7
//>>> TRECHO ORIGINAL 8
const PROFUNDIDADE_MAXIMA_POCO_VOXEL = 100000;
// Catálogo de tipos de bloco — só dados (id, nome, resistência relativa
// de mineração, camada mínima em que pode aparecer, se é minério, e um
// dropId de referência para quando o inventário for ligado numa fase
// futura). Textura/iluminação/estado (pedidos no prompt original) ficam
// para quando houver renderização real (Fase 2 em diante) — nesta fase
// só precisamos do "de que tipo é esse voxel", nada visual.
const TIPOS_BLOCO_VOXEL = {
  AR:            { id:0,  nome:'Ar',              solido:false },
  TERRA:         { id:1,  nome:'Terra',           resistencia:1, dropId:'bloco_terra', cor:0x6b4423 },
  AREIA:         { id:2,  nome:'Areia',           resistencia:1, dropId:'bloco_areia', cor:0xd9b06a },
  ARGILA:        { id:3,  nome:'Argila',          resistencia:1.2, dropId:'bloco_argila', cor:0xb5651d },
  CASCALHO:      { id:4,  nome:'Cascalho',        resistencia:1.2, dropId:'bloco_cascalho', cor:0x8a8a8a },
  PEDRA:         { id:5,  nome:'Pedra',           resistencia:3, dropId:'bloco_pedra', cor:0x888888 },
  GRANITO:       { id:6,  nome:'Granito',         resistencia:4, dropId:'bloco_granito', cor:0xaa8877 },
  BASALTO:       { id:7,  nome:'Basalto',         resistencia:5, dropId:'bloco_basalto', cor:0x3a3a3a },
  OBSIDIANA:     { id:8,  nome:'Obsidiana',       resistencia:8, dropId:'bloco_obsidiana', cor:0x1a0d2b },
  CARVAO:        { id:9,  nome:'Carvão',          resistencia:3, minerio:true, dropId:'minerio_carvao', cor:0x222222 },
  FERRO:         { id:10, nome:'Ferro',           resistencia:4, minerio:true, dropId:'minerio_ferro', cor:0xc9a37a },
  COBRE:         { id:11, nome:'Cobre',           resistencia:4, minerio:true, dropId:'minerio_cobre', cor:0xd98b5f },
  OURO:          { id:12, nome:'Ouro',            resistencia:4.5, minerio:true, dropId:'minerio_ouro', cor:0xffd700 },
  CRISTAL_AZUL:  { id:13, nome:'Cristal Azul',    resistencia:5, minerio:true, dropId:'cristal_azul', cor:0x3fa9f5 },
  CRISTAL_VERDE: { id:14, nome:'Cristal Verde',   resistencia:5, minerio:true, dropId:'cristal_verde', cor:0x3ff58a },
  DIAMANTE:      { id:15, nome:'Diamante',        resistencia:7, minerio:true, dropId:'diamante', cor:0xb9f2ff },
  LAVA:          { id:16, nome:'Lava',            solido:false, liquido:true, cor:0xff4500 },
  // ALTERADO (v316) — pedido do usuário: "a água deve ser um elemento
  // objeto assim como as demais coisas". Antes a Água nunca tinha dropId
  // de propósito (comentário antigo dizia "não existem como item
  // colocável") — agora ganha dropId/ícone como qualquer bloco sólido, e
  // passa a fazer parte da malha real (ver defVoxelEhSolida mais abaixo),
  // então o jogador pode minerar um bloco de água com a Picareta de
  // Blocos (vira um item 💧 na mochila) e colocá-lo de volta em qualquer
  // lugar, exatamente pelo mesmo fluxo genérico usado por terra/pedra/
  // etc. — sem exigir nenhum sistema novo de fluido. Continua NÃO-sólida
  // para colisão/caminhada (colisão usa def.solido bruto, não o helper
  // defVoxelEhSolida) — o avatar atravessa/nada nela normalmente, só que
  // agora ela também "existe" fisicamente no mundo voxel, como pedido.
  AGUA_VOXEL:    { id:17, nome:'Água',            solido:false, liquido:true, cor:0x2a6fdb, dropId:'bloco_agua' },
};
// Lookup reverso id -> definição, usado por obterBlocoVoxel/depuração.
const TIPOS_BLOCO_VOXEL_POR_ID = Object.values(TIPOS_BLOCO_VOXEL)
  .reduce((mapa, def) => { mapa[def.id] = def; return mapa; }, {});
// [NOVO — Fase 8, blocos discretos pro jogador comum] Lookup reverso
// dropId -> definição, usado por colocarBlocoVoxelJogador para saber QUAL
// bloco colocar no mundo a partir do id do item que está na mochila (o
// mesmo dropId gravado em cada TIPOS_BLOCO_VOXEL sólido desde a Fase 1).
// Blocos sem dropId (Ar, Lava, Água) nunca entram aqui de propósito — não
// existem como item colocável.
const TIPOS_BLOCO_VOXEL_POR_DROP_ID = Object.values(TIPOS_BLOCO_VOXEL)
  .filter(def => def.dropId)
  .reduce((mapa, def) => { mapa[def.dropId] = def; return mapa; }, {});
// Tabela de camadas de profundidade (item "PROFUNDIDADE" do prompt):
// cada entrada define, a partir de que profundidade abaixo da
// superfície ela começa, o bloco base da camada e quais minérios podem
// aparecer nela (com probabilidade por voxel — ver gerarChunkVoxel).
// Camadas 5-7 (cristais/lava/Mundo Sombrio) ficam registradas aqui para
// documentar a progressão completa pedida no prompt, mas esta fase só
// GERA/CARREGA até ~64 blocos de profundidade (camadas 1-4) — ver
// PROFUNDIDADE_CHUNKS_COLUNA acima. Estender essa janela é decisão de
// uma fase futura, não desta.
const CAMADAS_PROFUNDIDADE_VOXEL = [
  { camada:1, profundidadeMin:0,   blocoBase:TIPOS_BLOCO_VOXEL.TERRA,    minerios:[] },
  { camada:2, profundidadeMin:6,   blocoBase:TIPOS_BLOCO_VOXEL.PEDRA,    minerios:[TIPOS_BLOCO_VOXEL.CARVAO, TIPOS_BLOCO_VOXEL.FERRO, TIPOS_BLOCO_VOXEL.COBRE] },
  { camada:3, profundidadeMin:24,  blocoBase:TIPOS_BLOCO_VOXEL.GRANITO,  minerios:[TIPOS_BLOCO_VOXEL.OURO, TIPOS_BLOCO_VOXEL.FERRO] },
  { camada:4, profundidadeMin:44,  blocoBase:TIPOS_BLOCO_VOXEL.BASALTO,  minerios:[TIPOS_BLOCO_VOXEL.OURO] },
  { camada:5, profundidadeMin:64,  blocoBase:TIPOS_BLOCO_VOXEL.BASALTO,  minerios:[TIPOS_BLOCO_VOXEL.CRISTAL_AZUL, TIPOS_BLOCO_VOXEL.CRISTAL_VERDE, TIPOS_BLOCO_VOXEL.DIAMANTE] },
  { camada:6, profundidadeMin:90,  blocoBase:TIPOS_BLOCO_VOXEL.OBSIDIANA, minerios:[] }, // + lava, fase futura
  { camada:7, profundidadeMin:130, blocoBase:TIPOS_BLOCO_VOXEL.OBSIDIANA, minerios:[] }, // Mundo Sombrio, fase futura
];
const PROB_MINERIO_POR_VOXEL = 0.035; // ~3.5% dos voxels elegíveis de uma camada viram minério — valor de partida, sujeito a calibração por playtesting
function obterCamadaProfundidadeVoxel(profundidade){
  let atual = CAMADAS_PROFUNDIDADE_VOXEL[0];
  for(const c of CAMADAS_PROFUNDIDADE_VOXEL){
    if(profundidade >= c.profundidadeMin) atual = c; else break;
  }
  return atual;
}
// Hash determinístico barato (sem estado, sem tabela de permutação) —
// mesmo (semente,x,y,z) sempre devolve o mesmo valor em [0,1). Baseado
// no mesmo mulberry32 já usado em criarPRNG, mas aplicado como função
// pura por coordenada em vez de gerador sequencial (não faz sentido
// guardar 1 PRNG por voxel — seria caro e não é determinístico por
// posição, só por ordem de chamada).
function hashDeterministicoVoxel(semente, x, y, z){
  let h = (semente ^ 0) >>> 0;
  h = Math.imul(h ^ x, 0x27d4eb2d);
  h = Math.imul(h ^ y, 0x165667b1);
  h = Math.imul(h ^ z, 0x85ebca6b);
  h = (h ^ (h >>> 15)) >>> 0;
  return h / 4294967296;
}
function chaveChunkVoxel(cx, cy, cz){ return cx+','+cy+','+cz; }
//<<< FIM DO TRECHO ORIGINAL 8
//>>> TRECHO ORIGINAL 9
const CS_VERSAO_GRAFO = 1;
const CS_OBJETIVOS = ['encontrar_saida', 'resgatar_npc', 'recuperar_tesouro', 'encontrar_objeto', 'resolver_desafio',
                      'ativar_mecanismo', 'sobreviver_correnteza', 'encontrar_sala_secreta', 'enfrentar_guardiao', 'missao_hibrida'];
const CS_MODULOS_DESAFIO = ['correnteza', 'labirinto', 'sequencia_bolhas', 'portoes_coral', 'cardume_guia', 'floresta_submersa',
                            'camara_vertical', 'baixa_visibilidade', 'obstaculos_moveis', 'area_predadores', 'bolsoes_bloqueados', 'rotas_alternativas'];
const CS_TIPOS_BOLSAO = ['natural', 'camara_inundada', 'fissura_bolhas', 'planta_bolhas', 'criatura_bolhas', 'camara_seguranca'];
const CS_MIN_TUNEL = 2;                 // comprimento mínimo de túnel entre duas câmaras (unid.)
const CS_TUNEL_BASE = 2.2;              // meia-seção base do túnel (× multLarguraTunel do tema)
const CS_ALCANCE_OXIGENIO = 75;         // ASSUMIDO: ~5 u/s de nado × 15 s de ar (calibrar na CS5.1/CS6.2)
const CS_MARGEM_SUPERFICIE = 6;         // margem somada a cada trecho entre dois bolsões (subir/respirar)
const CS_MAX_TENTATIVAS_GRAFO = 8;
const CS_PREFIXO_IDENTIDADE = 2;        // nº de passos iniciais do caminho fixados pelo DNA
// Layout por estrutura do DNA. `step*` = distância entre centros de células vizinhas;
// h*/hh* = meia-largura/altura das câmaras. Regra: 2*meiaMax + CS_MIN_TUNEL <= step (túnel nunca some).
const CS_LAYOUT_ESTRUTURA = {
  camaras:           { stepXZ: 30, stepY: 16, hMin: 6,   hMax: 9,   hhMin: 3.5, hhMax: 5.5, persist: 0.35, pesoY: 0.15, ramos: 1, lacos: 0 },
  labirinto:         { stepXZ: 26, stepY: 16, hMin: 4.5, hMax: 6.5, hhMin: 3.5, hhMax: 5,   persist: 0.10, pesoY: 0.15, ramos: 3, lacos: 2 },
  vertical:          { stepXZ: 26, stepY: 18, hMin: 4.5, hMax: 6.5, hhMin: 4,   hhMax: 7,   persist: 0.20, pesoY: 0.60, ramos: 1, lacos: 0 },
  tuneis_longos:     { stepXZ: 46, stepY: 16, hMin: 4.5, hMax: 6,   hhMin: 3.5, hhMax: 4.5, persist: 0.70, pesoY: 0.10, ramos: 1, lacos: 0 },
  floresta_submersa: { stepXZ: 34, stepY: 16, hMin: 8,   hMax: 11,  hhMin: 4,   hhMax: 6,   persist: 0.30, pesoY: 0.10, ramos: 2, lacos: 1 }
};
// Pedido do dono (11-10-26): "tão grandes quanto o hub". Medido em 400 cavernas geradas (Node): lado mediano antigo 105-210 u -> novo ~330-450 u.
// Duas alavancas: (1) câmaras e passos crescem por estrutura (fator abaixo; o passo fica <= ~64 u porque o validador CS7.1 exige que o nado entre duas câmaras
// vizinhas caiba num tanque cheio: 15 s x 5 u/s = 75 u) e (2) CS_EXTRAS_HUB câmaras a mais na trilha (só fora do modo seguro).
// Altura: stepY fica (a profundidade em níveis não muda); só as câmaras ficam mais altas (hh x1.3, limitado por (stepY-2)/2 em _csDimensoesCamara).
// Desligar: CS_ESCALA_HUB_ATIVA = false (volta ao tamanho antigo, sem mexer em mais nada).
const CS_ESCALA_HUB_ATIVA = true;
const CS_ESCALA_HUB_FATOR = { camaras: 2.1, labirinto: 2.45, vertical: 2.4, tuneis_longos: 1.2, floresta_submersa: 1.85 };
const CS_ESCALA_HUB_ALTURA = 1.3;
const CS_EXTRAS_HUB = CS_ESCALA_HUB_ATIVA ? (function(){ if(/[?&]abismoV375=off/.test(location.search)) return 4; const m = /[?&]abismoExtras=(\d+)/.exec(location.search); return m ? Math.min(30, parseInt(m[1], 10)) : 12; })() : 0;
//<<< FIM DO TRECHO ORIGINAL 9
//>>> TRECHO ORIGINAL 10
function _csAresta(A, B, L, principal){
  const eixo = A.i !== B.i ? 'x' : (A.j !== B.j ? 'y' : 'z');
  return { a: A.id, b: B.id, eixo, principal: !!principal, correnteza: null, oculta: false, laco: false };
}
// ---- Validação (mínima, usada pela própria geração; a CS7.1 ESTENDE esta função) ----
// Retorna { ok, erros[] }. Confere: sem sobreposição de volume, tudo ligado por contato de faces,
// entrada→saída por contato e por grafo, bolsões dentro de câmaras com ar utilizável, saída existente.
function _csIntervalo(a, b, c, d){ return Math.min(b, d) - Math.max(a, c); } // >0 = sobrepõe; ~0 = encosta
function validarDadosSubmersaCS(dados){
  const erros = [];
  if(!dados || !Array.isArray(dados.trechos) || !dados.trechos.length) return { ok: false, erros: ['sem_trechos'] };
  const T = dados.trechos, EPS = 1e-4;
  const ext = (t) => [[t.cx - t.hw, t.cx + t.hw], [t.cy - t.hh, t.cy + t.hh], [t.cz - t.hl, t.cz + t.hl]];
  const vizinhos = T.map(() => []);
  for(let a = 0; a < T.length; a++) for(let b = a + 1; b < T.length; b++){
    const A = ext(T[a]), B = ext(T[b]), o = [0, 1, 2].map(q => _csIntervalo(A[q][0], A[q][1], B[q][0], B[q][1]));
    if(o[0] > EPS && o[1] > EPS && o[2] > EPS) erros.push('sobreposicao:' + T[a].id + '/' + T[b].id);
    const toca = o.filter(x => x > EPS).length === 2 && o.filter(x => Math.abs(x) <= EPS).length === 1;
    if(toca){ vizinhos[a].push(b); vizinhos[b].push(a); }
  }
  const idxEntrada = T.findIndex(t => t.no === 'N0');
  const saidas = (dados.saidas || []);
  if(!saidas.length) erros.push('sem_saida');
  if(idxEntrada < 0) erros.push('sem_entrada');
  else {
    const vis = {}, fila = [idxEntrada]; vis[idxEntrada] = true;
    while(fila.length){ const c = fila.shift(); vizinhos[c].forEach(n => { if(!vis[n]){ vis[n] = true; fila.push(n); } }); }
    T.forEach((t, i) => { if(!vis[i]) erros.push('desconectado:' + t.id); });
    saidas.forEach(s => { const i = T.findIndex(t => t.no === s.no); if(i < 0 || !vis[i]) erros.push('saida_inalcancavel:' + s.no); });
  }
  (dados.bolsoes || []).forEach(function(b){
    const cam = T.find(t => t.no === b.no);
    if(!cam) { erros.push('bolsao_sem_camara:' + b.id); return; }
    const dentro = b.cx - b.hw >= cam.cx - cam.hw - EPS && b.cx + b.hw <= cam.cx + cam.hw + EPS && b.cy - b.hh >= cam.cy - cam.hh - EPS
                && b.cy + b.hh <= cam.cy + cam.hh + EPS && b.cz - b.hl >= cam.cz - cam.hl - EPS && b.cz + b.hl <= cam.cz + cam.hl + EPS;
    if(!dentro) erros.push('bolsao_fora_da_camara:' + b.id);
    if(!(b.cy + b.hh - b.ySuperficie >= 0.9)) erros.push('bolsao_ar_fino:' + b.id);
  });
  if(dados.grafo){ // grafo: entrada alcança a saída principal e todos os nós
    const adj = {}; dados.grafo.arestas.forEach(e => { (adj[e.a] = adj[e.a] || []).push(e.b); (adj[e.b] = adj[e.b] || []).push(e.a); });
    const vis = { N0: true }, fila = ['N0'];
    while(fila.length){ const c = fila.shift(); (adj[c] || []).forEach(n => { if(!vis[n]){ vis[n] = true; fila.push(n); } }); }
    dados.grafo.nos.forEach(no => { if(!vis[no.id]) erros.push('no_isolado:' + no.id); });
  }
  return { ok: erros.length === 0, erros };
}
//<<< FIM DO TRECHO ORIGINAL 10
//>>> TRECHO ORIGINAL 11
function _csGCorGrad(geo, cB, cC){
  const p = geo.attributes.position; let mn = 1e9, mx = -1e9;
  for(let i = 0; i < p.count; i++){ const y = p.getY(i); if(y < mn) mn = y; if(y > mx) mx = y; }
  const a = new THREE.Color(cB), b = new THREE.Color(cC), t = new THREE.Color(), col = new Float32Array(p.count * 3);
  for(let i = 0; i < p.count; i++){ t.copy(a).lerp(b, (p.getY(i) - mn) / ((mx - mn) || 1)); col[i * 3] = t.r; col[i * 3 + 1] = t.g; col[i * 3 + 2] = t.b; }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); return geo;
}
function _csGParte(geo, cB, cC, pos, rot, esc){
  const g = geo.index ? geo.toNonIndexed() : geo; _csGCorGrad(g, cB, cC);
  const p = pos || [0, 0, 0], r = rot || [0, 0, 0], e = esc || [1, 1, 1];
  g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(p[0], p[1], p[2]), new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0], r[1], r[2])), new THREE.Vector3(e[0], e[1], e[2])));
  return g;
}
function _csGLeque(pts, tris, cRaiz, cPonta, raiz){
  const pos = [], col = [], a = new THREE.Color(cRaiz), b = new THREE.Color(cPonta), t = new THREE.Color();
  let dmax = 0; pts.forEach(function(p){ dmax = Math.max(dmax, Math.hypot(p[0] - raiz[0], p[1] - raiz[1], p[2] - raiz[2])); });
  tris.forEach(function(tr){ tr.forEach(function(i){ const p = pts[i]; pos.push(p[0], p[1], p[2]);
    t.copy(a).lerp(b, Math.hypot(p[0] - raiz[0], p[1] - raiz[1], p[2] - raiz[2]) / (dmax || 1)); col.push(t.r, t.g, t.b); }); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}
function _csGJuntar(lista){
  const P = [], N = [], C = [];
  lista.forEach(function(g){ if(!g.attributes.normal) g.computeVertexNormals();
    const p = g.attributes.position.array, n = g.attributes.normal.array, c = g.attributes.color.array;
    for(let i = 0; i < p.length; i++){ P.push(p[i]); N.push(n[i]); C.push(c[i]); } });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return g;
}
const _csGEsfera = function(r, w, h){ return new THREE.SphereGeometry(r, w || 7, h || 5); };
// Olho estilo Mario: esclera branca grande + pupila preta + brilho branco.
function _csGOlho(L, s, x, y, z, rEsc, rPup){
  L.push(_csGParte(_csGEsfera(rEsc, 8, 6), 0xffffff, 0xffffff, [s * x, y, z]));
  L.push(_csGParte(_csGEsfera(rPup, 6, 4), 0x101018, 0x101018, [s * (x + 0.05), y + 0.01, z + rEsc * 0.62]));
  L.push(_csGParte(_csGEsfera(rPup * 0.38, 5, 3), 0xffffff, 0xffffff, [s * (x + 0.065), y + 0.045, z + rEsc * 0.62 + rPup * 0.7]));
}
function _csGBochecha(L, s, x, y, z, cor){ L.push(_csGParte(_csGEsfera(1, 6, 4), cor, cor, [s * x, y, z], [0, 0, 0], [0.035, 0.045, 0.02])); }
function _csGBolinha(L, x, y, z, r, cor){ L.push(_csGParte(_csGEsfera(r, 6, 4), cor, cor, [x, y, z])); }
// PEIXE-LANTERNA: azul-céu/amarelo, nadadeiras laranja, bochechas rosa, estrela-lanterna na haste (a luz real é o PointLight do pool).
function _csConstruirGeoLanternaCS(){
  const L = [];
  L.push(_csGParte(_csGEsfera(1, 10, 7), 0xfff06a, 0x16c4ff, [0, 0, 0.06], [0, 0, 0], [0.31, 0.30, 0.45]));
  [-1, 1].forEach(function(s){
    _csGOlho(L, s, 0.17, 0.10, 0.34, 0.135, 0.075);
    _csGBochecha(L, s, 0.27, -0.04, 0.28, 0xff6fb5);
    L.push(_csGLeque([[s * 0.27, -0.04, 0.18], [s * 0.28, 0, 0.02], [s * 0.68, -0.18, -0.10], [s * 0.62, 0.08, -0.26]], [[0, 1, 2], [0, 2, 3]], 0xff8a1f, 0xffe14a, [s * 0.275, -0.02, 0.1]));
  });
  L.push(_csGParte(_csGEsfera(1, 6, 4), 0xd8203a, 0xd8203a, [0, -0.06, 0.50], [0, 0, 0], [0.06, 0.025, 0.03]));
  [[0.13, 0.25, 0.0], [-0.12, 0.26, -0.08], [0.0, 0.28, 0.12]].forEach(function(p){ _csGBolinha(L, p[0], p[1], p[2], 0.05, 0xffffff); });
  L.push(_csGLeque([[0, 0.29, 0.2], [0, 0.30, -0.12], [0, 0.58, -0.20], [0, 0.50, 0.0]], [[0, 1, 2], [0, 2, 3]], 0xff4fa0, 0xffe14a, [0, 0.295, 0.04]));
  L.push(_csGLeque([[0, 0, -0.32], [0, 0, -0.52], [0, 0.34, -0.68], [0, -0.34, -0.68], [0, 0.09, -0.36], [0, -0.09, -0.36]], [[0, 2, 1], [0, 1, 3], [0, 4, 2], [0, 5, 3]], 0xff8a1f, 0xffe14a, [0, 0, -0.32]));
  L.push(_csGParte(new THREE.CylinderGeometry(0.014, 0.018, 0.36, 5), 0x16c4ff, 0xffe14a, [0, 0.40, 0.41], [0.77, 0, 0]));
  L.push(_csGParte(new THREE.IcosahedronGeometry(0.105, 0), 0xfff56a, 0xffffff, [0, 0.56, 0.56]));
  L.push(_csGParte(new THREE.OctahedronGeometry(0.06, 0), 0xffffff, 0xffffff, [0, 0.56, 0.56], [0.6, 0.6, 0]));
  return _csGJuntar(L);
}
// PEIXE-CRISTAL: gordinho rosa/roxo, cristais arco-íris no dorso, sorriso, carrega uma gema dourada.
function _csConstruirGeoCristalCS(){
  const L = [];
  L.push(_csGParte(_csGEsfera(1, 10, 7), 0xffa6e0, 0x9b4dff, [0, 0, 0], [0, 0, 0], [0.26, 0.29, 0.50]));
  [-1, 1].forEach(function(s){
    _csGOlho(L, s, 0.15, 0.08, 0.34, 0.125, 0.07);
    _csGBochecha(L, s, 0.235, -0.05, 0.31, 0xffb02e);
    L.push(_csGLeque([[s * 0.23, -0.05, 0.16], [s * 0.24, -0.02, 0.02], [s * 0.50, -0.14, 0.0], [s * 0.46, 0.03, -0.14]], [[0, 1, 2], [0, 2, 3]], 0x2ee6ff, 0xffffff, [s * 0.235, -0.035, 0.09]));
    L.push(_csGParte(new THREE.ConeGeometry(0.065, 0.22, 5), 0x2ee6ff, 0xffffff, [s * 0.19, 0.12, -0.10], [0, 0, -s * 1.0]));
  });
  L.push(_csGParte(_csGEsfera(1, 6, 4), 0x7a1f5a, 0x7a1f5a, [0, -0.08, 0.50], [0, 0, 0], [0.07, 0.03, 0.03]));
  [[0.26, 0.20, 0.07, 0xff5fc8], [0.10, 0.30, 0.09, 0xffe14a], [-0.06, 0.36, 0.10, 0x5dff7a], [-0.22, 0.28, 0.08, 0x2ee6ff], [-0.34, 0.18, 0.06, 0xff8a1f]].forEach(function(c){
    const topo = 0.29 * Math.sqrt(Math.max(0, 1 - (c[0] / 0.5) * (c[0] / 0.5)));
    L.push(_csGParte(new THREE.ConeGeometry(c[2], c[1], 5), c[3], 0xffffff, [0, topo - 0.02 + c[1] / 2, c[0]], [-0.25, 0, 0]));
  });
  L.push(_csGParte(new THREE.ConeGeometry(0.055, 0.15, 5), 0xffe14a, 0xffffff, [0, 0.24, 0.37], [0.5, 0, 0]));
  L.push(_csGParte(new THREE.OctahedronGeometry(0.075, 0), 0xffe14a, 0xfff9c0, [0, -0.34, 0.10]));
  L.push(_csGLeque([[0, 0, -0.45], [0, 0.30, -0.66], [0, 0, -0.60], [0, -0.30, -0.66]], [[0, 1, 2], [0, 2, 3]], 0xffe14a, 0xff5fc8, [0, 0, -0.45]));
  return _csGJuntar(L);
}
//<<< FIM DO TRECHO ORIGINAL 11
//>>> TRECHO ORIGINAL 12
function _csCalotaCS(G, r, theta, fn){
  const g = G(new THREE.SphereGeometry(r, 20, 8, 0, Math.PI * 2, 0, theta)); g.rotateX(Math.PI / 2);
  const pp = g.attributes.position, col = new Float32Array(pp.count * 3), c = new THREE.Color();
  for(let i = 0; i < pp.count; i++){ const x = pp.getX(i), y = pp.getY(i), z = pp.getZ(i); const v = Math.acos(Math.min(1, z / r)) / theta, u = Math.atan2(y, x); fn(u, v, c); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g;
}
function _csOlhoRealEngCS(G, M, C, Esf, s){
  const g = new THREE.Group(); g.position.set(s * 0.43, 0.52, 0.82); g.rotation.set(-0.1, s * 0.35, 0);
  const bola = new THREE.Group(); g.add(bola);
  bola.add(new THREE.Mesh(Esf(0.25, 16, 12), M(new THREE.MeshLambertMaterial({ color: 0xf6ece2, emissive: 0x302018, emissiveIntensity: 0.25 }))));
  [[0.5, 0.4], [-0.45, -0.3], [0.2, -0.5]].forEach(function(v){
    const vm = new THREE.Mesh(G(new THREE.TorusGeometry(0.06, 0.003, 3, 10, 2.2)), M(new THREE.MeshBasicMaterial({ color: 0xd98a8a, transparent: true, opacity: 0.6 })));
    const d = new THREE.Vector3(v[0], v[1], 1).normalize().multiplyScalar(0.249); vm.position.copy(d); vm.lookAt(d.clone().multiplyScalar(2)); bola.add(vm); });
  const irisGeo = _csCalotaCS(G, 0.252, 0.56, function(u, v, c){
    const fib = 0.5 + 0.5 * Math.sin(u * 28) * Math.sin(u * 7 + 1.3);
    const base = new THREE.Color(0xb8590f), claro = new THREE.Color(0xffc23a), verde = new THREE.Color(0x6a7a1a), anel = new THREE.Color(0x1a0a05);
    c.copy(claro).lerp(base, Math.min(1, v * 1.4)).lerp(verde, 0.18 * fib * (1 - v)); c.multiplyScalar(0.75 + 0.35 * fib * (1 - 0.5 * v));
    if(v > 0.78) c.lerp(anel, (v - 0.78) / 0.22); });
  bola.add(new THREE.Mesh(irisGeo, M(new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x401800, emissiveIntensity: 0.35 }))));
  const pup = new THREE.Mesh(_csCalotaCS(G, 0.2545, 0.22, function(u, v, c){ c.setRGB(0.01, 0.005, 0.01); }), M(new THREE.MeshBasicMaterial({ vertexColors: true }))); bola.add(pup);
  g.add(new THREE.Mesh(Esf(0.262, 16, 12), M(new THREE.MeshPhongMaterial({ color: 0xffffff, transparent: true, opacity: 0.16, shininess: 220, specular: 0xffffff, depthWrite: false }))));
  const mb = M(new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const b1 = new THREE.Mesh(Esf(0.04, 8, 6), mb); b1.position.set(-0.07 * s, 0.1, 0.235); b1.scale.set(1, 1, 0.5); g.add(b1);
  const b2 = new THREE.Mesh(Esf(0.018, 6, 4), mb); b2.position.set(0.07 * s, -0.07, 0.245); g.add(b2);
  const lidMat = M(new THREE.MeshLambertMaterial({ color: 0x9a55e8, emissive: 0x301850, emissiveIntensity: 0.5 }));
  const lid = new THREE.Group(); g.add(lid); lid.add(new THREE.Mesh(G(new THREE.SphereGeometry(0.272, 16, 8, 0, Math.PI * 2, 0, 1.2)), lidMat));
  const lidBot = new THREE.Group(); g.add(lidBot); const lb = new THREE.Mesh(G(new THREE.SphereGeometry(0.272, 16, 8, 0, Math.PI * 2, 0, 1.0)), lidMat); lb.rotation.x = Math.PI; lidBot.add(lb);
  const sob = new THREE.Mesh(G(new THREE.CapsuleGeometry(0.04, 0.22, 2, 6)), C(0x4a1a8c)); sob.rotation.z = Math.PI / 2 + s * 0.3; sob.position.set(0, 0.34, 0.08); g.add(sob);
  return { g: g, bola: bola, pup: pup, lid: lid, lidBot: lidBot, s: s };
}
//<<< FIM DO TRECHO ORIGINAL 12
//>>> TRECHO ORIGINAL 13
const CS_CRIATURAS_INFO = Object.freeze({   // ASSUMIDO (calibrar no playtest): visita mínima e multiplicadores por temperatura/profundidade/água
  peixe_lanterna:     { classe:'pacifica',   desde:1, temp:{ fria:0.9, morna:1.2, quente:0.9 }, prof:{ rasa:1.3, media:1.0, funda:0.8 }, agua:{ doce_turva:1.4, doce_clara:1.0, salobra:1.0, mineral:0.8 } },
  peixe_cristal:      { classe:'pacifica',   desde:1, temp:{ fria:1.3, morna:0.9, quente:1.0 }, prof:{ rasa:0.8, media:1.0, funda:1.3 }, agua:{ doce_turva:0.8, doce_clara:1.0, salobra:0.9, mineral:1.4 } },
  piranha_coral:      { classe:'territorial', desde:2, temp:{ fria:0.6, morna:1.1, quente:1.3 }, prof:{ rasa:1.2, media:1.0, funda:0.8 }, agua:{ doce_turva:0.9, doce_clara:1.0, salobra:1.3, mineral:0.8 } },
  agua_viva:          { classe:'zona_perigo', desde:3, temp:{ fria:0.9, morna:1.3, quente:0.6 }, prof:{ rasa:0.9, media:1.2, funda:1.0 }, agua:{ doce_turva:0.9, doce_clara:1.0, salobra:1.3, mineral:0.8 } },
  caranguejo_cristal: { classe:'guarda_tesouro', desde:3, temp:{ fria:1.1, morna:1.0, quente:0.9 }, prof:{ rasa:0.9, media:1.0, funda:1.1 }, agua:{ doce_turva:0.9, doce_clara:1.0, salobra:1.0, mineral:1.3 } },
  engolidor_bolhas:   { classe:'especial',   desde:4, temp:{ fria:0.9, morna:1.1, quente:1.0 }, prof:{ rasa:0.6, media:1.0, funda:1.3 }, agua:{ doce_turva:1.1, doce_clara:1.0, salobra:1.0, mineral:1.0 } },
  serpente_corrente:  { classe:'grande',     desde:4, temp:{ fria:0.9, morna:1.0, quente:1.2 }, prof:{ rasa:0.7, media:1.0, funda:1.2 }, agua:{ doce_turva:0.9, doce_clara:1.0, salobra:1.2, mineral:1.0 } },
  guardiao_abismo:    { classe:'miniboss',   desde:5, temp:{ fria:1, morna:1, quente:1 }, prof:{ rasa:1, media:1, funda:1 }, agua:{ doce_turva:1, doce_clara:1, salobra:1, mineral:1 } }
});
const CS_CRIATURAS_ORCAMENTO_PERIGO = Object.freeze([0, 0, 1, 2, 3, 3]);   // perigosas simultâneas por visita (índice = visita, teto na 5); guardião NÃO conta
const CS_CRIATURAS_MAX_PERIGO = 4;            // teto absoluto (dificuldade alta soma +1 a partir da visita 3)
const CS_CRIATURAS_VIES_AFINIDADE = 2.0;      // ASSUMIDO: espécie da `afinidadeEspecies` do tema pesa ×2
const CS_CRIATURAS_PENAL_REPETIR = 0.7;       // ASSUMIDO: espécie perigosa da visita anterior pesa ×0,7 (variedade sem perder identidade)
const CS_CRIATURAS_VIES_MODULO = 2.5;         // ASSUMIDO: módulo do grafo que pede a espécie a favorece (area_predadores / bolsoes_bloqueados)
const CS_CRIATURAS_TEMP_PADRAO = Object.freeze({ rochosa:'fria', vulcanica:'quente', floresta:'morna', costeira:'morna', cristalina:'fria' });
function _csEhPerigosaCriaturaCS(id){ const i = CS_CRIATURAS_INFO[id]; return !!i && i.classe !== 'pacifica' && i.classe !== 'miniboss'; }
function _csPesoCriaturaCS(id, ctx){
  const i = CS_CRIATURAS_INFO[id]; if(!i) return 0;
  let p = (i.temp[ctx.temp] || 1) * (i.prof[ctx.nivel] || 1) * (i.agua[ctx.agua] || 1);
  if(ctx.afinidade.indexOf(id) >= 0) p *= CS_CRIATURAS_VIES_AFINIDADE;
  if(ctx.anterior.indexOf(id) >= 0) p *= CS_CRIATURAS_PENAL_REPETIR;
  if(ctx.dicas[id]) p *= ctx.dicas[id];
  return p;
}
//<<< FIM DO TRECHO ORIGINAL 13
//>>> TRECHO ORIGINAL 14
const OC_ZONAS = Object.freeze([
  Object.freeze({ id: 'superficie', min: 0,  max: 2 }), Object.freeze({ id: 'agua_rasa', min: 2,  max: 8 }), Object.freeze({ id: 'recife', min: 8,  max: 20 }),
  Object.freeze({ id: 'media',      min: 20, max: 40 }), Object.freeze({ id: 'profunda',  min: 40, max: 70 }), Object.freeze({ id: 'abismo', min: 70, max: 140 })
]);
function zonaDeProfundidadeOC(prof){   // prof = u abaixo do nível do mar (≥0) → id da zona
  const p = +prof; if(!(p >= 0)) return 'superficie';
  for(let i = 0; i < OC_ZONAS.length; i++) if(p < OC_ZONAS[i].max) return OC_ZONAS[i].id;
  return 'abismo';
}
// geologia: tags de ambiente; zonas: onde a região pode ocorrer; corrente: faixa 0..3 (0 fraca … 3 forte); temp: 'fria'|'amena'|'quente'|'termal'
const OC_REGIOES = Object.freeze({
  recife_colorido:   Object.freeze({ zonas: ['agua_rasa', 'recife'],            geo: ['praia', 'ilha', 'tropical'],            temp: 'quente', corrente: [0, 1], peso: 3.0 }),
  jardins_submarinos:Object.freeze({ zonas: ['agua_rasa', 'recife'],            geo: ['praia', 'ilha', 'tropical'],            temp: 'quente', corrente: [0, 1], peso: 1.2 }),
  floresta_algas:    Object.freeze({ zonas: ['recife', 'media'],                geo: ['rochosa', 'ilha', 'praia'],             temp: 'amena',  corrente: [1, 2], peso: 2.2 }),
  planicie_arenosa:  Object.freeze({ zonas: ['agua_rasa', 'recife', 'media'],   geo: ['praia', 'ilha', 'rochosa', 'tropical'],  temp: 'amena',  corrente: [0, 1], peso: 2.0 }),
  regiao_corais:     Object.freeze({ zonas: ['recife', 'media'],                geo: ['ilha', 'tropical', 'rochosa'],          temp: 'quente', corrente: [0, 2], peso: 2.0 }),
  campo_cristais:    Object.freeze({ zonas: ['media', 'profunda'],              geo: ['rochosa', 'vulcanica', 'ilha'],         temp: 'amena',  corrente: [0, 1], peso: 1.0 }),
  ruinas_submersas:  Object.freeze({ zonas: ['recife', 'media', 'profunda'],    geo: ['ilha', 'rochosa', 'praia'],             temp: 'amena',  corrente: [0, 2], peso: 1.0 }),
  naufragio:         Object.freeze({ zonas: ['recife', 'media', 'profunda'],    geo: ['praia', 'rochosa', 'ilha'],             temp: 'amena',  corrente: [0, 2], peso: 1.1 }),
  caverna_marinha:   Object.freeze({ zonas: ['recife', 'media', 'profunda'],    geo: ['rochosa', 'ilha', 'vulcanica'],         temp: 'amena',  corrente: [0, 2], peso: 1.2 }),
  canion_submarino:  Object.freeze({ zonas: ['media', 'profunda'],              geo: ['rochosa', 'vulcanica'],                 temp: 'fria',   corrente: [2, 3], peso: 1.4 }),
  aguas_profundas:   Object.freeze({ zonas: ['profunda', 'abismo'],             geo: ['rochosa', 'vulcanica', 'ilha', 'praia'],temp: 'fria',   corrente: [1, 3], peso: 1.6 }),
  fonte_termal:      Object.freeze({ zonas: ['media', 'profunda'],              geo: ['vulcanica'],                            temp: 'termal', corrente: [1, 2], peso: 1.0 }),
  area_vulcanica:    Object.freeze({ zonas: ['media', 'profunda', 'abismo'],    geo: ['vulcanica'],                            temp: 'termal', corrente: [1, 3], peso: 1.3 }),
  abismo:            Object.freeze({ zonas: ['abismo'],                         geo: ['rochosa', 'vulcanica', 'ilha', 'praia'],temp: 'fria',   corrente: [0, 2], peso: 1.0 }),
  ilha_submersa:     Object.freeze({ zonas: ['agua_rasa', 'recife', 'media'],   geo: ['ilha', 'tropical'],                     temp: 'quente', corrente: [0, 1], peso: 1.2 })
});
const OC_REGIAO_IDS = Object.freeze(Object.keys(OC_REGIOES));
// Espécies (só ids/dados; modelos e IA vêm nas etapas OC6/OC7). tipo: amigavel|neutra|hostil|cardume|gigante|miniboss|tubarao. raridade 0..1 (1 = comum).
const OC_ESPECIES = Object.freeze({
  peixe_luminoso:   Object.freeze({ tipo: 'cardume',  zonas: ['recife', 'media', 'profunda'], temp: ['quente', 'amena', 'fria'], raridade: 0.9 }),
  cardume_colorido: Object.freeze({ tipo: 'cardume',  zonas: ['agua_rasa', 'recife'],         temp: ['quente', 'amena'],          raridade: 1.0 }),
  tartaruga:        Object.freeze({ tipo: 'amigavel', zonas: ['agua_rasa', 'recife', 'media'],temp: ['quente', 'amena'],          raridade: 0.8 }),
  arraia:           Object.freeze({ tipo: 'amigavel', zonas: ['agua_rasa', 'recife', 'media'],temp: ['quente', 'amena'],          raridade: 0.7 }),
  polvo_pequeno:    Object.freeze({ tipo: 'neutra',   zonas: ['recife', 'media'],             temp: ['quente', 'amena'],          raridade: 0.6 }),
  cavalo_marinho:   Object.freeze({ tipo: 'amigavel', zonas: ['agua_rasa', 'recife'],         temp: ['quente'],                   raridade: 0.6 }),
  agua_viva:        Object.freeze({ tipo: 'neutra',   zonas: ['media', 'profunda', 'abismo'], temp: ['amena', 'fria', 'quente'],  raridade: 0.8 }),
  caranguejo:       Object.freeze({ tipo: 'neutra',   zonas: ['agua_rasa', 'recife', 'media'],temp: ['quente', 'amena'],          raridade: 0.8 }),
  peixe_cristal:    Object.freeze({ tipo: 'amigavel', zonas: ['media', 'profunda'],           temp: ['amena', 'fria'],            raridade: 0.4 }),
  criatura_coral:   Object.freeze({ tipo: 'neutra',   zonas: ['recife', 'media'],             temp: ['quente'],                   raridade: 0.5 }),
  enguia:           Object.freeze({ tipo: 'hostil',   zonas: ['recife', 'media', 'profunda'], temp: ['quente', 'amena'],          raridade: 0.5 }),
  filtradora_gigante:Object.freeze({ tipo: 'gigante', zonas: ['media', 'profunda'],           temp: ['amena', 'fria'],            raridade: 0.15 }),
  criatura_abissal: Object.freeze({ tipo: 'hostil',   zonas: ['profunda', 'abismo'],          temp: ['fria', 'termal'],           raridade: 0.4 }),
  peixe_termal:     Object.freeze({ tipo: 'cardume',  zonas: ['media', 'profunda'],           temp: ['termal'],                   raridade: 0.9 }),
  tubarao_patrulheiro: Object.freeze({ tipo: 'tubarao', zonas: ['recife', 'media'],           temp: ['quente', 'amena'],          raridade: 0.6 }),
  tubarao_cacador:  Object.freeze({ tipo: 'tubarao',  zonas: ['media', 'profunda'],           temp: ['amena', 'fria'],            raridade: 0.4 }),
  tubarao_territorial:Object.freeze({ tipo: 'tubarao', zonas: ['recife', 'media'],            temp: ['quente', 'amena'],          raridade: 0.4 }),
  tubarao_profundo: Object.freeze({ tipo: 'tubarao',  zonas: ['profunda', 'abismo'],          temp: ['fria', 'termal'],           raridade: 0.4 }),
  tubarao_raro:     Object.freeze({ tipo: 'tubarao',  zonas: ['media', 'profunda'],           temp: ['quente', 'amena', 'fria'],  raridade: 0.08 })
});
const OC_MINIBOSS = Object.freeze({
  guardiao_do_recife: Object.freeze({ regioes: ['recife_colorido', 'regiao_corais', 'jardins_submarinos'], minVisita: 3 }),
  serpente_das_correntes: Object.freeze({ regioes: ['canion_submarino', 'aguas_profundas'],               minVisita: 3 }),
  colosso_coralino:   Object.freeze({ regioes: ['regiao_corais', 'ilha_submersa'],                        minVisita: 5 }),
  guardiao_abissal:   Object.freeze({ regioes: ['abismo', 'area_vulcanica', 'aguas_profundas'],           minVisita: 5 })
});
const OC_FLORA_POR_REGIAO = Object.freeze({ recife_colorido: ['coral_ramificado', 'coral_cerebro', 'alga_curta'], jardins_submarinos: ['anemona', 'alga_luminosa', 'coral_leque'], floresta_algas: ['alga_gigante', 'alga_curta', 'planta_balanco'],
  planicie_arenosa: ['capim_marinho', 'concha_grande'], regiao_corais: ['coral_ramificado', 'coral_mesa', 'coral_leque'], campo_cristais: ['cristal_azul', 'cristal_verde', 'alga_luminosa'], ruinas_submersas: ['alga_curta', 'coral_incrustado'],
  naufragio: ['alga_curta', 'coral_incrustado'], caverna_marinha: ['alga_luminosa', 'cristal_azul'], canion_submarino: ['alga_gigante', 'esponja'], aguas_profundas: ['alga_luminosa', 'esponja'], fonte_termal: ['tapete_bacteriano', 'cristal_verde'],
  area_vulcanica: ['tapete_bacteriano', 'rocha_incandescente'], abismo: ['alga_luminosa', 'esponja'], ilha_submersa: ['coral_mesa', 'alga_curta', 'capim_marinho'] });
const OC_ESTRUTURAS_POR_REGIAO = Object.freeze({ ruinas_submersas: ['templo', 'torre', 'portao', 'estatua', 'cidade_abandonada'], naufragio: ['navio', 'navio_enterrado'], caverna_marinha: ['caverna_aberta'], canion_submarino: ['ponte_natural', 'tunel', 'parede'],
  fonte_termal: ['chamine_termal'], area_vulcanica: ['chamine_termal', 'fenda'], campo_cristais: ['aglomerado_cristal'], ilha_submersa: ['topo_de_ilha'], abismo: ['fenda', 'caverna_aberta'] });
const OC_GEOLOGIAS = Object.freeze(['praia', 'ilha', 'rochosa', 'tropical', 'vulcanica']);
const OC_CELULA = 64;//<<< FIM DO TRECHO ORIGINAL 14
//>>> TRECHO ORIGINAL 15
function KR_descartarProfundo(raiz, opt){
  const r = { objetos:0, geometrias:0, materiais:0, texturas:0, instanced:0, pulados:0 };
  if(!raiz) return r;
  const prot = new Set((opt && opt.proteger) || []), vG = new Set(), vM = new Set(), vT = new Set();
  const TEX = ['map','alphaMap','aoMap','bumpMap','displacementMap','emissiveMap','envMap','lightMap','metalnessMap','normalMap','roughnessMap','specularMap','gradientMap','matcap','clearcoatMap','clearcoatNormalMap','clearcoatRoughnessMap','sheenColorMap','sheenRoughnessMap','transmissionMap','thicknessMap','iridescenceMap','specularIntensityMap','specularColorMap'];
  const comp = function(o){ return !!(o && o.userData && o.userData.krCompartilhado); };
  const tex = function(t){ if(!t || vT.has(t) || typeof t.dispose !== 'function') return; vT.add(t); if(comp(t)){ r.pulados++; return; } try{ t.dispose(); r.texturas++; }catch(_){} };
  const mat = function(m){
    if(!m || vM.has(m)) return; vM.add(m); if(comp(m)){ r.pulados++; return; }
    TEX.forEach(function(k){ tex(m[k]); });
    if(m.uniforms) Object.keys(m.uniforms).forEach(function(k){ const u = m.uniforms[k], v = u && u.value; if(v && v.isTexture) tex(v); });
    try{ m.dispose(); r.materiais++; }catch(_){}
  };
  const visita = function(o){
    if(!o) return; if(prot.has(o) || comp(o)){ r.pulados++; return; }
    r.objetos++;
    if(o.geometry && !vG.has(o.geometry)){ vG.add(o.geometry); if(comp(o.geometry)) r.pulados++; else { try{ o.geometry.dispose(); r.geometrias++; }catch(_){} } }
    if(o.material){ if(Array.isArray(o.material)) o.material.forEach(mat); else mat(o.material); }
    if(o.isInstancedMesh && typeof o.dispose === 'function'){ try{ o.dispose(); r.instanced++; }catch(_){} }
    if(o.isSkinnedMesh && o.skeleton && typeof o.skeleton.dispose === 'function'){ try{ o.skeleton.dispose(); }catch(_){} }
    const f = o.children ? o.children.slice() : []; for(let i = 0; i < f.length; i++) visita(f[i]);
  };
  visita(raiz);
  if(!prot.has(raiz) && !comp(raiz) && raiz.parent && typeof raiz.parent.remove === 'function') raiz.parent.remove(raiz);
  return r;
}
function KR_criarEscopo(id, D){
  const T = new Set(), I = new Set(), R = new Set(), L = [], X = [], F = []; let vivo = true;
  const err = function(e){ try{ if(D.erro) D.erro(e); }catch(_){} };
  const esc = {
    id: id,
    get vivo(){ return vivo; },
    timeout: function(fn, ms){ if(!vivo) return null; const h = D.setTimeout(function(){ T.delete(h); try{ fn(); }catch(e){ err(e); } }, ms); T.add(h); return h; },
    intervalo: function(fn, ms){ if(!vivo) return null; const h = D.setInterval(function(){ try{ fn(); }catch(e){ err(e); } }, ms); I.add(h); return h; },
    raf: function(fn){ if(!vivo || !D.raf) return null; const h = D.raf(function(t){ R.delete(h); try{ fn(t); }catch(e){ err(e); } }); R.add(h); return h; },
    listener: function(alvo, tipo, fn, op){ if(!vivo || !alvo || typeof alvo.addEventListener !== 'function') return false; alvo.addEventListener(tipo, fn, op); L.push({ alvo:alvo, tipo:tipo, fn:fn, op:op }); return true; },
    descartavel: function(obj){ if(!vivo || !obj) return false; X.push(obj); return true; },
    aoDescartar: function(fn){ if(!vivo || typeof fn !== 'function') return false; F.push(fn); return true; },
    resumo: function(){ return { vivo:vivo, timers:T.size, intervalos:I.size, rafs:R.size, listeners:L.length, descartaveis:X.length, callbacks:F.length }; },
    descartar: function(opt){
      if(!vivo) return null; vivo = false;
      const r = { timers:T.size, intervalos:I.size, rafs:R.size, listeners:L.length, descartaveis:X.length, erros:0, malhas:{ objetos:0, geometrias:0, materiais:0, texturas:0, instanced:0 } };
      T.forEach(function(h){ try{ D.clearTimeout(h); }catch(_){ r.erros++; } }); T.clear();
      I.forEach(function(h){ try{ D.clearInterval(h); }catch(_){ r.erros++; } }); I.clear();
      R.forEach(function(h){ try{ if(D.cancelRaf) D.cancelRaf(h); }catch(_){ r.erros++; } }); R.clear();
      L.forEach(function(l){ try{ l.alvo.removeEventListener(l.tipo, l.fn, l.op); }catch(_){ r.erros++; } }); L.length = 0;
      for(let i = F.length - 1; i >= 0; i--){ try{ F[i](); }catch(e){ r.erros++; err(e); } } F.length = 0;
      X.forEach(function(o){ try{ const d = KR_descartarProfundo(o, opt); Object.keys(r.malhas).forEach(function(k){ r.malhas[k] += d[k] || 0; }); }catch(e){ r.erros++; err(e); } }); X.length = 0;
      return r;
    }
  };
  return esc;
}
function KR_criarCiclo(D){
  const HUB = 'MUNDO_HUB', adaptadores = new Map(), escopos = new Map(), hist = [], ouvintes = new Set();
  let emTransicao = false, ponto = null, ultimoErro = null;
  const criarEsc = D.criarEscopo || function(id){ return KR_criarEscopo(id, D); };
  function emitir(tipo, dados){
    const ev = Object.assign({ t: D.agora(), tipo: tipo }, dados || {}); hist.push(ev); if(hist.length > 40) hist.shift();
    ouvintes.forEach(function(fn){ try{ fn(ev); }catch(e){ if(D.erro) D.erro(e); } });
  }
  function adaptador(id){ return adaptadores.get(id) || (D.legado && D.legado[id]) || null; }
  function definirAdaptador(id, a){
    if(typeof id !== 'string' || !a || typeof a.entrar !== 'function' || typeof a.sair !== 'function') return { ok:false, motivo:'def_invalida' };
    if(!D.obterMundo(id)) return { ok:false, motivo:'mundo_desconhecido' };
    if(adaptadores.has(id)) return { ok:false, motivo:'ja_definido' };
    adaptadores.set(id, { entrar:a.entrar, sair:a.sair }); return { ok:true };
  }
  function escopo(id){ let e = escopos.get(id); if(!e || !e.vivo){ e = criarEsc(id); escopos.set(id, e); } return e; }
  function descartarEscopo(id){ const e = escopos.get(id); if(!e) return null; escopos.delete(id); return e.descartar(); }
  function ativo(id){ const m = D.obterMundo(id); if(!m || typeof m.ativo !== 'function') return false; try{ return !!m.ativo(); }catch(_){ return false; } }
  function chamar(fn){ try{ const r = fn(); return { ok: !(r === false || (r && r.ok === false)), r: r, motivo: r && r.motivo }; }catch(e){ ultimoErro = String(e && e.message || e); if(D.erro) D.erro(e); return { ok:false, erro:ultimoErro }; } }
  function aguardar(cond, tm){
    const limite = (typeof tm === 'number') ? tm : 3000, t0 = D.agora();
    return new Promise(function(res){
      (function passo(){ let ok = false; try{ ok = !!cond(); }catch(_){} if(ok) return res(true); if(D.agora() - t0 >= limite) return res(false); D.setTimeout(passo, 40); })();
    });
  }
  async function sairDe(id, tm){
    const a = adaptador(id); if(!a) return { ok:false, motivo:'sem_adaptador' };
    emitir('sair:inicio', { id:id }); const c = chamar(function(){ return a.sair(escopo(id)); });
    const ok = await aguardar(function(){ return !ativo(id); }, tm), d = descartarEscopo(id);
    emitir('sair:fim', { id:id, ok:ok, erro:c.erro, descarte:d }); return { ok:ok, motivo: ok ? 'ok' : 'ainda_ativo', descarte:d };
  }
  async function entrarEm(id, opt, tm){
    const a = adaptador(id); if(!a) return { ok:false, motivo:'sem_adaptador' };
    emitir('entrar:inicio', { id:id }); const c = chamar(function(){ return a.entrar(escopo(id), opt); });
    const ok = c.ok && await aguardar(function(){ return ativo(id); }, tm);   // exceção ou {ok:false} = falha, mesmo com o estado já ativo (entrada parcial → recuperar() desfaz)
    if(!ok) descartarEscopo(id);
    emitir('entrar:fim', { id:id, ok:ok, erro:c.erro, motivo:c.motivo }); return { ok:ok, motivo: ok ? 'ok' : (c.erro ? 'excecao' : (c.motivo || 'nao_ativou')), erro:c.erro };
  }
  async function recuperar(){
    const passos = [];
    for(const m of D.listarMundos()){
      if(m.id === HUB || m.estado !== 'implementado' || !ativo(m.id)) continue;
      const a = adaptador(m.id); if(!a){ passos.push('sem_adaptador:' + m.id); continue; }
      chamar(function(){ return a.sair(escopo(m.id)); }); await aguardar(function(){ return !ativo(m.id); }, 1000); descartarEscopo(m.id); passos.push('sair:' + m.id);
    }
    try{ if(D.avatarForaDoHub && D.avatarForaDoHub()){ D.reposicionarAvatar(ponto); passos.push('avatar'); } }catch(e){ passos.push('avatar_erro'); }
    const inv = D.invariantes(), noHub = D.mundoAtualId() === HUB; emitir('recuperar', { ok:inv.ok, noHub:noHub, passos:passos }); return { ok:inv.ok, noHub:noHub, passos:passos, invariantes:inv };
  }
  async function ir(destino, opt){
    opt = opt || {};
    if(emTransicao) return { ok:false, motivo:'transicao_em_andamento' };
    const m = D.obterMundo(destino);
    if(!m) return { ok:false, motivo:'mundo_desconhecido' };
    if(m.estado !== 'implementado') return { ok:false, motivo:'mundo_nao_implementado' };
    if(destino !== HUB && !adaptador(destino)) return { ok:false, motivo:'sem_adaptador' };
    emTransicao = true;
    const fim = function(r){ emitir('ir:fim', { ok:r.ok, para:destino, motivo:r.motivo }); return r; };
    try{
      const origem = D.mundoAtualId();
      if(!origem) return fim({ ok:false, motivo:'origem_desconhecida' });
      if(origem === destino) return fim({ ok:true, motivo:'ja_no_destino', de:origem, para:destino });
      emitir('ir:inicio', { de:origem, para:destino });
      if(origem === HUB){ try{ ponto = D.lerPontoHub ? D.lerPontoHub() : null; }catch(_){ ponto = null; } }
      else {
        const s = await sairDe(origem, opt.timeoutMs);
        if(!s.ok){ const rec = await recuperar(); return fim({ ok:false, motivo:'falha_saida', de:origem, para:destino, recuperacao:rec }); }
      }
      if(destino === HUB){ const inv = D.invariantes(); return fim({ ok:inv.ok, motivo: inv.ok ? 'ok' : 'invariantes', de:origem, para:destino, invariantes:inv }); }
      const e = await entrarEm(destino, opt.opcoes || opt, opt.timeoutMs);
      if(!e.ok){ const rec = await recuperar(); return fim({ ok:false, motivo:'falha_entrada', detalhe:e.motivo, erro:e.erro, de:origem, para:destino, recuperacao:rec }); }
      const inv = D.invariantes();
      if(!inv.ok){ const rec = await recuperar(); return fim({ ok:false, motivo:'invariantes_apos_entrada', de:origem, para:destino, recuperacao:rec }); }
      return fim({ ok:true, motivo:'ok', de:origem, para:destino });
    }catch(e){
      ultimoErro = String(e && e.message || e); let rec = null; try{ rec = await recuperar(); }catch(_){}
      return fim({ ok:false, motivo:'excecao', erro:ultimoErro, recuperacao:rec });
    }finally{ emTransicao = false; }
  }
  function diagnostico(){
    const esc = {}; escopos.forEach(function(e, k){ esc[k] = e.resumo(); });
    let inv = null; try{ inv = D.invariantes(); }catch(_){}
    return { versao:'KR-E02', emTransicao:emTransicao, mundoAtual:D.mundoAtualId(), adaptadores: Array.from(new Set(Array.from(adaptadores.keys()).concat(Object.keys(D.legado || {})))), escopos:esc, invariantes:inv, ultimoErro:ultimoErro, historico:hist.slice(-10) };
  }
  return Object.freeze({
    definirAdaptador:definirAdaptador, escopo:escopo, ir:ir, recuperar:recuperar, diagnostico:diagnostico,
    estado:function(){ return emTransicao ? 'em_transicao' : 'ocioso'; }, historico:function(){ return hist.slice(); },
    aoMudar:function(fn){ if(typeof fn !== 'function') return function(){}; ouvintes.add(fn); return function(){ ouvintes.delete(fn); }; }
  });
}
//<<< FIM DO TRECHO ORIGINAL 15
//>>> TRECHO ORIGINAL 16
function KR_criarMotor(D){
  const reinos = new Map(); let chamadas = 0;
  const U32 = function(n){ return n >>> 0; };
  // finalizador de mistura (avalanche) só para combinar sementes já existentes; não é um gerador novo
  const mistura = function(h){ h = U32(h); h = Math.imul(h ^ (h >>> 16), 2246822507) >>> 0; h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0; return U32(h ^ (h >>> 16)); };
  const ID_OK = /^[A-Z][A-Z0-9_]{2,40}$/;
  function reino(id){ const c = reinos.get(id); if(!c) throw new Error('[KR-E3] reino desconhecido: ' + id); return c; }
  function registrar(cfg, opt){
    if(!cfg || typeof cfg !== 'object') throw new Error('[KR-E3] config inválida');
    if(typeof cfg.id !== 'string' || !ID_OK.test(cfg.id)) throw new Error('[KR-E3] id inválido: ' + cfg.id);
    if(reinos.has(cfg.id) && !(opt && opt.substituir)) throw new Error('[KR-E3] reino já registrado: ' + cfg.id);
    const ch = cfg.chunk || {};
    const tam = ch.tamanho == null ? 64 : +ch.tamanho, raio = ch.raio == null ? 3 : +ch.raio;
    if(!(tam >= 8 && tam <= 512)) throw new Error('[KR-E3] chunk.tamanho fora de 8..512');
    if(!(Number.isInteger(raio) && raio >= 1 && raio <= 12)) throw new Error('[KR-E3] chunk.raio fora de 1..12 (inteiro)');
    if(cfg.semente != null && !Number.isFinite(+cfg.semente)) throw new Error('[KR-E3] semente fixa inválida');
    const c = Object.freeze({ id:cfg.id, nome:String(cfg.nome || cfg.id), tema:String(cfg.tema || ''), semente:(cfg.semente == null ? null : U32(+cfg.semente)), chunk:Object.freeze({ tamanho:tam, raio:raio }) });
    reinos.set(c.id, c); return c;
  }
  function sementeBase(id){
    const c = reino(id), h = D.hashStr('kr:' + id);
    if(c.semente != null) return mistura(c.semente ^ h);
    return mistura(U32(D.sementeGlobal() | 0) ^ h);
  }
  function semente(id, sal){ const b = sementeBase(id); return (sal == null || sal === '') ? b : mistura(b ^ D.hashStr(String(sal))); }
  const tick = function(){ chamadas++; };
  const M = {
    registrar:registrar,
    config:function(id){ return reino(id); },
    listar:function(){ return Array.from(reinos.keys()); },
    semente:function(id, sal){ tick(); return semente(id, sal); },
    rng:function(id, sal){ tick(); return D.criarPRNG(semente(id, sal)); },
    // mesmo padrão dos mundos atuais: (semente ^ hash do sal) + visita * primo
    rngVisita:function(id, visita, sal){ tick(); return D.criarPRNG(U32(semente(id, sal) + Math.imul(Math.max(1, visita | 0), 7919))); },
    hash01:function(id, cx, cz, sal){ tick(); return D.hashChunk(cx, cz, semente(id, sal), 0); },
    hash2:function(id, a, b, sal){ tick(); return D.hash2(semente(id, sal), a, b); },
    ruido:function(id, x, z, cel, sal){ tick(); return D.ruido(semente(id, sal), x, z, cel); },
    // mesmo padrão de _csGerar…: semente do chunk = hashGeológico * 2^32; independe da ORDEM de geração
    rngChunk:function(id, cx, cz, sal){ tick(); const s = semente(id, sal); return D.criarPRNG(U32(Math.floor(D.hashChunk(cx, cz, s, 3) * 4294967296))); },
    chunkDe:function(id, x, z){ const t = reino(id).chunk.tamanho; return { cx:Math.floor(x / t), cz:Math.floor(z / t) }; },
    // chunks do raio configurado, do mais próximo ao mais distante (desempate por cx,cz) — base para os "chunks iniciais" da Etapa 5
    chunksAoRedor:function(id, x, z, raio){
      const c = reino(id), r = raio == null ? c.chunk.raio : (raio | 0), o = M.chunkDe(id, x, z), L = [];
      for(let dz = -r; dz <= r; dz++) for(let dx = -r; dx <= r; dx++){ const d2 = dx * dx + dz * dz; if(d2 <= r * r) L.push({ cx:o.cx + dx, cz:o.cz + dz, d2:d2 }); }
      L.sort(function(a, b){ return a.d2 - b.d2 || a.cx - b.cx || a.cz - b.cz; }); return L;
    },
    diagnostico:function(){ return { versao:'KR-E03', reinos:Array.from(reinos.values()).map(function(c){ return { id:c.id, nome:c.nome, semente:c.semente, chunk:c.chunk }; }), sementeGlobal:(function(){ try{ return D.sementeGlobal() | 0; }catch(_){ return null; } })(), chamadas:chamadas }; }
  };
  return M;
}
function KR_testarMotor(D, fabrica){
  const R = [], ok = function(nome, cond, det){ R.push({ nome:nome, ok:!!cond, det:det }); };
  const D2 = Object.assign({}, D, { sementeGlobal:function(){ return 12345; } });
  const M = fabrica ? fabrica(D2) : KR_criarMotor(D2);
  M.registrar({ id:'KR_T_A', nome:'A' }); M.registrar({ id:'KR_T_B', nome:'B' }); M.registrar({ id:'KR_T_FIXO', semente:777 });
  const seq = function(f, n){ const o = []; for(let i = 0; i < n; i++) o.push(f()); return o; }, igual = function(a, b){ return JSON.stringify(a) === JSON.stringify(b); };
  ok('determinismo do rng', igual(seq(M.rng('KR_T_A', 'x'), 8), seq(M.rng('KR_T_A', 'x'), 8)));
  ok('reinos independentes', !igual(seq(M.rng('KR_T_A'), 8), seq(M.rng('KR_T_B'), 8)));
  ok('sais independentes', !igual(seq(M.rng('KR_T_A', 'a'), 8), seq(M.rng('KR_T_A', 'b'), 8)));
  ok('reutiliza criarPRNG', M.rng('KR_T_A', 'x')() === D2.criarPRNG(M.semente('KR_T_A', 'x'))());
  ok('reutiliza hashChunk/hash2/ruido', M.hash01('KR_T_A', 3, -4, 's') === D2.hashChunk(3, -4, M.semente('KR_T_A', 's'), 0) && M.hash2('KR_T_A', 5, 6) === D2.hash2(M.semente('KR_T_A'), 5, 6) && M.ruido('KR_T_A', 10.5, 7.25, 16) === D2.ruido(M.semente('KR_T_A'), 10.5, 7.25, 16));
  const a1 = seq(M.rngChunk('KR_T_A', 2, 3), 4); M.rngChunk('KR_T_A', 9, 9)(); M.rngChunk('KR_T_A', -1, 0)();
  ok('chunk independe da ordem', igual(a1, seq(M.rngChunk('KR_T_A', 2, 3), 4)) && !igual(a1, seq(M.rngChunk('KR_T_A', 3, 2), 4)));
  let soma = 0, fora = 0; const N = 6000; for(let i = 0; i < N; i++){ const v = M.hash01('KR_T_A', i % 97, (i / 97) | 0); soma += v; if(!(v >= 0 && v < 1)) fora++; }
  ok('hash em [0,1) e média ~0.5', fora === 0 && Math.abs(soma / N - 0.5) < 0.03, (soma / N).toFixed(4));
  const sFixo = M.semente('KR_T_FIXO'), sVar = M.semente('KR_T_A'); let g = 12345; const D3 = Object.assign({}, D2, { sementeGlobal:function(){ return g; } }); const M3 = (fabrica || KR_criarMotor)(D3); M3.registrar({ id:'KR_T_A' }); M3.registrar({ id:'KR_T_FIXO', semente:777 });
  g = 999; ok('semente fixa ignora a global; sem fixa acompanha', M3.semente('KR_T_FIXO') === sFixo && M3.semente('KR_T_A') !== sVar);
  const falhou = function(f){ try{ f(); return false; }catch(_){ return true; } };
  ok('validação rejeita id/duplicado/chunk/desconhecido', falhou(function(){ M.registrar({ id:'x' }); }) && falhou(function(){ M.registrar({ id:'KR_T_A' }); }) && falhou(function(){ M.registrar({ id:'KR_T_C', chunk:{ tamanho:4 } }); }) && falhou(function(){ M.registrar({ id:'KR_T_D', chunk:{ raio:2.5 } }); }) && falhou(function(){ M.semente('NAO_EXISTE'); }));
  ok('config congelada', (function(){ const c = M.config('KR_T_A'); try{ c.nome = 'z'; c.chunk.raio = 9; }catch(_){} return c.nome === 'A' && c.chunk.raio === 3; })());
  const L = M.chunksAoRedor('KR_T_A', 0, 0, 2); ok('chunksAoRedor: 13 chunks, origem 1º, ordenado e determinístico', L.length === 13 && L[0].cx === 0 && L[0].cz === 0 && L.every(function(c, i){ return i === 0 || L[i - 1].d2 <= c.d2; }) && igual(L, M.chunksAoRedor('KR_T_A', 0, 0, 2)));
  const ch = M.chunkDe('KR_T_A', -0.5, 64.5); ok('chunkDe com negativos', ch.cx === -1 && ch.cz === 1);
  ok('rngVisita varia por visita e é estável', M.rngVisita('KR_T_A', 1, 'm')() !== M.rngVisita('KR_T_A', 2, 'm')() && M.rngVisita('KR_T_A', 1, 'm')() === M.rngVisita('KR_T_A', 1, 'm')() && M.rngVisita('KR_T_A', 0, 'm')() === M.rngVisita('KR_T_A', 1, 'm')());
  ok('valor dourado (regressão): semente KR_T_A com global 12345', M.semente('KR_T_A') === KR_E3_DOURADO.A && M.semente('KR_T_FIXO') === KR_E3_DOURADO.FIXO, M.semente('KR_T_A') + '/' + M.semente('KR_T_FIXO'));
  return R;
}
const KR_E3_DOURADO = { A:672432142, FIXO:1867824932 };
//<<< FIM DO TRECHO ORIGINAL 16
//>>> TRECHO ORIGINAL 17
function KR_criarPersistencia(D){
  const LIM_MUNDO = 204800, LIM_TOTAL = 1048576, ATRASO = 1500, ID_OK = /^[A-Z][A-Z0-9_]{2,40}$/;
  let dados = null, sujo = false, timer = null, info = { carregado:false, novo:false, descartado:null }, ultimo = { ok:null, motivo:null };
  const vazio = function(){ return { v:1, dono:D.dono(), global:{}, mundos:{} }; };
  const clone = function(x){ return x === undefined ? undefined : JSON.parse(JSON.stringify(x)); };
  const objSimples = function(o){ return !!o && typeof o === 'object' && !Array.isArray(o); };
  const falha = function(motivo){ return { ok:false, motivo:motivo }; };
  function carregar(){
    dados = null; sujo = false; info = { carregado:true, novo:false, descartado:null };
    let bruto = null;
    try{ bruto = D.ler(); }catch(_){ dados = vazio(); info.descartado = 'leitura'; return info; }
    if(bruto == null){ dados = vazio(); info.novo = true; return info; }
    let o = null; try{ o = JSON.parse(bruto); }catch(_){}
    if(!(objSimples(o) && o.v === 1 && objSimples(o.global) && objSimples(o.mundos))){ try{ D.guardarCorrompido(bruto); }catch(_){} dados = vazio(); info.descartado = 'corrompido'; return info; }
    if(o.dono !== D.dono()){ dados = vazio(); info.descartado = 'dono'; return info; }   // save principal reiniciado/apagado: dados antigos não valem
    dados = o; return info;
  }
  const pronto = function(){ if(dados === null) carregar(); return dados; };
  function agendar(){ sujo = true; if(timer == null) timer = D.setTimeout(function(){ timer = null; salvarAgora(); }, ATRASO); }
  function tentar(aplicar){   // aplica a mutação; se estourar limite, desfaz
    const d = pronto(), antes = JSON.stringify(d);
    try{
      aplicar(d);
      const depois = JSON.stringify(d);
      if(depois.length > LIM_TOTAL){ dados = JSON.parse(antes); return falha('limite_total'); }
      for(const id in d.mundos) if(JSON.stringify(d.mundos[id]).length > LIM_MUNDO){ dados = JSON.parse(antes); return falha('limite_mundo'); }
    }catch(e){ dados = JSON.parse(antes); return falha('invalido'); }
    agendar(); return { ok:true };
  }
  function mundo(d, id){ if(!d.mundos[id]){ let s = null; try{ s = D.semente ? D.semente(id) : null; }catch(_){} d.mundos[id] = { semente:s, criado:D.agora(), atualizado:D.agora(), estado:{}, alteracoes:{} }; } d.mundos[id].atualizado = D.agora(); return d.mundos[id]; }
  function salvarAgora(){
    if(timer != null){ D.clearTimeout(timer); timer = null; }
    if(dados === null || !sujo) return { ok:true, nada:true };
    if(D.travado()){ ultimo = falha('travado'); return ultimo; }                     // HUB_SAVE_GUARD: continua sujo, tenta depois
    if(D.dono() !== dados.dono){ ultimo = falha('dono_mudou'); return ultimo; }
    try{
      const txt = JSON.stringify(dados); D.gravar(txt);
      if(D.ler() !== txt){ ultimo = falha('verificacao'); return ultimo; }
    }catch(e){ ultimo = falha('gravacao'); return ultimo; }                          // ex.: cota cheia
    sujo = false; ultimo = { ok:true, motivo:null }; return ultimo;
  }
  return {
    carregar:carregar,
    estado:function(id){ const m = pronto().mundos[id]; return m ? clone(m.estado) : null; },
    alteracoes:function(id){ const m = pronto().mundos[id]; return m ? clone(m.alteracoes) : null; },
    semente:function(id){ const m = pronto().mundos[id]; return m ? m.semente : null; },
    definirEstado:function(id, obj){ if(!ID_OK.test(id) || !objSimples(obj)) return falha('invalido'); return tentar(function(d){ mundo(d, id).estado = clone(obj); }); },
    alterar:function(id, chave, valor){ if(!ID_OK.test(id) || typeof chave !== 'string' || !chave || chave.length > 80) return falha('invalido'); return tentar(function(d){ const a = mundo(d, id).alteracoes; if(valor === undefined) delete a[chave]; else a[chave] = clone(valor); }); },
    limparMundo:function(id){ return tentar(function(d){ delete d.mundos[id]; }); },
    global:function(chave){ const v = pronto().global[chave]; return v === undefined ? undefined : clone(v); },
    definirGlobal:function(chave, valor){ if(typeof chave !== 'string' || !chave || chave.length > 80) return falha('invalido'); return tentar(function(d){ if(valor === undefined) delete d.global[chave]; else d.global[chave] = clone(valor); }); },
    verificarSemente:function(id){ const m = pronto().mundos[id]; let atual = null; try{ atual = D.semente ? D.semente(id) : null; }catch(_){} if(!m || m.semente == null || atual == null) return { coerente:true, sem_dados:true }; return { coerente:m.semente === atual, salva:m.semente, atual:atual }; },
    salvarAgora:salvarAgora,
    apagarTudo:function(){ if(timer != null){ D.clearTimeout(timer); timer = null; } try{ D.remover(); }catch(_){} dados = vazio(); sujo = false; return { ok:true }; },
    diagnostico:function(){ const d = dados; return { versao:'KR-E04', carregado:info.carregado, descartado:info.descartado, novo:info.novo, sujo:sujo, agendado:timer != null, travado:(function(){ try{ return !!D.travado(); }catch(_){ return null; } })(), ultimoSalvar:ultimo, mundos:d ? Object.keys(d.mundos) : [], bytes:d ? JSON.stringify(d).length : 0, limites:{ mundo:LIM_MUNDO, total:LIM_TOTAL } }; }
  };
}
function KR_testarPersistencia(fabrica){
  const R = [], ok = function(nome, cond, det){ R.push({ nome:nome, ok:!!cond, det:det }); };
  const mk = function(o){ o = o || {}; const S = o.S || { m:new Map() }; let travado = false, dono = o.dono == null ? 111 : o.dono, agora = 1000; const timers = []; let falhaGravar = false, gravarMudo = false, gravacoes = 0;
    const D = { ler:function(){ return S.m.has('c') ? S.m.get('c') : null; }, gravar:function(t){ if(falhaGravar) throw new Error('QuotaExceeded'); gravacoes++; if(!gravarMudo) S.m.set('c', t); }, remover:function(){ S.m.delete('c'); }, guardarCorrompido:function(t){ S.m.set('c_corrompido', t); },
      travado:function(){ return travado; }, dono:function(){ return dono; }, agora:function(){ return agora++; }, semente:function(id){ return o.sem ? o.sem(id) : 5; },
      setTimeout:function(f, ms){ timers.push(f); return timers.length; }, clearTimeout:function(h){ if(h) timers[h - 1] = null; } };
    return { K:(fabrica || KR_criarPersistencia)(D), S:S, set:{ travar:function(v){ travado = v; }, dono:function(v){ dono = v; }, falha:function(v){ falhaGravar = v; }, mudo:function(v){ gravarMudo = v; } }, disparar:function(){ timers.forEach(function(f, i){ if(f){ timers[i] = null; f(); } }); }, gravacoes:function(){ return gravacoes; }, timersPend:function(){ return timers.filter(Boolean).length; } }; };
  const igual = function(a, b){ return JSON.stringify(a) === JSON.stringify(b); };
  { const w = mk(); w.K.definirEstado('REINO_LETRAS', { nivel:2, fase:'a' }); w.K.alterar('REINO_LETRAS', 'bloco:3,4', { tipo:'livro' }); w.K.definirGlobal('visitou', ['REINO_LETRAS']); const r = w.K.salvarAgora();
    const w2 = mk({ S:w.S }); ok('ida e volta (grava, relê em nova instância)', r.ok && igual(w2.K.estado('REINO_LETRAS'), { nivel:2, fase:'a' }) && igual(w2.K.alteracoes('REINO_LETRAS'), { 'bloco:3,4':{ tipo:'livro' } }) && igual(w2.K.global('visitou'), ['REINO_LETRAS']) && w2.K.semente('REINO_LETRAS') === 5); }
  { const w = mk(); w.K.definirEstado('REINO_GELO', { a:1 }); w.K.salvarAgora(); const w2 = mk({ S:w.S, dono:222 }); ok('dono diferente (jogo reiniciado) descarta dados antigos', w2.K.estado('REINO_GELO') === null && w2.K.diagnostico().descartado === 'dono'); }
  { const S = { m:new Map([['c', '{quebrado']]) }; const w = mk({ S:S }); const e = w.K.estado('REINO_GELO'); ok('JSON corrompido: guarda cópia, começa vazio, sem exceção', e === null && S.m.get('c_corrompido') === '{quebrado' && w.K.diagnostico().descartado === 'corrompido'); }
  { const w = mk(); w.set.travar(true); w.K.definirEstado('REINO_GELO', { a:1 }); const r = w.K.salvarAgora(); const nada = !w.S.m.has('c'); w.set.travar(false); const r2 = w.K.salvarAgora(); ok('HUB_SAVE_GUARD travado: não grava, permanece sujo e grava depois', !r.ok && r.motivo === 'travado' && nada && r2.ok && w.S.m.has('c')); }
  { const w = mk(); const grande = { t:'x'.repeat(210000) }; const r = w.K.definirEstado('REINO_GELO', grande); ok('limite por mundo recusa e preserva o estado anterior', !r.ok && r.motivo === 'limite_mundo' && w.K.estado('REINO_GELO') === null); }
  { const w = mk(); let ult = null; for(let i = 0; i < 6; i++){ ult = w.K.definirEstado('REINO_' + ['GELO', 'LETRAS', 'DESERTO', 'CELESTE', 'RUINAS', 'VULCANICO'][i], { t:'y'.repeat(190000) }); } ok('limite total (1 MB) recusa o excedente', !ult.ok && ult.motivo === 'limite_total' && w.K.diagnostico().bytes <= 1048576); }
  { const w = mk(); w.K.definirEstado('REINO_GELO', { a:1 }); w.set.falha(true); const r = w.K.salvarAgora(); const sujo1 = w.K.diagnostico().sujo; w.set.falha(false); const r2 = w.K.salvarAgora(); ok('cota cheia: falha reportada, continua sujo, recupera depois', !r.ok && r.motivo === 'gravacao' && sujo1 && r2.ok); }
  { const w = mk(); w.set.mudo(true); w.K.definirEstado('REINO_GELO', { a:1 }); const r = w.K.salvarAgora(); ok('verificação por releitura detecta gravação que não persistiu', !r.ok && r.motivo === 'verificacao'); }
  { const w = mk(); for(let i = 0; i < 20; i++) w.K.alterar('REINO_GELO', 'k' + i, i); const antes = w.gravacoes(), t = w.timersPend(); w.disparar(); ok('debounce: 20 alterações → 1 timer → 1 gravação', t === 1 && antes === 0 && w.gravacoes() === 1); }
  { const w = mk(); w.K.definirEstado('REINO_GELO', { a:{ b:1 } }); const e = w.K.estado('REINO_GELO'); e.a.b = 99; ok('leituras são cópias (não alteram o armazenado)', w.K.estado('REINO_GELO').a.b === 1); }
  { const w = mk(); const r1 = w.K.definirEstado('x', {}), r2 = w.K.definirEstado('REINO_GELO', [1]), r3 = w.K.alterar('REINO_GELO', '', 1), r4 = w.K.alterar('REINO_GELO', 'k'.repeat(81), 1), r5 = w.K.definirGlobal('', 1); ok('validação rejeita id/estado/chave inválidos', [r1, r2, r3, r4, r5].every(function(r){ return !r.ok && r.motivo === 'invalido'; })); }
  { const w = mk({ sem:function(){ return 5; } }); w.K.alterar('REINO_GELO', 'a', 1); w.K.salvarAgora(); const w2 = mk({ S:w.S, sem:function(){ return 6; } }); const v = w2.K.verificarSemente('REINO_GELO'); ok('verificarSemente detecta semente diferente da salva', v.coerente === false && v.salva === 5 && v.atual === 6 && mk({ S:w.S }).K.verificarSemente('REINO_GELO').coerente === true); }
  { const w = mk(); w.K.alterar('REINO_GELO', 'a', 1); w.K.alterar('REINO_GELO', 'a', undefined); w.K.definirEstado('REINO_LETRAS', { z:1 }); w.K.limparMundo('REINO_LETRAS'); ok('valor undefined remove; limparMundo remove', igual(w.K.alteracoes('REINO_GELO'), {}) && w.K.estado('REINO_LETRAS') === null); }
  { const w = mk(); w.K.definirEstado('REINO_GELO', { a:1 }); w.K.salvarAgora(); w.set.dono(999); w.K.definirEstado('REINO_GELO', { a:2 }); const r = w.K.salvarAgora(); ok('dono mudou durante a sessão: não grava', !r.ok && r.motivo === 'dono_mudou'); }
  { const w = mk(); w.K.definirEstado('REINO_GELO', { a:1 }); w.K.salvarAgora(); const ch = Array.from(w.S.m.keys()); ok('só a chave própria é usada; formato v1', igual(ch, ['c']) && JSON.parse(w.S.m.get('c')).v === 1); }
  { const w = mk(); const n0 = w.K.salvarAgora(); w.K.definirEstado('REINO_GELO', { a:1 }); w.K.apagarTudo(); ok('sem alterações nada grava; apagarTudo limpa e cancela pendência', n0.nada === true && !w.S.m.has('c') && w.timersPend() === 0 && w.K.estado('REINO_GELO') === null); }
  return R;
}
/* KR-E4-PURO-FIM */
// Integração: só liga localStorage (chave própria), HUB_SAVE_GUARD e estadoJogador.semente. Carrega de forma preguiçosa (nada é lido/gravado no boot).
const KR_SAVE_CHAVE = 'zc_reinos_v1';
//<<< FIM DO TRECHO ORIGINAL 17
//>>> TRECHO ORIGINAL 18
function KR_criarTransicao(D){
  const carregadores = new Map(), hist = []; let emTransicao = false, ultima = null;
  const ev = function(tipo, d){ const e = Object.assign({ t:D.agora(), tipo:tipo }, d || {}); hist.push(e); if(hist.length > 40) hist.shift(); try{ if(D.emitir) D.emitir(e); }catch(_){} };
  const corrida = function(p, ms, fase){ return new Promise(function(res, rej){ const h = D.setTimeout(function(){ rej(new Error('timeout:' + fase)); }, ms); Promise.resolve(p).then(function(v){ D.clearTimeout(h); res(v); }, function(e){ D.clearTimeout(h); rej(e); }); }); };
  function definirCarregador(id, c){ if(!c || typeof c !== 'object') return { ok:false, motivo:'def_invalida' }; if(c.carregar != null && typeof c.carregar !== 'function') return { ok:false, motivo:'def_invalida' }; if(c.posicionar != null && typeof c.posicionar !== 'function') return { ok:false, motivo:'def_invalida' }; carregadores.set(id, c); return { ok:true }; }
  async function reverter(motivo, fase, extra){ let rec = null; try{ rec = await D.ciclo.recuperar(); }catch(e){ rec = { ok:false, erro:String(e && e.message || e) }; } ev('tr:falha', { fase:fase, motivo:motivo }); return Object.assign({ ok:false, fase:fase, motivo:motivo, recuperacao:rec }, extra || {}); }
  async function viajar(destino, opt, ehVolta){
    opt = opt || {};
    if(emTransicao) return { ok:false, fase:'inicio', motivo:'transicao_em_andamento' };
    if(!ehVolta && !D.reinoConhecido(destino)) return { ok:false, fase:'inicio', motivo:'reino_desconhecido' };
    emTransicao = true; const tm = opt.timeoutMs || 8000; let coberto = false;
    try{
      ev('tr:inicio', { para:destino });
      const s = D.salvar();                                                              // 1. salvar
      if(!s.ok && s.motivo === 'travado'){ ev('tr:falha', { fase:'salvar', motivo:'save_travado' }); return { ok:false, fase:'salvar', motivo:'save_travado' }; }
      if(!s.ok){ ev('tr:falha', { fase:'salvar', motivo:'falha_salvar' }); return { ok:false, fase:'salvar', motivo:'falha_salvar', detalhe:s.motivo }; }   // nada mudou ainda: aborta limpo
      if(D.cobertura){ try{ D.cobertura(true); coberto = true; }catch(_){} }
      ev('tr:fase', { fase:'trocar' });
      let r; try{ r = await corrida(D.ciclo.ir(destino, opt), tm * 2, 'trocar'); }catch(e){ return await reverter(String(e && e.message || e), 'trocar'); }   // 2. parar → descarregar → ativar (KR_CICLO já recupera nas suas falhas)
      if(!r || !r.ok) return { ok:false, fase:'trocar', motivo:(r && r.motivo) || 'falha', detalhe:r };
      if(ehVolta){ ev('tr:fim', { para:destino }); return { ok:true, fase:'fim', motivo:'ok' }; }
      const c = carregadores.get(destino) || {}, sp = (c.spawn ? c.spawn() : null) || { x:0, z:0 };
      let lista = []; try{ lista = D.chunksIniciais(destino, sp.x, sp.z) || []; }catch(_){}
      ev('tr:fase', { fase:'chunks', n:lista.length });
      if(typeof c.carregar === 'function'){                                              // 3. chunks iniciais (o mais próximo primeiro)
        try{ const cr = await corrida(c.carregar(lista), tm, 'chunks'); if(cr === false || (cr && cr.ok === false)) return await reverter('chunks_recusados', 'chunks'); }
        catch(e){ return await reverter(String(e && e.message || e), 'chunks'); }
      }
      ev('tr:fase', { fase:'posicionar' });
      try{ const pr = typeof c.posicionar === 'function' ? c.posicionar(sp) : D.posicionar(destino, sp); if(pr === false || (pr && pr.ok === false)) return await reverter('posicao_recusada', 'posicionar'); }   // 4. posicionar
      catch(e){ return await reverter(String(e && e.message || e), 'posicionar'); }
      if(D.mundoAtualId() !== destino) return await reverter('mundo_nao_ativo', 'verificar');   // 5. verificar
      try{ if(D.registrarEntrada) D.registrarEntrada(destino); }catch(_){}               // melhor esforço (não fatal)
      ev('tr:fim', { para:destino }); return { ok:true, fase:'fim', motivo:'ok', chunks:lista.length };
    }catch(e){ return await reverter(String(e && e.message || e), 'excecao'); }
    finally{ emTransicao = false; if(coberto){ try{ D.cobertura(false); }catch(_){} } }
  }
  return { definirCarregador:definirCarregador, ir:function(id, opt){ return viajar(id, opt, false).then(function(r){ ultima = r; return r; }); }, voltar:function(opt){ return viajar(D.hubId || 'MUNDO_HUB', opt, true).then(function(r){ ultima = r; return r; }); },
    estado:function(){ return emTransicao ? 'em_transicao' : 'ocioso'; }, historico:function(){ return hist.slice(); }, diagnostico:function(){ return { versao:'KR-E05', estado:emTransicao ? 'em_transicao' : 'ocioso', carregadores:Array.from(carregadores.keys()), ultima:ultima, historico:hist.slice(-8) }; } };
}
//<<< FIM DO TRECHO ORIGINAL 18

export { uniformsCeu, geometriaCeu, materialCeu, domeCeu, gerarTexturaGrama, gerarTexturaCobblestone, TAMANHO_MAPA, COORDS_PORTAIS, suave, ruidoTerreno, HUB_MONTANHA_CFG, hubMontanhaAlturaEnv, _hubMontanhaRug, _hubCorMista, hubMontanhaGerarDados, hubMontanhaEmpurrar, HUB_MONTANHA, OBSTACULOS_VEGETACAO_POR_CHUNK, ARVORES_CHUNK_POR_CHUNK, OBSTACULOS_ALDEIA_POR_CHUNK, geoRochaDesertoA, geoRochaDesertoB, matRochaDeserto, matRochaDesertoClaro, geoPedraSoltaDeserto, matPedraSoltaDeserto, _matriz248, _quat248, _euler248, _vec248, _escalaVec248, geoFossil, matFossil, geoTroncoCacto, geoBracoCacto, matCacto, geoArbustoSeco, matArbustoSeco, criarCactoDeserto, criarFormacaoRochosaDeserto, RAIO_PATRULHA_VERME, RAIO_DETECCAO_BASE_VERME, RAIO_ATAQUE_VERME, HP_VERME_NORMAL, HP_VERME_GIGANTE, ESCALA_VERME_NORMAL, ESCALA_VERME_GIGANTE, FATOR_TAMANHO_VERME, CHANCE_VERME_GIGANTE, PROB_TERRITORIO_VERME_POR_CHUNK, CHANCE_SEGUNDO_VERME_POR_CHUNK, TEMPO_DESCANSO_MIN_VERME, TEMPO_DESCANSO_MAX_VERME, RAIO_MAX_ATIVO_VERME, RAIO_TICK_LENTO_VERME, ANGULO_REARING_VERME, TEMPO_AMEACA_VERME, TEMPO_AMEACA_VERME_GIGANTE, TEMPO_AGARRAR_NPC_VERME, TEMPO_ENGOLIR_NPC_VERME, DISTANCIA_EMERGENCIA_VERME, PONTO_LOCAL_CABECA_VERME, obterPosMundoCabecaVerme, VIBRACAO, LOOT_VERME_AREIA, NOMES_ABORIGENES, FALAS_ABORIGENES, hashChunkAldeia, ESCALA_OCA_EXTRA, criarModeloConstrucaoNpc, _cacheMateriaisIndio, obterMateriaisIndio, PALETAS_INDIO, PROFUNDIDADE_MAXIMA_POCO_VOXEL, TIPOS_BLOCO_VOXEL, TIPOS_BLOCO_VOXEL_POR_ID, TIPOS_BLOCO_VOXEL_POR_DROP_ID, CAMADAS_PROFUNDIDADE_VOXEL, PROB_MINERIO_POR_VOXEL, obterCamadaProfundidadeVoxel, hashDeterministicoVoxel, chaveChunkVoxel, CS_VERSAO_GRAFO, CS_OBJETIVOS, CS_MODULOS_DESAFIO, CS_TIPOS_BOLSAO, CS_MIN_TUNEL, CS_TUNEL_BASE, CS_ALCANCE_OXIGENIO, CS_MARGEM_SUPERFICIE, CS_MAX_TENTATIVAS_GRAFO, CS_PREFIXO_IDENTIDADE, CS_LAYOUT_ESTRUTURA, CS_ESCALA_HUB_ATIVA, CS_ESCALA_HUB_FATOR, CS_ESCALA_HUB_ALTURA, CS_EXTRAS_HUB, _csAresta, _csIntervalo, validarDadosSubmersaCS, _csGCorGrad, _csGParte, _csGLeque, _csGJuntar, _csGEsfera, _csGOlho, _csGBochecha, _csGBolinha, _csConstruirGeoLanternaCS, _csConstruirGeoCristalCS, _csCalotaCS, _csOlhoRealEngCS, CS_CRIATURAS_INFO, CS_CRIATURAS_ORCAMENTO_PERIGO, CS_CRIATURAS_MAX_PERIGO, CS_CRIATURAS_VIES_AFINIDADE, CS_CRIATURAS_PENAL_REPETIR, CS_CRIATURAS_VIES_MODULO, CS_CRIATURAS_TEMP_PADRAO, _csEhPerigosaCriaturaCS, _csPesoCriaturaCS, OC_ZONAS, zonaDeProfundidadeOC, OC_REGIOES, OC_REGIAO_IDS, OC_ESPECIES, OC_MINIBOSS, OC_FLORA_POR_REGIAO, OC_ESTRUTURAS_POR_REGIAO, OC_GEOLOGIAS, OC_CELULA, KR_descartarProfundo, KR_criarEscopo, KR_criarCiclo, KR_criarMotor, KR_testarMotor, KR_E3_DOURADO, KR_criarPersistencia, KR_testarPersistencia, KR_SAVE_CHAVE, KR_criarTransicao };
concluir('lote-folha-01', __t0);
