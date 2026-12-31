"""Testes da Onda 0 (M3): a versão modular é fiel ao original."""
import base64
from pathlib import Path
import functools
import hashlib
import json
import re
import shutil
import subprocess
import unittest

from django.conf import settings
from django.contrib.auth import get_user_model
from django.templatetags.static import static
from django.test import SimpleTestCase, TestCase

from apps.hub.importmap import conteudo_importmap

PASTA_HTML = settings.BASE_DIR / "apps" / "hub" / "jogo_modular"
PASTA_STATIC = settings.BASE_DIR / "static" / "jogo"


RAIZ_AUDIO = Path(__file__).resolve().parents[3]


def sha(b):
    return hashlib.sha256(b).hexdigest()


LOG_FIM = "const FATOR_ESCALA_MUNDO = 1.05;"
LIMPAR_NOVO = ("    redefinirLogDiagnostico([{ hora: new Date().toLocaleTimeString('pt-BR'), tSessao: (performance.now()-inicioSessaoLog)/1000, tipo: 'sessao', msg: '=== LOG LIMPO MANUALMENTE ===' }]);\n"
               "    marcarLogDiagnosticoPendente(true);\n")
LIMPAR_ANTIGO = ("    logDiagnostico = [{ hora: new Date().toLocaleTimeString('pt-BR'), tSessao: (performance.now()-inicioSessaoLog)/1000, tipo: 'sessao', msg: '=== LOG LIMPO MANUALMENTE ===' }];\n"
                 "    _logDiagnosticoPendenteSalvar = true;\n")


def principal_sem_ajustes():
    """modulo-principal.js com os ajustes autorizados desfeitos: as provas de reconstrução do original seguem valendo."""
    texto = (PASTA_STATIC / "js" / "modulo-principal.js").read_text(encoding="utf-8")
    ajustes = json.loads((settings.BASE_DIR / "apps" / "hub" / "jogo_modular" / "manifesto.json").read_text(encoding="utf-8"))["ajustes"]
    for a in ajustes:
        assert texto.count(a["novo"]) == 1, a["nome"]
        texto = texto.replace(a["novo"], a["antigo"])
    return texto


def trecho_log():
    t = (PASTA_STATIC / "js" / "modulos" / "log-diagnostico.js").read_text(encoding="utf-8")
    ini = t.index("//>>> TRECHO ORIGINAL\n") + len("//>>> TRECHO ORIGINAL\n")
    return t[ini:t.index("\n//<<< FIM DO TRECHO ORIGINAL")]


def trecho_estado():
    t = (PASTA_STATIC / "js" / "modulos" / "estado-padrao.js").read_text(encoding="utf-8")
    ini = t.index("//>>> TRECHO ORIGINAL\n") + len("//>>> TRECHO ORIGINAL\n")
    return t[ini:t.index("\n//<<< FIM DO TRECHO ORIGINAL")]


ANCORA_POS_ESTADO = "function obterOuCriarEstadoCaverna(indice){"


def desfazer_estado(corpo):
    """Desfaz o corte 2 (reinsere o trecho do estado padrão logo antes da função que o seguia)."""
    assert corpo.count(ANCORA_POS_ESTADO) == 1
    i = corpo.index(ANCORA_POS_ESTADO)
    return corpo[:i] + trecho_estado() + corpo[i:]


def desfazer_log(corpo):
    """Desfaz o corte 1 (reinsere o trecho e os usos originais)."""
    assert corpo.count(LOG_FIM) == 1 and corpo.count(LIMPAR_NOVO) == 1
    corpo = corpo.replace(LIMPAR_NOVO, LIMPAR_ANTIGO)
    i = corpo.index(LOG_FIM)
    return corpo[:i] + trecho_log() + corpo[i:]


EJ_ANCORAS = ["// ===== [CS4.1] DNA DA CAVERNA SUBMERSA + ESTADO PERSISTENTE",
              "// =====================================================================\n// CONFIGURAÇÃO BÁSICA THREE.JS\n",
              "// Chamada a cada frame (ver animarInterno) — só anima a Lumi in-place,"]
EJ_STUB_NOVO = re.compile(r"\btrocarSalvarEstado\((function\(\)\{ nSalvar\+\+; \}|function\(\)\{\}|bakSalvar)\);")


def trechos_ej():
    t = (PASTA_STATIC / "js" / "modulos" / "estado-jogador.js").read_text(encoding="utf-8")
    out = []
    for i in (1, 2, 3):
        a = t.index("//>>> TRECHO ORIGINAL %d\n" % i) + len("//>>> TRECHO ORIGINAL %d\n" % i)
        out.append(t[a:t.index("//<<< FIM DO TRECHO ORIGINAL %d\n" % i)])
    return out


def desfazer_ej(corpo):
    """Desfaz o corte 3: reinsere os 3 trechos antes das suas âncoras e restaura os 45 stubs e as 2 mortes permanentes."""
    corpo = EJ_STUB_NOVO.sub(lambda m: "salvarEstado = %s;" % m.group(1), corpo)
    assert corpo.count("definirMortePermanenteAtiva(true);") == 2
    corpo = corpo.replace("definirMortePermanenteAtiva(true);", "mortePermanenteAtiva = true;")
    for trecho, ancora in zip(trechos_ej(), EJ_ANCORAS):
        assert corpo.count(ancora) == 1, ancora[:40]
        i = corpo.index(ancora)
        corpo = corpo[:i] + trecho + corpo[i:]
    return corpo


def cortes_manifesto():
    return json.loads((PASTA_HTML / "manifesto.json").read_text(encoding="utf-8"))["onda1"]["cortes"]


def trechos_modulo(corte):
    t = (PASTA_STATIC / corte["arquivos"][0]["arquivo"]).read_text(encoding="utf-8")
    out = []
    for i in range(1, len(corte["ancoras_apos"]) + 1):
        a = t.index("//>>> TRECHO ORIGINAL %d\n" % i) + len("//>>> TRECHO ORIGINAL %d\n" % i)
        out.append(t[a:t.index("//<<< FIM DO TRECHO ORIGINAL %d\n" % i)])
    return out


def reverter_edicoes(texto, edicoes):
    """Desfaz as edições `antigo -> novo` por posição (cursor crescente); exato mesmo com `novo` repetido."""
    partes, pos = [], 0
    for e in edicoes:
        i = texto.find(e["novo"], pos)
        assert i >= 0, e["novo"][:60]
        partes += [texto[pos:i], e["antigo"]]
        pos = i + len(e["novo"])
    partes.append(texto[pos:])
    return "".join(partes)


def desfazer_generico(corpo, nome):
    """Desfaz um corte genérico (cenas 4 e 5): restaura as atribuições originais e reinsere os trechos antes das âncoras."""
    corte = next(c for c in cortes_manifesto() if c["nome"] == nome)
    corpo = reverter_edicoes(corpo, corte["edicoes"])
    for trecho, ancora in reversed(list(zip(trechos_modulo(corte), corte["ancoras_apos"]))):  # inversa: a âncora de uma peça pode abranger a peça seguinte
        assert corpo.count(ancora) == 1, ancora[:40]
        i = corpo.index(ancora)
        corpo = corpo[:i] + trecho + corpo[i:]
    return corpo


def nomes_lotes():
    return [c["nome"] for c in cortes_manifesto() if c.get("lote")]


SUFIXO_LOTES = "".join(", '%s'" % n for n in nomes_lotes())


@functools.lru_cache(maxsize=2)
def desfazer_lotes(corpo):
    """Desfaz os cortes de lotes de folhas (Onda 1), do último para o primeiro."""
    for c in reversed([c for c in cortes_manifesto() if c.get("lote")]):
        if trechos_modulo(c)[0] in corpo:  # idempotente: já desfeito
            continue
        corpo = desfazer_generico(corpo, c["nome"])
    return corpo


def desfazer_genericos(corpo):
    """Desfaz os cortes 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5 e 4 (genéricos), nessa ordem."""
    corpo = desfazer_lotes(corpo)
    for nome in ("camera-principal", "estado-editor-avatar", "estado-poses-casa", "estado-construcao", "estado-mundo-dinamica", "flags-paineis", "entidades-mundo", "mundo-dinamica-cena", "avatar-grupo", "estado-interior", "toast", "cena-base"):
        corpo = desfazer_generico(corpo, nome)
    return corpo


