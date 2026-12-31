#!/usr/bin/env python3
"""Onda 0 (M3): extrai CSS, scripts clássicos, vendor e áudio do HTML original.

Entrada : jogo_original/HUB_ECO_E33_leve.html  (imutável, nunca é escrito)
Saídas  : static/jogo/{css,js,vendor,audio}/...
          apps/hub/jogo_modular/index.html      (HTML esqueleto)
          apps/hub/jogo_modular/manifesto.json  (hashes para verificação)

Regras:
  * a ordem dos blocos no documento é preservada (cada <style>/<script> vira
    <link>/<script src> exatamente no mesmo lugar);
  * o módulo principal NÃO é dividido (Etapa M5); só é movido para um arquivo e
    sofre dois tipos de alteração controlada: (1) as 6 constantes de áudio
    deixam de ser data URLs; (2) dois pontos que faziam atob() da data URL
    passam a usar fetch() da URL;
  * o bloco 15 (vendor Base64 + loader por Blob URL) é substituído por um
    pequeno script inline com as mesmas globais (__HUB_EMB_SRC, __HUB_URL_THREE);
  * [M4 Etapa 5] o prefixo do módulo (carga do Three.js e do BufferGeometryUtils, linhas 1–26)
    vira js/nucleo/carregador-three.js SEM alterar a lógica; entram js/nucleo/registro-modulos.js
    e bootstrap.js (ciclo pendente→carregando→ativo|erro, sem inicialização dupla, tempo medido).
    O manifesto guarda os hashes que provam: prefixo + resto == módulo anterior.
Uso: python tools/gerar_jogo_modular.py [--static-url /static/jogo/]
"""
import argparse
import base64
import hashlib
import json
import re
import shutil
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
ORIGINAL = RAIZ / "jogo_original" / "HUB_ECO_E33_leve.html"
BLOCOS = RAIZ / "docs" / "etapa01" / "dados" / "blocos-script-style-E33.json"
SHA_ORIGINAL = "5caf5322e5514960dbdbc05daab05c3d3749a22446f664b95b84a0038078bf53"
# BufferGeometryUtils + LICENSE do three@0.185.0 (copiados sem alteração, NÃO ligados ao jogo: achado R11).
# Ordem de busca: $HUB_VENDOR_NPM, /tmp/npmchk/package (npm pack three@0.185.0), cópia guardada em tools/vendor_extra/.
import os
_CANDIDATOS_VENDOR = [Path(p) for p in (os.environ.get("HUB_VENDOR_NPM"), "/tmp/npmchk/package") if p] + [RAIZ / "tools" / "vendor_extra" / "three-0.185.0"]
VENDOR_NPM = next((c for c in _CANDIDATOS_VENDOR if (c / "examples/jsm/utils/BufferGeometryUtils.js").exists()), _CANDIDATOS_VENDOR[-1])

IDX_VENDOR = 15
IDX_MODULO = 16

AUDIOS = {  # constante -> (arquivo, extensão esperada)
    "AUDIO_DATAURL_UIVO_LOBO": "uivo-lobo",
    "AUDIO_DATAURL_ROSNADO_LOBO": "rosnado-lobo",
    "MUSICA_ABERTURA_DATA_URL": "musica-abertura",
    "AUDIO_FAIRYTAIL_QUEST": "fairytail-quest",
    "SOM_APROXIMACAO_DRAGAO_DATAURL": "som-aproximacao-dragao",
    "SOM_COLETA_MOEDA_DATAURL": "som-coleta-moeda",
}
EXT_POR_MIME = {"audio/mpeg": "mp3", "audio/wav": "wav"}
PASTA_AUDIO_LEVE = Path(__file__).resolve().parent / "audio_leve"


def sha(b: bytes) -> str:
    return hashlib.sha256(b).hexdigest()


def slug(texto: str) -> str:
    m = re.search(r"\b([A-Z][A-Z0-9_]{5,})\b", texto[:400])
    return re.sub(r"[^a-z0-9]+", "-", (m.group(1) if m else "bloco").lower()).strip("-")


def escrever(caminho: Path, dados: bytes):
    caminho.parent.mkdir(parents=True, exist_ok=True)
    caminho.write_bytes(dados)


def trocar_unico(texto: str, antigo: str, novo: str, rotulo: str) -> str:
    n = texto.count(antigo)
    if n != 1:
        sys.exit(f"ERRO: padrão '{rotulo}' ocorre {n}x (esperado 1x). Abortando sem escrever.")
    return texto.replace(antigo, novo)


def patch_decodificacao(modulo: str, constante: str, ctx: str) -> str:
    antigo = (
        f"    const base64 = {constante}.slice({constante}.indexOf(',') + 1);\n"
        "    const binario = atob(base64);\n"
        "    const bytes = new Uint8Array(binario.length);\n"
        "    for(let i=0;i<binario.length;i++) bytes[i] = binario.charCodeAt(i);\n"
        f"    return {ctx}.decodeAudioData(bytes.buffer).then(buffer=>{{\n"
    )
    novo = (
        "    // [M3 Onda 0] o áudio agora é um arquivo estático: fetch() + decodeAudioData (antes: atob de data URL).\n"
        f"    return fetch({constante}).then(r=>{{ if(!r.ok) throw new Error('HTTP '+r.status); return r.arrayBuffer(); }})"
        f".then(buf=>{ctx}.decodeAudioData(buf)).then(buffer=>{{\n"
    )
    return trocar_unico(modulo, antigo, novo, f"decodificação {constante}")


# ---------------------------------------------------------------- M4 · Etapa 5: núcleo
NUCLEO_FIM = "BufferGeometryUtils = null;\n  }\n}\n"   # fim do 2º try do prefixo (carregador do Three/BGU)

REGISTRO_JS = """// [M4 Etapa 5] Registro de módulos do jogo. Sem dependências.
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
"""

BOOTSTRAP_JS = """// [M4 Etapa 5] Bootstrap: declara os módulos do jogo e a ordem de dependência. Importado ANTES do carregador.
import { declarar } from './registro-modulos.js';
declarar('carregador-three', { descricao: 'Three.js (local, depois jsDelivr, depois unpkg) e BufferGeometryUtils (CDN, opcional).' });
declarar('log-diagnostico', { depende: [], descricao: 'Log de diagnóstico (buffer, persistência, espelho do console, giro de tela). Trecho original movido da Etapa 6.' });
declarar('estado-padrao', { depende: [], descricao: 'Constantes do mundo/save e fábricas do estado padrão (estadoPadrao, estadoCavernaPadrao). Trecho puro movido na Etapa 6.' });
declarar('estado-jogador', { depende: ['estado-padrao'], descricao: 'Estado do jogador: carregar/salvar (localStorage), mortes permanentes, autosave, trava HUB_SAVE_GUARD. Trechos originais movidos na Etapa 6.' });
declarar('cena-base', { depende: ['carregador-three'], descricao: 'Cena principal, cena do interior das casas e luzes do interior (THREE). Trecho original movido na Etapa 6.' });
declarar('toast', { depende: [], descricao: 'Avisos na tela (mostrarToast, mostrarToastAnimado) e seu timer. Trecho original movido na Etapa 6.' });
declarar('estado-interior', { depende: [], descricao: 'Estado do interior das casas: dentroDeCasa, grupoSalaAtual, entidadesInterior (let reatribuídos por setters). Trecho original movido na Etapa 6.' });
declarar('avatar-grupo', { depende: ['carregador-three'], descricao: 'Grupo THREE do avatar do jogador (grupoAvatar). Linha original movida na Etapa 6.' });
declarar('mundo-dinamica-cena', { depende: ['carregador-three'], descricao: 'Cena, luzes, chão e câmera do Mundo de Dinâmica do Avatar (THREE). Trecho original movido na Etapa 6.' });
declarar('entidades-mundo', { depende: [], descricao: 'Lista de entidades do mundo (entidadesMundo, const). Linha original movida na Etapa 6.' });
declarar('flags-paineis', { depende: [], descricao: 'Flags de painel/modo aberto (mapaAberto, galeriaAberta, editorAvatarAberto, seletorPortalAberto, quizAberto, modoEditarAtivo; let reatribuídos por setters). Trecho original movido na Etapa 6.' });
declarar('estado-mundo-dinamica', { depende: [], descricao: 'Estado do Mundo de Dinâmica (dentroMundoDinamica, avatarMundoDinamica, modoCameraMundoDinamica; let reatribuídos por setters). Linhas originais movidas na Etapa 6.' });
declarar('estado-construcao', { depende: [], descricao: 'Estado do modo construção (construcaoAtiva, construcaoItem, construcaoFantasma, construcaoRotY, construcaoGrade, construcaoColidindo, construcaoUidOrigem; let reatribuídos por setters, incl. += em construcaoRotY). Linha original movida na Etapa 6.' });
declarar('estado-poses-casa', { depende: [], descricao: 'Estado de saída de casa, painel de móveis, poses sentar/deitar e gesto de conversa (7 let por setters + 2 const). Bloco original movido na Etapa 6.' });
declarar('estado-editor-avatar', { depende: [], descricao: 'Referência ao avatar do Editor (editorAvatarObj; let reatribuído por setter). Linha original movida na Etapa 6.' });
declarar('camera-principal', { depende: ['carregador-three', 'cena-base'], descricao: 'Câmera principal, rig da câmera e constantes de eixos da prévia do avatar (THREE, cena). Trecho original movido na Etapa 6.' });
declarar('modulo-principal', { depende: ['carregador-three', 'log-diagnostico', 'estado-padrao', 'estado-jogador', 'cena-base', 'toast', 'estado-interior', 'avatar-grupo', 'mundo-dinamica-cena', 'entidades-mundo', 'flags-paineis', 'estado-mundo-dinamica', 'estado-construcao', 'estado-poses-casa', 'estado-editor-avatar', 'camera-principal'], descricao: 'Jogo legado em um bloco só (divisão na Etapa M5).' });
"""

