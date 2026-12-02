#!/usr/bin/env bash
# Make the tested preview live: copies weather-dev/ to weather/, sets version X.YY (no -dev), new cache name, checks, commits, pushes.
#   tools/weather-release.sh 4.15 "what changed"
# Rollback: git revert the release commit and push (or tools/weather-release.sh from an older weather-dev).
set -euo pipefail
cd "$(dirname "$0")/.."
V="${1:?version like 4.15}"; MSG="${2:?short description}"
git pull -q --rebase --autostash origin main
cp weather-dev/* weather/
for f in weather/*; do [ -e "weather-dev/$(basename "$f")" ] || { echo "removing weather/$(basename "$f") (not in weather-dev)"; git rm -q "$f"; }; done
sed -i.bak "s/^const APP_VERSION = '[^']*'/const APP_VERSION = '$V'/; s/APP_BUILT = '[^']*'/APP_BUILT = '$(date -u +%Y-%m-%dT%H:%M:%SZ)'/" weather/index.html
sed -i.bak "s/const CACHE = PREFIX + '[^']*'/const CACHE = PREFIX + '$(( ${V/./} - 99 ))'/" weather/sw.js
rm -f weather/*.bak
node tools/check-weather.mjs weather
git add weather
git commit -qm "Weather $V: $MSG" -- weather
git pull -q --rebase --autostash origin main
git push -q origin main
echo "Live: https://benwintle73.github.io/throttle/weather/ ($V)"
