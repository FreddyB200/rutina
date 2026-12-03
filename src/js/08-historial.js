/* ---------- HISTORIAL (calendario) ---------- */
async function vHist(d){
  const docs=await allDocs(),today=ymd(d);
  if(!S.month)S.month=new Date(d.getFullYear(),d.getMonth(),1);
  const m=S.month,first=new Date(m.getFullYear(),m.getMonth(),1),lead=(first.getDay()+6)%7,daysIn=new Date(m.getFullYear(),m.getMonth()+1,0).getDate();
  let h=localWarn()+'<section class="card"><div class="row" style="margin-bottom:10px"><button class="step" data-act="mon" data-d="-1" aria-label="Mes anterior">‹</button><h2 class="sp" style="margin:0;text-align:center">'+MES[m.getMonth()][0].toUpperCase()+MES[m.getMonth()].slice(1)+' '+m.getFullYear()+'</h2><button class="step" data-act="mon" data-d="1" aria-label="Mes siguiente">›</button></div>'+
    '<div class="cal">'+['L','M','M','J','V','S','D'].map(x=>'<div class="h">'+x+'</div>').join('')+'<div></div>'.repeat(lead);
  for(let i=1;i<=daysIn;i++){const dd=new Date(m.getFullYear(),m.getMonth(),i),ds=ymd(dd),st=dayStats(ds,docs['day-'+ds]),fut=ds>today;
    const pct=st.tracked&&!fut?Math.round(st.hp*100):null;
    h+='<button class="'+(pct!==null?'has ':'')+(ds===today?'today':'')+'" style="--p:'+(pct||0)+'" data-act="selday" data-d="'+ds+'" aria-pressed="'+(S.sel===ds)+'" '+(fut?'disabled':'')+' aria-label="'+fecha(dd)+(pct!==null?', '+pct+'% de hábitos':', sin registro')+'"><b>'+i+'</b><small>'+(pct!==null?pct+'%':'')+'</small>'+(st.frog&&st.frog.done?'<span class="frogdot" title="Rana tragada"></span>':'')+'</button>'}
  h+='</div><p class="note" style="margin:10px 0 0">El número es el % de hábitos cumplidos; el color se intensifica con él. El punto arriba a la derecha marca los días en que te tragaste la rana.</p></section>';
  const sel=S.sel||today;
  const st=dayStats(sel,docs['day-'+sel]);
  h+='<section class="card"><div class="row"><h2 style="margin:0">'+fecha(parseD(sel))+'</h2><span class="sp"></span>'+(st.tracked?'<button class="btn sm" data-act="mdcopy" data-d="'+sel+'">Copiar para Obsidian</button>':'')+'</div>'+
    (st.tracked?detail(sel,docs['day-'+sel]||{},st):'<p class="note" style="margin:8px 0 0">Sin registro ese día.</p>')+'<span class="note" id="mdmsg"></span></section>';
  V.innerHTML=h;
}
function detail(ds,doc,st){
  let h='<div class="detail">';
  h+='<p><b>Resumen:</b> '+st.c.done+' de '+st.total+' tareas hechas · '+st.hd+' de '+st.ks.length+' hábitos · '+(st.frog?(st.frog.done?'rana tragada':'rana sin hacer'):'sin rana')+(st.workout&&st.workout.done?' · entreno '+st.workout.day:'')+'.</p>';
  if(st.items.length){LISTS.forEach(([k,t])=>{const arr=st.items.filter(x=>x.list===k);if(!arr.length)return;
    h+='<div class="lh">'+t+'</div><ul>'+arr.map(x=>{const s=stOf(x);return '<li><span class="st '+s+'">'+ST_TXT[s]+'</span> '+(x.frog?'<span class="tag frog">Rana</span> ':'')+esc(x.t)+(x.carried?' <span class="note">(arrastrada ×'+x.carried+')</span>':'')+(s==='moved'&&x.movedTo?' <span class="note">→ '+esc(x.movedTo)+'</span>':'')+(s==='done'&&x.doneAt?' <span class="note">'+hhmm(new Date(x.doneAt))+'</span>':'')+'</li>'}).join('')+'</ul>'})}
  else h+='<p class="note">Sin plan ese día.</p>';
  const hb=doc.habits||{},hit=st.ks.filter(k=>hb[k]).map(k=>HAB[k]||k),miss=st.ks.filter(k=>!hb[k]).map(k=>HAB[k]||k);
  h+='<div class="lh">Hábitos cumplidos ('+hit.length+')</div><p style="font-size:14px">'+(hit.map(esc).join(' · ')||'Ninguno')+'</p>';
  h+='<div class="lh">Hábitos sin cumplir ('+miss.length+')</div><p style="font-size:14px">'+(miss.map(esc).join(' · ')||'Ninguno')+'</p>';
  h+='<p class="note">Foco: '+fmtP(st.fp)+' ('+st.fmin+' min)'+(st.pomos.length?' · '+st.pomos.map(x=>esc(x.t)+' '+x.min+'m').join(', '):'')+'</p><p class="note">Agua: '+st.water+' vasos'+(st.workout&&st.workout.done&&st.workout.setsTot?' · '+st.workout.setsDone+'/'+st.workout.setsTot+' series':'')+'</p>';
  const rv=st.review;
  if(rv){h+='<div class="lh">Reflexión</div><p class="note">Energía '+(en10(rv)!=null?en10(rv)+'/10':'–')+' · Sueño '+(rv.sleep!=null&&rv.sleep!==''?kg(rv.sleep)+' h':'–')+'</p>'+
    [['good','Salió bien'],['bad','No salió'],['learn','Aprendí'],['improve','Mejorar'],['note','Nota']].filter(([k])=>rv[k]).map(([k,l])=>'<p style="font-size:14px"><b>'+l+':</b> '+esc(rv[k])+'</p>').join('')}
  if(doc.plan&&doc.plan.nota)h+='<p class="note">Nota del plan: '+esc(doc.plan.nota)+'</p>';
  {const ex=dayExtras(doc),rows=[];
   if(ex.dia_especial)rows.push('<b>Día especial:</b> '+esc(ex.dia_especial));
   if(ex.desperto)rows.push('<b>Sueño:</b> '+esc((ex.se_durmio||'?')+' → '+ex.desperto)+(ex.horas_sueno!=null?' ('+kg(ex.horas_sueno)+' h)':'')+(ex.modo_rescate?' · modo rescate':''));
   if(ex.habitos_tarde)rows.push('<b>Hechos tarde:</b> '+ex.habitos_tarde.map(esc).join(' · '));
   if(ex.notas_rutina)rows.push('<b>Notas:</b> '+ex.notas_rutina.map(esc).join(' · '));
   if(ex.razones_postergar)rows.push('<b>Razones al postergar:</b> '+ex.razones_postergar.map(esc).join(' · '));
   if(rows.length)h+='<div class="lh">Contexto del día</div>'+rows.map(r=>'<p style="font-size:14px;margin:4px 0">'+r+'</p>').join('')}
  return h+'</div>';
}

