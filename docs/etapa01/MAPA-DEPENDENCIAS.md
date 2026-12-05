# MAPA-DEPENDENCIAS.md (Etapa 1 — nível de blocos)

Detalhes completos e listas de nomes: `dados/contrato-window.md`. Fonte: `tools/audit5.py`.

## 1. Camadas
```
[scripts clássicos 10–14 e 67–119]  ⇄  window.*  ⇄  [bloco 15: vendor + loader]  →  [bloco 16: MÓDULO PRINCIPAL]
         80 blocos, ≈ 436 KB                              3,2 MB                              26,3 MB
```
1. **Bloco 15 → 16:** `window.__HUB_EMB_SRC` (jsQR, qrcode) e `window.__HUB_URL_THREE()` (Blob URL do Three.js). O módulo faz `THREE = await import(__HUB_URL_THREE())`, depois `window.THREE = THREE`. **Ordem obrigatória.**
2. **Módulo → clássicos (37 nomes):** o módulo publica a "API" que os scripts pequenos usam, por exemplo `HUB_API`, `HUB_SAVE_GUARD`, `GERENCIADOR_MUNDOS`, `ARENA_CHEFES`, `REFUGIO`, `LJX_ARENA`, `estadoJogador`, `cena`, `THREE`, `cavernaV375`, `cenaOceanoV375`, `cenaSubmersaV375`, `climaV375`, `faunaV375`, `__HUB_PONTE_MOCHILA`, `__HUB_PONTE_GEL`, `__HUB_PONTE_V375`, `__RA_JOGO_PRONTO`, `arenaChefesEntrar/Listar`, `diagnosticarMundo`, `diagnosticarPerformanceMobile5H`.
3. **Clássicos → módulo (17 nomes):** `ARVORES_OBJ_V1`, `AVISOS_MISSAO`, `HUB_CHAO_EXTRA`, `HUB_RECON`, `MOCHILA_V2`, `RA_CARGA`, `RA_PREFS`, `__ARENA_ORIGEM_MENU`, `__MUNDO_EXTERNO_MENU`, `__REFUGIO_ORIGEM_MENU`, `__diaNoite4H`, `__eventosDinamicos4G`, `__mundoSombrio4E`, `__mundoSombrio4EFisico`, `cenaCavernaV375`, `cenaOceanoV375`, `THREE`.
4. **Entre clássicos (38 nomes)** trocam dados e ganchos; não podem ser reordenados sem análise.

## 2. Dentro do módulo
- Escopo léxico único: 5.284 funções + 4.707 bindings de nível superior. O mapa **por símbolo** (quem lê/define cada um) será gerado na Etapa 4 com um analisador de AST (Acorn), porque regex não é confiável para 26 MB.
- Fronteiras candidatas: 690 marcadores de seção, 85 IIFEs de nível superior e 86 kill-switches `?x=off`.
- `import()` no módulo: 5 com `await` (Three.js local/jsDelivr/unpkg; BufferGeometryUtils jsDelivr/unpkg) e 1 sem `await` (onnxruntime-web, sob demanda). Dependência circular entre blocos clássicos e módulo existe apenas via `window.*`.

## 3. Inicialização conhecida
`HTML → CSS → [clássicos de 10 a 14: abertura RA_ABERTURA, tela de carregamento, reconstrução] → bloco 15 (vendor) → bloco 16 (Three.js → renderer → cena → mundo → HUD → save) → clássicos 67–119 (HUB layout, mochila, gelatinas…) → `__RA_JOGO_PRONTO`.`
Os pontos exatos de cada fase serão confirmados com instrumentação na Etapa 4.

## 4. Sistemas com liga/desliga já existentes
86 parâmetros `?x=off`; lista completa extraível com `tools/audit6.py`. Usar como ponto de partida para `ativar()/desativar()`.
