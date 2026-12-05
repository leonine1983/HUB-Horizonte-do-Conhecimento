"""Verificações estruturais da Home (sem importar Django: usadas pelo TestCase e por tools/previa_imersiva.py)."""
import re
from html.parser import HTMLParser

TITULO = "Horizonte do Conhecimento | Jogo Educativo 3D, Aventura e Aprendizagem"
DESCRICAO = ("Explore o Horizonte do Conhecimento, um universo de aventura, criatividade e aprendizagem. Descubra reinos "
             "fantásticos, personagens, missões, alfabetização, pensamento computacional, gamificação e experiências educacionais.")
TERMOS_TECNICOS = ("three.js", "webgl", "javascript", "html", "css", "framework", "django", "canvas")


class _P(HTMLParser):
    def __init__(self):
        super().__init__(); self.tags = []; self.pilha = []; self.texto_main = []; self.em_main = 0; self.em_script = False; self.scripts_inline = []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs); self.tags.append((tag, a)); self.pilha.append(tag)
        if tag == "main": self.em_main += 1
        if tag == "script": self.em_script = (a.get("type") not in ("application/json", "application/ld+json") and "src" not in a)
    def handle_endtag(self, tag):
        if tag == "main": self.em_main -= 1
        if tag == "script": self.em_script = False
    def handle_data(self, d):
        if self.em_main > 0: self.texto_main.append(d)
        if self.em_script and d.strip(): self.scripts_inline.append(d)


def checar_html(html):
    """Retorna lista de falhas (vazia = ok)."""
    f = []; p = _P(); p.feed(html); T = lambda n: [a for t, a in p.tags if t == n]
    if not html.startswith("<!doctype html>"): f.append("sem doctype")
    if '<html lang="pt-br">' not in html: f.append("idioma")
    if f"<title>{TITULO}</title>" not in html: f.append("título SEO divergente")
    d = [a for a in T("meta") if a.get("name") == "description"]
    if len(d) != 1 or d[0].get("content") != DESCRICAO: f.append("meta description divergente")
    for n in ("header", "main", "footer"):
        if len(T(n)) != 1: f.append(f"landmark {n}")
    if not [a for a in T("nav") if a.get("aria-label") == "Principal"]: f.append("nav Principal")
    hs = [t for t, _ in p.tags if t in ("h1", "h2", "h3", "h4")]
    if hs.count("h1") != 1: f.append(f"h1 = {hs.count('h1')}")
    ant = 1
    for h in hs:
        n = int(h[1]);
        if n > ant + 1: f.append(f"salto de título {ant}->{n}")
        ant = n
    for a in T("img"):
        if "alt" not in a: f.append("img sem alt: " + a.get("src", ""))
    for a in T("canvas"):
        if a.get("aria-hidden") != "true": f.append("canvas sem aria-hidden")
    for a in T("button"):
        pass
    ids = {a["id"] for _, a in p.tags if "id" in a}
    for a in T("a"):
        h = a.get("href", "")
        if h.startswith("#") and len(h) > 1 and h[1:] not in ids: f.append("âncora quebrada " + h)
        m = re.match(r"^/#(.+)$", h)
        if m and m.group(1) not in ids: f.append("âncora quebrada " + h)
        if h.startswith("http"): f.append("link externo " + h)
    for t, a in p.tags:
        for k in ("src", "href"):
            v = a.get(k, "")
            if v.startswith(("http://", "https://", "//")) and t != "a" and not (t == "link" and a.get("rel") == "canonical"): f.append(f"recurso remoto {t} {v}")
    if p.scripts_inline: f.append("script inline (viola a CSP)")
    texto = " ".join(p.texto_main).lower()
    for termo in TERMOS_TECNICOS:
        if re.search(rf"\b{re.escape(termo)}\b", texto): f.append(f"termo técnico no conteúdo público: {termo}")
    if "three.js" not in html.split("<footer", 1)[1].lower(): f.append("rodapé sem informação técnica resumida")
    if html.count('class="reino ') != 10: f.append("devem existir 10 reinos")
    if html.count('class="fragmento ') != 7: f.append("devem existir 7 fragmentos")
    if html.count("data-frag=") != 7 or html.count('class="chip" data-reino=') != 10: f.append("seletores de fragmentos/reinos")
    if html.count("Reino regente · sem fragmento") != 3: f.append("3 reinos regentes sem fragmento")
    if html.count('class="pers ') != 24: f.append("galeria deve ter 15 personagens + 9 criaturas")
    if html.count('class="aventura ') != 5 or html.count('class="slot ') != 12: f.append("aventuras (5) / mochila (12)")
    if html.count('class="disputas disputas--num"') != 1 or html.split('id="missoes"')[1].count("<li class=\"revela\"><strong>") != 6: f.append("6 conflitos devem estar só em Missões")
    if "a confirmar" not in html.lower() and "ECOS" not in html: f.append("ECOS ausente")
    if html.count('class="pedag ') != 4 or html.count('class="eixo ') != 3 or html.count('class="publ ') != 5: f.append("pedagogia(4)/eixos(3)/público(5)")
    if re.search(r"\bEF\d{2}[A-Z]{2}\d{2}\b", html): f.append("código de habilidade da BNCC (proibido inventar)")
    if "não cita códigos de habilidades" not in html: f.append("nota da BNCC ausente")
    if "Demonstração conceitual" not in html: f.append("demo do Reino das Letras sem rótulo conceitual")
    if html.count('class="tecla"') != 4 or html.count("class=\"revela\"><span class=\"trilha__no\"") != 11: f.append("letras(4) / trilha(11)")
    for hid in ("inicio", "historia", "reinos", "personagens", "aventuras", "avatar", "mochila", "construcao", "missoes", "aprendizagem", "bncc", "letras", "progressao", "mundo", "escolas"):
        if hid not in ids: f.append("seção ausente " + hid)
    if len([a for a in T("a") if "data-portal" in a]) < 3: f.append("botões de entrada no jogo")
    return f


