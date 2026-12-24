#!/usr/bin/env bash
# Baut streamer-hilfen.zip, den Download der Overlays, die ohne Server laufen.
# Schreibt vorher twitch/vorgaben.js neu: Seiten mit file:///-Adresse dürfen keine JSON-Dateien lesen,
# deshalb liegen die mitgelieferten Einstellungen dort noch einmal als Skript.
# Copyright (C) 2026 areadox – GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")"
OVERLAYS=(alert-overlay chat-overlay shoutout-overlay vip-overlay werbe-overlay abspann-overlay)

python3 - "${OVERLAYS[@]}" > twitch/vorgaben.js.neu <<'PY'
import glob, json, sys
alle = {p: json.load(open(p, encoding='utf-8')) for o in sys.argv[1:] for p in sorted(glob.glob(o + '/*.json'))}
print('// Erzeugt von paket.sh aus den JSON-Dateien der Overlays, nicht von Hand ändern.')
print('window.HILFEN_VORGABEN = ' + json.dumps(alle, ensure_ascii=False, indent=1) + ';')
PY
mv twitch/vorgaben.js.neu twitch/vorgaben.js
[ "${1:-}" = --nur-vorgaben ] && exit 0

ziel=$(mktemp -d); trap 'rm -rf "$ziel"' EXIT
mkdir "$ziel/streamer-hilfen"
cp -r index.html LICENSE twitch "${OVERLAYS[@]}" "$ziel/streamer-hilfen/"
rm -f streamer-hilfen.zip
(cd "$ziel" && zip -r -q streamer-hilfen.zip streamer-hilfen)
mv "$ziel/streamer-hilfen.zip" .
echo "streamer-hilfen.zip gebaut"
