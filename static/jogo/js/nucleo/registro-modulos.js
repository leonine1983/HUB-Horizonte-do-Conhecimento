// [M4 Etapa 5] Registro de módulos do jogo. Sem dependências.
// Estados: pendente -> carregando -> ativo | erro. Sem inicialização dupla; tempo medido; dependências checadas.
const modulos = new Map();
const agora = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
function obter(nome) { const m = modulos.get(nome); if (!m) throw new Error('[HUB] módulo não declarado: ' + nome); return m; }
export function declarar(nome, { depende = [], descricao = '' } = {}) {
  if (modulos.has(nome)) throw new Error('[HUB] módulo declarado duas vezes: ' + nome);
  modulos.set(nome, { nome, estado: 'pendente', depende: [...depende], descricao, ms: null, erro: null });
}
export function marcar(nome) {
  const m = obter(nome);
  if (m.estado !== 'pendente') throw new Error('[HUB] inicialização dupla de ' + nome + ' (estado: ' + m.estado + ')');
  for (const d of m.depende) { const e = obter(d).estado; if (e !== 'ativo') throw new Error('[HUB] ' + nome + ' depende de ' + d + ' (estado: ' + e + ')'); }
  m.estado = 'carregando'; return agora();
}
export function concluir(nome, t0) { const m = obter(nome); m.estado = 'ativo'; m.ms = +(agora() - t0).toFixed(1); }
export function falhar(nome, erro) { const m = obter(nome); m.estado = 'erro'; m.erro = String((erro && erro.message) || erro); }
export function estado(nome) { return modulos.has(nome) ? modulos.get(nome).estado : null; }
export function listar() { return [...modulos.values()].map(m => ({ ...m, depende: [...m.depende] })); }
// Diagnóstico somente leitura (única global nova do núcleo; ver docs/NUCLEO-ONDA0.md).
if (typeof window !== 'undefined' && !window.HUB_MODULOS) {
  Object.defineProperty(window, 'HUB_MODULOS', { value: Object.freeze({ versao: 1, listar, estado }), enumerable: true });
}
