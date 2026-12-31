# HUB-020 — Gelatinas reagem quando ameaçadas (só modular)

Data: 2026-12-31. Pedido do usuário, com fotos.

## Comportamento
- Ameaça: avatar a menos de 7 m (andarilhas) ou 12 m (voadoras), ou golpe do avatar / Gelatina atingida por perto.
- Andarilhas (verde e laranja): perseguem, encolhem por 0,45 s (aviso) e saltam no avatar; descansam 1,5 s.
- Voadoras (azuis): aproximam-se até 6 m, baixam, incham (aviso) e atiram uma bolha a cada 2,5 s. Dá para desviar andando.
- Dano: 1 ponto, com o mesmo intervalo de 1,4 s que o contato já tinha. Pisar nelas continua derrotando.
- Desistem quando o avatar se afasta e voltam ao passeio. Não perseguem a menos de 30 m do centro da praça.
- `?gelatinasBravas=off` volta ao comportamento anterior. A versão original não mudou.

Implementação: `AJUSTES_BLOCOS[113]` em `tools/gerar_jogo_modular.py`. Teste: `testes_e2e/gelatinas_bravas.py` (no CI).

## Não testado
Aparência em movimento, sensação de dificuldade jogando, aparelho real.
