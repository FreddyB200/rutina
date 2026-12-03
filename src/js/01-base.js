/* ================= utilidades ================= */
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parseD=s=>new Date(s+'T00:00:00');
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const kg=n=>String(Math.round(n*10)/10).replace('.',',');
const clone=o=>JSON.parse(JSON.stringify(o??{}));
const rid=()=>Math.random().toString(36).slice(2,10);
const hhmm=d=>pad(d.getHours())+':'+pad(d.getMinutes());
const DIAS=['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
const MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const fecha=d=>DIAS[d.getDay()]+' '+d.getDate()+' de '+MES[d.getMonth()];
const fechaC=d=>DIAS[d.getDay()].slice(0,3)+' '+d.getDate()+' '+MES[d.getMonth()].slice(0,3);
// Perfil: nombre, reglas para Claude, fecha de inicio y carpeta del vault (documento "profile" de cada cuenta).
const PROF=()=>S.cache['profile']||{};
const who=()=>String(PROF().name||'').trim().slice(0,40)||'la persona';
const rulesTxt=()=>{const r=String(PROF().rules||'').trim().slice(0,1500);return r?'REGLAS PERSONALES (respétalas siempre):\n'+r+'\n\n':''};
const START=new Date(new Date().getFullYear(),new Date().getMonth(),new Date().getDate()-((new Date().getDay()+6)%7));
const startDate=()=>{const v=PROF().start||(S.cache.settings||{}).start;return /^\d{4}-\d{2}-\d{2}$/.test(v||'')?parseD(v):START};
const nextWeekday=d=>{let t=new Date(d);while(t.getDay()===0||t.getDay()===6)t=addDays(t,1);return t};
const bedTime=d=>{const b=blocksFor(d).filter(x=>x[3]==='sleep');return b.length?mins(b[b.length-1][1]):null};
const weekNo=d=>Math.max(1,Math.floor((parseD(ymd(d))-startDate())/(7*864e5))+1);
const monday=d=>{const x=parseD(typeof d==='string'?d:ymd(d)),k=(x.getDay()+6)%7;return ymd(addDays(x,-k))};
function weekInfo(w){if(w%7===0)return{deload:true,rir:null,txt:'Semana de descarga: mitad de las series, mismo peso, sin subir'};const r=w<=1?3:w===2?2:1;return{deload:false,rir:r,txt:'Termina cada serie con '+r+(r>1?' repeticiones':' repetición')+' de sobra'}}
const CHECK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>';
const CAT={rit:'Ritual',focus:'Enfoque',food:'Comida',train:'Cuerpo',work:'Trabajo',admin:'Admin',sleep:'Sueño'};
const HAB={wake:'Despertar a tiempo',df1:'Deep focus 1',sun:'Salir afuera',df2b:'Deep focus 2 (2º pomodoro)',screens:'Pantallas fuera',oats:'Comida 2',eng:'Estudio o idioma',train:'Entreno',cardio:'Cardio',df2:'Deep focus 2',eggs:'Desayuno',shake:'Snack de la mañana',lunch:'Almuerzo',snack:'Merienda',dinner:'Cena',prep:'Preparar mañana',mag:'Rutina de noche',bed:'En cama a tiempo',bike:'Deporte de fin de semana'};
const LISTS=[['manana','Deep focus · madrugada'],['tarde','Huecos del trabajo'],['admin','Bloque admin']];
const ST_TXT={done:'Hecho',moved:'Movido',dropped:'Descartado',open:'No hecho'};
const IMP={alto:'Impacto alto',medio:'Impacto medio',bajo:'Impacto bajo'};

/* ================= horario ================= */
const sortB=b=>b.sort((a,c)=>a[0]<c[0]?-1:a[0]>c[0]?1:0);
function blocksFor(d,doc){
  const dd=doc||S.cache['day-'+ymd(d)];if(dd&&dd.special&&Array.isArray(dd.special.blocks)&&dd.special.blocks.length)return sortB(dd.special.blocks.map(b=>b.slice()));
  const R=S.cache['routine'],rd=R&&R.days&&R.days[d.getDay()];if(Array.isArray(rd)&&rd.length)return sortB(rd.filter(b=>Array.isArray(b)&&toHM(b[0])&&toHM(b[1])&&mins(b[1])>mins(b[0])).map(b=>b.slice()));
  return defaultBlocks(d);
}
// Rutina de ejemplo. Cada persona la cambia en Ajustes → Tu rutina (se guarda en su cuenta, en el documento "routine").
function defaultBlocks(d){
  const w=d.getDay();
  if(w===6)return[['07:30','07:40','Despertar','rit','wake'],['09:00','10:30','Deporte o salida larga','train','bike'],['22:00','22:30','Rutina de noche · pantallas fuera','sleep','mag']];
  if(w===0)return[['07:30','07:40','Despertar','rit','wake'],['20:30','20:45','Preparar mañana','rit','prep'],['21:30','22:00','Rutina de noche · pantallas fuera','sleep','mag'],['22:00','22:30','A la cama','sleep','bed']];
  const mwf=w===1||w===3||w===5;const b=[
    ['06:00','06:10','Despertar · luz y agua','rit','wake'],
    ['06:10','08:00','Deep focus 1 · tu rana (2 pomodoros)','focus','df1'],
    ['08:00','08:20','Desayuno','food','eggs'],
    ['08:20','08:45','Ducha y alistarse','rit',null],
    ['09:00','18:00','Trabajo · huecos para la tarde','work',null],
    ['13:00','14:00','Almuerzo','food','lunch']];
  if(mwf)b.push(['18:15','19:15','Entreno','train','train']);
  else b.push(['18:15','19:00','Salir afuera + estudio o idioma','focus','df2']);
  b.push(['19:30','20:00','Cena','food','dinner'],['20:00','20:45','Bloque admin y reflexión','admin',null]);
  if(w!==5)b.push(['21:15','21:30','Preparar mañana','rit','prep']);
  b.push(['21:30','22:00','Pantallas fuera · luces cálidas','sleep','screens']);
  if(w!==5)b.push(['22:00','22:30','A la cama','sleep','bed']);
  return b;
}

const habitKeys=(d,doc)=>blocksFor(d,doc).filter(x=>x[4]).map(x=>x[4]);
const mins=t=>{const[h,m]=t.split(':').map(Number);return h*60+m};
function nowBlock(d,doc){
  const b=blocksFor(d,doc),now=d.getHours()*60+d.getMinutes();
  const inside=b.filter(x=>mins(x[0])<=now&&now<mins(x[1])).sort((a,c)=>(mins(a[1])-mins(a[0]))-(mins(c[1])-mins(c[0])));
  const cur=inside[0]||null;const next=b.find(x=>mins(x[0])>now&&x!==cur&&x[3]!=='work')||null;
  return{cur,next,now,b};
}

/* ================= entreno (Fase 0) ================= */
const mk=(id,n,s,b,t,u,side,tempo,rest,inc,l0,extra)=>Object.assign({id,n,s,b,t,u,side,tempo,rest,inc,l0},extra||{});
const DAYS={
 A:{name:'Día A · Fuerza',items:[
  mk('A_bulg','Sentadilla búlgara con mochila',4,8,12,'reps','por pierna','Bajas en 3 s',120,2,8),
  mk('A_pull','Dominadas con pausa',4,6,10,'reps','','Bajas en 3 s · 2 s arriba',150,2.5,0),
  mk('A_push','Flexiones con pies elevados',4,10,14,'reps','','Controladas, pecho al piso',120,2,5),
  mk('A_rdl','Peso muerto rumano a una pierna',3,10,14,'reps','por pierna','Siente el isquio estirarse',90,2,8),
  mk('A_legs','Elevaciones de piernas colgado',3,10,15,'reps','','Sin balanceo',60,0,null)]},
 B:{name:'Día B · Hipertrofia',items:[
  mk('B_sq','Sentadilla con mochila al pecho',4,15,20,'reps','','Bajas en 3 s · 1 s abajo',90,2,10),
  mk('B_chin','Chin-ups (palmas hacia ti)',4,8,12,'reps','','Bajas en 4 s',90,2.5,0),
  mk('B_lunge','Zancada hacia atrás con mochila',3,12,16,'reps','por pierna','Rodilla casi al piso',90,2,8),
  mk('B_push','Flexiones',4,15,20,'reps','','Bajas en 2 s',75,2,0),
  mk('B_row','Remo inclinado con mochila',3,12,16,'reps','','1 s de pausa arriba',75,2,10),
  mk('B_dia','Flexiones diamante',3,12,16,'reps','','Superserie con el curl, sin descanso entre los dos',0,2,0),
  mk('B_curl','Curl con mochila',3,15,20,'reps','','Codos pegados',60,1,8),
  mk('B_calf','Talones a una pierna en escalón',3,15,20,'reps','por pierna','Pausa abajo',45,0,null)]},
 C:{name:'Día C · Mixto',items:[
  mk('C_bulg','Sentadilla búlgara con mochila',3,12,16,'reps','por pierna','Ritmo normal',90,2,8),
  mk('C_expl','Dominadas explosivas',5,5,8,'reps','','Subes lo más rápido posible, bajas en 3 s',120,0,null),
  mk('C_pike','Pike push-ups',4,8,12,'reps','','Cabeza al frente de las manos',90,0,null),
  mk('C_glute','Puente de glúteo a una pierna',3,15,20,'reps','por pierna','2 s de pausa arriba',60,2,0),
  mk('C_fail','Dominadas al fallo técnico',1,0,0,'reps','','Paras cuando se rompe la técnica',0,0,null,{fail:true}),
  mk('C_plank','Plancha con mochila',3,40,60,'s','','Cuerpo recto, glúteo apretado',45,2,8)]}
};
const PROG=()=>{const P=S.cache['program'];return P&&P.days&&['A','B','C'].every(k=>P.days[k]&&Array.isArray(P.days[k].items))?P.days:DAYS};
const ALLEXF=()=>Object.values(PROG()).flatMap(x=>x.items);
const stepOf=it=>it.u==='s'?5:1;
const fmtRest=s=>s>=60?Math.floor(s/60)+':'+pad(s%60)+' min':s+' s';

/* ================= almacenamiento: todo se guarda solo ================= */
const S={db:null,base:null,cache:{},timers:{},writing:{},dirty:{},sample:null,desk:null,pick:null,rest:null,restT:null,ready:false,localOnly:false,
  sel:null,month:null,period:7,planEdit:false,undo:null,undoT:null,notified:{},lastSave:null};
function setSync(t){$('#sync').textContent=t}
async function load(key){
  if(S.cache[key])return S.cache[key];
  let v=null;
  try{
    if(S.db){const s=await S.db.doc(S.base+'/'+key).get();v=s.exists?clone(s.data()):null}
    else v=JSON.parse(localStorage.getItem('rf:'+key)||'null');
  }catch(e){v=null}
  if(!S.cache[key])S.cache[key]=v||{};
  return S.cache[key];
}
function save(key){const doc=S.cache[key];if(doc&&key.startsWith('day-'))doc.updatedAt=new Date().toISOString();clearTimeout(S.timers[key]);setSync('Guardando…');S.timers[key]=setTimeout(()=>{delete S.timers[key];flush(key)},500)}
async function flush(key){
  if(S.writing[key]){S.dirty[key]=true;return}
  S.writing[key]=true;
  try{
    const data=clone(S.cache[key]);
    if(S.db)await S.db.doc(S.base+'/'+key).set(data);
    else{try{localStorage.setItem('rf:'+key,JSON.stringify(data))}catch(e){}}
    S.lastSave=new Date();setSync((S.localOnly?'Solo en este navegador · ':'Guardado en tu cuenta · ')+hhmm(S.lastSave));
    if(key.startsWith('day-'))obsidianAuto(key.slice(4));
  }catch(e){setSync(e&&e.code==='quota_exceeded'?'Sin espacio para guardar':'No se pudo guardar. Revisa la conexión')}
  S.writing[key]=false;
  if(S.dirty[key]){S.dirty[key]=false;flush(key)}
}
const pending=()=>Object.keys(S.timers).length>0||Object.values(S.writing).some(Boolean);
async function allDocs(){
  const out={};
  try{
    if(S.db){const q=await S.db.collection(S.base).get();q.docs.forEach(d=>{out[d.id]=clone(d.data())})}
    else{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('rf:'))out[k.slice(3)]=JSON.parse(localStorage.getItem(k)||'{}')}}
  }catch(e){}
  Object.keys(S.cache).forEach(k=>{if(S.cache[k]&&Object.keys(S.cache[k]).length)out[k]=S.cache[k]});
  return out;
}
async function migrateLocal(){
  try{const keys=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('rf:'))keys.push(k)}
    for(const k of keys){const key=k.slice(3);const s=await S.db.doc(S.base+'/'+key).get();if(!s.exists)await S.db.doc(S.base+'/'+key).set(JSON.parse(localStorage.getItem(k)||'{}'));localStorage.removeItem(k)}}catch(e){}
}

