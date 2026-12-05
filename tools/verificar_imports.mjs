// Etapa 6: verificação estática dos cortes da Onda 1 (a paridade em Chromium só cobre o caminho de carga).
// (1) todo nome exportado por js/modulos/*.js que o módulo principal usa precisa estar importado por ele;
// (2) nenhum módulo extraído pode usar um nome declarado no nível superior do principal (dependência invertida);
// (3) nenhum módulo extraído usa o nome exportado por outro sem importá-lo.
// Uso: ACORN_DIR=<node_modules> node tools/verificar_imports.mjs [pasta_js=static/jogo/js]
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const require = createRequire((process.env.ACORN_DIR || (process.cwd() + '/node_modules')) + '/'); const acorn = require('acorn'), walk = require('acorn-walk');
const raiz = process.argv[2] || 'static/jogo/js'; const parse = f => acorn.parse(fs.readFileSync(f, 'utf8'), { ecmaVersion: 'latest', sourceType: 'module', allowAwaitOutsideFunction: true });
const ids = (ast) => { const s = new Set(); walk.fullAncestor(ast, (n, _st, anc) => { if (n.type !== 'Identifier') return; const p = anc[anc.length - 2];
  if (p && p.type === 'MemberExpression' && p.property === n && !p.computed) return; if (p && p.type === 'Property' && p.key === n && !p.computed && !p.shorthand) return;
  if (p && (p.type === 'ImportSpecifier' || p.type === 'ExportSpecifier')) return; s.add(n.name); }); return s; };
const topo = ast => { const s = new Set(); const pad = (x) => { if (!x) return; if (x.type === 'Identifier') s.add(x.name); else if (x.type === 'ObjectPattern') x.properties.forEach(q => pad(q.value || q.argument)); else if (x.type === 'ArrayPattern') x.elements.forEach(pad); };
  ast.body.forEach(st => { if (st.type === 'VariableDeclaration') st.declarations.forEach(d => pad(d.id)); else if (st.id && (st.type === 'FunctionDeclaration' || st.type === 'ClassDeclaration')) s.add(st.id.name); }); return s; };
const importados = ast => { const s = new Set(); ast.body.forEach(st => { if (st.type === 'ImportDeclaration') st.specifiers.forEach(x => s.add(x.local.name)); }); return s; };
const exportados = ast => { const s = new Set(); ast.body.forEach(st => { if (st.type === 'ExportNamedDeclaration') { if (st.declaration) { (st.declaration.declarations || [st.declaration]).forEach(d => d.id && s.add(d.id.name)); } st.specifiers.forEach(x => s.add(x.exported.name)); } }); return s; };
const pasta = path.join(raiz, 'modulos'); const mods = fs.existsSync(pasta) ? fs.readdirSync(pasta).filter(f => f.endsWith('.js')) : [];
const principal = parse(path.join(raiz, 'modulo-principal.js')); const idsP = ids(principal), impP = importados(principal), declP = topo(principal);
const erros = []; const exp = new Map();
for (const f of mods) { const a = parse(path.join(pasta, f)); exp.set(f, { ast: a, exports: exportados(a), imports: importados(a), ids: ids(a), decl: topo(a) }); }
for (const [f, m] of exp) { for (const n of m.exports) { if (idsP.has(n) && !impP.has(n) && !declP.has(n)) erros.push(`principal usa '${n}' (de ${f}) sem importar`); } }
for (const [f, m] of exp) { for (const n of m.ids) { if (declP.has(n) && !m.decl.has(n) && !m.imports.has(n)) erros.push(`${f} usa '${n}', declarado no principal (dependência invertida)`);
  for (const [g, o] of exp) if (g !== f && o.exports.has(n) && !m.decl.has(n) && !m.imports.has(n)) erros.push(`${f} usa '${n}' (de ${g}) sem importar`); } }
console.log(JSON.stringify({ modulos: mods, erros }, null, 1)); process.exit(erros.length ? 1 : 0);
