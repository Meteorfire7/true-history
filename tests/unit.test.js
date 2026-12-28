/** Run with: node --test tests/ */
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { isNewer } from '../src/background/updates.js';
import { dayKey, HOUR, timeRange } from '../src/core/dates.js';
import { riskOf, withoutTracking } from '../src/core/url.js';
import { planView, PRESETS } from '../src/history/bands.js';
import { hiddenIds, readTrash, toTrashItems } from '../src/history/trash.js';
import { VisitIndex } from '../src/history/visit-index.js';
import { matchLanguage } from '../src/i18n/i18n.js';
import { FIELDS, LANGUAGES, sanitize } from '../src/settings/schema.js';
import { targetOf } from '../src/ui/row.js';

const NOW = new Date(2026, 5, 15, 12).getTime();
const visit = (hoursAgo, url = 'https://a.example/') => ({ url, title: 't', time: NOW - hoursAgo * HOUR });
const options = { merge: true, hidden: new Set() };

test('merges one page per day and keeps every time, newest first', () => {
  const index = new VisitIndex();
  index.add([visit(2), visit(1), visit(30)]);
  const days = index.days(options);
  assert.deepEqual(days.map(day => day.entries.map(entry => entry.times.length)), [[2], [1]]);
  assert.equal(days[0].entries[0].time, NOW - HOUR);
});

test('a removed visit never comes back from a late read', () => {
  const index = new VisitIndex();
  index.add([visit(1)]);
  index.remove([visit(1)]);
  index.add([visit(1)]);
  assert.equal(index.days(options).length, 0);
});

test('gradual level: today open, yesterday previewed, older folded, then months', () => {
  const index = new VisitIndex();
  for (const age of [0, 1, 3, 60]) {
    for (let i = 0; i < 12; i++) index.add([visit(age * 24 + i / 10, `https://${i}.example/`)]);
  }
  const { blocks } = planView({ days: index.days(options), levels: PRESETS.gradual, toggled: new Map(), now: NOW, budget: 100 });
  assert.deepEqual(blocks.map(block => block.type), ['day', 'day', 'day', 'month']);
  assert.deepEqual(blocks.slice(0, 3).map(block => block.entries.length), [12, 8, 0]);
  assert.equal(blocks[1].more, 4);
  assert.equal(blocks[3].count, 12);
});

test('just after midnight the last six hours stay visible', () => {
  const now = new Date(2026, 5, 15, 0, 30).getTime();
  const days = [{ day: dayKey(now - HOUR), entries: Array.from({ length: 20 }, (_, i) => ({ key: `${i}`, time: now - HOUR - i })) }];
  const { blocks } = planView({ days, levels: PRESETS.compact, toggled: new Map(), now, budget: 100 });
  assert.equal(blocks[0].entries.length, 20);
});

test('trash hides exact visits and ignores damaged data', () => {
  const items = toTrashItems([{ url: 'u', title: '', times: [5, 6] }], 48, NOW);
  assert.equal(items[0].expiresAt - NOW, 48 * HOUR);
  assert.deepEqual([...hiddenIds(items)], ['5 u', '6 u']);
  assert.deepEqual(readTrash([items[0], { id: 1 }, null]), [items[0]]);
});

test('bad settings fall back to defaults', () => {
  const settings = sanitize({ theme: 'pink', tileSize: 5000, cBg: 'red', merge: false });
  assert.equal(settings.theme, 'auto');
  assert.equal(settings.tileSize, FIELDS.tileSize.fallback);
  assert.equal(settings.cBg, '');
  assert.equal(settings.merge, false);
});

test('address checks', () => {
  assert.equal(withoutTracking('https://a.example/?q=1&utm_source=x'), 'https://a.example/?q=1');
  assert.equal(riskOf('http://a.example/'), 'insecure');
  assert.equal(riskOf('http://192.168.1.1/'), null);
  assert.equal(riskOf('https://xn--pple-43d.com/'), 'lookalike');
});

