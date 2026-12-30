"""Smoke-test the checked-in offline sample in Chromium. No external packages."""
import html
import os
from pathlib import Path
import shutil
import subprocess
import tempfile

APP = 'DueLens'
CASE = r"""
    set('filter','late','change');
    set('view','group','change');
    set('search','North Kite');
    check(get('count').innerText.includes('1 customer from 3 invoices'));
    function choose(csv) {
      const files = new DataTransfer();
      files.items.add(new File([csv], 'fictional.csv', {type:'text/csv'}));
      get('file').files = files.files;
      get('file').dispatchEvent(new Event('change'));
      set('date','2026-07-01');
    }
    choose('bad,header\n1,2');
    check(get('export').disabled && get('apply').disabled);
    await get('load').onclick();
    set('view','invoices','change');
    check(get('error').textContent && get('export').disabled && get('apply').disabled);
    check(document.documentElement.scrollWidth <= innerWidth + 1);
    get('cancelFile').click();
    check(document.activeElement===get('file') && get('file').files.length===0);
    check(get('date').value==='2026-06-30' && !get('export').disabled);
    check(get('body').rows.length===3 && get('search').value==='North Kite');
    choose('id,customer,due,open_inr\nINV-1,New Shop,2026-07-01,45.50');
    await get('load').onclick();
    check(get('body').rows.length===1 && get('body').innerText.includes('New Shop'));
    check(!get('apply').disabled && !get('export').disabled && get('cancelFile').hidden);
    get('reset').click();
    check(get('body').rows.length===8 && !get('export').disabled);
"""
browser = os.environ.get('CHROME') or shutil.which('google-chrome') or shutil.which('chromium')
if not browser:
    raise SystemExit('Set CHROME to a Chrome or Chromium executable.')
source = Path(APP+'.html').read_text(encoding='utf-8')
probe = """
<script>
window.addEventListener('load', async () => {
  const get = id => document.getElementById(id);
  const set = (id,value,event='input') => {
    get(id).value = value;
    get(id).dispatchEvent(new Event(event,{bubbles:true}));
  };
  function check(ok) { if (!ok) throw Error('Unexpected sample state'); }
  try {
    check(document.querySelector('h1').innerText.trim().length > 0);
    check(document.documentElement.scrollWidth <= innerWidth + 1);
    __PROBE__
    check(document.documentElement.scrollWidth <= innerWidth + 1);
    parent.document.body.dataset.smoke = 'passed-' + innerWidth;
  } catch(e) { parent.document.body.dataset.failure = e.message; }
});
</script>""".replace('__PROBE__', CASE)
for width in (360, 768, 1366):
    with tempfile.TemporaryDirectory() as tmp:
        file = Path(tmp)/'example.html'
        frame = html.escape(source + probe, quote=True)
        file.write_text(f'<body><iframe style="border:0;width:{width}px;height:800px" srcdoc="{frame}"></iframe>', encoding='utf-8')
        args = [browser,'--headless','--disable-gpu','--no-first-run','--disable-background-networking',
                '--user-data-dir='+tmp+'/profile','--window-size=1500,900',
                '--virtual-time-budget=1200','--dump-dom',file.as_uri()]
        result = subprocess.run(args, capture_output=True, text=True, timeout=40)
        if result.returncode or f'data-smoke="passed-{width}"' not in result.stdout:
            detail = result.stdout.partition('data-failure="')[2].split('"')[0]
            raise SystemExit(f'{APP} {width}px failed. {detail} {result.stderr[-300:]}')
        print(APP,width,'OK')
