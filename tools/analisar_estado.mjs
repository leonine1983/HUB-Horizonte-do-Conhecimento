// Etapa 6 (estado): acha `let` de topo PUROS (inicializador literal / [] / {} / new Map|Set() sem args / null) e SEGUROS para virar módulo com setters:
// nunca sombreados, sem ++/--, sem desestruturação, sem for-in/of, sem atribuição lógica (||= &&= ??=), sem atribuição aninhada.
// Uso: ACORN_DIR=... node tools/analisar_estado.mjs <principal.js> [saida.json]
import fs from 'node:fs'; import { createRequire } from 'node:module';
const req = createRequire(process.env.ACORN_DIR + '/x.js'); const acorn = req('acorn'); const walk = req('acorn-walk');
const src = fs.readFileSync(process.argv[2], 'utf8'); const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'module' });
const pad = (p, o = []) => { if (!p) return o; if (p.type === 'Identifier') o.push(p.name); else if (p.type === 'ObjectPattern') p.properties.forEach(q => pad(q.value || q.argument, o)); else if (p.type === 'ArrayPattern') p.elements.forEach(q => pad(q, o)); else if (p.type === 'AssignmentPattern') pad(p.left, o); else if (p.type === 'RestElement') pad(p.argument, o); return o; };
const puro = (e) => !e || e.type === 'Literal' || (e.type === 'ArrayExpression' && !e.elements.length) || (e.type === 'ObjectExpression' && !e.properties.length) || (e.type === 'NewExpression' && e.callee.type === 'Identifier' && ['Map', 'Set'].includes(e.callee.name) && !e.arguments.length) || (e.type === 'UnaryExpression' && ['-', '!'].includes(e.operator) && e.argument.type === 'Literal');
const cand = new Map();  // nome -> {stmt}
ast.body.forEach((n, i) => { if (n.type === 'VariableDeclaration' && n.kind === 'let' && n.declarations.every(d => d.id.type === 'Identifier' && puro(d.init))) n.declarations.forEach(d => cand.set(d.id.name, { i, start: n.start, end: n.end, init: d.init ? src.slice(d.init.start, d.init.end) : null })); });
const ruins = new Map(); const ruim = (x, m) => { if (cand.has(x)) { if (!ruins.has(x)) ruins.set(x, []); ruins.get(x).push(m); } };
const COMP = new Set(['+=', '-=', '*=', '/=', '%=', '**=', '<<=', '>>=', '>>>=', '&=', '|=', '^=']); const sites = []; const sitios = new Map();
walk.full(ast, n => { const b = [];
  if (n.type === 'FunctionDeclaration' || n.type === 'FunctionExpression' || n.type === 'ArrowFunctionExpression') { if (n.id) b.push(n.id.name); n.params.forEach(p => pad(p, b)); }
  else if (n.type === 'VariableDeclarator' && !(ast.body.some(t => t.declarations && t.declarations.includes(n)))) pad(n.id, b);
  else if (n.type === 'CatchClause') pad(n.param, b); else if (n.type === 'ClassDeclaration' && n.id) b.push(n.id.name);
  b.forEach(x => ruim(x, 'sombreado'));
  if (n.type === 'AssignmentExpression') { if (n.left.type === 'Identifier') { if (n.operator === '=' || COMP.has(n.operator)) { sites.push(n); sitios.set(n.left.name, (sitios.get(n.left.name) || 0) + 1); } else ruim(n.left.name, 'logica'); } else pad(n.left).forEach(x => ruim(x, 'destructuring')); }
  if (n.type === 'UpdateExpression' && n.argument.type === 'Identifier') ruim(n.argument.name, 'update');
  if ((n.type === 'ForInStatement' || n.type === 'ForOfStatement') && n.left.type === 'Identifier') ruim(n.left.name, 'forin');
  if ((n.type === 'ForInStatement' || n.type === 'ForOfStatement') && n.left.type === 'VariableDeclaration') n.left.declarations.forEach(d => pad(d.id).forEach(x => ruim(x, 'sombreado'))); });
sites.sort((a, b) => a.start - b.start); for (let i = 1; i < sites.length; i++) if (sites[i].start < sites[i - 1].end) { ruim(sites[i].left.name, 'aninhada'); if (sites[i - 1].left.type === 'Identifier') ruim(sites[i - 1].left.name, 'aninhada'); }
// um statement com vários declaradores só entra se TODOS forem seguros
const seguros = new Set([...cand.keys()].filter(x => !ruins.has(x)));
for (const [nome, c] of cand) if (seguros.has(nome)) { const irmaos = [...cand].filter(([k, v]) => v.i === c.i).map(([k]) => k); if (!irmaos.every(k => seguros.has(k))) seguros.delete(nome); }
const motivos = {}; for (const [k, v] of ruins) for (const m of new Set(v)) motivos[m] = (motivos[m] || 0) + 1;
const lista = [...seguros].map(n => ({ nome: n, ...cand.get(n), sites: sitios.get(n) || 0 }));
console.log('candidatos puros:', cand.size, 'seguros:', seguros.size, 'motivos de exclusão:', JSON.stringify(motivos), 'sites a reescrever:', lista.reduce((s, x) => s + x.sites, 0));
if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(lista.map(({ nome, i, sites }) => ({ nome, i, sites }))));
