/* ---------- WRAPPED: tu resumen con datos curiosos (semana, mes, año) ---------- */
const WR_PER={semana:'Esta semana',mes:'Este mes',anio:'Este año'};
const MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
function wrRange(d,per,prev){
  if(per==='semana'){const m=parseD(monday(d));return prev?[addDays(m,-7),addDays(m,-1)]:[m,d]}
  if(per==='mes'){const a=new Date(d.getFullYear(),d.getMonth()+(prev?-1:0),1);return[a,prev?new Date(d.getFullYear(),d.getMonth(),0):d]}
  const a=new Date(d.getFullYear()-(prev?1:0),0,1);return[a,prev?new Date(d.getFullYear()-1,11,31):d];
}
const wrPrevName=per=>({semana:'la semana pasada',mes:'el mes pasado',anio:'el año pasado'})[per];
function wrDays(docs,a,b){const out=[];for(let t=new Date(a);t<=b;t=addDays(t,1)){const ds=ymd(t),doc=docs['day-'+ds];out.push(Object.assign({ds,doc:doc||{}},dayStats(ds,doc)))}return out}
function wrStreak(rows,test){let best=0,cur=0,end=null,bestEnd=null;rows.forEach(r=>{if(!r.tracked){cur=0;return}if(test(r)){cur++;if(cur>best){best=cur;bestEnd=r.ds}}else cur=0});return{n:best,end:bestEnd}}
const bedMin=t=>{const m=mins(t);return m<720?m+1440:m};
function wrStats(docs,a,b){
  const rows=wrDays(docs,a,b),tr=rows.filter(r=>r.tracked),o={days:tr.length,span:rows.length};
  o.tasksDone=tr.reduce((s,r)=>s+r.c.done,0);o.tasksTotal=tr.reduce((s,r)=>s+r.total,0);o.moved=tr.reduce((s,r)=>s+r.c.moved,0);o.dropped=tr.reduce((s,r)=>s+r.c.dropped,0);
  const fr=tr.map(r=>frogOf(r.doc.plan)).filter(Boolean);o.frogDays=fr.length;o.frogsDone=fr.filter(x=>x.done).length;
  o.fp=tr.reduce((s,r)=>s+(r.fp||0),0);o.fmin=tr.reduce((s,r)=>s+(r.fmin||0),0);
  const topic={};tr.forEach(r=>r.pomos.forEach(p=>{const k=String(p.t||'Foco libre').slice(0,60);topic[k]=(topic[k]||0)+(p.min||0)}));o.topTopic=Object.entries(topic).sort((x,y)=>y[1]-x[1])[0]||null;
  o.procStreak=wrStreak(rows,r=>r.c.moved+r.c.dropped>0);o.frogStreak=wrStreak(rows,r=>{const f=frogOf(r.doc.plan);return !!(f&&f.done)});
  o.procDays=tr.filter(r=>r.c.moved+r.c.dropped>0).length;
  const carr={};tr.forEach(r=>r.items.forEach(x=>{if(x.carried){const k=normT(x.t);if(!carr[k]||x.carried>carr[k].n)carr[k]={t:x.t,n:x.carried}}}));o.mostCarried=Object.values(carr).sort((x,y)=>y.n-x.n)[0]||null;
  const why={};tr.forEach(r=>r.items.forEach(x=>{if(x.why)why[x.why]=(why[x.why]||0)+1}));o.topWhy=Object.entries(why).sort((x,y)=>y[1]-x[1])[0]||null;o.whyTotal=Object.values(why).reduce((s,v)=>s+v,0);
  const chip={};tr.forEach(r=>Object.values(r.doc.bnotes||{}).forEach(n=>(n.c||[]).forEach(c=>{chip[c]=(chip[c]||0)+1})));o.topChip=Object.entries(chip).sort((x,y)=>y[1]-x[1])[0]||null;
  const sl=tr.filter(r=>r.sleepH!=null);o.sleepAvg=sl.length?Math.round(sl.reduce((s,r)=>s+r.sleepH,0)/sl.length*10)/10:null;o.sleepN=sl.length;
  const beds=tr.filter(r=>toHM((r.doc.sleep||{}).bed));if(beds.length){const lb=beds.reduce((x,y)=>bedMin(y.doc.sleep.bed)>bedMin(x.doc.sleep.bed)?y:x);o.latestBed={t:lb.doc.sleep.bed,ds:lb.ds}}
  const wks=tr.filter(r=>toHM((r.doc.sleep||{}).wake));if(wks.length){const ew=wks.reduce((x,y)=>mins(y.doc.sleep.wake)<mins(x.doc.sleep.wake)?y:x);o.earliestWake={t:ew.doc.sleep.wake,ds:ew.ds}}
  o.rescues=tr.filter(r=>r.doc.rescue&&r.doc.rescue.on).length;o.late=tr.reduce((s,r)=>s+(r.hl||0),0);o.special=tr.filter(r=>r.special).length;
  const hab={};tr.forEach(r=>r.ks.forEach(k=>{hab[k]=hab[k]||[0,0];hab[k][1]++;if((r.doc.habits||{})[k])hab[k][0]++}));
  const hr=Object.entries(hab).filter(([k,v])=>v[1]>=Math.min(3,tr.length)).map(([k,v])=>({k,p:v[0]/v[1],n:v[1]})).sort((x,y)=>y.p-x.p);o.bestHab=hr[0]||null;o.worstHab=hr.length>1?hr[hr.length-1]:null;
  const wd={};tr.forEach(r=>{if(!r.total)return;const w=r.d.getDay();wd[w]=wd[w]||[0,0,0];wd[w][0]+=r.c.done;wd[w][1]+=r.total;wd[w][2]++});
  const wr=Object.entries(wd).map(([w,v])=>({w:+w,p:v[0]/v[1]})).sort((x,y)=>y.p-x.p);o.bestDay=wr.length>1&&wr[0].p-wr[wr.length-1].p>=0.1?wr[0]:null;o.worstDay=o.bestDay?wr[wr.length-1]:null;
  o.water=tr.reduce((s,r)=>s+(r.water||0),0);o.workouts=tr.filter(r=>r.workout&&r.workout.done).length;
  return o;
}
function wrDelta(cur,prev,unit,lessIsBetter){if(prev==null||cur==null)return'';const d=Math.round((cur-prev)*10)/10;if(!d)return'Igual que '+S.wrPrevTxt+'.';
  const more=d>0,ab=Math.abs(d),abs=kg(ab);if(ab===1&&unit.endsWith('s'))unit=unit.slice(0,-1);return abs+' '+unit+(more?' más':' menos')+' que '+S.wrPrevTxt+(lessIsBetter===undefined?'.':((more!==lessIsBetter)?'. Bien.':'. Ojo.'))}
