'use strict';
(() => {
  const $=id=>document.getElementById(id);
  const KEY='estudio-mercado.local.v1';
  let hasUnsavedChanges=false,beforePrintState=null;
  const labels={research:'Investigar más',pilot:'Hacer un piloto acotado',launch:'Preparar lanzamiento',revise:'Reformular',pause:'Pausar'};
  const swotParts={strengths:'fortalezas',weaknesses:'debilidades',opportunities:'oportunidades',threats:'amenazas'};
  const swotPriorities={high:'Alta',medium:'Media',low:'Baja'};
  const formIds=['project-name','initiative-type','geography','general-objective','period','target-group','problem','decision-question','outcome','outcome-unit','service-modality','service-location','transport-relevance','transport-access','transport-evidence','population-low','population-mid','population-high','population-source','need-low','need-mid','need-high','need-source','reach-low','reach-mid','reach-high','reach-source','uptake-low','uptake-mid','uptake-high','uptake-source','interviews-goal','interviews-done','interviews-gap','survey-goal','survey-done','survey-method','test-offered','test-completed','test-action','next-test','evidence-strength','review-date','decision-basis','decision-gate'];
  const escText=(value,max=500)=>String(value??'').slice(0,max);
  const fmt=value=>Number(value).toLocaleString('es-ES',{maximumFractionDigits:0});
  const say=(text,error=false)=>{const el=$('save-status');el.textContent=text;el.classList.toggle('error',error);};
  function askConfirmation(title,message,confirmText='Continuar'){
    const dialog=$('confirm-dialog');$('confirm-title').textContent=title;$('confirm-message').textContent=message;$('confirm-accept').textContent=confirmText;
    return new Promise(resolve=>{
      dialog.addEventListener('close',()=>resolve(dialog.returnValue==='confirm'),{once:true});
      $('confirm-cancel').onclick=()=>dialog.close('cancel');$('confirm-accept').onclick=()=>dialog.close('confirm');
      dialog.showModal();$('confirm-cancel').focus();
    });
  }
  function openFilledDetails(){
    document.querySelectorAll('details').forEach(details=>{
      const hasValue=[...details.querySelectorAll('input:not([type="hidden"]):not([type="file"]),textarea')].some(field=>{
        if(field.type==='number')return field.value!==''&&Number(field.value)>0;
        return field.value.trim()!==''&&field.value!==field.defaultValue;
      });
      const changedSelect=[...details.querySelectorAll('select')].some(select=>select.selectedIndex>0);
      if(hasValue||changedSelect)details.open=true;
    });
  }
  async function checkSimulatorLink(){
    if(!['http:','https:'].includes(location.protocol)||window.origin==='null')return;
    const target=new URL('../index.html',location.href);
    if(target.pathname===location.pathname){disableSimulatorLinks();return;}
    try{const response=await fetch(target.href,{method:'HEAD',cache:'no-store'});if(!response.ok)disableSimulatorLinks();}
    catch{disableSimulatorLinks();}
  }
  function disableSimulatorLinks(){
    document.querySelectorAll('a[href="../index.html"]').forEach(link=>{link.removeAttribute('href');link.removeAttribute('target');link.setAttribute('aria-disabled','true');link.classList.add('unavailable-link');if(link.closest('.tool-card'))link.textContent='Explorador no disponible en esta copia';});
    $('simulator-unavailable').hidden=false;
  }
  function rowData(card){const out={};card.querySelectorAll('[data-field]').forEach(el=>out[el.dataset.field]=el.value);return out;}
  function listData(selector){return [...document.querySelectorAll(`${selector} .dynamic-card`)].map(rowData);}
  function swotData(){return Object.fromEntries(Object.keys(swotParts).map(part=>[part,[...$(`swot-${part}`).querySelectorAll('.swot-item')].map(card=>({text:card.querySelector('.swot-text').value,priority:card.querySelector('.swot-priority').value,source:card.querySelector('.swot-source').value}))]));}
  function objectiveData(){return [...$('objectives-list').querySelectorAll('.objective-card')].map(card=>({goal:card.querySelector('[data-objective="goal"]').value,action:card.querySelector('[data-objective="action"]').value}));}
  function snapshot(){
    const form={};formIds.forEach(id=>form[id]=$(id)?.value??'');
    const recommendation=document.querySelector('input[name="recommendation"]:checked')?.value||'research';
    return {app:'estudio-mercado-necesidades',version:1,savedAt:new Date().toISOString(),form,recommendation,objectives:objectiveData(),swot:swotData(),alternatives:listData('#alternatives-list'),evidence:listData('#evidence-list')};
  }
  function makeCard(templateId,hostId,data={}){
    const node=$(templateId).content.firstElementChild.cloneNode(true);
    node.querySelectorAll('[data-field]').forEach(el=>{const value=data[el.dataset.field];if(typeof value==='string'||typeof value==='number')el.value=String(value).slice(0,1000);});
    $(hostId).appendChild(node);renumber(hostId);return node;
  }
  function renumber(hostId){
    const host=$(hostId),cards=[...host.querySelectorAll('.dynamic-card')];
    cards.forEach((card,index)=>{const label=hostId==='alternatives-list'?'Alternativa':'Registro de evidencia';card.querySelector('.row-count').textContent=`${label} ${index+1}`;});
  }
  function addAlternative(data={}){return makeCard('alternative-template','alternatives-list',data);}
  function addEvidence(data={}){return makeCard('evidence-template','evidence-list',data);}
  function addObjective(data={}){
    const card=$('objective-template').content.firstElementChild.cloneNode(true);
    card.querySelectorAll('[data-objective]').forEach(field=>field.value=escText(data[field.dataset.objective],field.dataset.objective==='goal'?350:500));
    $('objectives-list').appendChild(card);renumberObjectives();return card;
  }
  function renumberObjectives(){[...$('objectives-list').querySelectorAll('.objective-card')].forEach((card,index)=>{card.querySelector('.objective-number').textContent=`Objetivo concreto ${index+1}`;card.querySelector('.remove-row').setAttribute('aria-label',`Eliminar objetivo ${index+1}`);});}
  function addSwotItem(part,data={}){
    if(!Object.hasOwn(swotParts,part))return;
    const card=document.createElement('article');card.className='swot-item';
    const priority=Object.hasOwn(swotPriorities,data.priority)?data.priority:'medium';card.dataset.priority=priority;
    const entry=document.createElement('div');entry.className='swot-entry';
    const text=document.createElement('textarea');text.className='swot-text';text.maxLength=500;text.rows=2;text.placeholder='Anota una idea concreta; puede ser un dato o algo que aún supones.';text.setAttribute('aria-label',`Punto de ${swotParts[part]}`);text.value=escText(data.text,500);
    const priorityLabel=document.createElement('label');priorityLabel.className='swot-priority-label';priorityLabel.textContent='Importancia para la decisión';
    const select=document.createElement('select');select.className='swot-priority';select.setAttribute('aria-label','Importancia para la decisión');
    [['high','Alta · podría cambiar qué decides'],['medium','Media · conviene comprobar'],['low','Baja · aporta contexto']].forEach(([value,label])=>{const option=document.createElement('option');option.value=value;option.textContent=label;select.appendChild(option);});select.value=priority;priorityLabel.appendChild(select);
    entry.append(text,priorityLabel);
    const details=document.createElement('details');details.className='swot-evidence';const summary=document.createElement('summary');summary.textContent='¿Qué dato o señal respalda esto? (opcional)';
    const sourceLabel=document.createElement('label');sourceLabel.textContent='Fuente, ejemplo o qué falta comprobar';const source=document.createElement('input');source.className='swot-source';source.maxLength=300;source.placeholder='Conversación, observación, informe…';source.setAttribute('aria-label','Fuente, ejemplo o qué falta comprobar');source.value=escText(data.source,300);sourceLabel.appendChild(source);details.append(summary,sourceLabel);
    const remove=document.createElement('button');remove.className='remove-row swot-remove';remove.type='button';remove.textContent='×';remove.setAttribute('aria-label',`Eliminar punto de ${swotParts[part]}`);
    card.append(entry,details,remove);$(`swot-${part}`).appendChild(card);updateSwot();return card;
  }
  function updateSwot(){
    const all=[...document.querySelectorAll('.swot-item')].filter(card=>card.querySelector('.swot-text').value.trim());
    const counts={high:0,medium:0,low:0};all.forEach(card=>{const level=card.querySelector('.swot-priority').value;counts[level]=(counts[level]||0)+1;});
    $('swot-summary').textContent=all.length?`${all.length} punto(s) anotado(s): ${counts.high} alta prioridad, ${counts.medium} prioridad media y ${counts.low} prioridad baja. La importancia la decides tú.`:'Aún no has anotado puntos. Puedes dejar grupos vacíos.';
  }
  function validTriple(ids,min,max){const values=ids.map(id=>$(id).value===''?NaN:Number($(id).value));return values.every(Number.isFinite)&&values.every(v=>v>=min&&v<=max)&&values[0]<=values[1]&&values[1]<=values[2]?values:null;}
  function recalc(){
    const alert=$('demand-alert'),unit=$('outcome-unit').value.trim()||'personas / periodo';
    ['unit-low','unit-mid','unit-high'].forEach(id=>$(id).textContent=unit);
    const hasNumbers=['population-low','population-mid','population-high','need-low','need-mid','need-high','reach-low','reach-mid','reach-high','uptake-low','uptake-mid','uptake-high'].some(id=>$(id).value!==''&&Number($(id).value)>0);
    if(!hasNumbers){alert.hidden=true;alert.textContent='';['estimate-low','estimate-mid','estimate-high'].forEach(id=>$(id).textContent='Sin estimar');updateEvidence();updateFieldwork();updateSummary();return;}
    const population=validTriple(['population-low','population-mid','population-high'],0,1e12);
    const need=validTriple(['need-low','need-mid','need-high'],0,100);
    const reach=validTriple(['reach-low','reach-mid','reach-high'],0,100);
    const uptake=validTriple(['uptake-low','uptake-mid','uptake-high'],0,100);
    const errors=[];
    if(!population)errors.push('Población: introduce valores válidos y ordenados bajo ≤ central ≤ alto.');
    if(!need)errors.push('Necesidad: usa porcentajes válidos, ordenados de menor a mayor.');
    if(!reach)errors.push('Alcance: usa porcentajes válidos, ordenados de menor a mayor.');
    if(!uptake)errors.push('Uso: usa porcentajes válidos, ordenados de menor a mayor.');
    alert.hidden=!errors.length;alert.textContent=errors.join(' ');if(errors.length)$('demand-estimate').open=true;
    if(errors.length){['estimate-low','estimate-mid','estimate-high'].forEach(id=>$(id).textContent='—');}
    else [0,1,2].forEach(i=>{$(`estimate-${['low','mid','high'][i]}`).textContent=fmt(population[i]*need[i]*reach[i]*uptake[i]/1e6);});
    updateEvidence();updateFieldwork();updateSummary();
  }
  function updateEvidence(){
    const cards=[...document.querySelectorAll('#evidence-list .evidence-card')],behavior=cards.filter(card=>['behavior','pilot'].includes(card.querySelector('[data-field="kind"]').value));
    $('evidence-count').textContent=cards.length;$('behavior-count').textContent=behavior.length;
    let message='Todavía no has anotado información.';
    if(cards.length&&!behavior.length)message='Has anotado datos o comentarios, pero todavía no has probado si alguien lo usaría.';
    if(behavior.length)message=`Tienes ${behavior.length} prueba(s) pequeña(s) de uso. Comprueba quién participó; no significa que represente a todo el mundo.`;
    $('evidence-reading').textContent=message;
  }
  function updateFieldwork(){
    const plannedInterview=Number($('interviews-goal').value)||0,doneInterview=Number($('interviews-done').value)||0;
    const plannedSurvey=Number($('survey-goal').value)||0,doneSurvey=Number($('survey-done').value)||0;
    const offered=Number($('test-offered').value)||0,completed=Number($('test-completed').value)||0;
    const status=$('fieldwork-status'),warning=completed>offered;status.classList.toggle('warn',warning);
    const chunks=[];
    if(plannedInterview||doneInterview)chunks.push(`Conversaciones: ${fmt(doneInterview)} hechas${plannedInterview?` de ${fmt(plannedInterview)} que te propusiste`:''}`);
    if(plannedSurvey||doneSurvey)chunks.push(`Respuestas completas: ${fmt(doneSurvey)}${plannedSurvey?` de ${fmt(plannedSurvey)} que te propusiste`:''}`);
    if(offered)chunks.push(`Prueba pequeña: ${fmt(completed)} acciones de ${fmt(offered)} personas a las que se ofreció`);
    const summary=chunks.length?`${chunks.join(' · ')}. Estos números organizan el trabajo; no garantizan que hayas escuchado a todo el mundo.`:'Aún no has anotado conversaciones, respuestas o pruebas.';
    status.textContent=warning?`Revisa la prueba: las acciones completadas superan a las personas a las que se ofreció. ${summary}`:summary;
  }
  function updateSummary(){
    const project=$('project-name').value.trim()||'Proyecto sin nombre',group=$('target-group').value.trim(),geo=$('geography').value.trim(),recommendation=document.querySelector('input[name="recommendation"]:checked')?.value||'research';
    const transitText={unassessed:'transporte por evaluar',essential:'transporte esencial',important:'transporte importante',secondary:'transporte secundario',none:'transporte no relevante'}[$('transport-relevance').value]||'';
    $('summary-name').textContent=project;
    $('summary-context').textContent=group?`${group}${geo?` · ${geo}`:''}${$('service-location').value.trim()?` · Prestación: ${$('service-location').value.trim()}`:''}${transitText?` · ${transitText}`:''}${$('decision-question').value.trim()?` · Decisión: ${$('decision-question').value.trim()}`:''}`:'Define el grupo y la decisión para completar el resumen.';
    const low=$('estimate-low').textContent,high=$('estimate-high').textContent,unit=$('outcome-unit').value.trim()||'personas / periodo';
    $('summary-demand').textContent=low==='Sin estimar'?'Sin estimar':`${low}–${high} ${unit}`;
    $('summary-evidence').textContent=$('evidence-count').textContent;
    $('summary-behavior').textContent=Number($('behavior-count').textContent)>0?'Registrada · no extrapolada':'No registrada';
    $('summary-recommendation').textContent=labels[recommendation]||labels.research;
  }
  function hydrate(raw){
    if(!raw||raw.app!=='estudio-mercado-necesidades'||raw.version!==1||!raw.form||!Array.isArray(raw.alternatives)||!Array.isArray(raw.evidence))throw new Error('El archivo no es un estudio compatible.');
    if(raw.alternatives.length>60||raw.evidence.length>100)throw new Error('El estudio supera el máximo de filas permitido.');
    formIds.forEach(id=>{if(typeof raw.form[id]==='string'||typeof raw.form[id]==='number')$(id).value=String(raw.form[id]).slice(0,1000);});
    const rec=['research','pilot','launch','revise','pause'].includes(raw.recommendation)?raw.recommendation:'research';
    document.querySelector(`input[name="recommendation"][value="${rec}"]`).checked=true;
    $('alternatives-list').replaceChildren();raw.alternatives.forEach(row=>addAlternative(Object.fromEntries(Object.entries(row||{}).map(([k,v])=>[k,escText(v,700)]))));
    $('evidence-list').replaceChildren();raw.evidence.forEach(row=>addEvidence(Object.fromEntries(Object.entries(row||{}).map(([k,v])=>[k,escText(v,700)]))));
    $('objectives-list').replaceChildren();if(Array.isArray(raw.objectives))raw.objectives.slice(0,30).forEach(row=>addObjective({goal:escText(row?.goal,350),action:escText(row?.action,500)}));else addObjective();
    Object.keys(swotParts).forEach(part=>{const host=$(`swot-${part}`);host.replaceChildren();if(raw.swot&&Array.isArray(raw.swot[part]))raw.swot[part].slice(0,30).forEach(row=>addSwotItem(part,{text:escText(row?.text,500),source:escText(row?.source,300),priority:row?.priority}));else addSwotItem(part);});
    updateSwot();openFilledDetails();recalc();
  }
  function exportJson(){
    const data=snapshot(),blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');
    const slug=(data.form['project-name']||'estudio').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9_-]+/g,'-').replace(/^-|-$/g,'').slice(0,50)||'estudio';
    a.href=url;a.download=`estudio-${slug}.json`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);say('JSON descargado en este dispositivo; no se ha enviado a un servidor.');
  }
  const markDirty=()=>{hasUnsavedChanges=true;};
  document.querySelector('main').addEventListener('input',markDirty);
  document.querySelector('main').addEventListener('change',event=>{if(event.target.id!=='study-file')markDirty();});
  window.addEventListener('beforeunload',event=>{if(!hasUnsavedChanges)return;event.preventDefault();event.returnValue='';});
  $('add-alternative').addEventListener('click',()=>{markDirty();addAlternative();});
  $('add-evidence').addEventListener('click',()=>{markDirty();addEvidence();updateEvidence();updateSummary();});
  $('add-objective').addEventListener('click',()=>{markDirty();addObjective();});
  $('objectives-list').addEventListener('click',event=>{const button=event.target.closest('.remove-row');if(button){markDirty();button.closest('.objective-card').remove();renumberObjectives();}});
  document.querySelectorAll('[data-add-swot]').forEach(button=>button.addEventListener('click',()=>{markDirty();addSwotItem(button.dataset.addSwot);}));
  $('swot').addEventListener('input',()=>{markDirty();updateSwot();});
  $('swot').addEventListener('change',event=>{markDirty();if(event.target.matches('.swot-priority'))event.target.closest('.swot-item').dataset.priority=event.target.value;updateSwot();});
  $('swot').addEventListener('click',event=>{const button=event.target.closest('.swot-remove');if(button){markDirty();button.closest('.swot-item').remove();updateSwot();}});
  ['alternatives-list','evidence-list'].forEach(id=>$(id).addEventListener('click',event=>{const button=event.target.closest('.remove-row');if(button){markDirty();button.closest('.dynamic-card').remove();renumber(id);updateEvidence();updateSummary();}}));
  $('evidence-list').addEventListener('change',()=>{updateEvidence();updateSummary();});
  document.querySelectorAll('main input,main textarea,main select').forEach(el=>el.addEventListener('input',recalc));
  document.querySelectorAll('input[name="recommendation"]').forEach(el=>el.addEventListener('change',updateSummary));
  $('save-study').addEventListener('click',()=>{try{localStorage.setItem(KEY,JSON.stringify(snapshot()));hasUnsavedChanges=false;say('Estudio guardado solo en el almacenamiento local de este navegador.');}catch(e){say(`No se pudo guardar: ${e.message||'almacenamiento no disponible'}`,true);}});
  $('restore-study').addEventListener('click',async()=>{try{const text=localStorage.getItem(KEY);if(!text){say('No hay un estudio guardado en este navegador.',true);return;}if(!await askConfirmation('Recuperar estudio','Esto reemplazará el borrador que tienes abierto. ¿Quieres continuar?','Recuperar estudio'))return;hydrate(JSON.parse(text));hasUnsavedChanges=false;say('Estudio restaurado localmente.');}catch(e){say(`No se pudo restaurar: ${e.message}`,true);}});
  $('export-study').addEventListener('click',exportJson);
  $('import-study').addEventListener('click',()=>$('study-file').click());
  $('study-file').addEventListener('change',async event=>{const file=event.target.files?.[0];if(!file)return;try{if(file.size>2*1024*1024)throw new Error('El límite del archivo es 2 MB.');const data=JSON.parse(await file.text());if(!await askConfirmation('Abrir copia','Importar reemplazará el borrador que tienes abierto. El archivo se procesa en este dispositivo. ¿Quieres continuar?','Abrir copia'))return;hydrate(data);hasUnsavedChanges=false;say('Estudio importado localmente; no se ha subido.');}catch(e){say(`No se pudo importar: ${e.message}`,true);}finally{event.target.value='';}});
  $('print-study').addEventListener('click',()=>window.print());
  window.addEventListener('beforeprint',()=>{if(beforePrintState)return;const details=[...document.querySelectorAll('details')];beforePrintState=details.map(detail=>[detail,detail.open]);details.forEach(detail=>detail.open=true);});
  window.addEventListener('afterprint',()=>{if(!beforePrintState)return;beforePrintState.forEach(([detail,wasOpen])=>detail.open=wasOpen);beforePrintState=null;});
  $('alternatives-list').replaceChildren();addAlternative({name:'No cambiar / solución actual',tradeoff:'¿Qué ocurre si el grupo sigue resolviendo la necesidad como hasta ahora?'});
  addObjective();
  Object.keys(swotParts).forEach(part=>addSwotItem(part));
  recalc();checkSimulatorLink();
})();
