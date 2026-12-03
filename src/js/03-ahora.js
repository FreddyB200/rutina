/* ================= helpers compartidos (fases Ahora / rescate / notas / agentes / día especial) ================= */
const mailLink=x=>x?(safeUrl(x.mailUrl)||(x.mailId&&/^[0-9a-f]{8,24}$/i.test(String(x.mailId))?'https://mail.google.com/mail/u/0/#all/'+String(x.mailId):'')):'';
const mailA=(x,cls)=>{const u=mailLink(x);return u?' <a class="'+(cls||'note')+'" href="'+esc(u)+'" target="_blank" rel="noopener">Abrir correo ↗</a>':''};
const WHY=['No me dio el tiempo','Sin energía','Dependía de otro','No era prioridad','La evité','Imprevisto'];
const NOTE_CHIPS={food:['Sin apetito','No terminé','Comí tarde','Comí otra cosa','Me lo salté'],train:['Sin energía','Molestia o dolor','Lo hice corto','Me sentí fuerte','Me lo salté'],
  focus:['Fluyó','Me distraje','Empecé tarde','Interrupciones','Cansado'],rit:['Me dormí tarde','Pereza','Imprevisto','Lo hice rápido'],sleep:['Me acosté tarde','Pantallas','No tenía sueño','Lo cumplí'],
  work:['Mucha carga','Reuniones','Tranquilo','Bloqueado'],admin:['Me rendí','Lo hice corto','Bien']};
const toHM=v=>{const m=/^(\d{2}):(\d{2})$/.exec(String(v||''));return m&&+m[1]<24&&+m[2]<60?v:''};
function sleepHours(sl){if(!sl||!toHM(sl.bed)||!toHM(sl.wake))return null;let m=mins(sl.wake)-mins(sl.bed);if(m<=0)m+=1440;return Math.round(m/30)/2}
function plannedWake(d,day){const w=blocksFor(d,day).find(x=>x[4]==='wake');return w?w[0]:null}
function lateMin(d,day){const pw=plannedWake(d,day),wk=day&&day.sleep&&toHM(day.sleep.wake);return pw&&wk?mins(wk)-mins(pw):0}

/* ---------- por qué se movió (se pregunta justo después de mover) ---------- */
function askWhy(key,list,id,t){S.why={key,list,id,t:String(t||'').slice(0,80)}}
function whyCard(){const w=S.why;if(!w)return'';
  return '<section class="card warn"><div class="kicker" style="color:var(--gold)">Para tu análisis · opcional</div><p style="margin:4px 0 8px">¿Por qué moviste «'+esc(w.t)+'»?</p><div class="chips" style="margin:0">'+WHY.map(c=>'<button data-act="why" data-c="'+esc(c)+'">'+esc(c)+'</button>').join('')+'<button data-act="why" data-c="">Omitir</button></div></section>'}

/* ---------- notas de la rutina ---------- */
function blockNoteHtml(day,x){
  const n=((day.bnotes||{})[x[0]])||null,open=S.noteOpen===x[0];
  let h='';
  if(n&&((n.c||[]).length||n.t))h+='<span class="cat" style="color:var(--ink)">Nota: '+esc([].concat(n.c||[]).concat(n.t?[n.t]:[]).join(' · '))+'</span>';
  if(open){const chips=NOTE_CHIPS[x[3]]||NOTE_CHIPS.rit;
    h+='<span class="chips" style="margin:6px 0 0">'+chips.map(c=>'<button data-act="bchip" data-s="'+x[0]+'" data-c="'+esc(c)+'" aria-pressed="'+(!!(n&&(n.c||[]).includes(c)))+'">'+esc(c)+'</button>').join('')+'</span>'+
      '<span class="row" style="gap:6px;margin-top:6px;flex-wrap:nowrap"><input id="bnt" value="'+esc(n&&n.t||'')+'" placeholder="Qué pasó (opcional)" aria-label="Nota"><button class="btn sm pri" data-act="bnsave" data-s="'+x[0]+'">Listo</button></span>'}
  return h;
}