const fdate=ds=>{const t=parseD(ds);return t.getDate()+' de '+MESES[t.getMonth()]};
function wrPersona(o){
  if(!o.days)return null;
  const fr=o.frogDays?o.frogsDone/o.frogDays:0,tp=o.tasksTotal?o.tasksDone/o.tasksTotal:0;
  if(o.frogStreak.n>=5)return['Devorador de ranas','Te comiste la rana '+o.frogStreak.n+' días seguidos. Las ranas te tienen miedo.'];
  if(o.fmin>=60*Math.max(10,o.days*2))return['Monje del foco','Promediaste '+kg(Math.round(o.fmin/o.days/6)/10)+' h de foco por día. Silencio, que estás trabajando.'];
  if(o.rescues>=3)return['Rey del rescate','Activaste el rescate '+o.rescues+' veces y aun así sacaste el día. Caes, pero te levantas (tarde).'];
  if(o.procStreak.n>=3)return['Postergador profesional','Postergaste '+o.procStreak.n+' días seguidos. Si postergar fuera deporte, ya tendrías medalla.'];
  if(fr>=0.7)return['Cazador de ranas','Te comiste '+Math.round(fr*100)+'% de tus ranas. Eso es tragar sapos con estilo.'];
  if(tp>=0.7)return['Máquina de tachar','Terminaste '+Math.round(tp*100)+'% de lo que planeaste. Tu checklist sufre.'];
  return['En construcción','Todavía hay pocos datos para darte un título. Sigue registrando y vuelve en unas semanas.'];
}
function wrSlides(o,p,per,a,b){
  S.wrPrevTxt=S.wrPrevTxt.replace(/^(la semana pasada|el mes pasado|el año pasado).*$/,'$1')+(o.span<({semana:7,mes:28,anio:365})[per]?' a esta misma altura':'');
  const S2=[],nm=who()==='la persona'?'':who();
  const rng=per==='anio'?'Tu '+a.getFullYear():per==='mes'?'Tu '+MESES[a.getMonth()]:'Tu semana del '+fdate(ymd(a));
  S2.push({k:'Wrapped',n:rng,l:(nm?nm+', ':'')+'esto fue lo que pasó'+(o.days?' en '+o.days+(o.days===1?' día registrado.':' días registrados.'):'. Todavía no hay días registrados.')});
  if(!o.days)return S2;
  if(o.fmin)S2.push({k:'Foco',n:(o.fmin>=60?kg(Math.round(o.fmin/6)/10)+' h':o.fmin+' min'),l:'de foco profundo, en '+kg(Math.round(o.fp*10)/10)+' pomodoros.'+(o.topTopic?' Tu tema estrella: «'+o.topTopic[0]+'» con '+Math.round(o.topTopic[1])+' min.':''),c:wrDelta(Math.round(o.fmin/6)/10,p&&p.days?Math.round(p.fmin/6)/10:null,'h',false)});
  if(o.frogDays)S2.push({k:'La rana',n:o.frogsDone+' de '+o.frogDays,l:'ranas comidas.'+(o.frogStreak.n>=2?' Tu mejor racha: '+o.frogStreak.n+' días seguidos (hasta el '+fdate(o.frogStreak.end)+').':''),c:wrDelta(o.frogsDone,p&&p.days?p.frogsDone:null,'ranas',false)});
  if(o.procStreak.n>=2)S2.push({k:'Confesión',n:o.procStreak.n+' días',l:'seguidos postergando algo (hasta el '+fdate(o.procStreak.end)+').',c:p&&p.days?wrDelta(o.procStreak.n,p.procStreak.n,'días',true):''});
  else if(o.procDays===0&&o.tasksTotal)S2.push({k:'Cero excusas',n:'0',l:'días postergando. ¿Quién eres y qué hiciste con el otro?'});
  if(o.mostCarried&&o.mostCarried.n>=2)S2.push({k:'La eterna',n:'×'+o.mostCarried.n,l:'«'+o.mostCarried.t+'» se fue arrastrando de día en día. Ya es parte de la familia.'});
  if(o.topWhy)S2.push({k:'Tu excusa favorita',n:o.topWhy[0],l:'la usaste '+o.topWhy[1]+(o.topWhy[1]===1?' vez':' veces')+' de '+o.whyTotal+' razones.'+(o.topWhy[0]==='La evité'?' Al menos eres honesto.':'')});
  if(o.tasksTotal)S2.push({k:'Tareas',n:o.tasksDone+' / '+o.tasksTotal,l:'tareas terminadas ('+Math.round(o.tasksDone/o.tasksTotal*100)+'%). '+o.moved+' movidas y '+o.dropped+' soltadas.',c:wrDelta(o.tasksDone,p&&p.days?p.tasksDone:null,'tareas',false)});
  if(o.bestDay)S2.push({k:'Tu mejor día',n:DIAS[o.bestDay.w],l:'terminas el '+Math.round(o.bestDay.p*100)+'% de lo planeado. El peor: '+DIAS[o.worstDay.w].toLowerCase()+' ('+Math.round(o.worstDay.p*100)+'%).'});
  if(o.sleepN)S2.push({k:'Sueño',n:kg(o.sleepAvg)+' h',l:'de sueño en promedio.'+(o.latestBed?' La noche más larga: te dormiste a las '+o.latestBed.t+' (el '+fdate(o.latestBed.ds)+').':'')+(o.earliestWake?' El madrugón récord: '+o.earliestWake.t+'.':''),c:wrDelta(o.sleepAvg,p&&p.sleepN?p.sleepAvg:null,'h',false)});
  if(!o.rescues&&o.late)S2.push({k:'Tarde, pero hecho',n:String(o.late),l:(o.late===1?'hábito hecho':'hábitos hechos')+' más de 30 minutos tarde. Cuenta, pero no es lo mismo.'});
  else if(o.rescues)S2.push({k:'Rescates',n:String(o.rescues),l:(o.rescues===1?'día rescatado':'días rescatados')+' después de despertar tarde, y '+o.late+(o.late===1?' hábito hecho tarde.':' hábitos hechos tarde.')+(o.late?' Tarde, pero hechos.':'')});
  if(o.bestHab)S2.push({k:'Hábitos',n:Math.round(o.bestHab.p*100)+'%',l:'«'+(HAB[o.bestHab.k]||o.bestHab.k)+'» es tu hábito más fiel.'+(o.worstHab&&o.worstHab.p<o.bestHab.p?' El que más te cuesta: «'+(HAB[o.worstHab.k]||o.worstHab.k)+'» ('+Math.round(o.worstHab.p*100)+'%).':'')});
  if(o.topChip)S2.push({k:'Lo que más anotaste',n:'«'+o.topChip[0]+'»',l:o.topChip[1]+(o.topChip[1]===1?' vez':' veces')+' en tus notas de la rutina.'});
  if(o.workouts)S2.push({k:'Cuerpo',n:String(o.workouts),l:(o.workouts===1?'entreno cerrado':'entrenos cerrados')+' y '+o.water+' vasos de agua.'});
  else if(o.water)S2.push({k:'Hidratación',n:o.water+' vasos',l:'de agua'+(o.water>=50?': como '+Math.round(o.water*0.25)+' litros. Eres más agua que persona.':'.')});
  const pr=wrPersona(o);if(pr)S2.push({k:'Tu título',n:pr[0],l:pr[1],final:true});
  return S2;
}
async function vWrapped(d){
  const per=S.wrPer||'semana',docs=await allDocs(),[a,b]=wrRange(d,per,false),[pa,pb]=wrRange(d,per,true);
  S.wrPrevTxt=wrPrevName(per);
  // Comparación justa: el mismo tramo del periodo anterior (si vas en el día 3 del mes, contra los 3 primeros días del mes pasado).
  const span=Math.round((parseD(ymd(b))-parseD(ymd(a)))/864e5),pEnd=addDays(pa,span)<pb?addDays(pa,span):pb;
  const o=wrStats(docs,a,b),p=wrStats(docs,pa,pEnd),sl=wrSlides(o,p,per,a,b);S.wrText=sl.map(x=>x.k+': '+x.n+' — '+x.l+(x.c?' '+x.c:'')).join('\n');
  let h=localWarn()+'<section class="card"><div class="seg">'+Object.keys(WR_PER).map(k=>'<button data-act="wrper" data-p="'+k+'" aria-pressed="'+(k===per)+'">'+WR_PER[k]+'</button>').join('')+'</div>'+
    '<p class="note" style="margin:8px 0 0">Desliza las tarjetas. Las comparaciones son contra '+S.wrPrevTxt+(p.days?'':' (sin datos todavía)')+'.</p></section>';
  h+='<div class="wrap-sl" tabindex="0" aria-label="Tarjetas del resumen">'+sl.map((x,i)=>'<section class="wcard w'+(i%4)+(x.final?' wfinal':'')+'"><div class="wk">'+esc(x.k)+'</div><div class="wn">'+esc(x.n)+'</div><p class="wl">'+esc(x.l)+'</p>'+(x.c?'<p class="wc">'+esc(x.c)+'</p>':'')+'<div class="wpg">'+(i+1)+' / '+sl.length+'</div></section>').join('')+'</div>';
  h+='<div class="row" style="justify-content:center;margin:10px 0"><button class="btn sm ghost" data-act="wrnav" data-d="-1" aria-label="Tarjeta anterior">←</button><button class="btn sm ghost" data-act="wrnav" data-d="1" aria-label="Tarjeta siguiente">→</button></div>';
  h+='<section class="card"><div class="row">'+(S.sample&&o.days?'<button class="btn pri" data-act="wrai">Que Claude lo cuente</button>':'')+'<button class="btn" data-act="wrcopy">Copiar resumen</button><span class="note" id="wrmsg"></span></div>'+
    (S.wrAI&&S.wrAI.per===per?'<div style="margin-top:12px;font-size:17px;line-height:1.55">'+S.wrAI.txt.split('\n').filter(Boolean).map(l=>'<p style="margin:0 0 8px">'+esc(l)+'</p>').join('')+'</div>':'')+
    (o.days<5?'<p class="note" style="margin:10px 0 0">Con pocos días el resumen sale corto. En unas semanas va a tener más jugo.</p>':'')+'</section>';
  V.innerHTML=h;
}
async function wrAI(){
  const per=S.wrPer||'semana',msg=$('#wrmsg'),btn=document.querySelector('[data-act=wrai]');if(btn)btn.disabled=true;msg.textContent='Claude está escribiendo…';
  const prompt='Escribe el "Wrapped" de productividad de '+who()+', al estilo de Spotify Wrapped: en español, cercano, con humor y algo de picardía, pero honesto y útil. Periodo: '+WR_PER[per].toLowerCase()+'.\n'+
    'Usa SOLO estos datos, sin inventar números (las comparaciones son contra '+S.wrPrevTxt+'):\n'+S.wrText+'\n\n'+
    'Formato: 5 a 7 líneas cortas, cada una un dato con su chiste o su lectura, y una última línea con UN consejo concreto para el próximo periodo. Sin emojis, sin listas con viñetas, sin títulos.\n'+
    'Responde SOLO JSON: {"texto":"línea 1\\nlínea 2\\n..."}';
  try{const r=await S.sample.json(prompt,{modelTier:'default'});const t=r&&typeof r.texto==='string'?r.texto.trim().slice(0,1500):'';if(!t)throw new Error('vacío');S.wrAI={per,txt:t};render()}
  catch(e){if(btn)btn.disabled=false;msg.textContent=e&&e.code==='rate_limited'?'Demasiadas solicitudes. Intenta en un minuto.':'No se pudo. Intenta de nuevo.'}
}
