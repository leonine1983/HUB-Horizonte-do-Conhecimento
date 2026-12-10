// Gera static/portal/js/imersivo/modelos-jogo.js com os construtores de modelos 3D copiados do jogo.
// O jogo original é apenas LIDO (continua imutável). Uso: ACORN_DIR=<dir>/node_modules node tools/gerar_modelos_portal.js
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const req = (m) => require(process.env.ACORN_DIR ? path.join(process.env.ACORN_DIR, m) : m);
const acorn = req('acorn');
const walk = req('acorn-walk');

const RAIZ = path.resolve(__dirname, '..');
const ORIGEM = path.join(RAIZ, 'jogo_original/HUB_ECO_E33_leve.html');
const SAIDA = path.join(RAIZ, 'static/portal/js/imersivo/modelos-jogo.js');

const RAIZES = [
  'hubChefeCriarMalhaFlorido', 'hubChefeCriarMalhaGVentos', 'hubChefeCriarMalhaGRaizes',
  'criarMalhaMinibossOC', 'criarModeloGuardiaoCS', 'criarModeloDragao', 'criarObscuron',
  'criarModeloLumi', 'hubCaAurora', '_ECOS_BUILD', '_ecosCtx', '_ecosFinalizar', '_SC_PARTES',
  'hubLojaMusguito', 'criarModeloPlantaCarnivora', 'construirModeloLobo', 'construirRigJacare', 'CORES_JACARE',
  'criarModeloSerpenteCS', 'montarMalhaCriaturaOC', 'OC_CRIATURA_PECAS', 'FabricaYora',
];
// Dependências do mundo do jogo que o portal substitui (posição no mapa, placa com o nome).
const SUBSTITUTOS = {
  BASE_Y_NUVEM_CASTELO: 'const BASE_Y_NUVEM_CASTELO = 0;',
  grupoNuvemCastelo: 'const grupoNuvemCastelo = { add() {} };',
  criarSpriteTexto: 'const criarSpriteTexto = () => new THREE.Object3D();',
  cena: 'const cena = { add() {} };',
  camera: 'const camera = new THREE.PerspectiveCamera();',
};

const bruto = fs.readFileSync(ORIGEM, 'utf8');
// Comentários HTML citam <script>: removidos antes de localizar os blocos.
const html = bruto.replace(/<!--(?:(?!<script)[\s\S])*?-->/g, '');
const decl = new Map();
[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)].forEach((m, bloco) => {
  if (/json|text\/plain|importmap/.test(m[1])) return;
  let ast;
  try { ast = acorn.parse(m[2], { ecmaVersion: 'latest', sourceType: /module/.test(m[1]) ? 'module' : 'script' }); } catch { return; }
  for (const n of ast.body) {
    const add = (nome) => { if (!decl.has(nome)) decl.set(nome, { n, src: m[2].slice(n.start, n.end), ordem: bloco * 1e9 + n.start }); };
    if (n.type === 'FunctionDeclaration' || n.type === 'ClassDeclaration') add(n.id.name);
    else if (n.type === 'VariableDeclaration') n.declarations.forEach((d) => d.id.type === 'Identifier' && add(d.id.name));
  }
});

function referencias(no) {
  const usados = new Set();
  walk.fullAncestor(no, (x, _, anc) => {
    if (x.type !== 'Identifier') return;
    const pai = anc[anc.length - 2];
    if (pai && pai.type === 'MemberExpression' && pai.property === x && !pai.computed) return;
    if (pai && pai.type === 'Property' && pai.key === x && pai.value !== x) return;
    usados.add(x.name);
  });
  return usados;
}

const fecho = new Set();
const fila = [...RAIZES];
while (fila.length) {
  const nome = fila.pop();
  if (fecho.has(nome) || SUBSTITUTOS[nome] || nome === 'THREE') continue;
  if (!decl.has(nome)) { if (RAIZES.includes(nome)) throw new Error('construtor não encontrado: ' + nome); continue; }
  fecho.add(nome);
  fila.push(...referencias(decl.get(nome).n));
}
if (fecho.size > 220) throw new Error('fecho grande demais (' + fecho.size + '): revisar SUBSTITUTOS');

const blocos = new Map();   // uma declaração `const a=…, b=…` entra uma vez só
[...fecho].map((k) => decl.get(k)).sort((a, b) => a.ordem - b.ordem).forEach((d) => blocos.set(d.ordem, d.src));
const sha = crypto.createHash('sha256').update(fs.readFileSync(ORIGEM)).digest('hex');
fs.writeFileSync(SAIDA, `// GERADO por tools/gerar_modelos_portal.js — não editar à mão.
// Origem: jogo_original/HUB_ECO_E33_leve.html (sha256 ${sha})
/* eslint-disable */
export function criarModelos(THREE) {
${Object.values(SUBSTITUTOS).join('\n')}

${[...blocos.values()].join('\n\n')}

return { ${RAIZES.join(', ')} };
}
`);
console.log(`${path.relative(RAIZ, SAIDA)}: ${fecho.size} declarações, ${(fs.statSync(SAIDA).size / 1024).toFixed(1)} KB`);