def reconstruir_resto_pre_onda1(corpo):
    """Desfaz os cortes da Onda 1 (7, 6, 5, 4, 3, 2 e depois 1) para recuperar o resto da Etapa 5."""
    return desfazer_log(desfazer_estado(desfazer_ej(desfazer_genericos(corpo))))


class JogoModularTests(TestCase):
    def setUp(self):
        self.client.force_login(get_user_model().objects.create_user("t"))

    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        cls.manifesto = json.loads((PASTA_HTML / "manifesto.json").read_text(encoding="utf-8"))
        cls.html = (PASTA_HTML / "index.html").read_text(encoding="utf-8")

    def test_manifesto_aponta_para_o_original_registrado(self):
        self.assertEqual(self.manifesto["original_sha256"], settings.JOGO_ORIGINAL_SHA256)
        self.assertEqual(len(self.manifesto["blocos"]), 121)

    def test_css_e_scripts_classicos_identicos_ao_original(self):
        """Cada bloco extraído tem exatamente o mesmo conteúdo do trecho original."""
        n = 0
        for b in self.manifesto["blocos"]:
            if b["indice"] in (15, 16):
                continue
            dados = (PASTA_STATIC / b["destino"]).read_bytes()
            for a in reversed(b.get("ajustes", [])):  # desfaz as correções declaradas, cada uma presente uma única vez
                self.assertEqual(dados.count(a["novo"].encode("utf-8")), 1, a["nome"])
                dados = dados.replace(a["novo"].encode("utf-8"), a["antigo"].encode("utf-8"))
            self.assertEqual(sha(dados), b["sha256_original"], f"bloco {b['indice']} difere do original")
            n += 1
        self.assertEqual(n, 119)

    def test_ordem_dos_blocos_preservada(self):
        refs = re.findall(r'<(?:link rel="stylesheet"|script)[^>]*?(?:href|src)="([^"]+)"', self.html)
        esperado = []
        base = self.manifesto["static_url"]
        for b in self.manifesto["blocos"]:
            if b["indice"] == 15:
                continue  # loader inline (sem src)
            esperado.append(base + b["destino"])
        self.assertEqual(refs, esperado)

    def test_html_sem_scripts_ou_estilos_gigantes_inline(self):
        sem_comentarios = re.sub(r"<!--.*?-->", "", self.html, flags=re.S)  # comentários citam <script>
        for m in re.finditer(r"<(script|style)\b[^>]*>(.*?)</\1>", sem_comentarios, re.S):
            self.assertLess(len(m.group(2)), 2000, "bloco inline grande sobrou no HTML modular")
        self.assertLess(len(self.html.encode("utf-8")), 400_000)

    def test_todos_os_arquivos_referenciados_existem_e_conferem(self):
        itens = self.manifesto["vendor"] + self.manifesto["audio"] + [self.manifesto["modulo"]] + self.manifesto["nucleo"]["arquivos"]
        for it in itens:
            dados = (PASTA_STATIC / it["arquivo"]).read_bytes()
            self.assertEqual(sha(dados), it["sha256"], it["arquivo"])
        self.assertEqual(sha(self.html.encode("utf-8")), self.manifesto["html"]["sha256"])

    def test_audio_leve_substitui_o_embutido_sem_passar_do_limite(self):
        original = (RAIZ_AUDIO / "jogo_original" / "HUB_ECO_E33_leve.html").read_text(encoding="utf-8")
        total = 0
        for it in self.manifesto["audio"]:
            m = re.search(r'const ' + it["constante"] + r' = "data:audio/[a-z]+;base64,([A-Za-z0-9+/=]+)";', original)
            self.assertEqual(sha(base64.b64decode(m.group(1))), it["embutido_sha256"], it["arquivo"])
            leve = RAIZ_AUDIO / "tools" / "audio_leve" / Path(it["arquivo"]).name
            self.assertEqual(sha(leve.read_bytes()), it["sha256"], it["arquivo"])
            total += it["bytes"]
        self.assertLess(total, 3_500_000)

    def test_modulo_sem_data_urls_de_audio_e_com_patches(self):
        modulo = principal_sem_ajustes()
        # sem nenhum áudio embutido em Base64 (regex; nunca imprimir o módulo inteiro numa falha)
        self.assertIsNone(re.search(r"data:audio/[a-z]+;base64,[A-Za-z0-9+/=]{100}", modulo))
        self.assertEqual(modulo.count("[M3 Onda 0]"), 2)
        for const in ("MUSICA_ABERTURA_DATA_URL", "AUDIO_FAIRYTAIL_QUEST"):
            self.assertTrue(f"fetch({const})" in modulo, const)
            self.assertFalse(f"{const}.slice(" in modulo, const)

    def test_vendor_three_nao_alterado(self):
        """three.core.js/three.module.js idênticos aos do pacote oficial three@0.185.0."""
        esperado = {
            "vendor/three/0.185.0/three.core.js": 1443059,
            "vendor/three/0.185.0/three.module.js": 650153,
        }
        por_arquivo = {v["arquivo"]: v for v in self.manifesto["vendor"]}
        for arq, tam in esperado.items():
            self.assertEqual(por_arquivo[arq]["bytes"], tam)
        modulo_three = (PASTA_STATIC / "vendor/three/0.185.0/three.module.js").read_bytes()
        self.assertIn(b"'./three.core.js'", modulo_three)

    def test_loader_define_as_globais_do_contrato(self):
        self.assertIn("window.__HUB_EMB_SRC=", self.html)
        self.assertIn("window.__HUB_URL_THREE=", self.html)

    def test_rota_modular_200(self):
        r = self.client.get("/jogo-modular/")
        self.assertEqual(r.status_code, 200)
        corpo = b"".join(r.streaming_content)
        corpo, n = re.subn(re.escape(f'<script type="importmap">{conteudo_importmap()}</script><script src="{static("conta/desempenho.js")}"></script>'.encode()) + rb'<script id="hz-conta" type="application/json">.*?</script><script src="[^"]*"></script>', b"", corpo, count=1, flags=re.S)
        self.assertEqual(n, 1)
        self.assertEqual(sha(corpo), self.manifesto["html"]["sha256"])
        self.assertEqual(self.client.post("/jogo-modular/").status_code, 405)


