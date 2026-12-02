# Instructions for anyone (human or AI) working in this repository

## Weather app (`weather/` live, `weather-dev/` preview) and SkyView

- **SkyView is not in this repo.** It is one shared engine that lives in `skyview360/skyview360.github.io` (`engine/`), used by
  both the standalone SkyView360 app (https://skyview360.github.io/) and the Weather app's SkyView screen.
- The Weather app loads it at runtime: `weather/` uses the approved release named in
  `https://skyview360.github.io/engine/stable.json`; `weather-dev/` uses `engine/next/` (see `skyviewLib()` in index.html).
- **Never copy SkyView code (engine, UI, CSS) into this repo** and never build a second SkyView here. Every SkyView change is made
  in the skyview360 repo and applies to both apps, unless Ben explicitly says otherwise.
- Weather-only code here: the SkyView card on the dashboard (`rain3dCard`), opening SkyView (`go3D`, `open3D`) and the host
  adapter passed to `SkyView.mount(...)` (storage, favourites, "Full forecast" → `load()`).
- Releasing SkyView changes both production apps at once (via `engine/stable.json`); follow the skyview360 README "Releasing".
  Rollback: point `stable.json` back at the previous version.
- Deep links: `weather/?lat=..&lon=..&name=..` opens the forecast for that place (used by SkyView360's "Full forecast").

## Deploying Weather

- Preview first: edit `weather-dev/`, then `tools/weather-preview.sh X.YY "what changed"`; test it in a real browser;
  then live with `tools/weather-release.sh X.YY "what changed"`.
- Pull with rebase before pushing: this repo also gets commits from other projects (jukebox, santa…).

Full handover (both repos, Supabase, data sources, Ben's preferences): **AGENTS.md**.
