# Briefing de arte da Home (P1b)

A Home já está pronta para receber mais cenas. Hoje tem **2 capturas reais** (menu e mundo central, 960×540 ampliadas para 1920×1080 por reamostragem, sem IA). Este briefing diz como trocar/adicionar cenas melhoradas por IA sem quebrar nada.

## Como adicionar uma cena
1. Salve `static/portal/img/<id>.webp` (1920×1080, ≤ 250 KB) e `<id>-1x.webp` (960×540). Nomes livres.
2. Acrescente um item em `SLIDES` (`apps/site_publico/conteudo.py`): `id`, `tipo`, `img` (960), `img2x` (1920), `titulo`, `legenda`, `alt`.
3. `tipo="captura"` = tirada do jogo (selo **Captura do jogo**). `tipo="arte"` = ilustração/IA (selo **Arte conceitual**, em âmbar). O selo sai sozinho e os testes cravam que ele existe.
4. Rodar os testes Django e `testes_e2e/portal_home.py`.

## Regra de ouro (honestidade e lojas)
- Cena **melhorada por IA a partir de uma captura real** (mesma composição, mais nitidez/iluminação) → pode usar `tipo="captura"` **somente se o conteúdo continuar fiel ao jogo** (nada inventado: HUD, personagens e cenário iguais aos reais).
- Cena **nova gerada por IA** (composição que não existe no jogo) → `tipo="arte"`.
- Pelo que sei, Steam e Epic exigem que as *screenshots* da página mostrem o jogo de verdade e que o uso de IA seja declarado; arte conceitual vale para cápsula/banner. **Confirme nas regras vigentes de cada loja antes de publicar** (não verifiquei hoje).

## Capturas melhores (antes de qualquer IA)
As capturas atuais saíram de Chromium com renderização por software (suave, introdução em transição). Capture no jogo real, numa GPU, em **1920×1080**, câmera parada, sem barras de transição, HUD limpo ("tela limpa" do jogo) e com o mundo já carregado.

## Cenas sugeridas (todas existem no jogo; ver menu e mundo)
| id sugerido | Cena | Base real |
|---|---|---|
| mundo-aereo | Vista aérea do mundo central: ilhas, trilhas radiais, nuvens, casa-cogumelo vermelha | captura-mundo |
| arena | Arena dos Chefes: combate isolado contra um chefe | tirar captura na Arena |
| santuario | Santuário dos Guardiões | tirar captura no Santuário |
| personagem | Tela do Personagem | tirar captura |
| colecao | Inventário e coleção | tirar captura |
| loja | Loja do HUB | tirar captura |

## Prompt-modelo para melhorar uma captura (img2img / upscale)
> Use the attached game screenshot as the exact composition. Keep every on-screen element, character, building and UI in the same place and shape. Enhance: sharper textures, cleaner edges, richer but natural lighting, soft depth of field, subtle volumetric light. Do not add or remove objects, text or characters. Stylized low-poly 3D game look, navy and warm golden accent palette. 16:9, 1920×1080.

## Prompt-modelo para arte conceitual (`tipo="arte"`)
> Stylized low-poly 3D game key art, floating grassy islands connected by radial dirt trails, soft low-poly clouds, a giant red spotted mushroom house, wildflowers, warm golden-hour light, navy sky, cinematic wide shot, no text, no logo, no UI. 16:9.

Não gerar: logotipos de terceiros, personagens de outras franquias, rostos de pessoas reais, texto embutido (o título vem do HTML).
