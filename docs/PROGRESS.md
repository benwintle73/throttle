# Upgrade progress (Weather + SkyView)

Tracks `docs/BRIEF.md` (Ben's master brief). Update this file as work lands: tick items, add the version and date.
Rule for the brief: build on previews (`weather-dev/`, `skyview360.github.io/preview/`), ask Ben before making any of it live.
Ordinary bug fixes can still go straight to live after testing (see AGENTS.md).

Status at 2 Dec 2026 (6:40 pm): **live Weather 4.24 and SkyView engine 1.2.1** (both apps), SkyView360 shell 1.2.0, approved by Ben. SkyView360 shell 1.1.0.
Rollback: Weather `git revert` the 4.18 release commit; SkyView `tools/approve.sh 1.1.3` in skyview360.
- 1.1.4: top area sits lower with a deeper backing (title no longer fades into the hazy map edge).
- Open question for Ben: make viewing modes do more (Aviation goes high, Storm Watch flies to heavy rain, Cinematic tours favourites) or trim to Aviation + Cinematic.
- 1.1.3 + shell 1.2.0: SkyView360 title (coloured 360); Log in / create account on the SkyView360 opening screen and in Settings (Weather's Supabase login); syncs wx_saved, wx_r3_recent and SkyView settings into weather_profiles.data, leaving Weather's other keys alone.
- 1.1.2: Auto-rotate on/off + Slow/Normal/Fast (off = only moves while you drag); no X, "Close SkyView" / "Back to the weather" at the bottom of Settings; Auto graphics keeps phones in Low Power Mode sharp; no blur over the 3D view on phones; SkyView360 reopens SkyView after an unexpected reload.
- 1.1.1 (Ben's requests): Settings panel behind the gear (Planes/Clouds/Temps/Towns/Rain/Wind switches, modes, record, sound, graphics, how-to, sources); Towns off keeps your own town; satellites/Earth-from-space removed; pills: time + rain, wind below; Low/Medium/High.

## Stage 1 — Audit
- [x] Architecture documented (AGENTS.md, skyview360 README)
- [x] Data sources and licences documented (skyview360 README)
- [x] Rollback points: engine releases are immutable, `stable.json` keeps the previous version; Weather rollback = git revert
- [x] Preview environments: `weather-dev/`, skyview360 `/preview/`, `engine/next/`
- [x] Written audit of the Weather app: `docs/AUDIT.md` (2 Dec 2026)

## Stage 2 — Shared architecture and standalone SkyView
- [x] GitHub org `skyview360` (used instead of `skyview`), site https://skyview360.github.io/
- [x] One shared engine, versioned releases, both live apps pinned via `engine/stable.json`
- [x] Standalone shell with its own branding, opening screen, manifest and service worker
- [x] GitHub Actions: static checks + smoke test of SkyView in both previews, daily run
- [x] Weather loads SkyView from the shared engine (Weather 4.13)

## Stage 3 — Interface and usability
- [x] Fixed: preview reload loop (release scripts rewrote the update checker); app updates now keep `?scenery`/`?wall`/place links
- [x] Desktop open-sky layout (4.16-dev): temp upper left, essentials + SkyView/Radar upper right, next hours above the scenery; Settings → Layout to switch back
- [x] Safe areas: the UI sits above the scene band (`--scnH`), checked with Murray, Goldfields, UFO, classic at 1024/1440/1920
- [x] Scenery mode (4.15-dev, preview): header button on screens ≥700px, More → Scenery mode on phones, `?scenery` link for wall/TV screens.
  Clock + temp in the sky (tap or C to hide the clock), forecast warnings stay up, keeps the screen awake, full screen on computers, Esc exits.
  Older `?wall` clock mode left as is.
- [x] Tap any hour for details (feels like, rain, wind, gusts, humidity, cloud, UV); swipe the big temperature to change saved place (haptic tick)
- [x] Mobile/tablet pass: all 14 themes at 320 and 1440 with no horizontal scroll and no script errors; tablet 768×1024 and 1024×700 checked
- [ ] Navigation review; Extras/Fun Zone grouping
- [x] Accessibility: keyboard focus ring everywhere, labels on the last unlabelled inputs, hour tiles keyboard-operable, summary in a contrast pill (K-Street fix)

## Stage 4 — Graphics and Living Worlds
- [ ] Audit every existing theme individually (keep all characters and jokes)
- [ ] Central Goldfields, Murray River, Alien/UFO upgrades
- [x] Living Worlds visitors (4.18-dev): one scheduler for all themes, weather/time aware. Goldfields: grey kangaroo (tap to speed up), cockatoos, steam train past the station (rare). Murray: ducks, houseboat (rare), pelican. UFO: triangle lights, waving alien (tap). Seasonal: Halloween bats, Easter bunny, Santa's sleigh (24 Dec), NYE fireworks. "Spotted!" note on first sight; Settings › Appearance switch + list. Test with `lwTest('train')` in the console.
- [x] More visitors: hot-air balloon (classic, Goldfields, Murray, wild), dolphins (beach, island), seagulls (beach, island, drop)
- [ ] Visitors for seoul, kstreet, retro, neon, pro, xmas
- [x] Lighting, clouds, rain, wind, fog, frost, night sky improvements (Weather 4.23–4.24; SkyView next)

## Stage 5 — Weather intelligence
- [x] Backup forecast source (MET Norway via `weather-forecast`), Weather 4.14
- [x] Official BoM warnings banner for the place's state (new `weather-warnings` function; marine warnings hidden; links to BoM), also shown in scenery mode
- [x] Day summary under the temperature (4.17-dev): built only from forecast numbers (rain/storm timing, wind change, UV, frost/cold night, tomorrow, week standout); Settings → Layout toggle
- [x] Best Time To card (4.17-dev): 12 activities, pick via Choose; per-activity scoring from hourly temp/feels, rain, wind/gusts, humidity, UV, cloud, moon; storms/damaging gusts score zero; warnings note; "Not safety advice"
- [x] Air quality tile (modelled US AQI + PM2.5 via Open-Meteo/CAMS, labelled modelled)
- [ ] Pollen: no free source covers Australia (Open-Meteo pollen is Europe-only), left out
- [x] Forecast confidence (4.22): 5-model agreement (ECMWF, GFS, ICON, GEM, UKMO) per day, bars + day details
- [x] Observed / Model / Forecast labels (4.22): nearest BoM station via new `weather-obs` edge function (METAR fallback overseas)
- [x] Forecast-made alerts now say "From the forecast" on the banner (details already linked to BoM)

## Stage 6 — Radar and SkyView
- [x] Radar (4.18-dev): 10/25/50 km rings, tap anywhere for distance + direction and "Forecast here", frames labelled Observed (speed control and legend already existed)
- [x] SkyView viewing modes (engine next): Explore, Weather, Aviation, Storm Watch, Cinematic (controls hidden, Esc/"Show controls"), Earth from space; presets of the same engine, both apps
- [x] Layers panel: Rain (radar), Clouds, Town names, Wind; remembered (`wx_r3_layers`); flights stay on the ✈ button
- [x] Weather timeline (4.22): last 12 h, now, next 24 h chart in Next 24 hours
- [ ] Real lightning data: free feeds (e.g. Blitzortung) don't allow reuse in a public app; BoM's lightning layer isn't an open feed. Stays a labelled visual effect for now (note in the Layers panel)
- [x] Earlier SkyView work: plane photos, satellite clouds, Earth from space, flight search
- Removed on purpose, don't bring back: volumetric clouds (off), radar edge ring option, ride-alongs

## Stage 7 — Integration and installation
- [x] Independent PWAs and service workers
- [x] Deep link `weather/?lat=&lon=&name=`; SkyView "Full forecast" opens Weather
- [x] "Open in SkyView360" ↗ button inside Weather's SkyView (engine next, host option `standaloneUrl`)
- [ ] Shared preferences via deep links / import-export

## Stage 8 — Performance
- [x] SkyView graphics modes Auto / Battery saver (fewer pixels, 30 fps) / High (`sv_gfx`); Auto now sharpens again after a stretch of smooth frames
- [ ] Weather app scenery: graphics presets beyond lite mode
- [x] Lite mode no longer sticks forever (switches back when smooth; ignores hidden/unfocused checks)
- [x] Open-Meteo 429s: Weather and engine skip it for an hour and use the backup; no duplicate forecast calls; engine caches town highs (2 h) and cloud grid (15 min)
- [x] Performance meter (Settings → Layout, or ?perf=1); load ~0.8–0.9 s, heap 6.9 → 8.4 MB

## Stages 9–10 — Testing and Ben's review
- [ ] Full device/size/condition test pass, screenshots, then Ben approves the coordinated release
