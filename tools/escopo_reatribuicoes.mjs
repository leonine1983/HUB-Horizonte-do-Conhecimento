// Reatribuições REAIS (com resolução de escopo) a nomes de nível superior do módulo.
// Uso: ACORN_DIR=<node_modules> node tools/escopo_reatribuicoes.mjs <modulo.js> nome1 nome2 ...
import fs from 'fs'; import { createRequire } from 'module';
const require = createRequire((process.env.ACORN_DIR || (process.cwd() + '/node_modules')) + '/'); const acorn = require('acorn'), walk = require('acorn-walk');
const src = fs.readFileSync(process.argv[2], 'utf8');
const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'module', allowAwaitOutsideFunction: true, locations: true });
const ALVOS = new Set(process.argv.slice(3));
const pad = (p, a) => { if (!p) return; if (p.type === 'Identifier') a.add(p.name); else if (p.type === 'ObjectPattern') p.properties.forEach(x => pad(x.value || x.argument, a)); else if (p.type === 'ArrayPattern') p.elements.forEach(x => pad(x, a)); else if (p.type === 'RestElement') pad(p.argument, a); else if (p.type === 'AssignmentPattern') pad(p.left, a); };
const ehFuncao = n => n.type === 'FunctionDeclaration' || n.type === 'FunctionExpression' || n.type === 'ArrowFunctionExpression';
// var + function-decl hoisting: nomes `var` dentro de uma função (sem entrar em funções aninhadas)
function coletarVar(n, out, raiz) {
  if (!n || typeof n.type !== 'string') return;
  if (n !== raiz && ehFuncao(n)) { if (n.type === 'FunctionDeclaration') { /* nome é do bloco que a contém */ } return; }
  if (n.type === 'VariableDeclaration' && n.kind === 'var') n.declarations.forEach(d => pad(d.id, out));
  for (const k in n) { if (k === 'type' || k === 'loc' || k === 'start' || k === 'end') continue; const v = n[k]; if (Array.isArray(v)) v.forEach(x => x && typeof x.type === 'string' && coletarVar(x, out, raiz)); else if (v && typeof v.type === 'string') coletarVar(v, out, raiz); }
}
const cacheFn = new Map(), cacheBl = new Map();
function nomesFuncao(f) { if (cacheFn.has(f)) return cacheFn.get(f); const s = new Set(); f.params.forEach(p => pad(p, s)); if (f.type === 'FunctionExpression' && f.id) s.add(f.id.name); s.add('arguments'); if (f.body.type === 'BlockStatement') coletarVar(f.body, s, f); cacheFn.set(f, s); return s; }
function nomesLexicos(corpo) { const s = new Set(); for (const st of corpo) { if (st.type === 'VariableDeclaration' && st.kind !== 'var') st.declarations.forEach(d => pad(d.id, s)); else if (st.type === 'ClassDeclaration' || st.type === 'FunctionDeclaration') s.add(st.id.name); } return s; }
function nomesBloco(n) {
  if (cacheBl.has(n)) return cacheBl.get(n); const s = new Set();
  if (n.type === 'BlockStatement' || n.type === 'StaticBlock') nomesLexicos(n.body).forEach(x => s.add(x));
  else if (n.type === 'SwitchStatement') n.cases.forEach(c => nomesLexicos(c.consequent).forEach(x => s.add(x)));
  else if (n.type === 'ForStatement') { if (n.init && n.init.type === 'VariableDeclaration' && n.init.kind !== 'var') n.init.declarations.forEach(d => pad(d.id, s)); }
  else if (n.type === 'ForInStatement' || n.type === 'ForOfStatement') { if (n.left.type === 'VariableDeclaration' && n.left.kind !== 'var') n.left.declarations.forEach(d => pad(d.id, s)); }
  else if (n.type === 'CatchClause') pad(n.param, s);
  cacheBl.set(n, s); return s;
}
function sombreado(nome, anc) { // anc: do Program ao nó; procura declaração em escopo NÃO-módulo
  for (let i = anc.length - 2; i >= 1; i--) { const a = anc[i];
    if (ehFuncao(a)) { if (nomesFuncao(a).has(nome)) return true; }
    else if (a.type === 'BlockStatement' || a.type === 'StaticBlock' || a.type === 'SwitchStatement' || a.type === 'ForStatement' || a.type === 'ForInStatement' || a.type === 'ForOfStatement' || a.type === 'CatchClause') { if (nomesBloco(a).has(nome)) return true; }
    else if (a.type === 'ClassExpression' || a.type === 'ClassDeclaration') { if (a.id && a.id.name === nome && a.type === 'ClassExpression') return true; }
  }
  return false;
}
const res = {}; const ALVOSARR = [...ALVOS];
function reg(nome, n, tipo, anc) { if (!ALVOS.has(nome) || sombreado(nome, anc)) return; (res[nome] ||= []).push({ linha: n.loc.start.line, tipo }); }
function alvosPadrao(p, f) { const s = new Set(); pad(p, s); s.forEach(f); }
walk.fullAncestor(ast, (n, _s, anc) => {
  if (n.type === 'AssignmentExpression') { if (n.left.type === 'Identifier') reg(n.left.name, n, n.operator, anc); else if (n.left.type !== 'MemberExpression') alvosPadrao(n.left, nm => reg(nm, n, 'desestruturação', anc)); }
  else if (n.type === 'UpdateExpression' && n.argument.type === 'Identifier') reg(n.argument.name, n, n.operator, anc);
  else if ((n.type === 'ForInStatement' || n.type === 'ForOfStatement') && n.left.type === 'Identifier') reg(n.left.name, n, 'for-in/of', anc);
});
// declarações de nível superior (para confirmar que existem no módulo)
const topo = new Set(); ast.body.forEach(st => { let x = st; if (x.type === 'VariableDeclaration') x.declarations.forEach(d => pad(d.id, topo)); else if (x.id) topo.add(x.id.name); });
console.log(JSON.stringify(Object.fromEntries(ALVOSARR.map(a => [a, { declarado_no_topo: topo.has(a), reatribuicoes_reais: (res[a] || []).length, onde: (res[a] || []).slice(0, 8) }])), null, 1));
