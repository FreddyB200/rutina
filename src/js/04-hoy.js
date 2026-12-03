/* ---------- HOY ---------- */
async function vHoy(d){
  const key='day-'+ymd(d),day=await load(key);day.habits=day.habits||{};
  const p=day.plan?ensurePlan(day):null;
  const {cur,now,b}=nowBlock(d,day);
  const keys=habitKeys(d,day),hdone=keys.filter(k=>day.habits[k]).length,hlate=keys.filter(k=>day.habits[k]==='late').length;
  const items=realItems(p),tdone=items.filter(x=>x.done).length;
  const wi=weekInfo(weekNo(d)),water=day.water||0,pm=day.pomos||[],fp=pm.reduce((a,x)=>a+(x.p||0),0),sh=sleepHours(day.sleep);
  let h=localWarn()+briefCard()+specialBanner(day,d)+(day.rescue&&day.rescue.on?'':wakeCard(d,day));
  // marcador
  h+='<section class="card"><div class="row" style="align-items:flex-end;gap:18px"><div><div class="big">'+tdone+'<span style="font-size:.45em;font-weight:700"> / '+items.length+'</span></div><div class="note">tareas</div></div>'+
    '<div><div class="big">'+hdone+'<span style="font-size:.45em;font-weight:700"> / '+keys.length+'</span></div><div class="note">hábitos'+(hlate?' · '+hlate+' tarde':'')+'</div></div>'+
    '<div><div class="big">'+kg(fp)+'</div><div class="note">pomodoros</div></div><div class="sp"></div>'+
    '<div style="text-align:right"><div class="note">Agua · meta 10</div><div class="row" style="justify-content:flex-end;margin-top:4px;flex-wrap:nowrap"><button class="step" data-act="w" data-d="-1" aria-label="Quitar un vaso">−</button><span class="num" style="font-size:24px;font-weight:800;min-width:30px;text-align:center">'+water+'</span><button class="step" data-act="w" data-d="1" aria-label="Sumar un vaso">+</button></div></div></div>'+
    '<div class="meter"><i style="width:'+(keys.length?Math.round(hdone/keys.length*100):0)+'%"></i></div>'+
    '<div class="note" style="margin-top:8px">Entreno esta semana: '+esc(wi.txt)+'.'+(toHM((day.sleep||{}).wake)?' Sueño: '+(sh!=null?kg(sh)+' h ':'')+'('+esc(toHM(day.sleep.bed)||'?')+' → '+esc(day.sleep.wake)+') <button class="linkbtn" data-act="wedit">editar</button>':'')+'</div></section>';
  // rutina del día con notas
  {const doneN=b.filter(x=>mins(x[1])<=now).length,lost=day.lost||{};
   h+='<section class="card"><details'+(S.openDay!==false?' open':'')+' id="dayDet"><summary><b>Rutina de hoy</b> <span class="note" style="font-weight:400">· '+doneN+' de '+b.length+' bloques pasados · toca "Nota" para contar qué pasó</span></summary><ul class="tt" style="margin-top:8px">'+b.map(x=>{
    const cls=x===cur?'now':(mins(x[1])<=now?'past':'next'),hv=x[4]?day.habits[x[4]]:null;
    const btn=x[4]?'<button class="ck'+(hv==='late'?' late':'')+'" data-act="hb" data-k="'+x[4]+'" aria-pressed="'+(!!hv)+'" aria-label="Marcar '+esc(x[2])+'">'+CHECK+'</button>':'<span></span>';
    const tag=x[4]&&hv==='late'?'Hecho tarde · ':x[4]&&lost[x[4]]&&!hv?'No hecho · ':x===cur?'Ahora · ':cls==='past'?(x[4]?(hv?'Hecho · ':'Pasó sin marcar · '):'Pasó · '):'Falta · ';
    return '<li class="'+cls+'"><span class="time">'+x[0]+'</span><span class="lbl">'+esc(x[2])+'<span class="cat">'+tag+CAT[x[3]]+' · hasta '+x[1]+' · <button class="linkbtn" data-act="bnote" data-s="'+x[0]+'">'+(S.noteOpen===x[0]?'Cerrar nota':'Nota')+'</button></span>'+blockNoteHtml(day,x)+'</span>'+btn+'</li>';
   }).join('')+'</ul><p class="note" style="margin:6px 0 0">Si lo marcas más de 30 min después de su hora, queda como <b>hecho tarde</b> (borde punteado). Lo que no se hizo, mejor déjalo sin marcar.</p></details></section>'}
  // checklist completo (incluye la rana)
  S.agTimes={};try{if(p){const ag=agendaFor(d,p,locksOf(await load('locks'),d),await getSet());S.agPast={};ag.ev.forEach(v=>{if(v.k==='task'){S.agTimes[v.x.id]=fromM(v.s);if(v.e<=now)S.agPast[v.x.id]=1}});ag.over.forEach(x=>{S.agTimes[x.id]='sin hueco'})}}catch(e){}
  h+='<section class="card"><div class="row"><h2 style="margin:0">Tareas de hoy</h2><span class="sp"></span>'+(items.length?'<a class="btn sm ghost" href="#agenda">Agenda</a><a class="btn sm ghost" href="#plan">Editar plan</a>':'')+'</div><div style="height:8px"></div>';
  if(items.length){
    LISTS.forEach(([k,t])=>{const arr=(p[k]||[]).filter(x=>x.t&&x.t.trim());if(!arr.length)return;
      h+='<div class="lh">'+t+'</div><ul class="todo">'+arr.map(x=>todoRow(key,k,x)).join('')+'</ul>'});
  }else h+='<p class="note" style="margin:0 0 10px">No hay plan para hoy. Anota tu rana y 1 o 2 prioridades, o agrega lo que vaya surgiendo.</p>'+(d.getDay()>=1&&d.getDay()<=5?'<a class="btn pri" href="#plan" style="margin-bottom:10px">Hacer el plan</a>':'');
  h+='<div class="row" style="margin-top:10px;flex-wrap:nowrap"><input id="quick" placeholder="Algo que surgió hoy…" aria-label="Nueva tarea"><button class="btn" data-act="quick">Agregar</button></div></section>';
  // para tener en cuenta
  {const box=await load('inbox'),today=ymd(d),rec=(box.items||[]).filter(x=>x.kind==='rec'&&(!x.desde||x.desde<=ymd(addDays(d,2))));
   if(rec.length){const act=rec.filter(x=>x.desde&&x.desde<=today);
    h+='<section class="card"><details'+(act.length?' open':'')+'><summary>Para tener en cuenta ('+rec.length+')</summary><ul style="margin:8px 0 0;padding-left:18px">'+rec.slice(0,12).map(x=>'<li style="margin:4px 0">'+esc(x.t)+(x.desde?' <span class="note">· '+(x.desde<=today?'ya aplica':'desde '+esc(fechaC(parseD(x.desde))))+'</span>':'')+mailA(x)+'</li>').join('')+'</ul><a class="btn sm ghost" href="#bandeja" style="margin-top:8px">Ver en la bandeja</a></details></section>'}}
  // mañana
  if(now>=mins('17:00')){const tk='day-'+ymd(addDays(d,1)),tm=await load(tk),tp=tm.plan,ti=realItems(tp),tf=frogOf(tp);
    h+='<section class="card"><div class="row"><h3>Mañana'+(tm.special&&tm.special.blocks?' · rutina provisional':'')+'</h3><span class="sp"></span><a class="btn sm" href="#plan">'+(ti.length?'Ver plan':'Planear')+'</a></div><p style="margin:8px 0 0">'+(ti.length?ti.length+(ti.length===1?' tarea lista':' tareas listas')+(tf?' · rana: '+esc(tf.t):' · sin rana elegida'):'Todavía no has planeado mañana. Hazlo antes de las 19:00.')+'</p></section>'}
  h+=closeCard(d,key,day,p);
  V.innerHTML=h;
}
function todoRow(key,k,x){const s=stOf(x);
  return '<li class="'+s+'"><button class="ck" data-act="td" data-k="'+key+'" data-l="'+k+'" data-id="'+esc(x.id)+'" aria-pressed="'+(!!x.done)+'" aria-label="Marcar '+esc(x.t)+'">'+CHECK+'</button><span class="tx">'+(x.frog?'<span class="tag frog">Rana</span> ':'')+'<span>'+esc(x.t)+'</span>'+
    ((x.est||x.min||x.pomos)?' <span class="note">· '+(x.pomos?kg(x.pomos)+' de ':'')+fmtPs(estOf(x,(S.cache.settings||{}).focusMin||50))+'</span>':'')+(x.impact==='alto'?' <span class="tag imp">Impacto alto</span>':'')+(x.carried?' <span class="tag">Arrastrada ×'+x.carried+'</span>':'')+(x.extra?' <span class="note">· surgió hoy</span>':'')+(s==='open'&&S.agTimes&&S.agTimes[x.id]?' <span class="note">· '+(S.agPast&&S.agPast[x.id]?'era a las ':'')+esc(S.agTimes[x.id])+'</span>':'')+
    (s==='done'&&x.doneAt?' <span class="note">· '+hhmm(new Date(x.doneAt))+'</span>':'')+(s==='moved'||s==='dropped'?' <span class="st '+(s==='moved'?'moved':'')+'">'+ST_TXT[s]+'</span>':'')+(x.why?' <span class="note">· '+esc(x.why)+'</span>':'')+(x.agent?' <span class="tag">Agente</span>':'')+mailA(x)+(x.agent&&s==='open'?' <button class="linkbtn note" data-act="brief" data-k="'+key+'" data-l="'+k+'" data-id="'+esc(x.id)+'">Preparar encargo</button>':'')+'</span>'+
    (s==='open'?'<button class="go-btn" data-act="focus" data-k="'+key+'" data-l="'+k+'" data-id="'+esc(x.id)+'" aria-label="Empezar pomodoro en '+esc(x.t)+'">Foco</button>':'')+'<button class="x" data-act="del" data-k="'+key+'" data-l="'+k+'" data-id="'+esc(x.id)+'" aria-label="Borrar '+esc(x.t)+'">×</button></li>'}
