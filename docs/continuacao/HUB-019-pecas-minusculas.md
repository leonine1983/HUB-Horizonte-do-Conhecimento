# HUB-019 — peças minúsculas deixam de ser desenhadas (só modular)

Data: 2026-12-31.

## Problema
Depois da HUB-018, a cena ainda pedia cerca de 3.200 desenhos por quadro; quase um terço eram peças com menos de 4 pontos na tela.

## Mudança
Em `static/conta/desempenho.js`, o teste de visibilidade do Three.js passa a descartar, na versão modular, a malha cujo raio é menor que 0,4% da distância à câmera (cerca de 4 pontos de diâmetro numa tela de 612 de altura).
Não se aplica a: versão original, câmera das sombras, malhas instanciadas ou com esqueleto. Posições, colisões e regras não mudam.
Comparação: abrir `/jogo-modular/?pecas=todas`.

## Medido (Chromium com renderização por software, mesmo quadro, com e sem o corte)
- Desenhos por quadro: de 2.500–3.600 antes para 17% a 30% menos, conforme o momento.
- Trabalho do processador em `render` (sem desenhar): 15 ms → 12,5 ms, medido com limite menor (0,25%).
- Pontos diferentes na imagem: 0,05% (controle: 0%).

## Não testado
Aparelho real, ganho de quadros por segundo com placa de vídeo, cintilação de peças no limite com a câmera em movimento.

## Teste
`testes_e2e/pecas_minusculas.py` (no CI).
