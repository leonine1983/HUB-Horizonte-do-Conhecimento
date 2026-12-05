// Acha, no modulo-principal.js atual, lotes CONTÍGUOS de declarações de nível superior (function / const)
// "fechadas": só usam nomes do próprio lote, `THREE` ou globais do navegador. Limite superior (sem escopo).
// Uso: ACORN_DIR=... node tools/lotes_folha.mjs [principal.js] [saida.json] [minimoBytes]
import fs from 'node:fs'; import { createRequire } from 'node:module';
const req = createRequire(process.env.ACORN_DIR + '/x.js'); const acorn = req('acorn'); const walk = req('acorn-walk');
const arq = process.argv[2] || 'static/jogo/js/modulo-principal.js', saida = process.argv[3] || '/tmp/lotes.json', minB = +(process.argv[4] || 4000);
const src = fs.readFileSync(arq, 'utf8');
const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'module', allowHashBang: true });
const decl = (n) => n.type === 'FunctionDeclaration' ? [n.id.name] :
  (n.type === 'VariableDeclaration' ? n.declarations.flatMap(d => d.id.type === 'Identifier' ? [d.id.name] : ['<destruct>']) : []);
const todos = new Set(); const importados = new Set();
for (const n of ast.body) { if (n.type === 'ImportDeclaration') n.specifiers.forEach(s => importados.add(s.local.name)); else decl(n).forEach(x => todos.add(x)); }
const usos = (n) => { const s = new Set();
  walk.ancestor(n, { Identifier(nd, _st, anc) { const p = anc[anc.length - 2];
    if (p && p.type === 'MemberExpression' && p.property === nd && !p.computed) return;
    if (p && p.type === 'Property' && p.key === nd && !p.computed && !p.shorthand) return;
    if (p && (p.type === 'MethodDefinition' || p.type === 'PropertyDefinition') && p.key === nd && !p.computed) return;
    s.add(nd.name); } }); return s; };
const info = ast.body.map((n, i) => {
  const ok = n.type === 'FunctionDeclaration' ? !n.async || true : (n.type === 'VariableDeclaration' && n.kind === 'const' && !decl(n).includes('<destruct>'));
  return { i, n, ok: !!ok, nomes: ok ? decl(n) : [], usos: ok ? usos(n) : new Set() }; });
let S = new Set(info.filter(x => x.ok).map(x => x.i));
const runsDe = (S) => { const r = []; let cur = []; for (const x of info) { if (S.has(x.i)) cur.push(x.i); else if (cur.length) { r.push(cur); cur = []; } } if (cur.length) r.push(cur); return r; };
for (let it = 0; it < 200; it++) { let mudou = false;
  for (const run of runsDe(S)) { const nomes = new Set(run.flatMap(i => info[i].nomes));
    for (const i of run) { for (const u of info[i].usos) { if (u === 'THREE') continue;
      if ((todos.has(u) || importados.has(u)) && !nomes.has(u)) { S.delete(i); mudou = true; break; } } } }
  if (!mudou) break; }
const lotes = runsDe(S).map(run => { const a = info[run[0]].n, b = info[run[run.length - 1]].n; const bytes = b.end - a.start;
  const nomes = run.flatMap(i => info[i].nomes); const th = run.some(i => info[i].usos.has('THREE'));
  const usaImportado = [...new Set(run.flatMap(i => [...info[i].usos].filter(u => importados.has(u) && u !== 'THREE')))];
  return { primeiro: run[0], ultimo: run[run.length - 1], ini: a.start, fim: b.end, bytes, qtd: run.length, nomes, usaTHREE: th, funcoes: run.filter(i => info[i].n.type === 'FunctionDeclaration').length }; })
  .filter(l => l.bytes >= minB).sort((x, y) => y.bytes - x.bytes);
fs.writeFileSync(saida, JSON.stringify({ total: ast.body.length, lotes }, null, 0));
const tot = lotes.reduce((a, l) => a + l.bytes, 0);
console.log('lotes>=' + minB + 'B:', lotes.length, 'soma:', tot, 'B (' + (100 * tot / src.length).toFixed(1) + '% do principal)');
for (const l of lotes.slice(0, 12)) console.log(l.bytes, 'B', l.qtd, 'decl', l.funcoes, 'fn', l.usaTHREE ? 'THREE' : '', l.nomes.slice(0, 3).join(','));
