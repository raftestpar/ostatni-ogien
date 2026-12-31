#!/bin/bash
# Kopiuje wybraną wersję gry do gra/. Użycie: bash przygotuj.sh <folder wersji gry>
set -euo pipefail
G=$(cd "$1" && pwd); cd "$(dirname "$0")"; rm -rf gra; mkdir gra
cp "$G"/index.html "$G"/*.js "$G"/*.woff2 "$G"/*licencja*.txt gra/
! grep -Eno '<(script|link|img)[^>]*(src|href)="https?:[^"]*|url\(["'"'"']?https?:|@import|fetch\(|XMLHttpRequest|sendBeacon|WebSocket' gra/*.html gra/*.js || { echo "Gra odwołuje się do internetu"; exit 1; }
grep -q '<head>' gra/index.html && grep -q 'width=device-width,initial-scale=1,viewport-fit=cover' gra/index.html || { echo "Zmienił się początek index.html, popraw PlikiGry.swift"; exit 1; }