/* ---------- despertar / rescate ---------- */
// Cómo rescatar cada paso perdido. Para comidas y cuerpo se arma con el nombre del bloque de cada quien.
const RESCUE={df1:'Tu rana pasa a un hueco del trabajo (la reacomodo yo).',df2:'Hazlo 25 min en un hueco del trabajo o después del bloque admin.',sun:'Sal 10 minutos al sol a media mañana.'};
const rescueTip=(k,b)=>RESCUE[k]||(b&&b[3]==='food'?'«'+b[2]+'»: no la saltes; júntala con tu siguiente comida o cómela apenas puedas (los suplementos también se pueden mover).':b&&b[3]==='train'?'«'+b[2]+'»: hazlo más tarde si tienes energía o pásalo al próximo día libre. No lo dejes en cero: 10 minutos también cuentan.':'');
function wakeCard(d,day){
  const now=d.getHours()*60+d.getMinutes(),pw=plannedWake(d,day),sl=day.sleep||{};
  if(!pw)return'';
  // 1) preguntar la hora de despertar (de 3:00 a 13:00)
  if(!toHM(sl.wake)){if(now<180||now>=780)return'';
    const nowR=fromM(Math.floor(now/5)*5);
    return '<section class="card hero"><h3 style="margin-bottom:6px">Buenos días. ¿A qué hora te despertaste?</h3><p class="note" style="margin:0 0 8px">Con esto la app sabe qué pasos de la rutina eran posibles hoy y calcula tus horas de sueño.</p>'+
      '<div class="row" style="gap:10px"><label class="note">Me desperté <input id="wkW" type="time" value="'+(now<=mins(pw)+20?pw:nowR)+'" style="width:auto"></label><label class="note">Anoche me dormí <input id="wkB" type="time" value="'+esc(toHM(sl.bed)||'20:00')+'" style="width:auto"></label></div>'+
      '<div class="row" style="margin-top:10px"><button class="btn pri" data-act="wsave">Guardar</button>'+(now<=mins(pw)+20?'<button class="btn ghost" data-act="wsave" data-ontime="1">Me desperté a tiempo</button>':'')+'</div></section>'}
  const late=lateMin(d,day);
  if(late<30||(day.rescue&&day.rescue.hidden))return'';
  const b=blocksFor(d,day),wk=mins(sl.wake),lost=b.filter(x=>x[4]&&x[4]!=='wake'&&mins(x[1])<=wk);
  const hrs=late>=60?Math.floor(late/60)+' h '+(late%60?late%60+' min':''):late+' min';
  if(!day.rescue)return '<section class="card warn"><div class="kicker" style="color:var(--gold)">Modo rescate</div><h3 style="margin:2px 0 6px">Te despertaste a las '+esc(sl.wake)+', '+hrs+' después de lo planeado</h3>'+
    '<p style="margin:0 0 8px">El día no se pierde: se ajusta. Lo que ya pasó queda como <b>no hecho</b> (honesto para tu análisis) y te propongo cómo rescatar lo importante.</p>'+
    (lost.length?'<ul style="margin:0 0 8px;padding-left:18px">'+lost.map(x=>'<li style="margin:4px 0"><b>'+esc(HAB[x[4]]||x[2])+'</b>'+(rescueTip(x[4],x)?' → '+esc(rescueTip(x[4],x)):' → se queda como no hecho.')+'</li>').join('')+'</ul>':'<p class="note">No se perdió ningún paso con hábito.</p>')+
    '<div class="row"><button class="btn pri" data-act="rescue">Activar rescate</button><button class="btn ghost" data-act="rescueno">Sigo normal</button></div></section>';
  if(day.rescue.on){const tips=(day.rescue.lost||[]).map(k=>rescueTip(k,b.find(x=>x[4]===k))).filter(Boolean);return '<section class="card warn"><div class="row"><span class="sp"><b>Rescate activo</b> desde las '+esc(sl.wake)+'. '+(day.rescue.lost||[]).length+((day.rescue.lost||[]).length===1?' paso quedó como no hecho':' pasos quedaron como no hechos')+'; tu agenda se reacomodó.</span><button class="btn sm ghost" data-act="rescuehide">Ocultar</button></div>'+
    (tips.length?'<ul style="margin:8px 0 0;padding-left:18px;font-size:14px">'+tips.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>':'')+'</section>'}
  return'';
}
async function activateRescue(d){
  const key='day-'+ymd(d),day=await load(key);day.habits=day.habits||{};const sl=day.sleep||{};if(!toHM(sl.wake))return;
  const wk=mins(sl.wake),lost=blocksFor(d,day).filter(x=>x[4]&&mins(x[1])<=wk).map(x=>x[4]);
  day.lost=day.lost||{};lost.forEach(k=>{if(k==='wake'){day.habits.wake='late';return}if(!day.habits[k])day.lost[k]=true});
  if(day.plan){const p=ensurePlan(day);p.agFrom={d:ymd(d),at:fromM(Math.ceil(Math.max(wk,d.getHours()*60+d.getMinutes())/5)*5)}}
  day.rescue={on:true,at:new Date().toISOString(),lost:lost.filter(k=>k!=='wake')};save(key);
}

/* ---------- tareas para agentes ---------- */
function agentBrief(x){
  const u=mailLink(x);
  return ['ENCARGO PARA UN AGENTE','','Tarea: '+x.t,u?'Correo relacionado: '+u:'',x.razon?'Contexto: '+x.razon:'','',
    'Qué necesito:','1. '+(u?'Abre el correo y entiende':'Entiende')+' exactamente qué se pide y para cuándo.','2. Haz por tu cuenta todo lo que puedas: buscar, comparar, leer, llenar campos, redactar.',
    '3. Antes de enviar un formulario, pagar, aceptar términos o escribirle a alguien en mi nombre, detente y muéstrame un resumen para que yo confirme.',
    '4. No uses ni me pidas contraseñas, códigos de verificación ni datos bancarios.','5. Al terminar dime qué hiciste, qué falta y qué necesitas de mí.'].filter((l,i,a)=>l!==''||a[i-1]!=='').join('\n')}
function briefCard(){const b=S.brief;if(!b)return'';
  return '<section class="card hero"><div class="row"><h3 style="margin:0">Encargo listo</h3><span class="sp"></span><button class="btn sm ghost" data-act="briefx">Cerrar</button></div><p class="note" style="margin:6px 0 8px">Cópialo y pégaselo a Claude (o a Claude in Chrome si hay que usar una página), o a cualquier agente. El encargo le exige pedirte confirmación antes de enviar nada.</p>'+
    '<textarea id="brieftx" readonly style="min-height:220px;font-size:14px">'+esc(b)+'</textarea><div class="row" style="margin-top:8px"><button class="btn pri" data-act="briefcp">Copiar</button><span class="note" id="briefmsg"></span></div></section>'}

/* ---------- día especial (rutina provisional) ---------- */
function validBlocks(arr){
  const okK=Object.keys(HAB),okC=Object.keys(CAT);
  const out=(Array.isArray(arr)?arr:[]).map(b=>{if(!b)return null;const s=toHM(b.ini||b[0]),e=toHM(b.fin||b[1]),t=String(b.titulo||b[2]||'').trim().slice(0,90),c=okC.includes(b.tipo||b[3])?(b.tipo||b[3]):'rit',k=okK.includes(b.habito||b[4])?(b.habito||b[4]):null;
    if(!s||!e||!t||mins(e)<=mins(s))return null;return[s,e,t,c,k]}).filter(Boolean);
  const seen=new Set();return out.filter(b=>{if(!b[4])return true;if(seen.has(b[4])){b[4]=null;return true}seen.add(b[4]);return true}).sort((a,c)=>a[0]<c[0]?-1:a[0]>c[0]?1:0);
}
function specialBanner(day,d){const sp=day&&day.special;if(!sp||!Array.isArray(sp.blocks)||!sp.blocks.length)return'';
  return '<section class="card" style="border-left:4px solid var(--gold)"><div class="row"><span class="sp"><b>Rutina provisional</b> · '+esc(sp.titulo||'día especial')+'<br><span class="note">Solo para '+esc(fechaC(d))+'. Al día siguiente vuelve tu rutina normal.</span></span><a class="btn sm ghost" href="#plan">Ver</a></div></section>'}
async function specialPropose(t){
  const key='day-'+ymd(t),day=await load(key),desc=(($('#spDesc')||{}).value||'').trim(),msg=$('#spmsg'),btn=document.querySelector('[data-act=spai]');
  if(!desc){msg.textContent='Cuéntame qué tiene de especial ese día.';return}
  day.specialDraft={desc};save(key);
  const normal=blocksFor(t,{}),p=day.plan?ensurePlan(day):null,ctx=await load('context'),co=await load('coach');
  if(btn)btn.disabled=true;msg.textContent='Claude está armando la rutina de ese día…';
  const prompt='Eres el planificador de la rutina de '+who()+'. Su rutina normal es fija, pero '+fecha(t)+' es un DÍA ESPECIAL y necesita una rutina provisional solo para ese día.\n\n'+
  'LO QUE PASA ESE DÍA (en sus palabras):\n'+desc+'\n\n'+rulesTxt()+'CONTEXTO:\n'+ctxText(ctx).slice(0,5000)+'\n\n'+((co.rules||[]).length?'LO QUE SU COACH SABE DE ÉL:\n'+co.rules.map(r=>'- '+r).join('\n')+'\n\n':'')+
  'SU RUTINA NORMAL ESE DÍA (inicio | fin | bloque | tipo | hábito):\n'+normal.map(b=>b.join(' | ')).join('\n')+'\n\n'+
  (p&&realItems(p).length?'TAREAS PLANEADAS ESE DÍA:\n'+realItems(p).map(x=>'- '+x.t+' ['+x.list+']').join('\n')+'\n\n':'')+
  'CRITERIOS:\n- Lo no negociable: llegar puntual y bien presentado si es algo importante, dormir lo suficiente, comer bien (no saltarse comidas; si come fuera, que lleve algo).\n- Mueve lo que se pueda (desayuno, suplementos, deep focus más corto o liviano); quita sin culpa lo que no cabe (por ejemplo el entreno pasa a otro día) y dilo en "cambios".\n- Transporte público con margen (usa lo que diga; si no dice, asume y dilo).\n- Si trabaja desde un PC que no es el suyo, las tareas personales van a la tarde o a otro día.\n- Mantén su hora de dormir salvo que el evento lo impida; si se acuesta tarde, dilo y sugiere cómo compensar al día siguiente.\n'+
  '- tipos permitidos: '+Object.keys(CAT).join(', ')+'. hábitos permitidos (o null): '+Object.keys(HAB).join(', ')+'. Usa un bloque tipo "work" largo para la jornada de trabajo si trabaja ese día.\n\n'+
  'Responde SOLO JSON: {"titulo":"3-5 palabras","resumen":"1-2 frases","bloques":[{"ini":"HH:MM","fin":"HH:MM","titulo":"","tipo":"rit","habito":null}],"cambios":["qué cambió respecto a lo normal y por qué"],"preguntas":["dato que le falta para afinar, si hay"]}';
  try{const r=await S.sample.json(prompt,{modelTier:'default'});const blocks=validBlocks(r&&r.bloques);
    if(blocks.length<3){msg.textContent='Claude no devolvió una rutina válida. Intenta de nuevo con más detalle.';if(btn)btn.disabled=false;return}
    const arr=(a,n)=>Array.isArray(a)?a.filter(x=>typeof x==='string'&&x.trim()).map(x=>x.trim().slice(0,240)).slice(0,n):[];
    day.specialDraft={desc,titulo:String(r.titulo||'Día especial').slice(0,40),resumen:String(r.resumen||'').slice(0,300),blocks,cambios:arr(r.cambios,8),preguntas:arr(r.preguntas,3)};save(key);render();
  }catch(e){if(btn)btn.disabled=false;msg.textContent=e&&e.code==='rate_limited'?'Demasiadas solicitudes. Intenta en un minuto.':'No se pudo armar. Intenta de nuevo.'}
}
function specialCard(t,day){
  const sp=day.special,dr=day.specialDraft,key='day-'+ymd(t),wk=t.getDay()>=1&&t.getDay()<=5;
  const list=bl=>'<ol class="tl">'+bl.map(b=>'<li class="k-'+(b[3]==='work'?'lock':'rut')+'"><span class="tm">'+b[0]+'–'+b[1]+'</span><span class="bd">'+esc(b[2])+(b[4]?' <span class="note">· hábito</span>':'')+'</span></li>').join('')+'</ol>';
  if(sp&&sp.blocks&&sp.blocks.length)return '<section class="card" style="border-left:4px solid var(--gold)"><div class="row"><h3 style="margin:0">Rutina provisional · '+esc(sp.titulo||'')+'</h3><span class="sp"></span><button class="btn sm ghost" data-act="spoff" data-k="'+key+'">Volver a la normal</button></div>'+
    (sp.resumen?'<p style="margin:8px 0">'+esc(sp.resumen)+'</p>':'')+'<details><summary>Ver horario de ese día</summary>'+list(sp.blocks)+'</details>'+((sp.cambios||[]).length?'<p class="note" style="margin:8px 0 0">'+sp.cambios.map(esc).join(' · ')+'</p>':'')+'</section>';
  if(dr&&dr.blocks)return '<section class="card warn"><h3>Propuesta para '+esc(fechaC(t))+' · '+esc(dr.titulo)+'</h3>'+(dr.resumen?'<p style="margin:6px 0">'+esc(dr.resumen)+'</p>':'')+
    ((dr.cambios||[]).length?'<div class="lh">Qué cambia</div><ul style="margin:4px 0 8px;padding-left:18px">'+dr.cambios.map(c=>'<li style="margin:3px 0">'+esc(c)+'</li>').join('')+'</ul>':'')+list(dr.blocks)+
    ((dr.preguntas||[]).length?'<p class="note" style="margin:8px 0 0"><b>Para afinarla:</b> '+dr.preguntas.map(esc).join(' · ')+' Agrega la respuesta abajo y vuelve a proponer.</p>':'')+
    '<textarea id="spDesc" style="min-height:70px;margin-top:10px">'+esc(dr.desc||'')+'</textarea><div class="row" style="margin-top:10px"><button class="btn pri" data-act="spok" data-k="'+key+'">Usar esta rutina</button>'+(S.sample?'<button class="btn" data-act="spai" data-k="'+key+'">Proponer otra vez</button>':'')+'<button class="btn ghost" data-act="spno" data-k="'+key+'">Descartar</button><span class="note" id="spmsg"></span></div></section>';
  if(!S.spOpen)return '<section class="card"><div class="row"><span class="sp"><b>¿'+(ymd(t)===ymd(new Date())?'Hoy':'Ese día')+' es un día especial?</b><br><span class="note">Oficina, viaje, integración, cita… Claude ajusta la rutina solo para ese día.</span></span><button class="btn sm" data-act="spopen">Es un día especial</button></div></section>';
  return '<section class="card hero"><h3 style="margin-bottom:6px">Día especial · '+esc(fechaC(t))+'</h3><p class="note" style="margin:0 0 8px">Cuéntalo como se lo dirías a alguien: qué pasa, a qué hora tienes que estar dónde, cómo te mueves, qué no puede fallar.</p>'+
    '<textarea id="spDesc" placeholder="Ej.: Voy a la oficina a una reunión importante. Tengo que estar a las 8:00. Voy en bus, como 1 hora. Vuelvo a trabajar desde la casa a las 2 pm.">'+esc((dr&&dr.desc)||'')+'</textarea>'+
    '<div class="row" style="margin-top:10px">'+(S.sample?'<button class="btn pri" data-act="spai" data-k="'+key+'">Proponer rutina con Claude</button>':'<span class="note">Necesitas abrir la app desde claude.ai para que Claude proponga.</span>')+'<button class="btn ghost" data-act="spclose">Cancelar</button><span class="note" id="spmsg"></span></div></section>';
}

/* ---------- AHORA: la pantalla de entrada ---------- */
function focusBigHtml(){const T=S.cache['timer'];if(tActive(T)&&T.state==='focus'&&((S.cache.settings||{}).focusUI)!==false){const l=tLeft(T);return '<section class="card ink focusbig"><div class="kicker">Modo foco'+(T.src==='screenink'?' · ScreenInk':'')+'</div><div class="num" id="fbig">'+Math.floor(l/60)+':'+pad(l%60)+'</div><div style="margin-top:6px">'+esc(T.taskT||'')+'</div><p class="note" style="margin:8px 0 0">Una sola cosa. El celular, lejos.</p></section>'}return''}
async function nowCardHtml(d,day,p,frog){
  const {cur,next,now}=nowBlock(d,day);
  if(cur){
    const s=mins(cur[0]),e=mins(cur[1]),left=e-now,pct=Math.round((now-s)/(e-s)*100),hk=cur[4];
    let sub=cur[3]==='focus'&&cur[4]==='df1'&&frog&&!frog.done?'Tu rana: '+frog.t:cur[3]==='work'?'Los huecos libres son para la lista de la tarde.':cur[4]==='train'?'Abre Entreno: ahí están series y pesos.':'';
    if(cur[3]==='work'||cur[3]==='admin'){try{const ag=agendaFor(d,p,locksOf(await load('locks'),d),await getSet());
      const nowT=ag.ev.find(v=>v.k==='task'&&!v.x.done&&v.s<=now&&now<v.e),nx=ag.ev.find(v=>v.k==='task'&&!v.x.done&&v.s>now),lk=ag.ev.find(v=>v.k==='lock'&&v.s<=now&&now<v.e);
      sub=lk?'Bloque fijo: '+lk.t+' hasta las '+fromM(lk.e)+'.':nowT?'En tu agenda toca: '+nowT.x.t+' (hasta las '+fromM(nowT.e)+').':nx?'Siguiente tarea a las '+fromM(nx.s)+': '+nx.x.t+'.':ag.over.length?'Tienes '+ag.over.length+' tarea'+(ag.over.length===1?'':'s')+' sin hueco hoy.':sub}catch(e){}}
    const hv=hk?day.habits[hk]:null;
    return '<section class="card ink"><div class="kicker">Ahora · '+cur[0]+'–'+cur[1]+' · quedan '+(left>=60?Math.floor(left/60)+' h '+(left%60)+' min':left+' min')+'</div>'+
      '<div class="row" style="flex-wrap:nowrap;align-items:flex-start"><div class="now-t sp">'+esc(cur[2])+'</div>'+(hk?'<button class="ck'+(hv==='late'?' late':'')+'" data-act="hb" data-k="'+hk+'" aria-pressed="'+(!!hv)+'" aria-label="Marcar '+esc(cur[2])+' como hecho">'+CHECK+'</button>':'')+'</div>'+
      (sub?'<div style="margin-top:2px">'+esc(sub)+'</div>':'')+'<div class="meter"><i style="width:'+pct+'%"></i></div>'+
      (next?'<div class="note" style="margin-top:8px">Sigue a las '+next[0]+': '+esc(next[2])+'</div>':'')+
      (cur[4]==='train'?'<a class="btn sm" href="#entreno" style="margin-top:10px">Abrir entreno</a>':'')+'</section>';
  }
  const bt=bedTime(d),pw0=plannedWake(d,day),late=(bt!=null&&now>=bt)||(!!pw0&&now<mins(pw0));
  return '<section class="card ink"><div class="kicker">'+(late?'Fuera de horario':'Entre bloques')+'</div><div class="now-t">'+(late?'Hora de dormir':'Siguiente: '+(next?esc(next[2]):'nada más hoy'))+'</div>'+
    '<div class="note" style="margin-top:4px">'+(late?'Lo que no hiciste ya quedó registrado. Ciérralo en Hoy si aún no lo hiciste.':next?'A las '+next[0]+'.':'')+'</div></section>';
}
async function vAhora(d){
  const key='day-'+ymd(d),day=await load(key);day.habits=day.habits||{};
  const p=day.plan?ensurePlan(day):null,st=await getSet(),now=d.getHours()*60+d.getMinutes();
  const closed=!!(day.review&&day.review.closedAt),frog=frogLive(p);
  let h=localWarn()+briefCard()+specialBanner(day,d)+wakeCard(d,day)+focusBigHtml()+await nowCardHtml(d,day,p,frog);
  // lo que sigue
  let rows=[];
  if(p){const ag=agendaFor(d,p,locksOf(await load('locks'),d),st);
    const late=ag.ev.filter(v=>v.k==='task'&&!v.x.done&&v.e<=now),up=ag.ev.filter(v=>v.k==='task'&&!v.x.done&&v.e>now);
    rows=late.slice(0,3).map(v=>({v,late:true})).concat(up.slice(0,5).map(v=>({v})));
    if(frog&&!frog.done&&!rows.some(r=>r.v.x.id===frog.id))rows.unshift({v:{x:Object.assign({},frog),s:null}});
    rows.sort((a,c)=>(c.v.x.frog?1:0)-(a.v.x.frog?1:0));
    h+='<section class="card"><div class="row"><h2 style="margin:0">Lo que sigue</h2><span class="sp"></span><span class="note">'+realItems(p).filter(x=>x.done).length+' de '+realItems(p).length+' hechas</span></div>';
    if(rows.length)h+='<ul class="todo" style="margin-top:8px">'+rows.map(({v,late})=>{const x=v.x;
      return '<li><button class="ck" data-act="td" data-k="'+key+'" data-l="'+x.list+'" data-id="'+esc(x.id)+'" aria-pressed="false" aria-label="Marcar '+esc(x.t)+'">'+CHECK+'</button><span class="tx">'+(x.frog?'<span class="tag frog">Rana</span> ':'')+'<span>'+esc(x.t)+'</span>'+
        (v.s!=null?' <span class="note">· '+(late?'era a las ':'')+fromM(v.s)+'</span>':'')+(x.agent?' <span class="tag">Agente</span>':'')+mailA(x)+'</span>'+
        '<button class="go-btn" data-act="focus" data-k="'+key+'" data-l="'+x.list+'" data-id="'+esc(x.id)+'" aria-label="Empezar pomodoro en '+esc(x.t)+'">Foco</button></li>'}).join('')+'</ul>';
    else h+='<p style="margin:8px 0 0">'+(realItems(p).length?'Todo lo del plan está hecho. Bien.':'No hay tareas para hoy.')+'</p>';
    if(ag.over.length)h+='<p class="note" style="margin:8px 0 0">'+ag.over.length+(ag.over.length===1?' tarea no tiene hueco hoy.':' tareas no tienen hueco hoy.')+' <a href="#agenda">Ver agenda</a></p>';
    if(late.length&&!(p.agFrom&&p.agFrom.d===ymd(d)))h+='<button class="btn sm" style="margin-top:8px" data-act="agfrom" data-k="'+key+'" data-v="1">Reacomodar lo atrasado desde ahora</button>';
    h+='</section>';
  }else h+='<section class="card"><p style="margin:0">No hay plan para hoy. <a href="#plan">Hacer el plan</a> o captura abajo lo que vaya surgiendo.</p></section>';
  // pomodoro + agua, compacto
  {const pm=(day.pomos||[]),fmin=pm.reduce((a,x)=>a+(x.min||0),0),fp=pm.reduce((a,x)=>a+(x.p||0),0),T=S.cache['timer'],water=day.water||0;
   h+='<section class="card"><div class="row" style="gap:14px"><div class="sp"><div style="font-size:26px;font-weight:800;line-height:1.1">'+kg(fp)+'</div><div class="note">pomodoros hoy · '+(fmin>=60?Math.floor(fmin/60)+' h '+(fmin%60)+' min':fmin+' min')+' de foco</div>'+
   (st.useSI&&S.siStatus&&S.siStatus.running?'<div class="note">ScreenInk: '+({focus:'foco',short:'descanso',long:'descanso largo'}[S.siStatus.phase]||'')+' · '+Math.ceil((S.siStatus.left||0)/60)+' min</div>':'')+'</div>'+
   (tActive(T)?'<span class="tag">En curso</span>':'<button class="btn sm" data-act="focusfree">Foco libre</button>')+
   '<div style="text-align:right"><div class="note">Agua '+water+'/10</div><div class="row" style="justify-content:flex-end;margin-top:2px;flex-wrap:nowrap"><button class="step" data-act="w" data-d="-1" aria-label="Quitar un vaso">−</button><button class="step" data-act="w" data-d="1" aria-label="Sumar un vaso">+</button></div></div></div></section>'}
  // captura rápida
  h+='<section class="card"><div class="row" style="flex-wrap:nowrap"><input id="quick" placeholder="Anota algo y sigue…" aria-label="Captura rápida" style="flex:1;min-width:0"><button class="btn sm" data-act="quick" title="Agregar a las tareas de hoy">Hoy</button><button class="btn sm ghost" data-act="qinbox" title="Guardar en la bandeja">Bandeja</button></div><p class="note" style="margin:6px 0 0">Hoy = tarea de hoy · Bandeja = para ordenar después</p></section>';
  // coach
  {const co=await load('coach');if(co.next&&co.next.for===ymd(d)&&!closed&&co.next.msg)h+='<section class="card warn"><div class="kicker" style="color:var(--gold)">Tu coach para hoy</div><p style="margin:4px 0 0">'+esc(co.next.msg)+'</p>'+((co.next.riesgos||[]).length?'<details style="margin-top:6px"><summary class="note">Riesgos ('+co.next.riesgos.length+')</summary><ul style="margin:6px 0 0;padding-left:18px;font-size:14px">'+co.next.riesgos.map(r=>'<li>'+esc(r)+'</li>').join('')+'</ul></details>':'')+'</section>'}
  h+='<p class="note" style="text-align:center;margin:4px 0 12px"><a href="#hoy">Gestionar el día (rutina, notas, cierre) →</a></p>';
  V.innerHTML=h;
}
