# CHECKPOINT — Home imersiva · Etapas 1–7 fechadas

## 0. Identificação
Base v37 · Etapa 7 concluída · Próxima: Etapa 8 (página Sobre e contatos) · Risco de limite: não

## 1. Novo nesta etapa (menu completo: Início, História, Reinos, Personagens, Aventuras, Avatar, Aprendizagem, Para Escolas)
- **#aprendizagem**: Freire, Papert, Vygotsky e Piaget (foco do briefing + "Na aventura": exemplo ligado a missões/experiências já listadas).
- **#bncc**: 3 eixos (Pensamento Computacional, Mundo Digital, Cultura Digital) com "experiências relacionadas" e nota explícita: relações ilustrativas, **nenhum código de habilidade** (teste automático garante que nenhum `EFxxYYzz` aparece).
- **#letras** (Reino das Letras, visual rosa/amarelo próprio): lugares e elementos do reino; demo 3D conceitual com cubos de letras: montar **CASA** na ordem (acerto: letra voa ao espaço; erro: treme; fim: casinha surge com fagulhas) e frase **OS PEIXES NADAM NO MAR.** que vira mar com peixes e bolhas. Funciona por botões de teclado e por clique/toque nos cubos; sem WebGL a lógica e as mensagens continuam. Rótulo "Demonstração conceitual: mecânica ainda não confirmada no jogo".
- **#progressao** (trilha de 11 itens), **#mundo** (cenário ilustrado com Dia/Noite/Chuva), **#escolas** (estudantes, professores, escolas, famílias, instituições).
- Menu compacto entre 992 e 1216 px (testado em 1024).

## 2. Arquivos
Novos: `cena-letras.js`, `tools/capturar_secoes.py` (reescrito, uma função por etapa). Alterados: `secoes.js`, `conteudo.py` (+PEDAGOGIA, BNCC_EIXOS, BNCC_NOTA, LETRAS, PROGRESSAO, MUNDO_VIVO, PUBLICO; MENU/slide 5 prontos), `views.py`, `home.html`, `imersivo.css`, `checagens.py`, `testar_home_imersiva.py`. Jogo, hub, config (CSP) e deploy: inalterados.

## 3. Testes: 48, todos verdes (Chromium + WebGL por software)
Novos: letra errada não avança, CASA completa, recomeçar, frase ganha vida, clima do mundo, menu em 1024, contagens (4/3/5/11), nota BNCC, rótulo conceitual, âncoras. Console limpo com CSP em enforce. Hero: ~10,5 mil triângulos; Home ~69 KB gzip.

## 4. Honestidade de conteúdo
Os exemplos "Na aventura" e as "experiências relacionadas" são associações ilustrativas do projeto sobre missões já listadas; não foram validadas por especialista em educação nem conferidas nas referências oficiais da BNCC. A demo das Letras e as etapas do avatar são conceituais. Itens de Progressão e Mundo Vivo seguem o briefing, sem números ou regras inventadas.

## 5. Limites de teste
Sem `manage.py test`, GPU real, celulares reais, leitor de tela. Portal → jogo levou ~6 s no Chromium de teste (custo de desmontar contextos WebGL por software); não medido em GPU real.

## 6. Pendências reais
Etapas 8–10. Do criador: contatos institucionais, domínio, Privacidade e Termos, ECOS, retratos, revisão pedagógica.

## 7. Retomada
> Continue a Home imersiva (base v37, etapas 1–7). Leia `docs/imersivo/CONTROLE-ETAPAS.md` e `CHECKPOINT-IMERSIVO-ETAPA-07.md`. Execute a Etapa 8: página Sobre (rota nova `/sobre/` em `apps.site_publico`, mesmo visual/menu/rodapé), com projeto, missão, visão, proposta pedagógica resumida, tecnologia (Three.js etc., em linguagem acessível) e Contato: e-mail/telefone/redes como CONFIGURAÇÃO vazia (nada inventado; ver `config/`), formulário com validação, honeypot/rate limit e tratamento seguro (CSRF, sem CDN, CSP). Mantenha `/jogo/` e a CSP. Rode capturas/testes em comandos separados (limite de 300 s).
