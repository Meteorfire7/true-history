# Contributing

Bug reports, ideas and translation fixes are welcome.

## Try your changes

There is nothing to build: the folder is the extension.

1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and pick the folder of this repository.
3. Click the True History icon in the toolbar to open the side panel.

After a change, press the reload button on the extension's card, then open the panel again.

## Tests

- `node --test tests/*.test.js`: the logic and the translations. Quick, no setup.
- `python3 tests/e2e.py`: the real panel in Chromium, with a made-up history. It uses reduced motion; put `TH_MOTION=no-preference` in front to run it with full animations.

The second one needs Playwright (`pip install playwright`, then `playwright install chromium`). It is written for Linux and does not run on Windows.

## Translations

Translations were written with AI help, so corrections from native speakers are very welcome.

- **Fix one:** edit `_locales/<code>/messages.json`. Keep the keys and the `{marks}`.
- **Add a language:** copy `_locales/en`, translate it, and add one line to `LANGUAGES` in `src/settings/schema.js`. For a code with a region (like `pt_BR`), also check `matchLanguage` in `src/i18n/i18n.js`.

The quick test fails if a language misses a key.

## Code rules

- English everywhere: names, comments, commits.
- ES modules, one job per file, no shared globals.
- No libraries and no build step.
- Build the DOM from nodes, never from HTML strings.
- CSS uses relative units only, never pixels.
- New permissions and network requests need a very good reason.
- Comments say *why*. Types are JSDoc.
- Only the service worker deletes history and writes the trash.
- A new setting goes in `src/settings/schema.js`; a new theme in `src/look/themes.js`.
- Add a test when you add logic that can break.

## Releases

1. Set the version in `manifest.json`.
2. Describe it in `CHANGELOG.md`.
3. Update the version written in `README.md` and in `tests/screenshots.py`, then run `python3 tests/screenshots.py` to redraw the pictures.
4. Run both tests.
5. Publish a GitHub release tagged `v` plus the version, such as `v1.2.3`. The update check reads that tag.

Publishing the release runs `pack.sh` and attaches `true-history.zip`, which the README button downloads.
The installation guide is `START HERE.html`: keep its eighteen languages in step with the extension.
