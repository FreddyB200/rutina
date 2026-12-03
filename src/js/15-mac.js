/* ================= Mac: avisos y barra de menú ================= */
async function updateTray(){
  const dk=S.desk;if(!dk||!dk.tray)return;
  try{const ps=await dk.permissions.state('menu-bar');if(ps!=='granted')return;
    const {cur,next,now}=nowBlock(new Date());let title;const T=S.cache['timer'];
    if(tActive(T)&&T.state!=='done'){const l=tLeft(T);title=(T.state==='break'?'Descanso ':T.state==='paused'?'Pausa ':'Foco ')+Math.ceil(l/60)+'m · '+String(T.taskT).slice(0,14)}
    else if(cur&&cur[3]!=='work'){const left=mins(cur[1])-now;title=cur[2].split(' · ')[0].slice(0,18)+' · '+left+'m'}
    else if(next)title='Sigue '+next[0];else title='Rutina';
    await dk.tray.set({title:title.slice(0,30),toolTip:cur?cur[2].slice(0,100):'Rutina',click:()=>{dk.window.show().catch(()=>{})}});
  }catch(e){}
}
async function notifyTick(){
  const dk=S.desk;if(!dk)return;const st=await getSet(),on=(k,def)=>st[k]===undefined?def:!!st[k];
  const d=new Date(),ds=ymd(d),hm=hhmm(d),now=d.getHours()*60+d.getMinutes();await load('day-'+ds);
  // arranque automático del pomodoro al empezar el deep focus
  const dfB=blocksFor(d).filter(x=>x[4]==='df1'||x[4]==='df2'),dfNow=dfB.find(x=>x[0]===hm);
  if(on('autoFocus',false)&&dfNow&&!S.notified['af'+ds+hm]){S.notified['af'+ds+hm]=1;
    try{if(await siReady()){const day=await load('day-'+ds),p=day.plan?ensurePlan(day):null;
      let task=null;if(dfNow[4]==='df1'&&p){const f=frogLive(p)||(p.manana||[]).find(x=>x.t&&stOf(x)==='open');if(f)task={k:'day-'+ds,l:'manana',id:f.id,t:f.t}}else task={k:'',l:'',id:'',t:dfNow[2].replace(/^.*·\s*/,'').slice(0,40)||'Foco'};
      await siStart(task&&task.id?task:null);if(!task||!task.id){await S.desk.fs.writeFile(SI_DIR+'/command.json',JSON.stringify({id:rid()+'-'+Date.now(),action:'start',tag:task?task.t:'Foco libre',autoStart:!!st.siAuto}),'utf8')}}}catch(e){}}
  if(!dk.notification)return;
  try{if((await dk.permissions.state('notifications'))!=='granted')return;
    const send=async(k,body)=>{if(S.notified[k])return;S.notified[k]=1;await dk.notification.show({body:body.slice(0,300)})};
    if(on('nBlocks',true))for(const x of blocksFor(d)){if(x[0]!==hm||x[3]==='work')continue;
      let body=x[0]+' · '+x[2];
      if(x[4]==='df1'){const day=await load('day-'+ds),f=frogLive(day.plan);if(f)body+='. Tu rana: '+f.t}
      await send(ds+x[0],body)}
    const wk0=plannedWake(d,{}),ws=wk0?mins(wk0)+60:420,we=(bedTime(d)||1320)-180;
    if(on('nWater',true)&&now>=ws&&now<=we&&(now-ws)%90===0){const day=await load('day-'+ds),w=day.water||0,goal=Math.min(10,Math.round((now-ws+90)/Math.max(60,(we-ws)/9)));if(w<Math.min(10,goal))await send('w'+ds+hm,'Agua: llevas '+w+' de 10 vasos. Tómate uno ahora.')}
    if(on('nTasks',true)){const day=await load('day-'+ds);if(day.plan){const ag=agendaFor(d,ensurePlan(day),locksOf(await load('locks'),d),st);
      for(const v of ag.ev){if(fromM(v.s)!==hm)continue;
        if(v.k==='lock')await send('lk'+ds+hm+v.t,hm+' · Bloque fijo: '+v.t);
        else if(v.k==='task'&&!v.x.done&&v.blk!=='df1')await send('tk'+ds+hm+v.x.id,hm+' · Toca: '+v.x.t+(estOf(v.x,st.focusMin)?' ('+fmtPs(estOf(v.x,st.focusMin))+')':''))}}}
    const bt=bedTime(d),tw=plannedWake(addDays(d,1),{});
    if(on('nSleep',true)&&bt!=null&&tw&&hm===fromM(Math.min(1439,bt+10)))await send('s'+ds+hm,'Ya pasó tu hora de dormir. Mañana te levantas a las '+tw+': cierra todo.');
  }catch(e){}
}
function dockIcon(){
  try{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
    g.fillStyle='#20172c';g.fillRect(0,0,256,256);
    const gr=g.createLinearGradient(0,60,0,180);gr.addColorStop(0,'#ff9a6b');gr.addColorStop(1,'#ff5a3c');
    g.fillStyle=gr;g.beginPath();g.arc(128,172,74,Math.PI,0);g.closePath();g.fill();
    g.fillStyle='#f3b24a';[[-1,0],[-0.7,-0.7],[0,-1],[0.7,-0.7],[1,0]].forEach(([x,y])=>{g.save();g.translate(128+x*104,172+y*104);g.beginPath();g.arc(0,0,9,0,Math.PI*2);g.fill();g.restore()});
    g.fillStyle='#f3edf7';g.fillRect(32,180,192,10);
    return c.toDataURL('image/png')}catch(e){return null}
}

