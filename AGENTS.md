# Handover: Weather app + SkyView (read this first)

**Current big job:** Ben's upgrade brief is in `docs/BRIEF.md`; what's done and what's next is in `docs/PROGRESS.md`
(next: Stage 1 written audit, then Stage 3). Tick items in PROGRESS.md as you finish them.

Owner: Ben Wintle (benwintle73). Commits are authored as `Ben Wintle <admin@nolimitshealthclubs.com.au>`.
Ben is direct and wants clean execution: when he asks for a fix or feature, build it, test it in a real browser, put it on the
preview, then make it live. Don't stop to ask permission for ordinary fixes. Ask only before deleting things, paid services,
or big architecture changes. Keep replies short.

## The two repositories

| Repo | What | Live | Preview |
|---|---|---|---|
| `benwintle73/throttle` (this one) | Weather app in `weather/` (live) and `weather-dev/` (preview). Also other small apps (jukebox, santa, moodreel, the Throttle game): leave those alone. | https://benwintle73.github.io/throttle/weather/ | https://benwintle73.github.io/throttle/weather-dev/ |
| `skyview360/skyview360.github.io` | **SkyView**: the shared 3D engine (`engine/`) and the standalone SkyView360 app (`shell/`). | https://skyview360.github.io/ | https://skyview360.github.io/preview/ |

```
git clone https://github.com/benwintle73/throttle.git
git clone https://github.com/skyview360/skyview360.github.io.git
```
Both are plain static sites on GitHub Pages (no build step, no npm install needed). Pushing to `main` publishes within about a minute.
Node 18+ is only needed for the check scripts.

## The one rule about SkyView

SkyView (the 3D radar/clouds/planes view) exists **once**, in `skyview360.github.io/engine/`. The Weather app does not contain
SkyView code: it loads it at runtime from `https://skyview360.github.io/engine/…` (see `skyviewLib()` in `weather*/index.html`).
- Never copy SkyView code into this repo. Every SkyView change is made in the skyview360 repo and applies to **both** apps.
- `weather-dev/` and `skyview360.github.io/preview/` use `engine/next/` (the work in progress).
- `weather/` and `skyview360.github.io/` use the version in `engine/stable.json`. Changing that file switches both live apps at once.

Details: `skyview360.github.io/README.md` and `CLAUDE.md` there.

## Day-to-day workflow

### Weather changes (this repo)
1. Edit files in `weather-dev/` (mostly `index.html`: one big file with the HTML, CSS and JS).
2. `node tools/check-weather.mjs weather-dev` (every script must parse).
3. `tools/weather-preview.sh 4.15 "what changed"` → publishes the preview as 4.15-dev.
4. Open https://benwintle73.github.io/throttle/weather-dev/ in Chrome and check it (look at the console too).
   Phones/browsers can hold the old version: reload, or open with `?v=<anything>`.
5. `tools/weather-release.sh 4.15 "what changed"` → copies `weather-dev/` to `weather/` and makes it live.
- Current version: see `APP_VERSION` in `weather/index.html` (4.19 on 2 Dec 2026). Bump the minor number each release.
- Always `git pull --rebase` before pushing (other apps in this repo get commits too). The scripts do this.

### SkyView changes (skyview360 repo)
1. Edit `engine/next/skyview-engine.js` (3D engine, three.js), `skyview-ui.js` (the SkyView screen/controls) or `skyview.css`.
   Standalone app page: edit `shell/`, then `tools/build.sh` (rebuilds `/preview/`).
2. `node tools/check.mjs`, commit, push → both previews use it within a minute.
3. Test both previews: https://skyview360.github.io/preview/ and https://benwintle73.github.io/throttle/weather-dev/ (tap SkyView).
4. Release: `tools/release.sh 1.0.3` (freezes `engine/next` as `engine/1.0.3/`, never edit it again)
   then `tools/approve.sh 1.0.3`, commit, push → both live apps switch together.
   The standalone page itself goes live with `tools/publish-root.sh` (after `tools/build.sh`).
5. Rollback: `tools/approve.sh <previous version>` (recorded in `engine/stable.json`), commit, push.
- Current engine: 1.1.2 (2 Dec 2026). Standalone app shell: 1.1.0 (`APP_VERSION` in `shell/index.html`).

## Back end (Supabase project `nkkhbtrrytctpfwjenrz`, shared with Ben's games)

Edge functions the apps call (all public, `verify_jwt` off):
- `weather-radar`: Bureau of Meteorology radar images (and `fit=1` picks the best radar for a place).
- `weather-flights`: live planes (adsb.lol / airplanes.live / adsb.fi / OpenSky), `?route=` flight routes, `?find=` flight search.
- `weather-forecast`: backup forecasts. The apps call Open-Meteo directly; if that fails they call this with `?q=<the Open-Meteo query>`.
  It caches 10 min (table `wx_forecast_cache`), tries Open-Meteo from the server, then MET Norway. Source: `skyview360.github.io/supabase/weather-forecast/`.
  Test the backup path with `&src=met`.
- `weather-warnings`: official BoM warnings for a state (`?state=vic`), from BoM's public RSS warning feeds, cached 5 min. Source: `skyview360.github.io/supabase/weather-warnings/`.
- Also used by Weather: `weather-news`, accounts/sync (Supabase auth), Daily Word leaderboard.
Get the current code of any function with the Supabase CLI: `supabase functions download <name> --project-ref nkkhbtrrytctpfwjenrz`
(log in with `supabase login`). Deploy with `supabase functions deploy <name> --project-ref nkkhbtrrytctpfwjenrz --no-verify-jwt`.
No secret keys live in these repos; the Supabase URL and public key in the pages are meant to be public.

## Data sources and limits worth knowing
- Open-Meteo (forecasts, geocoding): free, ~10,000 calls per day **per connection**. SkyView asks for 50–80 places each time it opens,
  so heavy testing from one network can use the day's limit; that's what the `weather-forecast` backup is for.
- BoM radar inside Australia, RainViewer elsewhere; NASA GIBS satellite cloud; Esri aerial photos; OpenStreetMap roads/places;
  Planespotters.net plane photos (credit the photographer). Full list with licences: skyview360 README.

## Testing habits that matter
- Test the real page in Chrome, not just "it parses". SkyView needs a real GPU (headless/cloud browsers can't draw it).
- SkyView shows a red box at the top if it hits a JavaScript error: treat any red box as a bug.
- After changing SkyView, check both apps.
- Ben is in Maryborough, VIC: Maryborough / Melbourne are the usual test places.

## Ben's preferences (from working with him)
- Ship fixes straight to live after testing (Weather and SkyView). For the big "comprehensive upgrade" brief he sent (desktop layout,
  Living Worlds themes, Best Time To, radar, etc.), work on previews and ask before switching live.
- He disliked the experimental volumetric (ray-marched) clouds: they're switched off in the engine (`volOn = false`); keep the puff clouds.
- Removed on purpose: the radar edge ring option and the plane/balloon/spaceship ride-alongs (Dec 2026). Don't bring them back.
- SkyView360 opening screen: Open SkyView / Use my location / Enter a location, version number at the bottom.
