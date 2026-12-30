# Áudio leve (só versão modular)
MP3 a 80 kbps gerados a partir do áudio embutido no jogo original, com
`ffmpeg -i <original> -map_metadata -1 -c:a libmp3lame -b:a 80k <nome>.mp3`.
O gerador usa o arquivo daqui quando há um com o nome do som; sem ele, usa o áudio original.
Ficam versionados para a geração não depender do ffmpeg.