test('date range and version order', () => {
  assert.deepEqual(timeRange('2026-06-02', '2026-06-01'), timeRange('2026-06-01', '2026-06-02'));
  assert.equal(timeRange('', ''), null);
  assert.ok(isNewer('1.10.0', '1.9.9'));
  assert.ok(!isNewer('1.0.0', '1.0.0'));
});

test('click keys match Chrome', () => {
  assert.equal(targetOf({ button: 0 }, 'current'), 'current');
  assert.equal(targetOf({ button: 0 }, 'newtab'), 'tab');
  assert.equal(targetOf({ button: 0, ctrlKey: true }, 'current'), 'background');
  assert.equal(targetOf({ button: 0, ctrlKey: true, shiftKey: true }, 'current'), 'tab');
  assert.equal(targetOf({ button: 0, shiftKey: true }, 'current'), 'window');
  assert.equal(targetOf({ button: 1 }, 'current'), 'background');
});

test('every language has every key, with the same {marks}', () => {
  const read = code => JSON.parse(readFileSync(new URL(`../_locales/${code}/messages.json`, import.meta.url)));
  const marks = text => (text.match(/\{\w+\}/g) ?? []).sort().join();
  const english = read('en');
  assert.deepEqual(readdirSync(new URL('../_locales', import.meta.url)).sort(), Object.keys(LANGUAGES).sort());
  for (const code of Object.keys(LANGUAGES)) {
    const messages = read(code);
    assert.deepEqual(Object.keys(messages), Object.keys(english), code);
    for (const key in english) assert.equal(marks(messages[key].message), marks(english[key].message), `${code}.${key}`);
  }
  // Every key the code and the page ask for exists.
  const sources = readdirSync(new URL('../src', import.meta.url), { recursive: true })
    .filter(name => /\.(js|html)$/.test(name))
    .map(name => readFileSync(new URL(`../src/${name}`, import.meta.url), 'utf8')).join('\n');
  const used = [...sources.matchAll(/(?:\bt\('|data-i18n(?:-label|-placeholder)?=")(\w+)['"]/g)].map(match => match[1]);
  assert.deepEqual(used.filter(key => !english[key]), []);
});

test('browser languages map to ours', () => {
  const cases = { 'es-419': 'es', 'pt-PT': 'pt_BR', 'zh-TW': 'zh_TW', 'zh-HK': 'zh_TW', 'zh-CN': 'zh_CN', iw: 'he', 'ar-EG': 'ar', sv: 'en' };
  for (const [browser, ours] of Object.entries(cases)) assert.equal(matchLanguage(browser), ours, browser);
});

test('privacy: one external request, and the manifest blocks the rest', () => {
  const src = fileURLToPath(new URL('../src/', import.meta.url));
  const scripts = readdirSync(src, { recursive: true }).filter(file => file.endsWith('.js'));
  const network = scripts.filter(file => {
    const code = readFileSync(join(src, file), 'utf8');
    return /XMLHttpRequest|WebSocket|EventSource|sendBeacon|fetch\((?!chrome\.runtime\.getURL)/.test(code);
  });
  assert.deepEqual(network.map(file => file.replaceAll('\\', '/')), ['background/updates.js']);
  const manifest = JSON.parse(readFileSync(join(src, '../manifest.json'), 'utf8'));
  const policy = manifest.content_security_policy.extension_pages;
  assert.match(policy, /default-src 'none'/);
  assert.match(policy, /connect-src 'self' https:\/\/api\.github\.com;/);
});

test('the old "on" animation setting becomes "complete"', () => {
  assert.equal(sanitize({ motion: 'on' }).motion, 'complete');
  assert.equal(sanitize({ motion: 'reduced' }).motion, 'reduced');
  assert.equal(sanitize({ motion: 'off' }).motion, 'off');
  assert.equal(sanitize({ motion: 'nope' }).motion, 'auto');
});
