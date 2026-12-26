# Proteção de crianças e adolescentes — regras do HUB

**Definidas em 2026-12-25** pela equipe técnica, por delegação do responsável pelo projeto.
**Não é parecer jurídico.** Antes de publicar os textos como definitivos, um advogado com experiência em LGPD e ECA Digital precisa revisar.
**Situação:** regras decididas; a maior parte **ainda não está no código** (ver a última coluna e o plano).

## 1. Base legal considerada
- [Lei 15.211/2025 (ECA Digital)](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/l15211.htm), em vigor desde 17/03/2026. Alcança o HUB, que é voltado a crianças e adolescentes (art. 1º).
- LGPD (Lei 13.709/2018), art. 14: melhor interesse; para crianças (até 11 anos), consentimento específico de um responsável.
- [Guia da ANPD sobre aferição de idade](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-mecanismos-de-afericao-de-idade.pdf/@@display-file/file) (dez/2026) e [cronograma da ANPD](https://www.gov.br/anpd/pt-br/assuntos/eca-digital): adaptação até março de 2027; fiscalização a partir de **18/03/2027**. A ANPD pode agir antes diante de denúncia ou risco alto.

Do guia da ANPD foi lida só a primeira parte; o restante precisa ser conferido na revisão jurídica.

## 2. Regras

| # | Regra | Motivo | No código hoje |
|---|---|---|---|
| R1 | Toda conta fora da equipe é tratada como de criança: proteção máxima por padrão. Não se pede data de nascimento nem documento. | ECA Digital, art. 7º; minimização | Parcial (perfil privado por padrão; data não é pedida) |
| R2 | O perfil público mostra só apelido, nível e avatar do catálogo. **Biografia e foto deixam de ser públicas.** | Texto e imagem livres identificam a criança e não há moderação | Sim para biografia e foto. O avatar ainda não aparece no perfil público |
| R3 | Perfil público e modos em grupo só funcionam com um **responsável vinculado**, que confirma por um link no e-mail dele. Sem vínculo, o jogo individual e o save continuam. | Arts. 21 e 24 do ECA Digital; art. 14 da LGPD | Não. Depende de envio de e-mail (SMTP) |
| R4 | Sem chat aberto, voz ou mensagens privadas. No multiplayer futuro: frases e gestos prontos, salas só por convite, sem lista pública de jogadores. | Art. 21 | Sim no servidor (não existe chat) |
| R5 | Sem anúncios, perfilamento, venda de dados ou itens aleatórios pagos. | Arts. 20 e 22 | Sim: não encontrei anúncios nem pagamentos |
| R6 | Todo conteúdo visível a outras pessoas tem um botão de denúncia; a equipe responde e pode ocultar de imediato. | Arts. 28 a 30 | Parcial: denúncia no perfil público (por e-mail) e ocultação no admin |
| R7 | Retenção: registros de acesso por 6 meses; backups com dados de conta apagada por até 12 meses; contas sem uso por 24 meses são avisadas e removidas. | Necessidade; Marco Civil, art. 15 | Parcial: prazo de backup e listagem de contas inativas (`contas_inativas`). Sem aviso nem remoção |
| R8 | O criador é o controlador e publica um e-mail de contato para titulares e responsáveis. | LGPD, arts. 9º e 41 | Sim: e-mail publicado na página de privacidade |

## 3. Riscos abertos
- **Modos em grupo do jogo original:** conectam os aparelhos diretamente e usam um servidor STUN de terceiro, o que pode expor o endereço de rede. Aplicar R3 a eles muda o comportamento do jogo e **precisa de autorização própria** (HUB-010). O arquivo original não será alterado.
- **Entrada com Google e Facebook:** esses serviços têm idade mínima própria (em geral 13 anos) e o HUB mira a partir de 10. O cadastro próprio deve ser sempre uma alternativa.
- **Arquivos carregados de CDNs** expõem o IP a terceiros; hospedar no próprio domínio quando possível.
- **R3 ainda não existe:** o perfil público segue opcional, mostrando apelido (texto livre) e nível.

## 4. Para a revisão jurídica
1. O art. 24 (vínculo de menores de 16 anos a um responsável) está no capítulo de redes sociais, mas o caput lido menciona fornecedores em geral. Aqui adotamos a leitura mais protetiva (R3).
2. A confirmação por e-mail basta como consentimento verificável para crianças?
3. É preciso um relatório de impacto (RIPD)? Recomendamos fazer um antes de abrir o multiplayer a alunos.
4. Uso em escolas: contas geridas pela instituição, com base legal própria.

## 5. Plano de implementação (um PR por item)
1. ~~**R2** — perfil público sem biografia e foto, com teste.~~ Feito em 2026-12-25.
2. ~~**R6 e R8** — denúncia no perfil público e e-mail de contato.~~ Feito em 2026-12-25. A equipe precisa acompanhar essa caixa de e-mail.
3. **R3** — vínculo com responsável (exige SMTP; depende da implantação).
4. **Textos** — atualizar privacidade e regras, revisão jurídica, trocar `TERMOS_VERSAO` e ligar `DJANGO_EXIGIR_ACEITE=1`.
5. **R7** — rotinas de retenção. Feito só o relatório `python manage.py contas_inativas` (não apaga nada). Faltam o aviso prévio (SMTP), a remoção com aprovação e o prazo dos registros de acesso no servidor.
