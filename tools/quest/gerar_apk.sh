#!/usr/bin/env bash
# Gera o APK (Trusted Web Activity) que cria o ícone do jogo na Biblioteca do Meta Quest.
# NÃO foi executado no sandbox de desenvolvimento (sem Android SDK/rede): validar na primeira vez. Ver docs/ATALHO-QUEST.md.
set -euo pipefail
DOMINIO="${DOMINIO:-horizonte-conhecimento.cauans.solutions.icu}"
PASTA="${1:-quest-apk}"
command -v node >/dev/null || { echo "Instale Node 18+"; exit 1; }
command -v java >/dev/null || { echo "Instale JDK 17 (o Bubblewrap oferece baixar o JDK e o Android SDK na 1ª execução)"; exit 1; }
mkdir -p "$PASTA" && cd "$PASTA"
echo ">> O manifesto precisa estar no ar: https://$DOMINIO/manifest-horizonte.webmanifest"
curl -fsSI "https://$DOMINIO/manifest-horizonte.webmanifest" >/dev/null || { echo "Manifesto inacessível. Faça o deploy antes."; exit 1; }
npx --yes @bubblewrap/cli init --manifest="https://$DOMINIO/manifest-horizonte.webmanifest"
#   No assistente: escolha a opção "Meta Quest"; modo do app: "2D" (jogo em janela) ou "immersive" (só se o jogo abrir direto em WebXR).
npx --yes @bubblewrap/cli build
echo
echo ">> Impressão SHA-256 da chave (vai em DJANGO_TWA_SHA256):"
npx --yes @bubblewrap/cli fingerprint list || true
echo ">> Instalar no headset (modo desenvolvedor + USB): adb install -r app-release-signed.apk"
