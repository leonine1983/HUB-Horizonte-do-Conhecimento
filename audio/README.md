# Caixa de entrada de áudios

`audio/audio/` é armazenamento **provisório**. O responsável envia ali os áudios novos; quem continuar o projeto deve:

1. Mover cada `.mp3` para `static/sons/<id>.mp3` (nome `ser_comportamento`, ex.: `lobo_mordida`).
2. Conferir se o jogo já toca esse `id` (`carregarAudioSerReal` / `tocarAudioSerReal`). Sem editar o original.
3. Testar e abrir um pull request.

O site entrega `static/sons/` em `/jogo/assets/audio/` e `/jogo-modular/assets/audio/`, onde o jogo procura.

## Quando o jogo não tem ponto para o arquivo
O ajuste vai na lista `AJUSTES` de `tools/gerar_jogo_modular.py` (só a versão modular), com autorização. O original não muda.
`jogador_pulo` foi ligado assim: em `/jogo/` o pulo continua com o som sintetizado.

## Pendentes
Nenhum.
