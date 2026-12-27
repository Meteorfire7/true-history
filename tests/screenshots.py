"""Rebuilds the README pictures with made-up history: python3 tests/screenshots.py"""
import time
from browser import ROOT, start

context, worker, url, stop = start(size={'width': 400, 'height': 720}, scale=2)
page = context.new_page()
page.goto(url)
page.wait_for_selector('.row')
time.sleep(1.5)
shot = lambda name: (time.sleep(.5), page.screenshot(path=f'{ROOT}/docs/{name}.png'))
shot('list')

page.click('#settingsButton')
page.click('#themes button[data-theme=sunset]')
page.locator('.sheet-body').first.evaluate('e => e.scrollTop = 0')
shot('settings')
page.click('#closeSettings')
shot('theme')

page.locator('.row').nth(1).click(button='right')
page.get_by_role('menuitem', name='Move to trash').click()
time.sleep(.8)
page.locator('.row').nth(2).click(button='right')
page.get_by_role('menuitem', name='Move to trash').click()
time.sleep(.8)
page.click('#trashButton')
shot('trash')
stop()