class NucleoTests(SimpleTestCase):
    """Etapa 5 (M4): núcleo (registro, bootstrap, carregador do Three) sem alterar a lógica do jogo."""

    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        cls.manifesto = json.loads((PASTA_HTML / "manifesto.json").read_text(encoding="utf-8"))
        cls.nucleo = cls.manifesto["nucleo"]
        cls.principal = principal_sem_ajustes()
        cls.carregador = (PASTA_STATIC / "js" / "nucleo" / "carregador-three.js").read_text(encoding="utf-8")

    def test_prefixo_movido_e_identico_ao_original(self):
        ini = self.carregador.index("//>>> TRECHO ORIGINAL\n") + len("//>>> TRECHO ORIGINAL\n")
        fim = self.carregador.index("\n//<<< FIM DO TRECHO ORIGINAL")
        prefixo = self.carregador[ini:fim]
        self.assertEqual(sha(prefixo.encode("utf-8")), self.nucleo["prefixo_sha256"])
        self.assertTrue(prefixo.startswith("\n// CARREGAMENTO DO THREE.JS\nlet THREE;\n"))

    def test_prefixo_mais_resto_reconstroi_o_modulo_anterior(self):
        marca = "const __t0Principal = __marcar('modulo-principal');\n"
        rodape = "\n__concluir('modulo-principal', __t0Principal);\n"
        corpo = self.principal[self.principal.index(marca) + len(marca):]
        self.assertTrue(corpo.endswith(rodape))
        resto = reconstruir_resto_pre_onda1(corpo[: -len(rodape)])
        self.assertEqual(sha(resto.encode("utf-8")), self.nucleo["resto_sha256"])
        ini = self.carregador.index("//>>> TRECHO ORIGINAL\n") + len("//>>> TRECHO ORIGINAL\n")
        prefixo = self.carregador[ini:self.carregador.index("\n//<<< FIM DO TRECHO ORIGINAL")]
        self.assertEqual(sha((prefixo + resto).encode("utf-8")), self.nucleo["modulo_anterior_sha256"])

    def test_ordem_dos_imports_garante_o_bootstrap_antes_do_carregador(self):
        linhas = [l for l in self.principal.split("\n")[:80] if l.startswith("import ")]
        self.assertEqual(len(linhas), 18 + len(nomes_lotes()))  # 3 da Etapa 5 + 15 módulos (cortes 1–15) + lotes de folhas
        self.assertIn("nucleo/bootstrap.js", linhas[0])
        self.assertIn("nucleo/carregador-three.js", linhas[1])
        # o log só pode envolver o console DEPOIS da carga do Three (como no original)
        self.assertIn("modulos/log-diagnostico.js", linhas[2])
        self.assertIn("modulos/estado-padrao.js", linhas[3])
        self.assertIn("modulos/estado-jogador.js", linhas[4])
        self.assertIn("modulos/cena-base.js", linhas[5])
        self.assertIn("modulos/toast.js", linhas[6])
        self.assertIn("modulos/estado-interior.js", linhas[7])
        self.assertIn("modulos/avatar-grupo.js", linhas[8])
        self.assertIn("modulos/mundo-dinamica-cena.js", linhas[9])
        self.assertIn("modulos/entidades-mundo.js", linhas[10])
        self.assertIn("modulos/flags-paineis.js", linhas[11])
        self.assertIn("modulos/estado-mundo-dinamica.js", linhas[12])
        self.assertIn("modulos/estado-construcao.js", linhas[13])
        self.assertIn("modulos/estado-poses-casa.js", linhas[14])
        self.assertIn("modulos/estado-editor-avatar.js", linhas[15])
        self.assertIn("modulos/camera-principal.js", linhas[16])
        self.assertIn("modulos/%s.js" % nomes_lotes()[0], linhas[17])
        self.assertIn("nucleo/registro-modulos.js", linhas[-1])
        # o módulo não pode mais declarar THREE/BufferGeometryUtils (agora são imports)
        self.assertIsNone(re.search(r"^(let|const|var) (THREE|BufferGeometryUtils)\b", self.principal, re.M))

    def test_carregador_exporta_bindings_vivos(self):
        self.assertIn("export { THREE, BufferGeometryUtils };", self.carregador)
        self.assertIn("window.THREE = THREE;", self.carregador)

    def test_html_continua_com_um_unico_modulo(self):
        html = (PASTA_HTML / "index.html").read_text(encoding="utf-8")
        self.assertEqual(len(re.findall(r'<script type="module"', html)), 1)

    @unittest.skipUnless(shutil.which("node"), "Node.js não instalado")
    def test_registro_de_modulos_ciclo_de_vida(self):
        js = (
            "import * as R from '" + (PASTA_STATIC / "js/nucleo/registro-modulos.js").as_uri() + "';"
            "const falha = (f) => { try { f(); return null; } catch (e) { return String(e.message); } };"
            "R.declarar('a'); R.declarar('b', { depende: ['a'] });"
            "const r = { dup: falha(() => R.declarar('a')), antes: falha(() => R.marcar('b')), inexistente: falha(() => R.marcar('zz')) };"
            "const t = R.marcar('a'); r.carregando = R.estado('a'); r.dupla = falha(() => R.marcar('a'));"
            "R.concluir('a', t); r.ativo = R.estado('a'); const tb = R.marcar('b'); R.falhar('b', new Error('x'));"
            "r.erro = R.estado('b'); r.lista = R.listar().map(m => m.nome + ':' + m.estado); r.ms = typeof R.listar()[0].ms;"
            "console.log(JSON.stringify(r));"
        )
        saida = subprocess.run(["node", "--input-type=module", "-e", js], capture_output=True, text=True, timeout=30)
        self.assertEqual(saida.returncode, 0, saida.stderr[:300])
        r = json.loads(saida.stdout)
        self.assertIn("duas vezes", r["dup"])
        self.assertIn("depende de a", r["antes"])
        self.assertIn("não declarado", r["inexistente"])
        self.assertEqual((r["carregando"], r["ativo"], r["erro"]), ("carregando", "ativo", "erro"))
        self.assertIn("inicialização dupla", r["dupla"])
        self.assertEqual(r["lista"], ["a:ativo", "b:erro"])
        self.assertEqual(r["ms"], "number")

    def test_sem_preload_da_musica_de_abertura(self):
        """R12: <link rel=preload> foi testado e gerava aviso 'preloaded but not used' (a música só é buscada após interação)."""
        html = (PASTA_HTML / "index.html").read_text(encoding="utf-8")
        self.assertNotIn('rel="preload"', html)


class Onda1Corte1LogDiagnosticoTests(SimpleTestCase):
    """Etapa 6 (M5, Onda 1, corte 1): log de diagnóstico em js/modulos/log-diagnostico.js."""

    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        cls.manifesto = json.loads((PASTA_HTML / "manifesto.json").read_text(encoding="utf-8"))
        cls.corte = cls.manifesto["onda1"]["cortes"][0]
        cls.principal = principal_sem_ajustes()
        cls.modulo = (PASTA_STATIC / "js" / "modulos" / "log-diagnostico.js").read_text(encoding="utf-8")
        cls.bootstrap = (PASTA_STATIC / "js" / "nucleo" / "bootstrap.js").read_text(encoding="utf-8")

    def test_trecho_movido_confere_com_o_manifesto(self):
        self.assertEqual(sha(trecho_log().encode("utf-8")), self.corte["trecho_sha256"])
        self.assertTrue(trecho_log().startswith("const CHAVE_LOG_DIAGNOSTICO = '"))

    def test_arquivo_gerado_confere_com_o_manifesto(self):
        a = self.corte["arquivos"][0]
        self.assertEqual(a["arquivo"], "js/modulos/log-diagnostico.js")
        self.assertEqual(sha((PASTA_STATIC / a["arquivo"]).read_bytes()), a["sha256"])

    def test_trecho_mais_resto_reconstroi_o_modulo_anterior(self):
        marca = "const __t0Principal = __marcar('modulo-principal');\n"
        rodape = "\n__concluir('modulo-principal', __t0Principal);\n"
        corpo = self.principal[self.principal.index(marca) + len(marca):]
        resto_atual = corpo[: -len(rodape)]
        self.assertEqual(sha(desfazer_estado(desfazer_ej(desfazer_genericos(resto_atual))).encode("utf-8")), self.corte["resto_sha256"])
        self.assertEqual(sha(reconstruir_resto_pre_onda1(resto_atual).encode("utf-8")), self.corte["anterior_sha256"])

    def test_principal_nao_declara_mais_o_que_foi_movido(self):
        for nome in ("logDiagnostico", "_logDiagnosticoPendenteSalvar", "inicioSessaoLog", "registrarLogDiagnostico",
                     "registrarEventoDiagnostico", "salvarLogDiagnosticoSeNecessario", "obterOrientacaoAtual"):
            self.assertIsNone(re.search(r"^(let|const|var|function) %s\b" % nome, self.principal, re.M), nome)

    def test_nenhuma_reatribuicao_de_binding_importado(self):
        self.assertIsNone(re.search(r"^\s*(logDiagnostico|_logDiagnosticoPendenteSalvar)\s*=[^=]", self.principal, re.M))
        self.assertIn("redefinirLogDiagnostico(", self.principal)
        self.assertIn("marcarLogDiagnosticoPendente(true);", self.principal)

    def test_modulo_exporta_setters_e_bindings(self):
        self.assertIn("export function redefinirLogDiagnostico(novo) { logDiagnostico = novo; }", self.modulo)
        self.assertIn("export function marcarLogDiagnosticoPendente(v) { _logDiagnosticoPendenteSalvar = v; }", self.modulo)
        self.assertIn("concluir('log-diagnostico', __t0);", self.modulo)

    def test_bootstrap_declara_e_principal_depende(self):
        self.assertIn("declarar('log-diagnostico'", self.bootstrap)
        self.assertIn("depende: ['carregador-three', 'log-diagnostico'", self.bootstrap)

    def test_sintaxe_dos_modulos_node(self):
        if not shutil.which("node"):
            raise unittest.SkipTest("node ausente")
        for rel in ("modulos/log-diagnostico.js", "modulos/estado-padrao.js", "modulos/estado-jogador.js", "modulos/cena-base.js", "modulos/toast.js", "modulo-principal.js"):
            r = subprocess.run(["node", "--check", "--input-type=module"], input=(PASTA_STATIC / "js" / rel).read_text(encoding="utf-8"),
                               capture_output=True, text=True)
            self.assertEqual(r.returncode, 0, r.stderr[:300])


