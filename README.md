<div align="center">

<img src="docs/banner.png" alt="True History: your history, in time order. No groups." width="100%">

<p>
<a href="CHANGELOG.md"><img src="https://img.shields.io/badge/version-1.0.0-ffcf40" alt="Version 1.0.0"></a>
<a href="LICENSE"><img src="https://img.shields.io/badge/license-GPL--3.0-3da639" alt="License GPL-3.0"></a>
<a href="#-install"><img src="https://img.shields.io/badge/Chrome-123%2B-4285F4?logo=googlechrome&logoColor=white" alt="Chrome 123 or newer"></a>
<a href="#-languages"><img src="https://img.shields.io/badge/languages-8-ff7a59" alt="8 languages"></a>
<a href="#-privacy"><img src="https://img.shields.io/badge/tracking-none-8a2be2" alt="No tracking"></a>
</p>

**[✨ Features](#-features)** &nbsp;·&nbsp; **[🎨 Themes](#-themes)** &nbsp;·&nbsp; **[📦 Install](#-install)** &nbsp;·&nbsp; **[🌍 Languages](#-languages)** &nbsp;·&nbsp; **[🔒 Privacy](#-privacy)**

</div>

---

> 😤 Chrome's history button shows you **groups**. The real, plain list is a few clicks away.
>
> 😌 True History is **one click** (or `Alt+Shift+H`): exactly what you visited, newest first, right next to your page.

<p align="center">
  <img src="docs/list.png" alt="The history list" width="31%">
  &nbsp;
  <img src="docs/trash.png" alt="The trash" width="31%">
  &nbsp;
  <img src="docs/settings.png" alt="The settings" width="31%">
</p>
<p align="center"><sub>The list · The trash · The settings</sub></p>

## ✨ Features

| | What you get |
| :-: | --- |
| 🕒 | **Real time order.** Never grouped by site. |
| 🔁 | **Repeats become one row**, with first and last time and how many visits. |
| 🗜️ | **Old days shrink.** Today is fully open, older days fold up. Everything stays one click away. |
| 📅 | **Jump** to a day or a range of days. |
| 🔍 | **Search** by title or address. |
| 📄 | **Local files** are marked apart from websites. |
| ⚠️ | **Warnings** for unencrypted and look-alike addresses. |
| 🗑️ | **Trash** with 48 hours to change your mind, or delete right away. |
| ☑️ | **Select many** rows, `Shift` for a range. |

<details>
<summary><b>🖱️ Clicks work like in Chrome</b></summary>

| Do | Opens |
| --- | --- |
| Click | In the current tab (or a new one, your choice) |
| `Ctrl` click or middle click | In a tab behind |
| `Ctrl` `Shift` click | In a tab in front |
| `Shift` click | In a new window |

</details>

## 🎨 Themes

Light, dark or like your system. Ready themes, **your own colors**, or **your own background picture**.

<p align="center">
  <img src="docs/themes/ocean.png" alt="Ocean theme" width="19%">
  <img src="docs/themes/forest.png" alt="Forest theme" width="19%">
  <img src="docs/themes/sunset.png" alt="Sunset theme" width="19%">
  <img src="docs/themes/violet.png" alt="Violet theme" width="19%">
  <img src="docs/themes/paper.png" alt="Paper theme" width="19%">
</p>
<p align="center"><sub>Ocean · Forest · Sunset · Violet night · Paper</sub></p>

## 📦 Install

1. **Download** the latest release (or this repository as a ZIP) and unpack it in a folder you will keep.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and choose the folder.
4. **Pin** the icon to the toolbar. Done 🎉

To update, replace the folder's content and press ↻ on the extension's card. An optional setting tells you when a new version is out.

## 🌍 Languages

True History follows your browser's language, or you pick one.

<div align="center">

<table>
<tr>
<td align="center" width="25%"><img src="docs/flags/en.svg" alt="" width="40"><br><b>English</b></td>
<td align="center" width="25%"><img src="docs/flags/it.svg" alt="" width="40"><br><b>Italiano</b></td>
<td align="center" width="25%"><img src="docs/flags/es.svg" alt="" width="40"><br><b>Español</b></td>
<td align="center" width="25%"><img src="docs/flags/fr.svg" alt="" width="40"><br><b>Français</b></td>
</tr>
<tr>
<td align="center" width="25%"><img src="docs/flags/de.svg" alt="" width="40"><br><b>Deutsch</b></td>
<td align="center" width="25%"><img src="docs/flags/pt_BR.svg" alt="" width="40"><br><b>Português (Brasil)</b></td>
<td align="center" width="25%"><img src="docs/flags/ja.svg" alt="" width="40"><br><b>日本語</b></td>
<td align="center" width="25%"><img src="docs/flags/zh_CN.svg" alt="" width="40"><br><b>简体中文</b></td>
</tr>
</table>

**…and more are coming! 🚀**

</div>

> 💬 **Found a clumsy translation? Want your language here?** The translations were written with AI help, so native speakers are very welcome: [see how to fix or add one](CONTRIBUTING.md#translations), or just [open an issue](https://github.com/Meteorfire7/true-history/issues).

## 🔒 Privacy

**Your history never leaves your browser.** No account, no ads, no tracking. The only network request is the optional update check (off by default), which asks GitHub for the latest version number.

<details>
<summary><b>Why each permission is needed</b></summary>

| Permission | Why |
| --- | --- |
| `history` | Read and delete your history |
| `sidePanel` | Show the list on the side |
| `favicon` | Show site icons already stored by Chrome |
| `storage` | Keep your settings and the trash |
| `alarms` | Empty expired trash items |

</details>

## 💡 Good to know

> [!IMPORTANT]
> **The trash is not a deletion yet.** Trashed items are hidden only in True History until they expire: Chrome still shows them (`Ctrl+H`, address bar). Use **Delete now** when that matters.

- If Chrome is closed when an item expires, it is deleted at the next start.
- If you remove the extension while items are in the trash, they stay in Chrome.
- Chrome itself keeps about 90 days of history.

## 🛠️ Development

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

## 📜 License

[GPL-3.0](LICENSE) · Copyright (C) 2026 Meteorfire7

Use it, study it, change it, share it. Published versions must stay open source under the same license and keep the credits.

<sub>Interface icons: <a href="https://tabler.io/icons">Tabler Icons</a> (MIT). Extension icon: based on Google's Material Symbols (Apache 2.0). Flags: <a href="https://github.com/jdecked/twemoji">Twemoji</a> (CC BY 4.0). License files are next to each set. True History is not affiliated with Google.</sub>
