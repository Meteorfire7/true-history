# Changelog

Versions follow [Semantic Versioning](https://semver.org).

## 1.1.0 - 2026-12-27

### New
- **Cards layout:** a third spacing choice (Settings, List), with each visit in its own card and more room around the text.
- **Animations** across the panel: rows, sheets, menus, buttons, and removed rows sliding away.
- **Animation setting:** Automatic (off when the system asks for less motion, or the battery is at 20% or less and unplugged), Always, or Off.
- **Save and Cancel** in the color picker: keep the new color, or go back to the previous one.
- **Default button** next to each appearance setting you changed, to reset just that one.
- **New icon:** thicker, with rounded lines. The README pictures match it.

### Fixed
- Color picker buttons were not lined up.
- Text sat slightly high inside buttons and choices (Chrome 133 or newer).
- The hover highlight of the last three links in Settings touched the text.
- Long words spilled out of the choice buttons in some languages.
- A long slider name pushed its value to the next line.

### How to update
Download the new zip and replace the files inside your `true-history` folder, then press the reload arrow on `chrome://extensions`. Settings and trash are kept.

## 1.0.0 - 2026-12-27

First public release.

- Chronological history in the side panel, with merged repeated visits.
- Day compression with presets and custom levels.
- Jump to a date or a range; search.
- Trash with restore, and immediate deletion.
- Themes, custom colors and background picture.
- Eighteen languages, automatic or chosen, with a right-to-left layout for Arabic and Hebrew.
- Optional check for new versions.
- One-button download, with a START HERE guide in eighteen languages.
