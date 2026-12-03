/* ---------- ANÁLISIS ---------- */
function periodData(docs,d,n){const rows=[];for(let i=n-1;i>=0;i--){const dd=addDays(d,-i),ds=ymd(dd);rows.push(Object.assign({ds},dayStats(ds,docs['day-'+ds])))}return rows}
async function vAnal(d){
  const docs=await allDocs(),n=S.period,rows=periodData(docs,d,n),tr=rows.filter(r=>r.tracked);
  const bw=await load('bw');bw.e=bw.e||[];const ins=await load('insights');
  let h=localWarn()+'<section class="card"><div class="row"><span class="sp note">Patrones de tus días. Para ver un día puntual, usa el historial.</span><a class="btn sm pri" href="#wrapped">Tu Wrapped</a><a class="btn sm" href="#historial">Historial</a></div></section><section class="card"><div class="seg">'+[7,14,30].map(k=>'<button data-act="per" data-d="'+k+'" aria-pressed="'+(n===k)+'">'+k+' días</button>').join('')+'</div><p class="note" style="margin:8px 0 0">Días con registro: '+tr.length+' de '+n+'.</p></section>';
  const T={done:0,moved:0,dropped:0,open:0,total:0},byList={manana:[0,0],tarde:[0,0],admin:[0,0]};
  tr.forEach(r=>{Object.keys(r.c).forEach(k=>T[k]+=r.c[k]);T.total+=r.total;r.items.forEach(x=>{byList[x.list][1]++;if(x.done)byList[x.list][0]++})});
  const hp=tr.length?Math.round(tr.reduce((a,r)=>a+r.hp,0)/tr.length*100):0;
  const frogs=tr.filter(r=>r.frog),frogsDone=frogs.filter(r=>r.frog.done).length;
  const trainExp=rows.filter(r=>[1,3,5].includes(r.d.getDay())).length,trainDone=rows.filter(r=>r.workout&&r.workout.done).length;
  const en=tr.filter(r=>en10(r.review)!=null),sl=tr.filter(r=>r.review&&r.review.sleep!==''&&r.review.sleep!=null);
  const avg=(a,f)=>a.length?a.reduce((s,x)=>s+f(x),0)/a.length:null;
  const pctS=(a,b)=>b?Math.round(a/b*100)+'%':'–';
  h+='<section class="card"><h2>Resumen</h2><div class="kpis">'+
    kpi(frogs.length?frogsDone+' / '+frogs.length:'–','ranas tragadas')+kpi(pctS(T.done,T.total),'tareas hechas ('+T.done+' de '+T.total+')')+
    kpi(hp+'%','hábitos cumplidos')+kpi(trainDone+' / '+trainExp,'entrenos de pesas')+
    kpi(kg(Math.round(tr.reduce((a,r)=>a+r.fp,0)*10)/10),'pomodoros ('+(Math.round(tr.reduce((a,r)=>a+r.fmin,0)/6)/10).toString().replace('.',',')+' h de foco)')+kpi(tr.length?kg(Math.round(tr.reduce((a,r)=>a+r.fp,0)/tr.length*10)/10):'–','pomodoros por día')+kpi(avg(en,r=>en10(r.review))!=null?kg(avg(en,r=>en10(r.review)))+'/10':'–','energía promedio')+kpi(avg(sl,r=>Number(r.review.sleep))!=null?kg(avg(sl,r=>Number(r.review.sleep)))+' h':'–','sueño promedio')+
    '</div><p class="note" style="margin:10px 0 0">Mañana: '+pctS(byList.manana[0],byList.manana[1])+' · Tarde: '+pctS(byList.tarde[0],byList.tarde[1])+' · Admin: '+pctS(byList.admin[0],byList.admin[1])+'. Tareas movidas: '+T.moved+', descartadas: '+T.dropped+', sin hacer: '+T.open+'.</p></section>';
  {const ps=postponeStats(docs,d,n),co=await load('coach');
   h+='<section class="card"><h2>Postergación</h2><div class="kpis">'+kpi(String(ps.moved),'tareas movidas a otro día o a la bandeja')+kpi(String(ps.frogMoved),'ranas postergadas')+kpi(ps.frogDays?ps.frogDone+' / '+ps.frogDays:'–','ranas hechas el día que tocaban')+kpi(String(ps.dropped),'tareas descartadas')+'</div>'+
     (ps.top.length?'<div class="lh">Las que más se arrastran</div><ul style="margin:4px 0 0;padding-left:18px">'+ps.top.map(([t,c])=>'<li>'+esc(t)+' <span class="tag">×'+c+'</span></li>').join('')+'</ul>':'')+
     (()=>{const w=whyStats(docs,d,n);return w.length?'<div class="lh">Por qué postergas (lo que respondiste)</div><ul style="margin:4px 0 0;padding-left:18px">'+w.map(([t,c])=>'<li>'+esc(t)+' <span class="tag">×'+c+'</span></li>').join('')+'</ul>'+(w[0][0]==='La evité'&&w[0][1]>=2?'<p class="note" style="margin:6px 0 0">Lo que más se repite es evitarla: parte esas tareas en un primer paso de 25 min.</p>':''):'<p class="note" style="margin:8px 0 0">Cuando muevas una tarea, la app te pregunta por qué. Esas respuestas aparecen aquí.</p>'})()+'</section>';
   {const ns=noteStats(docs,d,n),lt=tr.reduce((a,r)=>a+(r.hl||0),0),sl=tr.filter(r=>r.sleepH!=null);
    if(ns.length||lt||sl.length)h+='<section class="card"><h2>Rutina: notas y horarios</h2><div class="kpis">'+kpi(String(lt),'hábitos hechos tarde')+(sl.length?kpi(kg(Math.round(sl.reduce((a,r)=>a+r.sleepH,0)/sl.length*10)/10)+' h','sueño promedio (de tus horas de dormir y despertar)'):'')+kpi(String(tr.filter(r=>r.special).length),'días especiales')+'</div>'+
      (ns.length?'<div class="lh">Lo que más anotas</div><ul style="margin:4px 0 0;padding-left:18px">'+ns.map(([t,c])=>'<li>'+esc(t)+' <span class="tag">×'+c+'</span></li>').join('')+'</ul>':'')+'</section>'}
   if((co.rules||[]).length)h+='<section class="card warn"><h2>Lo que tu coach aprendió de ti</h2><ul style="margin:0;padding-left:18px">'+co.rules.map(r=>'<li style="margin:4px 0">'+esc(r)+'</li>').join('')+'</ul><p class="note" style="margin:8px 0 0">Se actualiza cada vez que cierras el día y se usa al planear. Última vez: '+esc((co.updatedAt||'').slice(0,10))+'.</p></section>';}
  {const bt={};tr.forEach(r=>r.pomos.forEach(x=>{const k=String(x.t||'Foco');bt[k]=(bt[k]||0)+(x.min||0)}));const arr=Object.entries(bt).sort((a,b)=>b[1]-a[1]).slice(0,10),mx=arr.length?arr[0][1]:1;
   if(arr.length)h+='<section class="card"><h3 style="margin-bottom:6px">Foco por tema</h3><p class="note" style="margin:0 0 6px">Minutos de foco del periodo, de la app y de ScreenInk.</p>'+arr.map(([t,m])=>'<div class="hb"><span>'+esc(t)+'</span><span class="bar"><i style="width:'+Math.round(m/mx*100)+'%"></i></span><span class="d">'+(m>=60?Math.floor(m/60)+'h'+pad(m%60):m+'m')+'</span></div>').join('')+'</section>'}
  const lastByText={};tr.forEach(r=>r.items.forEach(x=>{if(x.carried>=2&&!x.done)lastByText[x.t]=x.carried}));
  const drag=Object.entries(lastByText).sort((a,b)=>b[1]-a[1]);
  if(drag.length)h+='<section class="card warn"><h3>Tareas que se siguen arrastrando</h3><p class="note" style="margin:4px 0 8px">Si una tarea se mueve 2 o más veces, probablemente es muy grande o no está clara. Pártela en un primer paso de 25 min.</p><ul style="margin:0;padding-left:18px">'+drag.map(([t,c])=>'<li>'+esc(t)+' <span class="tag">×'+c+'</span></li>').join('')+'</ul></section>';
  // aprendizajes
  const learns=tr.filter(r=>r.review&&(r.review.learn||r.review.improve||r.review.bad)).reverse();
  h+='<section class="card"><h3 style="margin-bottom:6px">Diario de aprendizajes</h3>'+(learns.length?'<ul class="learn">'+learns.map(r=>'<li><div class="d">'+fechaC(r.d)+'</div>'+(r.review.learn?'<div><b>Aprendí:</b> '+esc(r.review.learn)+'</div>':'')+(r.review.bad?'<div class="note">Falló: '+esc(r.review.bad)+'</div>':'')+(r.review.improve?'<div class="note">Mejorar: '+esc(r.review.improve)+'</div>':'')+'</li>').join('')+'</ul>':'<p class="note" style="margin:0">Aparece aquí lo que escribas al cerrar cada día. Con el tiempo es tu registro de crecimiento.</p>')+'</section>';
  const hs={};tr.forEach(r=>{const hb=(docs['day-'+r.ds]||{}).habits||{};r.ks.forEach(k=>{hs[k]=hs[k]||[0,0];hs[k][1]++;if(hb[k])hs[k][0]++})});
  const hl=Object.entries(hs).map(([k,v])=>[k,v[0]/v[1],v]).sort((a,b)=>a[1]-b[1]);
  if(hl.length)h+='<section class="card"><h3 style="margin-bottom:6px">Hábitos, del más fallado al más firme</h3>'+hl.map(([k,p,v])=>'<div class="hb"><span>'+esc(HAB[k]||k)+'</span><span class="bar"><i style="width:'+Math.round(p*100)+'%"></i></span><span class="d">'+v[0]+'/'+v[1]+'</span></div>').join('')+'</section>';
  const hi=tr.filter(r=>en10(r.review)>=7&&r.total),lo=tr.filter(r=>en10(r.review)!=null&&en10(r.review)<=4&&r.total);
  if(hi.length>=2&&lo.length>=2){const a=avg(hi,r=>r.c.done/r.total),b=avg(lo,r=>r.c.done/r.total);
    h+='<section class="card"><h3>Energía y cumplimiento</h3><p style="margin:6px 0 0">Días con energía 7–10: completaste el '+Math.round(a*100)+'% de las tareas. Días con energía 1–4: el '+Math.round(b*100)+'%.</p><p class="note" style="margin:6px 0 0">Es una relación en tus datos, no una prueba de causa.</p></section>'}
  const last14=periodData(docs,d,14);
  h+='<section class="card"><h3>Hábitos · últimos 14 días</h3><div class="bars">'+last14.map(c=>'<div title="'+c.hd+'/'+c.ks.length+'"><i class="'+(c.tracked?'':'empty')+'" style="height:'+Math.max(2,Math.round(c.hp*100))+'%"></i><small>'+DIAS[c.d.getDay()][0]+'</small></div>').join('')+'</div></section>';
  if(S.sample){const last=(ins.list||[])[0];
    h+='<section class="card ai"><div class="row"><h2 style="margin:0">Análisis con Claude</h2><span class="sp"></span><button class="btn sm pri" data-act="anal">Analizar '+n+' días</button></div><p class="note" id="anmsg" style="margin:6px 0 0">Lee tu registro y tus reflexiones del periodo y te devuelve patrones y 3 ajustes concretos.</p>'+
    (last?'<div style="margin-top:10px"><p class="note" style="margin:0">Último análisis: '+esc(last.at.slice(0,10))+' · '+esc(last.days)+' días</p><p>'+esc(last.r.resumen||'')+'</p>'+(last.r.patrones&&last.r.patrones.length?'<div class="lh">Patrones</div><ul>'+last.r.patrones.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'')+(last.r.ajustes&&last.r.ajustes.length?'<div class="lh">Ajustes</div><ul>'+last.r.ajustes.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'')+(last.r.advertencias&&last.r.advertencias.length?'<p class="note">'+last.r.advertencias.map(esc).join(' ')+'</p>':'')+'</div>':'')+'</section>'}
  const tk=ymd(d),todayW=(bw.e.find(x=>x.d===tk)||{}).kg;
  const byW={};bw.e.forEach(x=>{const m=monday(x.d);(byW[m]=byW[m]||[]).push(x.kg)});
  const wks=Object.keys(byW).sort().slice(-8).map(m=>({m,avg:byW[m].reduce((a,b)=>a+b,0)/byW[m].length}));
  let verdict='Pésate 3 a 4 mañanas por semana, en ayunas y después del baño. El promedio semanal es lo que cuenta.';
  if(wks.length>=2){const ch=wks[wks.length-1].avg-wks[wks.length-2].avg;verdict=ch<0.25?'Subiste '+kg(ch)+' kg esta semana: por debajo de la meta (0,25–0,5). Mantén el batido y agrega unas 300 kcal.':ch>0.5?'Subiste '+kg(ch)+' kg: más rápido de lo ideal. Quita el batido unos días.':'Subiste '+kg(ch)+' kg: justo en la meta. No cambies nada.'}
  const lo2=wks.length?Math.min(...wks.map(w=>w.avg))-0.5:0,hi2=wks.length?Math.max(...wks.map(w=>w.avg))+0.3:1;
  h+='<section class="card"><h2>Peso corporal</h2><div class="row"><input id="bwIn" type="number" inputmode="decimal" step="0.1" placeholder="kg de hoy" value="'+esc(todayW??'')+'" style="max-width:150px"><button class="btn pri" data-act="bw">Guardar</button></div><p style="margin:10px 0 6px">'+esc(verdict)+'</p>'+
    wks.map((w,i)=>{const pv=wks[i-1],dd=pv?w.avg-pv.avg:null,dt=parseD(w.m);return '<div class="wk"><span>Sem. '+dt.getDate()+' '+MES[dt.getMonth()].slice(0,3)+'</span><span class="bar"><i style="width:'+Math.round((w.avg-lo2)/(hi2-lo2)*100)+'%"></i></span><span class="d">'+kg(w.avg)+' kg'+(dd!==null?'<br><span class="note">'+(dd>=0?'+':'')+kg(dd)+'</span>':'')+'</span></div>'}).join('')+'</section>';
  const prog=await load('prog');prog.items=prog.items||{};
  h+='<section class="card"><details><summary>Cargas actuales del entreno</summary><table style="margin-top:8px"><tbody>'+
    ['A','B','C'].map(k=>'<tr><td colspan="2" style="font-weight:600;padding-top:12px">'+PROG()[k].name+'</td></tr>'+PROG()[k].items.map(it=>{const st=prog.items[it.id]||{t:it.b,l:it.l0};
      return '<tr><td>'+esc(it.n)+'</td><td class="n">'+(it.fail?'Récord '+(st.best||0):st.t+(it.u==='s'?' s':'')+(it.l0!==null&&st.l>0?' · '+kg(st.l)+' kg':''))+'</td></tr>'}).join('')).join('')+'</tbody></table></details></section>';
  h+='<section class="card"><h3>Tus datos</h3><p class="note" style="margin:6px 0 10px">Todo el registro, para Obsidian, para tu propia app o para analizarlo en otro lado.</p><div class="row"><button class="btn" data-act="export">Copiar JSON</button><button class="btn" data-act="mdall">Copiar todo en Markdown</button></div><p class="note" id="exmsg" style="margin:8px 0 0"></p></section>';
  V.innerHTML=h;
}
const kpi=(v,l)=>'<div class="kpi"><div class="num">'+esc(v)+'</div><div class="note">'+esc(l)+'</div></div>';