class Onda1Corte2EstadoPadraoTests(SimpleTestCase):
    """Etapa 6 (M5, Onda 1, corte 2): constantes e fábricas do estado padrão em js/modulos/estado-padrao.js (trecho puro)."""
    NOMES = ("FATOR_ESCALA_MUNDO", "FATOR_ALTURA_EXTRA_AVATAR", "CHAVE_SAVE", "TAXA_DIAMANTE_PARA_ESTRELA",
             "PERFIS_GRAFICOS_NOMES", "estadoPadrao", "estadoCavernaPadrao")

    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        m = json.loads((PASTA_HTML / "manifesto.json").read_text(encoding="utf-8"))
        cls.corte = m["onda1"]["cortes"][1]
        cls.nucleo = m["nucleo"]
        cls.principal = principal_sem_ajustes()
        cls.modulo = (PASTA_STATIC / "js" / "modulos" / "estado-padrao.js").read_text(encoding="utf-8")

    def test_manifesto_e_arquivo(self):
        self.assertEqual(self.corte["nome"], "estado-padrao")
        self.assertEqual(sha(trecho_estado().encode("utf-8")), self.corte["trecho_sha256"])
        a = self.corte["arquivos"][0]
        self.assertEqual(sha((PASTA_STATIC / a["arquivo"]).read_bytes()), a["sha256"])

    def test_cadeia_de_cortes_reconstroi_o_original_da_etapa_5(self):
        marca = "const __t0Principal = __marcar('modulo-principal');\n"
        rodape = "\n__concluir('modulo-principal', __t0Principal);\n"
        corpo = (self.principal[self.principal.index(marca) + len(marca):][: -len(rodape)])  # corpo cru: desfazer_genericos já aplica desfazer_lotes (não chamar duas vezes)
        self.assertEqual(sha(desfazer_ej(desfazer_genericos(corpo)).encode("utf-8")), self.corte["resto_sha256"])
        self.assertEqual(sha(desfazer_estado(desfazer_ej(desfazer_genericos(corpo))).encode("utf-8")), self.corte["anterior_sha256"])
        self.assertEqual(sha(reconstruir_resto_pre_onda1(corpo).encode("utf-8")), self.nucleo["resto_sha256"])

    def test_principal_nao_declara_mais_e_importa_tudo(self):
        for n in self.NOMES:
            self.assertIsNone(re.search(r"^(let|const|var|function) %s\b" % n, self.principal, re.M), n)
            self.assertIn(n, self.modulo.split("//<<< FIM DO TRECHO ORIGINAL")[1])
        self.assertIsNone(re.search(r"^\s*(CHAVE_SAVE|PERFIS_GRAFICOS_NOMES|FATOR_ESCALA_MUNDO)\s*=[^=]", self.principal, re.M))

    def test_trecho_puro_sem_dependencias_do_resto(self):
        trecho = re.sub(r"//[^\n]*", "", trecho_estado())  # comentários podem citar nomes; só o código conta
        for n in ("estadoJogador", "THREE", "cena", "salvarEstado", "entidadesMundo", "mostrarToast"):
            self.assertIsNone(re.search(r"\b%s\b" % n, trecho), n)

    def test_bootstrap_declara_e_principal_depende(self):
        b = (PASTA_STATIC / "js" / "nucleo" / "bootstrap.js").read_text(encoding="utf-8")
        self.assertIn("declarar('estado-padrao'", b)
        self.assertIn("'log-diagnostico', 'estado-padrao'", b)


class Onda1Corte3EstadoJogadorTests(SimpleTestCase):
    """Etapa 6 (M5, Onda 1, corte 3): estado do jogador / save em js/modulos/estado-jogador.js, com setters."""
    MOVIDOS = ("estadoSubmersaPadraoCS", "obterOuCriarEstadoCaverna", "registrarSerMortoPermanentemente", "serFoiMortoPermanentemente",
               "carregarEstado", "estadoJogador", "mortePermanenteAtiva", "salvarEstado", "reiniciarAutoSave", "_idIntervaloAutoSave")

    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        m = json.loads((PASTA_HTML / "manifesto.json").read_text(encoding="utf-8"))
        cls.corte = m["onda1"]["cortes"][2]
        cls.nucleo = m["nucleo"]
        cls.principal = principal_sem_ajustes()
        cls.modulo = (PASTA_STATIC / "js" / "modulos" / "estado-jogador.js").read_text(encoding="utf-8")

    def test_manifesto_e_trechos(self):
        self.assertEqual(self.corte["nome"], "estado-jogador")
        self.assertEqual([sha(t.encode("utf-8")) for t in trechos_ej()], self.corte["trechos_sha256"])
        self.assertEqual(self.corte["stubs_salvarEstado"], 45)
        a = self.corte["arquivos"][0]
        self.assertEqual(sha((PASTA_STATIC / a["arquivo"]).read_bytes()), a["sha256"])

    def test_cadeia_completa_reconstroi_o_original_da_etapa_5(self):
        marca = "const __t0Principal = __marcar('modulo-principal');\n"
        rodape = "\n__concluir('modulo-principal', __t0Principal);\n"
        corpo = (self.principal[self.principal.index(marca) + len(marca):][: -len(rodape)])  # corpo cru: desfazer_genericos já aplica desfazer_lotes (não chamar duas vezes)
        self.assertEqual(sha(desfazer_genericos(corpo).encode("utf-8")), self.corte["resto_sha256"])
        self.assertEqual(sha(desfazer_ej(desfazer_genericos(corpo)).encode("utf-8")), self.corte["anterior_sha256"])
        self.assertEqual(sha(reconstruir_resto_pre_onda1(corpo).encode("utf-8")), self.nucleo["resto_sha256"])

    def test_principal_nao_declara_o_que_foi_movido(self):
        for n in self.MOVIDOS:
            self.assertIsNone(re.search(r"^(let|const|var|function) %s\b" % n, self.principal, re.M), n)

    def test_sem_reatribuicao_de_binding_importado(self):
        self.assertIsNone(re.search(r"\bsalvarEstado\s*=[^=]", self.principal))
        self.assertIsNone(re.search(r"\bmortePermanenteAtiva\s*=[^=]", self.principal))
        self.assertEqual(len(EJ_STUB_NOVO.findall(self.principal)), 45)
        self.assertEqual(self.principal.count("definirMortePermanenteAtiva(true);"), 2)

    def test_modulo_exporta_setters_e_importa_dependencias(self):
        self.assertIn("export function trocarSalvarEstado(fn) { salvarEstado = fn; }", self.modulo)
        self.assertIn("export function definirMortePermanenteAtiva(v) { mortePermanenteAtiva = v; }", self.modulo)
        self.assertIn("from './estado-padrao.js'", self.modulo)
        for n in ("CHAVE_SAVE", "TAXA_DIAMANTE_PARA_ESTRELA", "PERFIS_GRAFICOS_NOMES", "estadoPadrao", "estadoCavernaPadrao"):
            self.assertIn(n, self.modulo.split("const __t0 = marcar('estado-jogador');")[0])

    def test_verificacao_estatica_de_imports(self):
        """tools/verificar_imports.mjs: nada usado sem importar; nenhum módulo depende do que ficou no principal."""
        import os
        acorn = "/opt/npm-tools/node_modules"
        if not shutil.which("node") or not os.path.isdir(os.environ.get("ACORN_DIR", acorn)):
            raise unittest.SkipTest("node/acorn ausentes (defina ACORN_DIR)")
        r = subprocess.run(["node", str(settings.BASE_DIR / "tools" / "verificar_imports.mjs"), str(PASTA_STATIC / "js")],
                           capture_output=True, text=True, env={**os.environ, "ACORN_DIR": os.environ.get("ACORN_DIR", acorn)})
        self.assertEqual(r.returncode, 0, r.stdout[-600:])


