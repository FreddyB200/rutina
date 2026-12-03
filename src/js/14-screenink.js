/* ================= ScreenInk (app de Mac) ================= */
const SI_DIR='~/Library/Application Support/ScreenInk';
async function siReady(){const st=await getSet();if(!st.useSI||!S.desk||!S.desk.fs)return false;try{return(await S.desk.permissions.state('full-access'))==='granted'}catch(e){return false}}
async function siDiag(){
  const o={mac:!!(S.desk&&S.desk.fs),perm:'?',file:false,running:null,updated:'',err:''};if(!o.mac)return o;
  try{o.perm=await S.desk.permissions.state('full-access')}catch(e){o.perm='error'}
  if(o.perm==='granted'){try{const j=JSON.parse(await S.desk.fs.readFile(SI_DIR+'/status.json','utf8'));o.file=true;o.running=!!j.running;o.updated=j.updated||'';o.tag=j.tag||''}catch(e){o.err=String(e&&e.message||e).slice(0,120)}
    try{const c=JSON.parse(await S.desk.fs.readFile(SI_DIR+'/command.json','utf8'));o.lastCmd=c.action+' · '+(c.tag||'')+' · '+String(c.id||'').split('-').pop()}catch(e){}}
  return o}
async function siStart(task){
  const st=await getSet();
  const cmd={autoStart:!!st.siAuto,id:rid()+'-'+Date.now(),action:'start',tag:task?String(task.t).slice(0,80):'Foco libre',task:task?task.k+'|'+task.l+'|'+task.id:null,focusMin:st.focusMin,breakMin:st.breakMin};
  await S.desk.fs.mkdir(SI_DIR,{recursive:true});await S.desk.fs.writeFile(SI_DIR+'/command.json',JSON.stringify(cmd),'utf8');
}
let siHistAt=0;
const relayOn=()=>{const st=S.cache['settings']||{};return !!st.useSI&&!(S.desk&&S.desk.fs)};
async function siPoll(){
  if(!(await siReady()))return;
  let stt=null;try{stt=JSON.parse(await S.desk.fs.readFile(SI_DIR+'/status.json','utf8'))}catch(e){}
  S.siStatus=stt;
  // ScreenInk borra la tarea al terminar un foco. Si el siguiente foco arranca solo con el mismo tema, le devolvemos la tarea (si sigue abierta).
  try{if(stt){if(stt.task){S.siLastTask={tag:stt.tag,task:stt.task};S.siReatt=false}
    else if(stt.running&&stt.phase==='focus'&&S.siLastTask&&S.siLastTask.tag===stt.tag&&!S.siReatt){S.siReatt=true;
      const pr=String(S.siLastTask.task).split('|');let open=false;if(pr.length===3&&/^day-\d{4}-\d{2}-\d{2}$/.test(pr[0])){const x=findItem(await load(pr[0]),pr[1],pr[2]);open=!!x&&stOf(x)==='open'}
      if(open)await S.desk.fs.writeFile(SI_DIR+'/command.json',JSON.stringify({id:rid()+'-'+Date.now(),action:'tag',tag:stt.tag,task:S.siLastTask.task}),'utf8')}
    else if(stt.phase!=='focus')S.siReatt=false}}catch(e){}
  // órdenes que llegan desde el celular u otro dispositivo
  try{if(S.db){const f=await S.db.doc(S.base+'/relay').get(),fd=f.exists?f.data():{};
    if(fd.cmd&&fd.cmd.id&&fd.cmd.id!==fd.done){const c=fd.cmd;
      if(c.action==='start')await siStart(c.task?{k:c.task.k,l:c.task.l,id:c.task.id,t:c.task.t}:null);
      else{await S.desk.fs.writeFile(SI_DIR+'/command.json',JSON.stringify({id:rid()+'-'+Date.now(),action:c.action}),'utf8')}
      await S.db.doc(S.base+'/relay').set({cmd:c,done:c.id});delete S.cache['relay']}}}catch(e){}
  // espejo del estado de ScreenInk en tu cuenta
  if(stt){const T=await load('timer'),now=Date.now(),st=await getSet();let n=null;
    if(stt.running)n={state:stt.phase==='focus'?'focus':'break',end:now+(stt.left||0)*1000};
    else if(stt.phase==='focus'&&(stt.left||0)>0&&(stt.left||0)<(stt.focusMin||st.focusMin)*60-2)n={state:'paused',remaining:(stt.left||0)*1000};
    const same=n?(T.src==='screenink'&&T.state===n.state&&T.taskT===(stt.tag||'Foco')&&(n.end?Math.abs((T.end||0)-n.end)<6000:Math.abs((T.remaining||0)-n.remaining)<6000)):(!tActive(T)||T.src!=='screenink');
    if(!same){Object.keys(T).forEach(k=>delete T[k]);
      if(n)Object.assign(T,n,{src:'screenink',taskT:stt.tag||'Foco',task:stt.task||null,focusMin:stt.focusMin,breakMin:stt.breakMin});else T.state=null;
      save('timer');paintTimer();updateTray()}}
  if(Date.now()-siHistAt<20000)return;siHistAt=Date.now();
  const st=await getSet();let recs;try{recs=JSON.parse(await S.desk.fs.readFile(SI_DIR+'/history.json','utf8'))}catch(e){return}
  if(!Array.isArray(recs))return;
  const since=st.siSince||'9999';const changed={};
  for(const r of recs){
    if(!r||typeof r.end!=='string'||r.end<since)continue;
    const endD=new Date(r.end);if(isNaN(endD))continue;
    const sid='si:'+r.end,dk='day-'+ymd(endD),day=await load(dk);day.pomos=day.pomos||[];
    if(day.pomos.some(x=>x.sid===sid))continue;
    let taskKey=null,list=null,taskId=null;
    if(typeof r.task==='string'){const pr=r.task.split('|');if(pr.length===3)[taskKey,list,taskId]=pr}
    const m=Number(r.minutes)||0,frac=r.completed?1:Math.round(m/st.focusMin*10)/10;
    day.pomos.push({sid,start:new Date(endD-m*60000).toISOString(),min:Math.round(m),full:!!r.completed,p:frac,taskId,t:String(r.tag||'ScreenInk').slice(0,120),list,src:'screenink'});changed[dk]=1;
    if(taskKey&&/^day-\d{4}-\d{2}-\d{2}$/.test(taskKey)&&['manana','tarde','admin'].includes(list)){const d2=await load(taskKey),x=findItem(d2,list,taskId);if(x){x.pomos=Math.round(((x.pomos||0)+frac)*10)/10;changed[taskKey]=1}}
  }
  Object.keys(changed).forEach(k=>save(k));
  if(Object.keys(changed).length&&['hoy','ahora'].includes(route()))render();
}
async function relay(action,task){
  const R=await load('relay');R.cmd={id:rid()+'-'+Date.now(),action,task:task||null};save('relay');
  toast(action==='start'?'Se inicia en ScreenInk de tu Mac':'Enviado a ScreenInk de tu Mac',null);
}
async function syncTimerDoc(){
  if(!S.db||S.timers['timer']||S.writing['timer']||document.visibilityState!=='visible')return;
  try{const f=await S.db.doc(S.base+'/timer').get();const nd=f.exists?clone(f.data()):{};const T=await load('timer');
    if(JSON.stringify(nd)!==JSON.stringify(T)){Object.keys(T).forEach(k=>delete T[k]);Object.assign(T,nd);paintTimer();if(route()==='hoy'&&!document.activeElement.closest('input,textarea'))render()}}catch(e){}
}
async function importNotes(){
  const msg=$('#notemsg'),base=await vaultReady();if(!base){if(msg)msg.textContent='Conecta el vault primero (Análisis → App de Mac).';return}
  const box=await load('inbox');box.items=box.items||[];box.imported=box.imported||[];let n=0;
  try{const ents=(await S.desk.fs.readdir(base+'/Inbox')).filter(e=>e.isFile&&e.name.endsWith('.md'));
    for(const e of ents){if(box.imported.includes(e.name))continue;const txt=stripFM(await S.desk.fs.readFile(base+'/Inbox/'+e.name,'utf8'));const t=txt.split('\n').map(x=>x.trim()).filter(Boolean).join(' · ').slice(0,300);
      box.imported.push(e.name);if(t){box.items.unshift({id:rid(),t,addedAt:new Date().toISOString(),src:'nota rápida'});n++}}
  }catch(err){if(msg)msg.textContent='No encontré la carpeta Inbox de tu vault todavía.';return}
  box.imported=box.imported.slice(-500);save('inbox');render();toast(n?n+(n===1?' nota traída':' notas traídas')+' de ScreenInk':'No hay notas nuevas',null);
}
