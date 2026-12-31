# HUB-018 — Cena que crescia sem parar (2026-12-30, só modular)
- Causa: `criarVisual` (bloco clássico 018, Mundo Sombrio 4.E) nunca registrava o ponto em `ativos`, então cada quadro criava todos de novo.
- Correção: `AJUSTES_BLOCOS` em `tools/gerar_jogo_modular.py`. O original (`/jogo/`) continua com o defeito.
- Efeito de jogo: os pontos do Mundo Sombrio passam a funcionar como projetado (aproximar e ativar; alguns chamam monstros; estruturas do 4.E físico aparecem).
- Medido em navegador sem placa de vídeo, após cerca de 1 min: objetos na cena de 12.148 para 1.368; tempo de desenho de 97 ms para 36 ms.
- As estruturas, luzes e selos de um ponto agora saem junto com ele (senão acumulavam ao viajar).
- Teste: `testes_e2e/cena_estavel.py`.
- Não verificado: aparelho real; jogar os pontos do Mundo Sombrio.