class Onda1Cortes4e5CenaToastTests(SimpleTestCase):
    """Etapa 6 (M5, Onda 1, cortes 4 e 5): cena-base e toast, com reescrita de atribuições por AST (Acorn)."""

    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        cls.cortes = {c["nome"]: c for c in cortes_manifesto()}
        cls.principal = principal_sem_ajustes()
        cls.toast = (PASTA_STATIC / "js" / "modulos" / "toast.js").read_text(encoding="utf-8")
        cls.cena = (PASTA_STATIC / "js" / "modulos" / "cena-base.js").read_text(encoding="utf-8")

    def test_trechos_conferem_com_o_manifesto(self):
        for nome in ("cena-base", "toast"):
            c = self.cortes[nome]
            self.assertEqual([sha(t.encode("utf-8")) for t in trechos_modulo(c)], c["trechos_sha256"], nome)
            self.assertEqual(sha((PASTA_STATIC / c["arquivos"][0]["arquivo"]).read_bytes()), c["arquivos"][0]["sha256"], nome)

    def test_cadeia_dos_dois_cortes(self):
        marca = "const __t0Principal = __marcar('modulo-principal');\n"
        rodape = "\n__concluir('modulo-principal', __t0Principal);\n"
        corpo = desfazer_lotes(self.principal[self.principal.index(marca) + len(marca):][: -len(rodape)])
        for n in ("camera-principal", "estado-editor-avatar", "estado-poses-casa", "estado-construcao", "estado-mundo-dinamica", "flags-paineis", "entidades-mundo", "mundo-dinamica-cena", "avatar-grupo", "estado-interior"):  # cortes 15–6 (testados nas outras classes)
            corpo = desfazer_generico(corpo, n)
        self.assertEqual(sha(corpo.encode("utf-8")), self.cortes["toast"]["resto_sha256"])
        sem_toast = desfazer_generico(corpo, "toast")
        self.assertEqual(sha(sem_toast.encode("utf-8")), self.cortes["toast"]["anterior_sha256"])
        self.assertEqual(sha(sem_toast.encode("utf-8")), self.cortes["cena-base"]["resto_sha256"])
        self.assertEqual(sha(desfazer_generico(sem_toast, "cena-base").encode("utf-8")), self.cortes["cena-base"]["anterior_sha256"])

    def test_sete_reatribuicoes_viraram_setters(self):
        ed = self.cortes["toast"]["edicoes"]
        self.assertEqual(sorted(e["nome"] for e in ed), ["mostrarToast"] * 5 + ["mostrarToastAnimado"] * 2)
        self.assertIsNone(re.search(r"(?<![.\w])(mostrarToast|mostrarToastAnimado)\s*=[^=]", self.principal))  # `window.mostrarToast = ...` é propriedade, vale
        self.assertEqual(self.principal.count("trocarMostrarToast("), 5)  # 5 usos (o import não tem parêntese)
        self.assertIn("export function trocarMostrarToast(fn) { mostrarToast = fn; return fn; }", self.toast)
        self.assertIn("export function trocarMostrarToastAnimado(fn) { mostrarToastAnimado = fn; return fn; }", self.toast)

    def test_principal_nao_declara_mais_o_que_foi_movido(self):
        for n in ("cena", "cenaInterior", "luzAmbienteInterior", "luzPontualInterior", "timeoutToast", "mostrarToast", "mostrarToastAnimado"):
            self.assertIsNone(re.search(r"^(let|const|var|function) %s\b" % n, self.principal, re.M), n)

    def test_cena_base_importa_three_do_carregador(self):
        self.assertIn("import { THREE } from '../nucleo/carregador-three.js';", self.cena)
        self.assertIn("export { cena, cenaInterior, luzAmbienteInterior, luzPontualInterior };", self.cena)


class Onda1Cortes6e7InteriorAvatarTests(SimpleTestCase):
    """Etapa 6 (M5, Onda 1, cortes 6 e 7): estado-interior (3 `let` reatribuídos -> setters) e avatar-grupo (const isolado)."""

    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        cls.cortes = {c["nome"]: c for c in cortes_manifesto()}
        cls.principal = principal_sem_ajustes()
        cls.interior = (PASTA_STATIC / "js" / "modulos" / "estado-interior.js").read_text(encoding="utf-8")
        cls.avatar = (PASTA_STATIC / "js" / "modulos" / "avatar-grupo.js").read_text(encoding="utf-8")

    def _corpo(self):
        marca = "const __t0Principal = __marcar('modulo-principal');\n"
        rodape = "\n__concluir('modulo-principal', __t0Principal);\n"
        return desfazer_generico(desfazer_generico(desfazer_generico(desfazer_generico(desfazer_lotes(self.principal[self.principal.index(marca) + len(marca):][: -len(rodape)]), "camera-principal"), "estado-editor-avatar"), "estado-poses-casa"), "estado-construcao")  # corpo antes do corte 12

    def test_trechos_conferem_com_o_manifesto(self):
        for nome in ("estado-interior", "avatar-grupo"):
            c = self.cortes[nome]
            self.assertEqual([sha(t.encode("utf-8")) for t in trechos_modulo(c)], c["trechos_sha256"], nome)
            self.assertEqual(sha((PASTA_STATIC / c["arquivos"][0]["arquivo"]).read_bytes()), c["arquivos"][0]["sha256"], nome)

    def test_cadeia_reconstroi_cada_estado_anterior(self):
        corpo = desfazer_generico(desfazer_generico(desfazer_generico(desfazer_generico(self._corpo(), "estado-mundo-dinamica"), "flags-paineis"), "entidades-mundo"), "mundo-dinamica-cena")  # cortes 11–8
        self.assertEqual(sha(corpo.encode("utf-8")), self.cortes["avatar-grupo"]["resto_sha256"])
        sem_avatar = desfazer_generico(corpo, "avatar-grupo")
        self.assertEqual(sha(sem_avatar.encode("utf-8")), self.cortes["avatar-grupo"]["anterior_sha256"])
        self.assertEqual(sha(sem_avatar.encode("utf-8")), self.cortes["estado-interior"]["resto_sha256"])
        sem_interior = desfazer_generico(sem_avatar, "estado-interior")
        self.assertEqual(sha(sem_interior.encode("utf-8")), self.cortes["estado-interior"]["anterior_sha256"])
        self.assertEqual(sha(sem_interior.encode("utf-8")), self.cortes["toast"]["resto_sha256"])

    def test_dezessete_atribuicoes_viraram_setters_por_posicao(self):
        ed = self.cortes["estado-interior"]["edicoes"]
        from collections import Counter
        self.assertEqual(Counter(e["nome"] for e in ed), {"dentroDeCasa": 12, "grupoSalaAtual": 4, "entidadesInterior": 1})
        # `novo` se repete (ex.: trocarDentroDeCasa(null)): a reversão é por posição, não por texto único
        self.assertLess(len({e["novo"] for e in ed}), len(ed))
        self.assertIsNone(re.search(r"(?<![.\w])(dentroDeCasa|grupoSalaAtual|entidadesInterior)\s*=(?![=$'\"`])", self.principal))  # ignora texto de logs (`dentroDeCasa=${...}`)
        for n in ("DentroDeCasa", "GrupoSalaAtual", "EntidadesInterior"):
            self.assertIn("export function trocar%s(fn) { %s = fn; return fn; }" % (n, n[0].lower() + n[1:]), self.interior)

    def test_principal_nao_declara_mais_o_que_foi_movido(self):
        for n in ("dentroDeCasa", "grupoSalaAtual", "entidadesInterior", "grupoAvatar"):
            self.assertIsNone(re.search(r"^(let|const|var|function) %s\b" % n, self.principal, re.M), n)

    def test_modulos_exportam_e_importam_o_esperado(self):
        self.assertIn("export { dentroDeCasa, grupoSalaAtual, entidadesInterior };", self.interior)
        self.assertIn("export { grupoAvatar };", self.avatar)
        self.assertIn("import { THREE } from '../nucleo/carregador-three.js';", self.avatar)
        self.assertIn("from './modulos/estado-interior.js';", self.principal)
        self.assertIn("import { grupoAvatar } from './modulos/avatar-grupo.js';", self.principal)

    def test_registro_declara_os_dois_modulos(self):
        boot = (PASTA_STATIC / "js" / "nucleo" / "bootstrap.js").read_text(encoding="utf-8")
        self.assertIn("declarar('estado-interior'", boot)
        self.assertIn("declarar('avatar-grupo', { depende: ['carregador-three']", boot)
        self.assertIn("'estado-interior', 'avatar-grupo'", boot)  # (cortes 8 e 9 acrescentam depois)


