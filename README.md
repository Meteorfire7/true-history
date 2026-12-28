<div align="center">

<img src="docs/banner.png" alt="True History: your history, in time order. No groups." width="100%">

<p>
<a href="CHANGELOG.md"><img src="docs/pills/version.png" alt="Version 1.4.1" height="36"></a>
<a href="LICENSE"><img src="docs/pills/license.png" alt="License GPL-3.0" height="36"></a>
<a href="#install"><img src="docs/pills/chrome.png" alt="Chrome 123 or newer" height="36"></a>
<a href="#languages"><img src="docs/pills/languages.png" alt="18 languages" height="36"></a>
</p>

<a href="#privacy"><img src="docs/privacy.png" alt="No tracking. No data collection. No analytics, no ads, no account. True History never sends your history anywhere. The code is open." width="82%"></a>

**[Features](#features)** &nbsp;·&nbsp; **[Animations](#animations)** &nbsp;·&nbsp; **[Themes](#themes)** &nbsp;·&nbsp; **[Install](#install)** &nbsp;·&nbsp; **[Languages](#languages)** &nbsp;·&nbsp; **[Privacy](#privacy)**

</div>

---

Chrome's history button opens a grouped view. True History opens the plain list in the side panel, newest first: one click, or `Alt+Shift+H`.

<p align="center">
  <img src="docs/list.png" alt="The history list" width="31%">
  &nbsp;
  <img src="docs/trash.png" alt="The trash" width="31%">
  &nbsp;
  <img src="docs/settings.png" alt="The settings" width="31%">
</p>
<p align="center"><sub>The list · The trash · The settings</sub></p>

## Features

- **Time order.** Never grouped by site.
- **Repeated visits** on the same day become one row, with first time, last time and count.
- **Older days are collapsed.** Today is fully open; everything else stays one click away.
- **Jump** to a day or a range of days, on a calendar in your language and theme.
- **Search** by title or address.
- **Local files** are marked apart from websites.
- **Warnings** for unencrypted and look-alike addresses.
- **Trash** that keeps items for 48 hours, or immediate deletion, with one button on each row.
- **Multiple selection**, with `Shift` for a range.
- **Three spacings:** cards, comfortable, or compact.
- **Your own toolbar icon:** ready colors, your own color or gradient, or a picture.
- **Saved colors** to reuse with one click.
- **[Smooth animations](#animations)**, as many as you like, or none.

<details>
<summary><b>Clicks work like in Chrome</b></summary>

| Do | Opens |
| --- | --- |
| Click | In the current tab (or a new one, your choice) |
| `Ctrl` click or middle click | In a tab behind |
| `Ctrl` `Shift` click | In a tab in front |
| `Shift` click | In a new window |

</details>

## Animations

<img src="docs/animations.webp" alt="The panel in use: the check box flips in over the site icon, the three dots turn and open their menu, a deleted row slides away and the settings rise from the bottom" width="300" align="right">

Motion here has a job: it shows **where things come from and where they go**, so you never lose your place.

- The **check box** flips in over the site icon, and its tick is drawn as you pick a row.
- **Quick delete** slides in only when you point at a row.
- The **three dots** turn while their menu is open. The menu grows out of them and folds back.
- A **deleted row** slides away and the list closes the gap; the trash counts it.
- **Days and months** unfold and fold back.
- **Settings and Trash** rise from the bottom, and your history stays usable above them.
- Every **icon** moves in its own way.

**You decide how much**, in Settings:

| Level | What moves |
| --- | --- |
| Automatic (default) | Everything. Calmer when your system asks for less motion, or the battery is low |
| Complete | Everything, always |
| Reduced | Only fades and color changes |
| Off | Nothing |

No animation library: it is plain CSS and the browser's own animation API, all in [`motion.css`](src/styles/motion.css) and [`motion.js`](src/ui/motion.js).

<br clear="right">

## Themes

Light, dark or like your system. Ready themes, **your own colors** (that you can save), or **your own background picture**.

<p align="center">
  <img src="docs/themes/ocean.png" alt="Ocean theme" width="19%">
  <img src="docs/themes/forest.png" alt="Forest theme" width="19%">
  <img src="docs/themes/sunset.png" alt="Sunset theme" width="19%">
  <img src="docs/themes/violet.png" alt="Violet theme" width="19%">
  <img src="docs/themes/paper.png" alt="Paper theme" width="19%">
</p>
<p align="center"><sub>Ocean · Forest · Sunset · Violet night · Paper</sub></p>

## Install

<p align="center">
  <a href="https://github.com/Meteorfire7/true-history/releases/latest/download/true-history.zip"><img src="docs/download.png" alt="Download True History" height="64"></a>
</p>

1. **Download** the zip with the button above.
2. In **Documents**, create a folder called **Extensions**, and inside it one called exactly **true-history**. Extract the zip into `true-history`.
3. Open this page in Chrome (copy the address and paste it in the top bar):

   ```
   chrome://extensions
   ```

4. Turn on **Developer mode**, click **Load unpacked** and choose the `true-history` folder.

The zip contains **START HERE.html**: the same steps, explained calmly, in 18 languages. Double-click it.

## Languages

True History follows your browser's language, or you pick one. Arabic and Hebrew are laid out right to left.

<div align="center">

<table>
<tr>
<td align="center" width="16%"><img src="docs/flags/en.svg" alt="" width="40"><br><b>English</b></td>
<td align="center" width="16%"><img src="docs/flags/it.svg" alt="" width="40"><br><b>Italiano</b></td>
<td align="center" width="16%"><img src="docs/flags/es.svg" alt="" width="40"><br><b>Español</b></td>
<td align="center" width="16%"><img src="docs/flags/fr.svg" alt="" width="40"><br><b>Français</b></td>
<td align="center" width="16%"><img src="docs/flags/de.svg" alt="" width="40"><br><b>Deutsch</b></td>
<td align="center" width="16%"><img src="docs/flags/pt_BR.svg" alt="" width="40"><br><b>Português (Brasil)</b></td>
</tr>
<tr>
<td align="center" width="16%"><img src="docs/flags/ja.svg" alt="" width="40"><br><b>日本語</b></td>
<td align="center" width="16%"><img src="docs/flags/zh_CN.svg" alt="" width="40"><br><b>简体中文</b></td>
<td align="center" width="16%"><img src="docs/flags/zh_TW.svg" alt="" width="40"><br><b>繁體中文</b></td>
<td align="center" width="16%"><img src="docs/flags/ru.svg" alt="" width="40"><br><b>Русский</b></td>
<td align="center" width="16%"><img src="docs/flags/pl.svg" alt="" width="40"><br><b>Polski</b></td>
<td align="center" width="16%"><img src="docs/flags/tr.svg" alt="" width="40"><br><b>Türkçe</b></td>
</tr>
<tr>
<td align="center" width="16%"><img src="docs/flags/ko.svg" alt="" width="40"><br><b>한국어</b></td>
<td align="center" width="16%"><img src="docs/flags/nl.svg" alt="" width="40"><br><b>Nederlands</b></td>
<td align="center" width="16%"><img src="docs/flags/id.svg" alt="" width="40"><br><b>Bahasa Indonesia</b></td>
<td align="center" width="16%"><img src="docs/flags/hi.svg" alt="" width="40"><br><b>हिन्दी</b></td>
<td align="center" width="16%"><img src="docs/flags/ar.svg" alt="" width="40"><br><b>العربية</b></td>
<td align="center" width="16%"><img src="docs/flags/he.svg" alt="" width="40"><br><b>עברית</b></td>
</tr>
</table>

More languages will be added.

</div>

> **Found a clumsy translation? Want your language here?** The translations were written with AI help, so native speakers are very welcome: [see how to fix or add one](CONTRIBUTING.md#translations), or just [open an issue](https://github.com/Meteorfire7/true-history/issues).

## Privacy

**True History collects nothing and tracks nothing.** No analytics, no ads, no account, no server of ours. Your history, settings, trash and background picture stay in your browser. (Chrome's own sync, if you turned it on, is between you and Google: the extension has no part in it.)

**The one exception, in full:** "Check for new versions" is **off** by default. If you turn it on, once a day the extension asks GitHub for the latest version number. "Check now" asks the same thing once, only when you press it. As with any web request, GitHub sees your IP address and browser; nothing about your history or settings is sent.

**Do not take our word for it:**

- [`manifest.json`](manifest.json) has a `content_security_policy` that lets the extension connect only to itself and `api.github.com`.
- The only internet request in the code is in [`src/background/updates.js`](src/background/updates.js).
- A [test](tests/unit.test.js) fails if anyone adds another one.

**Your choice, always:** every extra can be turned off, nothing is locked, and the GPL lets you change the code and share your own version.

When you install it, Chrome warns that it can read and change your browsing history. That is what a history viewer has to do.

<details>
<summary><b>Why each permission is needed</b></summary>

| Permission | Why |
| --- | --- |
| `history` | Read and delete your history |
| `sidePanel` | Show the list on the side |
| `favicon` | Show site icons already stored by Chrome |
| `storage` | Keep your settings, saved colors and the trash |
| `alarms` | Empty expired trash items, look for newer files in the install folder |

</details>

## Good to know

> [!IMPORTANT]
> **The trash is not a deletion yet.** Trashed items are hidden only in True History until they expire: Chrome still shows them (`Ctrl+H`, address bar). Use **Delete now** when that matters.

- If Chrome is closed when an item expires, it is deleted at the next start.
- If you remove the extension while items are in the trash, they stay in Chrome.
- Chrome itself keeps about 90 days of history.

## Built with AI

**Yes, True History was developed with AI: the code was written with Claude. So what?**

It started from something that annoyed me: Chrome's history button shows grouped history, and the plain list is a few clicks away. I wanted it one click away. The idea, the choices about how it should work and look, and the trying it out, again and again, are mine. The AI did the part I could not have done this well alone.

I would rather tell you than hide it. And you do not have to trust me, or the AI:

- **Open:** all the code is here, readable, with no build step and no dependencies. What you read is what runs.
- **Safe to check:** no tracking, a strict content security policy and only five permissions, each [explained above](#privacy). It has not had an outside security audit, so if you find a problem, open an issue.
- **Tested:** automated tests cover the logic, the translations and the panel itself.
- **Useful:** it solves a real problem I had. If you have it too, it is yours.

Nobody has to install it. If AI-written code is not for you, that is a perfectly fine choice. If you give it a try, judge it by what it does.

## Development

<details>
<summary><b>Project layout and tests</b></summary>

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


</details>

Ideas, bugs and pull requests are welcome: read [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[GPL-3.0](LICENSE) · Copyright (C) 2026 Meteorfire7

Use it, study it, change it, share it. Published versions must stay open source under the same license and keep the credits.

<sub>Interface icons: <a href="https://tabler.io/icons">Tabler Icons</a> (MIT). Extension icon: based on Google's Material Symbols (Apache 2.0). Flags: <a href="https://github.com/jdecked/twemoji">Twemoji</a> (CC BY 4.0). README header: Material Symbols (Apache 2.0) and Google Sans (OFL). License files are next to each set. True History is not affiliated with Google.</sub>
