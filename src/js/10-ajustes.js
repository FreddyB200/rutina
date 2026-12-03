/* ---------- editor de la rutina, el inicio y los ejercicios ---------- */
const DOWN=['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'],DOWS=['D','L','M','X','J','V','S'];
const dateForDow=w=>{const t=new Date();return addDays(t,(w-t.getDay()+7)%7)};
function routineDay(w){const R=S.cache['routine']=S.cache['routine']||{};R.days=R.days||{};if(!Array.isArray(R.days[w])||!R.days[w].length)R.days[w]=defaultBlocks(dateForDow(w)).map(b=>b.slice());return R.days[w]}
function routineEditorHtml(){
  const R=S.cache['routine']||{},w=S.rDay!=null?S.rDay:new Date().getDay(),custom=!!(R.days&&Array.isArray(R.days[w])&&R.days[w].length);
  const bl=custom?R.days[w]:defaultBlocks(dateForDow(w));
  const habs=bl.map(b=>b[4]).filter(Boolean),dup=habs.filter((k,i)=>habs.indexOf(k)!==i);
  const bad=bl.filter(b=>!toHM(b[0])||!toHM(b[1])||mins(b[1])<=mins(b[0]));
  const opt=(arr,v)=>arr.map(([k,l])=>'<option value="'+esc(k)+'"'+(k===v?' selected':'')+'>'+esc(l)+'</option>').join('');
  return '<section class="card"><details id="rDet"'+(S.rDay!=null?' open':'')+'><summary><b>Tu rutina</b> <span class="note" style="font-weight:400">· editar el horario de cada día</span></summary><p class="note" style="margin:8px 0 8px">Edita el horario de cada día de la semana. Aplica a todos los '+DOWN[w].toLowerCase()+' desde ya. Para un solo día, usa "Día especial" en Plan. Tu Google Calendar no cambia solo: si mueves horas, pídeme que lo actualice.</p>'+
    '<div class="chips" role="group" aria-label="Día de la semana">'+[1,2,3,4,5,6,0].map(i=>'<button data-act="rday" data-i="'+i+'" aria-pressed="'+(i===w)+'">'+DOWN[i].slice(0,3)+((R.days&&R.days[i]&&R.days[i].length)?' ·':'')+'</button>').join('')+'</div>'+
    '<p class="note" style="margin:0 0 6px">'+(custom?'Horario personalizado.':'Horario original (todavía no lo has cambiado).')+' «·» marca los días que editaste.</p>'+
    (dup.length?'<p style="color:var(--acc);font-weight:600;margin:4px 0">El hábito «'+esc(HAB[dup[0]]||dup[0])+'» está en dos bloques: déjalo en uno.</p>':'')+
    (bad.length?'<p style="color:var(--acc);font-weight:600;margin:4px 0">'+bad.length+' bloque(s) con horas inválidas: no se mostrarán hasta corregirlos.</p>':'')+
    '<div class="redit">'+bl.map((b,i)=>'<div class="rrow"><input type="time" value="'+esc(b[0])+'" data-rb="0" data-i="'+i+'" aria-label="Inicio"><input type="time" value="'+esc(b[1])+'" data-rb="1" data-i="'+i+'" aria-label="Fin">'+
      '<input value="'+esc(b[2])+'" data-rb="2" data-i="'+i+'" aria-label="Bloque" class="rt">'+
      '<select data-rb="3" data-i="'+i+'" aria-label="Tipo">'+opt(Object.entries(CAT),b[3])+'</select>'+
      '<select data-rb="4" data-i="'+i+'" aria-label="Hábito"><option value="">Sin hábito</option>'+opt(Object.entries(HAB),b[4]||'')+'</select>'+
      '<button class="x" data-act="rdel" data-i="'+i+'" aria-label="Quitar bloque">×</button></div>').join('')+'</div>'+
    '<div class="row" style="margin-top:10px"><button class="btn sm" data-act="radd">+ Agregar bloque</button>'+(custom?'<button class="btn sm ghost" data-act="rreset">Volver al horario original</button>':'')+'</div>'+
    '<div class="lh" style="margin-top:12px">Copiar el horario del '+DOWN[w].toLowerCase()+' a</div><div class="chips" style="margin:4px 0 0">'+[1,2,3,4,5,6,0].filter(i=>i!==w).map(i=>'<button data-act="rcopy" data-i="'+i+'">'+DOWN[i].slice(0,3)+'</button>').join('')+'</div></details></section>';
}
function profileHtml(){const P=PROF();
  return '<section class="card"><h2>Perfil</h2><label class="f" for="pfName">Tu nombre <span>· Claude te llama así</span></label><input id="pfName" data-prof="name" value="'+esc(P.name||'')+'" placeholder="Tu nombre">'+
    '<label class="f" for="pfRules" style="margin-top:10px">Reglas para Claude <span>· una por línea; se incluyen al planear, ordenar la bandeja, el coach y el análisis</span></label><textarea id="pfRules" data-prof="rules" placeholder="Ej.: Si algo depende de una decisión de mi jefe, dime que le pregunte.\nEstoy subiendo de peso: no me hagas saltar comidas.">'+esc(P.rules||'')+'</textarea>'+
    '<p class="note" style="margin:8px 0 0">Lo que Claude sabe de ti en detalle sale de las notas de tu vault (carpeta Rutina/Contexto).</p></section>'}