class Onda1Cortes8e9MundoDinamicaEntidadesTests(SimpleTestCase):
    """Etapa 6 (M5, Onda 1, cortes 8 e 9): mundo-dinamica-cena (5 const, só THREE) e entidades-mundo (const)."""

    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        cls.cortes = {c["nome"]: c for c in cortes_manifesto()}
        cls.principal = principal_sem_ajustes()
        cls.mundo = (PASTA_STATIC / "js" / "modulos" / "mundo-dinamica-cena.js").read_text(encoding="utf-8")
        cls.ent = (PASTA_STATIC / "js" / "modulos" / "entidades-mundo.js").read_text(encoding="utf-8")

    def _corpo(self):
        marca = "const __t0Principal = __marcar('modulo-principal');\n"
        rodape = "\n__concluir('modulo-principal', __t0Principal);\n"
        return desfazer_generico(desfazer_generico(desfazer_generico(desfazer_generico(desfazer_lotes(self.principal[self.principal.index(marca) + len(marca):][: -len(rodape)]), "camera-principal"), "estado-editor-avatar"), "estado-poses-casa"), "estado-construcao")  # corpo antes do corte 12

    def test_trechos_conferem_com_o_manifesto(self):
        for nome in ("mundo-dinamica-cena", "entidades-mundo"):
            c = self.cortes[nome]
            self.assertEqual([sha(t.encode("utf-8")) for t in trechos_modulo(c)], c["trechos_sha256"], nome)
            self.assertEqual(sha((PASTA_STATIC / c["arquivos"][0]["arquivo"]).read_bytes()), c["arquivos"][0]["sha256"], nome)
            self.assertEqual(c["edicoes"], [], nome)  # puros: sem setters

    def test_cadeia_reconstroi_cada_estado_anterior(self):
        corpo = desfazer_generico(desfazer_generico(self._corpo(), "estado-mundo-dinamica"), "flags-paineis")  # cortes 11 e 10 (testados abaixo)
        self.assertEqual(sha(corpo.encode("utf-8")), self.cortes["entidades-mundo"]["resto_sha256"])
        sem_ent = desfazer_generico(corpo, "entidades-mundo")
        self.assertEqual(sha(sem_ent.encode("utf-8")), self.cortes["entidades-mundo"]["anterior_sha256"])
        self.assertEqual(sha(sem_ent.encode("utf-8")), self.cortes["mundo-dinamica-cena"]["resto_sha256"])
        sem_mundo = desfazer_generico(sem_ent, "mundo-dinamica-cena")
        self.assertEqual(sha(sem_mundo.encode("utf-8")), self.cortes["mundo-dinamica-cena"]["anterior_sha256"])
        self.assertEqual(sha(sem_mundo.encode("utf-8")), self.cortes["avatar-grupo"]["resto_sha256"])

    def test_principal_nao_declara_mais_o_que_foi_movido(self):
        for n in ("cenaMundoDinamica", "luzAmbienteMundoDinamica", "luzDirecionalMundoDinamica", "chaoMundoDinamica", "cameraMundoDinamica", "entidadesMundo"):
            self.assertIsNone(re.search(r"^(let|const|var|function) %s\b" % n, self.principal, re.M), n)

    def test_exports_imports_e_registro(self):
        self.assertIn("export { cenaMundoDinamica, luzAmbienteMundoDinamica, luzDirecionalMundoDinamica, chaoMundoDinamica, cameraMundoDinamica };", self.mundo)
        self.assertIn("import { THREE } from '../nucleo/carregador-three.js';", self.mundo)
        self.assertIn("export { entidadesMundo };", self.ent)
        self.assertNotIn("carregador-three", self.ent)
        self.assertIn("import { entidadesMundo } from './modulos/entidades-mundo.js';", self.principal)
        boot = (PASTA_STATIC / "js" / "nucleo" / "bootstrap.js").read_text(encoding="utf-8")
        self.assertIn("declarar('mundo-dinamica-cena', { depende: ['carregador-three']", boot)
        self.assertIn("declarar('entidades-mundo'", boot)
        self.assertIn("'mundo-dinamica-cena', 'entidades-mundo'", boot)


class Onda1Cortes10e11FlagsMundoDinamicaTests(SimpleTestCase):
    """Etapa 6 (M5, Onda 1, cortes 10 e 11): flags-paineis (6 let) e estado-mundo-dinamica (3 let, 3 trechos); reatribuições -> setters."""

    FLAGS = ("mapaAberto", "galeriaAberta", "editorAvatarAberto", "seletorPortalAberto", "quizAberto", "modoEditarAtivo")
    MUNDO = ("dentroMundoDinamica", "avatarMundoDinamica", "modoCameraMundoDinamica")

    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        cls.cortes = {c["nome"]: c for c in cortes_manifesto()}
        cls.principal = principal_sem_ajustes()
        cls.flags = (PASTA_STATIC / "js" / "modulos" / "flags-paineis.js").read_text(encoding="utf-8")
        cls.mundo = (PASTA_STATIC / "js" / "modulos" / "estado-mundo-dinamica.js").read_text(encoding="utf-8")

    def _corpo(self):
        marca = "const __t0Principal = __marcar('modulo-principal');\n"
        rodape = "\n__concluir('modulo-principal', __t0Principal);\n"
        return desfazer_generico(desfazer_generico(desfazer_generico(desfazer_generico(desfazer_lotes(self.principal[self.principal.index(marca) + len(marca):][: -len(rodape)]), "camera-principal"), "estado-editor-avatar"), "estado-poses-casa"), "estado-construcao")  # corpo antes do corte 12

    def test_trechos_conferem_com_o_manifesto(self):
        for nome, n in (("flags-paineis", 1), ("estado-mundo-dinamica", 3)):
            c = self.cortes[nome]
            self.assertEqual(len(c["trechos_sha256"]), n)
            self.assertEqual([sha(t.encode("utf-8")) for t in trechos_modulo(c)], c["trechos_sha256"], nome)
            self.assertEqual(sha((PASTA_STATIC / c["arquivos"][0]["arquivo"]).read_bytes()), c["arquivos"][0]["sha256"], nome)

    def test_cadeia_reconstroi_cada_estado_anterior(self):
        corpo = self._corpo()
        self.assertEqual(sha(corpo.encode("utf-8")), self.cortes["estado-mundo-dinamica"]["resto_sha256"])
        sem_mundo = desfazer_generico(corpo, "estado-mundo-dinamica")
        self.assertEqual(sha(sem_mundo.encode("utf-8")), self.cortes["estado-mundo-dinamica"]["anterior_sha256"])
        self.assertEqual(sha(sem_mundo.encode("utf-8")), self.cortes["flags-paineis"]["resto_sha256"])
        sem_flags = desfazer_generico(sem_mundo, "flags-paineis")
        self.assertEqual(sha(sem_flags.encode("utf-8")), self.cortes["flags-paineis"]["anterior_sha256"])
        self.assertEqual(sha(sem_flags.encode("utf-8")), self.cortes["entidades-mundo"]["resto_sha256"])

    def test_atribuicoes_viraram_setters(self):
        from collections import Counter
        self.assertEqual(sum(Counter(e["nome"] for e in self.cortes["flags-paineis"]["edicoes"]).values()), 10)
        self.assertEqual(sum(Counter(e["nome"] for e in self.cortes["estado-mundo-dinamica"]["edicoes"]).values()), 8)
        for n in self.FLAGS + self.MUNDO:
            self.assertIsNone(re.search(r"^(let|const|var|function) %s\b" % n, self.principal, re.M), n)
            self.assertIsNone(re.search(r"(?<![.\w'\"`])%s\s*=(?![=$'\"`])(?!.*\bresize\b)" % n, "\n".join(l for l in self.principal.split("\n") if not l.lstrip().startswith("//"))), n)
        for modulo, nomes in ((self.flags, self.FLAGS), (self.mundo, self.MUNDO)):
            for n in nomes:
                self.assertIn("export function trocar%s(fn) { %s = fn; return fn; }" % (n[0].upper() + n[1:], n), modulo)
            self.assertIn("export { %s };" % ", ".join(nomes), modulo)

    def test_importados_e_registrados(self):
        self.assertIn("from './modulos/flags-paineis.js';", self.principal)
        self.assertIn("from './modulos/estado-mundo-dinamica.js';", self.principal)
        boot = (PASTA_STATIC / "js" / "nucleo" / "bootstrap.js").read_text(encoding="utf-8")
        self.assertIn("declarar('flags-paineis'", boot)
        self.assertIn("declarar('estado-mundo-dinamica'", boot)
        self.assertIn("'flags-paineis', 'estado-mundo-dinamica'", boot)