CARREGADOR_CAB = """// [M4 Etapa 5] Carregador do Three.js. O trecho entre os marcadores é o INÍCIO ORIGINAL de modulo-principal.js,
// movido sem alterar a lógica (sha256 no manifesto). THREE e BufferGeometryUtils são exportados como bindings vivos.
import { marcar, concluir } from './registro-modulos.js';
const __t0 = marcar('carregador-three');
//>>> TRECHO ORIGINAL
"""
CARREGADOR_RODAPE = """
//<<< FIM DO TRECHO ORIGINAL
export { THREE, BufferGeometryUtils };
concluir('carregador-three', __t0);
"""

PRINCIPAL_CAB = """// [M4 Etapa 5] O início original (carga do Three.js) agora está em ./nucleo/carregador-three.js.
import './nucleo/bootstrap.js';
import { THREE, BufferGeometryUtils } from './nucleo/carregador-three.js';
import { inicioSessaoLog, logDiagnostico, registrarLogDiagnostico, registrarEventoDiagnostico, salvarLogDiagnosticoSeNecessario, obterOrientacaoAtual, redefinirLogDiagnostico, marcarLogDiagnosticoPendente } from './modulos/log-diagnostico.js';
import { FATOR_ESCALA_MUNDO, FATOR_ALTURA_EXTRA_AVATAR, CHAVE_SAVE, TAXA_DIAMANTE_PARA_ESTRELA, PERFIS_GRAFICOS_NOMES, estadoPadrao, estadoCavernaPadrao } from './modulos/estado-padrao.js';
import { estadoSubmersaPadraoCS, obterOuCriarEstadoCaverna, registrarSerMortoPermanentemente, serFoiMortoPermanentemente, carregarEstado, estadoJogador, mortePermanenteAtiva, salvarEstado, reiniciarAutoSave, trocarSalvarEstado, definirMortePermanenteAtiva } from './modulos/estado-jogador.js';
import { cena, cenaInterior, luzAmbienteInterior, luzPontualInterior } from './modulos/cena-base.js';
import { mostrarToast, mostrarToastAnimado, trocarMostrarToast, trocarMostrarToastAnimado } from './modulos/toast.js';
import { marcar as __marcar, concluir as __concluir } from './nucleo/registro-modulos.js';
const __t0Principal = __marcar('modulo-principal');
"""
PRINCIPAL_RODAPE = "\n__concluir('modulo-principal', __t0Principal);\n"


def extrair_nucleo(modulo: str):
    """Separa o prefixo (carregador do Three) do resto. Devolve (novo_modulo, {arquivo: texto}, info)."""
    if not modulo.startswith("\n// CARREGAMENTO DO THREE.JS\nlet THREE;\n"):
        sys.exit("ERRO: o módulo não começa como esperado (carregador do Three).")
    i = modulo.find(NUCLEO_FIM)
    if i < 0 or i > 4000 or modulo.count(NUCLEO_FIM) != 1:
        sys.exit("ERRO: fim do prefixo do núcleo não encontrado/único.")
    fim = i + len(NUCLEO_FIM)
    prefixo, resto = modulo[:fim], modulo[fim:]
    assert prefixo + resto == modulo
    carregador = CARREGADOR_CAB + prefixo + CARREGADOR_RODAPE
    novo = PRINCIPAL_CAB + resto + PRINCIPAL_RODAPE
    info = {"modulo_anterior_sha256": sha(modulo.encode("utf-8")), "prefixo_sha256": sha(prefixo.encode("utf-8")),
            "resto_sha256": sha(resto.encode("utf-8")), "prefixo_linhas": prefixo.count("\n")}
    return novo, {"js/nucleo/registro-modulos.js": REGISTRO_JS, "js/nucleo/bootstrap.js": BOOTSTRAP_JS,
                  "js/nucleo/carregador-three.js": carregador}, info

# ---------------------------------------------------------------- M5 · Etapa 6: Onda 1, corte 1 (log de diagnóstico)
LOG_INI = "const CHAVE_LOG_DIAGNOSTICO = '"
LOG_FIM = "const FATOR_ESCALA_MUNDO = 1.05;"
LOG_USO_LIMPAR_ANTIGO = (
    "    logDiagnostico = [{ hora: new Date().toLocaleTimeString('pt-BR'), tSessao: (performance.now()-inicioSessaoLog)/1000, tipo: 'sessao', msg: '=== LOG LIMPO MANUALMENTE ===' }];\n"
    "    _logDiagnosticoPendenteSalvar = true;\n")
LOG_USO_LIMPAR_NOVO = (
    "    redefinirLogDiagnostico([{ hora: new Date().toLocaleTimeString('pt-BR'), tSessao: (performance.now()-inicioSessaoLog)/1000, tipo: 'sessao', msg: '=== LOG LIMPO MANUALMENTE ===' }]);\n"
    "    marcarLogDiagnosticoPendente(true);\n")
LOG_CAB = """// [M5 Etapa 6] Log de diagnóstico. O trecho entre os marcadores é ORIGINAL de modulo-principal.js, movido sem alterar a lógica
// (sha256 no manifesto). `logDiagnostico` e `_logDiagnosticoPendenteSalvar` são reatribuídos fora daqui: use os setters.
import { marcar, concluir } from '../nucleo/registro-modulos.js';
const __t0 = marcar('log-diagnostico');
//>>> TRECHO ORIGINAL
"""
LOG_RODAPE = """
//<<< FIM DO TRECHO ORIGINAL
export function redefinirLogDiagnostico(novo) { logDiagnostico = novo; }
export function marcarLogDiagnosticoPendente(v) { _logDiagnosticoPendenteSalvar = v; }
export { CHAVE_LOG_DIAGNOSTICO, MAX_ENTRADAS_LOG_DIAGNOSTICO, inicioSessaoLog, logDiagnostico, registrarLogDiagnostico,
         registrarEventoDiagnostico, salvarLogDiagnosticoSeNecessario, obterOrientacaoAtual };
concluir('log-diagnostico', __t0);
"""


def extrair_log_diagnostico(modulo: str):
    """Corta o aglomerado do log (autossuficiente: não usa nada do resto). Devolve (novo_modulo, {arquivo: texto}, info)."""
    if modulo.count(LOG_INI) != 1 or modulo.count(LOG_FIM) != 1:
        sys.exit("ERRO: âncoras do log de diagnóstico ausentes ou duplicadas.")
    a, b = modulo.index(LOG_INI), modulo.index(LOG_FIM)
    if not a < b or b - a > 10000:
        sys.exit("ERRO: intervalo do log de diagnóstico inesperado.")
    trecho, resto = modulo[a:b], modulo[:a] + modulo[b:]
    assert resto[:a] + trecho + resto[a:] == modulo
    resto = trocar_unico(resto, LOG_USO_LIMPAR_ANTIGO, LOG_USO_LIMPAR_NOVO, "limpar log (setters)")
    def corpo(m):  # só o corpo entre o cabeçalho e o rodapé do módulo principal (comparável a nucleo.resto_sha256)
        marca = "const __t0Principal = __marcar('modulo-principal');\n"
        return m[m.index(marca) + len(marca): m.rindex(PRINCIPAL_RODAPE)]
    info = {"trecho_sha256": sha(trecho.encode("utf-8")), "trecho_bytes": len(trecho.encode("utf-8")),
            "anterior_sha256": sha(corpo(modulo).encode("utf-8")), "resto_sha256": sha(corpo(resto).encode("utf-8"))}
    return resto, {"js/modulos/log-diagnostico.js": LOG_CAB + trecho + LOG_RODAPE}, info


# ---------------------------------------------------------------- M5 · Etapa 6: Onda 1, corte 2 (estado padrão)
EST_INI = "const FATOR_ESCALA_MUNDO = 1.05;"
EST_FIM = ("    sementesGeracao: [] // histórico de sementes já usadas (permite reproduzir uma visita específica se necessário)\n"
           "  };\n}\n")
EST_CAB = """// [M5 Etapa 6] Constantes e fábricas do estado padrão. O trecho entre os marcadores é ORIGINAL de modulo-principal.js,
// movido sem alterar a lógica (sha256 no manifesto). Trecho puro: sem dependências e sem reatribuição externa.
import { marcar, concluir } from '../nucleo/registro-modulos.js';
const __t0 = marcar('estado-padrao');
//>>> TRECHO ORIGINAL
"""
EST_RODAPE = """
//<<< FIM DO TRECHO ORIGINAL
export { FATOR_ESCALA_MUNDO, FATOR_ALTURA_EXTRA_AVATAR, CHAVE_SAVE, TAXA_DIAMANTE_PARA_ESTRELA, PERFIS_GRAFICOS_NOMES,
         estadoPadrao, estadoCavernaPadrao };
concluir('estado-padrao', __t0);
"""


def corpo_principal(m):
    marca = "const __t0Principal = __marcar('modulo-principal');\n"
    return m[m.index(marca) + len(marca): m.rindex(PRINCIPAL_RODAPE)]


def extrair_estado_padrao(modulo: str):
    """Corte 2: trecho contíguo e puro (7 declarações, 0 dependências, 0 reatribuições). Devolve (novo_modulo, {arquivo: texto}, info)."""
    if modulo.count(EST_INI) != 1 or modulo.count(EST_FIM) != 1:
        sys.exit("ERRO: âncoras do estado padrão ausentes ou duplicadas.")
    a = modulo.index(EST_INI); b = modulo.index(EST_FIM) + len(EST_FIM)
    if not a < b or b - a > 20000:
        sys.exit("ERRO: intervalo do estado padrão inesperado.")
    trecho, resto = modulo[a:b], modulo[:a] + modulo[b:]
    info = {"nome": "estado-padrao", "trecho_sha256": sha(trecho.encode("utf-8")), "trecho_bytes": len(trecho.encode("utf-8")),
            "anterior_sha256": sha(corpo_principal(modulo).encode("utf-8")), "resto_sha256": sha(corpo_principal(resto).encode("utf-8"))}
    return resto, {"js/modulos/estado-padrao.js": EST_CAB + trecho + EST_RODAPE}, info