/* ================= modelo del día ================= */
function ensurePlan(day){
  day.plan=day.plan||{};const p=day.plan;
  LISTS.forEach(([k])=>{p[k]=(p[k]||[]).map(x=>(x&&x.id)?x:Object.assign({id:rid()},x||{}))});
  p.nota=p.nota||'';p.dump=p.dump||'';p.soltar=p.soltar||[];return p;
}
const en10=rv=>rv&&rv.energy?(rv.scale===10?Number(rv.energy):Number(rv.energy)*2):null;
const stOf=x=>x.done?'done':x.status==='moved'?'moved':x.status==='dropped'?'dropped':'open';
const realItems=p=>p?LISTS.flatMap(([k])=>(p[k]||[]).filter(x=>x&&x.t&&String(x.t).trim()).map(x=>Object.assign({list:k},x))):[];
const frogOf=p=>realItems(p).find(x=>x.frog)||null;
const frogLive=p=>{const f=frogOf(p);return f&&(f.done||stOf(f)==='open')?f:null};
function dayStats(dstr,doc){
  const d=parseD(dstr),ks=habitKeys(d,doc||{}),hb=(doc&&doc.habits)||{};
  const hd=ks.filter(k=>hb[k]).length,items=realItems(doc&&doc.plan);
  const c={done:0,moved:0,dropped:0,open:0};items.forEach(x=>c[stOf(x)]++);
  const tracked=!!(doc&&((doc.habits&&Object.values(doc.habits).some(Boolean))||items.length||doc.review||(doc.workout&&doc.workout.done)||(doc.pomos&&doc.pomos.length)));
  const frog=frogOf(doc&&doc.plan),pm=(doc&&doc.pomos)||[];
  const hl=ks.filter(k=>hb[k]==='late').length;
  return{hl,sleepH:doc&&sleepHours(doc.sleep),special:!!(doc&&doc.special&&doc.special.blocks),fmin:pm.reduce((a,x)=>a+(x.min||0),0),fp:pm.reduce((a,x)=>a+(x.p||0),0),pomos:pm,d,ks,hd,hp:ks.length?hd/ks.length:0,items,c,total:items.length,tracked,review:doc&&doc.review,workout:doc&&doc.workout,water:(doc&&doc.water)||0,frog};
}
function findItem(day,list,id){const arr=day.plan&&day.plan[list];return arr?arr.find(x=>x.id===id):null}
async function moveItem(d,list,id,target){
  // target: 'YYYY-MM-DD' (otro día) o 'inbox' (la bandeja, para algún momento de la semana)
  const key='day-'+ymd(d),day=await load(key),x=findItem(day,list,id);if(!x)return;
  const hist=(x.hist||[]).concat([{d:ymd(d),a:target==='inbox'?'bandeja':'movida',to:target}]);
  if(target==='inbox'){
    const box=await load('inbox');box.items=box.items||[];
    if(!box.items.some(y=>y.fromId===x.id))box.items.unshift({id:rid(),t:x.t,addedAt:new Date().toISOString(),from:ymd(d),fromId:x.id,carried:(x.carried||0)+1,wasFrog:!!(x.frog||x.wasFrog),hist});
    save('inbox');
  }else{
    const tk='day-'+target,td=await load(tk),tp=ensurePlan(td);
    if(!tp[list].some(y=>y.fromId===x.id)){
      const keepFrog=!!x.frog&&!frogOf(tp);
      const n={id:rid(),t:x.t,est:x.est!=null?x.est:'',min:x.min||'',impact:x.impact||'',carried:(x.carried||0)+1,from:ymd(d),fromId:x.id,wasFrog:!!(x.frog||x.wasFrog),hist};
      if(keepFrog){n.frog=true;tp[list].unshift(n)}else tp[list].push(n);
      save(tk);
    }
  }
  x.status='moved';x.movedTo=target==='inbox'?'bandeja':target;x.done=false;x.movedAt=new Date().toISOString();save(key);
}
const moveToTomorrow=(d,list,id)=>moveItem(d,list,id,ymd(addDays(d,1)));