function closeCard(d,key,day,p){
  const rv=day.review,dr=day.reviewDraft||{},late=d.getHours()>=17;
  if(rv&&rv.closedAt){
    const st=dayStats(ymd(d),day),co=S.cache['coach']||{};
    return '<section class="card"><div class="row"><h2 style="margin:0">Día cerrado</h2><span class="sp"></span><button class="btn sm ghost" data-act="reopen">Editar</button></div>'+
      '<p style="margin:8px 0 0">Tareas: '+st.c.done+' hechas, '+st.c.moved+' movidas, '+st.c.dropped+' descartadas, '+st.c.open+' no hechas. Hábitos: '+st.hd+' de '+st.ks.length+'. '+(st.frog?(st.frog.done?'Rana tragada.':'Rana sin hacer.'):'')+'</p>'+
      '<p class="note" style="margin:6px 0 0">Energía '+(en10(rv)!=null?en10(rv)+'/10':'–')+' · Sueño '+(rv.sleep!=null&&rv.sleep!==''?kg(rv.sleep)+' h':'–')+'</p>'+
      (rv.learn?'<p style="margin:8px 0 0"><b>Aprendizaje:</b> '+esc(rv.learn)+'</p>':'')+(rv.improve?'<p style="margin:4px 0 0"><b>Mañana mejoro:</b> '+esc(rv.improve)+'</p>':'')+
      (S.coachBusy?'<p class="note" style="margin:10px 0 0">Tu coach está aprendiendo de este día…</p>':(co.next&&co.next.from===ymd(d)?'<div class="card warn" style="margin:12px 0 0"><div class="kicker" style="color:var(--gold)">Tu coach para mañana</div><p style="margin:4px 0 0">'+esc(co.next.msg||'')+'</p></div>':''))+'</section>';
  }
  const pend=realItems(p).filter(x=>stOf(x)==='open');
  const missH=habitKeys(d,day).filter(k=>!(day.habits||{})[k]).map(k=>HAB[k]||k);
  const days=Array.from({length:6},(_,i)=>addDays(d,i+2));
  let h='<section class="card'+(late?' hero':'')+'" id="cierre"><h2>Cerrar el día y reflexionar</h2><p class="note" style="margin:0 0 6px">Cinco minutos en el bloque admin. Queda en el historial, alimenta el análisis y le enseña a tu coach.</p>';
  if(pend.length)h+='<div class="lh">1 · Decide qué pasa con lo pendiente ('+pend.length+')</div><ul class="pend">'+pend.map(x=>{
    const open=S.pickDay===x.id;
    return '<li><span>'+(x.frog?'<span class="tag frog">Rana</span> ':'')+esc(x.t)+(x.carried?' <span class="tag">Arrastrada ×'+x.carried+'</span>':'')+'</span>'+
    '<div class="row" style="gap:6px;flex:1 1 100%"><button class="btn sm" data-act="mv" data-l="'+x.list+'" data-id="'+esc(x.id)+'">Mañana</button><button class="btn sm" data-act="pickday" data-id="'+esc(x.id)+'" aria-expanded="'+open+'">Otro día</button><button class="btn sm" data-act="toinbox" data-l="'+x.list+'" data-id="'+esc(x.id)+'">A la bandeja</button><button class="btn sm ghost" data-act="drop" data-l="'+x.list+'" data-id="'+esc(x.id)+'">Descartar</button></div>'+
    (open?'<div class="row" style="gap:6px;flex:1 1 100%">'+days.map(dd=>'<button class="go-btn" data-act="mvday" data-l="'+x.list+'" data-id="'+esc(x.id)+'" data-to="'+ymd(dd)+'">'+DIAS[dd.getDay()].slice(0,3)+' '+dd.getDate()+'</button>').join('')+'</div>':'')+'</li>'}).join('')+'</ul><p class="note" style="margin:0 0 8px">"A la bandeja" es para lo que harás en algún momento de la semana, sin día fijo. Cada postergación queda registrada para el análisis.</p>';
  if(missH.length)h+='<div class="lh">Hábitos sin marcar</div><p class="note" style="margin:2px 0 6px">'+missH.map(esc).join(' · ')+'</p>';
  h+='<div class="lh">2 · ¿Cómo estuvo tu energía hoy? (1 a 10)</div><div class="seg ten" style="margin:6px 0 4px">'+[1,2,3,4,5,6,7,8,9,10].map(n=>'<button data-act="en" data-d="'+n+'" aria-pressed="'+(dr.energy===n)+'">'+n+'</button>').join('')+'</div>'+
     '<label class="f" for="r_sleep">Horas dormidas anoche</label><input id="r_sleep" data-rv="sleep" type="number" inputmode="decimal" step="0.5" min="0" max="14" value="'+esc(dr.sleep??'')+'" style="max-width:120px">'+
     '<div class="lh" style="margin-top:14px">3 · Reflexión</div>'+
     '<label class="f" for="r_good">Qué salió bien</label><textarea id="r_good" data-rv="good" style="min-height:64px">'+esc(dr.good||dr.note||'')+'</textarea>'+
     '<label class="f" for="r_bad">Qué no salió o en qué fallé <span>· sin juzgarte, solo el hecho</span></label><textarea id="r_bad" data-rv="bad" style="min-height:64px">'+esc(dr.bad||'')+'</textarea>'+
     '<label class="f" for="r_learn">Qué aprendí</label><textarea id="r_learn" data-rv="learn" style="min-height:64px">'+esc(dr.learn||'')+'</textarea>'+
     '<label class="f" for="r_imp">Mañana voy a mejorar…</label><input id="r_imp" data-rv="improve" value="'+esc(dr.improve||'')+'" placeholder="Una acción concreta">'+
     '<button class="btn pri" style="width:100%;margin-top:14px" data-act="close">Cerrar el día</button></section>';
  return h;
}
