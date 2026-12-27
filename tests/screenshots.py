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
    page.locator('#settings .sheet-body').evaluate('e => e.scrollTop = 0')


# The feature pictures all use the default look, so they read as one set.
shot('list')
settings()
# Start at the "List" section, so the whole group is in the picture.
page.locator('#settings .sheet-body').evaluate(
    'e => e.scrollTop = e.querySelectorAll("h3")[1].getBoundingClientRect().top - e.getBoundingClientRect().top - 14')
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

# The README header: banner, pills and privacy card, in the logo's colors and style.
GOLD = ('#fdd247', '#ecb227', '#db9208')
data = lambda path, kind: f'data:{kind};base64,' + base64.b64encode(open(f'{ROOT}/{path}', 'rb').read()).decode()
fonts = ''.join(f"@font-face{{font-family:GS;font-weight:{w};src:url({data(f'docs/brand/google-sans-latin-{w}-normal.woff2', 'font/woff2')})}}" for w in (400, 700))


def icon(name):
    stops = ''.join(f'<stop offset="{o}" stop-color="{c}"/>' for o, c in zip((0, .5, 1), GOLD))
    svg = open(f'{ROOT}/docs/brand/{name}.svg').read().replace('<svg ', f'<svg fill="{"#17130b" if name == "download" else f"url(#{name})"}" ', 1)
    head, body = svg.split('>', 1)
    return f'{head}><linearGradient id="{name}" x1="0" y1="0" x2="0" y2="1">{stops}</linearGradient>{body}'


style = f"""<style>{fonts}
body {{ margin: 0; font-family: GS; color: #fff4d6; }}
.banner {{ position: relative; overflow: hidden; display: flex; justify-content: space-between; box-sizing: border-box; width: 54rem; height: 19rem;
  border-radius: 1.6rem; border: 0.1rem solid #5a4618; background: radial-gradient(circle at 15% 0%, #4a3710, #17130b 65%); }}
.ring {{ position: absolute; border: 0.1rem solid #ffcf4022; border-radius: 50%; }}
.a {{ width: 26rem; height: 26rem; left: -9rem; top: -9rem; }}
.b {{ width: 38rem; height: 38rem; left: -15rem; top: -15rem; }}
.copy {{ position: relative; align-self: center; padding-left: 3rem; }}
.logo {{ display: block; width: 5.5rem; margin-bottom: 0.8rem; }}
h1 {{ margin: 0; width: fit-content; font-size: 3.7rem; line-height: 1.15; background: linear-gradient({GOLD[0]}, {GOLD[1]} 50%, {GOLD[2]});
  background-clip: text; color: transparent; }}
.tag {{ font-size: 1.4rem; margin-top: 0.5rem; }}
.panel {{ width: 22rem; margin: 2rem 3rem 0 0; border: 0.1rem solid #6b5520; border-bottom: 0; border-radius: 1.2rem 1.2rem 0 0; overflow: hidden; }}
.panel img {{ display: block; width: 100%; }}
.pill {{ display: inline-flex; align-items: center; gap: 0.4rem; padding: 0.45rem 0.9rem; border-radius: 2rem; background: #1d180e;
  border: 0.1rem solid #6b5520; font-weight: 700; font-size: 0.95rem; }}
.pill svg {{ width: 1.25rem; height: 1.25rem; }}
.privacy {{ display: flex; align-items: center; gap: 1.4rem; box-sizing: border-box; width: 50rem; padding: 1.2rem 1.6rem;
  border-radius: 1rem; background: #14110a; border: 0.15rem solid {GOLD[2]}; }}
.privacy svg {{ flex: none; width: 3.6rem; height: 3.6rem; }}
.privacy b {{ display: block; font-size: 1.35rem; color: #fff; margin-bottom: 0.3rem; }}
.privacy span {{ font-size: 1rem; line-height: 1.5; color: #e8dfc4; }}
.download {{ display: inline-flex; align-items: center; gap: 0.8rem; padding: 0.9rem 2rem; border-radius: 3rem; font-weight: 700; font-size: 1.5rem;
  color: #17130b; background: linear-gradient({GOLD[0]}, {GOLD[1]} 50%, {GOLD[2]}); }}
.download svg {{ width: 2rem; height: 2rem; fill: #17130b !important; }}
</style>"""

pieces = {
    'banner': f"""<div class="banner"><div class="ring a"></div><div class="ring b"></div>
      <div class="copy"><img class="logo" src="{data('icons/app/icon128.png', 'image/png')}"><h1>True History</h1>
      <div class="tag">Your history, in time order.<br>No groups.</div></div>
      <div class="panel"><img src="{data('docs/list.png', 'image/png')}"></div></div>""",
    'privacy': f"""<div class="privacy">{icon('shield_lock')}<div><b>No tracking. No data collection.</b>
      <span>No analytics, no ads, no account. True History never sends your history anywhere.<br>The code is open: you can check every line of this.</span></div></div>""",
}
for name, (symbol, text) in {'version': ('sell', 'Version 1.3.0'), 'license': ('balance', 'GPL-3.0'),
                             'chrome': ('extension', 'Chrome 123+'), 'languages': ('language', '18 languages')}.items():
    pieces[f'pills/{name}'] = f'<span class="pill">{icon(symbol)}{text}</span>'

pieces['download'] = f'<span class="download">{icon("download")}Download True History</span>'
art = context.new_page()
art.set_viewport_size({'width': 900, 'height': 600})
for name, html in pieces.items():
    art.set_content(style + html)
    art.evaluate('document.fonts.ready')
    time.sleep(.4)
    art.locator('body > :not(style)').screenshot(path=f'{ROOT}/docs/{name}.png', omit_background=True)
stop()
