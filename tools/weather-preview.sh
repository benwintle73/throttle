#!/usr/bin/env bash
# Publish the Weather preview (weather-dev/). Edit files in weather-dev/ first, then:
#   tools/weather-preview.sh 4.15 "what changed"
# Sets the version to 4.15-dev, gives the service worker a new cache name (so phones pick it up), checks the scripts, commits, pushes.
set -euo pipefail
cd "$(dirname "$0")/.."
V="${1:?version like 4.15}"; MSG="${2:?short description}"
[[ "$V" =~ ^[0-9]+\.[0-9]+$ ]] || { echo "version must look like 4.15"; exit 1; }
sed -i.bak "s/^const APP_VERSION = '[^']*'/const APP_VERSION = '$V-dev'/; s/APP_BUILT = '[^']*'/APP_BUILT = '$(date -u +%Y-%m-%dT%H:%M:%SZ)'/" weather-dev/index.html
sed -i.bak "s/const CACHE = PREFIX + '[^']*'/const CACHE = PREFIX + '$(( ${V/./} - 99 ))d$(date +%s)'/" weather-dev/sw.js
rm -f weather-dev/*.bak
node tools/check-weather.mjs weather-dev
git add weather-dev && git commit -qm "Weather $V-dev: $MSG" -- weather-dev
git pull -q --rebase --autostash origin main
git push -q origin main
echo "Preview published: https://benwintle73.github.io/throttle/weather-dev/ ($V-dev). Live it with: tools/weather-release.sh $V \"$MSG\""
