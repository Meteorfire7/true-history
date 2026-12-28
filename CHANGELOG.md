# Changelog

Versions follow [Semantic Versioning](https://semver.org).

## 1.4.4 - 2026-12-28

### Changed
- With reduced motion, switching between cards, comfortable and compact now fades the list out and back in.

## 1.4.3 - 2026-12-28

### Fixed
- A ticked check box no longer shrinks again for a moment while the pointer rests on it. The bug had been there since the new check box of 1.4.0.

## 1.4.2 - 2026-12-28

### Fixed
- Switching between cards, comfortable and compact is now smooth: the lines slide to their new places instead of the whole page being laid out again on every frame, and the movement starts sooner.

## 1.4.1 - 2026-12-28

### Fixed
- The three dots now close their menu when pressed again. They turn only while the menu is open, and the menu grows from them and folds back.

## 1.4.0 - 2026-12-28

### New
- **Four animation levels:** automatic, complete, reduced (fades and color changes only) and off.
- **Many more animations:** groups grow and fold, deleted rows close their space, the menu, dialogs, sheets and calendar glide, and each icon has its own movement. The calendar icon is new: its page tears off and the days appear one by one.
- **A new check box** on each row, with a rounded tick that is drawn as you pick it.

### Changed
- **A tidier row:** the check box takes the place of the site icon when you point at the row or while you select, the time sits next to the three dots, and quick delete slides in only when needed.
- Pointing at something no longer lifts it or its text: colors change and only icons move.
- Automatic now means reduced, not off, when the system asks for less motion or the battery is low.
- A little more room between the head of the arrow and the start of the line in the logo.

## 1.3.0 - 2026-12-27

### New
- **Your own toolbar icon:** gold, Chrome gray, white, black, your colors (solid or gradient), or your own picture. The one on the Extensions page stays gold.
- **Saved colors:** keep up to 12 colors and gradients in the color picker, reuse them with one click, delete them with a confirmation. "Reset appearance" keeps them.
- **A calendar of its own** for "From" and "To", in your language and theme, usable with the keyboard.
- **More animations:** the highlight slides from one choice to another, cards and buttons rise under the pointer, the color picker folds away, icons move (the trash lid opens, the gear turns).

### Changed
- If something else puts a newer version in the install folder (an update script, for example), the extension restarts with it once the panel is closed. It downloads nothing by itself.

## 1.2.0 - 2026-12-27

### New
- **Quick delete:** a trash button on each row, shown when you point at it. It moves the visit to the trash (or asks first, if the trash is off).
- **History stays usable** while Settings or the Trash are open: nothing is darkened, and a click on an empty spot or Esc closes them.
- **Check now:** a button under "Check for new versions" that looks for a release once and tells you the result.
- **"!" on the toolbar icon** when a newer version is waiting.
- **Show repeat count:** a switch to hide "3 times" and keep only the time range.

### Changed
- Cards are less tall; Comfortable and Compact rows are a little taller.
- The spacing choices are now ordered Cards, Comfortable, Compact.
- Bigger selection checkbox, roomier Settings and Trash.
- Smaller trash counter, which shows 9+ above nine.

### Fixed
- Deleting one row no longer clears the rows you had selected.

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
