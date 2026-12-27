# Caixa de entrada de áudios

`audio/audio/` é armazenamento **provisório**. O responsável envia ali os áudios novos; quem continuar o projeto deve:

1. Mover cada `.mp3` para `static/sons/<id>.mp3` (nome `ser_comportamento`, ex.: `lobo_mordida`).
2. Conferir se o jogo já toca esse `id` (`carregarAudioSerReal` / `tocarAudioSerReal`). Sem editar o original.
3. Testar e abrir um pull request.

O site entrega `static/sons/` em `/jogo/assets/audio/` e `/jogo-modular/assets/audio/`, onde o jogo procura.

## Pendentes
- `jogador_pulo.mp3`: o jogo toca o pulo por síntese, direto no código, sem ponto para um arquivo. Ligar exige autorização para mudar o jogo.
