// [M5 Etapa 6] Cena principal e cena do interior das casas. Os trechos entre os marcadores são ORIGINAIS de modulo-principal.js,
// movidos sem alterar a lógica (sha256 no manifesto).
import { marcar, concluir } from '../nucleo/registro-modulos.js';
import { THREE } from '../nucleo/carregador-three.js';
const __t0 = marcar('cena-base');
//>>> TRECHO ORIGINAL 1
const cena = new THREE.Scene();
// =====================================================================
// INTERIOR DE CASAS (moradia própria) — cena separada, renderizada no
// lugar de `cena` enquanto o jogador estiver dentro de uma casa. Usar uma
// segunda THREE.Scene evita ter que remover/recriar toda a vila e o
// terreno só para simular "estar dentro" de uma construção.
// =====================================================================
const cenaInterior = new THREE.Scene();
cenaInterior.background = new THREE.Color(0x1c1710);
const luzAmbienteInterior = new THREE.AmbientLight(0xfff2d8, 0.8);
cenaInterior.add(luzAmbienteInterior);
const luzPontualInterior = new THREE.PointLight(0xffe0a0, 1.5, 30, 1.6);
luzPontualInterior.position.set(0, 4.2, 0);
cenaInterior.add(luzPontualInterior);
//<<< FIM DO TRECHO ORIGINAL 1

export { cena, cenaInterior, luzAmbienteInterior, luzPontualInterior };
concluir('cena-base', __t0);
