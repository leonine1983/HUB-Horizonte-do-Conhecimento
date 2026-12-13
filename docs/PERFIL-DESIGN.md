# Perfil do jogador: revisão de design

Regras aplicadas (do contexto do projeto): `frontend-design` (sem padrões genéricos, foco visível, movimento mínimo, texto claro), `emil-design-eng` (botão com resposta ao toque, easing de saída, hover só com ponteiro fino, `prefers-reduced-motion`) e `fix-layout-shift` (nada que mude de tamanho sem ação da pessoa), mais a decisão do portal de usar ícones de linha no lugar de emojis.

## O que mudou
- Medalhas: emoji colorido virou ícone de linha (filtro `medalha` em `apps/perfil/templatetags/perfil_icones.py`, desenhos Lucide, ISC). Bloqueada = borda tracejada e cor apagada, sem depender de `filter`.
- Texto das conquistas: a estrela em emoji vira a palavra "estrelas".
- Formulário "Editar perfil": campos escuros, foco visível, caixas e controles com a cor de destaque, erros em caixa, `color-scheme: dark` no campo de data.
- Avisos (sucesso/erro) em caixa com `role` correto.
- Botões: `:active` com `scale(.97)` em 160 ms, hover só com ponteiro fino, sem animação com movimento reduzido. Alvos de toque de 44 px nos links de seção.

## Verificação
- `manage.py check` sem problemas; suíte completa: 192 testes OK (1 ignorado); 2 testes novos (medalhas sem emoji).
- Renderizado em Chromium a 1280 px e 390 px com um jogador de exemplo: sem rolagem horizontal.

## Fora do escopo e a decidir
- Privacidade: o formulário coleta nome completo, data de nascimento e foto de pessoas que podem ser menores. Os dois campos de "público" começam desmarcados. Falta política de privacidade e consentimento (LGPD, art. 14) antes de publicar.
- Sem favicon no site (404 em `/favicon.ico`).
- Cavaleiro usa o ícone de rota (não há cavalo no conjunto); trocar se houver desenho melhor.
