// Etapa 6 (Onda 1, folhas): planeja LOTES CONTÍGUOS de declarações de nível superior (function / const) fechadas
// no modulo-principal.js e grava âncoras verbatim (ini/fim/apos) em dados/lotes-onda1.json, que o gerador consome.
// Fechado = só usa nomes do próprio lote, `THREE` ou globais do navegador. Over-aproximação (sem escopo): só exclui a mais.
// Uso: ACORN_DIR=... node tools/planejar_lotes.mjs <principal_pre_lotes.js> [saida.json] [minimoBytes=3000] [alvoModuloBytes=110000] [deslocamentoNumeracao=0]
import fs from 'node:fs'; import { createRequire } from 'node:module';
const req = createRequire(process.env.ACORN_DIR + '/x.js'); const acorn = req('acorn'); const walk = req('acorn-walk');
const arq = process.argv[2], saida = process.argv[3] || 'dados/lotes-onda1.json', minB = +(process.argv[4] || 3000), alvo = +(process.argv[5] || 110000), desloca = +(process.argv[6] || 0);
const PERMITE_DEP = process.env.PERMITE_DEP === '1';  // 3ª passada: lotes podem importar de lotes já extraídos
const src = fs.readFileSync(arq, 'utf8');
const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'module' });
const pat = (p, o = []) => { if (!p) return o; if (p.type === 'Identifier') o.push(p.name); else if (p.type === 'ObjectPattern') p.properties.forEach(q => pat(q.value || q.argument, o));
  else if (p.type === 'ArrayPattern') p.elements.forEach(q => pat(q, o)); else if (p.type === 'AssignmentPattern') pat(p.left, o); else if (p.type === 'RestElement') pat(p.argument, o); return o; };
const decl = (n) => n.type === 'FunctionDeclaration' || n.type === 'ClassDeclaration' ? (n.id ? [n.id.name] : []) : (n.type === 'VariableDeclaration' ? n.declarations.flatMap(d => pat(d.id)) : []);
const todos = new Set(), importados = new Set(), extLote = new Map();  // extLote: nome -> módulo `lote-folha-NN` já extraído (importável por novos lotes)
for (const n of ast.body) { if (n.type === 'ImportDeclaration') { const m = /\.\/modulos\/(lote-folha-\d+)\.js$/.exec(n.source.value);
    n.specifiers.forEach(s => { importados.add(s.local.name); if (m && s.type === 'ImportSpecifier' && s.imported.name === s.local.name) extLote.set(s.local.name, m[1]); }); } else decl(n).forEach(x => todos.add(x)); }
const atribuidos = new Set();
walk.full(ast, (n) => { if (n.type === 'AssignmentExpression') pat(n.left).forEach(x => atribuidos.add(x)); if (n.type === 'UpdateExpression' && n.argument.type === 'Identifier') atribuidos.add(n.argument.name); });
const usos = (n) => { const s = new Set();  // fullAncestor: também enxerga o lado esquerdo de atribuições (`x = ...`), que o visitor `Identifier` do ancestor() não vê
  walk.fullAncestor(n, (nd, _st, anc) => { if (nd.type !== 'Identifier') return; const p = anc[anc.length - 2];
    if (p && p.type === 'MemberExpression' && p.property === nd && !p.computed) return;
    if (p && p.type === 'Property' && p.key === nd && !p.computed && !p.shorthand) return;
    if (p && (p.type === 'MethodDefinition' || p.type === 'PropertyDefinition') && p.key === nd && !p.computed) return;
    s.add(nd.name); }); return s; };
// Ordem de avaliação: um lote com dependência roda ANTES do corpo do principal. Um `const` cujo inicializador LÊ, na hora do carregamento
// (fora de corpos de função), um nome vindo de outro lote pode ver um objeto ainda não preenchido pelo principal (ex.: TEXTURAS_ROSTO_LUA['0_aberto'] -> undefined). Esses ficam no principal.
const usoNaInicializacao = (n) => { const s = new Set(); const v = { Function() {}, Identifier(nd) { s.add(nd.name); },
    MemberExpression(nd, st, c) { c(nd.object, st); if (nd.computed) c(nd.property, st); }, Property(nd, st, c) { if (nd.computed) c(nd.key, st); c(nd.value, st); },
    PropertyDefinition(nd, st, c) { if (nd.computed) c(nd.key, st); if (nd.value) c(nd.value, st); }, MethodDefinition() {} };
  walk.recursive(n, null, v); return s; };
const temLeituraTardia = (n) => n.type === 'VariableDeclaration' && [...usoNaInicializacao(n)].some(u => extLote.has(u));
const IIFE = process.env.IIFE === '1';
const LEITURAS_GLOBAIS = new Set(['window', 'document', 'localStorage', 'sessionStorage', 'globalThis', 'navigator', 'self', 'location']);
const ehIifeSeguro = (n) => { if (n.type !== 'ExpressionStatement' || n.expression.type !== 'CallExpression') return false;
  const c = n.expression; if (!['FunctionExpression', 'ArrowFunctionExpression'].includes(c.callee.type) || c.callee.async || c.callee.generator) return false;
  if (c.arguments.length !== 1 || src.slice(c.arguments[0].start, c.arguments[0].end).replace(/\s+/g, '') !== "typeofwindow!=='undefined'?window:globalThis") return false;
  if (c.callee.params.length !== 1 || c.callee.params[0].type !== 'Identifier') return false; const root = c.callee.params[0].name;
  const lidos = new Set(); const v = { Function() {}, Identifier(nd) { lidos.add(nd.name); }, MemberExpression(nd, st, cb) { cb(nd.object, st); if (nd.computed) cb(nd.property, st); }, Property(nd, st, cb) { if (nd.computed) cb(nd.key, st); cb(nd.value, st); } };
  (c.callee.body.type === 'BlockStatement' ? c.callee.body.body : [c.callee.body]).forEach(st => walk.recursive(st, null, v));
  return [...lidos].every(x => x === root || x === 'THREE' || !LEITURAS_GLOBAIS.has(x)) && ![...lidos].some(x => x !== root && (todos.has(x) || importados.has(x))); };
