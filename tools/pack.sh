#!/bin/sh
# Zabalí rozšíření do dist/fio-ebroker-novy-vzhled.zip (uvnitř je jedna složka, která se v Chromu načte jako rozbalené rozšíření).
# Spuštění: sh tools/pack.sh
set -e
cd "$(dirname "$0")/.."
NAME=fio-ebroker-novy-vzhled
rm -rf dist
mkdir -p "dist/$NAME"
cp -R extension/. "dist/$NAME/"
find dist -name .DS_Store -delete
(cd dist && zip -qr "$NAME.zip" "$NAME")
echo "dist/$NAME.zip"
