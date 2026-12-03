import os
HERE=os.path.dirname(os.path.abspath(__file__))
ROOT=os.environ.get('TARGET',os.path.join(os.path.dirname(HERE),'dist'))
OUT=os.environ.get('OUT','/tmp/rutina-shots');os.makedirs(OUT,exist_ok=True)
import asyncio, json
from playwright.async_api import async_playwright
M=open(HERE+'/mock.js').read()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    ctx=await b.new_context(viewport={'width':390,'height':844},timezone_id='America/Lima')
    pg=await ctx.new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append('PAGEERR '+str(e)))
    await pg.route('**/fonts.*/**',lambda r:r.abort())
    await pg.add_init_script(M+";window.__store['data/users/u_test/locks']={items:[{id:'l1',t:'Refinamiento',s:'10:00',e:'11:30',days:[1,2,3,4,5]}]};window.__store['data/users/u_test/inbox'].items[1].kind='rec';window.__store['data/users/u_test/inbox'].items[1].desde='2026-12-02';")
    await pg.clock.install(time="2026-12-02T10:40:00-05:00")
    await pg.goto('file://'+ROOT+'/index.html#ahora'); await pg.wait_for_timeout(1200)
    await pg.screenshot(path=''+OUT+'/9hoy_work.png')
    print('AHORA', await pg.locator('.card.ink').first.inner_text())
    await pg.evaluate("location.hash='#plan'"); await pg.wait_for_timeout(700)
    await pg.screenshot(path=''+OUT+'/10plan_today.png',full_page=True)
    await pg.click('[data-act=popt] >> nth=1'); await pg.wait_for_timeout(400)
    await pg.screenshot(path=''+OUT+'/11plan_opts.png')
    await pg.evaluate("location.hash='#agenda'"); await pg.wait_for_timeout(700)
    await pg.click('[data-act=agfrom]'); await pg.wait_for_timeout(600)
    await pg.screenshot(path=''+OUT+'/12agenda_now.png',full_page=True)
    print('AG NOW', (await pg.locator('ol.tl').inner_text())[:900])
    print(errs)
asyncio.run(main())
