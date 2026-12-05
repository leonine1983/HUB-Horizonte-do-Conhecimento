// [M5 Etapa 6] Referência ao avatar do Editor (prévia). Reatribuída fora daqui: use o setter `trocarEditorAvatarObj`. Os trechos entre os marcadores são ORIGINAIS de modulo-principal.js,
// movidos sem alterar a lógica (sha256 no manifesto).
import { marcar, concluir } from '../nucleo/registro-modulos.js';
const __t0 = marcar('estado-editor-avatar');
//>>> TRECHO ORIGINAL 1
let editorAvatarObj = null;
//<<< FIM DO TRECHO ORIGINAL 1

export function trocarEditorAvatarObj(fn) { editorAvatarObj = fn; return fn; }
export { editorAvatarObj };
concluir('estado-editor-avatar', __t0);
