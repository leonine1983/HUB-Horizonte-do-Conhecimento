# Checklist de acessibilidade — Portal P1 (Home)

Legenda: **A** = provado por teste automático (Django ou Chromium) · **M** = conferir manualmente (leitor de tela real) · **N** = não se aplica ainda.

| # | Item | Estado | Como |
|---|---|---|---|
| 1 | `lang="pt-br"` | A | `test_status_e_idioma` |
| 2 | Um `<h1>`; títulos em ordem | A | `test_um_unico_h1` |
| 3 | Landmarks `header`, `nav` (com `aria-label`), `main#conteudo`, `footer` | A | `test_landmarks_semanticos` |
| 4 | Skip-link é o 1º link e fica visível ao receber foco | A | teste + E2E (1º Tab) |
| 5 | Foco visível (outline ≥ 2 px) | A | E2E |
| 6 | Imagens com `alt` descritivo, `width`/`height` | A | `test_imagens_com_alt_e_dimensoes` |
| 7 | Carrossel: `aria-roledescription`, `aria-label`, slides `role=group` "n de 2" | A | `test_carrossel_a11y` |
| 8 | Botões anterior/próximo/rotação são `<button type="button">` | A | idem |
| 9 | Setas ← → operam o carrossel | A | E2E |
| 10 | (P1b) Rotação automática de 7 s **ligada** por padrão, com botão Pausar sempre visível; pausa com mouse, foco e aba oculta; qualquer clique do usuário desliga (WCAG 2.2.2) | A | `portal_home.py` |
| 11 | `aria-live` = `polite` parado, `off` em rotação | A | E2E |
| 12 | `prefers-reduced-motion`: rotação nunca liga, botão oculto | A | `portal_home.py` |
| 13 | Sem JavaScript: todos os slides visíveis | A | E2E |
| 14 | Sem rolagem horizontal a 360 px | A | E2E |
| 15 | Contraste de texto (claro sobre #0b1426; escuro sobre âmbar #f5b85a) | M | valores escolhidos para ≥ 4,5:1; **medir com ferramenta** na P2/M9 |
| 16 | Alvos de toque ≥ 44 px (`min-height:2.75rem`) | M | conferir em aparelho |
| 17 | Leitura em NVDA/VoiceOver/TalkBack | M | não executado nesta etapa |
| 18 | Zoom 200 % / reflow | M | não executado nesta etapa |
| 19 | (P1b) Miniaturas com `aria-label` "Cena n de N: título" e `aria-current`; setas com `aria-label`; deslizar no toque | A | `portal_home.py` |
| 20 | (P1b) Alvos de toque ≥ 44 px (setas, miniaturas, Jogar do cabeçalho) | A | `portal_home.py` |

## Telas de conta e perfil (HUB-011, 2026-12-26)

Revisão por leitura do código e cálculo de contraste. **Sem axe-core, navegador ou leitor de tela**, então não é declaração de conformidade.

| Achado | Critério | Situação |
|---|---|---|
| Campo apontava para um texto de ajuda inexistente; erro não associado ao campo | 1.3.1, 3.3.1 | Corrigido, com teste |
| Bordas de campos a 1,5–1,9:1 | 1.4.11 | Corrigido (4,1–4,6:1) |
| Botões "Entrar com Facebook" (4,23:1) e de remover (4,38:1) | 1.4.3 | Cores escurecidas; o do Facebook segue o tom da marca, mais escuro |
| Perfil sem atalho para pular o menu | 2.4.1 | Corrigido |
| Barra de conquistas sem nome; botões de avatar iguais | 4.1.2, 2.4.6 | Corrigido |

**Pendente:** conferir no navegador, navegar só por teclado, NVDA/TalkBack, zoom a 200 % e o menu lateral.
