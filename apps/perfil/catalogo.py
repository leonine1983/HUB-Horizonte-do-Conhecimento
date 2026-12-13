"""Catálogo de conquistas lido do próprio jogo (somente leitura), sem cópia para manter."""
import re
from functools import lru_cache
from django.conf import settings

ITEM = re.compile(r"\w+: \{\s*nome: '([^'\n]+)', emoji: '([^'\n]+)',\s*descricao: '([^'\n]+)'")
CHAVE = re.compile(r"^  (\w+): \{", re.M)

@lru_cache
def conquistas():
    texto = (settings.BASE_DIR / "jogo_original" / "HUB_ECO_E33_leve.html").read_text(encoding="utf-8")
    bloco = texto.split("const CONQUISTAS = {", 1)[1].split("\n};", 1)[0]
    inicios = list(CHAVE.finditer(bloco))
    itens = []
    for i, m in enumerate(inicios):
        fim = inicios[i + 1].start() if i + 1 < len(inicios) else len(bloco)
        d = ITEM.search(bloco[m.start():fim])
        if d:
            itens.append({"id": m[1], "nome": d[1], "emoji": d[2], "descricao": d[3]})
    return tuple(itens)
