# Upgrade progress (Weather + SkyView)

Tracks `docs/BRIEF.md` (Ben's master brief). Update this file as work lands: tick items, add the version and date.
Rule for the brief: build on previews (`weather-dev/`, `skyview360.github.io/preview/`), ask Ben before making any of it live.
Ordinary bug fixes can still go straight to live after testing (see AGENTS.md).

Status at 2 Dec 2026: Weather 4.14, SkyView engine 1.0.2, SkyView360 shell 1.1.0.

## Stage 1 — Audit
- [x] Architecture documented (AGENTS.md, skyview360 README)
- [x] Data sources and licences documented (skyview360 README)
- [x] Rollback points: engine releases are immutable, `stable.json` keeps the previous version; Weather rollback = git revert
- [x] Preview environments: `weather-dev/`, skyview360 `/preview/`, `engine/next/`
- [ ] Written audit of the Weather app (features, themes, broken bits, performance baseline). Do this before Stage 3.

## Stage 2 — Shared architecture and standalone SkyView
- [x] GitHub org `skyview360` (used instead of `skyview`), site https://skyview360.github.io/
- [x] One shared engine, versioned releases, both live apps pinned via `engine/stable.json`
- [x] Standalone shell with its own branding, opening screen, manifest and service worker
- [x] GitHub Actions: static checks + smoke test of SkyView in both previews, daily run
- [x] Weather loads SkyView from the shared engine (Weather 4.13)

## Stage 3 — Interface and usability
- [ ] Desktop layout (not an enlarged phone layout; keep the scenery clear)
- [ ] Theme-aware safe areas (don't cover the fisherman, UFO and sheep, mine structures)
- [ ] Scenery-only mode and ambient display mode (warnings stay visible)
- [ ] Mobile/tablet pass (320px to tablet landscape; swipe between favourites; tap an hour for details)
- [ ] Navigation review; Extras/Fun Zone grouping
- [ ] Accessibility pass (contrast, focus, labels, reduced motion)

## Stage 4 — Graphics and Living Worlds
- [ ] Audit every existing theme individually (keep all characters and jokes)
- [ ] Central Goldfields, Murray River, Alien/UFO upgrades
- [ ] Shared behaviour system (wildlife, characters, weather/time reactions, rare events, seasonal Easter eggs)
- [ ] Lighting, clouds, rain, wind, fog, frost, night sky improvements

## Stage 5 — Weather intelligence
- [x] Backup forecast source (MET Norway via `weather-forecast`), Weather 4.14
- [ ] Data-driven daily summary (upgrade the existing one)
- [ ] Best Time To (per-activity scoring, warnings override)
- [ ] Air quality, pollen, forecast uncertainty, historical comparisons
- [ ] Observed vs modelled vs forecast labelling; last-updated times everywhere

## Stage 6 — Radar and SkyView
- [ ] Radar upgrade (rings, playback speed, legends, tap for weather, full screen)
- [ ] SkyView viewing modes: Explore, Aviation, Weather, Storm Watch, Cinematic, Night Earth (presets of the same engine)
- [ ] Layer panel (grouped, remembered)
- [ ] Weather timeline (past / now / forecast)
- [ ] Real lightning data: investigate free sources (currently a visual effect only)
- [x] Earlier SkyView work: plane photos, satellite clouds, Earth from space, flight search
- Removed on purpose, don't bring back: volumetric clouds (off), radar edge ring option, ride-alongs

## Stage 7 — Integration and installation
- [x] Independent PWAs and service workers
- [x] Deep link `weather/?lat=&lon=&name=`; SkyView "Full forecast" opens Weather
- [ ] "Open standalone SkyView" option inside Weather
- [ ] Shared preferences via deep links / import-export

## Stage 8 — Performance
- [ ] Graphics presets (Auto, Battery Saver, Low–Ultra) and adaptive quality
- [ ] Measure load time, FPS and memory before/after

## Stages 9–10 — Testing and Ben's review
- [ ] Full device/size/condition test pass, screenshots, then Ben approves the coordinated release
