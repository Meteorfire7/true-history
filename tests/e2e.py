"""End to end checks of the panel: python3 tests/e2e.py"""
import sys, time
from datetime import date, timedelta
from pathlib import Path
from browser import ROOT, start

context, worker, url, stop = start()
errors, failed = [], []


def panel():
    page = context.new_page()
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('console', lambda message: message.type == 'error' and errors.append(message.text))
    page.goto(url)
    page.wait_for_selector('.row')
    time.sleep(.6)
    return page


def check(name, condition, detail=''):
    print('ok  ' if condition else 'FAIL', name, detail)
    condition or failed.append(name)


rows = lambda p: p.locator('.row').count()
chrome_visits = lambda: worker.evaluate(
    "async () => (await Promise.all((await chrome.history.search({text:'',startTime:0,maxResults:1000}))"
    ".filter(i => !i.url.startsWith('chrome-extension:')).map(i => chrome.history.getVisits({url:i.url})))).flat().length")
pause = lambda: time.sleep(.5)

a, b = panel(), panel()
a.bring_to_front()
days = a.locator('main > section.day')
check('gradual: today, yesterday, two folded days', days.count() == 4, days.count())
check('two months', a.locator('section.month').count() == 2)
check('today merged, yesterday previewed', rows(a) == 9 + 8, rows(a))
check('merged row says 3 times', '3 times' in a.locator('.row').first.inner_text() or a.locator('.row time', has_text='3 times').count() == 1)
check('local file badge', a.locator('.badge').count() >= 1)
check('http warning', a.locator('.warning').count() >= 1)
a.get_by_text('Show 6 more').click(); pause()
check('show more', rows(a) == 9 + 14, rows(a))
a.locator('section.month .header').first.click(); pause()
a.locator('section.month section.day .header').first.click(); pause()
check('open an old day inside a month', rows(a) == 23 + 7, rows(a))
a.screenshot(path='/tmp/list.png')

a.fill('#search', 'wikipedia'); time.sleep(1)
check('search opens everything', rows(a) >= 1 and a.locator('.show-more:visible').count() == 0, rows(a))
a.click('#clear'); time.sleep(.8)

a.click('#dateButton')
day = date.today() - timedelta(days=45)
for _ in range((date.today().year - day.year) * 12 + date.today().month - day.month):
    a.click('#calendar .month-bar .btn >> nth=0')
a.click(f'#calendar [data-day="{day}"]'); time.sleep(1)
check('jump to a date', rows(a) == 0 and a.locator('section.month').count() == 1 or rows(a) == 7, rows(a))
a.screenshot(path='/tmp/date.png')
a.click('#dateClear'); time.sleep(1)

before, shown = chrome_visits(), rows(a)
a.locator('.row').nth(1).click(button='right')
a.get_by_role('menuitem', name='Move to trash').click(); time.sleep(.8)
check('trash hides the row', rows(a) == shown - 1, rows(a))
check('trash keeps Chrome history', chrome_visits() == before)
check('other window follows', b.get_attribute('#trashButton', 'data-count') == '1')
a.click('#trashButton'); pause(); a.screenshot(path='/tmp/trash.png')
a.locator('.trash-row .btn').first.click(); time.sleep(.8)
check('restore brings it back', rows(a) == shown, rows(a))
a.click('#closeTrash')

a.locator('.row').nth(1).hover(); a.locator('.row input').nth(1).click()
a.locator('.row input').nth(3).click(modifiers=['Shift'])
check('shift selects a range', a.inner_text('#count') == 'Selected: 3', a.inner_text('#count'))
a.click('#trashSelected'); time.sleep(.8)
check('three in trash', a.get_attribute('#trashButton', 'data-count') == '3')
# Expired items are purged: age them and reopen a panel.
worker.evaluate("async () => { const {trash} = await chrome.storage.local.get('trash');"
                "await chrome.storage.local.set({trash: trash.map(i => ({...i, expiresAt: 1}))}) }")
c = panel(); time.sleep(1)
after_purge = chrome_visits()
check('exactly the expired visits leave Chrome', after_purge == before - 3, f'{before}->{after_purge}')
check('trash is empty', c.get_attribute('#trashButton', 'data-count') == '')
c.close(); a.bring_to_front()

shown = rows(a)
a.locator('.row').nth(2).click(button='right')
a.get_by_role('menuitem', name='Delete now').click(); a.click('#confirmNo'); pause()
check('cancel keeps it', chrome_visits() == after_purge)
a.locator('.row').nth(2).click(button='right')
a.get_by_role('menuitem', name='Delete now').click(); a.click('#confirmYes'); time.sleep(1.4)
check('delete now removes from Chrome', chrome_visits() == after_purge - 1 and rows(a) == shown - 1, rows(a))

