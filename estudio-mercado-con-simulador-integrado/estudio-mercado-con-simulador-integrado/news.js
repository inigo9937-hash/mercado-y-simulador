'use strict';
(() => {
  const $=id=>document.getElementById(id);
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const newsStatus=$('news-status'), results=$('news-results'), consent=$('news-consent');
  const workbench=$('news-scenario-workbench');
  const reviews=new Map();
  let lastData=null, itemLookup=new Map(), selectedItem=null, comparisonReady=false;
  const horizon=()=>Number($('horizon').value)||12;
  function safeUrl(value){try{const u=new URL(value);return u.protocol==='https:'?u.href:'';}catch{return '';}}
  function allFactors(){return [...document.querySelectorAll('.factor-card')].filter(c=>c.querySelector('[data-key="include"]')?.checked).map(c=>c.querySelector('[data-key="name"]')?.value.trim()).filter(Boolean);}
  function card(item,kind,id){
    const link=safeUrl(item.url), source=kind==='media'?(item.publisher||item.source||'Medio indexado'):(item.source||'Fuente oficial');
    const date=item.date?`<time>${esc(item.dateKind||'Fecha')} · ${esc(item.date)}</time>`:'';
    const terms=item.matchedTerms?.length?`<small class="news-match">Coincidencias de términos: ${esc(item.matchedTerms.join(', '))}</small>`:'';
    const review=reviews.get(item.url)||{status:'new',verified:false};
    const stateText=review.status==='discarded'?'Descartada':review.status==='added'?'Evento provisional añadido':review.status==='relevant'?'Marcada relevante':'Sin revisar';
    const primary=review.status==='added'?'Revisar de nuevo':review.status==='relevant'?'Probar/editar escenario':'Revisar como posible evento';
    const discard=review.status==='discarded'?'Restaurar':review.status==='added'?'Añadido al modelo':'No relevante';
    return `<article class="news-card ${kind==='official'?'news-official':'news-media'}"><div class="news-card-top"><span>${kind==='official'?'FUENTE OFICIAL':'MEDIO INDEXADO'}</span>${date}</div><h3>${esc(item.title||'Noticia sin titular')}</h3><p class="news-publisher">${esc(source)}</p>${item.summary?`<p class="news-summary">${esc(item.summary)}</p>`:''}${terms}${link?`<a href="${esc(link)}" target="_blank" rel="noopener noreferrer">Abrir fuente ↗</a>`:''}<div class="news-review-row"><span class="news-review-state">${stateText}</span><button type="button" data-news-action="review" data-news-id="${id}">${primary}</button><button type="button" data-news-action="discard" data-news-id="${id}" ${review.status==='added'?'disabled':''}>${discard}</button></div></article>`;
  }
  function render(data){
    lastData=data;itemLookup=new Map();
    const official=data.official||[], media=data.media||[], parts=[];
    if(data.searchTerms?.length) parts.push(`<p class="news-query-terms">Temas consultados: ${data.searchTerms.map(esc).join(' · ')}</p>`);
    if(!official.length&&!media.length) parts.push('<p class="news-empty">No se encontraron coincidencias recientes en los feeds consultados. Esto no demuestra que no haya noticias relevantes.</p>');
    if(official.length){const items=official.map((item,i)=>{const id=`o${i}`;itemLookup.set(id,{item,kind:'official'});return card(item,'official',id);});parts.push(`<h3 class="news-group-title">Fuentes oficiales (${official.length})</h3><div class="news-grid">${items.join('')}</div>`);}
    if(media.length){const items=media.map((item,i)=>{const id=`m${i}`;itemLookup.set(id,{item,kind:'media'});return card(item,'media',id);});parts.push(`<h3 class="news-group-title">Google News / GDELT (${media.length})</h3><div class="news-grid">${items.join('')}</div>`);}
    if(data.warnings?.length) parts.push(`<div class="news-warning"><b>Limitaciones de esta consulta:</b><ul>${data.warnings.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`);
    parts.push('<p class="news-disclaimer">Las coincidencias son señales para revisar, no hechos verificados sobre el proyecto ni evidencia de impacto. Comprueba el artículo original, la fecha del hecho, el ámbito y su vigencia. Ninguna noticia cambia los supuestos sin tu decisión.</p>');
    results.innerHTML=parts.join('');
    const time=data.checkedAt?new Date(data.checkedAt).toLocaleString('es-ES',{dateStyle:'medium',timeStyle:'short'}):'ahora';
    newsStatus.textContent=`Consulta completada · ${time} · ${official.length+media.length} coincidencias`;
  }
  function closeScenario(){workbench.hidden=true;selectedItem=null;comparisonReady=false;$('news-scenario-comparison').innerHTML='';$('apply-news-event').disabled=true;$('apply-news-event').textContent='Añadir evento provisional al modelo';}
  function openScenario(id){
    const entry=itemLookup.get(id);if(!entry)return;
    selectedItem=entry.item;
    const state=reviews.get(selectedItem.url)||{status:'relevant',verified:false};state.status='relevant';reviews.set(selectedItem.url,state);
    $('news-scenario-title').textContent='Probar noticia como posible evento';
    $('apply-news-event').textContent=state.status==='added'?'Evento ya añadido al modelo':'Añadir evento provisional al modelo';
    const link=safeUrl(selectedItem.url);
    $('news-scenario-source').innerHTML=`<b>${esc(entry.kind==='official'?'Fuente oficial':'Medio indexado')}:</b> ${esc(selectedItem.source||selectedItem.publisher||'')} · ${esc(selectedItem.title||'')}${link?` · <a href="${esc(link)}" target="_blank" rel="noopener noreferrer">Abrir original</a>`:''}`;
    const names=allFactors();$('news-related-variable').innerHTML=names.length?names.map(n=>`<option value="${esc(n)}">${esc(n)}</option>`).join(''):'<option value="">Añade una variable al modelo</option>';
    $('news-probability').value='';$('news-impact-low').value='';$('news-impact-base').value='';$('news-impact-high').value='';
    $('news-event-start').value='0';$('news-event-end').value=String(horizon());$('news-event-start').max=String(horizon());$('news-event-end').max=String(horizon());
    const checks=state.checks||{};
    $('news-check-source').checked=!!checks.source;$('news-check-date').checked=!!checks.date;$('news-check-territory').checked=!!checks.territory;$('news-check-validity').checked=!!checks.validity;
    $('news-mitigation-enabled').checked=false;$('news-mitigation-fields').hidden=true;
    ['news-response-probability','news-response-low','news-response-base','news-response-high'].forEach(id=>$(id).value='');
    $('news-scenario-comparison').innerHTML='<p class="news-empty">Introduce tus supuestos para comparar los escenarios. No se han importado impactos automáticamente.</p>';
    $('apply-news-event').disabled=true;comparisonReady=false;workbench.hidden=false;
    render(lastData);workbench.scrollIntoView({behavior:'smooth',block:'center'});
  }
  function readScenario(){
    const probability=Number($('news-probability').value), low=Number($('news-impact-low').value), base=Number($('news-impact-base').value), high=Number($('news-impact-high').value);
    const start=Number($('news-event-start').value),end=Number($('news-event-end').value),h=horizon();
    if(!selectedItem)throw new Error('Selecciona una noticia primero.');
    if($('news-related-variable').value===''||!allFactors().includes($('news-related-variable').value))throw new Error('Selecciona una variable o mecanismo que siga presente en el modelo.');
    const checks={source:$('news-check-source').checked,date:$('news-check-date').checked,territory:$('news-check-territory').checked,validity:$('news-check-validity').checked};
    if(![probability,low,base,high].every(Number.isFinite)||probability<0||probability>100)throw new Error('Completa una probabilidad entre 0 y 100 y los tres impactos.');
    if(!(low<=base&&base<=high))throw new Error('Ordena el rango: impacto bajo ≤ probable ≤ alto.');
    if(!Number.isInteger(start)||!Number.isInteger(end)||start<0||end<start||end>h)throw new Error(`La ventana del evento debe estar entre los meses 0 y ${h}, con Desde ≤ Hasta.`);
    const enabled=$('news-mitigation-enabled').checked;
    let responseProbability=0,responseLow=0,responseBase=0,responseHigh=0;
    if(enabled){
      responseProbability=Number($('news-response-probability').value);responseLow=Number($('news-response-low').value);responseBase=Number($('news-response-base').value);responseHigh=Number($('news-response-high').value);
      if(![responseProbability,responseLow,responseBase,responseHigh].every(Number.isFinite)||responseProbability<0||responseProbability>100)throw new Error('Completa probabilidad de respuesta y los tres impactos de mejora.');
      if(!(responseLow<=responseBase&&responseBase<=responseHigh))throw new Error('Ordena la mejora: baja ≤ probable ≤ alta.');
    }
    return {title:selectedItem.title||'Evento de actualidad',url:selectedItem.url||'',sourceDate:selectedItem.date?`${selectedItem.dateKind||'Fecha del feed'}: ${selectedItem.date}`:'',relatedVariable:$('news-related-variable').value,checks,verified:Object.values(checks).every(Boolean),probability,low,base,high,start,end,responseEnabled:enabled,responseProbability,responseLow,responseBase,responseHigh};
  }
  function showComparison(result,params){
    const scenarios=[['Modelo actual',result.base],['Con el evento',result.event]];
    if(params.responseEnabled)scenarios.push(['Evento + respuesta posible',result.response]);
    const cards=scenarios.map(([label,s])=>`<article class="scenario-result"><h4>${esc(label)}</h4><strong>${Math.round(s.probability*100)} %</strong><p>Escenarios que alcanzan el objetivo</p><div class="scenario-bar"><i style="width:${Math.max(0,Math.min(100,s.probability*100))}%"></i></div><p>P10–P90: ${Number(s.p10).toLocaleString('es-ES',{maximumFractionDigits:1})}–${Number(s.p90).toLocaleString('es-ES',{maximumFractionDigits:1})} ${esc(result.unit)} · P50 ${Number(s.p50).toLocaleString('es-ES',{maximumFractionDigits:1})}</p></article>`).join('');
    const delta=(result.event.probability-result.base.probability)*100;
    const response=params.responseEnabled?(result.response.probability-result.event.probability)*100:null;
    const note=`Diferencia estimada con el evento: ${delta>=0?'+':''}${delta.toFixed(1)} puntos porcentuales en la probabilidad frente al modelo actual. ${params.responseEnabled?`Con la respuesta supuesta: ${response>=0?'+':''}${response.toFixed(1)} pp frente al escenario con evento.`:''}`;
    const contexts=(result.contexts||[]).map(c=>`${c.name} (${c.probability} %)`).join(' · ');
    const delay=result.delay,delaySummary=delay?`Riesgo de retraso: ${delay.probabilityPercent} % (${delay.low}/${delay.base}/${delay.high} meses), afecta a ${delay.affected.length?delay.affected.join(', '):'ningún factor marcado'}.`:'Sin datos de retraso.';
    $('news-scenario-comparison').innerHTML=`<div class="scenario-comparison-grid">${cards}</div><p class="scenario-comparison-note">${esc(note)} Contextos conjuntos: ${esc(contexts)}. ${esc(delaySummary)} Modo ${result.impactMode==='relative'?'relativo (porcentual)':'absoluto (unidad del indicador)'}. Comparación Monte Carlo con ${result.count.toLocaleString('es-ES')} escenarios y supuestos compartidos; la respuesta se modela solo si el evento ocurre. No es una estimación causal.</p><div class="scenario-response-improvement">${params.verified?'Completaste las cuatro comprobaciones manuales.':`Revisión incompleta: ${Object.entries({source:'fuente original',date:'fecha del hecho',territory:'territorio',validity:'vigencia/ocurrencia'}).filter(([key])=>!params.checks[key]).map(([,label])=>label).join(', ')||'revisa las casillas'}.`} Estas casillas son anotaciones tuyas, no validaciones automáticas. El escenario no entra en el modelo principal hasta que pulses «Añadir evento provisional». ${params.responseEnabled?'Ese botón añade únicamente el evento; la respuesta queda como what-if porque depende de que el evento ocurra.':''}</div>`;
    const alreadyAdded=reviews.get(selectedItem.url)?.status==='added';
    $('apply-news-event').disabled=alreadyAdded;comparisonReady=true;
  }
  consent.addEventListener('change',()=>{
    newsStatus.textContent=consent.checked?'La búsqueda se realizará al pulsar «Ver qué podría pasar».':'Búsqueda de actualidad desactivada.';
  });
  results.addEventListener('click',e=>{
    const btn=e.target.closest('[data-news-action]');if(!btn)return;
    const entry=itemLookup.get(btn.dataset.newsId);if(!entry)return;
    const prev=reviews.get(entry.item.url)||{status:'new',verified:false};
    if(btn.dataset.newsAction==='review'){reviews.set(entry.item.url,{...prev,status:'relevant'});openScenario(btn.dataset.newsId);}
    else if(btn.dataset.newsAction==='discard'){
      if(prev.status==='discarded')reviews.delete(entry.item.url);else reviews.set(entry.item.url,{...prev,status:'discarded'});
      if(selectedItem?.url===entry.item.url)closeScenario();render(lastData);
    }
  });
  ['news-check-source','news-check-date','news-check-territory','news-check-validity'].forEach(id=>$(id).addEventListener('change',()=>{
    if(!selectedItem)return;
    const state=reviews.get(selectedItem.url)||{status:'relevant',checks:{}};
    state.checks={source:$('news-check-source').checked,date:$('news-check-date').checked,territory:$('news-check-territory').checked,validity:$('news-check-validity').checked};
    state.verified=Object.values(state.checks).every(Boolean);reviews.set(selectedItem.url,state);
  }));
  $('close-news-scenario').addEventListener('click',closeScenario);
  const invalidateComparison=()=>{comparisonReady=false;$('apply-news-event').disabled=true;};
  workbench.addEventListener('input',e=>{if(e.target.matches('input,select'))invalidateComparison();});
  workbench.addEventListener('change',e=>{if(e.target.matches('input,select'))invalidateComparison();});
  window.invalidateNewsWhatIf=()=>{if(!workbench.hidden)invalidateComparison();};
  $('news-mitigation-enabled').addEventListener('change',e=>{$('news-mitigation-fields').hidden=!e.target.checked;comparisonReady=false;$('apply-news-event').disabled=true;});
  $('compare-news-scenario').addEventListener('click',()=>{
    try{
      const params=readScenario();
      if(!window.previewNewsWhatIf)throw new Error('El módulo de simulación no está disponible.');
      const result=window.previewNewsWhatIf(params);showComparison(result,params);
    }catch(e){$('news-scenario-comparison').innerHTML=`<div class="news-warning">${esc(e.message)}</div>`;$('apply-news-event').disabled=true;comparisonReady=false;}
  });
  $('apply-news-event').addEventListener('click',()=>{
    try{
      if(!comparisonReady)throw new Error('Compara primero los escenarios.');
      const params=readScenario();
      if(!window.applyNewsEvent)throw new Error('No se puede incorporar el evento al modelo en esta vista.');
      window.applyNewsEvent(params);
      reviews.set(selectedItem.url,{status:'added',verified:params.verified,checks:params.checks});
      closeScenario();render(lastData);
    }catch(e){$('news-scenario-comparison').innerHTML=`<div class="news-warning">${esc(e.message)}</div>`;}
  });
  window.searchNewsBeforeSimulation=async()=>{
    if(!consent.checked){newsStatus.textContent='Búsqueda de actualidad desactivada; se ejecutará solo la simulación.';return;}
    const location=$('geography').value.trim();
    const candidates=[...document.querySelectorAll('.factor-card')].map(c=>{
      const name=c.querySelector('[data-key="name"]')?.value.trim()||'';
      const lo=Number(c.querySelector('[data-key="low"]')?.value)||0, hi=Number(c.querySelector('[data-key="high"]')?.value)||0;
      return {name,width:Math.abs(hi-lo)};
    }).filter(x=>x.name).sort((a,b)=>b.width-a.width).slice(0,4).map(x=>x.name);
    if(!location||!candidates.length){newsStatus.textContent='Indica una localidad y al menos una variable para buscar noticias.';return;}
    newsStatus.textContent='Consultando BOE, AEMET y medios indexados…';
    results.innerHTML='<p class="news-empty">Buscando noticias relevantes para las variables con mayor rango de impacto…</p>';
    try{
      const response=await fetch('/api/news',{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',signal:AbortSignal.timeout(30000),body:JSON.stringify({location,variables:candidates})});
      const data=await response.json();
      if(!response.ok) throw new Error(data.error||`El conector respondió ${response.status}`);
      render(data);
    }catch(e){
      newsStatus.textContent='No se pudo completar la consulta de actualidad.';
      results.innerHTML=`<div class="news-warning">${esc(e.message)}. Para usar el conector, abre la aplicación con el servidor del prototipo. La simulación se ejecutará igualmente y ninguna noticia cambiará sus supuestos.</div>`;
    }
  };
})();
