# Pacote da Etapa 1 — Auditoria (Horizonte do Conhecimento → Django)

Comece por `CHECKPOINT.md` e `MIGRACAO-STATUS.md`. Depois `AUDITORIA.md`.

Reproduzir a auditoria (precisa de Python 3):
```
python3 tools/audit.py                      # lê o HTML e grava items.json (ajuste o caminho no topo)
python3 tools/gerar_inventario.py HUB_ECO_E33_leve.html items.json INVENTARIO-ARQUIVOS.md
```
`tools/audit2.py` a `audit6.py` imprimem as demais métricas (Base64, módulo, window.*, funções por domínio).
O arquivo `HUB_ECO_E33_leve.html` **não está** neste pacote (31 MB); use a versão que você já tem e confira o sha256 em `MIGRACAO-STATUS.md`.