/* ---------- Markdown / Obsidian ---------- */
function dayMarkdown(ds,doc){
  const st=dayStats(ds,doc),d=st.d,rv=st.review||{},q=s=>'"'+String(s).replace(/"/g,"'")+'"';
  let md='---\norigen: app\ntipo: rutina-dia\nfecha: '+ds+'\ndia: '+DIAS[d.getDay()]+'\nhabitos: '+st.hd+'/'+st.ks.length+'\ntareas_hechas: '+st.c.done+'\ntareas_total: '+st.total+'\n';
  if(st.frog)md+='rana: '+q(st.frog.t)+'\nrana_hecha: '+(!!st.frog.done)+'\n';
  if(en10(rv)!=null)md+='energia: '+en10(rv)+'\n';if(rv.sleep!=null&&rv.sleep!=='')md+='sueno: '+rv.sleep+'\n';
  if(st.workout&&st.workout.done)md+='entreno: '+st.workout.day+'\n';
  md+='agua: '+st.water+'\npomodoros: '+(Math.round(st.fp*10)/10)+'\nfoco_min: '+st.fmin+'\ntags: [diario, rutina]\n---\n\n# '+fecha(d)+'\n\n';
  if(st.frog)md+='## Rana\n- ['+(st.frog.done?'x':' ')+'] '+st.frog.t+'\n\n';
  if(st.items.length){md+='## Plan\n';LISTS.forEach(([k,t])=>{const arr=st.items.filter(x=>x.list===k);if(!arr.length)return;md+='### '+t+'\n'+arr.map(x=>{const s=stOf(x);return '- ['+(s==='done'?'x':s==='moved'?'>':s==='dropped'?'-':' ')+'] '+x.t+(x.min?' ('+x.min+' min)':'')+(s==='moved'?' → [[Diario/Rutina/'+x.movedTo+'|'+x.movedTo+']]':'')+(s==='dropped'?' (descartada)':'')+(x.carried?' #arrastrada':'')}).join('\n')+'\n'});md+='\n'}
  const hb=(doc&&doc.habits)||{};md+='## Hábitos\n'+st.ks.map(k=>'- ['+(hb[k]?'x':' ')+'] '+(HAB[k]||k)+(hb[k]==='late'?' (tarde)':'')).join('\n')+'\n\n';
  {const ex=dayExtras(doc);const L=[];if(ex.dia_especial)L.push('- Día especial: '+ex.dia_especial);if(ex.desperto)L.push('- Sueño: '+(ex.se_durmio||'?')+' → '+ex.desperto+(ex.horas_sueno!=null?' ('+ex.horas_sueno+' h)':''));
   (ex.notas_rutina||[]).forEach(n=>L.push('- Nota: '+n));(ex.razones_postergar||[]).forEach(n=>L.push('- Postergada: '+n));if(L.length)md+='## Contexto\n'+L.join('\n')+'\n\n'}
  if(st.pomos.length){md+='## Foco\n- '+kg(st.fp)+' pomodoros · '+st.fmin+' min\n'+st.pomos.map(x=>'- '+String(x.start).slice(11,16)+' · '+x.min+' min · '+x.t+(x.full?'':' (parcial)')).join('\n')+'\n\n'}
  if(st.workout&&st.workout.done){md+='## Entreno\n'+(PROG()[st.workout.day]||{name:st.workout.day}).name+(st.workout.setsTot?' · '+st.workout.setsDone+'/'+st.workout.setsTot+' series':'')+'\n'+(st.workout.res||[]).map(r=>'- '+r.n+': '+r.t).join('\n')+'\n\n'}
  if(st.review){md+='## Reflexión\n';[['good','Qué salió bien'],['bad','Qué no salió'],['learn','Aprendizaje'],['improve','Mañana mejoro'],['note','Nota']].forEach(([k,l])=>{if(rv[k])md+='**'+l+':** '+rv[k]+'\n\n'})}
  md+='[[Diario/Rutina/'+ymd(addDays(d,-1))+'|← día anterior]] · [[Diario/Rutina/'+ymd(addDays(d,1))+'|día siguiente →]] · [[00 - Rutina]]\n';
  return md;
}
const vPath=st=>(st.vaultPath||PROF().vaultPath||'~/Documents/MiVault').replace(/\/+$/,'');
async function vaultReady(){
  if(!S.desk||!S.desk.fs)return null;
  try{if((await S.desk.permissions.state('full-access'))!=='granted')return null}catch(e){return null}
  const st=await load('settings');return vPath(st);
}
const stripFM=t=>String(t).replace(/^---\n[\s\S]*?\n---\n?/,'').trim();
async function readVaultContext(base){
  const fs=S.desk.fs,parts=[];
  try{const ents=await fs.readdir(base+'/Rutina/Contexto');
    for(const e of ents.filter(x=>x.isFile&&x.name.endsWith('.md')).sort((a,b)=>a.name<b.name?-1:1)){
      const t=stripFM(await fs.readFile(base+'/Rutina/Contexto/'+e.name,'utf8'));if(t)parts.push('## '+e.name.replace(/\.md$/,'')+'\n'+t)}}catch(e){}
  try{const ps=(await fs.readdir(base+'/Proyectos')).filter(x=>x.isDirectory).map(x=>x.name);if(ps.length)parts.push('## Proyectos en el vault\n'+ps.join(', '))}catch(e){}
  const text=parts.join('\n\n').slice(0,16000);
  if(text){const c=await load('context');if(c.vault!==text){c.vault=text;c.vaultAt=new Date().toISOString();save('context')}else if(!c.vaultAt){c.vaultAt=new Date().toISOString();save('context')}}
  return text;
}
async function writeDayNote(base,ds,doc){
  await S.desk.fs.mkdir(base+'/Diario/Rutina',{recursive:true});
  await S.desk.fs.writeFile(base+'/Diario/Rutina/'+ds+'.md',dayMarkdown(ds,doc),'utf8');
}
async function writeGenerated(base,docs){
  docs=docs||await allDocs();const d=new Date(),fs=S.desk.fs;
  await fs.mkdir(base+'/Rutina/Generado',{recursive:true});
  const rows=periodData(docs,d,14),tr=rows.filter(r=>r.tracked);
  const T={done:0,total:0};tr.forEach(r=>{T.done+=r.c.done;T.total+=r.total});
  const frogs=tr.filter(r=>r.frog),fd=frogs.filter(r=>r.frog.done).length;
  const hs={};tr.forEach(r=>{const hb=(docs['day-'+r.ds]||{}).habits||{};r.ks.forEach(k=>{hs[k]=hs[k]||[0,0];hs[k][1]++;if(hb[k])hs[k][0]++})});
  const weak=Object.entries(hs).map(([k,v])=>[k,v[0]/v[1],v]).sort((a,b)=>a[1]-b[1]).slice(0,5);
  const drag={};tr.forEach(r=>r.items.forEach(x=>{if(x.carried>=2&&!x.done)drag[x.t]=x.carried}));
  let md='---\norigen: app\ntipo: rutina-resumen\nactualizado: '+ymd(d)+'\n---\n# Resumen reciente (14 días)\n\n'+
    '- Días con registro: '+tr.length+' de 14\n- Ranas tragadas: '+fd+' de '+frogs.length+'\n- Tareas hechas: '+T.done+' de '+T.total+'\n- Entrenos de pesas: '+rows.filter(r=>r.workout&&r.workout.done).length+'\n- Foco: '+kg(Math.round(tr.reduce((a,r)=>a+r.fp,0)*10)/10)+' pomodoros ('+tr.reduce((a,r)=>a+r.fmin,0)+' min)\n\n'+
    '## Hábitos más fallados\n'+(weak.length?weak.map(([k,p,v])=>'- '+(HAB[k]||k)+': '+v[0]+'/'+v[1]).join('\n'):'- Sin datos')+'\n\n'+
    '## Se siguen arrastrando\n'+(Object.keys(drag).length?Object.entries(drag).map(([t,c])=>'- '+t+' (×'+c+')').join('\n'):'- Nada')+'\n\n## Días\n'+
    tr.slice().reverse().map(r=>'- [[Diario/Rutina/'+r.ds+'|'+r.ds+']] · hábitos '+r.hd+'/'+r.ks.length+' · tareas '+r.c.done+'/'+r.total+(r.frog?(r.frog.done?' · rana ✔':' · rana pendiente'):'')+(en10(r.review)!=null?' · energía '+en10(r.review)+'/10':'')).join('\n')+'\n';
  await fs.writeFile(base+'/Rutina/Generado/Resumen reciente.md',md,'utf8');
  const all=Object.keys(docs).filter(k=>k.startsWith('day-')).map(k=>[k.slice(4),docs[k].review]).filter(([,rv])=>rv&&(rv.learn||rv.bad||rv.improve||rv.good)).sort((a,b)=>a[0]<b[0]?1:-1);
  let ap='---\norigen: app\ntipo: rutina-aprendizajes\nactualizado: '+ymd(d)+'\n---\n# Aprendizajes\n\nTus reflexiones de cierre, de la más nueva a la más vieja. Se reescribe sola.\n\n'+
    (all.length?all.map(([ds,rv])=>'## [[Diario/Rutina/'+ds+'|'+ds+']]\n'+(rv.good?'- **Salió bien:** '+rv.good+'\n':'')+(rv.bad?'- **No salió:** '+rv.bad+'\n':'')+(rv.learn?'- **Aprendí:** '+rv.learn+'\n':'')+(rv.improve?'- **Mejorar:** '+rv.improve+'\n':'')).join('\n'):'Todavía no hay reflexiones.\n');
  await fs.writeFile(base+'/Rutina/Generado/Aprendizajes.md',ap,'utf8');
}
async function writeAnalysisNote(entry){
  const base=await vaultReady();if(!base)return;
  try{const fs=S.desk.fs,r=entry.r,dt=entry.at.slice(0,10);await fs.mkdir(base+'/Rutina/Generado/Análisis',{recursive:true});
    const md='---\norigen: ia\ntipo: rutina-analisis\nfecha: '+dt+'\ndias: '+entry.days+'\n---\n# Análisis de '+entry.days+' días · '+dt+'\n\n'+(r.resumen||'')+'\n\n## Patrones\n'+(r.patrones||[]).map(x=>'- '+x).join('\n')+'\n\n## Ajustes\n'+(r.ajustes||[]).map(x=>'- '+x).join('\n')+'\n'+((r.advertencias||[]).length?'\n> '+r.advertencias.join(' ')+'\n':'');
    await fs.writeFile(base+'/Rutina/Generado/Análisis/'+dt+' · '+entry.days+' días.md',md,'utf8')}catch(e){}
}
let genT=null;
async function obsidianAuto(ds){
  const base=await vaultReady();if(!base)return;
  try{const doc=S.cache['day-'+ds];if(doc)await writeDayNote(base,ds,doc);clearTimeout(genT);genT=setTimeout(()=>writeGenerated(base).catch(()=>{}),4000)}catch(e){}
}
async function vaultSync(manual){
  const msg=$('#obsmsg'),say=t=>{if(msg)msg.textContent=t};
  if(!S.desk||!S.desk.fs)return;
  try{
    if(manual){const ps=await S.desk.permissions.request(['full-access']);if(ps['full-access']!=='granted'){say('Sin acceso a archivos. Actívalo en los Permisos de la app.');return}}
    const base=await vaultReady();if(!base)return;
    if(!(await S.desk.fs.exists(base))){say('No encuentro la carpeta '+base+'.');return}
    const ctx=await readVaultContext(base);
    const docs=await allDocs();let n=0;
    for(const k of Object.keys(docs).filter(k=>k.startsWith('day-'))){const ds=k.slice(4);if(!dayStats(ds,docs[k]).tracked)continue;await writeDayNote(base,ds,docs[k]);n++}
    await writeGenerated(base,docs);
    const st=await load('settings');st.vaultOn=true;st.vaultSyncAt=new Date().toISOString();save('settings');
    say('Listo: leí tu contexto'+(ctx?'':' (la carpeta Rutina/Contexto está vacía)')+' y escribí '+n+(n===1?' día':' días')+', el resumen y los aprendizajes.');
  }catch(e){say('No se pudo sincronizar: '+String(e&&e.message||e).slice(0,140))}
}
function recentForPrompt(docs,d){
  const rows=periodData(docs,d,7).filter(r=>r.tracked);
  if(!rows.length)return '';
  const lines=rows.map(r=>r.ds+': tareas '+r.c.done+'/'+r.total+', '+kg(r.fp)+' pomodoros, hábitos '+r.hd+'/'+r.ks.length+(r.frog?(r.frog.done?', rana hecha':', rana NO hecha ('+String(r.frog.t).slice(0,60)+')'):'')+(en10(r.review)!=null?', energía '+en10(r.review)+'/10':''));
  const ls=Object.keys(docs).filter(k=>k.startsWith('day-')).sort().reverse().map(k=>docs[k].review).filter(rv=>rv&&(rv.learn||rv.improve)).slice(0,5).map(rv=>'- '+(rv.learn?'Aprendí: '+rv.learn:'')+(rv.improve?' | Mejorar: '+rv.improve:''));
  return 'ÚLTIMOS DÍAS:\n'+lines.join('\n')+(ls.length?'\nSUS APRENDIZAJES RECIENTES:\n'+ls.join('\n'):'');
}
const ctxText=c=>((c.vault?c.vault:'')+(c.text?(c.vault?'\n\n## Notas extra\n':'')+c.text:'')).slice(0,16000)||'(sin contexto)';
