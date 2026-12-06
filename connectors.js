'use strict';
/* Consultas voluntarias desde el navegador. Solo se envía el nombre del municipio a los proveedores; nunca el proyecto ni sus hipótesis. */
(() => {
  const $ = id => document.getElementById(id);
  const LOCAL = 'simulador.connectors.enabled.v1';
  const CACHE = 'simulador.connectors.cache.v1';
  const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const periodLabel = p => String(p || '').replaceAll('/01/01','');
  const fmt = n => Number(n).toLocaleString('es-ES', {maximumFractionDigits:1});
  const api = 'https://www.eustat.eus/bankupx/api/v1/es/DB/';
  const tables = {
    population: {id:'PX_010154_cepv1_ep06b.px', title:'Población residente', dims:{'ámbitos territoriales':'place','grandes grupos de edad cumplida':'total','sexo':'total','periodo':'latest2'}, unit:'personas', note:'Padrón / población por edad y sexo; dato de contexto.'},
    employment: {id:'PX_050407_cempa_empa_po31.px', title:'Tasa de ocupación (16+)', dims:{'ámbitos territoriales':'place','sexo':'total','periodo':'latest2'}, unit:'%', note:'Indicador contextual del mercado laboral; no equivale a la probabilidad de empleo causada por el proyecto.'},
    housing: {id:'PX_122404_cemv_viv01a.px', title:'Viviendas (total)', dims:{'ámbitos territoriales':'place','tipo de vivienda':'total','periodo':'latest2'}, unit:'viviendas', note:'Stock residencial; no es precio del alquiler ni disponibilidad de vivienda.'}
  };
  let busy = false;

  function readCache(){ try { return JSON.parse(localStorage.getItem(CACHE) || '{}'); } catch { return {}; } }
  function saveCache(obj){ try { localStorage.setItem(CACHE, JSON.stringify(obj)); } catch {} }
  function autoEnabled(){ try { return localStorage.getItem(LOCAL)==='yes'; } catch { return false; } }
  function saveAutoEnabled(value){ try { localStorage.setItem(LOCAL,value?'yes':'no'); } catch {} }
  function render(items, status){
    $('connector-status').textContent=status;
    $('connector-cards').innerHTML=items.map(x=>`<article class="live-card ${x.error?'live-error':''}"><div class="live-type">${esc(x.tag)}</div><h3>${esc(x.title)}</h3>${x.error?`<p class="live-error-text">${esc(x.error)}</p>`:`<strong class="live-value">${esc(x.value)}</strong><p class="live-detail">${esc(x.detail)}</p>`}<p class="live-caveat">${esc(x.note)}</p>${x.source?`<a class="live-link" href="${esc(x.source)}" target="_blank" rel="noopener noreferrer">Fuente y metodología ↗</a>`:''}</article>`).join('');
  }
  function loading(){ render([{tag:'Actualizando',title:'Consultando fuentes públicas…',value:'',detail:'',note:'Las consultas están limitadas a los datos mínimos necesarios.'}], 'Actualizando ahora…'); }

  async function json(url, options={}){
    const res=await fetch(url,{...options,cache:'no-store',signal:AbortSignal.timeout(20000)});
    if(!res.ok) throw new Error(`La fuente respondió ${res.status}`);
    return res.json();
  }
  function selectionFor(variable, strategy, placeName){
    const labels=variable.valueTexts || [], codes=variable.values || [];
    let idx=-1;
    if(strategy==='place'){
      const target=norm(placeName);
      const cleaned=target.replace(/\b(municipio|municipality|ciudad|city|comarca|provincia|province|region|regi[oó]n)\b/g,' ').trim();
      idx=labels.findIndex(x=>norm(x)===cleaned);
      if(idx<0) idx=labels.findIndex(x=>cleaned && (norm(x).includes(cleaned)||cleaned.includes(norm(x))));
      // Fallback to a broader territorial aggregate for recognisable regions.
      if(idx<0 && /bilbao|bilbo|gran bilbao/.test(cleaned)) idx=labels.findIndex(x=>norm(x)==='bilbo handia gran bilbao');
      if(idx<0) throw new Error(`Eustat no encuentra «${placeName}» en esta tabla. Usa el nombre oficial del municipio o una zona disponible en Euskadi.`);
      return {values:[codes[idx]], label:labels[idx]};
    }
    if(strategy==='latest2') return {values:codes.slice(-2), label:labels.slice(-2).map(periodLabel).join(' y ')};
    idx=labels.findIndex(x=>norm(x)==='total');
    if(idx<0) idx=labels.findIndex(x=>norm(x).startsWith('total'));
    if(idx<0) throw new Error(`No se encontró la categoría total en ${variable.text || variable.code}.`);
    return {values:[codes[idx]], label:labels[idx]};
  }
  async function eustat(indicator, placeName){
    const meta=await json(api+indicator.id);
    const query=[]; let area=''; let years='';
    for(const variable of meta.variables){
      const strategy=indicator.dims[variable.code] || 'total';
      const selected=selectionFor(variable,strategy,placeName);
      if(strategy==='place') area=selected.label;
      if(strategy==='latest2') years=selected.label;
      query.push({code:variable.code,selection:{filter:'item',values:selected.values}});
    }
    const data=await json(api+indicator.id,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query,response:{format:'json-stat'}})});
    const ds=data.dataset || data;
    const vals=(ds.value||[]).filter(v=>v!==null && Number.isFinite(Number(v))).map(Number);
    if(!vals.length) throw new Error('La tabla no devolvió valores para esta selección.');
    const final=vals.at(-1), prior=vals.length>1?vals.at(-2):null;
    const delta=prior===null?'':` · periodo anterior: ${fmt(prior)}${indicator.unit==='%'?'%':''}`;
    const year=years?years.split(' y ').at(-1):'';
    return {tag:'EUSTAT · actualización por consulta',title:indicator.title,value:`${fmt(final)}${indicator.unit==='%'?'%':''}`,detail:`${area}${year?` · ${year}`:''}${delta}`,note:indicator.note,source:api+indicator.id};
  }
  async function weather(placeName){
    const query=encodeURIComponent(placeName.replace(/\b(municipio|municipality|ciudad|city)\b/ig,' ').trim());
    const hits=await json(`https://geocoding-api.open-meteo.com/v1/search?name=${query}&count=1&language=es&format=json`);
    const loc=hits.results?.[0];
    if(!loc) throw new Error('No se encontró la localidad para el indicador meteorológico.');
    const end=new Date(Date.now()-7*86400000), start=new Date(end); start.setDate(start.getDate()-364);
    const iso=d=>d.toISOString().slice(0,10);
    const url=`https://archive-api.open-meteo.com/v1/archive?latitude=${encodeURIComponent(loc.latitude)}&longitude=${encodeURIComponent(loc.longitude)}&start_date=${iso(start)}&end_date=${iso(end)}&daily=temperature_2m_mean,precipitation_sum&timezone=auto`;
    const d=await json(url), temps=(d.daily?.temperature_2m_mean||[]).filter(Number.isFinite), rain=(d.daily?.precipitation_sum||[]).filter(Number.isFinite);
    if(!temps.length) throw new Error('No hay observaciones de reanálisis disponibles para esa localidad y periodo.');
    const avg=temps.reduce((a,b)=>a+b,0)/temps.length, rainTotal=rain.reduce((a,b)=>a+b,0);
    return {tag:'OPEN-METEO · reanálisis histórico',title:'Clima reciente (últimos 12 meses)',value:`${fmt(avg)} °C`,detail:`Temperatura media diaria · precipitación acumulada ${fmt(rainTotal)} mm · ${loc.name}${loc.admin1?`, ${loc.admin1}`:''} · ${iso(start)} a ${iso(end)} · ${temps.length} días`,note:'Reanálisis modelado ERA5/ERA5-Land para contexto; no es observación de estación AEMET ni evidencia directa de daños/efecto. Atribuir a Open-Meteo y respetar CC BY 4.0.',source:'https://open-meteo.com/en/docs/historical-weather-api'};
  }
  function errorCard(title, message, note, source){ return {tag:'Conector no disponible',title,error:message,note,source}; }

  async function refresh(manual=false){
    if(busy) return;
    const place=$('geography')?.value.trim() || '';
    if(!place){ render([{tag:'Falta ubicación',title:'Indica una localidad para consultar',error:'Añade municipio o zona en el campo «Área geográfica cubierta».',note:'No se enviará ningún dato del proyecto.'}], 'Esperando ubicación'); return; }
    busy=true; loading();
    const out=[];
    const stats=await Promise.allSettled(Object.values(tables).map(t=>eustat(t,place)));
    const unsupported=stats.every(r=>r.status==='rejected' && String(r.reason?.message||'').startsWith('Eustat no encuentra'));
    if(unsupported){
      out.push(errorCard('Población, empleo y vivienda', 'El conector estadístico automático de esta versión cubre Euskadi y no ha encontrado esta localidad en las tablas de Eustat. Para otros territorios, consulta las referencias oficiales del catálogo; los conectores INE/MIVAU se añadirán tras verificar tabla y cobertura.', 'No se sustituye el dato por una cifra de otro territorio.', 'https://www.ine.es/dyngs/INEbase/categoria.htm?c=Estadistica_P&cid=1254734710984'));
    } else {
      Object.values(tables).forEach((t,i)=>{
        const r=stats[i]; out.push(r.status==='fulfilled'?r.value:errorCard(t.title,r.reason?.message||'No se pudo consultar la tabla.',t.note,'https://es.eustat.eus/banku/index.html'));
      });
    }
    try { out.push(await weather(place)); }
    catch(e){ out.push(errorCard('Clima reciente (últimos 12 meses)',e.message,'El servicio meteorológico histórico puede estar temporalmente indisponible.','https://open-meteo.com/en/docs/historical-weather-api')); }
    const now=new Date().toISOString();
    out.forEach(x=>{if(!x.error)x.checkedAt=now;});
    const cache=readCache(); cache[place.toLowerCase()]={updated:now, cards:out}; saveCache(cache);
    const d=new Date(now); render(out, `${manual?'Actualización completada':'Fuentes consultadas'} · ${d.toLocaleString('es-ES',{dateStyle:'medium',timeStyle:'short'})}`);
    busy=false;
  }
  function maybeAutoRefresh(){
    const enabled=autoEnabled();
    $('connector-auto').checked=enabled;
    const place=$('geography')?.value.trim()||''; const cached=readCache()[place.toLowerCase()];
    if(cached?.cards) render(cached.cards,`Última consulta · ${new Date(cached.updated).toLocaleString('es-ES',{dateStyle:'medium',timeStyle:'short'})}`);
    else render([{tag:'Fuentes pendientes',title:'Aún no se han consultado datos',value:'—',detail:'Activa la actualización o usa «Actualizar ahora».',note:'Las consultas externas solo envían la localidad; los datos del proyecto permanecen en este navegador.'}], 'Sin actualizar');
    if(enabled && (!cached || Date.now()-Date.parse(cached.updated)>24*60*60*1000)) refresh();
  }
  $('connector-auto').addEventListener('change',e=>{
    saveAutoEnabled(e.target.checked);
    if(e.target.checked) refresh();
    else { $('connector-status').textContent='Actualización automática desactivada'; }
  });
  $('connector-refresh').addEventListener('click',()=>refresh(true));
  $('connector-clear').addEventListener('click',()=>{
    try { localStorage.removeItem(CACHE); localStorage.removeItem(LOCAL); } catch {}
    $('connector-auto').checked=false;
    render([{tag:'Caché borrada',title:'No quedan datos públicos guardados localmente',value:'—',detail:'La preferencia de actualización también se ha desactivado.',note:'Puedes volver a consultar cuando quieras.'}], 'Caché local borrada');
  });
  $('geography').addEventListener('change',()=>{ if($('connector-auto').checked) refresh(); });
  maybeAutoRefresh();
})();