a.click('#settingsButton'); pause()
a.select_option('#language', 'it'); time.sleep(.8)
check('language changes live', a.inner_text('#settings h1') == 'Impostazioni' and 'Oggi' in a.locator('main h2').first.inner_text())
check('other window too', 'Oggi' in b.locator('main h2').first.inner_text())
a.screenshot(path='/tmp/settings.png')
for code in ['es', 'fr', 'de', 'pt_BR', 'ja', 'zh_CN', 'en']:
    a.select_option('#language', code); pause()
    a.screenshot(path=f'/tmp/lang_{code}.png')
a.check('input[name=listPreset][value=all]', force=True); pause()
a.click('#closeSettings'); time.sleep(.8)
check('all open: no folded day', a.locator('section.month').count() == 0 and a.locator('.show-more:visible').count() == 0)
a.click('#settingsButton'); pause()
a.check('input[name=listPreset][value=custom]', force=True)
a.fill('input[name=previewRows]', '3'); a.dispatch_event('input[name=previewRows]', 'change')
pause()  # the custom rows are still unfolding, so the radio below moves
a.check('input[name=trashHours][value="0"]', force=True); pause()
a.click('#closeSettings'); time.sleep(.8)
dots = a.locator('.row').first.locator('button[aria-haspopup]')
dots.click()
check('dots open the menu', a.is_visible('#menu') and dots.get_attribute('aria-expanded') == 'true')
dots.click(); a.locator('#menu').wait_for(state='hidden', timeout=5000)
check('dots close it again', dots.get_attribute('aria-expanded') == 'false')
a.locator('.row').first.click(button='right')
check('trash off: only delete', a.get_by_role('menuitem', name='Move to trash').count() == 0)
a.keyboard.press('Escape')

a.click('#settingsButton')
a.click('#themes button[data-theme=ocean]'); pause()
check('theme applies', a.eval_on_selector('html', 'e => getComputedStyle(e).backgroundColor') == 'rgb(11, 29, 42)')
a.click('.swatch[data-key=cText]'); pause(); a.fill('#hex', '#12304a'); time.sleep(.9)
check('contrast warning', a.is_visible('#contrastNote'))
a.click('#resetLook'); pause()
a.check('input[name=updateCheck]'); time.sleep(3)
check('update check on, no newer release stays quiet', a.is_hidden('#update'))
a.click('#closeSettings')
worker.evaluate("chrome.storage.local.set({update:{version:'1.5.0',url:'https://github.com/Meteorfire7/true-history/releases/tag/v1.5.0'}})")
pause()
check('update banner', a.is_visible('#update') and '1.5.0' in a.inner_text('#update'))
badge = lambda: worker.evaluate('chrome.action.getBadgeText({})')
check('! on the icon', badge() == '!', repr(badge()))
worker.evaluate("chrome.storage.local.set({update:{version:'9.0.0',url:'https://evil.example/'}})"); pause()
check('foreign link refused', a.is_hidden('#update'))
worker.evaluate("chrome.storage.local.set({update:null})"); pause()
check('badge clears', badge() == '')

a.click('#settingsButton'); pause()
a.mouse.click(400, 30); pause()
check('empty spot closes the sheet', not a.is_visible('#settings'))
a.click('#settingsButton'); pause(); a.click('#trashButton'); pause()
check('one sheet at a time, history reachable', a.is_visible('#trash') and not a.is_visible('#settings') and a.evaluate(
    "() => !document.querySelector(':modal') && !!document.elementFromPoint(100, 110).closest('header, #list')"))
a.keyboard.press('Escape')
a.locator('#trash').wait_for(state='hidden', timeout=5000)  # waits for the closing animation
check('Esc closes it', not a.is_visible('#trash'))
a.evaluate('scrollTo(0, 0)'); a.locator('.row').first.hover(); time.sleep(.4); a.locator('.row .quick').first.click(); pause(); time.sleep(.5)
check('trash off: quick delete asks', a.is_visible('#confirm'))
a.click('#confirmNo')

