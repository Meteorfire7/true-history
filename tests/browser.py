"""Starts Chromium with the extension and a made-up history. Needs Playwright."""
import os, shutil, sqlite3, tempfile, time
from datetime import datetime, timedelta, timezone
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = str(Path(__file__).resolve().parent.parent)
CHROME_EPOCH = 11_644_473_600

# The sample history counts back from now, so "today" must not be a few minutes old:
# pick the time zone where it is early evening, whenever the tests run.
_offset = (18 - datetime.now(timezone.utc).hour + 11) % 24 - 11
ZONE = f'Etc/GMT{-_offset:+d}'
os.environ['TZ'] = ZONE
time.tzset()
SITES = [('https://github.com/explore', 'Explore GitHub'), ('https://en.wikipedia.org/wiki/History', 'History - Wikipedia'),
         ('https://www.youtube.com/', 'YouTube'), ('https://developer.mozilla.org/docs/Web/API', 'Web APIs | MDN'),
         ('https://news.ycombinator.com/', 'Hacker News'), ('https://www.openstreetmap.org/', 'OpenStreetMap'),
         ('http://neverssl.com/', 'NeverSSL'), ('file:///home/user/notes/todo.html', 'My notes')]


def _launch(play, profile, lang, scheme, size, scale=1):
    context = play.chromium.launch_persistent_context(
        profile, channel='chromium', headless=True, color_scheme=scheme, reduced_motion=os.environ.get('TH_MOTION', 'reduce'), viewport=size, device_scale_factor=scale,
        args=[f'--lang={lang}', f'--disable-extensions-except={ROOT}', f'--load-extension={ROOT}'],
        env={'LANGUAGE': lang, 'TZ': ZONE, 'PATH': '/usr/bin:/bin', 'HOME': tempfile.gettempdir()})
    worker = context.service_workers[0] if context.service_workers else context.wait_for_event('serviceworker')
    return context, worker


def _seed(profile, visits):
    """Writes visits with past dates straight into the profile; the API cannot."""
    db = sqlite3.connect(f'{profile}/Default/History')
    ids = {}
    for url, title, when in sorted(visits, key=lambda v: v[2]):
        stamp = int((when.timestamp() + CHROME_EPOCH) * 1_000_000)
        if url not in ids:
            ids[url] = db.execute('insert into urls(url,title,visit_count,last_visit_time,hidden) values(?,?,0,?,0)',
                                  (url, title, stamp)).lastrowid
        db.execute('update urls set visit_count=visit_count+1, last_visit_time=? where id=?', (stamp, ids[url]))
        db.execute('insert into visits(url,visit_time,transition) values(?,?,?)', (ids[url], stamp, 0x30000001))
    db.commit()
    db.close()


def sample_history():
    now = datetime.now()
    visits = []
    for age, count in [(0, 9), (1, 14), (3, 6), (12, 5), (45, 7), (75, 4)]:
        day = (now - timedelta(days=age)).replace(second=0, microsecond=0)
        start = now - timedelta(minutes=3) if age == 0 else day.replace(hour=15, minute=0)
        for i in range(count):
            url, title = SITES[i % len(SITES)]
            if i >= len(SITES):
                url, title = f'{url}?page={i}', f'{title} ({i})'
            visits.append((url, title, start - timedelta(minutes=7 * i)))
    # Two more visits today, merged into one row.
    visits += [(SITES[0][0], SITES[0][1], now - timedelta(minutes=m)) for m in (70, 90)]
    return visits


def start(lang='en-US', scheme='dark', size=None, visits=None, scale=1):
    size = size or {'width': 420, 'height': 780}
    play = sync_playwright().start()
    profile = tempfile.mkdtemp(prefix='th_')
    context, _ = _launch(play, profile, lang, scheme, size)
    time.sleep(1)
    context.close()
    _seed(profile, visits or sample_history())
    context, worker = _launch(play, profile, lang, scheme, size, scale)

    def stop():
        context.close()
        play.stop()
        shutil.rmtree(profile, ignore_errors=True)

    url = worker.url.replace('background/service-worker.js', 'panel/panel.html')
    return context, worker, url, stop