function programEditorHtml(){
  const P=PROG(),custom=!!(S.cache['program']&&S.cache['program'].days),st=S.cache.settings||{};
  return '<section class="card"><h2>Entreno</h2><label class="f" for="stStart">Fecha de inicio del programa <span>· define la semana y las descargas</span></label><input id="stStart" type="date" data-start="1" value="'+esc(PROF().start||st.start||ymd(START))+'" style="max-width:200px">'+
    '<details style="margin-top:12px"><summary>Editar ejercicios ('+(custom?'personalizados':'originales')+')</summary><p class="note">Cambiar el nombre o las series no borra tu progreso: cada ejercicio guarda sus cargas. Si quitas uno, su historial queda guardado.</p>'+
    ['A','B','C'].map(k=>'<div class="lh">'+esc(P[k].name)+'</div>'+P[k].items.map((it,i)=>'<div class="rrow ex2"><input class="rt" value="'+esc(it.n)+'" data-pe="n" data-d="'+k+'" data-i="'+i+'" aria-label="Ejercicio">'+
      '<label class="note">Series <input type="number" min="1" max="10" value="'+it.s+'" data-pe="s" data-d="'+k+'" data-i="'+i+'"></label><label class="note">'+(it.u==='s'?'Seg.':'Reps')+' <input type="number" min="0" max="300" value="'+it.b+'" data-pe="b" data-d="'+k+'" data-i="'+i+'">–<input type="number" min="0" max="300" value="'+it.t+'" data-pe="t" data-d="'+k+'" data-i="'+i+'"></label>'+
      '<label class="note">Descanso <input type="number" min="0" max="600" step="15" value="'+it.rest+'" data-pe="rest" data-d="'+k+'" data-i="'+i+'"> s</label><button class="x" data-act="pexdel" data-d="'+k+'" data-i="'+i+'" aria-label="Quitar ejercicio">×</button></div>').join('')+
      '<button class="btn sm" style="margin-top:6px" data-act="pexadd" data-d="'+k+'">+ Ejercicio en '+k+'</button>').join('')+
    (custom?'<div><button class="btn sm ghost" style="margin-top:12px" data-act="pexreset">Volver a los ejercicios originales</button></div>':'')+'</details></section>';
}
function progEdit(){const P=S.cache['program']=S.cache['program']||{};if(!P.days)P.days=JSON.parse(JSON.stringify(DAYS));return P.days}