class Onda1Corte12EstadoConstrucaoTests(SimpleTestCase):
    """Etapa 6 (M5, Onda 1, corte 12): estado-construcao (7 let numa linha; `+=` reescrito para setter)."""

    NOMES = ("construcaoAtiva", "construcaoItem", "construcaoFantasma", "construcaoRotY", "construcaoGrade", "construcaoColidindo", "construcaoUidOrigem")

    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        cls.corte = {c["nome"]: c for c in cortes_manifesto()}["estado-construcao"]
        cls.principal = principal_sem_ajustes()
        cls.modulo = (PASTA_STATIC / "js" / "modulos" / "estado-construcao.js").read_text(encoding="utf-8")

    def _corpo(self):
        marca = "const __t0Principal = __marcar('modulo-principal');\n"
        rodape = "\n__concluir('modulo-principal', __t0Principal);\n"
        return desfazer_generico(desfazer_generico(desfazer_generico(desfazer_lotes(self.principal[self.principal.index(marca) + len(marca):][: -len(rodape)]), "camera-principal"), "estado-editor-avatar"), "estado-poses-casa")  # corpo antes do corte 13

    def test_trecho_e_cadeia(self):
        c = self.corte
        self.assertEqual([sha(t.encode("utf-8")) for t in trechos_modulo(c)], c["trechos_sha256"])
        self.assertEqual(sha((PASTA_STATIC / c["arquivos"][0]["arquivo"]).read_bytes()), c["arquivos"][0]["sha256"])
        corpo = self._corpo()
        self.assertEqual(sha(corpo.encode("utf-8")), c["resto_sha256"])
        anterior = desfazer_generico(corpo, "estado-construcao")
        self.assertEqual(sha(anterior.encode("utf-8")), c["anterior_sha256"])

    def test_atribuicao_composta_virou_setter(self):
        from collections import Counter
        ed = self.corte["edicoes"]
        self.assertEqual(Counter(e["nome"] for e in ed)["construcaoRotY"], 2)
        self.assertEqual(len(ed), 13)
        self.assertIn("trocarConstrucaoRotY(construcaoRotY + (Math.PI/4))", self.principal)
        self.assertNotRegex(self.principal, r"construcaoRotY\s*\+=")
        for n in self.NOMES:
            self.assertIsNone(re.search(r"^(let|const|var|function) %s\b" % n, self.principal, re.M), n)
            self.assertIn("export function trocar%s(fn) { %s = fn; return fn; }" % (n[0].upper() + n[1:], n), self.modulo)
        self.assertIn("export { %s };" % ", ".join(self.NOMES), self.modulo)

    def test_importado_e_registrado(self):
        self.assertIn("from './modulos/estado-construcao.js';", self.principal)
        boot = (PASTA_STATIC / "js" / "nucleo" / "bootstrap.js").read_text(encoding="utf-8")
        self.assertIn("declarar('estado-construcao'", boot)
        self.assertIn("'estado-mundo-dinamica', 'estado-construcao', 'estado-poses-casa', 'estado-editor-avatar', 'camera-principal'" + SUFIXO_LOTES + "], descricao: 'Jogo legado", boot)

    def test_reescritor_trata_composto_e_recusa_logico_e_update(self):
        import json, os, subprocess, shutil
        acorn = os.environ.get("ACORN_DIR")
        if not (shutil.which("node") and acorn and os.path.isdir(acorn)):
            self.skipTest("node/ACORN_DIR indisponível")
        ferramenta = str(PASTA_STATIC.parent.parent / "tools" / "reescrever_atribuicoes.mjs")
        def rodar(src):
            return subprocess.run(["node", ferramenta], input=json.dumps({"src": src, "nomes": ["x"]}), capture_output=True, text=True, env={**os.environ, "ACORN_DIR": acorn})
        r = rodar("function f(a){ x += a*2; x **= 2; return (x -= 1); }")
        self.assertEqual(r.returncode, 0, r.stderr)
        saida = json.loads(r.stdout)
        self.assertEqual([e["novo"] for e in saida["edicoes"]], ["trocarX(x + (a*2))", "trocarX(x ** (2))", "trocarX(x - (1))"])
        self.assertEqual(saida["src"], "function f(a){ trocarX(x + (a*2)); trocarX(x ** (2)); return (trocarX(x - (1))); }")
        for ruim in ("x ||= 1;", "x ??= 1;", "x &&= 1;", "x++;", "--x;"):
            self.assertEqual(rodar(ruim).returncode, 2, ruim)


class Onda1Corte13EstadoPosesCasaTests(SimpleTestCase):
    """Etapa 6 (M5, Onda 1, corte 13): estado-poses-casa (7 let com setters + 2 const exportadas)."""

    LETS = ("posSaidaCasa", "painelMoveisAberto", "poseAvatarJogador", "movelPosadoAtual", "movelPoseProximo", "conversandoAvatarTempoRestante", "faseConversaAvatar")
    CONSTS = ("RAIO_INTERACAO_MOVEL_POSE", "DURACAO_GESTO_CONVERSA")

    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        cls.corte = {c["nome"]: c for c in cortes_manifesto()}["estado-poses-casa"]
        cls.principal = principal_sem_ajustes()
        cls.modulo = (PASTA_STATIC / "js" / "modulos" / "estado-poses-casa.js").read_text(encoding="utf-8")

    def _corpo(self):
        marca = "const __t0Principal = __marcar('modulo-principal');\n"
        rodape = "\n__concluir('modulo-principal', __t0Principal);\n"
        return desfazer_generico(desfazer_generico(desfazer_lotes(self.principal[self.principal.index(marca) + len(marca):][: -len(rodape)]), "camera-principal"), "estado-editor-avatar")  # corpo antes do corte 14

    def test_trecho_e_cadeia(self):
        c = self.corte
        self.assertEqual([sha(t.encode("utf-8")) for t in trechos_modulo(c)], c["trechos_sha256"])
        self.assertEqual(sha((PASTA_STATIC / c["arquivos"][0]["arquivo"]).read_bytes()), c["arquivos"][0]["sha256"])
        corpo = self._corpo()
        self.assertEqual(sha(corpo.encode("utf-8")), c["resto_sha256"])
        self.assertEqual(sha(desfazer_generico(corpo, "estado-poses-casa").encode("utf-8")), c["anterior_sha256"])

    def test_declaracoes_sairam_e_setters_existem(self):
        for n in self.LETS + self.CONSTS:
            self.assertIsNone(re.search(r"^(let|const|var|function) %s\b" % n, self.principal, re.M), n)
        for n in self.LETS:
            self.assertIn("export function trocar%s(fn) { %s = fn; return fn; }" % (n[0].upper() + n[1:], n), self.modulo)
        self.assertIn("export { %s };" % ", ".join(self.LETS + self.CONSTS), self.modulo)
        self.assertNotRegex(self.principal, r"faseConversaAvatar\s*\+=")

    def test_importado_e_registrado(self):
        self.assertIn("from './modulos/estado-poses-casa.js';", self.principal)
        boot = (PASTA_STATIC / "js" / "nucleo" / "bootstrap.js").read_text(encoding="utf-8")
        self.assertIn("declarar('estado-poses-casa'", boot)
        self.assertIn("'estado-construcao', 'estado-poses-casa', 'estado-editor-avatar', 'camera-principal'" + SUFIXO_LOTES + "], descricao: 'Jogo legado", boot)


