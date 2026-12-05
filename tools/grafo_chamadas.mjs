import fs from 'fs'; import { createRequire } from 'module';
const require = createRequire((process.env.ACORN_DIR || (process.cwd() + '/node_modules')) + '/');
const acorn = require('acorn'), walk = require('acorn-walk');
const src = fs.readFileSync(process.argv[2], 'utf8');
const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'module', allowAwaitOutsideFunction: true });
const pad = (p, a) => { if (!p) return; if (p.type === 'Identifier') a.push(p.name); else if (p.type === 'ObjectPattern') p.properties.forEach(x => pad(x.value || x.argument, a)); else if (p.type === 'ArrayPattern') p.elements.forEach(x => pad(x, a)); else if (p.type === 'RestElement') pad(p.argument, a); else if (p.type === 'AssignmentPattern') pad(p.left, a); };
const unidades = []; // {nomes:[...], no, tipo, tam}
for (let n of ast.body) {
  if (n.type === 'ExportNamedDeclaration' && n.declaration) n = n.declaration;
  if (n.type === 'FunctionDeclaration') unidades.push({ nomes: [n.id.name], no: n, tipo: 'function', tam: n.end - n.start });
  else if (n.type === 'ClassDeclaration') unidades.push({ nomes: [n.id.name], no: n, tipo: 'class', tam: n.end - n.start });
  else if (n.type === 'VariableDeclaration') n.declarations.forEach(d => { const a = []; pad(d.id, a); unidades.push({ nomes: a, no: d.init || d, tipo: d.init && /Function/.test(d.init.type) ? 'function' : n.kind, tam: d.end - d.start, big: d.init && d.init.type === 'Literal' }); });
}
const dono = new Map(); unidades.forEach((u, i) => u.nomes.forEach(nm => { if (!dono.has(nm)) dono.set(nm, i); }));
const arestas = unidades.map((u, i) => { const s = new Set(); if (!u.big) walk.full(u.no, x => { if (x.type === 'Identifier') { const j = dono.get(x.name); if (j !== undefined && j !== i) s.add(j); } }); return [...s]; });
console.log(JSON.stringify({ unidades: unidades.map(u => ({ n: u.nomes, t: u.tipo, tam: u.tam })), arestas }));
