// [M5 Etapa 6] Estado de saída de casa, painel de móveis, poses sentar/deitar e gesto de conversa do avatar. Reatribuídos fora daqui: use os setters `trocar*`. Os trechos entre os marcadores são ORIGINAIS de modulo-principal.js,
// movidos sem alterar a lógica (sha256 no manifesto).
import { marcar, concluir } from '../nucleo/registro-modulos.js';
const __t0 = marcar('estado-poses-casa');
//>>> TRECHO ORIGINAL 1
let posSaidaCasa = null;     // {x,z} no mundo externo para onde o avatar volta ao sair
let painelMoveisAberto = false;
// NOVO (sessão #30, poses "sentar"/"deitar" do avatar do jogador —
// inspirado nos métodos _updateSit/_updateLie do arquivo de referência
// "Menino Vera Cruz", adaptados aos pivôs já existentes do rig do hub:
// bracoEsquerdo/bracoDireito/pernaEsquerda/pernaDireita/grupoCabecaAvatar.
// Só interage com móveis de INTERIOR (entidadesInterior), já que hoje só
// existem lá (movel_cadeira/movel_cama).
let poseAvatarJogador = null; // null | 'sentado' | 'deitado'
let movelPosadoAtual = null;  // referência ao ent do móvel em uso (pra sair pelo mesmo ponto)
const RAIO_INTERACAO_MOVEL_POSE = 1.8;
let movelPoseProximo = null;  // móvel (cadeira/cama) próximo o bastante pra pressionar E
// NOVO (sessão #32, pendência "conversar com seres vivos" — jogador):
// gesto curto de conversa (braços gesticulando + cabeça balançando),
// portado de _updateTalk() do arquivo de referência "Menino Vera Cruz".
// Ao contrário de sentar/deitar, NÃO trava o movimento — é só um gesto
// que toca quando o jogador interage (E) com um NPC/índio e ele está
// parado; se ele andar antes de acabar, o ciclo de caminhada assume
// normalmente (ver o "!andando" na condição em atualizarAvatar).
let conversandoAvatarTempoRestante = 0;
const DURACAO_GESTO_CONVERSA = 1.6; // segundos
let faseConversaAvatar = 0;
//<<< FIM DO TRECHO ORIGINAL 1

export function trocarPosSaidaCasa(fn) { posSaidaCasa = fn; return fn; }
export function trocarPainelMoveisAberto(fn) { painelMoveisAberto = fn; return fn; }
export function trocarPoseAvatarJogador(fn) { poseAvatarJogador = fn; return fn; }
export function trocarMovelPosadoAtual(fn) { movelPosadoAtual = fn; return fn; }
export function trocarMovelPoseProximo(fn) { movelPoseProximo = fn; return fn; }
export function trocarConversandoAvatarTempoRestante(fn) { conversandoAvatarTempoRestante = fn; return fn; }
export function trocarFaseConversaAvatar(fn) { faseConversaAvatar = fn; return fn; }
export { posSaidaCasa, painelMoveisAberto, poseAvatarJogador, movelPosadoAtual, movelPoseProximo, conversandoAvatarTempoRestante, faseConversaAvatar, RAIO_INTERACAO_MOVEL_POSE, DURACAO_GESTO_CONVERSA };
concluir('estado-poses-casa', __t0);