# ---------------------------------------------------------------- M5 · Etapa 6: Onda 1, corte 3 (estado do jogador / save)
# Três trechos verbatim (cada um: início, fim inclusivo, e o texto ÂNCORA que vem logo depois dele no módulo, usado para reinserir).
EJ_PECAS = [
    ("function estadoSubmersaPadraoCS(){",
     "    sementesVisita: [], checkpoint: null // checkpoint: reservado para a CS14\n  };\n}\n",
     "// ===== [CS4.1] DNA DA CAVERNA SUBMERSA + ESTADO PERSISTENTE"),
    ("function obterOuCriarEstadoCaverna(indice){",
     "window.addEventListener('beforeunload', salvarEstado);\n",
     "// =====================================================================\n// CONFIGURAÇÃO BÁSICA THREE.JS\n"),
    ("function reiniciarAutoSave(){",
     "    _idIntervaloAutoSave = setInterval(salvarEstado, intervalo);\n  }\n}\n",
     "// Chamada a cada frame (ver animarInterno) — só anima a Lumi in-place,"),
]
EJ_STUB_RE = re.compile(r"\bsalvarEstado = (function\(\)\{ nSalvar\+\+; \}|function\(\)\{\}|bakSalvar);")
EJ_CAB = """// [M5 Etapa 6] Estado do jogador (carregar/salvar). Os trechos entre os marcadores são ORIGINAIS de modulo-principal.js,
// movidos sem alterar a lógica (sha256 no manifesto). `salvarEstado` e `mortePermanenteAtiva` são reatribuídos fora daqui
// (stubs de autotestes, gancho de morte permanente): use os setters ao final deste arquivo.
import { marcar, concluir } from '../nucleo/registro-modulos.js';
import { CHAVE_SAVE, TAXA_DIAMANTE_PARA_ESTRELA, PERFIS_GRAFICOS_NOMES, estadoPadrao, estadoCavernaPadrao } from './estado-padrao.js';
const __t0 = marcar('estado-jogador');
"""
EJ_RODAPE = """
export function trocarSalvarEstado(fn) { salvarEstado = fn; }
export function definirMortePermanenteAtiva(v) { mortePermanenteAtiva = v; }
export { estadoSubmersaPadraoCS, obterOuCriarEstadoCaverna, registrarSerMortoPermanentemente, serFoiMortoPermanentemente,
         carregarEstado, estadoJogador, mortePermanenteAtiva, salvarEstado, reiniciarAutoSave };
concluir('estado-jogador', __t0);
"""


def extrair_estado_jogador(modulo: str):
    """Corte 3: 3 trechos + setters (45 stubs de `salvarEstado`, 2 de `mortePermanenteAtiva`). Devolve (novo, {arquivo: texto}, info)."""
    corpo_ant = corpo_principal(modulo)
    partes, resto = [], modulo
    for ini, fim, apos in EJ_PECAS:
        if resto.count(ini) != 1 or resto.count(fim) != 1 or resto.count(apos) != 1:
            sys.exit(f"ERRO: âncoras do estado do jogador ausentes/duplicadas: {ini[:40]}")
        a = resto.index(ini); b = resto.index(fim) + len(fim)
        if not a < b or resto[b:b + len(apos)] != apos[:len(resto[b:b + len(apos)])] and not resto[b:].startswith(apos):
            sys.exit(f"ERRO: o trecho não é seguido pela âncora esperada: {ini[:40]}")
        partes.append(resto[a:b]); resto = resto[:a] + resto[b:]
    n_stub = len(EJ_STUB_RE.findall(resto))
    if n_stub != 45:
        sys.exit(f"ERRO: esperadas 45 reatribuições de salvarEstado, achei {n_stub}")
    resto = EJ_STUB_RE.sub(lambda m: f"trocarSalvarEstado({m.group(1)});", resto)
    if resto.count("mortePermanenteAtiva = true;") != 2:
        sys.exit("ERRO: esperadas 2 reatribuições `mortePermanenteAtiva = true;` fora do trecho.")
    resto = resto.replace("mortePermanenteAtiva = true;", "definirMortePermanenteAtiva(true);")
    if re.search(r"\bmortePermanenteAtiva\s*=[^=]", resto):
        sys.exit("ERRO: sobrou reatribuição de mortePermanenteAtiva.")
    saida = EJ_CAB + "".join(f"//>>> TRECHO ORIGINAL {i + 1}\n{t}//<<< FIM DO TRECHO ORIGINAL {i + 1}\n" for i, t in enumerate(partes)) + EJ_RODAPE
    info = {"nome": "estado-jogador", "trechos_sha256": [sha(t.encode("utf-8")) for t in partes],
            "trechos_bytes": [len(t.encode("utf-8")) for t in partes], "stubs_salvarEstado": n_stub, "morte_permanente_sites": 2,
            "anterior_sha256": sha(corpo_ant.encode("utf-8")), "resto_sha256": sha(corpo_principal(resto).encode("utf-8"))}
    return resto, {"js/modulos/estado-jogador.js": saida}, info


# ---------------------------------------------------------------- M5 · Etapa 6: Onda 1, cortes 4 e 5 (genéricos)
ACORN_DIR_PADRAO = "/opt/npm-tools/node_modules"


def reescrever_atribuicoes(modulo: str, nomes):
    """Chama tools/reescrever_atribuicoes.mjs (Acorn): `nome = expr` -> `trocarNome(expr)`. Devolve (texto, edicoes)."""
    import os, subprocess
    env = {**os.environ, "ACORN_DIR": os.environ.get("ACORN_DIR", ACORN_DIR_PADRAO)}
    r = subprocess.run(["node", str(RAIZ / "tools" / "reescrever_atribuicoes.mjs")], input=json.dumps({"src": modulo, "nomes": list(nomes)}),
                       capture_output=True, text=True, env=env)
    if r.returncode != 0:
        sys.exit("ERRO no reescritor de atribuições (defina ACORN_DIR): " + r.stderr[:600])
    saida = json.loads(r.stdout)
    # Reversão por POSIÇÃO (as edições saem em ordem de fonte): o mesmo `trocarX(arg)` pode repetir-se, então não exigimos texto único.
    # Travas: (1) o original não pode conter `trocarNome(` (todo `trocarNome(` do resultado é uma edição); (2) round-trip exato.
    for n in nomes:
        if ("trocar" + n[0].upper() + n[1:] + "(") in modulo:
            sys.exit(f"ERRO: o texto original já contém 'trocar{n[0].upper() + n[1:]}(' (reversão ambígua).")
    if reverter_edicoes(saida["src"], saida["edicoes"]) != modulo:
        sys.exit("ERRO: a reversão das edições não reproduz o texto original.")
    return saida["src"], saida["edicoes"]


def reverter_edicoes(texto, edicoes):
    """Desfaz as edições `antigo -> novo` em ordem de posição (cursor crescente). Exato mesmo com `novo` repetido."""
    partes, pos = [], 0
    for e in edicoes:
        i = texto.find(e["novo"], pos)
        if i < 0:
            sys.exit(f"ERRO: edição não encontrada na reversão: {e['novo'][:80]}")
        partes += [texto[pos:i], e["antigo"]]
        pos = i + len(e["novo"])
    partes.append(texto[pos:])
    return "".join(partes)


def cab_generico(nome, comentario, imports=""):
    return (f"// [M5 Etapa 6] {comentario} Os trechos entre os marcadores são ORIGINAIS de modulo-principal.js,\n"
            "// movidos sem alterar a lógica (sha256 no manifesto).\n"
            f"import {{ marcar, concluir }} from '../nucleo/registro-modulos.js';\n{imports}const __t0 = marcar('{nome}');\n")


def setters(nomes):
    return "".join(f"export function trocar{n[0].upper() + n[1:]}(fn) {{ {n} = fn; return fn; }}\n" for n in nomes)


