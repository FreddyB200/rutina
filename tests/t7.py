import os
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.environ.get('TARGET',os.path.join(os.path.dirname(HERE),'dist'));OUT=os.environ.get('OUT','/tmp/rutina-shots');os.makedirs(OUT,exist_ok=True)
import asyncio, json, random, datetime
from playwright.async_api import async_playwright
M=open(HERE+'/mock.js').read()
random.seed(3);B='data/users/u_test/';seed={}
start=datetime.date(2026,10,20)
for i in range(44):
  d=start+datetime.timedelta(days=i);ds=d.isoformat()
  frog={'id':'f'+str(i),'t':'Rana '+str(i%5),'frog':True,'done':random.random()<0.6,'est':2}
  if not frog['done'] and random.random()<0.5: frog.update(status='moved',why=random.choice(['La evité','Sin energía','No me dio el tiempo']))
  it=[{'id':'a'+str(i),'t':'Organizar la oficina','carried':i%9,'done':False,'status':'moved','why':'La evité'} if i%3==0 else {'id':'a'+str(i),'t':'Tarea '+str(i),'done':random.random()<0.7}]
  seed[B+'day-'+ds]={'plan':{'manana':[frog],'tarde':it,'admin':[]},'habits':{'wake':random.choice([True,'late',None]),'lunch':True,'df1':random.random()<0.6},
    'pomos':[{'min':50,'p':1,'t':random.choice(['Curso de inglés','Rana','Foco libre'])} for _ in range(random.randint(0,4))],'water':random.randint(4,10),
    'sleep':{'bed':random.choice(['21:30','22:10','23:45','00:30']),'wake':random.choice(['05:50','06:00','07:30'])},
    'bnotes':{'13:00':{'c':['Sin apetito'] if i%4==0 else ['Comí tarde'],'t':'','lbl':'Almuerzo'}},'rescue':{'on':i%11==0}}
S="Object.assign(window.__store,%s);window.__store['data/users/u_test/profile']={name:'Ana'};"%json.dumps(seed)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await (await b.new_context(viewport={'width':390,'height':844},timezone_id='America/Lima')).new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.add_init_script(M+S);await pg.clock.install(time="2026-12-02T20:00:00-05:00")
    await pg.goto('file://'+ROOT+'/index.html#analisis');await pg.wait_for_timeout(1500)
    await pg.click('a[href="#wrapped"]');await pg.wait_for_timeout(1200)
    for per in ['semana','mes','anio']:
      await pg.click('[data-act=wrper][data-p=%s]'%per);await pg.wait_for_timeout(900)
      cards=await pg.locator('.wcard').all_inner_texts();print('==',per,len(cards))
      for c in cards: print('  ',c.replace('\n',' | ')[:170])
    await pg.click('[data-act=wrper][data-p=mes]');await pg.wait_for_timeout(700)
    await pg.screenshot(path=OUT+'/40wrapped.png')
    print('errors',errs)
asyncio.run(main())
