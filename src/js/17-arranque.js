/* ================= arranque ================= */
(async()=>{
  const withTimeout=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(()=>r(null),ms))]);
  let db=null,user=null,sample=null,desk=null;
  if(window.claude&&typeof window.claude.use==='function'){
    [db,user,sample,desk,mcp]=await Promise.all(['db','user','sample','desktop','mcp'].map(n=>withTimeout(Promise.resolve(window.claude.use(n)),10000).catch(()=>null)));
  }
  let uid=null;try{uid=user?await user.id():null}catch(e){uid=null}
  if(db&&uid){S.db=db;S.base='data/users/'+uid;setSync('Conectado a tu cuenta');await migrateLocal()}else{S.localOnly=true;setSync('Solo en este navegador')}
  S.sample=sample||null;S.desk=desk||null;S.mcp=mcp||null;
  if(S.desk&&S.desk.app){const ic=dockIcon();if(ic)S.desk.app.dock.setIcon(ic).catch(()=>{})}
  try{await Promise.all([load('timer'),getSet(),load('routine'),load('program'),load('profile')]);Object.assign(HAB,(S.cache['routine']||{}).habLabels||{})}catch(e){}
  S.ready=true;
  if(!location.hash)history.replaceState(null,'','#ahora');
  render();notifyTick();
  try{const st=await load('settings');if(st.vaultOn)vaultSync(false)}catch(e){}
  siPoll().catch(()=>{});
})();