/* ================= apariencia ================= */
function applyLook(){
  const st=S.cache['settings']||{},d=new Date(),h=d.getHours(),on=(k,def)=>st[k]===undefined?def:!!st[k];
  const tod=h>=4&&h<7?'dawn':h>=7&&h<17?'day':h>=17&&h<19?'dusk':'night';
  if(on('tod',true))document.body.dataset.tod=tod;else delete document.body.dataset.tod;
  const m=d.getMonth(),day=d.getDate(),xmas=(m===11)||(m===0&&day<=6);
  document.body.classList.toggle('xmas',on('season',true)&&xmas);
  document.body.classList.toggle('fui',on('focusUI',true));
  if(document.body.classList.contains('xmas')&&!document.querySelector('.snow')){for(let i=0;i<14;i++){const f=document.createElement('i');f.className='snow';f.style.left=(Math.random()*100)+'vw';f.style.animationDuration=(9+Math.random()*10)+'s';f.style.animationDelay=(-Math.random()*15)+'s';f.style.opacity=(.3+Math.random()*.5).toFixed(2);f.style.width=f.style.height=(3+Math.random()*4).toFixed(1)+'px';document.body.appendChild(f)}}
  if(!document.body.classList.contains('xmas'))document.querySelectorAll('.snow').forEach(x=>x.remove());
}
const sleepWarn=d=>{const now=d.getHours()*60+d.getMinutes(),early=now<180,ref=early?addDays(d,-1):d,bt=bedTime(ref),tw=plannedWake(early?d:addDays(d,1),{});
  const late=bt!=null&&(early||now>=bt+10)&&!!tw&&mins(tw)<=600;
  return late?'<section class="card ink"><div class="kicker">Hora de dormir</div><div class="now-t" style="font-size:24px">Ya pasó tu hora de dormir</div><p style="margin:6px 0 0">Mañana te levantas a las '+tw+'. Lo que no alcanzaste ya quedó registrado: cierra la app y descansa.</p></section>':''};

/* ================= descanso y deshacer ================= */
function startRest(sec,label){if(!sec)return;S.rest={end:Date.now()+sec*1000};$('#rest').classList.remove('hidden','go');$('#restL').textContent=label;tick();clearInterval(S.restT);S.restT=setInterval(tick,250)}
function tick(){if(!S.rest)return;const left=Math.ceil((S.rest.end-Date.now())/1000),el=$('#rest');
  if(left<=0){$('#restN').textContent='¡Ya!';el.classList.add('go');$('#restL').textContent='Siguiente serie';if(left<-20)stopRest();return}
  $('#restN').textContent=Math.floor(left/60)+':'+pad(left%60)}
function stopRest(){S.rest=null;clearInterval(S.restT);$('#rest').classList.add('hidden')}
function toast(text,undo){S.undo=undo;$('#toastT').textContent=text;$('#toast').classList.remove('hidden');$('#toast [data-act=undo]').classList.toggle('hidden',!undo);clearTimeout(S.undoT);S.undoT=setTimeout(()=>{$('#toast').classList.add('hidden');S.undo=null},6000)}
