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
    await pg.add_init_script(M+";window.__store['data/users/u_test/locks']={items:[{id:'l1',t:'Refinamiento',s:'10:00',e:'11:30',days:[1,2,3,4,5]}]};")
    await pg.clock.install(time="2026-12-02T12:40:00-05:00")
    await pg.goto('file://'+ROOT+'/index.html#ahora'); await pg.wait_for_timeout(1200)
    await pg.evaluate("location.hash='#hoy'"); await pg.wait_for_timeout(700); print('CHECK', (await pg.locator('ul.todo').nth(1).inner_text())[:300])
    await pg.evaluate("location.hash='#agenda'"); await pg.wait_for_timeout(700)
    print('LATE', await pg.locator('.card.warn').first.inner_text())
    await pg.click('[data-act=agfrom]'); await pg.wait_for_timeout(600); print('OVER', await pg.locator('[data-act=agmv]').count())
    if await pg.locator('[data-act=agmv]').count(): await pg.click('[data-act=agmv][data-to=next] >> nth=0'); await pg.wait_for_timeout(600)
    s=json.loads(await pg.evaluate("JSON.stringify(window.__store)"))
    print('DEC3', s.get('data/users/u_test/day-2026-12-03'))
    await pg.evaluate("location.hash='#plan'"); await pg.wait_for_timeout(700); await pg.click('[data-act=pday][data-d=today]'); await pg.wait_for_timeout(600)
    print('CABE', await pg.locator('text=min libres en el trabajo').first.inner_text())
    await pg.screenshot(path=''+OUT+'/13ag.png',full_page=True)
    print(errs)
asyncio.run(main())
