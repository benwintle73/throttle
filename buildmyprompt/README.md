# Build My Prompt

A mobile-first PWA that asks smart questions about what you want to make, then writes a strong prompt for Claude, ChatGPT or any AI tool. Version 1: no accounts, no AI calls, everything stays on the device.

## Run it

```sh
npm start        # serves on http://localhost:8080
npm test         # prompt builder and scoring tests
```

No build step. Plain HTML, CSS and JavaScript modules.

## Where things live

| Path | What it is |
| --- | --- |
| `data/types.json` | The home tiles: order, labels, nouns and keywords for "Or just describe it" |
| `data/core.json` | The five questions every type gets |
| `data/<type>.json` | Each type's role, output line, idea examples and questions |
| `js/engine.js` | Flow rules: `showIf`, `sets`, scoring, nudge and tips. No DOM |
| `js/prompt.js` | Builds the seven-part prompt from answers. No DOM |
| `js/app.js` | Screens and taps |
| `js/version.js` | The version number. Bump it with every change |
| `sw.js` | Offline cache, network first |
| `tests/` | One answer set per type in, expected prompt out (`tests/expected/*.txt`) |

## Adding a type or question

No UI code changes needed.

1. New question: add it to the type's JSON file. Fields:
   - `id` (`type.name`), `text`, `help`, `weight`, `default`, `promptLine` (`"Label: {value}"`), `tip` (used in "Add ___ to lift this")
   - `options`: `{ "label", "value"?, "smartPick"?, "sets"?, "showIf"?, "prefill"?, "promptLine"? }`
   - optional: `multi`, `input: "text"`, `placeholder`, `lowercase`, `section` (`details` by default; also `limits`, `nextStep`)
   - `showIf`: `{ "core.purpose": ["Sell something"] }` or `{ "website.build": { "not": ["WordPress"] } }`
2. New type: add `data/<id>.json`, add it to `order` and `types` in `data/types.json`, add the file name to `DATA_FILES` in `js/app.js` and to `FILES` in `sw.js`, and add an icon in `ICONS` in `js/app.js` (falls back to blank).
3. Run `UPDATE=1 npm test` after a deliberate wording change to refresh the expected prompts, then check the diff.

## Scoring

Who it's for and What it's for are 15 points each; the other three core questions are 5 each. Each type's questions share 55 points by their `weight`. Hidden questions come off the total and the score is rescaled to 100. A tapped or typed answer earns the full weight, "Not sure, you pick" and pre-filled answers earn half, skipped earns nothing. The one-line idea adds 10, capped at 100.

## Deploy

- GitHub Pages (automatic on push to `main`): https://benwintle73.github.io/throttle/buildmyprompt/
- Netlify: import the `throttle` repo, base directory `buildmyprompt`, no build command, publish directory `buildmyprompt` (settings are in `netlify.toml`).
- Bump `APP_VERSION` in `js/version.js` with every change. It shows at the bottom of the home screen, and phones check it when the app is opened (and every 30 minutes) and update themselves, then show "Updated to version X".