async function vAjustes(d){
  const st=await getSet(),dk=S.desk,mac=!!(dk&&dk.fs);if(mac&&st.useSI&&!S.siDiagR){try{S.siDiagR=await siDiag()}catch(e){}}let perms={};if(mac){try{perms=await dk.permissions.state()}catch(e){}}
  const chk=(k,label,def,note)=>'<label class="row" style="font-size:15px;flex-wrap:nowrap;align-items:flex-start;margin:10px 0"><input type="checkbox" data-set="'+k+'" '+((st[k]===undefined?def:st[k])?'checked':'')+' style="width:22px;height:22px;flex:none;margin-top:2px"> <span>'+label+(note?'<br><span class="note">'+note+'</span>':'')+'</span></label>';
  let h=localWarn();
  h+='<section class="card"><h2>Pomodoro</h2><div class="row" style="flex-wrap:nowrap"><label class="f" style="margin:0">Foco <input type="number" inputmode="numeric" data-set="focusMin" value="'+st.focusMin+'" style="width:80px;display:inline-block"> min</label><label class="f" style="margin:0">Descanso <input type="number" inputmode="numeric" data-set="breakMin" value="'+st.breakMin+'" style="width:80px;display:inline-block"> min</label></div>'+
    chk('useSI','Usar ScreenInk como único pomodoro',false,'En el Mac, el botón Foco arranca ScreenInk con la tarea. En el celular y en el navegador ves el mismo temporizador y lo controlas desde aquí (la app del Mac debe estar abierta para pasarle las órdenes).')+
    (mac&&st.useSI?(()=>{const g=S.siDiagR;if(!g)return '<p class="note" id="sidiag">Revisando la conexión con ScreenInk…</p>';
      const ok=g.perm==='granted'&&g.file;
      return '<div class="card '+(ok?'':'warn')+'" style="margin:8px 0"><b>Conexión con ScreenInk: '+(ok?'funciona':'con problemas')+'</b><ul style="margin:6px 0 0;padding-left:18px;font-size:14px">'+
        '<li>Permiso de archivos de esta app: '+(g.perm==='granted'?'concedido':'<b>no concedido</b> ('+esc(g.perm)+')')+'</li>'+
        '<li>Archivo de estado de ScreenInk: '+(g.file?'encontrado'+(g.updated?' · última actualización '+esc(String(g.updated).replace('T',' ').slice(0,19)):'')+(g.tag?' · tema «'+esc(g.tag)+'»':''):'<b>no se pudo leer</b>'+(g.err?' ('+esc(g.err)+')':'')+'. ¿ScreenInk está abierto y con la versión del puente (./install.sh)?')+'</li>'+
        (g.lastCmd?'<li>Última orden enviada: '+esc(g.lastCmd)+'</li>':'')+'</ul>'+
        '<div class="row" style="margin-top:8px">'+(g.perm!=='granted'?'<button class="btn sm pri" data-act="siperm">Dar permiso de archivos</button>':'')+'<button class="btn sm" data-act="sidiag">Volver a revisar</button></div></div>'})():'')+
    (mac?chk('siAuto','En ScreenInk, iniciar la siguiente fase sola al terminar',false,'Apagado: al terminar el foco empieza el descanso, pero el siguiente foco lo arrancas tú.'):'')+
    chk('autoFocus','Arrancar el pomodoro solo al empezar cada deep focus',false,'Solo en el Mac. Arranca con tu rana al empezar el deep focus 1, y el deep focus 2 a su hora. Apagado: te llega el aviso y lo arrancas tú con un toque.')+'</section>';
  h+='<section class="card"><h2>Avisos'+(mac?'':' (app de Mac)')+'</h2>'+(mac?'<div class="row"><span class="sp note">Permisos: avisos '+(perms.notifications==='granted'?'activos':'sin activar')+' · barra de menú '+(perms['menu-bar']==='granted'?'activa':'sin activar')+' · archivos '+(perms['full-access']==='granted'?'activos':'sin activar')+'</span>'+((perms.notifications!=='granted'||perms['menu-bar']!=='granted')?'<button class="btn sm pri" data-act="deskperm">Activar</button>':'')+'</div>':'<p class="note" style="margin:0">Los avisos salen de la app instalada en el Mac. En el celular te avisa Google Calendar.</p>')+
    chk('nBlocks','Aviso al empezar cada bloque de la rutina',true)+chk('nTasks','Aviso cuando empieza una tarea o un bloque fijo de tu agenda',true)+chk('nWater','Recordatorio de agua cada 90 min durante el día si vas por debajo de la meta',true)+chk('nSleep','Aviso 10 min después de tu hora de dormir si sigues despierto',true)+
    chk('nPomo','Aviso al terminar el foco y el descanso',true,'Si usas ScreenInk, el sonido y el aviso ya los da ScreenInk.')+'</section>';
  h+='<section class="card"><h2>Apariencia</h2>'+chk('tod','El fondo cambia con la hora del día (madrugada, día, tarde, noche)',true)+chk('season','Decoración de temporada (diciembre: Navidad)',true)+chk('focusUI','Modo foco: la app se oscurece y se calma mientras corre un foco',true)+'</section>';
  if(mac){
    h+='<section class="card"><h2>Segundo cerebro (Obsidian)</h2><p class="note" style="margin:2px 0 8px">Leo tu contexto de <b>Rutina/Contexto</b> para planear y analizar, y escribo cada día en <b>Diario/Rutina</b>, más el resumen, los aprendizajes y el coach en <b>Rutina/Generado</b>.</p>'+
      '<input id="obsPath" value="'+esc(st.vaultPath||PROF().vaultPath||'')+'" placeholder="~/Documents/MiVault" aria-label="Carpeta del vault"><div class="row" style="margin-top:8px"><button class="btn'+(st.vaultOn?'':' pri')+'" data-act="obsall">'+(st.vaultOn?'Sincronizar ahora':'Conectar vault')+'</button>'+(st.vaultOn&&st.vaultSyncAt?'<span class="note">Activo · última vez '+esc(st.vaultSyncAt.slice(0,16).replace('T',' '))+'</span>':'')+'</div><p class="note" id="obsmsg" style="margin:8px 0 0"></p></section>';
  }else{let inst='unavailable';try{inst=dk?await dk.install.state():'unavailable'}catch(e){}
    if(inst==='available')h+='<section class="card"><h3>Instálala como app de Mac</h3><p class="note" style="margin:6px 0 10px">Avisos, barra de menú, ScreenInk y Obsidian funcionan en la app instalada.</p><button class="btn pri" data-act="install">Instalar</button></section>'}
  h+=profileHtml()+routineEditorHtml()+programEditorHtml();
  V.innerHTML=h;
}
async function analyze(){
  const btn=document.querySelector('[data-act=anal]'),msg=$('#anmsg'),d=new Date(),n=S.period;
  const docs=await allDocs(),rows=periodData(docs,d,n).filter(r=>r.tracked),ctx=await load('context'),coach=await load('coach'),ps=postponeStats(docs,d,n);
  if(rows.length<3){msg.textContent='Necesito al menos 3 días con registro para encontrar patrones.';return}
  btn.disabled=true;msg.textContent='Analizando…';
  const data=rows.map(r=>{const hb=(docs['day-'+r.ds]||{}).habits||{},rv=r.review||{};return{fecha:r.ds,dia:DIAS[r.d.getDay()],habitos:r.hd+'/'+r.ks.length,habitos_fallados:r.ks.filter(k=>!hb[k]).map(k=>HAB[k]||k),
    rana:r.frog?{tarea:String(r.frog.t).slice(0,120),hecha:!!r.frog.done}:null,
    tareas:r.items.map(x=>({tarea:String(x.t).slice(0,120),bloque:x.list,estado:ST_TXT[stOf(x)],arrastrada:x.carried||0,impacto:x.impact||null,pom_estimados:estOf(x,50)||null,pom_hechos:x.pomos||0})),foco_min:r.fmin,entreno:r.workout&&r.workout.done?r.workout.day:null,agua:r.water,
    energia_10:en10(rv),sueno:rv.sleep??null,bien:String(rv.good||rv.note||'').slice(0,300),mal:String(rv.bad||'').slice(0,300),aprendi:String(rv.learn||'').slice(0,300),mejorar:String(rv.improve||'').slice(0,200),...dayExtras(docs['day-'+r.ds])}});
  const prompt='Analiza el registro diario de '+who()+'.\n'+rulesTxt()+'CONTEXTO (de su segundo cerebro):\n'+ctxText(ctx).slice(0,12000)+'\n\nSu rutina de un día de semana (la rana va primero en el deep focus 1):\n'+blocksFor(nextWeekday(d),{}).map(b=>b[0]+'–'+b[1]+' '+b[2]).join('\n')+'\n'+
  'Busca patrones reales: ¿se traga la rana?, qué hábitos falla y qué días, qué tareas se arrastran, si planea de más, relación entre sueño/energía y cumplimiento, y qué dicen sus propias reflexiones (repite errores, cumple sus "mañana mejoro"), sus razones para postergar (excusas repetidas), sus notas de la rutina, la hora en que se duerme y despierta y su efecto en el día. Los días especiales tienen su propia rutina: no los cuentes como fallas.\n'+
  'Reglas: solo lo que está en los datos; marca lo que sea inferencia. Con pocos días, dilo. Español claro, directo, sin tecnicismos. Máximo 3 ajustes, pequeños y concretos para mañana.\n'+
  'Postergación del periodo: '+ps.moved+' tareas movidas, '+ps.frogMoved+' ranas movidas, '+ps.dropped+' descartadas.\n'+((coach.rules||[]).length?'Reglas que su coach ya aprendió:\n'+coach.rules.map(x=>'- '+x).join('\n')+'\n':'')+
  'Responde SOLO JSON: {"resumen":"2-3 frases","patrones":["..."],"ajustes":["..."],"advertencias":["limitaciones de los datos"]}\n'+
  'Datos ('+rows.length+' días con registro de '+n+'):\n'+JSON.stringify(data).slice(0,40000);
  try{
    const r=await S.sample.json(prompt,{modelTier:'default'});
    const clean={resumen:typeof r.resumen==='string'?r.resumen:'',patrones:Array.isArray(r.patrones)?r.patrones.filter(x=>typeof x==='string').slice(0,6):[],ajustes:Array.isArray(r.ajustes)?r.ajustes.filter(x=>typeof x==='string').slice(0,3):[],advertencias:Array.isArray(r.advertencias)?r.advertencias.filter(x=>typeof x==='string').slice(0,3):[]};
    const entry={at:new Date().toISOString(),days:n,r:clean};const ins=await load('insights');ins.list=[entry].concat(ins.list||[]).slice(0,24);save('insights');writeAnalysisNote(entry);render();
  }catch(e){btn.disabled=false;
    if(e&&e.code==='not_granted'){S.sample=null;msg.textContent='Sin permiso para usar a Claude aquí.'}
    else if(e&&e.code==='rate_limited')msg.textContent='Demasiadas solicitudes. Intenta en un minuto.';
    else msg.textContent='No se pudo analizar. Intenta de nuevo.'}
}
