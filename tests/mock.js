(()=>{
 const store={}; window.__store=store; window.__prompts=[];
 const B='data/users/u_test/';
 store[B+'day-2026-12-02']={"plan":{"admin":[{"est":"","id":"906ko1fy","impact":"","t":"Preparar ropa y transporte para ir a la oficina"}],"dump":"arreglar el PC de escritorio\ncomprar chasis nuevo\npreparar ropa para la oficina","manana":[{"est":2,"frog":true,"id":"7wyh8ve0","t":"Avanzar el informe pendiente del trabajo"},{"est":"","id":"i95hxnn3","impact":"","t":"Arreglar el PC de escritorio (primer paso: diagnosticar qué falla)"},{"carried":1,"est":"","from":"2026-12-01","fromId":"c1cbe84k","id":"yxhv33iy","impact":"","t":"Organizar la oficina"},{"carried":1,"est":0.5,"from":"2026-12-01","fromId":"7sdbrayl","id":"6dliyjo0","impact":"medio","t":"Organizar mi LinkedIn, GitHub, portafolio, etc."}],"nota":"Mañana vas a la oficina.","organizedAt":"2026-12-02T03:48:52.112Z","soltar":[],"tarde":[{"carried":1,"est":1,"from":"2026-12-01","fromId":"bvlgtwky","id":"1gfkhzak","impact":"alto","t":"Avanzar con las tareas del curso en línea"},{"est":0.5,"id":"1rwhuhql","impact":"bajo","t":"Comprar chasis nuevo para venderlo (buscar y comparar opciones)"}]}};
 store[B+'inbox']={items:[{id:'i1',t:'Pedir cita médica a partir del 3 de diciembre',addedAt:'2026-12-01T20:00:00Z',src:'nota rápida'},{id:'i2',t:'El arriendo se paga el 5',addedAt:'2026-12-01T20:00:00Z'},{id:'i3',t:'Comprar mancuernas',addedAt:'2026-11-30T20:00:00Z'}]};
 store[B+'settings']={focusMin:50,breakMin:10};
 const snap=(id,v)=>({id,exists:v!==undefined,data:()=>v,metadata:{fromCache:false,hasPendingWrites:false}});
 const docRef=p=>({id:p.split('/').pop(),path:p,get:async()=>snap(p.split('/').pop(),store[p]&&JSON.parse(JSON.stringify(store[p]))),set:async d=>{store[p]=JSON.parse(JSON.stringify(d))}});
 const db={doc:docRef,collection:c=>({doc:id=>docRef(c+'/'+id),get:async()=>{const docs=Object.keys(store).filter(k=>k.startsWith(c+'/')&&k.slice(c.length+1).indexOf('/')<0).map(k=>snap(k.slice(c.length+1),store[k]));return{docs,size:docs.length,empty:!docs.length}}})};
 const user={id:async()=>'u_test'};
 const sample=async()=>({text:''});
 sample.json=async(p)=>{window.__prompts.push(p);
  if(p.includes('MODO: AGREGAR'))return{nuevas:[{tarea:'Llamar al técnico del PC',bloque:'manana',pomodoros:0.5,impacto:'medio'},{tarea:'Pagar la luz',bloque:'admin',pomodoros:0.5}],soltar:[],repetidas:['Organizar la oficina'],sugerencia:'Si el PC te bloquea, hazlo rana.'};
  if(p.includes('MODO: ORGANIZAR TODO')){return{rana:'1gfkhzak',manana:[{id:'1gfkhzak',tarea:'Avanzar con las tareas del curso en línea (reescrita)',pomodoros:2,impacto:'alto'},{id:'',tarea:'Avanzar con las tareas del curso en línea',pomodoros:1}],tarde:[{id:'7wyh8ve0',tarea:'Avanzar informe',pomodoros:1},{id:'',tarea:'Organizar mi LinkedIn, GitHub, portafolio, etc.',pomodoros:0.5}],admin:[{id:'906ko1fy',tarea:'Preparar logística'}],soltar:[{id:'1rwhuhql',tarea:'Comprar chasis nuevo para venderlo (buscar y comparar opciones)',razon:'no urge'}],nota:'ok'}}
  if(p.includes('Ordena los pendientes de su bandeja'))return{items:[{id:'i1',tipo:'tarea',categoria:'Trabajo',desde:'2026-12-03',fecha:'2026-12-03',bloque:'tarde',pomodoros:0.5,razon:'gestión corta'},{id:'i2',tipo:'recordatorio',categoria:'General',desde:'',fecha:'',razon:'dato'},{id:'i3',tipo:'tarea',categoria:'Casa',desde:'',fecha:'',bloque:'tarde',razon:'sin urgencia'}],nota:'Casi todo es para acordarte.'};
  if(p.includes('correos recientes'))return{items:[{id:'t2',tarea:'Pagar factura Enel antes del 10',tipo:'tarea',categoria:'Casa',razon:'vence pronto'},{id:'zzz',tarea:'inventado',tipo:'tarea'}]};
  return{};
 };
 const mcp={callTool:async(s,t,i)=>{window.__mcp=[s,t,i];return{payload:{threads:[{id:'t1',messages:[{subject:'Tu código de Netflix',sender:'info@netflix.com',snippet:'123456'}]},{id:'t2',viewUrl:'https://mail.google.com/x',messages:[{subject:'Factura Enel',sender:'enel@enel.com',snippet:'Vence el 10'}]}]}}}};
 window.claude={use:async n=>({db,user,sample,mcp})[n]||null};
})();
