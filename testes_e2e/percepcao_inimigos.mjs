// Teste sem navegador da percepção dos malignos (ajuste da versão modular). Uso: node testes_e2e/percepcao_inimigos.mjs
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const modulo = readFileSync(new URL('../static/jogo/js/modulo-principal.js', import.meta.url), 'utf8');
const ini = modulo.indexOf('function hubPercepcaoMaligno(');
const fonte = modulo.slice(ini, modulo.indexOf('\n}\n', ini) + 2);
class Vector3 { copy(v) { this.x = v.x; this.z = v.z; return this; } }
const perceber = new Function('THREE', `return ${fonte}`)({ Vector3 });

const perfil = { hostil: 8, alerta: 20 };
const ia = { estadoMaligno: 'patrulha' };
const passo = (dist, pos = { x: dist, z: 0 }) => (ia.estadoMaligno = perceber(ia, dist, perfil, pos, 0.1));

assert.equal(passo(50), 'patrulha');
assert.equal(passo(15), 'alerta');
assert.equal(passo(7), 'alerta', 'não ataca no mesmo instante em que vê');
passo(7); passo(7);
assert.equal(passo(7), 'hostil', 'ataca depois de ~0,35 s');
assert.equal(passo(10), 'hostil', 'não desiste logo na borda');
assert.equal(passo(11), 'alerta', 'além de 1,3x volta a só observar');
assert.equal(passo(Infinity, { x: 99, z: 99 }), 'busca', 'perdeu de vista: procura');
assert.equal(ia.hubUltimaPos.x, 11, 'procura onde viu por último, não onde o jogador está');
let s = 0;
while (passo(Infinity) === 'busca' && s < 200) s++;
assert.equal(ia.estadoMaligno, 'patrulha');
assert.ok(s >= 35 && s <= 45, `busca dura cerca de 4 s (${s} passos)`);
console.log('percepção dos inimigos: ok');
