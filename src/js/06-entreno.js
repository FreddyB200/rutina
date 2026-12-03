/* ---------- ENTRENO ---------- */
async function vEntreno(d){
  const key='day-'+ymd(d),day=await load(key),prog=await load('prog');prog.items=prog.items||{};day.sets=day.sets||{};
  const dow=d.getDay(),auto={1:'A',3:'B',5:'C'}[dow]||null;
  const pick=S.pick||(day.workout&&day.workout.day)||auto;
  const wi=weekInfo(weekNo(d));
  let h=localWarn();
  if(!pick){
    const c=dow===2||dow===4,sat=dow===6,hk=c?'cardio':'bike';
    h+='<section class="card hero"><h2>'+(c?'Hoy toca cardio':sat?'Hoy: bici larga':'Hoy es descanso')+'</h2><p style="margin:0 0 12px">'+(c?'30 min de trote en la caminadora (7–9 km/h) o bici suave, a un ritmo en el que puedas hablar.':sat?'Bici tranquila de 60–90 min.':'Descanso total. El músculo crece hoy.')+'</p>'+
      ((c||sat)?'<button class="btn pri" data-act="hb" data-k="'+hk+'">'+((day.habits||{})[hk]?'Hecho · desmarcar':'Marcar como hecho')+'</button>':'')+'</section>';
    h+='<section class="card"><h3>¿Recuperar un entreno perdido?</h3><p class="note">Solo si te saltaste uno esta semana.</p><div class="seg">'+['A','B','C'].map(k=>'<button data-act="pick" data-d="'+k+'" aria-pressed="false">Día '+k+'</button>').join('')+'</div></section>';
    V.innerHTML=h;return;
  }
  const D=PROG()[pick],manual=pick!==auto&&!(day.workout&&day.workout.done);
  if(manual)h+='<section class="card warn"><div class="row"><span class="sp">'+(auto?'Hoy toca el día '+auto+'; elegiste el '+pick+'.':'Hoy no toca pesas; abriste el día '+pick+' a mano.')+'</span><button class="btn sm" data-act="unpick">'+(auto?'Volver al de hoy':'Quitar')+'</button></div></section>';
  h+='<section class="card hero"><div class="row"><h2 style="margin:0">'+D.name+'</h2><span class="sp"></span><span class="tag">'+(wi.deload?'Descarga':'Reserva: '+wi.rir)+'</span></div>'+
     '<p style="margin:8px 0 0">'+esc(wi.txt)+'.</p><p class="note" style="margin:6px 0 0">Calentamiento 7 min: 2 min de trote suave, círculos de cadera y hombros, 10 sentadillas sin peso, 5 dominadas fáciles.</p>'+
     '<div class="seg" style="margin-top:12px">'+['A','B','C'].map(k=>'<button data-act="pick" data-d="'+k+'" aria-pressed="'+(k===pick)+'">'+k+(k===auto?' · hoy':'')+'</button>').join('')+'</div></section>';
  const res=day.workout&&day.workout.done&&day.workout.day===pick?day.workout.res:null;
  if(res)h+='<section class="card"><h2>Próxima vez</h2><ul style="padding-left:18px;margin:0">'+res.map(r=>'<li style="margin:4px 0"><b>'+esc(r.n)+':</b> '+esc(r.t)+'</li>').join('')+'</ul></section>';
  D.items.forEach(it=>{
    const st=prog.items[it.id]||{t:it.b,l:it.l0,m:0},n=it.fail?1:(wi.deload?Math.ceil(it.s/2):it.s);
    const log=day.sets[it.id]||[],unit=(it.u==='s'?'s':'reps')+(it.side?' '+it.side:'');
    h+='<section class="card ex"><h3>'+esc(it.n)+'</h3><div class="rx">'+
      (it.fail?'<span><b>1 serie al fallo técnico</b></span>'+(st.best?'<span>Récord: <b>'+st.best+'</b></span>':''):'<span><b>'+n+' × '+st.t+'</b> '+esc(unit)+'</span>')+
      '<span>'+esc(it.tempo)+'</span>'+(it.rest?'<span>Descanso <b>'+fmtRest(it.rest)+'</b></span>':'')+'</div>';
    if(it.l0!==null)h+='<div class="load"><button class="step" data-act="ld" data-id="'+it.id+'" data-d="-1" aria-label="Menos peso">−</button><span class="num">'+(st.l>0?kg(st.l)+' kg':'Sin peso')+'</span><button class="step" data-act="ld" data-id="'+it.id+'" data-d="1" aria-label="Más peso">+</button><span class="note">en la mochila</span></div>';
    for(let i=0;i<n;i++){const s=log[i]||{},val=s.r!=null?s.r:(it.fail?'':st.t);
      h+='<div class="set"><span class="si">Serie '+(i+1)+'</span><input type="number" inputmode="numeric" min="0" value="'+esc(val)+'" data-act="rep" data-id="'+it.id+'" data-i="'+i+'" aria-label="Repeticiones serie '+(i+1)+'"><span class="unit">'+esc(it.u==='s'?'segundos':'reps')+'</span><button class="ck" data-act="ok" data-id="'+it.id+'" data-i="'+i+'" aria-pressed="'+(!!s.ok)+'" aria-label="Serie hecha">'+CHECK+'</button></div>'}
    h+='</section>';
  });
  const fin=day.workout&&day.workout.done&&day.workout.day===pick;
  h+='<section class="card"><button class="btn pri" style="width:100%" data-act="fin" '+(fin?'disabled':'')+'>'+(fin?'Entreno cerrado · cargas actualizadas':'Terminar y calcular la próxima sesión')+'</button>'+
     '<p class="note" style="margin:10px 0 0">Regla: si completas todas las series con el objetivo, la próxima sesión sumas 1 repetición (5 s en plancha). Al llegar al tope, subes el peso y vuelves a las repeticiones iniciales. Si fallas el objetivo dos sesiones seguidas, bajas 10 % el peso.</p></section>';
  V.innerHTML=h;
}
function progress(d){
  const key='day-'+ymd(d),day=S.cache[key],prog=S.cache['prog'];prog.items=prog.items||{};
  const pick=S.pick||(day.workout&&day.workout.day)||({1:'A',3:'B',5:'C'}[d.getDay()]);
  const wi=weekInfo(weekNo(d)),res=[];let setsDone=0,setsTot=0;
  PROG()[pick].items.forEach(it=>{
    const st=Object.assign({t:it.b,l:it.l0,m:0},prog.items[it.id]||{});
    const log=(day.sets||{})[it.id]||[];
    if(it.fail){const r=Number((log[0]||{}).r)||0;if(r>(st.best||0)){st.best=r;res.push({n:it.n,t:'Nuevo récord: '+r})}else res.push({n:it.n,t:r?'Hiciste '+r+' (récord '+(st.best||0)+')':'Sin registrar'});prog.items[it.id]=st;return}
    const n=wi.deload?Math.ceil(it.s/2):it.s;setsTot+=n;setsDone+=log.slice(0,n).filter(s=>s&&s.ok).length;
    const all=log.length>=n&&log.slice(0,n).every(s=>s&&s.ok);
    if(!all){res.push({n:it.n,t:'Series incompletas: se repite igual ('+st.t+(it.l0!==null&&st.l>0?' · '+kg(st.l)+' kg':'')+')'});prog.items[it.id]=st;return}
    if(wi.deload){res.push({n:it.n,t:'Descarga: se mantiene '+st.t+(st.l>0?' · '+kg(st.l)+' kg':'')});prog.items[it.id]=st;return}
    const ok=log.slice(0,n).every(s=>Number(s.r)>=st.t),step=stepOf(it);
    if(ok){st.m=0;
      if(st.t+step>it.t){if(it.inc>0){st.l=(st.l||0)+it.inc;st.t=it.b;res.push({n:it.n,t:'Sube a '+kg(st.l)+' kg y vuelve a '+st.t})}else{st.t=it.t;res.push({n:it.n,t:'Tope ('+it.t+'). Lo próximo es una variante más difícil o lastre'})}}
      else{st.t+=step;res.push({n:it.n,t:'Objetivo '+st.t+(st.l>0?' · '+kg(st.l)+' kg':'')})}
    }else{st.m=(st.m||0)+1;
      if(st.m>=2){if(st.l>0)st.l=Math.max(0,Math.round(st.l*0.9*2)/2);st.t=it.b;st.m=0;res.push({n:it.n,t:'Dos sesiones sin el objetivo: baja a '+(st.l>0?kg(st.l)+' kg × ':'')+st.t})}
      else res.push({n:it.n,t:'Repite '+st.t+(st.l>0?' · '+kg(st.l)+' kg':'')+' (primer aviso)'})}
    prog.items[it.id]=st;
  });
  day.workout={day:pick,done:true,res,setsDone,setsTot,at:new Date().toISOString()};day.habits=day.habits||{};day.habits.train=true;
  save('prog');save(key);
}