CORTES_GENERICOS = [
    {"nome": "cena-base", "arquivo": "js/modulos/cena-base.js", "reatribuidos": [],
     "pecas": [("const cena = new THREE.Scene();\n", "cenaInterior.add(luzPontualInterior);\n", "let dentroDeCasa = null;")],
     "cab": cab_generico("cena-base", "Cena principal e cena do interior das casas.", "import { THREE } from '../nucleo/carregador-three.js';\n"),
     "exports": ["cena", "cenaInterior", "luzAmbienteInterior", "luzPontualInterior"]},
    {"nome": "toast", "arquivo": "js/modulos/toast.js", "reatribuidos": ["mostrarToast", "mostrarToastAnimado"],
     "pecas": [("let timeoutToast = null;\nfunction mostrarToast(texto){",
                "  timeoutToast = setTimeout(()=> el.classList.remove('ativo', 'pulsar'), 4200);\n}\n",
                "// NOVO (Etapa 6.6 — Notificações visuais híbridas). Irmã de mostrarToast()")],
     "cab": cab_generico("toast", "Avisos na tela (toast). `mostrarToast`/`mostrarToastAnimado` são reatribuídos por wrappers fora daqui: use os setters."),
     "exports": ["mostrarToast", "mostrarToastAnimado"]},
    {"nome": "estado-interior", "arquivo": "js/modulos/estado-interior.js", "reatribuidos": ["dentroDeCasa", "grupoSalaAtual", "entidadesInterior"],
     "pecas": [("let dentroDeCasa = null;", "(equivalente a entidadesMundo)\n",
                "// =====================================================================\n// MUNDO DE DINÂMICA DO AVATAR")],
     "cab": cab_generico("estado-interior", "Estado do interior das casas. `dentroDeCasa`/`grupoSalaAtual`/`entidadesInterior` são reatribuídos fora daqui: use os setters."),
     "exports": ["dentroDeCasa", "grupoSalaAtual", "entidadesInterior"],
     "import_principal": "import { dentroDeCasa, grupoSalaAtual, entidadesInterior, trocarDentroDeCasa, trocarGrupoSalaAtual, trocarEntidadesInterior } from './modulos/estado-interior.js';\n"},
    {"nome": "avatar-grupo", "arquivo": "js/modulos/avatar-grupo.js", "reatribuidos": [],
     "pecas": [("const grupoAvatar = new THREE.Group();\n", "const grupoAvatar = new THREE.Group();\n",
                "// CORREÇÃO (avatar flutuando): todas as peças do modelo abaixo foram")],
     "cab": cab_generico("avatar-grupo", "Grupo THREE do avatar do jogador.", "import { THREE } from '../nucleo/carregador-three.js';\n"),
     "exports": ["grupoAvatar"],
     "import_principal": "import { grupoAvatar } from './modulos/avatar-grupo.js';\n"},
    {"nome": "mundo-dinamica-cena", "arquivo": "js/modulos/mundo-dinamica-cena.js", "reatribuidos": [],
     "pecas": [("const cenaMundoDinamica = new THREE.Scene();\n", "cameraMundoDinamica.lookAt(0, 1, 0);\n",
                "// Flag de controle (mesmo padrão de `dentroDeCasa`)")],
     "cab": cab_generico("mundo-dinamica-cena", "Cena, luzes, chão e câmera do Mundo de Dinâmica do Avatar.", "import { THREE } from '../nucleo/carregador-three.js';\n"),
     "exports": ["cenaMundoDinamica", "luzAmbienteMundoDinamica", "luzDirecionalMundoDinamica", "chaoMundoDinamica", "cameraMundoDinamica"],
     "import_principal": "import { cenaMundoDinamica, luzAmbienteMundoDinamica, luzDirecionalMundoDinamica, chaoMundoDinamica, cameraMundoDinamica } from './modulos/mundo-dinamica-cena.js';\n"},
    {"nome": "entidades-mundo", "arquivo": "js/modulos/entidades-mundo.js", "reatribuidos": [],
     "pecas": [("const entidadesMundo = [];\n", "const entidadesMundo = [];\n", "let editorAvatarObj = null;")],
     "cab": cab_generico("entidades-mundo", "Lista de entidades do mundo."),
     "exports": ["entidadesMundo"],
     "import_principal": "import { entidadesMundo } from './modulos/entidades-mundo.js';\n"},
    {"nome": "flags-paineis", "arquivo": "js/modulos/flags-paineis.js", "reatribuidos": ['mapaAberto', 'galeriaAberta', 'editorAvatarAberto', 'seletorPortalAberto', 'quizAberto', 'modoEditarAtivo'],
     "pecas": [("let mapaAberto = false;\n", "let modoEditarAtivo = false;\n", "let construcaoAtiva=false, construcaoItem=null")],
     "cab": cab_generico("flags-paineis", "Flags de painel/modo aberto. Reatribuídos fora daqui: use os setters `trocar*`."),
     "exports": ['mapaAberto', 'galeriaAberta', 'editorAvatarAberto', 'seletorPortalAberto', 'quizAberto', 'modoEditarAtivo'],
     "import_principal": "import { mapaAberto, galeriaAberta, editorAvatarAberto, seletorPortalAberto, quizAberto, modoEditarAtivo, trocarMapaAberto, trocarGaleriaAberta, trocarEditorAvatarAberto, trocarSeletorPortalAberto, trocarQuizAberto, trocarModoEditarAtivo } from './modulos/flags-paineis.js';\n"},
    {"nome": "estado-mundo-dinamica", "arquivo": "js/modulos/estado-mundo-dinamica.js", "reatribuidos": ['dentroMundoDinamica', 'avatarMundoDinamica', 'modoCameraMundoDinamica'],
     "pecas": [("let dentroMundoDinamica = false;\n", "let dentroMundoDinamica = false;\n", "// [MD4] Referência ao clone do avatar dentro do Mundo de Dinâmica —\n"),
               ("let avatarMundoDinamica = null;\n", "let avatarMundoDinamica = null;\n", "// dentro do Mundo de Dinâmica: 'terceira' (padrão, câmera externa\n"),
               ("let modoCameraMundoDinamica = 'terceira';\n", "let modoCameraMundoDinamica = 'terceira';\n", "// [NOVO — MD12.1, Fase 3/VR — fundação] Lista central dos valores válidos\n")],
     "cab": cab_generico("estado-mundo-dinamica", "Estado do Mundo de Dinâmica. Reatribuídos fora daqui: use os setters `trocar*`."),
     "exports": ['dentroMundoDinamica', 'avatarMundoDinamica', 'modoCameraMundoDinamica'],
     "import_principal": "import { dentroMundoDinamica, avatarMundoDinamica, modoCameraMundoDinamica, trocarDentroMundoDinamica, trocarAvatarMundoDinamica, trocarModoCameraMundoDinamica } from './modulos/estado-mundo-dinamica.js';\n"},
    {"nome": "estado-construcao", "arquivo": "js/modulos/estado-construcao.js", "reatribuidos": ['construcaoAtiva', 'construcaoItem', 'construcaoFantasma', 'construcaoRotY', 'construcaoGrade', 'construcaoColidindo', 'construcaoUidOrigem'],
     "pecas": [('let construcaoAtiva=false, construcaoItem=null, construcaoFantasma=null, construcaoRotY=0, construcaoGrade=false, construcaoColidindo=false, construcaoUidOrigem=null;\n', 'let construcaoAtiva=false, construcaoItem=null, construcaoFantasma=null, construcaoRotY=0, construcaoGrade=false, construcaoColidindo=false, construcaoUidOrigem=null;\n', "// [BUGFIX v373.139b] PIVOS_EIXOS_PREVIEW_AVATAR e TAMANHO_EIXO_PREVIEW_AVATAR\n// movidas pra cá pelo mesmo motivo do bloco acima: eram `const` declaradas\n")],
     "cab": cab_generico("estado-construcao", "Estado do modo construção. Reatribuídos fora daqui: use os setters `trocar*` (`construcaoRotY += x` vira `trocarConstrucaoRotY(construcaoRotY + (x))`)."),
     "exports": ['construcaoAtiva', 'construcaoItem', 'construcaoFantasma', 'construcaoRotY', 'construcaoGrade', 'construcaoColidindo', 'construcaoUidOrigem'],
     "import_principal": "import { construcaoAtiva, construcaoItem, construcaoFantasma, construcaoRotY, construcaoGrade, construcaoColidindo, construcaoUidOrigem, trocarConstrucaoAtiva, trocarConstrucaoItem, trocarConstrucaoFantasma, trocarConstrucaoRotY, trocarConstrucaoGrade, trocarConstrucaoColidindo, trocarConstrucaoUidOrigem } from './modulos/estado-construcao.js';\n"},
    {"nome": "estado-poses-casa", "arquivo": "js/modulos/estado-poses-casa.js", "reatribuidos": ['posSaidaCasa', 'painelMoveisAberto', 'poseAvatarJogador', 'movelPosadoAtual', 'movelPoseProximo', 'conversandoAvatarTempoRestante', 'faseConversaAvatar'],
     "pecas": [("let posSaidaCasa = null;", "let faseConversaAvatar = 0;\n", "const camera = new THREE.PerspectiveCamera")],
     "cab": cab_generico("estado-poses-casa", "Estado de saída de casa, painel de móveis, poses sentar/deitar e gesto de conversa do avatar. Reatribuídos fora daqui: use os setters `trocar*`."),
     "exports": ['posSaidaCasa', 'painelMoveisAberto', 'poseAvatarJogador', 'movelPosadoAtual', 'movelPoseProximo', 'conversandoAvatarTempoRestante', 'faseConversaAvatar', 'RAIO_INTERACAO_MOVEL_POSE', 'DURACAO_GESTO_CONVERSA'],
     "import_principal": "import { posSaidaCasa, painelMoveisAberto, poseAvatarJogador, movelPosadoAtual, movelPoseProximo, conversandoAvatarTempoRestante, faseConversaAvatar, RAIO_INTERACAO_MOVEL_POSE, DURACAO_GESTO_CONVERSA, trocarPosSaidaCasa, trocarPainelMoveisAberto, trocarPoseAvatarJogador, trocarMovelPosadoAtual, trocarMovelPoseProximo, trocarConversandoAvatarTempoRestante, trocarFaseConversaAvatar } from './modulos/estado-poses-casa.js';\n"},
    {"nome": "estado-editor-avatar", "arquivo": "js/modulos/estado-editor-avatar.js", "reatribuidos": ['editorAvatarObj'],
     "pecas": [("let editorAvatarObj = null;\n", "let editorAvatarObj = null;\n", "//     restante do código.")],
     "cab": cab_generico("estado-editor-avatar", "Referência ao avatar do Editor (prévia). Reatribuída fora daqui: use o setter `trocarEditorAvatarObj`."),
     "exports": ['editorAvatarObj'],
     "import_principal": "import { editorAvatarObj, trocarEditorAvatarObj } from './modulos/estado-editor-avatar.js';\n"},
    {"nome": "camera-principal", "arquivo": "js/modulos/camera-principal.js", "reatribuidos": [],
     "pecas": [("const PIVOS_EIXOS_PREVIEW_AVATAR = [", "cena.add(cameraRig);\n", "// =====================================================================\n// PERFIL DE QUALIDADE ADAPTATIVO")],
     "cab": cab_generico("camera-principal", "Câmera principal, rig da câmera e constantes dos eixos de prévia do avatar.", "import { THREE } from '../nucleo/carregador-three.js';\nimport { cena } from './cena-base.js';\n"),
     "exports": ['PIVOS_EIXOS_PREVIEW_AVATAR', 'TAMANHO_EIXO_PREVIEW_AVATAR', 'camera', 'cameraRig'],
     "import_principal": "import { PIVOS_EIXOS_PREVIEW_AVATAR, TAMANHO_EIXO_PREVIEW_AVATAR, camera, cameraRig } from './modulos/camera-principal.js';\n"},
]

LOTES_JSONS = [RAIZ / "dados" / "lotes-onda1.json", RAIZ / "dados" / "lotes-onda1-2.json", RAIZ / "dados" / "lotes-onda1-3.json", RAIZ / "dados" / "lotes-onda1-4.json", RAIZ / "dados" / "lotes-onda1-5.json"]  # passadas em ordem; cada uma planejada sobre o principal da anterior


def cortes_de_lotes():
    """Cortes da Onda 1 (folhas): lotes contíguos de function/const fechadas, planejados por tools/planejar_lotes.mjs."""
    out = []
    for m in [m for arq in LOTES_JSONS if arq.exists() for m in json.loads(arq.read_text(encoding="utf-8"))["modulos"]]:
        nomes = [n for pc in m["pecas"] for n in pc["nomes"]]
        imports = "import { THREE } from '../nucleo/carregador-three.js';\n" if m["usaTHREE"] else ""
        deps = m.get("deps", {})  # 3ª passada: imports entre lotes (sempre de módulos de passadas anteriores: grafo acíclico)
        imports += "".join("import { %s } from './%s.js';\n" % (", ".join(ns), mod) for mod, ns in deps.items())
        out.append({"nome": m["nome"], "arquivo": f"js/modulos/{m['nome']}.js", "reatribuidos": [], "lote": True, "usa_three": m["usaTHREE"], "deps_lotes": list(deps),
                    "pecas": [(pc["ini"], pc["fim"], pc["apos"]) for pc in m["pecas"]],
                    "cab": cab_generico(m["nome"], "Lote de funções/constantes folha (fechadas: só usam o próprio lote, THREE e globais do navegador), movidas na Etapa 6.", imports),
                    "exports": nomes,
                    "import_principal": "import { " + ", ".join(nomes) + " } from './modulos/" + m["nome"] + ".js';\n"})
    return out


