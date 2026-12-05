import fs from 'fs'; import { createRequire } from 'module';
const require = createRequire((process.env.ACORN_DIR || (process.cwd() + '/node_modules')) + '/');
const acorn = require('acorn');
let walk = null; try { walk = require('acorn-walk'); } catch(e) {}
const arq = process.argv[2], tipo = process.argv[3] || 'classic';
const src = fs.readFileSync(arq, 'utf8');
const t0 = Date.now();
const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: tipo === 'module' ? 'module' : 'script', locations: false, allowAwaitOutsideFunction: true, allowHashBang: true });
const linhaDe = (() => { const q = [0]; for (let i = 0; i < src.length; i++) if (src.charCodeAt(i) === 10) q.push(i + 1); return pos => { let a = 0, b = q.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (q[m] <= pos) a = m; else b = m - 1; } return a + 1; }; })();
const sims = [], janela = [];
function padroes(p, acc) { if (!p) return; if (p.type === 'Identifier') acc.push(p.name); else if (p.type === 'ObjectPattern') p.properties.forEach(x => padroes(x.value || x.argument, acc)); else if (p.type === 'ArrayPattern') p.elements.forEach(x => padroes(x, acc)); else if (p.type === 'RestElement') padroes(p.argument, acc); else if (p.type === 'AssignmentPattern') padroes(p.left, acc); }
function topo(n) {
  if (n.type === 'ExportNamedDeclaration' && n.declaration) n = n.declaration;
  if (n.type === 'FunctionDeclaration') sims.push({ nome: n.id.name, tipo: n.async ? 'async function' : (n.generator ? 'function*' : 'function'), linha: linhaDe(n.start), tam: n.end - n.start, params: n.params.length });
  else if (n.type === 'ClassDeclaration') sims.push({ nome: n.id.name, tipo: 'class', linha: linhaDe(n.start), tam: n.end - n.start });
  else if (n.type === 'VariableDeclaration') n.declarations.forEach(d => { const ns = []; padroes(d.id, ns); const init = d.init; const k = init && /Function/.test(init.type) ? 'função (' + n.kind + ')' : n.kind; ns.forEach(nome => sims.push({ nome, tipo: k, linha: linhaDe(d.start), tam: d.end - d.start })); });
  else if (n.type === 'ExpressionStatement') {
    const e = n.expression;
    const alvo = x => x && x.type === 'MemberExpression' && x.object.type === 'Identifier' && (x.object.name === 'window' || x.object.name === 'globalThis') && (x.computed ? (x.property.type === 'Literal' ? x.property.value : null) : x.property.name);
    if (e.type === 'AssignmentExpression') { const nm = alvo(e.left); if (nm) janela.push({ nome: nm, linha: linhaDe(n.start), tam: n.end - n.start }); }
  } else if (n.type === 'IfStatement' || n.type === 'TryStatement' || n.type === 'BlockStatement') { /* ignorado: só nível superior literal */ }
}
ast.body.forEach(topo);
// referências: identificadores usados no bloco (para ligar blocos entre si)
const usados = new Set();
const alvoW = x => x && x.type === 'MemberExpression' && x.object.type === 'Identifier' && (x.object.name === 'window' || x.object.name === 'globalThis') && (x.computed ? (x.property.type === 'Literal' ? String(x.property.value) : null) : x.property.name);
const janelaProf = new Map(); const iife = ast.body.filter(n => n.type === 'ExpressionStatement' && n.expression.type === 'CallExpression' && /Function/.test(n.expression.callee.type)).length;
if (walk) walk.full(ast, n => { if (n.type === 'Identifier') usados.add(n.name); if (n.type === 'AssignmentExpression') { const nm = alvoW(n.left); if (nm && !janelaProf.has(nm)) janelaProf.set(nm, linhaDe(n.start)); } });
console.log(JSON.stringify({ arquivo: arq, caracteres: src.length, ms: Date.now() - t0, instrucoes_topo: ast.body.length, iife_topo: iife, janela_qualquer_nivel: [...janelaProf].map(([nome, linha]) => ({ nome, linha })), simbolos: sims, janela, usados: [...usados] }));
