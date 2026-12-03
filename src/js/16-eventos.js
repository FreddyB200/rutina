/* ================= eventos ================= */
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-act]');if(!b||b.tagName==='INPUT'||b.tagName==='TEXTAREA')return;
  const a=b.dataset.act,d=new Date(),key='day-'+ymd(d);
  if(a==='rest15'&&S.rest){S.rest.end+=15000;$('#rest').classList.remove('go');tick();return}
  if(a==='restx'){stopRest();return}
  if(['tpause','tresume','tstop','tskip','tclose','tnext'].includes(a)){timerAction(a);return}
  if(a==='focus'||a==='focusfree'){let task=null;if(a==='focus'){const k=b.dataset.k,day=await load(k),x=findItem(day,b.dataset.l,b.dataset.id);if(x)task={k,l:b.dataset.l,id:x.id,t:x.t}}
    if(await siReady()){try{await siStart(task);toast('Pomodoro en ScreenInk: '+(task?task.t:'foco libre'),null);setTimeout(()=>siPoll().catch(()=>{}),400)}catch(err){toast('No pude escribirle a ScreenInk: '+String(err&&err.message||err).slice(0,80)+'. Revisa Ajustes → Pomodoro.',null)}return}
    {const st0=await getSet();if(st0.useSI&&S.desk&&S.desk.fs){toast('ScreenInk no recibió la orden: la app de Mac no tiene permiso de archivos. Ve a Ajustes → Pomodoro → Dar permiso.',null);return}}
    if(relayOn()){await relay('start',task);return}
    await startFocus(task);render();return}
  if(a==='notes'){importNotes();return}
  if(a==='inadd'){const ta=$('#inboxIn'),lines=(ta&&ta.value||'').split('\n').map(x=>x.replace(/^\s*[-*•]\s*/,'').trim()).filter(Boolean);if(!lines.length)return;const box=await load('inbox');box.items=box.items||[];lines.forEach(t=>box.items.unshift({id:rid(),t,addedAt:new Date().toISOString()}));save('inbox');render();return}
  if(a==='indel'){const box=await load('inbox'),i=(box.items||[]).findIndex(x=>x.id===b.dataset.id);if(i<0)return;const [it]=box.items.splice(i,1);save('inbox');render();toast('Borrada: '+it.t,async()=>{const bx=await load('inbox');bx.items.splice(i,0,it);save('inbox')});return}
  if(a==='inday'){const box=await load('inbox'),i=(box.items||[]).findIndex(x=>x.id===b.dataset.id);if(i<0)return;const [it]=box.items.splice(i,1);const ds=ymd(addDays(d,Number(b.dataset.o)));await scheduleItem(it,ds,'tarde','');save('inbox');render();toast((b.dataset.o==='0'?'A hoy':'A mañana')+': '+it.t,null);return}
  if(a==='dist'){distribute();return}
  if(a==='propck'){const x=S.proposal[Number(b.dataset.i)];if(x){x.on=x.on===false;b.setAttribute('aria-pressed',String(x.on))}return}
  if(a==='propno'){S.proposal=null;render();return}
  if(a==='propok'){await applyProposal();return}
  if(a==='mail'){mailScan();return}
  if(a==='mailck'){const x=S.mailProp&&S.mailProp.items[Number(b.dataset.i)];if(x){x.on=x.on===false;b.setAttribute('aria-pressed',String(x.on))}return}
  if(a==='mailok'){await mailApply(true);return}
  if(a==='mailno'){await mailApply(false);return}
  if(a==='icatf'){S.cat=b.dataset.c||'';render();return}
  if(a==='ikind'){const box=await load('inbox'),x=(box.items||[]).find(y=>y.id===b.dataset.id);if(x){x.kind=x.kind==='rec'?'tarea':'rec';x.manual=true;save('inbox');render()}return}
  if(a==='agmv'){const dd=parseD(b.dataset.ds),to=b.dataset.to==='inbox'?'inbox':ymd(addDays(dd,1)),xx=findItem(await load('day-'+b.dataset.ds),b.dataset.l,b.dataset.id);await moveItem(dd,b.dataset.l,b.dataset.id,to);if(xx)askWhy('day-'+b.dataset.ds,b.dataset.l,b.dataset.id,xx.t);render();toast(to==='inbox'?'A la bandeja':'Movida al '+fechaC(parseD(to)),null);return}
  if(a==='agsee'){S.agFor=b.dataset.d;location.hash='#agenda';return}
  if(a==='agday'){S.agFor=b.dataset.d;render();return}
  if(a==='agfull'){S.agFull=!S.agFull;render();return}
  if(a==='agfrom'){const day=await load(b.dataset.k),p=ensurePlan(day);if(b.dataset.v==='1'){const n=new Date(),m=Math.ceil((n.getHours()*60+n.getMinutes())/5)*5;p.agFrom={d:ymd(n),at:fromM(m)}}else delete p.agFrom;save(b.dataset.k);render();return}
  if(a==='lkday'){const i=Number(b.dataset.i);S.lkDays=(S.lkDays||[1,2,3,4,5]).slice();const j=S.lkDays.indexOf(i);if(j<0)S.lkDays.push(i);else S.lkDays.splice(j,1);S.lkOnce=false;render();return}
  if(a==='lkonce'){S.lkOnce=!S.lkOnce;render();return}
  if(a==='lkadd'){const t=($('#lkT').value||'').trim(),s1=$('#lkS').value,e1=$('#lkE').value,m=$('#lkmsg');if(!t){m.textContent='Ponle un nombre.';return}if(!s1||!e1||s1>=e1){m.textContent='Revisa las horas.';return}
    const days=S.lkOnce?[]:(S.lkDays||[1,2,3,4,5]);if(!S.lkOnce&&!days.length){m.textContent='Elige al menos un día.';return}
    const L=await load('locks');L.items=L.items||[];L.items.push(Object.assign({id:rid(),t:t.slice(0,80),s:s1,e:e1},S.lkOnce?{date:b.dataset.d}:{days:days.slice()}));save('locks');S.lkOnce=false;render();toast('Bloque fijo agregado: '+t,null);return}
  if(a==='lkdel'){const L=await load('locks'),i=(L.items||[]).findIndex(x=>x.id===b.dataset.id);if(i<0)return;const [it]=L.items.splice(i,1);save('locks');render();toast('Quitado: '+it.t,async()=>{const L2=await load('locks');L2.items.splice(i,0,it);save('locks');render()});return}
  if(a==='padd'){const inp=$('#padd'),t=inp&&inp.value.trim();if(!t)return;const day=await load(b.dataset.k),p=ensurePlan(day),l=$('#paddL').value,e1=Number($('#paddE').value);
    if(realItems(p).some(x=>normT(x.t)===normT(t)&&stOf(x)==='open')){toast('Ya está en el plan: '+t,null);return}
    p[l].push({id:rid(),t,est:e1>0?e1:'',extra:true,addedAt:new Date().toISOString()});save(b.dataset.k);await render();toast('Agregada a '+({manana:'la mañana',tarde:'la tarde',admin:'admin'})[l]+': '+t,null);const n2=$('#padd');if(n2)n2.focus();return}
  if(a==='pdel'){const day=await load(b.dataset.k),p=ensurePlan(day),arr=p[b.dataset.l],i=arr.findIndex(x=>x.id===b.dataset.id);if(i<0)return;const [it]=arr.splice(i,1);
    if(it.frog){const nf=p.manana.find(x=>x.t&&stOf(x)==='open');if(nf){nf.frog=true;p.manana=[nf].concat(p.manana.filter(x=>x!==nf))}}
    save(b.dataset.k);render();toast('Borrada: '+it.t,async()=>{const d2=await load(b.dataset.k),p2=ensurePlan(d2);if(it.frog)LISTS.forEach(([k])=>p2[k].forEach(x=>delete x.frog));p2[b.dataset.l].splice(i,0,it);save(b.dataset.k);render()});return}
  if(a==='undo'){const u=S.undo;S.undo=null;$('#toast').classList.add('hidden');if(u){await u();render()}return}
  if(a==='hb'){const day=await load(key);day.habits=day.habits||{};const k=b.dataset.k;
    if(day.habits[k]){delete day.habits[k]}else{const bl=blocksFor(d,day).find(x=>x[4]===k),nowM=d.getHours()*60+d.getMinutes();let late=bl&&nowM>mins(bl[1])+30;
      if(k==='wake'&&toHM((day.sleep||{}).wake))late=lateMin(d,day)>10;
      day.habits[k]=late?'late':true;if(day.lost)delete day.lost[k];if(late)toast('Marcado como hecho tarde',null)}
    save(key);render();return}
  if(a==='why'){const w=S.why;S.why=null;if(w&&b.dataset.c){const day=await load(w.key),x=findItem(day,w.list,w.id);if(x){x.why=b.dataset.c;save(w.key)}}render();return}
  if(a==='bnote'){S.noteOpen=S.noteOpen===b.dataset.s?null:b.dataset.s;render();return}
  if(a==='bchip'){const day=await load(key);day.bnotes=day.bnotes||{};const n=day.bnotes[b.dataset.s]=day.bnotes[b.dataset.s]||{c:[],t:''};const bl=blocksFor(d,day).find(x=>x[0]===b.dataset.s);if(bl)n.lbl=bl[2];
    const i=n.c.indexOf(b.dataset.c);if(i<0)n.c.push(b.dataset.c);else n.c.splice(i,1);const tv=$('#bnt');if(tv)n.t=tv.value.trim().slice(0,200);save(key);render();return}
  if(a==='bnsave'){const day=await load(key);day.bnotes=day.bnotes||{};const n=day.bnotes[b.dataset.s]=day.bnotes[b.dataset.s]||{c:[],t:''};const bl=blocksFor(d,day).find(x=>x[0]===b.dataset.s);if(bl)n.lbl=bl[2];const tv=$('#bnt');n.t=tv?tv.value.trim().slice(0,200):n.t;
    if(!n.c.length&&!n.t)delete day.bnotes[b.dataset.s];S.noteOpen=null;save(key);render();return}
  if(a==='wsave'){const day=await load(key),w=b.dataset.ontime?plannedWake(d,day):toHM(($('#wkW')||{}).value),bd=toHM(($('#wkB')||{}).value);if(!w)return;
    day.sleep={bed:bd||'',wake:w};day.habits=day.habits||{};const lm=lateMin(d,day);if(lm<=10)day.habits.wake=true;else if(day.habits.wake===true)day.habits.wake='late';
    const sh=sleepHours(day.sleep);if(sh!=null){day.reviewDraft=day.reviewDraft||{};if(day.reviewDraft.sleep==null||day.reviewDraft.sleep==='')day.reviewDraft.sleep=sh}
    save(key);render();return}
  if(a==='wedit'){const day=await load(key);if(day.sleep)day.sleep.wake='';if(day.rescue&&!day.rescue.on)delete day.rescue;save(key);render();return}
  if(a==='rescue'){await activateRescue(d);render();toast('Rescate activo: tu día se reacomodó',null);return}
  if(a==='rescueno'){const day=await load(key);day.rescue={on:false,hidden:true};save(key);render();return}
  if(a==='rescuehide'){const day=await load(key);if(day.rescue)day.rescue.hidden=true;save(key);render();return}
  if(a==='qinbox'){const inp=$('#quick'),t=inp&&inp.value.trim();if(!t)return;const box=await load('inbox');box.items=box.items||[];box.items.unshift({id:rid(),t,addedAt:new Date().toISOString(),src:'captura'});save('inbox');inp.value='';toast('Guardado en la bandeja',null);return}
  if(a==='brief'){let x=null;if(b.dataset.k){x=findItem(await load(b.dataset.k),b.dataset.l,b.dataset.id)}else{const box=await load('inbox');x=(box.items||[]).find(y=>y.id===b.dataset.id)}if(x){S.brief=agentBrief(x);render();window.scrollTo(0,0)}return}
  if(a==='briefx'){S.brief=null;render();return}
  if(a==='briefcp'){const ta=$('#brieftx'),m=$('#briefmsg');try{await navigator.clipboard.writeText(S.brief);m.textContent='Copiado.'}catch(e){if(ta){ta.focus();ta.select()}m.textContent='Selecciona el texto y cópialo (Cmd+C).'}return}
  if(a==='iagent'){const box=await load('inbox'),x=(box.items||[]).find(y=>y.id===b.dataset.id);if(x){x.agent=!x.agent;x.manual=true;save('inbox');render()}return}
  if(a==='spopen'){S.spOpen=true;render();return}
  if(a==='spclose'){S.spOpen=false;render();return}
  if(a==='spai'){specialPropose(planTarget(d));return}
  if(a==='spok'){const day=await load(b.dataset.k),dr=day.specialDraft;if(dr&&dr.blocks){day.special={titulo:dr.titulo,resumen:dr.resumen,blocks:dr.blocks,cambios:dr.cambios,desc:dr.desc,at:new Date().toISOString()};delete day.specialDraft;S.spOpen=false;save(b.dataset.k);render();toast('Rutina provisional activa para ese día',null)}return}
  if(a==='spno'){const day=await load(b.dataset.k);delete day.specialDraft;S.spOpen=false;save(b.dataset.k);render();return}
  if(a==='spoff'){const day=await load(b.dataset.k),old=day.special;delete day.special;save(b.dataset.k);render();toast('Volvió tu rutina normal',async()=>{const d2=await load(b.dataset.k);d2.special=old;save(b.dataset.k);render()});return}
  if(a==='w'){const day=await load(key);day.water=Math.max(0,(day.water||0)+Number(b.dataset.d));save(key);render();return}
  if(a==='td'){const day=await load(b.dataset.k),x=findItem(day,b.dataset.l,b.dataset.id);if(x){x.done=!x.done;x.doneAt=x.done?new Date().toISOString():null;if(x.done)delete x.status;save(b.dataset.k);render()}return}
  if(a==='del'){const k=b.dataset.k,l=b.dataset.l,day=await load(k),arr=day.plan&&day.plan[l];if(!arr)return;const i=arr.findIndex(x=>x.id===b.dataset.id);if(i<0)return;const [it]=arr.splice(i,1);save(k);render();
    toast('Borrada: '+it.t,async()=>{const dd=await load(k);ensurePlan(dd);dd.plan[l].splice(Math.min(i,dd.plan[l].length),0,it);save(k)});return}
  if(a==='quick'){const inp=$('#quick'),t=inp&&inp.value.trim();if(!t)return;const day=await load(key),p=ensurePlan(day);p.tarde.push({id:rid(),t,extra:true,addedAt:new Date().toISOString()});save(key);render();return}
  if(a==='mv'||a==='mvday'||a==='toinbox'){const xx=findItem(await load(key),b.dataset.l,b.dataset.id);if(xx)askWhy(key,b.dataset.l,b.dataset.id,xx.t)}
  if(a==='mv'){await moveToTomorrow(d,b.dataset.l,b.dataset.id);render();return}
  if(a==='mvday'){S.pickDay=null;await moveItem(d,b.dataset.l,b.dataset.id,b.dataset.to);render();toast('Movida al '+fechaC(parseD(b.dataset.to)),null);return}
  if(a==='toinbox'){await moveItem(d,b.dataset.l,b.dataset.id,'inbox');render();toast('A la bandeja: la repartes en la semana',null);return}
  if(a==='pickday'){S.pickDay=S.pickDay===b.dataset.id?null:b.dataset.id;render();return}
  if(a==='drop'){const day=await load(key),x=findItem(day,b.dataset.l,b.dataset.id);if(x){x.status='dropped';askWhy(key,b.dataset.l,b.dataset.id,x.t);save(key);render()}return}
  if(a==='en'){const day=await load(key);day.reviewDraft=day.reviewDraft||{};day.reviewDraft.energy=Number(b.dataset.d);save(key);render();return}
  if(a==='close'){const day=await load(key),dr=day.reviewDraft||{};
    day.review={closedAt:new Date().toISOString(),scale:10,energy:dr.energy||null,sleep:dr.sleep===''||dr.sleep==null?null:Number(dr.sleep),good:dr.good||'',bad:dr.bad||'',learn:dr.learn||'',improve:dr.improve||''};save(key);render();coachUpdate(ymd(d));return}
  if(a==='reopen'){const day=await load(key);if(day.review){day.reviewDraft=Object.assign({},day.review);delete day.review;save(key);render()}return}
  if(a==='pick'){S.pick=b.dataset.d;render();return}
  if(a==='unpick'){S.pick=null;const day=await load(key);if(day.workout&&!day.workout.done){delete day.workout;save(key)}render();window.scrollTo(0,0);return}
  if(a==='ld'){const prog=await load('prog');prog.items=prog.items||{};const it=ALLEXF().find(x=>x.id===b.dataset.id);
    const st=prog.items[it.id]||{t:it.b,l:it.l0,m:0};st.l=Math.max(0,Math.round(((st.l||0)+Number(b.dataset.d)*(it.inc||1))*10)/10);prog.items[it.id]=st;save('prog');render();return}
  if(a==='ok'){const day=await load(key);day.sets=day.sets||{};const id=b.dataset.id,i=Number(b.dataset.i),arr=day.sets[id]=day.sets[id]||[];
    const inp=document.querySelector('input[data-act=rep][data-id="'+id+'"][data-i="'+i+'"]');for(let j=0;j<=i;j++)if(!arr[j])arr[j]={};const s=arr[i];
    s.r=inp&&inp.value!==''?Number(inp.value):s.r;s.ok=!s.ok;b.setAttribute('aria-pressed',String(!!s.ok));save(key);
    if(s.ok){const it=ALLEXF().find(x=>x.id===id);startRest(it.rest,it.n)}return}
  if(a==='fin'){await load('prog');progress(d);S.pick=null;await render();window.scrollTo({top:0,behavior:'smooth'});return}
  if(a==='ai'){organize(false);return}
  if(a==='aifull'){organize(true);return}
  if(a==='pday'){S.planFor=b.dataset.d;S.planEdit=false;render();return}
  if(a==='pest'){const k=b.dataset.k,day=await load(k),x=findItem(day,b.dataset.l,b.dataset.id);if(x){const st=await getSet();x.est=Math.max(0,Math.round((estOf(x,st.focusMin)+Number(b.dataset.d))*2)/2);delete x.min;save(k);render()}return}
  if(a==='goalai'){goalAI(b.dataset.k);return}
  if(a==='goalno'){S.goalSug=null;render();return}
  if(a==='goaluse'){const w=await load(b.dataset.k);w.goals=[0,1,2].map(i=>(S.goalSug.items[i]||{}).objetivo||(w.goals||[])[i]||'');save(b.dataset.k);S.goalSug=null;render();toast('Objetivos de la semana guardados',null);return}
  if(a==='pmv'||a==='pblk'||a==='pfrog'){const k=b.dataset.k,day=await load(k),p=ensurePlan(day);
    if(a==='pmv'){const arr=p[b.dataset.l].filter(x=>x.t&&x.t.trim()),i=arr.findIndex(x=>x.id===b.dataset.id),j=i+Number(b.dataset.d);if(i<0||j<0||j>=arr.length||arr[i].frog||arr[j].frog)return;[arr[i],arr[j]]=[arr[j],arr[i]];p[b.dataset.l]=arr.concat(p[b.dataset.l].filter(x=>!(x.t&&x.t.trim())));
      if(b.dataset.l==='manana'){/* la rana sigue la primera posición solo si el usuario la mueve */}}
    else if(a==='pblk'){const from=p[b.dataset.l],i=from.findIndex(x=>x.id===b.dataset.id);if(i<0)return;const [it]=from.splice(i,1);if(b.dataset.to!=='manana')delete it.frog;p[b.dataset.to].push(it)}
    else{LISTS.forEach(([k])=>p[k].forEach(x=>delete x.frog));const l=b.dataset.l||'manana',i=p[l].findIndex(x=>x.id===b.dataset.id);if(i<0)return;const [it]=p[l].splice(i,1);it.frog=true;p.manana=[it].concat(p.manana);
      const mm=p.manana.filter(x=>x.t&&stOf(x)==='open');if(mm.length>3){const extra=mm[mm.length-1];p.manana=p.manana.filter(x=>x!==extra);p.tarde.unshift(extra)}toast('Nueva rana: '+it.t,null)}
    save(k);render();return}
  if(a==='popt'){S.popt=S.popt===b.dataset.id?null:b.dataset.id;render();return}
  if(a==='pedit'){S.planEdit=true;render();return}
  if(a==='pdone'){S.planEdit=false;render();window.scrollTo(0,0);return}
  if(a==='rescue'){const day=await load(b.dataset.k),p=ensurePlan(day),i=Number(b.dataset.i),x=p.soltar[i];if(x){p.soltar.splice(i,1);p.tarde.push({id:rid(),t:x.t});save(b.dataset.k);render()}return}
  if(a==='add'){const day=await load(b.dataset.k),p=ensurePlan(day);p[b.dataset.l].push(b.dataset.l==='manana'?{id:rid(),t:'',min:''}:{id:rid(),t:''});save(b.dataset.k);await render();const ins=document.querySelectorAll('input[data-act=pt][data-l="'+b.dataset.l+'"]');if(ins.length)ins[ins.length-1].focus();return}
  if(a==='rm'){const day=await load(b.dataset.k),p=ensurePlan(day);p[b.dataset.l]=p[b.dataset.l].filter(x=>x.id!==b.dataset.id);save(b.dataset.k);render();return}
  if(a==='selday'){S.sel=b.dataset.d;render();return}
  if(a==='mon'){S.month=new Date(S.month.getFullYear(),S.month.getMonth()+Number(b.dataset.d),1);render();return}
  if(a==='per'){S.period=Number(b.dataset.d);render();return}
  if(a==='anal'){analyze();return}
  if(a==='mdcopy'){const ds=b.dataset.d,docs=await allDocs(),m=$('#mdmsg');try{await navigator.clipboard.writeText(dayMarkdown(ds,docs['day-'+ds]||{}));m.textContent='Copiada. Pégala en una nota llamada '+ds+'.'}catch(err){m.textContent='Tu navegador no dejó copiar.'}return}
  if(a==='export'||a==='mdall'){const docs=await allDocs(),m=$('#exmsg');let txt;
    if(a==='export')txt=JSON.stringify(docs,null,2);else txt=Object.keys(docs).filter(k=>k.startsWith('day-')&&dayStats(k.slice(4),docs[k]).tracked).sort().map(k=>dayMarkdown(k.slice(4),docs[k])).join('\n\n---\n\n');
    try{await navigator.clipboard.writeText(txt);m.textContent='Copiado.'}catch(err){m.textContent='Tu navegador no dejó copiar.'}return}
  if(a==='bw'){const v=parseFloat(String($('#bwIn').value).replace(',','.'));if(!(v>25&&v<250))return;const bw=await load('bw');bw.e=(bw.e||[]).filter(x=>x.d!==ymd(d));bw.e.push({d:ymd(d),kg:Math.round(v*10)/10});bw.e.sort((x,y)=>x.d<y.d?-1:1);save('bw');render();return}
  if(a==='wrper'){S.wrPer=b.dataset.p;render();return}
  if(a==='wrnav'){const sc=document.querySelector('.wrap-sl');if(sc)sc.scrollBy({left:Number(b.dataset.d)*sc.clientWidth*0.9,behavior:'smooth'});return}
  if(a==='wrai'){wrAI();return}
  if(a==='wrcopy'){const m=$('#wrmsg');try{await navigator.clipboard.writeText('Mi Wrapped de productividad\n'+S.wrText);m.textContent='Copiado.'}catch(e){m.textContent='No se pudo copiar aquí.'}return}
  if(a==='rday'){S.rDay=Number(b.dataset.i);render();return}
  if(a==='radd'){const w=S.rDay!=null?S.rDay:d.getDay(),bl=routineDay(w),last=bl.length?bl[bl.length-1][1]:'09:00';const st0=mins(toHM(last)||'09:00');bl.push([fromM(Math.min(st0,1410)),fromM(Math.min(st0+30,1439)),'Nuevo bloque','rit',null]);save('routine');render();return}
  if(a==='rdel'){const w=S.rDay!=null?S.rDay:d.getDay(),bl=routineDay(w),[it]=bl.splice(Number(b.dataset.i),1);save('routine');render();toast('Quitado: '+it[2],async()=>{routineDay(w).splice(Number(b.dataset.i),0,it);save('routine');render()});return}
  if(a==='rreset'){const w=S.rDay!=null?S.rDay:d.getDay(),R=S.cache['routine'];const old=R.days[w];delete R.days[w];save('routine');render();toast('El '+DOWN[w].toLowerCase()+' volvió al horario original',async()=>{S.cache['routine'].days[w]=old;save('routine');render()});return}
  if(a==='rcopy'){const w=S.rDay!=null?S.rDay:d.getDay(),to=Number(b.dataset.i),R=S.cache['routine']=S.cache['routine']||{};R.days=R.days||{};const old=R.days[to];R.days[to]=routineDay(w).map(x=>x.slice());save('routine');render();toast('Copiado al '+DOWN[to].toLowerCase(),async()=>{if(old)S.cache['routine'].days[to]=old;else delete S.cache['routine'].days[to];save('routine');render()});return}
  if(a==='pexadd'){const P=progEdit(),k=b.dataset.d;P[k].items.push({id:k+'_'+rid(),n:'Nuevo ejercicio',s:3,b:8,t:12,u:'reps',side:'',tempo:'Controlado',rest:90,inc:0,l0:null});save('program');render();return}
  if(a==='pexdel'){const P=progEdit(),k=b.dataset.d,i=Number(b.dataset.i),[it]=P[k].items.splice(i,1);save('program');render();toast('Quitado: '+it.n,async()=>{progEdit()[k].items.splice(i,0,it);save('program');render()});return}
  if(a==='pexreset'){const old=S.cache['program'].days;delete S.cache['program'].days;save('program');render();toast('Ejercicios originales',async()=>{S.cache['program'].days=old;save('program');render()});return}
  if(a==='siperm'){try{await S.desk.permissions.request(['full-access'])}catch(err){}S.siDiagR=await siDiag();render();return}
  if(a==='sidiag'){S.siDiagR=null;render();S.siDiagR=await siDiag();render();return}
  if(a==='deskperm'){try{await S.desk.permissions.request(['notifications','menu-bar'])}catch(err){}render();return}
  if(a==='obsall'){vaultSync(true);return}
  if(a==='install'){try{await S.desk.install.request()}catch(err){}return}
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='padd'){e.preventDefault();const b=document.querySelector('[data-act=padd]');if(b)b.click();return}if(e.key==='Enter'&&e.target.id==='quick'){e.preventDefault();const b=document.querySelector('[data-act=quick]');if(b)b.click()}});
document.addEventListener('toggle',e=>{if(e.target.id==='dayDet')S.openDay=e.target.open;if(e.target.id==='rDet'&&e.target.open&&S.rDay==null)S.rDay=new Date().getDay()},true);
document.addEventListener('input',async e=>{
  const el=e.target,act=el.dataset.act;
  if(act==='rep'){const k='day-'+ymd(new Date()),day=await load(k);day.sets=day.sets||{};const arr=day.sets[el.dataset.id]=day.sets[el.dataset.id]||[];const i=Number(el.dataset.i);
    for(let j=0;j<=i;j++)if(!arr[j])arr[j]={};arr[i].r=el.value===''?null:Number(el.value);save(k);return}
  if(act==='pt'||act==='pm'){const day=await load(el.dataset.k),x=findItem(day,el.dataset.l,el.dataset.id);if(x){if(act==='pt')x.t=el.value;else{x.est=el.value===''?'':Number(String(el.value).replace(',','.'));delete x.min}save(el.dataset.k)}return}
  if(el.id==='dump'||el.id==='nota'){const day=await load(el.dataset.k),p=ensurePlan(day);if(el.id==='dump')p.dump=el.value;else p.nota=el.value;save(el.dataset.k);return}
  if(el.dataset.rv){const k='day-'+ymd(new Date()),day=await load(k);day.reviewDraft=day.reviewDraft||{};day.reviewDraft[el.dataset.rv]=el.value;save(k);return}
  if(el.dataset.gq!=null){const w=await load(el.dataset.k);w.q=w.q||{};w.q[el.dataset.gq]=el.value;save(el.dataset.k);return}
  if(el.dataset.goal!=null){const w=await load(el.dataset.k);w.goals=w.goals||['','',''];w.goals[Number(el.dataset.goal)]=el.value;save(el.dataset.k);return}
  if(el.id==='ctx'){const c=await load('context');c.text=el.value;save('context');return}
  if(el.dataset.set){const s2=await load('settings');const k=el.dataset.set;s2[k]=el.type==='number'?Math.max(1,Math.min(180,Number(el.value)||0)):el.type==='checkbox'?el.checked:el.value.trim();save('settings');return}
  if(el.id==='obsPath'){const s=await load('settings');s.vaultPath=el.value.trim();save('settings');return}
});
document.addEventListener('change',async e=>{const el=e.target;
  if(el.dataset&&el.dataset.rb!=null){const w=S.rDay!=null?S.rDay:new Date().getDay(),bl=routineDay(w),i=Number(el.dataset.i),f=Number(el.dataset.rb);if(!bl[i])return;
    let v=el.value;if(f===0&&toHM(v)&&toHM(bl[i][0])&&toHM(bl[i][1])){const du=Math.max(5,mins(bl[i][1])-mins(bl[i][0]));bl[i][1]=fromM(Math.min(1439,mins(v)+du))}if(f<=1)v=toHM(v)||bl[i][f];else if(f===2)v=String(v).trim().slice(0,90)||bl[i][2];else if(f===4)v=v||null;bl[i][f]=v;save('routine');if(f!==2)render();return}
  if(el.dataset&&el.dataset.pe){const P=progEdit(),it=P[el.dataset.d]&&P[el.dataset.d].items[Number(el.dataset.i)];if(!it)return;const f=el.dataset.pe;
    if(f==='n')it.n=String(el.value).trim().slice(0,80)||it.n;else{const v=Math.max(0,Number(el.value)||0);it[f]=f==='s'?Math.min(10,Math.max(1,Math.round(v))):Math.round(v)}if(it.t<it.b)it.t=it.b;save('program');return}
  if(el.dataset&&el.dataset.start){const pf=await load('profile');if(/^\d{4}-\d{2}-\d{2}$/.test(el.value)){pf.start=el.value;save('profile');render()}return}
  if(el.dataset&&el.dataset.prof){const pf=await load('profile');pf[el.dataset.prof]=String(el.value).trim().slice(0,el.dataset.prof==='name'?40:1500);save('profile');return}if(el.dataset&&el.dataset.icat){const box=await load('inbox'),x=(box.items||[]).find(y=>y.id===el.dataset.icat);if(x){x.cat=el.value;x.manual=true;save('inbox');render()}return}if(el.type==='checkbox'&&el.dataset.set){const s2=await load('settings');s2[el.dataset.set]=el.checked;if(el.dataset.set==='useSI'&&el.checked){s2.siSince=s2.siSince||new Date().toISOString();try{if(S.desk&&S.desk.permissions)await S.desk.permissions.request(['full-access'])}catch(err){}}
  if(el.dataset.set==='siAuto'&&await siReady()){try{await S.desk.fs.writeFile(SI_DIR+'/command.json',JSON.stringify({id:rid()+'-'+Date.now(),action:'noop',autoStart:el.checked}),'utf8')}catch(err){}}
  save('settings');applyLook();render()}});
window.addEventListener('hashchange',()=>{window.scrollTo(0,0);if(route()!=='plan'){S.planFor=null;S.planEdit=false}render()});
async function refresh(){if(document.visibilityState==='visible'&&!pending()){const ae=document.activeElement;if(ae&&(ae.tagName==='INPUT'||ae.tagName==='TEXTAREA'))return;S.cache={};await load('timer');await getSet();render();paintTimer()}}
document.addEventListener('visibilitychange',refresh);
setInterval(()=>{if(route()==='hoy')refresh();else updateTray()},60000);
setInterval(notifyTick,20000);
setInterval(timerTick,1000);
setInterval(()=>{siPoll().catch(()=>{})},3000);
setInterval(()=>{if(!(S.desk&&S.desk.fs))syncTimerDoc()},5000);