CORTES_GENERICOS += cortes_de_lotes()
_lotes_boot = [c for c in CORTES_GENERICOS if c.get("lote")]
if _lotes_boot:
    _decl = "".join("declarar('%s', { depende: %s, descricao: 'Lote de funções/constantes folha movidas na Etapa 6 (%d peças).' });\n"
                    % (c["nome"], str((["carregador-three"] if c["usa_three"] else []) + c["deps_lotes"]), len(c["pecas"])) for c in _lotes_boot)
    BOOTSTRAP_JS = BOOTSTRAP_JS.replace("declarar('modulo-principal'", _decl + "declarar('modulo-principal'", 1)
    BOOTSTRAP_JS = BOOTSTRAP_JS.replace("'camera-principal'], descricao: 'Jogo legado", "'camera-principal', " + ", ".join("'%s'" % c["nome"] for c in _lotes_boot) + "], descricao: 'Jogo legado", 1)


def extrair_generico(modulo: str, spec: dict):
    """Corta trechos verbatim (com âncora seguinte) e reescreve reatribuições externas via AST. Devolve (novo, {arquivo: texto}, info)."""
    corpo_ant = corpo_principal(modulo)
    partes, resto = [], modulo
    for ini, fim, apos in spec["pecas"]:
        if resto.count(ini) != 1 or resto.count(fim) != 1 or resto.count(apos) != 1:
            sys.exit(f"ERRO: âncoras de {spec['nome']} ausentes/duplicadas: {ini[:40]}")
        a = resto.index(ini); b = resto.index(fim) + len(fim)
        if not a < b or not resto[b:].startswith(apos):
            sys.exit(f"ERRO: o trecho de {spec['nome']} não é seguido pela âncora esperada: {ini[:40]}")
        partes.append(resto[a:b]); resto = resto[:a] + resto[b:]
    edicoes = []
    if spec["reatribuidos"]:
        resto, edicoes = reescrever_atribuicoes(resto, spec["reatribuidos"])
    if spec.get("import_principal"):  # o import só entra no principal depois do corte (evita redeclaração nos cortes anteriores)
        marca_imp = "import { marcar as __marcar, concluir as __concluir } from './nucleo/registro-modulos.js';\n"
        if resto.count(marca_imp) != 1:
            sys.exit("ERRO: âncora de import do principal ausente/duplicada.")
        resto = resto.replace(marca_imp, spec["import_principal"] + marca_imp, 1)
    corpo_trechos = "".join(f"//>>> TRECHO ORIGINAL {i + 1}\n{t}//<<< FIM DO TRECHO ORIGINAL {i + 1}\n" for i, t in enumerate(partes))
    rodape = "\n" + setters(spec["reatribuidos"]) + "export { " + ", ".join(spec["exports"]) + " };\n" + f"concluir('{spec['nome']}', __t0);\n"
    info = {"nome": spec["nome"], "trechos_sha256": [sha(t.encode("utf-8")) for t in partes],
            "trechos_bytes": [len(t.encode("utf-8")) for t in partes], "ancoras_apos": [a for _, _, a in spec["pecas"]],
            "edicoes": edicoes, "lote": bool(spec.get("lote")), "anterior_sha256": sha(corpo_ant.encode("utf-8")), "resto_sha256": sha(corpo_principal(resto).encode("utf-8"))}
    return resto, {spec["arquivo"]: spec["cab"] + corpo_trechos + rodape}, info


