import os
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.environ.get('TARGET',os.path.join(os.path.dirname(HERE),'dist'));OUT=os.environ.get('OUT','/tmp/rutina-shots');os.makedirs(OUT,exist_ok=True)
import asyncio, json
from playwright.async_api import async_playwright
M=open(HERE+'/mock2.js').read()
D="""window.__store['data/users/u_test/settings']={focusMin:50,breakMin:10,useSI:true};
const _u=window.claude.use;window.__writes=[];window.__st={running:true,phase:'focus',left:2000,tag:'Avanzar curso',task:'day-2026-12-02|tarde|1gfkhzak'};
const desk={fs:{readFile:async p=>{if(p.endsWith('status.json'))return JSON.stringify(window.__st);throw new Error('no')},writeFile:async(p,c)=>{window.__writes.push(JSON.parse(c))},mkdir:async()=>{}},
 permissions:{state:async k=>k?'granted':{'full-access':'granted'},request:async()=>({})},notification:{},tray:{set:async()=>{}}};
window.claude={use:async n=>n==='desktop'?desk:_u(n)};"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await (await b.new_context(viewport={'width':390,'height':844},timezone_id='America/Lima')).new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.add_init_script(M+D);await pg.clock.install(time="2026-12-02T10:00:00-05:00")
    await pg.goto('file://'+ROOT+'/index.html#ajustes');await pg.wait_for_timeout(1500)
    # reenganche de tarea: pasa a descanso, luego foco sin tarea con el mismo tema
    await pg.evaluate("window.__st={running:true,phase:'short',left:500,tag:'Avanzar curso'}");await pg.clock.run_for(3500)
    await pg.evaluate("window.__st={running:true,phase:'focus',left:3000,tag:'Avanzar curso'}");await pg.clock.run_for(3500)
    w=await pg.evaluate("window.__writes");print('REATTACH',[x for x in w if x.get('action')=='tag'])
    await pg.clock.run_for(6500);w2=await pg.evaluate("window.__writes");print('ONLY ONCE',len([x for x in w2 if x.get('action')=='tag'])==1)
    # editor de rutina: miércoles, primer bloque a 04:30
    await pg.locator('summary:has-text("Tu rutina")').click();await pg.wait_for_timeout(300)
    await pg.click('[data-act=rday][data-i="3"]');await pg.wait_for_timeout(500)
    await pg.locator('input[data-rb="0"][data-i="0"]').fill('04:30');await pg.locator('input[data-rb="0"][data-i="0"]').dispatch_event('change');await pg.wait_for_timeout(700)
    s=json.loads(await pg.evaluate("JSON.stringify(window.__store)"));r=s.get('data/users/u_test/routine',{});print('ROUTINE WED',r.get('days',{}).get('3',[None])[0])
    await pg.click('[data-act=rcopy][data-i="1"]');await pg.wait_for_timeout(700)
    await pg.evaluate("location.hash='#hoy'");await pg.wait_for_timeout(800)
    print('HOY FIRST', (await pg.locator('ul.tt li').first.inner_text()).replace('\n',' ')[:60])
    await pg.evaluate("location.hash='#ajustes'");await pg.wait_for_timeout(800)
    await pg.locator('summary:has-text("Editar ejercicios")').click();await pg.locator('input[data-pe="n"][data-d="A"][data-i="0"]').fill('Búlgara con mancuernas');await pg.locator('input[data-pe="n"][data-d="A"][data-i="0"]').dispatch_event('change');await pg.wait_for_timeout(700)
    s=json.loads(await pg.evaluate("JSON.stringify(window.__store)"));print('PROGRAM A0',s.get('data/users/u_test/program',{}).get('days',{}).get('A',{}).get('items',[{}])[0].get('n'))
    await pg.locator('#stStart').fill('2026-12-07');await pg.locator('#stStart').dispatch_event('change');await pg.wait_for_timeout(600)
    print('SUB',await pg.locator('#subttl').inner_text())
    await pg.screenshot(path=OUT+'/30ajustes.png',full_page=True)
    print('errors',errs)
asyncio.run(main())
