# CONTROLE DE ETAPAS — Home imersiva do Horizonte do Conhecimento

Base: projeto v37 (Django 5.2, Three.js 0.185). Briefing: "Missão especial — transformação da página pública".
PNG de acompanhamento (última atualização: etapa 7; a etapa 8 não tem capturas): `previa/imersivo/PAGINA-INICIAL-ATUAL-{desktop,mobile,completa}.png` (sempre o estado mais recente).

| Nº | Etapa | Status | Entrega / evidência |
|---|---|---|---|
| 1 | Auditoria da página atual | **concluída** | `ETAPA-01-AUDITORIA.md` |
| 2 | Arquitetura da nova experiência | **concluída** | `ETAPA-02-ARQUITETURA.md` |
| 3 | Identidade visual clara e luminosa | **concluída** | `static/portal/css/imersivo.css`, `templates/base_imersivo.html` (menu claro/translúcido, rodapé, menu móvel) |
| 4 | Hero 3D e carrossel | **concluída** | `cena-hero.js` (1 cena, 5 vistas), carrossel acessível, portal de entrada, fallback; PNGs `etapa-04-*` |
| 5 | História, fragmentos e mapa dos reinos | **concluída** | `cena-lenda.js` (Luz + 7 fragmentos clicáveis, "reunir a Luz"), `cena-mapa.js` (Capital + 10 reinos selecionáveis, caminhos luminosos, câmera que aproxima), `secoes.js`, painéis acessíveis, seletores por teclado; PNGs `etapa-05-*` |
| 6 | Personagens, aventuras e mecânicas | **concluída** | galeria (15 personagens + 9 criaturas, filtros), Guardiões ECOS (placeholder honesto), 10 chefes, 5 aventuras, avatar 3D (7 movimentos + 4 etapas ilustrativas), mochila (12 itens), construção antes/depois, 6 conflitos, Arena, Santuário, Oceano; PNGs `etapa-06-*` |
| 7 | Aprendizagem, BNCC e Reino das Letras | **concluída** | 4 referências pedagógicas com exemplo na aventura, 3 eixos da BNCC (sem códigos), Reino das Letras com demo 3D (CASA + frase com vida, rotulada conceitual), progressão (11 itens), mundo vivo (dia/noite/chuva), público (5); PNGs `etapa-07-*` |
| 8 | Página Sobre e contatos | **concluída** | `/sobre/` (`views.sobre`, `sobre.html`, `forms.py`, `antispam.py`, `config/contato.py`, `sobre.js`); contatos por configuração, vazios por padrão; formulário com CSRF, honeypot, token de tempo, limite por IP/global, envio por e-mail sem gravar nada; 40 testes do site público verdes (`manage.py test apps.site_publico`). **Sem PNGs** (sem Chromium nesta sessão) |
| 9 | SEO, acessibilidade e otimização | **parcial (avançada em 2026-12-08)** | SEO pronto. Em Chromium 158 (WebGL2 por software, CSP enforce): capturas `previa/imersivo/etapa-09/`, 0 erros de console, 0 falhas HTTP, sem rolagem horizontal, foco por teclado visível em 14/14 paradas, menu móvel abre/fecha (Escape). **Defeito corrigido:** menu desktop quebrava em 2 linhas de ~992 a ~1088 px e em 1280 px (`imersivo.css`). **Faltam:** leitor de tela real, peso com gzip/brotli de produção, contraste do título sobre o 3D, og:image PNG/JPG |
| 10 | Testes, revisão e entrega | **parcial (2026-12-08)** | Feito: `manage.py test` (144 OK), Home 48/48 no Django real, paridade do jogo, `check --deploy`, `pip-audit`, peso gzip (≈482 KB), contraste da Hero (achado aberto). **Falta:** leitor de tela, dispositivos reais, GPU real, servidor real |

## Convenção por etapa
Cada etapa fechada entrega: projeto completo (zip), `CHECKPOINT-IMERSIVO-ETAPA-NN.md`, este controle atualizado, PNGs em `previa/imersivo/`, resultados em `previa/imersivo/testes-etapa-NN.json`.
Ao fechar uma seção nova: acrescentar o item em `MENU`/`SLIDES_IMERSIVOS` (`pronta=True`) em `conteudo.py` — menu e CTAs só mostram destinos existentes.

Obs. etapa 8: `Sobre` entrou em `MENU` com `pagina="site_publico:sobre"` (o menu e o rodapé apontam para a rota em vez de uma âncora da Home).
