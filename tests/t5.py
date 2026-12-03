import os
HERE=os.path.dirname(os.path.abspath(__file__))
ROOT=os.environ.get('TARGET',os.path.join(os.path.dirname(HERE),'dist'))
OUT=os.environ.get('OUT','/tmp/rutina-shots');os.makedirs(OUT,exist_ok=True)
import asyncio
from playwright.async_api import async_playwright
M=open(HERE+'/mock2.js').read()
for perm in ['prompt','granted']:
  D="""window.__store['data/users/u_test/settings']={focusMin:50,breakMin:10,useSI:true};
  const _u=window.claude.use;window.__writes=[];
  const desk={fs:{readFile:async p=>{if(p.endsWith('status.json'))return JSON.stringify({running:false,phase:'focus',left:3000,tag:'Inglés',updated:'2026-12-02T21:40:00Z'});throw new Error('no')},writeFile:async(p,c)=>{window.__writes.push([p,c])},mkdir:async()=>{}},
   permissions:{state:async k=>k?'%s':{'full-access':'%s'},request:async()=>({})},notification:{},tray:{set:async()=>{}}};
  window.claude={use:async n=>n==='desktop'?desk:_u(n)};"""%(perm,perm)
  async def main():
    async with async_playwright() as p:
      b=await p.chromium.launch();pg=await (await b.new_context(viewport={'width':390,'height':844})).new_page();errs=[]
      pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.add_init_script(M+D);await pg.goto('file://'+ROOT+'/index.html#ajustes');await pg.wait_for_timeout(1500)
      t=await pg.locator('text=Conexión con ScreenInk').first.locator('..').inner_text();print(perm,'|',t.replace('\n',' / '))
      await pg.evaluate("location.hash='#ahora'");await pg.wait_for_timeout(700)
      await pg.click('[data-act=focusfree]');await pg.wait_for_timeout(700)
      print(' toast:',await pg.locator('#toast').inner_text() if await pg.locator('#toast').count() else '-', '| writes',await pg.evaluate("window.__writes.length"),errs)
  asyncio.run(main())
