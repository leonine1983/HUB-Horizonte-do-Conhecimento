# ARQUITETURA MULTIPLAYER — HUB · Horizonte do Conhecimento

> **Etapa 0 (auditoria e preparação)** · 2026-12-15 · base: `main` em `2940274` (merge do PR #10).
> Este documento separa com clareza o que **existe hoje** (verificado no código) do que está **planejado** (PDF "Arquitetura multiplayer do HUB — plano de evolução"). Nada aqui foi implementado. Regras e plano em `docs/PROMPT_MESTRE_MULTIPLAYER.md`.
> Em conflito, vale o código e os testes.

## 1. O que existe hoje (verificado)

| Área | Situação real | Evidência |
|---|---|---|
| Django / portal | Django 5.2.20, WhiteNoise, Gunicorn. Apps `contas`, `hub`, `perfil`, `site_publico` | `config/settings.py`, `requirements.txt` |
| Contas e login social | django-allauth (Google/Facebook), `SOCIALACCOUNT_ONLY`; aceite de termos versionado (`AceiteTermos`); auditoria de remoção (`RegistroRemocao`) | `apps/contas/models.py` |
| Saves | `SaveJogo(usuario, chave, valor, versao, origem)`, única por `(usuario, chave)`; `POST /jogo/save/` com CSRF, dono, cota (6 MB / 200 chaves) e versão por aparelho | `apps/hub/saves.py` |
| Perfil | `Perfil`, `Avatar`, `Marco`. Nível, XP, estrelas, estatísticas e medalhas **lidos do `SaveJogo`** (chave `zonas_conhecimento_save_v2`); campo `nascimento` existe no modelo mas **não é pedido** no formulário | `apps/perfil/models.py` |
| Entrega do jogo | `/jogo/` e `/jogo-modular/` exigem login e aceite. `_entregar` injeta, logo após `<head>`, o bloco `hz-conta` + `static/conta/saves.js`. O arquivo em disco não muda, mas a resposta **não é mais byte a byte** | `apps/hub/views.py` |
| Integridade do original | SHA-256 `5caf5322…8bf53` conferido nesta auditoria; travado em `JOGO_ORIGINAL_SHA256` | `config/settings.py` |
| ASGI | `config/asgi.py` só chama `get_asgi_application()` (sem Channels) | `config/asgi.py` |
| Processo web | `Procfile` e `Dockerfile` rodam `gunicorn config.wsgi` (WSGI); `docker-compose.yml` tem só o serviço web | `Procfile`, `Dockerfile` |
| Banco | SQLite (`DJANGO_DB_PATH`). Sem `DATABASE_URL`, sem driver PostgreSQL | `config/settings.py` |
| Cache / Redis | Sem `CACHES` → cache local por processo (limites de contato valem por worker). Sem Redis | `config/settings.py` |
| Proxy de exemplo | `deploy/nginx-horizonte.conf` usa `Connection ""` e **não tem `Upgrade`**: handshake WebSocket falharia por ele; `proxy_read_timeout 60s` | `deploy/nginx-horizonte.conf` |
| PWA | `config/sw_horizonte.js` (14 linhas) com `install`, `activate`, `fetch`; **sem `push`** | `config/sw_horizonte.js` |
| CSP | `connect-src` sem `ws:`/`wss:` explícitos; cobre `'self'` e CDNs. Se `'self'` autoriza WebSocket depende do navegador (**a verificar**, em especial Safari/iOS) | `config/seguranca.py` |
| CI | Job `qualidade` (check, migrações, `check --deploy`, collectstatic, og:image, testes, pip-audit) em PR e push na `main`. A proteção da `main` **ainda não foi ativada** (registro do criador) | `.github/workflows/ci.yml` |
| Chat, voz, amigos, replays, comunidade | Não existem no servidor | — |

## 2. O que o PDF não menciona e já existe no jogo original

Todas as linhas abaixo são do `jogo_original/HUB_ECO_E33_leve.html` (somente leitura).

### 2.1 Protótipo cooperativo `coop 5E` (≈ linhas 151660–151730)
- Estado em `window.__coop5E`; funções públicas `iniciarCooperativo5E`, `atualizarCooperativo5E`, `desligarCooperativo5E`, `diagnosticarCooperativo5E`, `validarPacoteCooperativo5E`, `obterEstadoCooperativo5E`.
- **Protocolo v1** (`v:1`): tipos `hello`, `heartbeat`, `snapshot`; validação mínima (versão, tipo, sala, id diferente do próprio, `snapshot` objeto).
- Parâmetros: até **4** jogadores, snapshot a **100 ms**, heartbeat **1,5 s**, timeout **4,5 s**, reconexão WebSocket a cada **3 s**, interpolação **180 ms**, teleporte acima de 12 unidades.
- Sala por `?coop=` ou `localStorage` (`hub_coop_sala_5e`); servidor por `?coopWs=` ou `localStorage` (`hub_coop_ws_5e`), aceito só `ws://`/`wss://` e **só `wss://` em página HTTPS**.
- Transporte: WebSocket quando configurado; senão `BroadcastChannel` (`hub-aventura-coop-5e-<sala>`), que só liga **abas do mesmo navegador**.
- Posição vem de `window.grupoAvatar`; jogadores remotos são cápsulas Three.js, descartadas com `dispose()`.
- **Não existe servidor** para esse protocolo neste repositório.

### 2.2 Arena Bomba 5F (≈ linhas 151730–151770)
- Jogo 2D em canvas (`window.arenaBomba5F`), grade 13×9, até 4 jogadores, modos `normal`, `sobrevivencia`, `ultimo-vivo`.
- Sincroniza pelo `coop 5E`; o **host é eleito no cliente** (menor id ordenado) e a grade e os fogos vêm do host. É autoridade do cliente.

### 2.3 Transporte WebRTC manual (`TransportePostal`, ≈ linhas 72960–73110)
- DataChannel P2P com **sinalização por código copiado e colado**, STUN `stun.l.google.com:19302`, para cartas postais e placar (nome, nível, XP). Fachada com 5 métodos pensada para trocar por um backend.
- Já está descrito na política de privacidade (LEGAL-01).

### 2.4 Sistemas do motor relevantes para o adaptador
| Sistema | Onde (original) | Observação para o multiplayer |
|---|---|---|
| Laço principal | `renderer.setAnimationLoop(animar)` (≈ 130968); há **3 ocorrências** de `function animar` (130994, 132030, 133496), isto é, decoradores dependentes de ordem | Não criar segundo render loop (regra da skill `threejs-performance`) |
| Avatar | `const grupoAvatar` (53351); `window.grupoAvatar` (132053); `atualizarAvatar` (≈ 59928, ~84 mil caracteres) | Fonte da posição enviada pelo `coop 5E` |
| Câmera | `atualizarCamera` (≈ 59038); `atualizarCameraMundoDinamica` (≈ 93686) | Local; não sincronizar |
| Mundo, inimigos, chefes | `atualizarEntidadesMundo` (≈ 109635, ~98 mil caracteres) | Maior alvo de divisão; estado de mundo precisaria de simulação de servidor |
| Save | `localStorage` virtual por conta (`static/conta/saves.js`) | Legado; não é fonte de recompensa competitiva |

Fonte dos números: `docs/MAPA-SIMBOLOS.md` e leitura direta; linhas valem para o hash acima.

## 3. Arquitetura-alvo (planejada — PDF, sem alteração de decisão)

```
Camada 1  Experiência: portal · perfil · amigos · convites · comunidade · PWA · cliente Three.js
Camada 2  Django / API / tempo real: contas · perfil · salas · matchmaking · progressão · chat · notificações
          HTTP (operações persistentes) + WebSocket/Channels (eventos)
Camada 3A Dados e eventos: PostgreSQL · Redis · armazenamento de mídia
Camada 3B Partidas: instâncias independentes · simulação autoritativa · sincronização
Camada 4  Infra: ASGI · Redis · PostgreSQL · workers · monitoramento · backups
```

Princípio: o Django decide **quem joga, com quem, em qual partida, com quais permissões e quais recompensas**; o servidor da partida decide **o que acontece no mundo**; o navegador apresenta e envia intenções.

Ciclo de vida da sala: `aguardando` → `preparando` → `iniciando` → `em partida` → `finalizada`. O código curto da sala **não é senha**; a autorização é conferida por usuário no servidor.

Reconexão: reserva de vaga de 60–90 s (configurável), token temporário ligado à conta e à partida, **snapshot completo** ao voltar (não reprodução de mensagens antigas).

## 4. Integração com o jogo (estratégia proposta)

1. **Um adaptador isolado** (`MultiplayerAdapter`: conexão, comandos, estado remoto, reconexão, sincronização) com dois modos: **local** (comportamento atual, sem servidor) e **multiplayer**.
2. **Ponto de entrada:** o bloco injetado por `_entregar` (mesmo mecanismo do `saves.js`) ou o fluxo de geração aprovado, com testes de paridade. Decisão **D3** do criador.
3. Primeiro numa **cena de teste isolada** com dois avatares simples; só depois numa mecânica real.
4. Verificar versão do cliente e do protocolo antes da entrada (sem misturar clientes incompatíveis).

## 5. Lacuna entre o `coop 5E` e a meta do PDF

| Requisito do PDF | `coop 5E` hoje | Lacuna |
|---|---|---|
| Servidor autoritativo | Cliente confia no cliente | Falta servidor de partida |
| Autorização por usuário/sala | Sala = texto livre da URL | Sem identidade, sem token |
| Protocolo versionado com `match_id`, tick e validação | `v:1` sem `match_id` nem tick | Novo protocolo v2 |
| Reconexão com snapshot | Remove o par após 4,5 s | Falta reserva e snapshot |
| Recompensa validada no servidor | Inexistente | Etapa 4 |
| Funcionar entre dispositivos | `BroadcastChannel` só no mesmo navegador | Exige servidor real |

O que **se aproveita**: valores iniciais (4 jogadores, 100 ms), representação remota e interpolação, e a ideia de fachada de transporte. **Decisão D1 do criador** define se vira especificação do protocolo v2, convive até a migração ou é descontinuado.

## 6. Mapa de arquivos

**Existentes a ampliar:** `config/settings.py` (por ambiente), `config/asgi.py`, `config/urls.py`, `apps/perfil/` (histórico, vitrine), `apps/hub/views.py` (bloco injetado), `config/sw_horizonte.js` (push, só na Etapa 6), `config/seguranca.py` (CSP para `wss:`), `deploy/nginx-horizonte.conf` (Upgrade), `docker-compose.yml`, `Dockerfile`, `Procfile`, `requirements.txt`, `.github/workflows/ci.yml` (PostgreSQL e Redis nos testes).

**Novos (proposta, por etapa):** `apps/multiplayer/` (Etapas 1–3), `apps/amigos/` (2), `apps/progresso/` (4), `apps/chat/`, `apps/comunidade/`, `apps/moderacao/` (5), `apps/notificacoes/` (6), `apps/replays/` (7), `apps/eventos/` (6–7). Não criar todos de uma vez.
**Cliente:** o PDF sugere `game/multiplayer/`. No repositório, scripts do cliente injetados vivem em `static/conta/`; proponho `static/multiplayer/` (escrito à mão, **fora** de `static/jogo/`, que é gerado). A pasta final depende da decisão D3 e da convenção de geração.
**Documentos:** `docs/ARQUITETURA_MULTIPLAYER.md` (este), `PROTOCOLO_MULTIPLAYER.md` e `SEGURANCA_MULTIPLAYER.md` (criados quando a Etapa 1/3 definir o contrato), `CHECKPOINT.md`, `CONTROLE_DE_ETAPAS.md`, `REGISTRO_TESTES.md` (existentes).

## 7. Ambiente local reproduzível (especificado na Etapa 0; **implementado em parte na Etapa 1**, ver `CHECKPOINT.md` MULTIPLAYER-E1)
> Etapa 1: `REDIS_URL`, `DATABASE_URL`, ASGI com validação de origem e `DiagnosticoConsumer` existem e foram testados localmente com PostgreSQL 16 e Redis reais; nginx/compose/CI foram escritos mas não implantados. A lista abaixo continua sendo a especificação completa.

- Serviços: PostgreSQL (versão LTS), Redis, processo ASGI (Daphne ou Uvicorn), além do web atual.
- Variáveis (nomes, sem valores): `DATABASE_URL`, `REDIS_URL`, `DJANGO_SECRET_KEY`, `DJANGO_ALLOWED_HOSTS`, `DJANGO_DB_PATH` (continua para desenvolvimento).
- Desenvolvimento simplificado mantido: SQLite e *channel layer* em memória, para não exigir Docker de quem só mexe no portal.
- Testes: suíte rodando em SQLite **e** em PostgreSQL no CI; testes de Channels com Redis de serviço.
- Migração SQLite → PostgreSQL: exportar/importar contas, saves e perfis; checar integridade referencial; plano de reversão; backup testado (ver `docs/BACKUP.md`). Não basta trocar o `ENGINE`.
- Proxy: `Upgrade`/`Connection upgrade` e `proxy_read_timeout` adequados ao WebSocket.

## 8. Riscos e pontos em aberto

1. **Hospedagem desconhecida:** não está confirmado que o servidor atual aceita Redis, PostgreSQL, ASGI e processos longos (D2).
2. **Autoridade do cliente no `coop 5E`/Bomba 5F** (D1).
3. **CSP e WebSocket** em Safari/iOS (verificar em aparelho).
4. **Limites por worker:** `LocMem` não protege rate limit com vários processos; Redis resolve na Etapa 1.
5. **Progresso adulterável:** o `SaveJogo` é gravado pelo navegador (já registrado em PERFIL-01b). Nenhuma recompensa competitiva pode vir dele.
6. **Menores e LGPD:** consentimento do responsável hoje é declaratório; chat, voz e publicações exigem revisão antes de abrir (D5).
7. **Peso e bateria:** o jogo já carrega ~80 scripts; qualquer rede no cliente precisa de medição em Android de entrada.
8. **Proteção da `main` ainda não ativada.**
9. **Documentação divergente** (ver `docs/CHECKPOINT.md`, seção MULTIPLAYER-E0).

## 9. Não verificado nesta etapa

Execução do jogo em navegador, FPS/GPU/celular, comportamento do `coop 5E` com um servidor WebSocket real, Safari/iOS, hospedagem real, e o log do CI da `main`. O histórico Git foi lido em clone raso (1 commit); o histórico completo não foi inspecionado.
