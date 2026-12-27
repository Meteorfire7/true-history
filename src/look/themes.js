/** Ready themes. To add one, add a line here and a "theme_<name>" message. */
export const THEMES = {
  chrome: ['', '', '', ''],
  ocean: ['#5cc8ff', '#0b1d2a', '#12304a', '#e6f4ff'],
  forest: ['#8fd694', '#101c14', '#1b2e20', '#e8f5e9'],
  sunset: ['#ff9e64', '#2a1620', '#40202e', '#ffeade'],
  violet: ['#c6a0ff', '#16111f', '#251b36', '#f0e9ff'],
  paper: ['#8a5a2b', '#efe6d5', '#fbf6ea', '#2e2618'],
};

/** @returns {Record<string, string>} the settings that a theme changes */
export function themeSettings(name) {
  const [accent, cBg, cCard, cText] = THEMES[name];
  return { accent: accent ? 'custom' : 'blue', cBg, cCard, cText, ...(accent && { pick: accent }) };
}
