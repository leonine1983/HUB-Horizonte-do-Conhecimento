#!/bin/sh
# Rode na raiz do projeto no INÍCIO de cada chat. Lista o que ainda falta das passadas 6–11 (HUB itens 29–30, 37).
falta=0
for f in dados/lotes-onda1-6.json dados/lotes-onda1-7.json dados/lotes-onda1-8.json dados/lotes-onda1-9.json dados/lotes-onda1-10.json dados/lotes-onda1-11.json \
         static/jogo/js/modulos/lote-estado-01.js \
         static/jogo/js/modulos/lote-folha-22.js static/jogo/js/modulos/lote-folha-23.js static/jogo/js/modulos/lote-folha-24.js \
         static/jogo/js/modulos/lote-folha-25.js static/jogo/js/modulos/lote-folha-26.js static/jogo/js/modulos/lote-folha-27.js \
         docs/PARIDADE-ETAPA06-LOTES6.json docs/PARIDADE-ETAPA06-LOTES11.json; do
  if [ -e "$f" ]; then echo "OK      $f"; else echo "AUSENTE $f"; falta=1; fi
done
[ $falta = 0 ] && echo "Tudo presente." || echo "Faltam arquivos: peça o backup ao criador (não refaça sem autorização)."
exit $falta