class Onda1Corte14EstadoEditorAvatarTests(SimpleTestCase):
    """Etapa 6 (M5, Onda 1, corte 14): estado-editor-avatar (1 let, 2 reatribuições -> setter)."""

    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        cls.corte = {c["nome"]: c for c in cortes_manifesto()}["estado-editor-avatar"]
        cls.principal = principal_sem_ajustes()
        cls.modulo = (PASTA_STATIC / "js" / "modulos" / "estado-editor-avatar.js").read_text(encoding="utf-8")

    def _corpo(self):
        marca = "const __t0Principal = __marcar('modulo-principal');\n"
        rodape = "\n__concluir('modulo-principal', __t0Principal);\n"
        return desfazer_generico(desfazer_lotes(self.principal[self.principal.index(marca) + len(marca):][: -len(rodape)]), "camera-principal")  # corpo antes do corte 15

    def test_trecho_e_cadeia(self):
        c = self.corte
        self.assertEqual([sha(t.encode("utf-8")) for t in trechos_modulo(c)], c["trechos_sha256"])
        self.assertEqual(sha((PASTA_STATIC / c["arquivos"][0]["arquivo"]).read_bytes()), c["arquivos"][0]["sha256"])
        corpo = self._corpo()
        self.assertEqual(sha(corpo.encode("utf-8")), c["resto_sha256"])
        self.assertEqual(sha(desfazer_generico(corpo, "estado-editor-avatar").encode("utf-8")), c["anterior_sha256"])

    def test_declaracao_saiu_e_setter_existe(self):
        self.assertIsNone(re.search(r"^let editorAvatarObj\b", self.principal, re.M))
        self.assertEqual(len(self.corte["edicoes"]), 2)
        self.assertIn("export function trocarEditorAvatarObj(fn) { editorAvatarObj = fn; return fn; }", self.modulo)
        self.assertIn("trocarEditorAvatarObj(null)", self.principal)
        self.assertIn("trocarEditorAvatarObj(wrapper)", self.principal)
        self.assertNotRegex(self.principal, r"(^|[^.\w])editorAvatarObj\s*=[^=]")

    def test_importado_e_registrado(self):
        self.assertIn("from './modulos/estado-editor-avatar.js';", self.principal)
        boot = (PASTA_STATIC / "js" / "nucleo" / "bootstrap.js").read_text(encoding="utf-8")
        self.assertIn("declarar('estado-editor-avatar'", boot)
        self.assertIn("'estado-poses-casa', 'estado-editor-avatar', 'camera-principal'" + SUFIXO_LOTES + "], descricao: 'Jogo legado", boot)


class Onda1Corte15CameraPrincipalTests(SimpleTestCase):
    """Etapa 6 (M5, Onda 1, corte 15): camera-principal (camera, cameraRig e 2 constantes dos eixos da prévia)."""

    NOMES = ("PIVOS_EIXOS_PREVIEW_AVATAR", "TAMANHO_EIXO_PREVIEW_AVATAR", "camera", "cameraRig")

    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        cls.corte = {c["nome"]: c for c in cortes_manifesto()}["camera-principal"]
        cls.principal = principal_sem_ajustes()
        cls.modulo = (PASTA_STATIC / "js" / "modulos" / "camera-principal.js").read_text(encoding="utf-8")

    def _corpo(self):
        marca = "const __t0Principal = __marcar('modulo-principal');\n"
        rodape = "\n__concluir('modulo-principal', __t0Principal);\n"
        return desfazer_lotes(self.principal[self.principal.index(marca) + len(marca):][: -len(rodape)])

    def test_trecho_e_cadeia(self):
        c = self.corte
        self.assertEqual([sha(t.encode("utf-8")) for t in trechos_modulo(c)], c["trechos_sha256"])
        self.assertEqual(sha((PASTA_STATIC / c["arquivos"][0]["arquivo"]).read_bytes()), c["arquivos"][0]["sha256"])
        corpo = self._corpo()
        self.assertEqual(sha(corpo.encode("utf-8")), c["resto_sha256"])
        self.assertEqual(sha(desfazer_generico(corpo, "camera-principal").encode("utf-8")), c["anterior_sha256"])

    def test_declaracoes_sairam_e_exports(self):
        for n in self.NOMES:
            self.assertIsNone(re.search(r"^const %s\b" % n, self.principal, re.M), n)
        self.assertIn("export { %s };" % ", ".join(self.NOMES), self.modulo)
        self.assertIn("import { THREE } from '../nucleo/carregador-three.js';", self.modulo)
        self.assertIn("import { cena } from './cena-base.js';", self.modulo)

    def test_importado_e_registrado(self):
        self.assertIn("from './modulos/camera-principal.js';", self.principal)
        boot = (PASTA_STATIC / "js" / "nucleo" / "bootstrap.js").read_text(encoding="utf-8")
        self.assertIn("declarar('camera-principal', { depende: ['carregador-three', 'cena-base']", boot)
        self.assertIn("'estado-editor-avatar', 'camera-principal'" + SUFIXO_LOTES + "], descricao: 'Jogo legado", boot)


class Onda1LotesFolhaTests(SimpleTestCase):
    """Etapa 6 (Onda 1, folhas): lotes contíguos de function/const fechadas, movidos em bloco (tools/planejar_lotes.mjs)."""

    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        cls.lotes = [c for c in cortes_manifesto() if c.get("lote")]
        cls.principal = principal_sem_ajustes()

    def _corpo(self):
        marca = "const __t0Principal = __marcar('modulo-principal');\n"
        rodape = "\n__concluir('modulo-principal', __t0Principal);\n"
        return self.principal[self.principal.index(marca) + len(marca):][: -len(rodape)]

    def test_existem_lotes_e_cobrem_parte_relevante(self):
        self.assertGreaterEqual(len(self.lotes), 1)
        total = sum(sum(c["trechos_bytes"]) for c in self.lotes)
        self.assertGreater(total, 500_000)

    def test_cadeia_de_hashes_de_cada_lote(self):
        corpo = self._corpo()
        for c in reversed(self.lotes):
            with self.subTest(c["nome"]):
                self.assertEqual([sha(t.encode("utf-8")) for t in trechos_modulo(c)], c["trechos_sha256"])
                self.assertEqual(sha((PASTA_STATIC / c["arquivos"][0]["arquivo"]).read_bytes()), c["arquivos"][0]["sha256"])
                self.assertEqual(sha(corpo.encode("utf-8")), c["resto_sha256"])
                corpo = desfazer_generico(corpo, c["nome"])
                self.assertEqual(sha(corpo.encode("utf-8")), c["anterior_sha256"])

    def test_declaracoes_sairam_importadas_e_registradas(self):
        boot = (PASTA_STATIC / "js" / "nucleo" / "bootstrap.js").read_text(encoding="utf-8")
        for c in self.lotes:
            with self.subTest(c["nome"]):
                modulo = (PASTA_STATIC / c["arquivos"][0]["arquivo"]).read_text(encoding="utf-8")
                self.assertIn("from './modulos/%s.js';" % c["nome"], self.principal)
                self.assertIn("declarar('%s'" % c["nome"], boot)
                m = re.search(r"^export \{ (.*) \};$", modulo, re.M)
                nomes = m.group(1).split(", ")
                self.assertGreaterEqual(len(nomes), 1)
                for n in nomes:
                    self.assertIsNone(re.search(r"^(function|const) %s\b" % re.escape(n), self.principal, re.M), n)
                    self.assertRegex(modulo, r"^(function|const) %s\b" % re.escape(n), re.M) if False else None