TITULO_SOBRE = "Sobre o projeto e contato | Horizonte do Conhecimento"


class _S(HTMLParser):
    """Coleta o que a checagem da página Sobre precisa (rótulos, campos, âncoras, scripts)."""
    def __init__(self):
        super().__init__(); self.tags = []; self.labels_for = set(); self.em_script = False; self.scripts_inline = []; self.pilha = []; self.campos = []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs); self.tags.append((tag, a)); self.pilha.append((tag, a))
        if tag == "label" and "for" in a: self.labels_for.add(a["for"])
        if tag == "script": self.em_script = (a.get("type") not in ("application/json", "application/ld+json") and "src" not in a)
        if tag in ("input", "select", "textarea"):
            self.campos.append((tag, a, [t for t, _ in self.pilha[:-1]], [x.get("aria-hidden") for _, x in self.pilha[:-1]]))
    def handle_endtag(self, tag):
        if tag == "script": self.em_script = False
        for i in range(len(self.pilha) - 1, -1, -1):
            if self.pilha[i][0] == tag: del self.pilha[i:]; break
    def handle_data(self, d):
        if self.em_script and d.strip(): self.scripts_inline.append(d)


def checar_sobre(html, contato_configurado=False):
    """Falhas da página /sobre/ (vazia = ok). `contato_configurado=False`: nenhum canal pode aparecer (nada inventado)."""
    f = []; p = _S(); p.feed(html); T = lambda n: [a for t, a in p.tags if t == n]
    if not html.startswith("<!doctype html>"): f.append("sem doctype")
    if '<html lang="pt-br">' not in html: f.append("idioma")
    if f"<title>{TITULO_SOBRE}</title>" not in html: f.append("título divergente")
    if len([a for a in T("meta") if a.get("name") == "description" and a.get("content")]) != 1: f.append("meta description")
    for n in ("header", "main", "footer"):
        if len(T(n)) != 1: f.append(f"landmark {n}")
    if not [a for a in T("nav") if a.get("aria-label") == "Principal"]: f.append("nav Principal")
    if not [a for a in T("nav") if a.get("aria-label") == "Nesta página"]: f.append("nav Nesta página")
    hs = [t for t, _ in p.tags if t in ("h1", "h2", "h3", "h4")]
    if hs.count("h1") != 1: f.append(f"h1 = {hs.count('h1')}")
    ant = 1
    for h in hs:
        n = int(h[1])
        if n > ant + 1: f.append(f"salto de título {ant}->{n}")
        ant = n
    ids = {a["id"] for _, a in p.tags if "id" in a}
    for hid in ("projeto", "missao-visao", "proposta", "tecnologia", "contato"):
        if hid not in ids: f.append("seção ausente " + hid)
    for a in T("a"):
        h = a.get("href", "")
        if h.startswith("#") and len(h) > 1 and h[1:] not in ids: f.append("âncora quebrada " + h)
        if h.startswith("http://"): f.append("link sem https " + h)
        if h.startswith("https://") and not contato_configurado: f.append("link externo sem configuração " + h)
        if h.startswith(("mailto:", "tel:")) and not contato_configurado: f.append("canal de contato inventado " + h)
        if h.startswith("javascript:"): f.append("javascript: em link")
    for t, a in p.tags:
        for k in ("src", "href"):
            v = a.get(k, "")
            if v.startswith(("http://", "https://", "//")) and t != "a" and not (t == "link" and a.get("rel") == "canonical"): f.append(f"recurso remoto {t} {v}")
    if p.scripts_inline: f.append("script inline (viola a CSP)")
    for t, a, _, _ in p.campos:
        if a.get("type") in ("hidden", "submit"): continue
        if a.get("id") not in p.labels_for: f.append(f"campo sem rótulo: {a.get('name')}")
    forms = T("form")
    if forms:
        if forms[0].get("method", "").lower() != "post": f.append("formulário não é POST")
        if 'name="csrfmiddlewaretoken"' not in html: f.append("formulário sem token CSRF")
        iso = [c for c in p.campos if c[1].get("name") == "empresa_site"]
        if len(iso) != 1 or iso[0][1].get("tabindex") != "-1" or "true" not in iso[0][3] or iso[0][1].get("autocomplete") != "off":
            f.append("honeypot ausente ou acessível")
        if not [c for c in p.campos if c[1].get("name") == "t"]: f.append("token de tempo ausente")
        for c in p.campos:
            if c[1].get("name") in ("nome", "email", "assunto", "mensagem", "consentimento") and "required" not in c[1]: f.append("campo obrigatório sem required: " + c[1]["name"])
    if "Todos os direitos reservados" not in html: f.append("rodapé")
    return f
