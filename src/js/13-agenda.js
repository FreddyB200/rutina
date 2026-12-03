/* ================= AGENDA (bloques de tiempo) ================= */
const fromM=m=>pad(Math.floor(m/60))+':'+pad(m%60);
const locksOf=(L,t)=>((L&&L.items)||[]).filter(x=>x&&x.s&&x.e&&x.s<x.e&&(x.date?x.date===ymd(t):(x.days||[]).includes(t.getDay())));
function taskDur(x,st,list){const e=estOf(x,st.focusMin);if(!e)return list==='admin'?15:25;return Math.max(15,Math.round(e*st.focusMin+Math.max(0,Math.ceil(e)-1)*st.breakMin))}
function freeGaps(win,busy){
  const bs=busy.map(b=>[Math.max(b[0],win[0]),Math.min(b[1],win[1])]).filter(b=>b[1]>b[0]).sort((a,c)=>a[0]-c[0]);
  const out=[];let c=win[0];for(const b of bs){if(b[0]>c)out.push([c,b[0]]);c=Math.max(c,b[1])}if(c<win[1])out.push([c,win[1]]);return out;
}
function agendaFor(t,p,locks,st,doc){
  const bl=blocksFor(t,doc),ev=[],over=[];
  const workB=bl.find(x=>x[3]==='work'&&mins(x[1])-mins(x[0])>=240);
  const win=workB?[mins(workB[0]),mins(workB[1])]:[mins('09:00'),mins('18:00')];
  bl.forEach(x=>{if(x===workB||x[3]==='focus'||x[3]==='admin')return;ev.push({s:mins(x[0]),e:mins(x[1]),t:x[2],k:'rut'})});
  locks.forEach(l=>ev.push({s:mins(l.s),e:mins(l.e),t:l.t,k:'lock',id:l.id}));
  const from=p&&p.agFrom&&p.agFrom.d===ymd(t)?mins(p.agFrom.at):0;
  const items=p?LISTS.flatMap(([k])=>(p[k]||[]).filter(x=>x&&x.t&&x.t.trim()&&(stOf(x)==='open'||x.done)).map(x=>Object.assign({list:k},x))):[];
  const start=(c,x)=>x.done?c:Math.max(c,from);
  // deep focus: la rana primero
  const dfs=bl.filter(x=>x[3]==='focus').map(x=>({s:mins(x[0]),e:mins(x[1]),c:mins(x[0]),key:x[4],n:0,t:x[2]}));
  const man=items.filter(x=>x.list==='manana').sort((a,c)=>(c.frog?1:0)-(a.frog?1:0)),spill=[];
  for(const x of man){const du=taskDur(x,st,'manana');let ok=false;
    for(const f of dfs){const s=start(f.c,x),room=f.e-s;if(room>=Math.min(du,f.e-f.s)&&room>=15){const e=Math.min(f.e,s+du);ev.push({s,e,k:'task',x,blk:f.key});f.c=Math.min(f.e,e+st.breakMin);f.n++;ok=true;break}}
    if(!ok)spill.push(x)}
  dfs.forEach(f=>{const s=Math.max(f.c,from);if(f.e-s>=20)ev.push({s,e:f.e,k:f.key==='df2'?'eng':'free',t:f.key==='df2'?(f.n?f.t+' (lo que queda)':f.t):'Deep focus libre'})});
  // admin
  const ab=bl.find(x=>x[3]==='admin'),adm=items.filter(x=>x.list==='admin'),admSpill=[];
  if(ab){let c=mins(ab[0]);const e0=mins(ab[1]);ev.push({s:c,e:e0,k:'hdr',t:ab[2]});
    for(const x of adm){const du=taskDur(x,st,'admin'),s=start(c,x);if(s+du<=e0){ev.push({s,e:s+du,k:'task',x,blk:'admin'});c=s+du}else admSpill.push(x)}}
  else admSpill.push(...adm);
  // huecos del trabajo
  const busy=ev.filter(x=>x.k==='rut'||x.k==='lock').map(x=>[x.s,x.e]);
  const gaps=freeGaps(win,busy).map(g=>({s:g[0],e:g[1],c:g[0]}));
  for(const x of [...spill,...items.filter(y=>y.list==='tarde'),...admSpill]){const du=taskDur(x,st,x.list);
    const g=gaps.find(g=>g.e-start(g.c,x)>=du);if(g){const s=start(g.c,x);ev.push({s,e:s+du,k:'task',x,blk:'work'});g.c=s+du+5}else if(!x.done)over.push(x)}
  let freeMin=0;
  gaps.forEach(g=>{const s=Math.max(g.c,from);if(g.e-s>=15){ev.push({s,e:g.e,k:'free',t:'Libre'});freeMin+=g.e-s}});
  ev.sort((a,c)=>a.s-c.s||(a.k==='hdr'?-1:c.k==='hdr'?1:0));
  return{ev,over,win,freeMin};
}
async function vAgenda(d){
  if(!S.agFor)S.agFor=d.getHours()>=19?'next':'today';
  const t=S.agFor==='next'?addDays(d,1):d,key='day-'+ymd(t),day=await load(key),p=day.plan?ensurePlan(day):null,st=await getSet(),L=await load('locks');
  const ag=agendaFor(t,p,locksOf(L,t),st),isToday=S.agFor==='today',now=d.getHours()*60+d.getMinutes(),full=!!S.agFull;
  let h=localWarn()+'<section class="card"><div class="seg"><button data-act="agday" data-d="today" aria-pressed="'+isToday+'">Hoy · '+fechaC(d)+'</button><button data-act="agday" data-d="next" aria-pressed="'+(!isToday)+'">Mañana · '+fechaC(addDays(d,1))+'</button></div>'+
    '<p class="note" style="margin:8px 0 0">Tu plan puesto en horas. La rana va al deep focus; lo de la tarde, en los huecos que dejan tu rutina y tus <b>bloques fijos</b>; lo de admin, en su bloque. Cambia el orden o los pomodoros en Plan y esto se recalcula.</p></section>';
  if(!p||!realItems(p).length)h+='<section class="card warn"><p style="margin:0">No hay plan para '+(isToday?'hoy':'mañana')+'. <a href="#plan">Prepáralo en Plan</a> o agenda pendientes desde la Bandeja.</p></section>';
  const late=isToday&&!(p&&p.agFrom&&p.agFrom.d===ymd(t))?ag.ev.filter(v=>v.k==='task'&&!v.x.done&&v.e<=now):[];
  if(late.length)h+='<section class="card warn"><div class="row"><span class="sp">Se te pasó la hora de <b>'+late.length+'</b> '+(late.length===1?'tarea':'tareas')+'. ¿Las acomodo en lo que queda del día?</span><button class="btn sm pri" data-act="agfrom" data-k="'+key+'" data-v="1">Reacomodar</button></div></section>';
  h+='<section class="card"><div class="row" style="margin-bottom:6px"><h2 style="margin:0">'+(isToday?'Hoy':'Mañana')+'</h2><span class="sp"></span><span class="note">'+ag.freeMin+' min libres en el trabajo</span></div><ol class="tl">';
  const fixed=['rut','hdr'];
  ag.ev.forEach(v=>{
    if(v.k==='rut'&&!full&&(v.e<=ag.win[0]-15||v.s>=ag.win[1]+60))return;
    const past=isToday&&v.e<=now,cur=isToday&&v.s<=now&&now<v.e;
    const cls='k-'+v.k+(past?' past':'')+(cur?' cur':'')+(v.x&&v.x.done?' done':'');
    const lbl={rut:'Rutina',lock:'Fijo',task:'Tarea',free:'Libre',eng:'Deep focus 2',hdr:'Bloque'}[v.k];
    let body;
    if(v.k==='task'){const x=v.x;body='<span class="row" style="flex-wrap:nowrap;align-items:flex-start;gap:8px"><button class="ck" data-act="td" data-k="'+key+'" data-l="'+x.list+'" data-id="'+esc(x.id)+'" aria-pressed="'+(!!x.done)+'" aria-label="Marcar '+esc(x.t)+'">'+CHECK+'</button><span class="sp"><span class="tx">'+(x.frog?'<span class="tag frog">Rana</span> ':'')+esc(x.t)+'</span>'+mailA(x)+'<br><span class="note">'+esc((estOf(x,st.focusMin)?fmtPs(estOf(x,st.focusMin)):'sin estimar, '+(v.e-v.s)+' min')+' · '+({df1:'deep focus 1',df2:'deep focus 2',admin:'bloque admin',work:'hueco del trabajo'})[v.blk]+(x.cat?' · '+x.cat:''))+'</span></span></span>'}
    else body='<span class="kk">'+lbl+'</span> '+esc(v.t)+(v.k==='free'?' · '+(v.e-v.s)+' min':'');
    h+='<li class="'+cls+'"><span class="tm">'+fromM(v.s)+(v.k==='hdr'?'':'–'+fromM(v.e))+'</span><span class="bd">'+body+'</span></li>'});
  h+='</ol><div class="row" style="margin-top:10px"><button class="btn sm ghost" data-act="agfull">'+(full?'Ocultar la rutina de madrugada y noche':'Ver también la rutina completa')+'</button>'+
    (isToday&&p?(p.agFrom&&p.agFrom.d===ymd(t)?'<button class="btn sm ghost" data-act="agfrom" data-k="'+key+'" data-v="0">Volver al orden normal</button>':'<button class="btn sm" data-act="agfrom" data-k="'+key+'" data-v="1">Reacomodar lo pendiente desde ahora</button>'):'')+'</div>';
  if(ag.over.length)h+='<div class="card warn" style="margin:12px 0 0"><h3 style="margin-bottom:6px">No cabe '+(isToday?'hoy':'mañana')+' ('+ag.over.length+')</h3><ul style="margin:0;padding-left:20px">'+ag.over.map(x=>'<li style="margin:6px 0">'+esc(x.t)+' <span class="note">· '+fmtPs(estOf(x,st.focusMin)||0.5)+'</span><span class="row" style="gap:6px;margin-top:4px"><button class="btn sm" data-act="agmv" data-ds="'+ymd(t)+'" data-l="'+x.list+'" data-id="'+esc(x.id)+'" data-to="next">Pasar al '+esc(fechaC(addDays(t,1)))+'</button><button class="btn sm ghost" data-act="agmv" data-ds="'+ymd(t)+'" data-l="'+x.list+'" data-id="'+esc(x.id)+'" data-to="inbox">A la bandeja</button></span></li>').join('')+'</ul><p class="note" style="margin:8px 0 0">O bájale pomodoros en <a href="#plan">Plan</a>.</p></div>';
  h+='</section>';
  // bloques fijos
  const ls=(L.items||[]).slice().sort((a,c)=>a.s<c.s?-1:1),DL=['D','L','M','X','J','V','S'];
  h+='<section class="card"><h2>Bloques fijos</h2><p class="note" style="margin:0 0 8px">Lo que no se mueve: reuniones, refinamientos, clases. El resto del día de trabajo (8:30–17:30, sin la daily ni las comidas) se toma como hueco disponible para tus tareas.</p>'+
    (ls.length?'<ul class="pend">'+ls.map(x=>'<li><span><b>'+esc(x.s)+'–'+esc(x.e)+'</b> · '+esc(x.t)+'<br><span class="note">'+(x.date?'solo el '+esc(fechaC(parseD(x.date))):(x.days||[]).slice().sort().map(i=>DL[i]).join(' '))+'</span></span><button class="x" data-act="lkdel" data-id="'+esc(x.id)+'" aria-label="Quitar bloque">×</button></li>').join('')+'</ul>':'<p class="note" style="margin:0 0 8px">Todavía no tienes bloques fijos.</p>')+
    '<div class="lh" style="margin-top:10px">Agregar</div><input id="lkT" placeholder="Ej.: Refinamiento con el equipo" aria-label="Nombre del bloque"><div class="row" style="margin-top:8px;gap:8px"><label class="note">De <input id="lkS" type="time" value="10:00" style="width:auto"></label><label class="note">a <input id="lkE" type="time" value="11:00" style="width:auto"></label></div>'+
    '<div class="chips" style="margin:8px 0 0" role="group" aria-label="Días">'+[1,2,3,4,5,6,0].map(i=>'<button data-act="lkday" data-i="'+i+'" aria-pressed="'+((S.lkDays||[1,2,3,4,5]).includes(i))+'">'+DL[i]+'</button>').join('')+'<button data-act="lkonce" aria-pressed="'+(!!S.lkOnce)+'">Solo '+(isToday?'hoy':'mañana')+'</button></div>'+
    '<button class="btn pri" style="margin-top:10px" data-act="lkadd" data-d="'+ymd(t)+'">Agregar bloque fijo</button><span class="note" id="lkmsg" style="margin-left:8px"></span></section>';
  V.innerHTML=h;
}
