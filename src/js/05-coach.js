/* ---------- COACH: aprende de cada cierre ---------- */
function dayExtras(doc){doc=doc||{};const hb=doc.habits||{},sl=doc.sleep||{},bn=doc.bnotes||{};
  const o={};if(toHM(sl.wake))o.desperto=sl.wake;if(toHM(sl.bed))o.se_durmio=sl.bed;const sh=sleepHours(sl);if(sh!=null)o.horas_sueno=sh;
  const late=Object.keys(hb).filter(k=>hb[k]==='late').map(k=>HAB[k]||k);if(late.length)o.habitos_tarde=late;
  const lost=Object.keys(doc.lost||{}).map(k=>HAB[k]||k);if(lost.length)o.perdidos_por_despertar_tarde=lost;
  const notes=Object.keys(bn).map(k=>{const x=bn[k];return (x.lbl||k)+': '+[].concat(x.c||[]).concat(x.t?[x.t]:[]).join(', ')}).filter(Boolean);if(notes.length)o.notas_rutina=notes.slice(0,12);
  const why=realItems(doc.plan).filter(x=>x.why).map(x=>String(x.t).slice(0,60)+' → '+x.why);if(why.length)o.razones_postergar=why;
  if(doc.special&&doc.special.blocks)o.dia_especial=doc.special.titulo||doc.special.desc||'sí';if(doc.rescue&&doc.rescue.on)o.modo_rescate=true;
  return o}
