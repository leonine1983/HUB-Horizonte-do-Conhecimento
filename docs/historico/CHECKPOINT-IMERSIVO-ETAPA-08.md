# CHECKPOINT — Home imersiva · Etapas 1–8 fechadas

## 0. Identificação
Base v38 (etapa 7) → v39 · Etapa 8 concluída · Próxima: Etapa 9 (SEO, acessibilidade e otimização) · Risco de limite: não

## 1. Novo nesta etapa
- **Rota `/sobre/`** (`apps.site_publico`, mesmo visual/menu/rodapé; menu e rodapé ganham **Sobre**, com `aria-current="page"` nela). Seções: projeto + ficha do criador (de `AUTOR`), missão e visão, proposta pedagógica resumida (reaproveita `PEDAGOGIA` e `BNCC_NOTA`, sem códigos), tecnologia em linguagem acessível (Three.js/WebGL explicados em uma frase; link para `/instalar/`), contato.
- **Contatos = configuração, vazia por padrão** (`config/contato.py` + `settings.CONTATO`): `DJANGO_CONTATO_EMAIL`, `_TELEFONE`, `_REDES` (`Nome=https://...;...`). Valores inválidos são descartados, nunca corrigidos; redes só `https://` sem credenciais. Sem nada configurado a página diz que os canais serão divulgados.
- **Formulário** (nome, e-mail, assunto de lista fixa, mensagem 10–2000, consentimento): validação no servidor (autoridade) + atributos HTML5; erros com `role="alert"`, links para os campos, texto preservado; funciona sem JS. **Entrega só por e-mail** (`EmailMessage`, assunto fixo pelo rótulo, `Reply-To` = e-mail de quem escreve); **nada é gravado**. Destino = `DJANGO_CONTATO_DESTINO` ou, se vazio, o e-mail de contato; **sem destino o formulário não aparece** (e um POST direto recebe 503).
- **Defesas** (`antispam.py`): CSRF do Django; honeypot (finge sucesso); token assinado com horário (mín. 3 s, máx. 2 h; reaproveitado ao reexibir erro); limite 5/h por IP e 100/h global (IP vira hash salgado, nunca guardado; atrás do nginx usa o **último** item de `X-Forwarded-For`); no máximo 2 links; remoção de caracteres de controle no nome; falha de SMTP → 503 sem vazar detalhe e sem perder o texto; `never_cache`. nginx: limite extra de 6 POST/min por IP em `/sobre/`.
- `sobre.js` (clássico, sem inline): menu móvel (a Home faz isso em `home.js`, que não carrega aqui), foco no aviso, contador de caracteres, bloqueio de duplo clique.

## 2. Arquivos
Novos: `config/contato.py`, `apps/site_publico/{forms.py,antispam.py}`, `templates/site_publico/sobre.html`, `static/portal/js/imersivo/sobre.js`, `tests/test_sobre.py`, `docs/imersivo/`. Alterados: `config/settings.py` (CONTATO, e-mail), `conteudo.py` (+SOBRE, ASSUNTOS, MENU Sobre), `views.py` (+`sobre`, `_menu`), `urls.py`, `templates/base_imersivo.html`, `imersivo.css`, `tests/checagens.py` (+`checar_sobre`), `deploy/nginx-horizonte.conf`, `deploy/env.example`, `CHANGELOG.md`, `README.md`. Jogo, hub, CSP e `home.html`: inalterados.

## 3. Testes
`manage.py test apps.site_publico`: **40 verdes** (7 da Home + 33 novos: estrutura/a11y, nada de contato inventado, formulário desativado, envio válido, 5 campos inválidos, tamanhos, links, injeção de cabeçalho, controle, honeypot, token ausente/adulterado/rápido/expirado, CSRF forçado, limites por IP e global, proxy/XFF forjado, falha de SMTP, IP fora do cache, parsers de e-mail/telefone/redes, padrão vazio e configuração por ambiente). **Verificação por mutação:** remover limite, token, honeypot, sanitização do nome, limite de links ou Reply-To derruba testes (6/6). Também verdes: `apps.hub` `test_pwa`, `test_pwa_instalar`, `test_entrega`.

## 4. Honestidade de conteúdo
- **Missão e visão são redação proposta** a partir de textos já aprovados da Home (o briefing original não estava nos arquivos desta continuação): **o criador deve revisar**.
- O texto de consentimento e a frase "a mensagem não fica guardada neste site" descrevem o que o código faz (nada é gravado), mas **o provedor de e-mail guarda a mensagem**; falta a página de Privacidade (pendência do criador).
- Assuntos do formulário (escolas, parcerias, imprensa, jogo, outro) são sugestão.

## 5. Limites de teste (o que NÃO foi feito)
Sem Chromium nesta sessão: **sem capturas PNG, sem teste visual/responsivo, sem teste de leitor de tela**. Em especial, conferir o **menu entre 992 e 1100 px** (ganhou um 9º item; reduzi fonte/padding na faixa compacta, não medido). Sem SMTP real (só backend em memória), sem `nginx -t`, sem `apps.hub` `test_jogo`/`test_modular` (excedem 5 min aqui; não tocados). Limite por IP em cache de processo: com vários workers vale por worker (nginx cobre).

## 6. Pendências reais
Etapas 9–10. Do criador: e-mail/telefone/redes e destino do formulário, SMTP e remetente (SPF/DKIM), domínio, Privacidade e Termos, revisão de missão/visão, ECOS, retratos, revisão pedagógica.

## 7. Retomada
> Continue a Home imersiva (base v39, etapas 1–8). Leia `docs/imersivo/CONTROLE-ETAPAS.md` e `CHECKPOINT-IMERSIVO-ETAPA-08.md`. Execute a Etapa 9 (SEO, acessibilidade e otimização): `sitemap.xml` e `robots.txt` (incluindo `/sobre/`), JSON-LD, Open Graph com imagem e canonical (dependem do domínio definitivo: manter `noindex` até o criador confirmar), revisão de contraste/foco/movimento reduzido nas duas páginas, e medição de peso. Antes, rode capturas e confira o menu em 992/1024/1100 px em Chromium. Mantenha `/jogo/`, a CSP e o formulário seguro. Rode testes e capturas em comandos separados (limite de 300 s).
