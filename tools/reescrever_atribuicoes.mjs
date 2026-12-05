// Etapa 6: reescreve `nome = expr` em `trocarNome(expr)` para bindings que viram imports (módulo ES não reatribui import).
// Entrada (stdin, JSON): { src, nomes: ["mostrarToast", ...] }  ->  saída (stdout, JSON): { src, edicoes: [{nome, antigo, novo}] }
// Segurança: aborta se algum nome tem QUALQUER binding local no texto (sombreamento) ou é alvo de forma não suportada
// (++/--, atribuições lógicas ||= &&= ??=, for-in/of, desestruturação). Atribuição composta aritmética/bit a bit (+= -= *= /= %= **= <<= >>= >>>= &= |= ^=)
// vira `trocarNome(nome OP (rhs))` (lê o valor antigo antes do lado direito, como o original; o setter devolve o novo valor). O setter exportado deve devolver o argumento (a atribuição é uma expressão).
import fs from 'fs'; import { createRequire } from 'module';
const require = createRequire((process.env.ACORN_DIR || (process.cwd() + '/node_modules')) + '/'); const acorn = require('acorn'), walk = require('acorn-walk');
const { src, nomes } = JSON.parse(fs.readFileSync(0, 'utf8')); const alvo = new Set(nomes);
const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'module', allowAwaitOutsideFunction: true });
const pad = (p, o) => { if (!p) return; if (p.type === 'Identifier') o.push(p.name); else if (p.type === 'ObjectPattern') p.properties.forEach(x => pad(x.value || x.argument, o)); else if (p.type === 'ArrayPattern') p.elements.forEach(x => pad(x, o)); else if (p.type === 'RestElement') pad(p.argument, o); else if (p.type === 'AssignmentPattern') pad(p.left, o); };
const COMPOSTOS = new Set(['+=', '-=', '*=', '/=', '%=', '**=', '<<=', '>>=', '>>>=', '&=', '|=', '^=']);
const erros = []; const sites = [];
walk.full(ast, n => {
  const b = [];
  if (n.type === 'FunctionDeclaration' || n.type === 'FunctionExpression' || n.type === 'ArrowFunctionExpression') { if (n.id) b.push(n.id.name); n.params.forEach(p => pad(p, b)); }
  else if (n.type === 'VariableDeclarator') pad(n.id, b); else if (n.type === 'CatchClause') pad(n.param, b); else if (n.type === 'ClassDeclaration' && n.id) b.push(n.id.name);
  b.filter(x => alvo.has(x)).forEach(x => erros.push(`binding local '${x}' (sombreamento) na posição ${n.start}`));
  if (n.type === 'AssignmentExpression') {
    if (n.left.type === 'Identifier' && alvo.has(n.left.name)) { if (n.operator === '=' || COMPOSTOS.has(n.operator)) sites.push(n); else erros.push(`atribuição composta '${n.operator}' em ${n.left.name}`); }
    else if (n.left.type !== 'Identifier') { const o = []; pad(n.left, o); o.filter(x => alvo.has(x)).forEach(x => erros.push(`desestruturação em ${x}`)); }
  }
  if (n.type === 'UpdateExpression' && n.argument.type === 'Identifier' && alvo.has(n.argument.name)) erros.push(`update em ${n.argument.name}`);
  if ((n.type === 'ForInStatement' || n.type === 'ForOfStatement') && n.left.type === 'Identifier' && alvo.has(n.left.name)) erros.push(`for-in/of em ${n.left.name}`);
});
sites.sort((a, b) => a.start - b.start);
for (let i = 1; i < sites.length; i++) if (sites[i].start < sites[i - 1].end) erros.push(`atribuições aninhadas em ${sites[i].start}`);
if (erros.length) { console.error(JSON.stringify({ erros })); process.exit(2); }
const trocar = n => 'trocar' + n[0].toUpperCase() + n.slice(1);
let out = '', pos = 0; const edicoes = [];
for (const s of sites) { const nome = s.left.name, antigo = src.slice(s.start, s.end), rhs = src.slice(s.right.start, s.right.end),
    novo = s.operator === '=' ? trocar(nome) + '(' + rhs + ')' : trocar(nome) + '(' + nome + ' ' + s.operator.slice(0, -1) + ' (' + rhs + '))';
  out += src.slice(pos, s.start) + novo; pos = s.end; edicoes.push({ nome, antigo, novo }); }
out += src.slice(pos);
process.stdout.write(JSON.stringify({ src: out, edicoes }));
