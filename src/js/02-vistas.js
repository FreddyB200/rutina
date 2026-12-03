/* ================= vistas ================= */
const V=$('#view');
const ROUTES=['ahora','hoy','agenda','wrapped','bandeja','entreno','plan','historial','analisis','ajustes'];
function route(){const h=(location.hash||'#ahora').slice(1);return ROUTES.includes(h)?h:'ahora'}
async function render(){
  if(!S.ready)return;
  const r=route(),d=new Date();
  document.querySelectorAll('nav.tabs a').forEach(a=>a.setAttribute('aria-current',a.getAttribute('href')==='#'+((r==='historial'||r==='wrapped')?'analisis':r)?'page':'false'));
  await Promise.all([load('day-'+ymd(d)),load('day-'+ymd(addDays(d,1)))]);
  $('#ttl').textContent={ajustes:'Ajustes',wrapped:'Tu Wrapped',ahora:fecha(d),agenda:'Agenda',hoy:'Gestionar el día',bandeja:'Bandeja',entreno:'Entreno',plan:'Preparar el día',historial:'Historial',analisis:'Análisis'}[r];
  $('#subttl').textContent='Semana '+weekNo(d)+' · Fase 0 (peso corporal + mochila)';
  try{
    if(r==='ajustes')await vAjustes(d);else if(r==='ahora')await vAhora(d);else if(r==='wrapped')await vWrapped(d);else if(r==='hoy')await vHoy(d);else if(r==='agenda')await vAgenda(d);else if(r==='bandeja')await vBandeja(d);else if(r==='entreno')await vEntreno(d);else if(r==='plan')await vPlan(d);else if(r==='historial')await vHist(d);else await vAnal(d);
  }catch(e){V.innerHTML='<div class="card">Algo falló al mostrar esta sección. Recarga la página.</div>';console.error(e)}
  updateTray();applyLook();
}
const localWarn=()=>whyCard()+sleepWarn(new Date())+(S.localOnly?'<section class="card warn"><h3>No se está guardando en tu cuenta</h3><p class="note" style="margin:6px 0 0">Abre la app desde claude.ai con tu sesión iniciada. Mientras tanto, lo que marques queda solo en este navegador.</p></section>':'');
