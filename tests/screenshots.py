"""Rebuilds the README pictures with made-up history: python3 tests/screenshots.py"""
import base64
import time
from browser import ROOT, start

context, worker, url, stop = start(size={'width': 400, 'height': 720}, scale=2)
page = context.new_page()
page.goto(url)
page.wait_for_selector('.row')
time.sleep(1.5)


def shot(name):
    page.mouse.move(0, 0)
    page.evaluate('document.activeElement.blur()')
    time.sleep(.5)
    page.screenshot(path=f'{ROOT}/docs/{name}.png')


def settings(theme=None):
    page.click('#settingsButton')
    if theme:
        page.click(f'#themes button[data-theme={theme}]')
    page.locator('.sheet-body').first.evaluate('e => e.scrollTop = 0')


# The feature pictures all use the default look, so they read as one set.
shot('list')
settings()
shot('settings')
page.click('#closeSettings')
for index in (1, 2):
    page.locator('.row').nth(index).click(button='right')
    page.get_by_role('menuitem', name='Move to trash').click()
    time.sleep(.8)
page.click('#trashButton')
shot('trash')
page.get_by_role('button', name='Restore all').click()
time.sleep(1)
page.reload()
page.wait_for_selector('.row')
time.sleep(1.5)

# One picture per theme.
for theme in ('ocean', 'forest', 'sunset', 'violet', 'paper'):
    settings(theme)
    page.click('#closeSettings')
    shot(f'themes/{theme}')

# The banner on top of the README.
icon = base64.b64encode(open(f'{ROOT}/icons/app/icon128.png', 'rb').read()).decode()
banner = context.new_page()
banner.set_viewport_size({'width': 900, 'height': 260})
banner.set_content(f'''<style>
  body {{ margin: 0; height: 100vh; display: flex; align-items: center; justify-content: center; gap: 2rem;
         background: radial-gradient(circle at 20% 20%, #4a3510, #17130b 70%); font-family: system-ui; color: #fff4d6; }}
  img {{ width: 8rem; }}
  h1 {{ margin: 0; font-size: 4rem; color: #ffcf40; letter-spacing: -0.02em; }}
  p {{ margin: 0.25rem 0 0; font-size: 1.35rem; }}
</style>
<img src="data:image/png;base64,{icon}" alt="">
<div><h1>True History</h1><p>Your history, in time order. No groups.</p></div>''')
time.sleep(.5)
banner.screenshot(path=f'{ROOT}/docs/banner.png')
stop()
