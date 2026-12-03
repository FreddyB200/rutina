/* ================= ajustes, pomodoros y estimaciones ================= */
async function getSet(){const st=await load('settings');if(!st.focusMin)st.focusMin=50;if(!st.breakMin)st.breakMin=10;return st}
const fmtP=n=>{const v=Math.round(n*10)/10;return kg(v)+(v===1?' pomodoro':' pomodoros')};
const fmtPs=n=>kg(Math.round(n*10)/10)+' pom';
function estOf(x,fm){if(x.est!=null&&x.est!=='')return Number(x.est)||0;if(x.min)return Math.round(Number(x.min)/(fm||50)*2)/2;return 0}
const capP=(t,st)=>Math.round(capOf(t)/(st.focusMin+st.breakMin)*2)/2;
const safeUrl=u=>/^https:\/\/[^\s"'`$\\<>]+$/.test(String(u||''))?u:'';

/* ================= POMODORO ================= */
let actx=null;
function beepInit(){try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume()}catch(e){}}
function beep(n){try{if(!actx)return;for(let i=0;i<(n||2);i++){const o=actx.createOscillator(),g=actx.createGain();o.frequency.value=880;o.connect(g);g.connect(actx.destination);const t0=actx.currentTime+i*0.35;g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(0.25,t0+0.02);g.gain.exponentialRampToValueAtTime(0.0001,t0+0.28);o.start(t0);o.stop(t0+0.3)}}catch(e){}}
async function notify(body){const dk=S.desk;if(!dk||!dk.notification)return;try{if((await dk.permissions.state('notifications'))==='granted')await dk.notification.show({body:body.slice(0,300)})}catch(e){}}
const tActive=T=>T&&['focus','break','paused','done'].includes(T.state);
function tLeft(T){if(T.state==='paused')return Math.max(0,Math.round((T.remaining||0)/1000));return Math.max(0,Math.round((T.end-Date.now())/1000))}
async function startFocus(task){
  beepInit();const st=await getSet(),T=await load('timer');Object.keys(T).forEach(k=>delete T[k]);
  const now=Date.now();
  Object.assign(T,{state:'focus',sid:rid(),start:now,end:now+st.focusMin*60000,pausedMs:0,focusMin:st.focusMin,breakMin:st.breakMin,
    taskKey:task&&task.k||null,list:task&&task.l||null,taskId:task&&task.id||null,taskT:task&&task.t||'Foco libre'});
  save('timer');paintTimer();updateTray();
}
async function recordFocus(T,full){
  const endAt=full?T.end:Date.now(),minutes=Math.round((endAt-T.start-(T.pausedMs||0))/60000);
  if(minutes<1)return 0;
  const dk='day-'+ymd(new Date(T.start)),day=await load(dk);day.pomos=day.pomos||[];
  if(day.pomos.some(p=>p.sid===T.sid))return minutes;
  const frac=full?1:Math.round(minutes/T.focusMin*10)/10;
  day.pomos.push({sid:T.sid,start:new Date(T.start).toISOString(),min:minutes,full:!!full,p:frac,taskId:T.taskId,t:T.taskT,list:T.list});
  if(T.taskKey){const d2=T.taskKey===dk?day:await load(T.taskKey),x=findItem(d2,T.list,T.taskId);if(x){x.pomos=Math.round(((x.pomos||0)+frac)*10)/10;if(T.taskKey!==dk)save(T.taskKey)}}
  save(dk);return minutes;
}
let tBusy=false,lastTray=0;
async function timerTick(){
  if(tBusy||!S.ready)return;const T=S.cache['timer'];if(!tActive(T)||T.src==='screenink'){paintTimer();return}
  tBusy=true;
  try{
    if(T.state==='focus'&&Date.now()>=T.end){
      await recordFocus(T,true);T.state='break';T.end=T.end+T.breakMin*60000;
      if(Date.now()>=T.end)T.state='done';
      save('timer');beep(3);if(((S.cache.settings||{}).nPomo)!==false)notify('Terminó el foco en "'+T.taskT+'". Descanso de '+T.breakMin+' min: levántate, agua, mira lejos.');if(route()==='hoy')render();
    }else if(T.state==='break'&&Date.now()>=T.end){
      T.state='done';save('timer');beep(2);if(((S.cache.settings||{}).nPomo)!==false)notify('Descanso terminado. ¿Otro pomodoro en "'+T.taskT+'"?');
    }
    paintTimer();
    if(Date.now()-lastTray>15000){lastTray=Date.now();updateTray()}
  }finally{tBusy=false}
}
function paintTimer(){
  const el=$('#timer'),T=S.cache['timer'];
  document.body.classList.toggle('ton',tActive(T));
  if(!tActive(T)){el.classList.add('hidden');document.body.classList.remove('focusing');return}
  const left=tLeft(T),mm=Math.floor(left/60)+':'+pad(left%60);
  el.classList.remove('hidden');el.classList.toggle('brk',T.state==='break');el.classList.toggle('done',T.state==='done');
  let html;
  if(T.state==='done')html='<span class="tl"><b>Descanso terminado</b><small>'+esc(T.taskT)+'</small></span><button class="btn sm" data-act="tnext">Otro pomodoro</button><button class="btn sm" data-act="tclose">Cerrar</button>';
  else html='<span class="num">'+mm+'</span><span class="tl"><b>'+(T.state==='break'?'Descanso':T.state==='paused'?'En pausa':'Foco')+(T.src==='screenink'?' · ScreenInk':'')+'</b><small>'+esc(T.taskT)+'</small></span>'+
    (T.state==='focus'?'<button class="btn sm" data-act="tpause">Pausa</button>':T.state==='paused'?'<button class="btn sm" data-act="tresume">Seguir</button>':'<button class="btn sm" data-act="tskip">Saltar</button>')+
    (T.state!=='break'?'<button class="btn sm" data-act="tstop">Terminar</button>':'');
  document.body.classList.toggle('focusing',T.state==='focus');
  const inn=el.querySelector('.in');if(inn.dataset.h!==html){inn.innerHTML=html;inn.dataset.h=html}
  else{const n=inn.querySelector('.num');if(n)n.textContent=mm}
  const fb=$('#fbig');if(fb)fb.textContent=mm;
  if(T.state!=='done'){const n=inn.querySelector('.num');if(n)n.textContent=mm}
}
async function timerAction(a){
  const T=await load('timer');
  if(T.src==='screenink'){const map={tpause:'pause',tresume:'resume',tstop:'stop',tskip:'skip',tclose:null,tnext:'start'};const act=map[a];
    if(a==='tclose'){Object.keys(T).forEach(k=>delete T[k]);T.state=null;save('timer');paintTimer();return}
    const task=a==='tnext'&&T.task?(()=>{const pr=String(T.task).split('|');return pr.length===3?{k:pr[0],l:pr[1],id:pr[2],t:T.taskT}:null})():null;
    if(await siReady()){if(act==='start')await siStart(task);else await S.desk.fs.writeFile(SI_DIR+'/command.json',JSON.stringify({id:rid()+'-'+Date.now(),action:act}),'utf8');setTimeout(()=>siPoll().catch(()=>{}),400)}
    else await relay(act,task);return}
  if(a==='tpause'&&T.state==='focus'){T.state='paused';T.remaining=T.end-Date.now();T.pausedAt=Date.now()}
  else if(a==='tresume'&&T.state==='paused'){T.state='focus';T.end=Date.now()+T.remaining;T.pausedMs=(T.pausedMs||0)+(Date.now()-T.pausedAt);delete T.remaining;delete T.pausedAt}
  else if(a==='tstop'){if(T.state==='focus'||T.state==='paused'){if(T.state==='paused'){T.pausedMs=(T.pausedMs||0)+(Date.now()-T.pausedAt)}const m=await recordFocus(T,false);toast(m?'Guardados '+m+' min de foco':'Pomodoro cancelado',null)}Object.keys(T).forEach(k=>delete T[k]);T.state=null}
  else if(a==='tskip'||a==='tclose'){Object.keys(T).forEach(k=>delete T[k]);T.state=null}
  else if(a==='tnext'){const task={k:T.taskKey,l:T.list,id:T.taskId,t:T.taskT};await startFocus(T.taskId?task:null);render();return}
  save('timer');paintTimer();updateTray();render();
}