# Saved colors.
a.click('#settingsButton'); pause()
a.check('input[name=trashHours][value="48"]', force=True)
saved = lambda: worker.evaluate("async () => (await chrome.storage.local.get('settings')).settings.saved")
a.click('.swatch[data-key=cBg]'); pause(); a.fill('#hex', '#123456'); pause()
a.click('#saved .swatch.add'); pause()
check('save a color', saved() == ['#123456'], saved())
check('no duplicates', a.is_disabled('#saved .swatch.add'))
a.click('#pickerSave'); a.click('.swatch[data-key=cCard]'); pause()
a.click('#saved .saved-chip .swatch'); pause()
check('a saved color is reused', a.input_value('#hex') == '#123456' and worker.evaluate(
    "async () => (await chrome.storage.local.get('settings')).settings.cCard") == '#123456')
a.click('#resetLook'); pause()
check('reset keeps saved colors', saved() == ['#123456'])
a.click('.swatch[data-key=cBg]'); pause()
a.hover('#saved .saved-chip'); a.click('#saved .drop'); pause()
check('delete asks first', a.is_visible('#confirm'))
a.keyboard.press('Escape'); pause()
check('Esc keeps the sheet and the color', a.is_visible('#settings') and saved() == ['#123456'])
a.hover('#saved .saved-chip'); a.click('#saved .drop'); a.click('#confirmYes'); time.sleep(1.4)
check('confirmed delete', saved() == [], saved())
a.click('#pickerCancel'); pause()

# Sliding highlight of a choice.
place = lambda: a.evaluate("() => { const g = document.querySelector('input[name=density]').closest('.chips');"
    "const l = g.querySelector(':checked').parentElement; const s = getComputedStyle(g, '::before');"
    "return [g.classList.contains('placed'), Math.abs(parseFloat(s.width) - l.offsetWidth) < 1,"
    " Math.abs(parseFloat(s.translate) - l.offsetLeft) < 1] }")
a.check('input[name=density][value=compact]', force=True); pause()
check('highlight sits on the choice', all(place()), place())

# Toolbar icon.
def pixels():
    return a.evaluate("() => { const c = document.getElementById('iconPreview'); const d = c.getContext('2d').getImageData(0,0,128,128).data;"
                      "const at = y => { for (let x = 0; x < 128; x++) { const i = (y*128+x)*4; if (d[i+3] === 255) return [d[i], d[i+1], d[i+2]] } };"
                      "return [at(12), at(115)] }")
a.check('input[name=iconStyle][value=white]', force=True); pause()
check('white icon', pixels() == [[255, 255, 255], [255, 255, 255]], pixels())
a.check('input[name=iconStyle][value=custom]', force=True); pause()
top, bottom = pixels(); check('custom solid', top == bottom, (top, bottom))
a.click('.swatch[data-key=iconColor2]'); pause()
top, bottom = pixels(); check('gradient', top != bottom, (top, bottom))
a.click('#saved .swatch.add'); pause()
check('a gradient can be saved', len(saved()) == 1 and ',' in saved()[0], saved())
a.click('#pickerSave'); a.click('.swatch[data-key=cBg]'); pause()
check('gradients only for the icon', a.locator('#saved .saved-chip').count() == 0)
a.click('#pickerCancel'); pause()
a.click('[data-reset=iconColor2]'); pause()
top, bottom = pixels(); check('back to solid', top == bottom)
with a.expect_file_chooser() as chooser:
    a.click('input[name=iconStyle][value=image]', force=True)
chooser.value.set_files(str(Path(ROOT) / 'docs/list.png')); time.sleep(1)
check('own picture', worker.evaluate("async () => Boolean((await chrome.storage.local.get('iconImage')).iconImage)")
      and a.is_visible('#iconImageRow'))
a.click('#resetLook'); pause()
check('reset brings gold back', a.is_checked('input[name=iconStyle][value=gold]') and not worker.evaluate(
    "async () => (await chrome.storage.local.get('iconImage')).iconImage"))
a.click('#closeSettings'); pause()

# Calendar: keyboard and range.
a.click('#dateButton'); pause()
check('calendar opens on From', a.is_visible('#calendar') and a.get_attribute('#dateFrom', 'aria-expanded') == 'true')
today = date.today()
a.keyboard.press('ArrowRight')
check('no future days', a.evaluate('document.activeElement.dataset.day') == str(today))
a.keyboard.press('ArrowLeft'); a.keyboard.press('Enter'); time.sleep(1)
check('keyboard picks a day', not a.is_visible('#calendar') and a.inner_text('#dateFrom') != '–')
a.click('#dateTo'); a.keyboard.press('Escape'); pause()
check('Esc closes only the calendar', not a.is_visible('#calendar') and a.is_visible('#datebar'))
a.click('#dateClear'); time.sleep(.8)

check('no errors in the console', not errors, errors[:5])
stop()
sys.exit(1 if failed else 0)
