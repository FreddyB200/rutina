/* ---------- PLAN ---------- */
function planTarget(d){if(S.planFor==='today')return d;if(S.planFor==='next')return addDays(d,1);return d.getHours()>=12?addDays(d,1):d}
function blocksPromptTxt(t,cp,freeMin){const bl=blocksFor(t),f1=bl.find(x=>x[4]==='df1'),f2=bl.find(x=>x[4]==='df2'),wk=bl.find(x=>x[3]==='work'&&mins(x[1])-mins(x[0])>=240),ad=bl.find(x=>x[3]==='admin');
  return '- manana: deep focus 1'+(f1?' de '+f1[0]+' a '+f1[1]:'')+' ('+cp+' pomodoros, máxima energía). Máximo 3 tareas; la primera es "la rana" (la más importante y difícil).'+(f2?' El deep focus 2 ('+f2[0]+') es para '+f2[2].replace(/^.*·\s*/,'')+'.':'')+
  '\n- tarde: huecos del día'+(wk?' de trabajo ('+wk[0]+'–'+wk[1]+')':'')+'. Ese día quedan unos '+freeMin+' min libres según sus bloques fijos. Tareas cortas, gestiones, cosas del trabajo.\n- admin'+(ad?' ('+ad[0]+'–'+ad[1]+')':'')+': pagos, trámites, organización.'}