# Mudanças de comportamento AUTORIZADAS, só na versão modular (o original não muda). Cada trecho antigo tem de ser único.
AJUSTES = [  # (nome, antigo, novo)
    ("pulo-registro", "'nado_entrada', 'nado_saida', 'nado_bracada']);", "'nado_entrada', 'nado_saida', 'nado_bracada', 'pulo']);"),
    ("pulo-carga", "      carregarAudioSerReal('jogador_nado_entrada');\n",
     "      carregarAudioSerReal('jogador_nado_entrada');\n      carregarAudioSerReal('jogador_pulo');\n"),
    ("pulo-toque", "  if(somG1LabTocarE9('pulo')) return; // [E9] Lab\n",
     "  if(!sonsNaturaisMudo && tocarAudioSerReal('jogador_pulo')) return; // [ajuste modular] arquivo enviado; sem ele, som antigo\n"
     "  if(somG1LabTocarE9('pulo')) return; // [E9] Lab\n"),
    ('malignos-patrulha',
     '    ia.alvo=alvoMalignoObj;\n',
     '    // [ajuste modular] o alvo da perseguição não sobrescreve mais o destino da patrulha (eles ficavam parados)\n'),
    ('malignos-percepcao-funcao',
     'function atualizarMalignos(delta) {\n',
     "// [ajuste modular] Percepção dos malignos: reage após um instante, não desiste na borda do alcance e,\n// ao perder o jogador de vista, procura por alguns segundos onde o viu por último.\nfunction hubPercepcaoMaligno(ia, dist, perfil, alvoPos, delta){\n  const perseguindo = ia.estadoMaligno === 'hostil' && dist <= perfil.hostil * 1.3;\n  if(perseguindo || dist < perfil.alerta || dist <= perfil.hostil){\n    ia.hubUltimaPos = (ia.hubUltimaPos || new THREE.Vector3()).copy(alvoPos);\n    ia.hubMemoria = 4;\n    if(perseguindo) return 'hostil';\n    if(dist > perfil.hostil){ ia.hubReacao = 0; return 'alerta'; }\n    ia.hubReacao = (ia.hubReacao || 0) + delta;\n    return ia.hubReacao >= 0.35 ? 'hostil' : 'alerta';\n  }\n  ia.hubReacao = 0;\n  if(ia.hubMemoria > 0){ ia.hubMemoria -= delta; return 'busca'; }\n  return 'patrulha';\n}\n\nfunction atualizarMalignos(delta) {\n"),
    ('malignos-percepcao-estado',
     "    if (distAlvoMaligno < perfil.alerta && distAlvoMaligno > perfil.hostil) {\n      ia.estadoMaligno = 'alerta';\n      if (ia.sprite) ia.sprite.userData.atualizarTexto(alvoMalignoTipo === 'npc' ? '😨 ' + ent.item.nome : '⚠️ ' + ent.item.nome);\n    } else if (distAlvoMaligno <= perfil.hostil) {\n      // NOVO (v86, IA de curiosidade): registra o barulho só na TRANSIÇÃO\n      // pra hostil (não repete todo frame enquanto durar o combate) — um\n      // NFT maligno engajando o jogador de perto é um evento notável que\n      // NPCs livres nas proximidades podem notar e ir espiar.\n      if (ia.estadoMaligno !== 'hostil') {\n        registrarBarulho(pos.x, pos.z, 20, 5, tempoTotal);\n        registrarPressaoTerritorialDinamicaMaligno(pos.x, pos.z, 1.2);\n        registrarEventoTerritorialMaligno(pos.x, pos.z, 'engajamento', 1.0);\n      }\n      ia.estadoMaligno = 'hostil';\n      if (ia.sprite) ia.sprite.userData.atualizarTexto('⚔️ ' + ent.item.nome);\n    } else {\n      ia.estadoMaligno = 'patrulha';\n      if (ia.sprite) ia.sprite.userData.atualizarTexto(ent.item.nome);\n    }\n",
     "    const estadoPercebido = hubPercepcaoMaligno(ia, distAlvoMaligno, perfil, alvoMalignoPos, delta);\n    if (estadoPercebido === 'alerta') {\n      ia.estadoMaligno = 'alerta';\n      if (ia.sprite) ia.sprite.userData.atualizarTexto(alvoMalignoTipo === 'npc' ? '😨 ' + ent.item.nome : '⚠️ ' + ent.item.nome);\n    } else if (estadoPercebido === 'hostil') {\n      // NOVO (v86, IA de curiosidade): registra o barulho só na TRANSIÇÃO\n      // pra hostil (não repete todo frame enquanto durar o combate) — um\n      // NFT maligno engajando o jogador de perto é um evento notável que\n      // NPCs livres nas proximidades podem notar e ir espiar.\n      if (ia.estadoMaligno !== 'hostil') {\n        registrarBarulho(pos.x, pos.z, 20, 5, tempoTotal);\n        registrarPressaoTerritorialDinamicaMaligno(pos.x, pos.z, 1.2);\n        registrarEventoTerritorialMaligno(pos.x, pos.z, 'engajamento', 1.0);\n      }\n      ia.estadoMaligno = 'hostil';\n      if (ia.sprite) ia.sprite.userData.atualizarTexto('⚔️ ' + ent.item.nome);\n    } else if (estadoPercebido === 'busca') {\n      ia.estadoMaligno = 'busca';\n      if (ia.sprite) ia.sprite.userData.atualizarTexto('❓ ' + ent.item.nome);\n    } else {\n      ia.estadoMaligno = 'patrulha';\n      if (ia.sprite) ia.sprite.userData.atualizarTexto(ent.item.nome);\n    }\n"),
    ('malignos-busca',
     "    } else if (ia.estadoMaligno === 'alerta') {\n",
     "    } else if (ia.estadoMaligno === 'busca') {\n      const dir = new THREE.Vector3().subVectors(ia.hubUltimaPos, pos);\n      dir.y = 0;\n      if (dir.length() > 1) {\n        dir.normalize();\n        pos.x += dir.x * ia.velocidade * delta * (perfil.alertaMov || 0.5);\n        pos.z += dir.z * ia.velocidade * delta * (perfil.alertaMov || 0.5);\n        ent.obj.rotation.y = Math.atan2(dir.x, dir.z);\n      } else {\n        ent.obj.rotation.y += delta * 1.8; // chegou: olha em volta\n      }\n    } else if (ia.estadoMaligno === 'alerta') {\n"),
    ('lobos-passo-funcao',
     'function atualizarLobosSelvagens(delta){\n',
     'function atualizarLobosSelvagens(deltaQuadro){\n'),
    ('lobos-passo',
     '    if(lobo._emVinganca) return;\n    const p = lobo.obj.position;\n    // [NOVO — Item 22a] Posição no início do frame, pra medir a\n    // velocidade REAL de deslocamento no fim (ver `animarPatasLobo`).\n    const _posAntesPatasLoboX',
     '    let delta = deltaQuadro; // [ajuste modular] passo próprio de cada lobo\n    if(lobo._emVinganca) return;\n    if(lobo.hubGeloAte > tempoTotal) return; // preso na pedra de gelo\n    const p = lobo.obj.position;\n    // [NOVO — Item 22a] Posição no início do frame, pra medir a\n    // velocidade REAL de deslocamento no fim (ver `animarPatasLobo`).\n    const _posAntesPatasLoboX'),
    ('lobos-distantes',
     '      if(distAvatar > RAIO_LOD_LOBO_ATIVO){\n        lobo._proximaAtualizacaoLOD = (lobo._proximaAtualizacaoLOD||0) - delta;\n        if(lobo._proximaAtualizacaoLOD > 0) return; // mantém o último estado/posição até o próximo tick\n        lobo._proximaAtualizacaoLOD = INTERVALO_LOD_LOBO_THROTTLE;\n      }\n',
     '      if(distAvatar > RAIO_LOD_LOBO_ATIVO){\n        lobo.hubTempoAcumulado = (lobo.hubTempoAcumulado || 0) + delta;\n        lobo._proximaAtualizacaoLOD = (lobo._proximaAtualizacaoLOD||0) - delta;\n        if(lobo._proximaAtualizacaoLOD > 0) return; // mantém o último estado/posição até o próximo tick\n        lobo._proximaAtualizacaoLOD = INTERVALO_LOD_LOBO_THROTTLE;\n        delta = lobo.hubTempoAcumulado; // [ajuste modular] anda o tempo todo que passou, não só um quadro\n        lobo.hubTempoAcumulado = 0;\n      }else{\n        lobo.hubTempoAcumulado = 0;\n      }\n'),
    ('lobos-aviso',
     '          if(ameacaMaisPerto === grupoAvatar.position) vibrarCelular(120); // [NOVO — vibração] só quando o rosnado é contra o jogador\n',
     "          if(ameacaMaisPerto === grupoAvatar.position) vibrarCelular(120); // [NOVO — vibração] só quando o rosnado é contra o jogador\n          // [ajuste modular] quem rosna avisa os companheiros próximos, que também ficam em alerta\n          for(const outro of matilha.lobos){\n            if(outro === lobo || outro.estado !== 'territorial' || outro.domesticado || outro._emVinganca || outro.confianca > 0) continue;\n            if(outro.obj.position.distanceTo(p) > RAIO_DETECCAO_BASE_LOBO) continue;\n            outro.estado = 'alerta';\n            outro.hubAvisado = true; // avisado mantém o alerta mesmo sem ver quem chegou\n            outro.timerEstado = TEMPO_ALERTA_LOBO_MIN + Math.random()*(TEMPO_ALERTA_LOBO_MAX-TEMPO_ALERTA_LOBO_MIN);\n            outro.alvo = null;\n            if(!outro.enfurecido) aplicarCorOlhosLobo(outro, COR_OLHO_ALERTA_LOBO, INTENSIDADE_OLHO_ALERTA_LOBO);\n          }\n"),
    ('lobos-retorno',
     "      case 'retornando':\n        {\n          const dirOrigem = new THREE.Vector3().subVectors(lobo.origem, p);\n          dirOrigem.y = 0;\n          const distOrigem = dirOrigem.length();\n          if(distOrigem < 1){\n",
     "      case 'retornando':\n        {\n          // [ajuste modular] já de volta ao território, o lobo torna a notar quem chega perto\n          if(distAmeaca < raioDeteccao*0.75 && Math.hypot(p.x-matilha.centro.x, p.z-matilha.centro.z) < matilha.raio){\n            lobo.estado = 'alerta';\n            lobo.timerEstado = TEMPO_ALERTA_LOBO_MIN + Math.random()*(TEMPO_ALERTA_LOBO_MAX-TEMPO_ALERTA_LOBO_MIN);\n            if(!lobo.enfurecido) aplicarCorOlhosLobo(lobo, COR_OLHO_ALERTA_LOBO, INTENSIDADE_OLHO_ALERTA_LOBO);\n            tocarSomRosnadoLobo(lobo);\n            break;\n          }\n          const dirOrigem = new THREE.Vector3().subVectors(lobo.origem, p);\n          dirOrigem.y = 0;\n          const distOrigem = dirOrigem.length();\n          if(distOrigem < 1){\n"),
    ('lobos-aviso-mantem',
     "        if(distAmeaca > raioDeteccao * 1.3){\n          // ameaça foi embora antes do lobo terminar de avaliar — volta a patrulhar sem perseguir\n          lobo.estado = 'territorial';\n",
     "        if(distAmeaca > raioDeteccao * (lobo.hubAvisado ? 2.2 : 1.3)){\n          // ameaça foi embora antes do lobo terminar de avaliar — volta a patrulhar sem perseguir\n          lobo.hubAvisado = false;\n          lobo.estado = 'territorial';\n"),
    ('lobos-aviso-persegue',
     "        if(lobo.timerEstado <= 0) lobo.estado = 'perseguindo';\n",
     "        if(lobo.timerEstado <= 0){ lobo.estado = 'perseguindo'; lobo.hubAvisado = false; }\n"),
    ('gelo-pedra',
     'function ativarCongelamentoVisualEntidade(ent){\n',
     "// [ajuste modular] a bola de gelo prende o inimigo dentro de uma pedra de gelo\nvar hubPedrasGelo = [];\nfunction hubPedraGelo(ent, segundos){\n  if(!ent || !ent.obj || !ent.obj.parent) return;\n  const ate = tempoTotal + segundos;\n  ent.hubGeloAte = ate;\n  const antiga = hubPedrasGelo.find(r => r.ent === ent);\n  if(antiga){ antiga.ate = ate; return; }\n  const caixa = new THREE.Box3();\n  ent.obj.updateWorldMatrix(true, true);\n  ent.obj.traverse(o => { if(o.isMesh && o.visible) caixa.expandByObject(o); });\n  if(caixa.isEmpty()) caixa.setFromCenterAndSize(ent.obj.position, new THREE.Vector3(1.5, 1.5, 1.5));\n  const tam = caixa.getSize(new THREE.Vector3());\n  const raio = Math.min(4, Math.max(0.9, Math.max(tam.x, tam.y, tam.z) * 0.62));\n  const bloco = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: 0xbfeaff, emissive: 0x1d4a66, transparent: true, opacity: 0.62, depthWrite: false, flatShading: true }));\n  bloco.scale.setScalar(raio);\n  caixa.getCenter(bloco.position);\n  bloco.name = 'hub-pedra-gelo';\n  cena.add(bloco);\n  hubPedrasGelo.push({ ent, bloco, ate, x: ent.obj.position.x, z: ent.obj.position.z, giro: ent.obj.rotation.y });\n}\nfunction hubAtualizarPedrasGelo(){\n  for(let i = hubPedrasGelo.length - 1; i >= 0; i--){\n    const r = hubPedrasGelo[i], o = r.ent.obj;\n    if(tempoTotal >= r.ate || !o || !o.parent || !o.visible){\n      cena.remove(r.bloco); r.bloco.geometry.dispose(); r.bloco.material.dispose();\n      r.ent.hubGeloAte = 0; hubPedrasGelo.splice(i, 1);\n      continue;\n    }\n    o.position.x = r.x; o.position.z = r.z; o.rotation.y = r.giro; // preso no lugar\n  }\n}\nfunction ativarCongelamentoVisualEntidade(ent){\n"),
    ('gelo-acerto',
     "    aplicarEfeito(ent, 'congelamento', { duracao: DURACAO_CONGELAMENTO_FLOR });\n",
     "    aplicarEfeito(ent, 'congelamento', { duracao: DURACAO_CONGELAMENTO_FLOR });\n    hubPedraGelo(ent, chefesAtivos.includes(ent) ? DURACAO_CONGELAMENTO_FLOR / 2 : DURACAO_CONGELAMENTO_FLOR);\n"),
    ('gelo-quadro',
     '    atualizarEntidadesMundo(delta);\n',
     '    atualizarEntidadesMundo(delta);\n    hubAtualizarPedrasGelo(); // [ajuste modular] depois das IAs: quem está no gelo não se move\n'),
    ('gelo-cobra',
     "    ch6SerpFerir(b.tipo === 'fogo' ? K.danoFogo : K.danoGelo, b.tipo === 'fogo' ? K.pesoFogo : K.pesoGelo, b.tipo);\n",
     "    if(b.tipo === 'gelo' && ch6SerpAtordoar(DURACAO_CONGELAMENTO_FLOR, tempoTotal)) hubPedraGelo({ obj: HUB_SERP_EST.grupo }, DURACAO_CONGELAMENTO_FLOR);\n    ch6SerpFerir(b.tipo === 'fogo' ? K.danoFogo : K.danoGelo, b.tipo === 'fogo' ? K.pesoFogo : K.pesoGelo, b.tipo);\n"),
    ('cobra-persegue',
     '  const d = Math.hypot(jx - E.pos.x, jz - E.pos.z); S.dist = d; const vis = d <= K.distVisivel;',
     "  // [ajuste modular] a serpente sai do ninho atrás do avatar e volta quando ele escapa\n  if(!E.hubCasa) E.hubCasa = { x: E.pos.x, z: E.pos.z };\n  if(!S.forcado && !(HUB_SERP5_EST && HUB_SERP5_EST.pacCalc) && !ch6S.derrotada){\n    const longeDoNinho = Math.hypot(jx - E.hubCasa.x, jz - E.hubCasa.z);\n    const persegue = Math.hypot(jx - E.pos.x, jz - E.pos.z) < C.curiosa && longeDoNinho < 40 && S.estado !== 'dormindo';\n    const ax = persegue ? jx : E.hubCasa.x, az = persegue ? jz : E.hubCasa.z;\n    const falta = Math.hypot(ax - E.pos.x, az - E.pos.z), pare = persegue ? 5 : 0.2;\n    if(falta > pare){\n      const passo = Math.min(falta - pare, (persegue ? 3.2 : 2) * dt);\n      const nx = E.pos.x + (ax - E.pos.x) / falta * passo, nz = E.pos.z + (az - E.pos.z) / falta * passo;\n      if(!(typeof estaEmAguaReal === 'function' && estaEmAguaReal(nx, nz))){\n        const ny = alturaTerrenoAvatar(nx, nz);\n        if(Number.isFinite(ny)){ E.pos.x = nx; E.pos.y = ny; E.pos.z = nz; E.grupo.position.set(nx, ny, nz); }\n      }\n    }\n  }\n  const d = Math.hypot(jx - E.pos.x, jz - E.pos.z); S.dist = d; const vis = d <= K.distVisivel;"),
]

