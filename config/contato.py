"""Etapa 8: leitura SEGURA dos canais de contato (variáveis de ambiente). Python puro, sem Django.

Regra do projeto: contatos institucionais NÃO existem ainda. Tudo aqui nasce VAZIO; nada é inventado. Um canal só aparece
no site quando o criador o configura em /etc/horizonte.env (ver deploy/env.example).
"""
import re
from urllib.parse import urlsplit

_TEL_OK = re.compile(r"^[0-9+()\-\s]{8,24}$")
_EMAIL_OK = re.compile(r"^[^@\s<>\"',;:]+@[^@\s<>\"',;:]+\.[^@\s<>\"',;:]+$")


def ler_email(valor: str) -> str:
    """Retorna o e-mail ou '' (formato inválido é descartado, nunca 'corrigido')."""
    valor = (valor or "").strip()
    return valor if len(valor) <= 254 and _EMAIL_OK.match(valor) else ""


def ler_telefone(valor: str) -> str:
    """Retorna o telefone como o criador escreveu (só dígitos, +, parênteses, hífen e espaço) ou ''."""
    valor = (valor or "").strip()
    return valor if _TEL_OK.match(valor) and sum(c.isdigit() for c in valor) >= 8 else ""


def telefone_href(telefone: str) -> str:
    """Valor para `tel:` (só dígitos e '+' inicial)."""
    return ("+" if telefone.strip().startswith("+") else "") + "".join(c for c in telefone if c.isdigit())


def ler_redes(valor: str):
    """`Nome=https://url;Outro=https://url2` (separador `;` ou quebra de linha) -> [{'nome','url'}].

    Só aceita https:// com host; descarta credenciais embutidas (user:senha@), nomes vazios ou longos e duplicatas.
    """
    redes, vistos = [], set()
    for item in re.split(r"[;\n]+", valor or ""):
        nome, sep, url = item.partition("=")
        nome, url = nome.strip(), url.strip()
        if not sep or not nome or len(nome) > 40 or any(ord(c) < 32 for c in nome):
            continue
        try:
            p = urlsplit(url)
        except ValueError:
            continue
        if p.scheme != "https" or not p.hostname or p.username or p.password or len(url) > 300 or any(c in url for c in " \"'<>"):
            continue
        if url in vistos:
            continue
        vistos.add(url)
        redes.append({"nome": nome, "url": url})
    return redes
