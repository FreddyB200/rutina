import os
HERE=os.path.dirname(os.path.abspath(__file__))
ROOT=os.environ.get('TARGET',os.path.join(os.path.dirname(HERE),'dist'))
OUT=os.environ.get('OUT','/tmp/rutina-shots');os.makedirs(OUT,exist_ok=True)
import asyncio, json
from playwright.async_api import async_playwright
M=open(HERE+'/mock2.js').read()
B='data/users/u_test/'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    ctx=await b.new_context(viewport={'width':390,'height':844},timezone_id='America/Lima')
    pg=await ctx.new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append('PAGEERR '+str(e)))
    pg.on('console',lambda m:errs.append('CONSOLE '+m.text) if m.type=='error' and 'ERR_FAILED' not in m.text else None)
    await pg.route('**/fonts.*/**',lambda r:r.abort())
    await pg.add_init_script(M)
    await pg.clock.install(time="2026-12-02T08:05:00-05:00")
    await pg.goto('file://'+ROOT+'/index.html'); await pg.wait_for_timeout(1300)
    st=lambda: pg.evaluate("JSON.stringify(window.__store)")
    async def day(ds='2026-12-02'): return json.loads(await st()).get(B+'day-'+ds,{})
    await pg.screenshot(path=''+OUT+'/20ahora_wake.png',full_page=True)
    await pg.fill('#wkW','08:00'); await pg.fill('#wkB','23:30'); await pg.click('[data-act=wsave]'); await pg.wait_for_timeout(600)
    dd=await day();print('SLEEP',dd.get('sleep'),dd.get('habits'),dd.get('reviewDraft'))
    await pg.screenshot(path=''+OUT+'/21rescue.png',full_page=True)
    await pg.click('[data-act=rescue]'); await pg.wait_for_timeout(600)
    dd=await day();print('RESCUE',dd.get('rescue'),dd.get('lost'),dd['plan'].get('agFrom'))
    await pg.screenshot(path=''+OUT+'/22ahora.png',full_page=True)
    print('AHORA TEXT', (await pg.locator('#view').inner_text())[:1500])
    # Hoy
    await pg.evaluate("location.hash='#hoy'"); await pg.wait_for_timeout(700)
    await pg.click('[data-act=hb][data-k="eggs"]'); await pg.wait_for_timeout(700)
    await pg.click('[data-act=bnote] >> nth=3'); await pg.wait_for_timeout(700)
    await pg.click('[data-act=bchip] >> nth=0'); await pg.wait_for_timeout(700)
    await pg.fill('#bnt','sin hambre'); await pg.click('[data-act=bnsave]'); await pg.wait_for_timeout(700)
    dd=await day();print('HAB',dd.get('habits'),'NOTES',dd.get('bnotes'))
    await pg.screenshot(path=''+OUT+'/23hoy.png',full_page=True)
    # mover y razón: usar cierre "Mañana"
    n=await pg.locator('[data-act=mv]').count();print('MV buttons',n)
    if n:
      await pg.click('[data-act=mv] >> nth=0'); await pg.wait_for_timeout(500)
      print('WHY CARD', await pg.locator('text=¿Por qué moviste').count())
      await pg.click('[data-act=why][data-c="La evité"]'); await pg.wait_for_timeout(800)
      dd=await day();print('WHY',[ (x['t'][:20],x.get('why')) for x in dd['plan']['manana']+dd['plan']['tarde'] if x.get('why')])
    # bandeja agent + brief + mail link
    await pg.evaluate("location.hash='#bandeja'"); await pg.wait_for_timeout(700)
    print('MAIL LINK', await pg.locator('a:has-text("Abrir correo")').first.get_attribute('href'))
    await pg.click('[data-act=brief][data-id="i0"]'); await pg.wait_for_timeout(800)
    print('BRIEF', (await pg.locator('#brieftx').input_value())[:200])
    await pg.click('[data-act=briefx]')
    # plan special day for tomorrow
    await pg.evaluate("location.hash='#plan'"); await pg.wait_for_timeout(700)
    await pg.click('[data-act=pday][data-d=next]'); await pg.wait_for_timeout(500)
    await pg.click('[data-act=spopen]'); await pg.wait_for_timeout(700)
    await pg.fill('#spDesc','Voy a la oficina a las 8'); await pg.click('[data-act=spai]'); await pg.wait_for_timeout(800)
    await pg.screenshot(path=''+OUT+'/24special.png',full_page=True)
    await pg.click('[data-act=spok]'); await pg.wait_for_timeout(500)
    d3=await day('2026-12-03');print('SPECIAL',d3.get('special',{}).get('titulo'),len(d3.get('special',{}).get('blocks',[])))
    await pg.evaluate("location.hash='#agenda'"); await pg.wait_for_timeout(500); await pg.click('[data-act=agday][data-d=next]'); await pg.wait_for_timeout(600)
    print('AGENDA D3', (await pg.locator('ol.tl').first.inner_text())[:700])
    for r in ['entreno','analisis','historial','ajustes','ahora']:
      await pg.evaluate(f"location.hash='#{r}'"); await pg.wait_for_timeout(700)
      t=await pg.locator('#view').inner_text(); print(r,'OK' if 'Algo falló' not in t else 'FAIL')
    await pg.evaluate("location.hash='#analisis'"); await pg.wait_for_timeout(700)
    await pg.screenshot(path=''+OUT+'/25anal.png',full_page=True)
    print('errors',errs)
asyncio.run(main())