# Correções em blocos clássicos, só na versão modular: índice do bloco -> [(nome, antigo, novo)]
AJUSTES_BLOCOS = {
    113: [
        ('gel-funcoes', '  var ultimo = 0, rodando = false;\n', "  /* [ajuste modular] Gelatinas bravas: reagem quando ameaçadas. ?gelatinasBravas=off desliga. */\n  var MANSA = /[?&]gelatinasBravas=off(?:&|$)/.test(Q), TIROS = [], gTiro = null;\n  function alertar(x, z){ if(MANSA) return; E.lista.forEach(function(o){ if(o.vivo && Math.hypot(o.x - x, o.z - z) < 12) o.alerta = 6; }); }\n  function limparTiros(){ TIROS.forEach(function(t){ window.cena.remove(t.m); }); TIROS.length = 0; }\n  function atirar(e, av){\n    if(TIROS.length >= 6) return; if(!gTiro) gTiro = new T.SphereGeometry(0.24, 8, 6);\n    var m = new T.Mesh(gTiro, mat.ar); m.name = 'gelTiro'; m.position.set(e.x, e.y + 0.4, e.z); window.cena.add(m);\n    var dx = av.position.x - e.x, dy = av.position.y + 0.9 - (e.y + 0.4), dz = av.position.z - e.z, d = Math.hypot(dx, dy, dz) || 1;\n    TIROS.push({ m:m, vx:dx / d * 9, vy:dy / d * 9, vz:dz / d * 9, vida:2.5 });\n  }\n  function moverTiros(dt, p, av){\n    for(var i = TIROS.length - 1; i >= 0; i--){ var t = TIROS[i], q = t.m.position; q.x += t.vx * dt; q.y += t.vy * dt; q.z += t.vz * dt; t.vida -= dt;\n      var acertou = Math.hypot(q.x - av.position.x, q.z - av.position.z) < 0.7 && Math.abs(q.y - av.position.y - 0.9) < 1.1;\n      if(acertou && E.danoCd <= 0){ E.danoCd = 1.4; try{ p.danoJogador(1, 'Gelatina'); }catch(_){} }\n      if(acertou || t.vida <= 0 || q.y < p.terreno(q.x, q.z)){ window.cena.remove(t.m); TIROS.splice(i, 1); } }\n  }\n  /* devolve a posição de quem está bravo ou voltando para casa; null = passeio normal */\n  function brava(e, px, pz, dt, g, p, av, i){\n    if(MANSA) return null;\n    var ar = e.k === 'ar', ax = av.position.x, az = av.position.z, d = Math.hypot(ax - e.x, az - e.z);\n    if(d < (ar ? 12 : 7)) e.alerta = Math.max(e.alerta || 0, 4);\n    if(e.alerta > 0) e.alerta -= dt;\n    var bravo = e.alerta > 0 && d < (ar ? 24 : 18) && Math.hypot(ax - e.cx, az - e.cz) < (ar ? 26 : 18) && Math.hypot(ax, az) >= DIST_PRACA;\n    e.aviso = false;\n    if(!bravo && !e.modo) return null;\n    e.modo = true;\n    var x = e.x, z = e.z, y, mx = bravo ? ax : px, mz = bravo ? az : pz, dx = mx - x, dz = mz - z, L = Math.hypot(dx, dz), andou = false;\n    if(e.bote > 0){ /* 0,45 s encolhida (aviso) e 0,5 s de salto */\n      e.bote -= dt;\n      if(e.bote > 0.5) e.g.scale.set(1.3, 0.65, 1.3);\n      else { var f = 1 - Math.max(0, e.bote) / 0.5; x = e.bx0 + (e.bx1 - e.bx0) * f; z = e.bz0 + (e.bz1 - e.bz0) * f; e.g.scale.set(0.85, 1.25, 0.85); }\n      if(e.bote <= 0){ e.g.scale.set(1, 1, 1); e.pausa = 1.5; }\n    }\n    else if(e.pausa > 0) e.pausa -= dt;\n    else if(!ar && bravo && L < 3.5){ e.bote = 0.95; e.bx0 = x; e.bz0 = z; e.bx1 = mx; e.bz1 = mz; }\n    else if(L > 0.01 && !(ar && bravo && L < 6)){\n      var v = Math.min(L, (ar ? 4 : 3.2) * dt), nx = x + dx / L * v, nz = z + dz / L * v;\n      if(ar || !bravo || (!g.agua(nx, nz) && Math.hypot(nx - e.cx, nz - e.cz) < 14)){ x = nx; z = nz; andou = true; } }\n    if(ar){\n      var alvoAlt = bravo ? 2.6 : e.alt; if(e.h === undefined) e.h = e.alt; e.h += (alvoAlt - e.h) * Math.min(1, dt * 2);\n      y = p.terreno(x, z) + e.h + Math.sin(E.t * 2 + i) * 0.4;\n      if(bravo && d < 14){ if(e.tiro === undefined) e.tiro = 0.9; e.tiro -= dt;\n        if(e.tiro < 0.45){ e.aviso = true; e.g.scale.set(1.25, 1.25, 1.25); }\n        if(e.tiro <= 0){ e.tiro = 2.5; e.aviso = false; e.g.scale.set(1, 1, 1); atirar(e, av); } }\n    } else y = p.terreno(x, z) + (e.bote > 0 && e.bote <= 0.5 ? Math.sin((1 - e.bote / 0.5) * Math.PI) * 0.9 : andou ? Math.abs(Math.sin(E.t * 9 + i)) * 0.18 : 0);\n    if(L > 0.05) e.g.rotation.y = Math.atan2(dx, dz);\n    if(!bravo && Math.hypot(px - x, pz - z) < 0.3 && (!ar || Math.abs(e.h - e.alt) < 0.3)){ e.modo = false; e.h = undefined; }\n    return { x:x, y:y, z:z };\n  }\n  var ultimo = 0, rodando = false;\n"),
        ('gel-golpe-perto', 'E.atq = a0; E.atqJanela = 0.35; E.atqId++;', 'E.atq = a0; E.atqJanela = 0.35; E.atqId++; alertar(av.position.x, av.position.z);'),
        ('gel-esconde', 'if(!noHub || ocupado){ ', 'if(!noHub || ocupado){ limparTiros(); '),
        ('gel-tiros', '    var ax = av.position.x, az = av.position.z;\n', '    moverTiros(dt, p, av);\n    var ax = av.position.x, az = av.position.z;\n'),
        ('gel-renasce', "e.vivo = true; e.hp = (e.k === 'ar' ? 2 : 1);", "e.x = e.cx; e.z = e.cz; e.modo = false; e.alerta = 0; e.bote = 0; e.pausa = 0; e.h = undefined; e.vivo = true; e.hp = (e.k === 'ar' ? 2 : 1);"),
        ('gel-move', '      e.x = x; e.y = y; e.z = z; e.g.position.set(x, y, z);\n', '      var br = brava(e, x, z, dt, g, p, av, i); if(br){ x = br.x; y = br.y; z = br.z; }\n      e.x = x; e.y = y; e.z = z; e.g.position.set(x, y, z);\n'),
        ('gel-atingida', 'if(golpe){ e.hp -= 1;', 'if(golpe){ alertar(e.x, e.z); e.hp -= 1;'),
        ('gel-escala', 'else if(e.g.scale.x !== 1 && e.rec <= 0)', 'else if(e.g.scale.x !== 1 && e.rec <= 0 && !(e.bote > 0) && !e.aviso)'),
    ],
    18: [("mundo-sombrio-estruturas",
          "  function remover(d){",
          "  function remover(d){ /* [ajuste modular] leva junto a estrutura, a luz e os selos do ponto */ "
          "if(d?.fisico){cena.remove(d.fisico);d.fisico.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&!Array.isArray(o.material))o.material.dispose();});d.fisico=null;} "
          "if(d?._selos295){d._selos295.forEach(o=>{cena.remove(o);o.geometry.dispose();o.material.dispose();});d._selos295=null;} "
          "window.__mundoSombrio4EFisico?.pontos.delete(d?.id);"),
         ("mundo-sombrio-vazamento",
          "    cena.add(g); d.mesh=g; return d;\n",
          "    cena.add(g); d.mesh=g; estado4e.ativos.set(d.id,d); return d; // [ajuste modular] sem isto, cada quadro criava tudo de novo\n")],
}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--static-url", default="/static/jogo/")
    args = ap.parse_args()
    base = args.static_url if args.static_url.endswith("/") else args.static_url + "/"

    bruto = ORIGINAL.read_bytes()
    if sha(bruto) != SHA_ORIGINAL:
        sys.exit("ERRO: o arquivo original não confere com o sha256 registrado.")
    s = bruto.decode("utf-8")
    blocos = json.loads(BLOCOS.read_text(encoding="utf-8"))
    assert len(blocos) == 121

    saida_static = RAIZ / "static" / "jogo"
    saida_html = RAIZ / "apps" / "hub" / "jogo_modular"
    if saida_static.exists():
        shutil.rmtree(saida_static)
    saida_html.mkdir(parents=True, exist_ok=True)

    manifesto = {"original_sha256": SHA_ORIGINAL, "static_url": base, "blocos": [], "audio": [], "vendor": []}
    partes, cursor = [], 0

    for i, b in enumerate(blocos):
        tag, attrs, ini, fim = b["tag"], b["attrs"], b["start"], b["end"]
        fecha = f"</{tag}>"
        assert s[fim:fim + len(fecha)] == fecha, f"bloco {i}: fechamento inesperado"
        abre = s.rfind(f"<{tag}", 0, ini)
        assert s[abre:ini].endswith(">") and s.count(">", abre, ini) == 1, f"bloco {i}: abertura inesperada"
        conteudo = s[ini:fim]
        fim_total = fim + len(fecha)
        partes.append(s[cursor:abre])
        cursor = fim_total
        ident = attrs.get("id")
        reg = {"indice": i, "tag": tag, "id": ident, "tipo": attrs.get("type"),
               "bytes_originais": len(conteudo.encode("utf-8")), "sha256_original": sha(conteudo.encode("utf-8"))}

        if i == IDX_VENDOR:  # vendor: tratado à parte
            partes.append("@@VENDOR@@")
            reg["destino"] = "vendor/ (ver manifesto.vendor)"
            manifesto["blocos"].append(reg)
            vendor_txt = conteudo
            continue

        if i == IDX_MODULO:
            partes.append(f'<script type="module" src="{base}js/modulo-principal.js"></script>')
            reg["destino"] = "js/modulo-principal.js"
            manifesto["blocos"].append(reg)
            modulo_txt = conteudo
            continue

        if tag == "style":
            rel = f"css/{i:03d}-{ident or 'bloco'}.css"
            escrever(saida_static / rel, conteudo.encode("utf-8"))
            idattr = f' id="{ident}"' if ident else ""
            partes.append(f'<link rel="stylesheet"{idattr} href="{base}{rel}">')
        else:
            rel = f"js/classicos/{i:03d}-{ident or slug(conteudo)}.js"
            for nome, antigo, novo in AJUSTES_BLOCOS.get(i, []):
                conteudo = trocar_unico(conteudo, antigo, novo, nome)
                reg.setdefault("ajustes", []).append({"nome": nome, "antigo": antigo, "novo": novo})
            escrever(saida_static / rel, conteudo.encode("utf-8"))
            idattr = f' id="{ident}"' if ident else ""
            partes.append(f'<script{idattr} src="{base}{rel}"></script>')
        reg["destino"] = rel
        reg["sha256_arquivo"] = sha(conteudo.encode("utf-8"))
        manifesto["blocos"].append(reg)
    partes.append(s[cursor:])
    html = "".join(partes)

    # ---------- vendor (bloco 15) ----------
    b64 = re.findall(r"d\('([A-Za-z0-9+/=]{1000,})'\)", vendor_txt)
    assert len(b64) == 2, "bloco 15: esperado core + module em Base64"
    core, modulo_three = base64.b64decode(b64[0]), base64.b64decode(b64[1])
    assert b"'./three.core.js'" in modulo_three
    emb = re.search(r'window\.__HUB_EMB_SRC=\{(.*?)\};', vendor_txt, re.S).group(1)
    itens = re.findall(r'"([^"]+)":\s*"data:text/javascript;base64,([A-Za-z0-9+/=]+)"', emb)
    assert [k for k, _ in itens] == ["vendor/jsqr/1.4.0/jsQR.js", "vendor/qrcode/1.5.3/qrcode.min.js"]
    vendor_arquivos = {"vendor/three/0.185.0/three.core.js": core,
                       "vendor/three/0.185.0/three.module.js": modulo_three}
    for k, v in itens:
        vendor_arquivos[k] = base64.b64decode(v)
    if (VENDOR_NPM / "examples/jsm/utils/BufferGeometryUtils.js").exists():
        # Copiado SEM alteração e NÃO ligado ao jogo (ver CHECKPOINT: achado R11).
        vendor_arquivos["vendor/three/0.185.0/examples/jsm/utils/BufferGeometryUtils.js"] = \
            (VENDOR_NPM / "examples/jsm/utils/BufferGeometryUtils.js").read_bytes()
        lic = VENDOR_NPM / "LICENSE"
        if lic.exists():
            vendor_arquivos["vendor/three/0.185.0/LICENSE"] = lic.read_bytes()
    for rel, dados in vendor_arquivos.items():
        escrever(saida_static / rel, dados)
        manifesto["vendor"].append({"arquivo": rel, "bytes": len(dados), "sha256": sha(dados)})

    loader = (
        "<script>/* [M3 Onda 0] substitui o bloco 15 (vendor em Base64 + Blob URL). Mesmas globais. */\n"
        "window.__HUB_EMB_SRC={"
        f'"vendor/jsqr/1.4.0/jsQR.js":"{base}vendor/jsqr/1.4.0/jsQR.js",'
        f'"vendor/qrcode/1.5.3/qrcode.min.js":"{base}vendor/qrcode/1.5.3/qrcode.min.js"'
        "};\n"
        f'window.__HUB_URL_THREE=function(){{return "{base}vendor/three/0.185.0/three.module.js";}};\n'
        "</script>"
    )
    # (R12) preload da música de abertura TESTADO e REVERTIDO: a música só é buscada após interação do usuário
    # e <link rel=preload> gera aviso "preloaded but not used" (ver docs/NUCLEO-ONDA0.md).
    html = html.replace("@@VENDOR@@", loader)

    # ---------- áudio + patches do módulo ----------
    modulo = modulo_txt
    for const, nome in AUDIOS.items():
        m = re.search(r'const ' + const + r' = "data:(audio/[a-z]+);base64,([A-Za-z0-9+/=]+)";', modulo)
        if not m or modulo.count(f"const {const} =") != 1:
            sys.exit(f"ERRO: definição de {const} não encontrada/única.")
        ext = EXT_POR_MIME[m.group(1)]
        dados = base64.b64decode(m.group(2))
        mime = m.group(1)
        sha_embutido = sha(dados)
        leve = PASTA_AUDIO_LEVE / f"{nome}.mp3"  # [desempenho] versão menor, só na modular
        if leve.exists():
            dados, ext, mime = leve.read_bytes(), "mp3", "audio/mpeg"
        rel = f"audio/{nome}.{ext}"
        escrever(saida_static / rel, dados)
        modulo = modulo[:m.start()] + f'const {const} = "{base}{rel}";' + modulo[m.end():]
        manifesto["audio"].append({"constante": const, "arquivo": rel, "mime": mime,
                                   "embutido_sha256": sha_embutido,
                                   "bytes": len(dados), "sha256": sha(dados)})
    modulo = patch_decodificacao(modulo, "MUSICA_ABERTURA_DATA_URL", "ctxMusica")
    modulo = patch_decodificacao(modulo, "AUDIO_FAIRYTAIL_QUEST", "ctxFairytail")
    modulo, nucleo_arquivos, nucleo_info = extrair_nucleo(modulo)
    manifesto["nucleo"] = {"arquivos": [], **nucleo_info}
    for rel, texto in nucleo_arquivos.items():
        dados = texto.encode("utf-8"); escrever(saida_static / rel, dados)
        manifesto["nucleo"]["arquivos"].append({"arquivo": rel, "bytes": len(dados), "sha256": sha(dados)})
    modulo, log_arquivos, log_info = extrair_log_diagnostico(modulo)
    manifesto["onda1"] = {"cortes": [{"nome": "log-diagnostico", **log_info, "arquivos": []}]}
    for rel, texto in log_arquivos.items():
        dados = texto.encode("utf-8"); escrever(saida_static / rel, dados)
        manifesto["onda1"]["cortes"][0]["arquivos"].append({"arquivo": rel, "bytes": len(dados), "sha256": sha(dados)})
    modulo, est_arquivos, est_info = extrair_estado_padrao(modulo)
    manifesto["onda1"]["cortes"].append({**est_info, "arquivos": []})
    for rel, texto in est_arquivos.items():
        dados = texto.encode("utf-8"); escrever(saida_static / rel, dados)
        manifesto["onda1"]["cortes"][-1]["arquivos"].append({"arquivo": rel, "bytes": len(dados), "sha256": sha(dados)})
    modulo, ej_arquivos, ej_info = extrair_estado_jogador(modulo)
    manifesto["onda1"]["cortes"].append({**ej_info, "arquivos": []})
    for rel, texto in ej_arquivos.items():
        dados = texto.encode("utf-8"); escrever(saida_static / rel, dados)
        manifesto["onda1"]["cortes"][-1]["arquivos"].append({"arquivo": rel, "bytes": len(dados), "sha256": sha(dados)})
    for spec in CORTES_GENERICOS:
        modulo, g_arquivos, g_info = extrair_generico(modulo, spec)
        manifesto["onda1"]["cortes"].append({**g_info, "arquivos": []})
        for rel, texto in g_arquivos.items():
            dados = texto.encode("utf-8"); escrever(saida_static / rel, dados)
            manifesto["onda1"]["cortes"][-1]["arquivos"].append({"arquivo": rel, "bytes": len(dados), "sha256": sha(dados)})
    for nome, antigo, novo in AJUSTES:
        modulo = trocar_unico(modulo, antigo, novo, nome)
    manifesto["ajustes"] = [{"nome": n, "antigo": a, "novo": b} for n, a, b in AJUSTES]
    escrever(saida_static / "js" / "modulo-principal.js", modulo.encode("utf-8"))
    manifesto["modulo"] = {"arquivo": "js/modulo-principal.js", "bytes": len(modulo.encode("utf-8")),
                           "sha256": sha(modulo.encode("utf-8"))}

    escrever(saida_html / "index.html", html.encode("utf-8"))
    manifesto["html"] = {"bytes": len(html.encode("utf-8")), "sha256": sha(html.encode("utf-8"))}
    (saida_html / "manifesto.json").write_text(json.dumps(manifesto, ensure_ascii=False, indent=1), encoding="utf-8")
    print("OK  html=%d B  modulo=%d B  vendor=%d arq  audio=%d arq" %
          (manifesto["html"]["bytes"], manifesto["modulo"]["bytes"], len(manifesto["vendor"]), len(manifesto["audio"])))


if __name__ == "__main__":
    main()