const info = ast.body.map((n, i) => {
  const iife = IIFE && ehIifeSeguro(n);  // IIFE=1: IIFE fechado cuja única leitura na carga é o parâmetro `root` e cujo argumento é `typeof window!=='undefined'?window:globalThis`
  const simples = iife || n.type === 'FunctionDeclaration' || (n.type === 'VariableDeclaration' && n.kind === 'const' && n.declarations.every(d => d.id.type === 'Identifier'));
  const nomes = simples && !iife ? decl(n) : [];
  const ok = simples && !nomes.some(x => atribuidos.has(x)) && !(PERMITE_DEP && temLeituraTardia(n));
  return { i, n, ok, nomes, usos: ok ? usos(n) : new Set() }; });
let S = new Set(info.filter(x => x.ok).map(x => x.i));
const runsDe = (S) => { const r = []; let cur = []; for (const x of info) { if (S.has(x.i)) cur.push(x.i); else if (cur.length) { r.push(cur); cur = []; } } if (cur.length) r.push(cur); return r; };
for (let it = 0; it < 500; it++) { let mudou = false;
  for (const run of runsDe(S)) { const nomes = new Set(run.flatMap(i => info[i].nomes));
    for (const i of run) { for (const u of info[i].usos) { if (u === 'THREE') continue;
      if (PERMITE_DEP && extLote.has(u)) continue;
      if ((todos.has(u) || importados.has(u)) && !nomes.has(u)) { S.delete(i); mudou = true; break; } } } }
  if (!mudou) break; }
const conta = (t) => { let c = 0, p = 0; while ((p = src.indexOf(t, p)) >= 0) { c++; p += 1; if (c > 1) break; } return c; };
const unicoPrefixo = (a, b) => { for (let k = Math.min(100, b - a); ; k = Math.min(k * 2, b - a)) { const t = src.slice(a, a + k); if (conta(t) === 1) return t; if (k >= b - a) return null; } };
const unicoSufixo = (a, b) => { for (let k = Math.min(100, b - a); ; k = Math.min(k * 2, b - a)) { const t = src.slice(b - k, b); if (conta(t) === 1) return t; if (k >= b - a) return null; } };
const unicoApos = (b) => { for (let k = 80; k <= 600; k += 40) { const t = src.slice(b, b + k); if (t.length < k) return null; if (conta(t) === 1) return t; } return null; };
let descartados = 0; const lotes = [];
for (const run of runsDe(S)) { const a = info[run[0]].n, z = info[run[run.length - 1]].n; let fimTxt = z.end; if (src[fimTxt] === '\n') fimTxt++;
  const bytes = fimTxt - a.start; if (bytes < minB) continue;
  const ini = unicoPrefixo(a.start, fimTxt), fim = unicoSufixo(a.start, fimTxt), apos = unicoApos(fimTxt);
  if (!ini || !fim || !apos) { descartados++; continue; }
  const nomesRun = new Set(run.flatMap(i => info[i].nomes)); const deps = {};
  if (PERMITE_DEP) for (const i of run) for (const u of info[i].usos) if (extLote.has(u) && !nomesRun.has(u)) (deps[extLote.get(u)] ||= new Set()).add(u);
  lotes.push({ pos: a.start, bytes, qtd: run.length, nomes: run.flatMap(i => info[i].nomes), usaTHREE: run.some(i => info[i].usos.has('THREE')), deps, ini, fim, apos }); }
lotes.sort((x, y) => x.pos - y.pos);
const modulos = []; let cur = null;
for (const l of lotes) { if (!cur || cur.bytes + l.bytes > alvo) { cur = { nome: 'lote-folha-' + String(desloca + modulos.length + 1).padStart(2, '0'), bytes: 0, usaTHREE: false, deps: {}, pecas: [] }; modulos.push(cur); }
  for (const [m, ns] of Object.entries(l.deps)) { cur.deps[m] ||= []; for (const n of ns) if (!cur.deps[m].includes(n)) cur.deps[m].push(n); }
  cur.bytes += l.bytes; cur.usaTHREE ||= l.usaTHREE; cur.pecas.push({ ini: l.ini, fim: l.fim, apos: l.apos, nomes: l.nomes, bytes: l.bytes }); }
fs.writeFileSync(saida, JSON.stringify({ origem_bytes: src.length, minimo_bytes: minB, descartados, modulos }, null, 1));
const tot = lotes.reduce((s, l) => s + l.bytes, 0);
console.log('lotes:', lotes.length, 'descartados(âncora):', descartados, 'modulos:', modulos.length, 'soma:', tot, 'B =', (100 * tot / src.length).toFixed(1) + '% do principal');
console.log(modulos.map(m => m.nome + ':' + m.pecas.length + 'p/' + Math.round(m.bytes / 1024) + 'KB' + (m.usaTHREE ? '/THREE' : '')).join('  '));
