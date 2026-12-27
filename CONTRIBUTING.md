# Contributing

Bug reports, ideas and translation fixes are welcome.

## Translations

Translations were written with AI help, so corrections from native speakers are very welcome.

- **Fix one:** edit `_locales/<code>/messages.json`. Keep the keys and the `{marks}`.
- **Add a language:** copy `_locales/en`, translate it, and add one line to `LANGUAGES` in `src/settings/schema.js`. For a code with a region (like `pt_BR`), also check `matchLanguage` in `src/i18n/i18n.js`.

`node --test tests/*.test.js` fails if a language misses a key.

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

Set the version in `manifest.json`, describe it in `CHANGELOG.md`, and publish a GitHub release tagged `v1.2.3`. The update check reads that tag.

Publishing the release runs `pack.sh` and attaches `true-history.zip`, which the README button downloads.
The installation guide is `START HERE.html`: keep its eighteen languages in step with the extension.
