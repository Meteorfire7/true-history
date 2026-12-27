<div align="center">

<img src="icons/app/icon128.png" alt="" width="96">

# True History

**Your browser history, in time order, in Chrome's side panel. No groups.**

Free and open source. No account, no ads, no tracking.

<img src="docs/list.png" alt="The history list" width="32%"> <img src="docs/theme.png" alt="The same list with the Sunset theme" width="32%"> <img src="docs/trash.png" alt="The trash" width="32%">

</div>

## Why

Chrome's history button opens a grouped view, and the plain chronological list is a few clicks away. True History is one click (or `Alt+Shift+H`) and shows exactly what you visited, newest first, next to the page you are on.

## What it does

**The list**
- Strict time order, never grouped by site.
- Repeated visits to a page on the same day become one row: `17:02 - 18:20 · 3 times`.
- **Older days get smaller.** Today is fully open, yesterday shows a preview, older days are folded, then grouped by month. Everything stays one click away. Pick *Gradual*, *All open*, *Compact* or your own numbers.
- Jump to a day or a range of days.
- Search by title or address.
- Local files are marked apart from websites.
- Warnings for unencrypted and look-alike addresses.

**Deleting**
- **Trash:** deleted items can be restored for 48 hours (or 24, 1, or off).
- **Delete now** removes them for good, after a confirmation.
- Select many rows with the checkboxes; `Shift` selects a range.

**Opening**, like Chrome: `Ctrl` click opens behind, `Ctrl+Shift` in front, `Shift` in a new window, middle click behind.

**Looks**
- Light, dark, or follow the system.
- Ready themes, or your own colors for accent, background, cards and text.
- A background picture: fill, fit, stretch, tile or center.

**Languages:** English, Italiano, Español, Français, Deutsch, Português (Brasil), 日本語, 简体中文. It follows your browser, or you choose.

## Install

Requires Chrome 123 or newer.

1. Download the latest release (or this repository as a ZIP) and unpack it somewhere you will keep it.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and choose the folder.
4. Pin the icon to the toolbar.

To update, replace the folder's content and press the reload arrow on the extension's card. An optional setting tells you when a new version is out.

## Privacy and permissions

Your history never leaves the browser.

| Permission | Why |
| --- | --- |
| `history` | Read and delete your history |
| `sidePanel` | Show the list on the side |
| `favicon` | Show site icons already stored by Chrome |
| `storage` | Keep your settings and the trash |
| `alarms` | Empty expired trash items |

The only network request is the optional update check (off by default), which asks GitHub for the latest version number.

## Good to know

- **The trash is not a deletion yet.** Chrome cannot put a visit back with its original time, so trashed items are only hidden in True History until they expire. Chrome still shows them (`Ctrl+H`, address bar). Use **Delete now** when that matters.
- If Chrome is closed when an item expires, it is deleted at the next start.
- If you remove the extension while items are in the trash, they stay in Chrome.
- Chrome itself keeps about 90 days of history.

## Development

No build step and no dependencies: the folder you edit is the extension.

```
src/
  background/  service worker: trash, deletions, update check
  core/        dates, addresses, DOM helpers
  history/     reading, indexing, day compression, trash rules
  i18n/        language loading
  look/        colors, themes, background picture
  panel/       the side panel page and its entry script
  settings/    every setting with its allowed values
  styles/      CSS, relative units only
  ui/          list, rows, menu, sheets
```

```sh
node --test tests/*.test.js   # logic and translations (Node 22+)
python3 tests/e2e.py          # the panel in Chromium (needs Playwright)
npx -p typescript -p @types/chrome tsc -p jsconfig.json   # type check
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for code rules and translations.

## License

[GPL-3.0](LICENSE). Copyright (C) 2026 Meteorfire7.

You can use, study, change and share it; published versions of it must stay open source under the same license and keep the credits.

Interface icons: [Tabler Icons](https://tabler.io/icons) (MIT). Extension icon: based on Google's Material Symbols (Apache 2.0). See the license files in [`icons/`](icons/).

True History is not affiliated with Google.