function whyStats(docs,d,n){const c={};periodData(docs,d,n).forEach(r=>r.items.forEach(x=>{if(x.why)c[x.why]=(c[x.why]||0)+1}));return Object.entries(c).sort((a,b)=>b[1]-a[1])}
function noteStats(docs,d,n){const c={};periodData(docs,d,n).forEach(r=>{const bn=(docs['day-'+r.ds]||{}).bnotes||{};Object.values(bn).forEach(x=>(x.c||[]).forEach(k=>{const key=(x.lbl?x.lbl.split('·')[0].trim()+': ':'')+k;c[key]=(c[key]||0)+1}))});return Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,8)}
function postponeStats(docs,d,n){
  const rows=periodData(docs,d,n);let moved=0,frogMoved=0,dropped=0,frogDays=0,frogDone=0;const byT={};
  rows.forEach(r=>{if(r.frog){frogDays++;if(r.frog.done)frogDone++}
    r.items.forEach(x=>{const s=stOf(x);if(s==='moved'){moved++;if(x.frog)frogMoved++}if(s==='dropped')dropped++;if(x.carried)byT[x.t]=Math.max(byT[x.t]||0,x.carried)})});
  const top=Object.entries(byT).sort((a,b)=>b[1]-a[1]).slice(0,5);
  return{moved,frogMoved,dropped,frogDays,frogDone,top};
}
async function coachUpdate(ds){
  if(!S.sample)return;
  S.coachBusy=true;if(route()==='hoy')render();
  try{
    const docs=await allDocs(),d=parseD(ds),co=await load('coach'),ctx=await load('context');
    const rows=periodData(docs,d,14).filter(r=>r.tracked),ps=postponeStats(docs,d,14);
    const data=rows.map(r=>{const rv=r.review||{},hb=(docs['day-'+r.ds]||{}).habits||{};return{fecha:r.ds,dia:DIAS[r.d.getDay()],rana:r.frog?{tarea:String(r.frog.t).slice(0,100),estado:ST_TXT[stOf(r.frog)]}:null,
      tareas:r.items.map(x=>({t:String(x.t).slice(0,90),estado:ST_TXT[stOf(x)],arrastrada:x.carried||0,a:x.movedTo||null})),pomodoros:r.fp,habitos_fallados:r.ks.filter(k=>!hb[k]).map(k=>HAB[k]||k),
      energia_10:en10(rv),sueno:rv.sleep??null,bien:String(rv.good||'').slice(0,250),mal:String(rv.bad||'').slice(0,250),aprendi:String(rv.learn||'').slice(0,250),mejorar:String(rv.improve||'').slice(0,160),...dayExtras(docs['day-'+r.ds])}});
    const prompt='Eres el coach personal de '+who()+' dentro de su app de rutina. Cada noche, al cerrar el día, aprendes de lo que pasó y actualizas tu memoria sobre él.\n\n'+
    rulesTxt()+'CONTEXTO:\n'+ctxText(ctx).slice(0,6000)+'\n\n'+
    'TU MEMORIA ACTUAL (reglas que ya aprendiste de él):\n'+((co.rules||[]).length?co.rules.map(r=>'- '+r).join('\n'):'(vacía: es el comienzo)')+'\n\n'+
    'POSTERGACIÓN (14 días): '+ps.moved+' tareas movidas, '+ps.frogMoved+' ranas movidas, ranas hechas '+ps.frogDone+' de '+ps.frogDays+', descartadas '+ps.dropped+'. Más arrastradas: '+(ps.top.map(([t,c])=>t+' ×'+c).join('; ')||'ninguna')+'.\n\n'+
    'DÍAS (el último es el que acaba de cerrar):\n'+JSON.stringify(data).slice(0,30000)+'\n\n'+
    'Usa también sus notas de la rutina, las razones que dio al postergar (busca excusas repetidas, como "la evité" o "sin energía", y nómbralas con tacto), a qué hora se durmió y despertó, los hábitos hechos tarde y los días especiales (esos días no cuentan como fallas de la rutina normal).\n\n'+
    'TAREA:\n1) "reglas": tu memoria actualizada, máximo 8 reglas cortas y concretas sobre cómo funciona esta persona (qué la hace fallar, qué le funciona, cómo planearle). Consolida, no repitas; quita lo que los datos ya contradicen. Cada regla debe salir de evidencia en los datos o en sus reflexiones.\n'+
    '2) "riesgos": hasta 3 riesgos concretos para mañana (por ejemplo, una rana que ya se movió 2 veces, poco sueño, energía baja).\n'+
    '3) "mensaje": 1 o 2 frases para leer mañana al despertar. Directo, honesto y motivador sin cursilería; si viene evitando algo, nómbralo. Usa sus propias palabras cuando ayude.\n'+
    'Español, sin tecnicismos. Si hay pocos datos, dilo en una regla prudente en vez de inventar patrones.\n'+
    'Responde SOLO JSON: {"reglas":["..."],"riesgos":["..."],"mensaje":"..."}';
    const r=await S.sample.json(prompt,{modelTier:'default'});
    const arr=(a,n)=>Array.isArray(a)?a.filter(x=>typeof x==='string'&&x.trim()).map(x=>x.trim().slice(0,240)).slice(0,n):[];
    co.rules=arr(r&&r.rules||r&&r.reglas,8);
    co.next={for:ymd(addDays(d,1)),from:ds,msg:typeof (r&&r.mensaje)==='string'?r.mensaje.slice(0,500):'',riesgos:arr(r&&r.riesgos,3)};
    co.log=[{d:ds,msg:co.next.msg,riesgos:co.next.riesgos}].concat(co.log||[]).slice(0,60);
    co.updatedAt=new Date().toISOString();save('coach');writeCoachNote(co);
  }catch(e){}
  S.coachBusy=false;if(route()==='hoy')render();
}
async function writeCoachNote(co){
  const base=await vaultReady();if(!base)return;
  try{await S.desk.fs.mkdir(base+'/Rutina/Generado',{recursive:true});
    const md='---\norigen: ia\ntipo: rutina-coach\nactualizado: '+ymd(new Date())+'\n---\n# Coach\n\nLo que la app aprendió de ti con cada cierre del día. Se reescribe sola.\n\n## Reglas aprendidas\n'+((co.rules||[]).map(r=>'- '+r).join('\n')||'- Todavía nada')+'\n\n## Mensajes recientes\n'+(co.log||[]).slice(0,14).map(l=>'- **'+l.d+':** '+l.msg+((l.riesgos||[]).length?' _(riesgos: '+l.riesgos.join('; ')+')_':'')).join('\n')+'\n';
    await S.desk.fs.writeFile(base+'/Rutina/Generado/Coach.md',md,'utf8')}catch(e){}
}