const capOf=t=>{const f=blocksFor(t).find(x=>x[4]==='df1');return f?Math.max(25,mins(f[1])-mins(f[0])):110};
async function vPlan(d){
  const t=planTarget(d),key='day-'+ymd(t),day=await load(key),p=ensurePlan(day);
  const wk='week-'+monday(t),week=await load(wk);week.goals=week.goals||['','',''];
  const ctx=await load('context');
  const items=realItems(p),cap=capOf(t),st=await getSet(),cp=capP(t,st);
  const edit=S.planEdit||!items.length,isToday=ymd(t)===ymd(d),tm=addDays(d,1),carriedIn=items.filter(x=>x.from).length;
  let h=localWarn();
  h+='<section class="card"><div class="seg"><button data-act="pday" data-d="today" aria-pressed="'+isToday+'">Hoy · '+fechaC(d)+'</button><button data-act="pday" data-d="next" aria-pressed="'+(!isToday)+'">Mañana · '+fechaC(tm)+'</button></div>'+
    '<p class="note" style="margin:8px 0 0">'+(isToday?'Estás editando el plan de <b>hoy</b>: los cambios se ven al instante en la pestaña Hoy.':'Estás preparando <b>mañana</b>. Mañana al despertar este plan aparece como checklist en Hoy.')+(carriedIn&&!isToday?' Incluye '+carriedIn+(carriedIn===1?' tarea que pasaste':' tareas que pasaste')+' desde otro día.':'')+'</p></section>';
  h+=specialCard(t,day);
  // 1) volcar la cabeza: siempre arriba
  h+='<section class="card hero"><h3 style="margin-bottom:8px">Suelta todo lo que tienes en la cabeza</h3><textarea id="dump" data-k="'+key+'" placeholder="Una idea por línea. Puedes dictar.">'+esc(p.dump)+'</textarea>'+
     '<div class="row" style="margin-top:10px">'+(S.sample?'<button class="btn pri" data-act="ai">'+(items.length?'Acomodar lo nuevo con Claude':'Organizar con Claude')+'</button>'+(items.length?'<button class="btn ghost" data-act="aifull">Reorganizar todo</button>':''):'')+'<span class="note" id="aimsg">'+(items.length?'"Acomodar" respeta tu plan y solo ubica lo nuevo que escribas aquí.':'Deep focus: '+cap+' min ≈ '+fmtP(cp)+'. Una rana primero.')+'</span></div>'+(p.sug?'<p class="note" style="margin:8px 0 0"><b>Sugerencia de Claude:</b> '+esc(p.sug)+'</p>':'')+'</section>';
  {const box=await load('inbox'),n=(box.items||[]).filter(x=>x.kind!=='rec').length;if(n)h+='<section class="card warn"><div class="row"><span class="sp">Tienes <b>'+n+'</b> '+(n===1?'pendiente':'pendientes')+' en la bandeja.</span><a class="btn sm" href="#bandeja">Ordenar</a></div></section>'}
  // 2) el plan
  if(!edit){
    const mm=(p.manana||[]).filter(x=>x.t&&x.t.trim()).reduce((a,x)=>a+estOf(x,st.focusMin),0);
    h+='<section class="card"><div class="row"><h2 style="margin:0">Así queda</h2><span class="sp"></span><button class="btn sm" data-act="pedit">Editar textos</button></div>';
    h+='<div class="lh" style="margin-top:10px">Agregar a mano</div><div class="row" style="gap:8px"><input id="padd" placeholder="Algo más para '+(isToday?'hoy':'mañana')+'" style="flex:1 1 200px" aria-label="Nueva tarea"><select id="paddL" style="width:auto" aria-label="Bloque"><option value="tarde">Tarde</option><option value="manana">Deep focus</option><option value="admin">Admin</option></select><input id="paddE" type="number" inputmode="decimal" step="0.5" min="0" placeholder="pom" style="width:72px" aria-label="Pomodoros"><button class="btn pri" data-act="padd" data-k="'+key+'">Agregar</button></div><p class="note" style="margin:6px 0 4px">Se suma al final del bloque, sin reorganizar nada. <a href="#agenda">Ver en la agenda</a></p>';
    LISTS.forEach(([k,ttl])=>{const arr=(p[k]||[]).filter(x=>x.t&&x.t.trim());if(!arr.length)return;
      const frogFirst=k==='manana'&&arr[0]&&arr[0].frog;
      h+='<div class="lh">'+ttl+(k==='manana'&&mm?' · '+fmtPs(mm)+' de '+fmtPs(cp):'')+'</div><ul class="pv">'+arr.map((x,i)=>{
        const e=estOf(x,st.focusMin),lockUp=i===0||(frogFirst&&i===1);
        return '<li><span class="box" aria-hidden="true"></span><span class="tx">'+(x.frog?'<span class="tag frog">Rana · va primero</span> ':'')+esc(x.t)+mailA(x)+(x.agent?' <span class="tag">Agente</span>':'')+(x.impact?' <span class="tag imp">'+esc(IMP[x.impact]||x.impact)+'</span>':'')+(x.carried?' <span class="tag">Arrastrada ×'+x.carried+'</span>':'')+
        '<span class="row" style="gap:8px;margin-top:4px"><span class="note">'+(e?fmtPs(e):'sin estimar')+'</span><button class="btn sm ghost" data-act="popt" data-id="'+esc(x.id)+'" aria-expanded="'+(S.popt===x.id)+'">'+(S.popt===x.id?'Cerrar':'Opciones')+'</button></span>'+(S.popt!==x.id?'':
        '<span class="row" style="gap:6px;margin-top:6px">'+
        '<button class="go-btn" data-act="pest" data-k="'+key+'" data-l="'+k+'" data-id="'+esc(x.id)+'" data-d="-0.5" aria-label="Menos pomodoros">−</button><span class="note" style="min-width:58px;text-align:center">'+(e?fmtPs(e):'sin estimar')+'</span><button class="go-btn" data-act="pest" data-k="'+key+'" data-l="'+k+'" data-id="'+esc(x.id)+'" data-d="0.5" aria-label="Más pomodoros">+</button>'+
        (x.frog?'':'<button class="go-btn" data-act="pmv" data-k="'+key+'" data-l="'+k+'" data-id="'+esc(x.id)+'" data-d="-1" aria-label="Subir prioridad" '+(lockUp?'disabled style="opacity:.35"':'')+'>↑</button>'+
        '<button class="go-btn" data-act="pmv" data-k="'+key+'" data-l="'+k+'" data-id="'+esc(x.id)+'" data-d="1" aria-label="Bajar prioridad" '+(i===arr.length-1?'disabled style="opacity:.35"':'')+'>↓</button>')+
        LISTS.filter(([o])=>o!==k).map(([o,ot])=>'<button class="go-btn" data-act="pblk" data-k="'+key+'" data-l="'+k+'" data-id="'+esc(x.id)+'" data-to="'+o+'">Pasar a '+({manana:'deep focus',tarde:'la tarde',admin:'admin'})[o]+'</button>').join('')+
        (!x.frog?'<button class="go-btn" data-act="pfrog" data-k="'+key+'" data-l="'+k+'" data-id="'+esc(x.id)+'">Hacer rana</button>':'')+'<button class="go-btn" data-act="pdel" data-k="'+key+'" data-l="'+k+'" data-id="'+esc(x.id)+'" aria-label="Borrar '+esc(x.t)+'">Borrar</button></span>')+'</span></li>'}).join('')+'</ul>'});
    h+='<p class="note" style="margin:10px 0 0">Claude propone; tú decides. La rana queda fija de primera; cambia el orden, el bloque o los pomodoros del resto.</p>';
    if(p.nota)h+='<p class="note" style="margin:10px 0 0">'+esc(p.nota)+'</p>';
    if(mm>cp)h+='<p style="margin:10px 0 0;color:var(--acc);font-weight:600">La mañana suma '+fmtPs(mm)+' y solo caben '+fmtPs(cp)+'. Pasa algo a la tarde.</p>';
    {const ag=agendaFor(t,p,locksOf(await load('locks'),t),st);
     h+='<p class="note" style="margin:10px 0 0">'+(ag.over.length?'<b style="color:var(--acc)">'+ag.over.length+(ag.over.length===1?' tarea no cabe':' tareas no caben')+' ese día</b> con tu rutina y tus bloques fijos. ':'Todo cabe en el día. ')+'Quedan '+ag.freeMin+' min libres en el trabajo. <a href="#agenda" data-act="agsee" data-d="'+(isToday?'today':'next')+'">Ver agenda</a></p>'}
    h+='</section>';
    if(p.soltar.length)h+='<section class="card"><h3>Sugerido soltar</h3><p class="note" style="margin:4px 0 8px">Según Pareto, esto aporta poco a tus objetivos de la semana. No está en el plan.</p><ul class="pend">'+p.soltar.map((x,i)=>'<li><span>'+esc(x.t)+(x.razon?'<br><span class="note">'+esc(x.razon)+'</span>':'')+'</span><button class="btn sm" data-act="rescue" data-k="'+key+'" data-i="'+i+'">Pasar a la tarde</button></li>').join('')+'</ul></section>';
  }else{
    if(items.length)h+='<section class="card"><button class="btn pri" style="width:100%" data-act="pdone">Listo · ver como checklist</button></section>';
    LISTS.forEach(([k,ttl])=>{h+='<section class="card"><h2>'+ttl+'</h2>'+plist(key,k,p[k],k==='manana')+'<button class="btn sm ghost" data-act="add" data-k="'+key+'" data-l="'+k+'">+ Añadir</button></section>'});
    h+='<section class="card"><label class="f" for="nota" style="margin-top:0">Nota para ese día</label><input id="nota" data-k="'+key+'" value="'+esc(p.nota)+'" placeholder="Opcional">'+(items.length?'<button class="btn pri" style="width:100%;margin-top:12px" data-act="pdone">Listo · ver como checklist</button>':'')+'</section>';
  }
  // 3) objetivos de la semana con preguntas guía
  const q=week.q||{},gs=week.goals,sug=S.goalSug&&S.goalSug.wk===wk?S.goalSug:null;
  h+='<section class="card"><details'+(gs.some(g=>g)&&!sug?'':' open')+'><summary>Objetivos de la semana</summary>'+
    '<p class="note" style="margin:6px 0 10px">Claude prioriza contra esto (Pareto: el 20 % de tareas que da el 80 % del avance). Si no sabes cuáles son, responde las preguntas y deja que te proponga.</p>'+
    [0,1,2].map(i=>'<input data-goal="'+i+'" data-k="'+wk+'" value="'+esc(gs[i]||'')+'" placeholder="Objetivo '+(i+1)+'" style="margin-bottom:8px" aria-label="Objetivo '+(i+1)+'">').join('')+
    '<div class="lh" style="margin-top:12px">Preguntas para encontrarlos</div>'+
    GOALQ.map((g,i)=>'<label class="f" for="gq'+i+'">'+esc(g)+'</label><textarea id="gq'+i+'" data-gq="'+i+'" data-k="'+wk+'" style="min-height:56px">'+esc(q[i]||'')+'</textarea>').join('')+
    (S.sample?'<div class="row" style="margin-top:10px"><button class="btn pri" data-act="goalai" data-k="'+wk+'">Proponer objetivos con Claude</button><span class="note" id="goalmsg"></span></div>':'')+
    (sug?'<div class="card warn" style="margin:12px 0 0"><h3 style="margin-bottom:6px">Propuesta</h3><ol style="margin:0;padding-left:20px">'+sug.items.map(x=>'<li style="margin:6px 0"><b>'+esc(x.objetivo)+'</b>'+(x.por_que?'<br><span class="note">'+esc(x.por_que)+'</span>':'')+'</li>').join('')+'</ol>'+(sug.pregunta?'<p style="margin:8px 0 0"><b>Para pensar:</b> '+esc(sug.pregunta)+'</p>':'')+'<div class="row" style="margin-top:10px"><button class="btn pri" data-act="goaluse" data-k="'+wk+'">Usar estos</button><button class="btn ghost" data-act="goalno">Descartar</button></div></div>':'')+
    '</details></section>';
  h+='<section class="card"><details><summary>Lo que Claude sabe de ti</summary><p class="note" style="margin:6px 0 8px">El Claude de esta app no ve tus chats ni tu memoria. Lee tu segundo cerebro (notas de <b>Rutina/Contexto</b>), tus últimos 7 días, tus aprendizajes y lo que tu coach ha aprendido.</p>'+
    (ctx.vault?'<p style="margin:0 0 6px"><b>Desde tu vault</b> <span class="note">· leído '+esc((ctx.vaultAt||'').slice(0,16).replace('T',' '))+'. Edítalo en Obsidian; el Mac lo vuelve a leer al abrir la app.</span></p><pre style="white-space:pre-wrap;font:13px/1.45 Inter,sans-serif;background:var(--bg);border-radius:10px;padding:10px;max-height:220px;overflow:auto;margin:0 0 10px">'+esc(ctx.vault)+'</pre>':'<p class="note" style="margin:0 0 8px">Todavía no hay contexto del vault: conéctalo desde la app de Mac (Análisis → App de Mac).</p>')+
    '<label class="f" for="ctx">'+(ctx.vault?'Notas extra (opcional)':'Contexto')+'</label><textarea id="ctx" style="min-height:110px">'+esc(ctx.text||'')+'</textarea></details></section>';
  V.innerHTML=h;
}
const GOALQ=['Si esta semana solo pudieras lograr una cosa, ¿cuál haría que todo lo demás fuera más fácil o innecesario?','¿Qué fecha límite real cae esta semana o la próxima?','¿Qué estás evitando que, si lo hicieras, más te acercaría a tus metas del trimestre?','¿Cómo sabrás el viernes que la semana valió la pena?'];
async function goalAI(wk){
  const btn=document.querySelector('[data-act=goalai]'),msg=$('#goalmsg'),week=await load(wk),ctx=await load('context'),box=await load('inbox'),coach=await load('coach');
  const q=week.q||{};btn.disabled=true;msg.textContent='Pensando…';
  const prompt='Ayuda a '+who()+' a definir sus 3 objetivos de la semana que empieza el '+wk.slice(5)+'. Usa mayéutica: parte de sus propias respuestas, no impongas.\n\nCONTEXTO:\n'+ctxText(ctx).slice(0,8000)+'\n\n'+
  ((coach.rules||[]).length?'LO QUE SU COACH HA APRENDIDO:\n'+coach.rules.map(x=>'- '+x).join('\n')+'\n\n':'')+
  'PENDIENTES EN SU BANDEJA:\n'+((box.items||[]).map(x=>'- '+x.t).join('\n')||'(vacía)')+'\n\nSUS RESPUESTAS:\n'+GOALQ.map((g,i)=>g+'\n→ '+(q[i]||'(sin responder)')).join('\n')+'\n\n'+
  'Propón exactamente 3 objetivos: concretos, alcanzables en una semana y verificables (qué y cómo sabe que lo logró), ordenados por impacto. Para cada uno, un "por_que" corto que conecte con sus metas o fechas. Agrega "pregunta": una sola pregunta que lo haga pensar si falta algo. Si algo depende de una decisión de negocio de su trabajo, dilo como "consultar con el mentor". Español claro.\n'+
  'Responde SOLO JSON: {"objetivos":[{"objetivo":"","por_que":""}],"pregunta":""}';
  try{const r=await S.sample.json(prompt,{modelTier:'default'});
    const items=(Array.isArray(r&&r.objetivos)?r.objetivos:[]).filter(x=>x&&typeof x.objetivo==='string'&&x.objetivo.trim()).slice(0,3).map(x=>({objetivo:x.objetivo.trim().slice(0,200),por_que:typeof x.por_que==='string'?x.por_que.slice(0,240):''}));
    S.goalSug={wk,items,pregunta:typeof (r&&r.pregunta)==='string'?r.pregunta.slice(0,240):''};render();
  }catch(e){btn.disabled=false;msg.textContent=e&&e.code==='rate_limited'?'Demasiadas solicitudes. Intenta en un minuto.':'No se pudo. Intenta de nuevo.'}
}
function plist(key,k,arr,withMin){
  return '<ul class="pl'+(withMin?'':' nomin')+'">'+arr.map(x=>'<li><input value="'+esc(x.t||'')+'" data-act="pt" data-k="'+key+'" data-l="'+k+'" data-id="'+esc(x.id)+'" aria-label="Tarea">'+(withMin?'<input class="m" type="number" inputmode="decimal" step="0.5" value="'+esc(x.est!=null&&x.est!==''?x.est:(x.min?estOf(x,50):''))+'" data-act="pm" data-k="'+key+'" data-l="'+k+'" data-id="'+esc(x.id)+'" aria-label="Pomodoros" placeholder="pom">':'')+'<button class="x" data-act="rm" data-k="'+key+'" data-l="'+k+'" data-id="'+esc(x.id)+'" aria-label="Quitar">×</button>'+
    ((x.frog||x.carried)?'<span class="carry note">'+(x.frog?'Rana del día. ':'')+(x.carried?'Viene arrastrada ×'+x.carried+' (desde '+esc(x.from||'')+')':'')+'</span>':'')+'</li>').join('')+'</ul>';
}
const normT=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9ñ ]+/g,' ').replace(/\s+/g,' ').trim();
async function organize(full){
  const btn=document.querySelector(full?'[data-act=aifull]':'[data-act=ai]'),msg=$('#aimsg');
  const t=planTarget(new Date()),key='day-'+ymd(t),day=await load(key),p=ensurePlan(day);
  // planes organizados antes de este cambio: lo que ya estaba escrito se considera procesado
  if(!p.dumpSeen&&p.organizedAt)p.dumpSeen=String(p.dump||'').split('\n').map(x=>x.replace(/^\s*(?:[-*•]|\d+[.)])\s*/,'').trim()).filter(Boolean);
  const dumpEl=$('#dump');if(dumpEl)p.dump=dumpEl.value;
  const existing=realItems(p).filter(x=>stOf(x)==='open'||x.done);
  const lines=p.dump.split('\n').map(x=>x.replace(/^\s*(?:[-*•]|\d+[.)])\s*/,'').trim()).filter(Boolean);
  const have=new Set(realItems(p).map(x=>normT(x.t))),seen=new Set((p.dumpSeen||[]).map(normT));
  const fresh=lines.filter(l=>!have.has(normT(l))&&!seen.has(normT(l)));
  const incremental=!full&&existing.length>0;
  if(incremental&&!fresh.length){msg.textContent='No hay nada nuevo en "Suelta todo". Para algo puntual usa "Agregar a mano"; para empezar de cero, "Reorganizar todo".';return}
  if(!fresh.length&&!existing.length){msg.textContent='Escribe primero lo que tienes pendiente.';return}
  const cap=capOf(t),stp=await getSet(),cp=capP(t,stp),coach=await load('coach'),week=await load('week-'+monday(t)),ctx=await load('context'),recent=recentForPrompt(await allDocs(),new Date());
  const box=await load('inbox'),rem=remindersText(box.items),L=await load('locks'),ag=agendaFor(t,null,locksOf(L,t),stp);
  const goals=(week.goals||[]).filter(g=>g&&g.trim());
  if(btn)btn.disabled=true;msg.textContent=incremental?'Acomodando lo nuevo…':'Organizando…';
  const head='Eres el planificador diario de '+who()+'. Día: '+fecha(t)+'.\n\n'+rulesTxt()+
  'CONTEXTO (de su segundo cerebro):\n'+ctxText(ctx)+'\n\n'+(recent?recent+'\n\n':'')+((coach.rules||[]).length?'LO QUE SU COACH HA APRENDIDO DE ÉL (respétalo al planear):\n'+coach.rules.map(x=>'- '+x).join('\n')+'\n\n':'')+
  'OBJETIVOS DE ESTA SEMANA:\n'+(goals.length?goals.map((g,i)=>(i+1)+'. '+g).join('\n'):'(no definidos: prioriza por impacto en su carrera, estudios e inglés)')+'\n\n'+
  (rem?'PARA TENER EN CUENTA (recordatorios suyos, no son tareas):\n'+rem+'\n\n':'')+
  'POMODORO: '+stp.focusMin+' min de foco + '+stp.breakMin+' de descanso. Mide cada tarea en pomodoros (pasos de 0,5).\n\nBLOQUES:\n'+blocksPromptTxt(t,cp,ag.freeMin)+'\n\n'+
  'TÉCNICAS: Pareto (lo que más avanza los objetivos va a la mañana). Eisenhower (urgente pero poco importante: tarde o admin; ni urgente ni importante: "soltar" con razón corta). Timeboxing con pomodoros realistas. Si una tarea viene arrastrada 2 o más veces, sugiere partirla en su primer paso. \n\n';
  let prompt;
  if(incremental){
    prompt=head+'MODO: AGREGAR. '+who()+' ya tiene un plan y quiere CONSERVARLO tal cual. No reordenes, no cambies la rana, no toques las tareas que ya están. Solo decide dónde va cada tarea NUEVA.\n\n'+
    'PLAN ACTUAL (no se toca):\n'+LISTS.map(([k,ttl])=>{const a=existing.filter(x=>x.list===k);return k+': '+(a.length?a.map(x=>(x.frog?'[RANA] ':'')+x.t+' ['+(estOf(x,stp.focusMin)||'?')+' pom]'+(x.done?' (hecha)':'')).join('; '):'(vacío)')}).join('\n')+'\n\n'+
    'TAREAS NUEVAS:\n'+fresh.map((l,i)=>(i+1)+'. '+l).join('\n')+'\n\n'+
    'Si una nueva ya está en el plan con otras palabras, ponla en "repetidas". Si la mañana ya está llena, manda lo nuevo a tarde o admin. Si crees que una nueva debería ser la rana, NO lo cambies: dilo en "sugerencia". Conserva el texto de cada tarea nueva.\n\n'+
    'Responde SOLO JSON: {"nuevas":[{"tarea":"texto tal cual","bloque":"manana|tarde|admin","pomodoros":0.5,"impacto":"alto|medio|bajo"}],"soltar":[{"tarea":"","razon":""}],"repetidas":[""],"sugerencia":""}';
  }else{
    prompt=head+'MODO: ORGANIZAR TODO. Reparte todas las tareas (las del plan y las nuevas) en los bloques. Cada tarea del plan tiene un id: devuélvelo tal cual en "id" para que no se duplique. Las tareas nuevas van con "id":"". No inventes tareas; no repitas una tarea con otras palabras.\n\n'+
    'Responde SOLO JSON: {"rana":"id o texto de la rana","manana":[{"id":"","tarea":"","pomodoros":1,"impacto":"alto|medio|bajo"}],"tarde":[{"id":"","tarea":"","pomodoros":0.5,"impacto":""}],"admin":[{"id":"","tarea":""}],"soltar":[{"id":"","tarea":"","razon":""}],"nota":""}\n\n'+
    (existing.length?'TAREAS QUE YA ESTÁN EN EL PLAN (id | texto):\n'+existing.map(x=>x.id+' | '+x.t+(x.carried?' (arrastrada ×'+x.carried+')':'')+(x.done?' (ya hecha)':'')+(estOf(x,stp.focusMin)?' ['+estOf(x,stp.focusMin)+' pom]':'')).join('\n')+'\n\n':'')+
    'TAREAS NUEVAS:\n'+(fresh.length?fresh.map(l=>'- '+l).join('\n'):'(ninguna)');
  }
  const okImp=v=>['alto','medio','bajo'].includes(v)?v:'';
  try{
    const r=await S.sample.json(prompt,{modelTier:'default'});
    if(incremental){
      const rep=new Set((Array.isArray(r&&r.repetidas)?r.repetidas:[]).map(normT));let n=0;
      const used=new Set();
      for(const a of (Array.isArray(r&&r.nuevas)?r.nuevas:[])){if(!a||typeof a.tarea!=='string')continue;
        const src=fresh.find(l=>normT(l)===normT(a.tarea))||fresh.find(l=>!used.has(l)&&(normT(a.tarea).includes(normT(l))||normT(l).includes(normT(a.tarea))));
        if(!src||used.has(src)||have.has(normT(src))||rep.has(normT(src)))continue;used.add(src);
        let l=['manana','tarde','admin'].includes(a.bloque)?a.bloque:'tarde';
        const mm=(p.manana||[]).filter(x=>x.t&&stOf(x)==='open').reduce((s,x)=>s+estOf(x,stp.focusMin),0),pe=Number(a.pomodoros)>0?Number(a.pomodoros):'';
        if(l==='manana'&&((p.manana||[]).filter(x=>x.t&&stOf(x)==='open').length>=3||mm+(pe||0.5)>cp))l='tarde';
        p[l].push({id:rid(),t:src,est:pe,impact:okImp(a.impacto),extra:true,addedAt:new Date().toISOString()});have.add(normT(src));n++}
      const sol=(Array.isArray(r&&r.soltar)?r.soltar:[]).filter(x=>x&&typeof x.tarea==='string'&&fresh.some(l=>normT(l)===normT(x.tarea))&&!used.has(fresh.find(l=>normT(l)===normT(x.tarea))));
      p.soltar=(p.soltar||[]).concat(sol.map(x=>({t:x.tarea.trim(),razon:typeof x.razon==='string'?x.razon:''})));
      p.dumpSeen=Array.from(new Set((p.dumpSeen||[]).concat(fresh))).slice(-200);
      p.sug=r&&typeof r.sugerencia==='string'?r.sugerencia.slice(0,240):'';
      S.planEdit=false;save(key);await render();
      const m2=$('#aimsg');if(m2)m2.textContent=n?'Agregué '+n+(n===1?' tarea':' tareas')+' sin mover lo que ya tenías.'+(rep.size?' Omití '+rep.size+' repetida'+(rep.size===1?'':'s')+'.':''):'No agregué nada'+(rep.size?': ya estaba en el plan.':'.');
      return;
    }
    const byId={};existing.forEach(x=>{byId[x.id]=x});const byT={};existing.forEach(x=>{byT[normT(x.t)]=x});
    const usedIds=new Set(),usedT=new Set();
    const conv=a=>Array.isArray(a)?a.map(x=>{if(!x||typeof x.tarea!=='string'||!x.tarea.trim())return null;
      const old=(x.id&&byId[x.id])||byT[normT(x.tarea)];
      if(old){if(usedIds.has(old.id))return null;usedIds.add(old.id);usedT.add(normT(old.t));
        const c=clone(old);delete c.list;delete c.frog;c.impact=okImp(x.impacto)||old.impact||'';const pe=Number(x.pomodoros);if(pe>0)c.est=pe;return c}
      const src=fresh.find(l=>normT(l)===normT(x.tarea))||x.tarea.trim();if(usedT.has(normT(src)))return null;usedT.add(normT(src));
      const pe=Number(x.pomodoros);return{id:rid(),t:src,impact:okImp(x.impacto),est:pe>0?pe:''}}).filter(Boolean):[];
    const nm=conv(r&&r.manana),nt=conv(r&&r.tarde),na=conv(r&&r.admin);
    // lo que Claude no ubicó se conserva (a la tarde), nunca se pierde ni se duplica
    existing.filter(x=>!usedIds.has(x.id)).forEach(x=>{const c=clone(x);delete c.list;delete c.frog;nt.push(c)});
    nt.push(...nm.splice(3));
    // los movidos o descartados de antes se conservan para el historial
    LISTS.forEach(([k])=>{const keep=(p[k]||[]).filter(x=>x.t&&x.t.trim()&&!(stOf(x)==='open'||x.done));p[k]=({manana:nm,tarde:nt,admin:na})[k].concat(keep)});
    const rana=r&&typeof r.rana==='string'?r.rana.trim():'';
    const fr=p.manana.find(x=>x.id===rana||normT(x.t)===normT(rana))||p.manana.find(x=>stOf(x)==='open');
    if(fr){fr.frog=true;p.manana=[fr].concat(p.manana.filter(x=>x!==fr))}
    p.soltar=Array.isArray(r&&r.soltar)?r.soltar.filter(x=>x&&typeof x.tarea==='string'&&x.tarea.trim()&&!byT[normT(x.tarea)]&&!(x.id&&byId[x.id])&&!usedT.has(normT(x.tarea))).map(x=>({t:x.tarea.trim(),razon:typeof x.razon==='string'?x.razon:''})):[];
    p.nota=(r&&typeof r.nota==='string')?r.nota:p.nota;p.organizedAt=new Date().toISOString();p.sug='';
    p.dumpSeen=Array.from(new Set((p.dumpSeen||[]).concat(lines))).slice(-200);
    S.planEdit=false;save(key);await render();
    const m2=$('#aimsg');if(m2)m2.textContent='Listo y guardado. Sin duplicados.';
  }catch(e){
    if(btn)btn.disabled=false;
    if(e&&e.code==='not_granted'){S.sample=null;msg.textContent='Sin permiso para usar a Claude aquí. Organízalo a mano.'}
    else if(e&&e.code==='rate_limited')msg.textContent='Demasiadas solicitudes. Intenta en un minuto.';
    else msg.textContent='No se pudo organizar. Intenta de nuevo o hazlo a mano.';
  }
}
