# HUB-015 — Fase de teste "Voo no Rio"

## A. Contexto
Pedido do responsável em 2026-12-27 (imagem de um vídeo como referência). Nome e arte próprios; o personagem é o do jogo.

## B. Como funciona
`/jogo/?fase=rio` ou `/jogo-modular/?fase=rio` acrescenta `static/conta/fase-rio.js`. Depois da introdução aparece o botão "Voo no Rio (teste)".
Durante a fase o renderer do jogo desenha a cena da fase (mesmo loop) e o teclado não chega ao mundo. Nada é salvo.
O mundo segue rodando por baixo, por isso a fase impede a vida de diminuir (morrer apaga o progresso) e solta a trava ao sair.

## C. Não verificado
Aparelhos reais, toque em celular real, controle (gamepad), aparência personalizada, leitor de tela e um ataque real de inimigo durante a fase (a trava foi testada por escrita direta na vida).

## D. Ativos
Formas geradas em código. O Sculta não foi usado: para estas formas simples não traz vantagem.

## E. Prompt para continuar
"Leia este arquivo e `static/conta/fase-rio.js`. Não edite o original nem os diretórios gerados. Rode `testes_e2e/fase_rio.py`.
Próximos passos, um de cada vez e com autorização: ajustar a jogabilidade após o teste do responsável; conteúdo educativo, pontuação e save; entrada pelo mundo."
