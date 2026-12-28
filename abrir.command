#!/bin/bash
# Abre o site no navegador. Deixe esta janela aberta enquanto estiver usando.
cd "$(dirname "$0")" || exit 1
if command -v node >/dev/null; then
  exec node servidor.mjs --abrir
elif command -v python3 >/dev/null; then
  (sleep 1; open "http://localhost:4321") &
  exec python3 -m http.server 4321 --bind 127.0.0.1
else
  echo "Instale o Node em nodejs.org e abra este arquivo de novo."; read -r
fi
