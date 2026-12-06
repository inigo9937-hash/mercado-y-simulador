'use strict';

/* Simulador modular: impacts introducidos por el usuario, no causalidad inferida. */
const $ = (id) => document.getElementById(id);
const pct = n => `${Math.round(n * 100)} %`;
const fmt = n => Number(n).toLocaleString('es-ES', { maximumFractionDigits: 1 });
const state = { factors: [], seed: 64291, lastResult: null, observations: [] };
let jointScenarios=[{id:'joint-reference',name:'Contexto de referencia',probability:100,overrides:{}}];
let confirmedImpactMode=null;
const impactMode = () => confirmedImpactMode || (Number($('baseline').value)>0 ? 'relative' : 'absolute');
const impactUnit = () => impactMode()==='relative' ? '%' : ($('metric-unit').value.trim()||'unidades');
const applyImpact = (value, effect, mode=impactMode()) => mode==='relative' ? value*Math.max(.05,1+effect/100) : Math.max(0,value+effect);

// Catálogo curado de fuentes públicas. Las tarjetas orientan; no descargan ni integran datos automáticamente.
const sourceDirectory = {
  common: [
    {title:'INEbase · Instituto Nacional de Estadística',url:'https://www.ine.es/dyngs/INEbase/categoria.htm?c=Estadistica_P&cid=1254734710984',use:'Demografía, población y migraciones; economía, empleo, sociedad y condiciones de vida.',coverage:'España; según operación, municipios, provincias y CCAA.',caveat:'Comprueba notas metodológicas, periodos provisionales y el nivel territorial disponible.'},
    {title:'Eustat · Banco de datos',url:'https://es.eustat.eus/banku/index.html',use:'Fuente prioritaria para variables de Euskadi: población, educación, actividad, vivienda, construcción, precios e ingresos.',coverage:'Euskadi; muchas tablas descienden a municipio, distrito o comarca.',caveat:'La desagregación cambia por operación; comprobar periodo, actualización y definición.'},
    {title:'Eustat · estructura de población',url:'https://es.eustat.eus/banku/id_010154/indexlistaopera.html',use:'Censos/estructura poblacional por variables demográficas y ámbito territorial.',coverage:'Euskadi; tablas anuales y municipales según operación.',caveat:'La ficha revisada mostraba cortes hasta 2025; comprobar fecha exacta, población de referencia y cambios de fuente administrativa.'},
    {title:'Eustat · proyecciones demográficas',url:'https://es.eustat.eus/banku/id_010301/indexlistaopera.html',use:'Escenarios de evolución de población para planificación a medio y largo plazo.',coverage:'Euskadi y territorios históricos; horizonte consultado 2026–2045 y escenarios largos.',caveat:'Escenarios condicionados, no predicciones ciertas; no asumir desagregación municipal.'},
    {title:'Eustat · actividad educativa',url:'https://es.eustat.eus/estadisticas/tema_271/opt_1/tipo_4/temas.html',use:'Matrícula, centros y otras estadísticas educativas por curso y etapa.',coverage:'Euskadi; detalle municipal/territorial variable por tabla.',caveat:'El curso académico no equivale a año natural; resultados educativos agregados no identifican efecto del proyecto.'},
    {title:'Eurostat · bases estadísticas',url:'https://ec.europa.eu/eurostat/data/database',use:'Comparaciones armonizadas europeas en demografía, vivienda, empleo, educación, salud y medioambiente.',coverage:'UE y regiones; algunas variables solo llegan a nivel estatal o NUTS.',caveat:'Útil para contexto y comparabilidad; no sustituye datos locales.'},
    {title:'datos.gob.es · catálogo nacional de datos abiertos',url:'https://datos.gob.es/es/catalogo',use:'Buscador de conjuntos publicados por administraciones estatales, autonómicas y locales.',coverage:'España; depende del organismo publicador.',caveat:'El catálogo agrega publicadores: verificar quién produce cada conjunto, licencia y fecha.'},
    {title:'Eustat · actividad, empleo y paro',url:'https://es.eustat.eus/banku/id_050407/indexlistaopera.html',use:'Ocupación, paro, actividad, sectores y características sociodemográficas.',coverage:'Euskadi; algunas series por municipio, comarca y territorio histórico.',caveat:'El paro registrado, la ocupación censal y las estimaciones por encuesta miden conceptos distintos.'},
    {title:'Eustat · renta personal y familiar',url:'https://en.eustat.eus/estad/id_160/ti_personal-and-family-income-statistics/latest-press-release.html',use:'Ingresos laborales, rentas personales y familiares, según periodos y desgloses disponibles.',coverage:'Euskadi; revisar nivel municipal/comarcal y año de referencia.',caveat:'La renta disponible no equivale a salario bruto; comprobar población cubierta y fuentes fiscales integradas.'},
    {title:'SEPE · estadísticas de empleo y mercado laboral',url:'https://www.sepe.es/HomeSepe/que-es-el-sepe/estadisticas.html',use:'Paro registrado, contratos, ocupaciones, formación y boletines laborales municipales.',coverage:'España; algunos informes municipales.',caveat:'El paro registrado no equivale al desempleo medido por encuesta EPA; aclarar cuál se usa.'}
  ],
  social:[
    {title:'Ikuspegi · Observatorio Vasco de Inmigración',url:'https://www.ikuspegi.eus/es/publicaciones/panoramicas/ver/panoramica-99/215/',use:'Población de origen extranjero, migraciones, solicitudes de protección, actitudes y contexto social en Euskadi.',coverage:'Euskadi; revisar cada informe para el desglose municipal y la fecha de referencia.',caveat:'Distinguir lugar de nacimiento, nacionalidad, flujo migratorio y necesidad efectiva; no son equivalentes.'},
    {title:'Bilbao Open Data · demografía y barrios',url:'https://www.bilbao.eus/opendata/es/catalogo/demografia,urbanismo-infraestructuras/csv/anual/nombre-ascendente?np=6',use:'Habitantes por barrio/distrito y otros datos municipales.',coverage:'Bilbao; conjuntos descargables y con metadatos por dataset.',caveat:'Revisar el año de cada tabla y si la periodicidad anunciada coincide con la fecha efectiva del dato.'}
  ],
  education:[
    {title:'Ministerio de Educación · estadísticas',url:'https://www.educacionfpydeportes.gob.es/servicios-al-ciudadano/estadisticas/ultimas.html',use:'Alumnado, centros, profesorado, resultados, gasto, becas y ayudas.',coverage:'España; muchos resultados por CCAA y provincia.',caveat:'Distinguir datos avance/provisionales de resultados definitivos y curso escolar de año natural.'},
    {title:'Eustat · población y educación',url:'https://es.eustat.eus/estadisticas/tema_271/opt_1/tipo_4/temas.html',use:'Nivel de formación, estudios en curso y variables sociodemográficas de la población vasca.',coverage:'Euskadi; tablas municipales y territoriales según indicador.',caveat:'Nivel educativo no debe usarse como sustituto automático de idioma, alfabetización funcional o competencia digital.'}
  ],
  housing:[
    {title:'Eustat · viviendas y edificios',url:'https://es.eustat.eus/banku/id_122404/indexlistaopera.html',use:'Características y régimen de tenencia de las viviendas, hogares, superficie y condiciones.',coverage:'Euskadi; varias tablas municipales/comarcales.',caveat:'Elegir indicadores de vivienda que correspondan al mecanismo del proyecto; no usar precio de oferta como si fuera alquiler efectivo.'},
    {title:'MIVAU · SERPAVI, referencia de precios del alquiler',url:'https://publicaciones.transportes.gob.es/sistema-estatal-de-referencia-del-precio-del-alquiler-de-vivienda-serpavi-2025-2%C2%AA-edici%C3%B3n-septiembre-2025',use:'Rentas de alquiler y distribución territorial a partir de explotación de fuentes tributarias.',coverage:'España; la cobertura y los años varían, especialmente en territorios forales.',caveat:'Comprobar cobertura específica de Euskadi/Bizkaia, definición, muestra, año y si es precio efectivo o referencia.'},
    {title:'MIVAU · Observatorio de Vivienda y Suelo',url:'https://publicaciones.transportes.gob.es/category/products?categoryId=1013',use:'Boletines que integran estadísticas oficiales del mercado de vivienda, suelo, accesibilidad y construcción.',coverage:'Principalmente España y CCAA; detalle variable según indicador.',caveat:'Cada boletín tiene fecha de corte; comparar series con cuidado.'}
  ],
  climate:[
    {title:'AEMET OpenData · observaciones y clima',url:'https://opendata.aemet.es/centrodedescargas/productosAEMET',use:'Observaciones, series climatológicas, avisos meteorológicos, valores extremos y proyecciones climáticas.',coverage:'España; observatorios y demarcaciones.',caveat:'Para impactos locales, emparejar peligro, exposición y vulnerabilidad; un aviso meteorológico no equivale por sí solo a daño al proyecto.'},
    {title:'MITECO · Perfil Ambiental de España',url:'https://libreria.miteco.gob.es/libro/perfil-ambiental-de-espana-2024_4850/',use:'Indicadores de clima, agua, biodiversidad, residuos, energía, calidad del aire y sostenibilidad.',coverage:'España; indicadores con distintos niveles territoriales.',caveat:'Es una síntesis; seguir la fuente original y la metodología de cada indicador.'},
    {title:'MITECO · evaluación y datos de calidad del aire',url:'https://www.miteco.gob.es/es/calidad-y-evaluacion-ambiental/temas/atmosfera-y-calidad-del-aire/evaluacion-y-datos-de-calidad-del-aire/datos.html',use:'Datos oficiales anuales, históricos y visor de calidad del aire.',coverage:'España; redes gestionadas por CCAA y entidades locales.',caveat:'Revisar estación, cobertura, método y año oficial de reporte.'}
  ],
  health:[
    {title:'Ministerio de Sanidad · Portal Estadístico del SNS',url:'https://www.sanidad.gob.es/estadEstudios/sanidadDatos/home.htm',use:'Indicadores sanitarios, actividad asistencial, profesionales, cobertura y recursos.',coverage:'España y CCAA; según indicador.',caveat:'Para evaluar efectos de un servicio concreto, se necesitan además registros del programa y un diseño de evaluación; los indicadores generales no prueban impacto.'},
    {title:'Ministerio de Sanidad · indicadores y estadísticas',url:'https://www.sanidad.gob.es/estadEstudios/estadisticas/home.htm',use:'Series e informes estadísticos del Sistema Nacional de Salud.',coverage:'España y CCAA.',caveat:'Los datos clínicos son sensibles: usar solo tablas agregadas y respetar supresión de celdas pequeñas.'}
  ],
  digital:[
    {title:'INE · Encuesta TIC en los hogares',url:'https://www.ine.es/dyngs/INEbase/es/operacion.htm?c=Estadistica_C&cid=1254736176741&menu=ultiDatos&idp=1254735976608',use:'Acceso a Internet, dispositivos y uso de TIC desglosado por características de hogares/personas.',coverage:'España; encuesta anual; algunos desgloses por CCAA y grupos.',caveat:'El acceso a Internet no equivale a capacidad de usar el servicio ni a confianza; comprobar población y periodo de referencia.'},
    {title:'Eurostat · competencias digitales',url:'https://ec.europa.eu/eurostat/databrowser/view/ISOC_SK_DSKL_I21/default/table',use:'Indicadores comparables de habilidades digitales por edad, sexo y algunas características de origen.',coverage:'Países UE; algunos cortes regionales.',caveat:'La granularidad puede ser insuficiente para barrio/municipio; considerar encuesta local.'}
  ],
  infrastructure:[
    {title:'Eustat · construcción y costes',url:'https://en.eustat.eus/estadisticas/tema_130/opt_1/tipo_1/temas.html',use:'Licencias, viviendas previstas, actividad constructora, costes intermedios y costes laborales del sector.',coverage:'Euskadi; territorio histórico y otras desagregaciones según tabla.',caveat:'Separar índices de coste, precios de materiales, plazos de licencia y disponibilidad de mano de obra.'},
    {title:'MIVAU · Observatorio de Vivienda y Suelo',url:'https://publicaciones.transportes.gob.es/category/products?categoryId=1013',use:'Boletines periódicos sobre vivienda, suelo, mercado, accesibilidad y construcción.',coverage:'España y CCAA; detalle variable por indicador.',caveat:'Revisar la fecha de corte y la escala territorial de cada tabla.'}
  ],
  custom:[
    {title:'INEbase · seleccionar operación por tema',url:'https://www.ine.es/dyngs/INEbase/listaoperaciones.htm',use:'Localizar la operación estadística oficial más adecuada al problema.',coverage:'España.',caveat:'Revisar ficha metodológica antes de elegir una tabla.'},
    {title:'Eustat · operaciones y banco de datos',url:'https://es.eustat.eus/banku/index.html',use:'Buscar series oficiales de Euskadi por tema.',coverage:'Euskadi.',caveat:'Confirmar escala territorial y periodicidad.'}
  ]
};

const governanceSources = [
  {title:'BDNS · Sistema Nacional de Publicidad de Subvenciones',url:'https://www.infosubvenciones.es/bdnstrans/GE/es/inicio',use:'Convocatorias y concesiones de ayudas; útil para hipótesis de continuidad de apoyo.',coverage:'Administraciones estatales, autonómicas y locales.',caveat:'Una convocatoria publicada no implica concesión ni renovación garantizada.'},
  {title:'BOE y boletines autonómicos · legislación oficial',url:'https://www.boe.es/legislacion/otros_diarios_oficiales.php',use:'Comprobar cambios normativos y sus fechas de entrada en vigor.',coverage:'Estado y enlaces a boletines autonómicos, incluido BOPV.',caveat:'Para interpretar efectos sobre el proyecto, contrastar el texto con asesoramiento competente.'},
  {title:'BOPV · Boletín Oficial del País Vasco',url:'https://www.euskadi.eus/web01-bopv/es/',use:'Normas, resoluciones y convocatorias oficiales de Euskadi; publicación en días hábiles y RSS del último boletín.',coverage:'Comunidad Autónoma de Euskadi; no sustituye boletines provinciales o municipales.',caveat:'Verifica publicación original, correcciones y vigencia; un anuncio o convocatoria no prueba que el cambio afecte al indicador.'},
  {title:'AEMET · avisos País Vasco (RSS/Atom)',url:'https://www.aemet.es/es/rss_info/avisos/pva',use:'Avisos activos por territorio/zona (Bizkaia litoral e interior, Gipuzkoa, Álava y otras zonas).',coverage:'Avisos para hoy y hasta pasado mañana; actualización cuando cambia el estado del aviso.',caveat:'Es una señal de peligro previsto, no evidencia de daño, exposición del proyecto ni efecto causal; revisar el mensaje CAP y la ubicación concreta.'},
  {title:'MIVAU · SERPAVI, sistema de referencia de alquiler',url:'https://www.mivau.gob.es/vivienda/alquila-bien-es-tu-derecho/serpavi',use:'Medianas y percentiles de rentas y superficies de arrendamientos, según nivel territorial y edición.',coverage:'España; consultar disponibilidad por municipio y edición. La incorporación de Álava y Bizkaia depende de la edición y sus datos tributarios.',caveat:'Datos de alquileres registrados, no oferta disponible ni coste total de acceso; comprobar número de testigos, año y cobertura antes de comparar.'}
];

const templates = {
  social: [
    factor('Población destinataria, estructura y proyección', 'continuo', -10, 0, 18, 0, 'Combina solo medidas pertinentes de población, edad, origen, flujos y proyecciones. El tamaño de la población no equivale a demanda efectiva; define cómo cambia tu indicador y no uses nacionalidad como sustituto de necesidad o idioma.'),
    factor('Acceso a interpretación, idiomas y accesibilidad', 'continuo', -8, 5, 20, 0, 'Mide idiomas realmente solicitados, calidad de interpretación/traducción, accesibilidad y ajustes razonables; no infieras competencias a partir del origen.'),
    factor('Difusión y derivación desde entidades', 'continuo', -5, 10, 25, 0, 'Derivaciones efectivas desde oficinas, escuelas, asociaciones y servicios; evita contar menciones o acuerdos como participación completada.'),
    factor('Vivienda: disponibilidad y asequibilidad respecto a ingresos', 'continuo', -15, 0, 15, 0, 'Considera alquiler efectivo, hacinamiento, listas de espera y estabilidad residencial. El stock de viviendas no es disponibilidad; vincula el contexto a asistencia, continuidad o acceso solo si ese mecanismo importa.'),
    factor('Empleo, salarios e ingresos del hogar', 'continuo', -12, 0, 12, 0, 'Distingue empleo, condiciones laborales, salario e ingreso disponible. Son contexto: estima solo un mecanismo concreto (tiempo, transporte, estabilidad o acceso), no conviertas un dato salarial directamente en impacto.'),
    factor('Acceso a educación, formación y reconocimiento de estudios', 'continuo', -10, 0, 18, 0, 'Revisa plazas, listas de espera y acceso a formación lingüística/profesional, además del reconocimiento de cualificaciones si es pertinente. El nivel educativo agregado no demuestra efecto del proyecto.'),
    factor('Capacidad operativa del equipo y entidades colaboradoras', 'continuo', -20, 0, 15, 0, 'Carga de casos, vacantes, rotación, horas de interpretación, coordinación y continuidad. Es capacidad de prestación, no una estadística de necesidad.'),
    factor('Cambio legal o de procedimientos', 'evento', -18, 0, 24, 18, 'Escenario de cambio normativo durante la ventana indicada; especifica trámite, población afectada, aprobación y fecha de entrada en vigor.'),
    factor('Emergencia meteorológica o desplazamiento', 'evento', -12, 0, 20, 10, 'Define peligro, territorio y población expuesta, probabilidad y periodo. Un aviso meteorológico genérico no equivale a daño ni a desplazamiento.'),
    factor('Interrupción de subvención o apoyo institucional', 'evento', -30, -12, 3, 20, 'Distingue convocatoria, concesión y renovación; estima la probabilidad y el efecto de interrumpir recursos, junto con alternativas de continuidad.')
  ],
  education: [
    factor('Tamaño y composición de la población destinataria', 'continuo', -5, 10, 25, 0, 'Matrícula/cohorte por edad, territorio y necesidad de apoyo.'),
    factor('Asistencia y permanencia del alumnado', 'continuo', -20, 0, 18, 0, 'Asistencia, abandono y continuidad histórica, por grupos.'),
    factor('Participación familiar y comunitaria', 'continuo', -12, 5, 20, 0, 'Participación en reuniones, tutorías o actividades.'),
    factor('Disponibilidad de docentes y especialistas', 'continuo', -25, 0, 12, 0, 'Vacantes, carga por profesional y horas de apoyo.'),
    factor('Competencia lingüística y accesibilidad educativa', 'continuo', -15, 0, 20, 0, 'Nivel funcional, apoyos lingüísticos y materiales accesibles.'),
    factor('Cambio normativo o curricular', 'evento', -15, 0, 15, 15, 'Probabilidad e impacto sobre requisitos, calendario o elegibilidad.'),
    factor('Continuidad de financiación / subvención', 'evento', -28, -10, 4, 20, 'Renovación de apoyo financiero o recursos equivalentes.')
  ],
  housing: [
    factor('Demanda y hogares destinatarios', 'continuo', -8, 10, 28, 0, 'Lista de espera, hacinamiento, solicitudes y proyección local.'),
    factor('Disponibilidad de suelo o vivienda', 'continuo', -25, 0, 15, 0, 'Inventario real, vacancia y restricciones del área.'),
    factor('Precio de materiales y coste de obra', 'continuo', -25, -5, 10, 0, 'Índices de precios y ofertas recientes; efecto sobre entregas y alcance.'),
    factor('Disponibilidad de mano de obra y salarios', 'continuo', -18, 0, 12, 0, 'Vacantes, coste laboral y rotación de perfiles necesarios.'),
    factor('Permisos y cambio regulatorio', 'evento', -22, -4, 12, 20, 'Plazos de licencia y posibles cambios de planeamiento o normativa.'),
    factor('Meteorología adversa durante obra', 'evento', -20, -3, 8, 18, 'Probabilidad estacional, duración y retraso esperado.'),
    factor('Subvención o financiación pública interrumpida', 'evento', -35, -12, 3, 20, 'Dependencia de ayudas y financiación alternativa.')
  ],
  climate: [
    factor('Exposición de población y activos al riesgo', 'continuo', -12, 8, 25, 0, 'Mapas de exposición y población/infraestructura afectada.'),
    factor('Tendencia e intensidad del peligro climático', 'continuo', -20, 0, 25, 0, 'Series históricas y escenarios oficiales del peligro pertinente.'),
    factor('Adopción de medidas por hogares o entidades', 'continuo', -18, 0, 22, 0, 'Participación, uso de alertas, cumplimiento y mantenimiento.'),
    factor('Permisos, normativa y coordinación institucional', 'continuo', -15, 0, 15, 0, 'Plazos, responsabilidades y requisitos vigentes.'),
    factor('Episodio extremo durante el horizonte', 'evento', -15, 0, 30, 18, 'Definir peligro, probabilidad, zona, severidad y exposición.'),
    factor('Continuidad de fondos y mantenimiento', 'evento', -28, -8, 5, 18, 'Riesgo de pérdida de financiación o capacidad de operación.')
  ],
  health: [
    factor('Tamaño de población con necesidad sanitaria', 'continuo', -8, 10, 24, 0, 'Prevalencia o demanda por zona y grupo pertinente.'),
    factor('Acceso, confianza y participación', 'continuo', -18, 0, 20, 0, 'Uso del servicio, barreras y no asistencia.'),
    factor('Capacidad de personal y turnos', 'continuo', -25, 0, 12, 0, 'Dotación, vacantes, carga y disponibilidad.'),
    factor('Idioma, discapacidad y accesibilidad', 'continuo', -15, 0, 20, 0, 'Necesidades de interpretación y ajustes razonables.'),
    factor('Disponibilidad de suministros / tecnología', 'continuo', -20, 0, 10, 0, 'Tiempos de suministro, averías y dependencia de proveedor.'),
    factor('Cambio normativo o de elegibilidad', 'evento', -18, 0, 18, 18, 'Probabilidad de cambio y población/procedimiento afectado.'),
    factor('Interrupción de financiación o convenio', 'evento', -30, -10, 3, 20, 'Renovación de convenios, ayudas o apoyo institucional.')
  ],
  digital: [
    factor('Tamaño de población usuaria con necesidad', 'continuo', -8, 10, 25, 0, 'Usuarios objetivo y necesidad concreta, no solo tráfico digital.'),
    factor('Adopción y confianza en el servicio', 'continuo', -20, 0, 30, 0, 'Conversión de conocimiento a uso y confianza observada en piloto.'),
    factor('Competencias digitales y conectividad', 'continuo', -18, 0, 20, 0, 'Dispositivo, conectividad, accesibilidad y capacidad de uso.'),
    factor('Integración y disponibilidad técnica', 'continuo', -22, 0, 15, 0, 'Uptime, errores, integración, soporte y dependencia de API.'),
    factor('Privacidad, ciberseguridad o cambio legal', 'evento', -25, -3, 12, 15, 'Impacto sobre elegibilidad, confianza, continuidad o rediseño.'),
    factor('Cambios en costes / condiciones de proveedor', 'evento', -20, -4, 5, 20, 'Riesgo de cambios de precio o disponibilidad; impacto sobre operación, no ingresos.'),
    factor('Continuidad del equipo de soporte', 'evento', -28, -8, 5, 18, 'Rotación, financiación y capacidad de mantener el servicio.')
  ],
  infrastructure: [
    factor('Demanda y necesidad territorial', 'continuo', -8, 10, 25, 0, 'Proyecciones de uso, crecimiento y capacidad existente.'),
    factor('Disponibilidad de suelo y materiales', 'continuo', -24, 0, 12, 0, 'Inventario, plazos de suministro y alternativas.'),
    factor('Coste y disponibilidad de mano de obra', 'continuo', -20, -3, 12, 0, 'Salarios, vacantes, rotación y subcontratación.'),
    factor('Permisos, coordinación y regulación', 'continuo', -20, 0, 12, 0, 'Plazos de licencia, servidumbres y responsabilidades.'),
    factor('Meteorología adversa durante ejecución', 'evento', -25, -4, 8, 20, 'Estacionalidad, días de trabajo perdidos y resiliencia de obra.'),
    factor('Cambio de alcance o requisitos', 'evento', -25, -5, 12, 18, 'Probabilidad de cambios de diseño, alcance o seguridad.'),
    factor('Continuidad de financiación', 'evento', -32, -10, 4, 20, 'Fases presupuestarias, subvenciones y contingencia disponible.')
  ],
  custom: [
    factor('Demanda / necesidad objetivo', 'continuo', -10, 0, 20, 0, 'Define la evidencia y el mecanismo de efecto.'),
    factor('Acceso / participación / adopción', 'continuo', -15, 0, 20, 0, 'Define cómo se medirá y qué datos lo respaldan.'),
    factor('Capacidad de ejecución / equipo', 'continuo', -20, 0, 12, 0, 'Horas, habilidades, proveedores y continuidad.'),
    factor('Cambio externo o normativo', 'evento', -20, 0, 20, 15, 'Define el evento concreto, la probabilidad en su ventana temporal y el impacto sobre el indicador.'),
    factor('Financiación / apoyo operativo', 'evento', -25, -8, 5, 18, 'No es rentabilidad: mide riesgo de continuidad.')
  ]
};

function factor(name, mode, low, base, high, probability, evidence) {
  return { id: `f${Math.random().toString(36).slice(2,9)}`, name, mode: (mode === 'event' || mode === 'evento') ? 'event' : 'continuous', low, base, high, eventStart:0, eventEnd:Number($('horizon')?.value)||36, guidance: evidence, source: '', sourceDate:'', territory:'', confidence: 'Pendiente de validar', included:true, delayAffected:false, probability:clamp(Number(probability)/100,0,1) };
}
function copyTemplate(key) { return templates[key].map(x => ({...x, isTemplate:true, id: `f${Math.random().toString(36).slice(2,9)}`})); }
function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
function tri(r, low, mode, high) {
  if (high <= low) return mode;
  const u = r(), f = (mode - low) / (high - low);
  if (u < f) return low + Math.sqrt(u * (high-low) * (mode-low));
  return high - Math.sqrt((1-u) * (high-low) * (high-mode));
}
function mulberry32(a) { return () => { a |= 0; a = (a + 0x6D2B79F5)|0; let t = Math.imul(a ^ (a>>>15),1|a); t = (t + Math.imul(t ^ (t>>>7),61|t)) ^ t; return ((t ^ (t>>>14))>>>0)/4294967296; }; }
function percentile(sorted, p) { const pos=(sorted.length-1)*p, lo=Math.floor(pos), hi=Math.ceil(pos); return lo===hi?sorted[lo]:sorted[lo]+(sorted[hi]-sorted[lo])*(pos-lo); }
function jointScenarioConfig(){
  if(!jointScenarios.length)throw new Error('Añade un escenario conjunto.');
  const invalid=jointScenarios.some(s=>s.probability===''||!Number.isFinite(Number(s.probability))||Number(s.probability)<0||Number(s.probability)>100);
  const total=jointScenarios.reduce((sum,s)=>sum+Number(s.probability),0);
  if(invalid||Math.abs(total-100)>.01)throw new Error(`Los porcentajes de las situaciones deben sumar 100 % (ahora: ${Number.isFinite(total)?total.toFixed(1):'valor no válido'} %).`);
  return jointScenarios.filter(s=>Number(s.probability)>0).map(s=>({...s,weight:Number(s.probability)/100}));
}
function sampleJointScenario(rng,config=jointScenarioConfig()){
  const draw=rng();let cumulative=0;
  for(const scenario of config){cumulative+=scenario.weight;if(draw<cumulative)return scenario;}
  return config[config.length-1];
}
function contextualEffect(context,f,rng){
  const level=context.overrides?.[f.id];
  if(level==='low')return f.low;if(level==='base')return f.base;if(level==='high')return f.high;
  return tri(rng,f.low,f.base,f.high);
}
function readDelayConfig(){
  const horizon=Number($('horizon').value)||12,raw=[$('delay-probability').value,$('delay-low').value,$('delay-base').value,$('delay-high').value];
  if(raw.some(v=>v===''))throw new Error('Completa la probabilidad de retraso y los tres plazos en meses.');
  const [probability,low,base,high]=raw.map(Number);
  if(![probability,low,base,high].every(Number.isFinite)||probability<0||probability>100)throw new Error('Completa la probabilidad de retraso (0–100 %) y los tres plazos en meses.');
  if(![low,base,high].every(Number.isInteger)||low<0||low>base||base>high||high>horizon)throw new Error(`Ordena los meses: 0 ≤ demora baja ≤ probable ≤ alta ≤ horizonte (${horizon} meses).`);
  if(probability>0&&high===0)throw new Error('Si hay probabilidad de retraso, introduce una duración máxima mayor que cero.');
  return {probability:probability/100,probabilityPercent:probability,low,base,high,horizon,evidence:$('delay-evidence').value.trim()};
}
function sampleDelay(rng,config=readDelayConfig()){return rng()<config.probability?tri(rng,config.low,config.base,config.high):0;}
function readFactors() {
  return [...document.querySelectorAll('.factor-card')].map(card => {
    const val = s => card.querySelector(`[data-key="${s}"]`).value;
    const rawLow=Number(val('low')), rawHigh=Number(val('high')), low=Math.min(rawLow,rawHigh), high=Math.max(rawLow,rawHigh), base=clamp(Number(val('base')),low,high);
    const horizon=Number($('horizon').value)||36;
    const eventStart=clamp(Number(val('event-start'))||0,0,horizon), eventEndRaw=val('event-end')===''?horizon:Number(val('event-end')), eventEnd=clamp(eventEndRaw,eventStart,horizon);
    return { id:card.dataset.id, name:val('name')||'Variable sin nombre', mode:val('mode'), low, base, high, probability:clamp(Number(val('probability'))/100,0,1), eventStart, eventEnd, source:val('source'), sourceDate:val('source-date'), territory:val('territory'), confidence:val('confidence'), included:card.querySelector('[data-key="include"]').checked, delayAffected:card.querySelector('[data-key="delay-affected"]').checked };
  }).filter(f => f.included && Number.isFinite(f.low) && Number.isFinite(f.base) && Number.isFinite(f.high));
}
function simulate(factors, count, fixed = {}, seed = state.seed) {
  const rng = mulberry32(seed >>> 0), baseline = Math.max(0, Number($('baseline').value)||0), target = Math.max(0, Number($('target').value)||0),horizon=Number($('horizon').value)||12,delayConfig=readDelayConfig();
  const values = new Float64Array(count); let passed=0;
  const mode=impactMode(), scenarios=jointScenarioConfig();
  for (let i=0;i<count;i++) {
    const context=sampleJointScenario(rng,scenarios),delayMonths=sampleDelay(rng,delayConfig);
    let result=baseline, additive=0, multiplier=1;
    for (const f of factors) {
      let effect = Object.prototype.hasOwnProperty.call(fixed,f.id) ? fixed[f.id] : contextualEffect(context,f,rng);
      if (f.mode === 'event' && rng() >= f.probability) effect=0;
      if(f.delayAffected)effect*=Math.max(0,(horizon-delayMonths)/horizon);
      if(mode==='relative') multiplier*=Math.max(.05,1+effect/100); else additive+=effect;
    }
    result=mode==='relative'?baseline*multiplier:Math.max(0,baseline+additive);
    values[i]=result;
    if (result >= target) passed++;
  }
  return { values, probability:passed/count };
}
function scenarioStats(values,target){
  const sorted=Array.from(values).sort((a,b)=>a-b);
  return {probability:values.reduce((n,v)=>n+(v>=target?1:0),0)/values.length,p10:percentile(sorted,.1),p50:percentile(sorted,.5),p90:percentile(sorted,.9)};
}
function simulateNewsWhatIf(params,count=5000){
  const factors=readFactors(), rng=mulberry32((state.seed+31871)>>>0), baseline=Math.max(0,Number($('baseline').value)||0), target=Math.max(0,Number($('target').value)||0), mode=impactMode(),delayConfig=readDelayConfig();
  const baseValues=new Float64Array(count), eventValues=new Float64Array(count), responseValues=new Float64Array(count);
  const eventP=clamp(Number(params.probability)/100,0,1), responseP=clamp(Number(params.responseProbability||0)/100,0,1);
  const eLow=Number(params.low),eBase=Number(params.base),eHigh=Number(params.high),scenarios=jointScenarioConfig();
  const rLow=Number(params.responseLow||0),rBase=Number(params.responseBase||0),rHigh=Number(params.responseHigh||0);
  for(let i=0;i<count;i++){
    const context=sampleJointScenario(rng,scenarios),delayMonths=sampleDelay(rng,delayConfig);
    let additive=0,multiplier=1;
    for(const f of factors){
      let effect=contextualEffect(context,f,rng);
      if(f.mode==='event'&&rng()>=f.probability)effect=0;
      if(f.delayAffected)effect*=Math.max(0,(delayConfig.horizon-delayMonths)/delayConfig.horizon);
      if(mode==='relative')multiplier*=Math.max(.05,1+effect/100);else additive+=effect;
    }
    const current=mode==='relative'?baseline*multiplier:Math.max(0,baseline+additive);
    baseValues[i]=current;
    const happens=rng()<eventP,eventEffect=tri(rng,eLow,eBase,eHigh);
    const withEvent=happens?applyImpact(current,eventEffect,mode):current;
    eventValues[i]=withEvent;
    const responseWorks=happens&&rng()<responseP,responseEffect=tri(rng,rLow,rBase,rHigh);
    responseValues[i]=responseWorks?applyImpact(withEvent,responseEffect,mode):withEvent;
  }
  return {target,unit:$('metric-unit').value.trim()||'unidades',horizon:Number($('horizon').value)||12,count,impactMode:mode,contexts:scenarios.map(s=>({name:s.name,probability:s.probability})),delay:{probabilityPercent:delayConfig.probabilityPercent,low:delayConfig.low,base:delayConfig.base,high:delayConfig.high,affected:factors.filter(f=>f.delayAffected).map(f=>f.name)}, 
    base:scenarioStats(baseValues,target),event:scenarioStats(eventValues,target),response:scenarioStats(responseValues,target)};
}
function buildFactorCard(f) {
  const el=document.createElement('article'); el.className='factor-card'; el.dataset.id=f.id; el.dataset.mode=f.mode;el.dataset.included=String(f.included!==false);
  const eventStart=Number.isFinite(Number(f.eventStart))?Number(f.eventStart):0, eventEnd=Number.isFinite(Number(f.eventEnd))?Number(f.eventEnd):(Number($('horizon')?.value)||36);
  const eventOption=(mode)=>`<option value="continuous" ${mode==='continuous'?'selected':''}>Continuo</option><option value="event" ${mode==='event'?'selected':''}>Evento posible</option>`;
  el.innerHTML=`<div class="factor-card-top"><div class="factor-name-wrap"><i class="dot ${f.mode==='event'?'dot-event':(f.base<0?'dot-risk':'dot-good')}"></i><input data-key="name" aria-label="Nombre de la variable" value="${esc(f.name)}"><span class="factor-tag">${f.mode==='event'?'Si ocurre':'Puede influir'}</span>${f.isTemplate?'<span class="template-badge">PLANTILLA · VALORES DEMOSTRATIVOS</span>':''}</div><label class="factor-include"><input data-key="include" type="checkbox" ${f.included===false?'':'checked'}><span>Incluir en las pruebas</span></label><button class="remove-factor" type="button" title="Eliminar candidato" aria-label="Eliminar candidato">×</button></div>
    <div class="factor-fields">
      <label>¿Qué tipo de cosa es?<input data-key="mode" class="mode-select" type="hidden" value="${f.mode}"><select data-key="mode-visible"><option value="continuous" ${f.mode==='continuous'?'selected':''}>Algo que puede cambiar</option><option value="event" ${f.mode==='event'?'selected':''}>Algo que podría ocurrir</option></select></label>
      <label>Si cambia poco <span data-impact-unit>${esc(impactUnit())}</span><input data-key="low" type="number" step="any" value="${f.low}"></label>
      <label>Si cambia como esperas <span data-impact-unit>${esc(impactUnit())}</span><input data-key="base" type="number" step="any" value="${f.base}"></label>
      <label>Si cambia mucho <span data-impact-unit>${esc(impactUnit())}</span><input data-key="high" type="number" step="any" value="${f.high}"></label>
      <label class="event-prob">Posibilidad de que pase %<input data-key="probability" type="number" min="0" max="100" step="1" value="${f.probability*100}"></label>
      <label class="event-window">¿Desde qué mes?<input data-key="event-start" type="number" min="0" max="${$('horizon').value}" step="1" value="${eventStart}"></label>
      <label class="event-window">¿Hasta qué mes?<input data-key="event-end" type="number" min="0" max="${$('horizon').value}" step="1" value="${eventEnd}"></label>
    </div>
    <label class="factor-delay" ${f.mode==='event'?'hidden':''}><input data-key="delay-affected" type="checkbox" ${f.delayAffected&&f.mode!=='event'?'checked':''}><span>Este retraso también afectaría a esta tarjeta</span></label>
    <p class="factor-guidance">${esc(f.guidance||'Define el mecanismo por el que esta variable afecta al indicador.')}</p><p class="factor-causal-note">Esta tarjeta es una idea para revisar, no una causa demostrada. Un dato del entorno no dice por sí solo cuánto cambiará el resultado. Si no lo sabes, deja «Pendiente de validar».</p><div class="factor-note-row"><input data-key="source" aria-label="Fuente o evidencia" placeholder="Fuente / evidencia / supuesto" value="${esc(f.source||'')}"><input data-key="source-date" aria-label="Fecha o periodo de la evidencia" placeholder="Fecha / periodo" value="${esc(f.sourceDate||'')}"><input data-key="territory" aria-label="Territorio de la evidencia" placeholder="Territorio" value="${esc(f.territory||'')}"><select class="confidence" data-key="confidence" aria-label="Qué tan segura es esta información"><option ${f.confidence==='Pendiente de validar'?'selected':''}>Pendiente de validar</option><option ${f.confidence==='Opinión experta'?'selected':''}>Opinión experta</option><option ${f.confidence==='Fuente primaria revisada'?'selected':''}>Fuente primaria revisada</option><option ${f.confidence==='Dato observado'?'selected':''}>Dato observado</option></select></div><div class="validation-row"><span class="validation-title">Al contrastar con datos:</span><label>Cambio que mediste <span data-impact-unit>${esc(impactUnit())}</span><input data-key="observed" type="number" step="any" placeholder="—"></label><label>Margen de duda ± <span data-impact-unit>${esc(impactUnit())}</span><input data-key="observed-error" type="number" min="0" step="any" placeholder="—"></label><label>Cuántas mediciones<input data-key="observed-n" type="number" min="0" step="1" placeholder="—"></label><span class="validation-status" data-validation>Sin dato observado</span></div>`;
  if(f.formFields&&typeof f.formFields==='object')Object.entries(f.formFields).forEach(([key,value])=>{const input=el.querySelector(`[data-key="${key}"]`);if(!input)return;if(input.type==='checkbox')input.checked=!!value;else if(typeof value==='string'||typeof value==='number')input.value=String(value);});
  el.querySelector('[data-key="mode-visible"]').addEventListener('change',e=>{el.dataset.mode=e.target.value;el.querySelector('[data-key="mode"]').value=e.target.value;el.querySelector('.factor-tag').textContent=e.target.value==='event'?'Si ocurre':'Puede influir';el.querySelector('.dot').className='dot '+(e.target.value==='event'?'dot-event':'dot-good');const delayFlag=el.querySelector('[data-key="delay-affected"]');delayFlag.closest('.factor-delay').hidden=e.target.value==='event';if(e.target.value==='event')delayFlag.checked=false;renderJointScenarios();updateDelayStatus();schedule();});
  el.querySelector('.remove-factor').addEventListener('click',()=>{el.remove();updateCount();renderJointScenarios();updateDelayStatus();schedule();});
  el.querySelectorAll('input,select').forEach(input=>{if(input.dataset.key!=='mode-visible')input.addEventListener('input',()=>{if(input.dataset.key==='base'){const dot=el.querySelector('.dot');dot.className='dot '+(Number(input.value)<0?'dot-risk':'dot-good');}if(input.dataset.key==='include'){el.dataset.included=String(input.checked);updateCount();renderJointScenarios();updateDelayStatus();}if(input.dataset.key==='delay-affected')updateDelayStatus();if(input.dataset.key==='name')renderJointScenarios();if(['observed','observed-error','low','high'].includes(input.dataset.key))updateValidation(el);if(['low','base','high'].includes(input.dataset.key))renderJointScenarios();schedule();});});
  updateValidation(el);
  return el;
}
function updateValidation(card) {
  const obs=card.querySelector('[data-key="observed"]').value, err=card.querySelector('[data-key="observed-error"]').value;
  const status=card.querySelector('[data-validation]');
  status.className='validation-status';
  if(obs===''||err===''){status.textContent='Sin dato observado';return;}
  const observed=Number(obs), margin=Math.max(0,Number(err)), low=Math.min(Number(card.querySelector('[data-key="low"]').value),Number(card.querySelector('[data-key="high"]').value)), high=Math.max(Number(card.querySelector('[data-key="low"]').value),Number(card.querySelector('[data-key="high"]').value));
  const obsLow=observed-margin, obsHigh=observed+margin;
  if(obsHigh<low||obsLow>high){status.textContent='Fuera del rango previsto · revisar';status.classList.add('status-out');}
  else if(obsLow>=low&&obsHigh<=high){status.textContent='Compatible con el rango · no confirma causalidad';status.classList.add('status-in');}
  else {status.textContent='Solapamiento parcial · inconcluso';status.classList.add('status-mixed');}
}
function esc(s) { return String(s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function renderFactors(list) { const host=$('factors');host.innerHTML='';list.forEach(f=>host.appendChild(buildFactorCard(f)));updateCount();renderJointScenarios();updateDelayStatus();schedule(); }
function renderSources(key) {
  const area=sourceDirectory[key]||sourceDirectory.custom;
  const local=$('geography').value.toLowerCase().includes('bilbao') ? [{title:'Bilbao Open Data · catálogo municipal',url:'https://www.bilbao.eus/opendata/es/catalogo/demografia,urbanismo-infraestructuras/csv/anual/nombre-ascendente?np=6',use:'Conjuntos del Ayuntamiento sobre demografía, barrios, educación, vivienda, movilidad y servicios.',coverage:'Bilbao; cada conjunto ofrece su propio ámbito y periodo.',caveat:'Verifica fecha real de referencia, unidad geográfica y licencia de cada ficha.'}] : [];
  const list=[...sourceDirectory.common,...local,...area,...governanceSources];
  $('source-cards').innerHTML=list.map(s=>`<article class="source-card"><div class="source-type">FUENTE / CATÁLOGO · VERIFICAR PRODUCTOR</div><h3><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)} ↗</a></h3><p>${esc(s.use)}</p><div class="source-meta"><b>Ámbito:</b> ${esc(s.coverage)}</div><div class="source-caveat"><b>Revisar:</b> ${esc(s.caveat)}</div></article>`).join('');
}
function updateCount() { const cards=[...document.querySelectorAll('.factor-card')], active=cards.filter(c=>c.querySelector('[data-key="include"]')?.checked), events=active.filter(c=>c.dataset.mode==='event').length;$('factor-count').textContent=`${active.length} de ${cards.length} cosas incluidas · ${events} cosas que podrían ocurrir`; }
function updateDelayStatus(){
  const status=$('delay-status');if(!status)return;
  try{
    const delay=readDelayConfig(),affected=readFactors().filter(f=>f.delayAffected);
    if(delay.probability===0)status.textContent='No has incluido retrasos en el cálculo. Si no sabes qué poner, déjalo pendiente.';
    else if(!affected.length)status.textContent=`Has puesto ${delay.probabilityPercent} % de posibilidad de retraso, pero no marcaste qué partes afectaría; por ahora no cambia el resultado.`;
    else status.textContent=`Con tus supuestos, el proyecto podría retrasarse ${delay.low}–${delay.high} meses (${delay.probabilityPercent} %). Solo afectará a: ${affected.map(f=>f.name).join(', ')}.${delay.evidence?'':' Anota de dónde sale esta estimación.'}`;
    status.className='delay-status';
  }catch(e){status.textContent=e.message;status.className='delay-status is-invalid';}
}
function updateImpactUnits(){
  const unit=impactUnit();
  document.querySelectorAll('[data-impact-unit],[data-news-impact-unit]').forEach(el=>el.textContent=unit);
  const note=$('impact-mode-note');
  if(note)note.textContent=impactMode()==='relative'
    ? 'Hay un resultado de partida: en las tarjetas, los cambios se expresan en porcentajes. Revisa los números de ejemplo.'
    : `El resultado de partida es cero: escribe los cambios en ${unit} (por ejemplo, personas). Revisa los números de ejemplo.`;
  if($('joint-scenario-list'))renderJointScenarios();
}
function resetJointScenarios(){jointScenarios=[{id:'joint-reference',name:'Contexto de referencia',probability:100,overrides:{}}];}
function updateJointScenarioStatus(){
  const status=$('joint-scenario-status');if(!status)return;
  try{
    const config=jointScenarioConfig(),summary=config.map(s=>`${s.name||'Situación sin nombre'} ${Number(s.probability)} %`).join(' · ');
    status.className='joint-scenario-status';status.textContent=`Los porcentajes suman 100 %. Has descrito: ${summary}. Son tus estimaciones, no datos medidos.`;
  }catch(e){status.className='joint-scenario-status is-invalid';status.textContent=`${e.message} La simulación no se actualizará hasta corregirlas.`;}
}
function renderJointScenarios(){
  const host=$('joint-scenario-list');if(!host)return;
  const factors=readFactors(),unit=impactUnit();
  host.innerHTML=jointScenarios.map((scenario,index)=>{
    const overrides=factors.length?factors.map(f=>{
      const selected=scenario.overrides[f.id]||'auto';
      return `<label class="joint-factor-row"><span>${esc(f.name)}${f.mode==='event'?' · si ocurre':''}</span><select data-joint-scenario="${esc(scenario.id)}" data-joint-factor="${esc(f.id)}"><option value="auto" ${selected==='auto'?'selected':''}>Sin cambios</option><option value="low" ${selected==='low'?'selected':''}>Cambia poco · ${fmt(f.low)} ${esc(unit)}</option><option value="base" ${selected==='base'?'selected':''}>Como esperamos · ${fmt(f.base)} ${esc(unit)}</option><option value="high" ${selected==='high'?'selected':''}>Cambia mucho · ${fmt(f.high)} ${esc(unit)}</option></select></label>`;
    }).join(''):'<p class="joint-empty">Aún no hay cosas seleccionadas para esta situación.</p>';
    return `<article class="joint-scenario-card" data-joint-card="${esc(scenario.id)}"><div class="joint-scenario-heading"><label>Nombre de esta situación<input data-joint-field="name" data-joint-scenario="${esc(scenario.id)}" value="${esc(scenario.name)}" maxlength="70"></label><label>¿Qué posibilidad le das? %<input data-joint-field="probability" data-joint-scenario="${esc(scenario.id)}" type="number" min="0" max="100" step="1" value="${esc(scenario.probability)}"></label>${index?`<button type="button" class="joint-remove" data-joint-remove="${esc(scenario.id)}" aria-label="Eliminar escenario">×</button>`:'<span class="joint-base-tag">Situación base</span>'}</div><div class="joint-factor-grid">${overrides}</div></article>`;
  }).join('');
  updateJointScenarioStatus();
}
function jointScenarioInput(e){
  const target=e.target.closest('[data-joint-field]');if(!target)return;
  const scenario=jointScenarios.find(s=>s.id===target.dataset.jointScenario);if(!scenario)return;
  scenario[target.dataset.jointField]=target.value;updateJointScenarioStatus();
  if(target.dataset.jointField==='name')schedule();
  if(target.dataset.jointField==='probability'){try{jointScenarioConfig();schedule();}catch{}}
}
function jointScenarioChange(e){
  const target=e.target.closest('select[data-joint-scenario][data-joint-factor]');if(!target)return;
  const scenario=jointScenarios.find(s=>s.id===target.dataset.jointScenario);if(!scenario)return;
  if(target.value==='auto')delete scenario.overrides[target.dataset.jointFactor];else scenario.overrides[target.dataset.jointFactor]=target.value;
  updateJointScenarioStatus();try{jointScenarioConfig();schedule();}catch{}
}
function addBlankFactor() { const f=factor('Nueva variable','continuo',-10,0,10,0,'Indica fuente, dato o hipótesis.');$('factors').appendChild(buildFactorCard(f));updateCount();renderJointScenarios();updateDelayStatus();schedule(); }
function histogram(canvas, values, target) {
  const rect=canvas.getBoundingClientRect(), dpr=window.devicePixelRatio||1, w=Math.max(rect.width,280), h=250;
  canvas.width=w*dpr;canvas.height=h*dpr;const ctx=canvas.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  const pad={l:45,r:12,t:20,b:36}, iw=w-pad.l-pad.r, ih=h-pad.t-pad.b;
  let min=Math.min(...values),max=Math.max(...values);if(max-min<1e-9){min=Math.max(0,min-1);max=max+1;}min=Math.max(0,Math.min(min,target));max=Math.max(max,target)*1.06;if(max<=min)max=min+1;
  const bins=36,counts=new Array(bins).fill(0);for(const v of values){const idx=clamp(Math.floor((v-min)/(max-min)*bins),0,bins-1);counts[idx]++;}const maxCount=Math.max(1,...counts);
  ctx.font='10px system-ui';ctx.strokeStyle='#e5ecec';ctx.fillStyle='#77888a';ctx.lineWidth=1;
  for(let k=0;k<=4;k++){const y=pad.t+ih-k*ih/4;ctx.beginPath();ctx.moveTo(pad.l,y);ctx.lineTo(w-pad.r,y);ctx.stroke();ctx.textAlign='right';ctx.fillText(fmt(maxCount*k/4),pad.l-6,y+3);}
  const barW=iw/bins;for(let b=0;b<bins;b++){const bh=counts[b]/maxCount*ih;ctx.fillStyle='#73b2a8';ctx.fillRect(pad.l+b*barW+1,pad.t+ih-bh,Math.max(1,barW-2),bh);}
  const xTarget=pad.l+clamp((target-min)/(max-min),0,1)*iw;ctx.strokeStyle='#c87a3a';ctx.lineWidth=2;ctx.setLineDash([5,4]);ctx.beginPath();ctx.moveTo(xTarget,pad.t);ctx.lineTo(xTarget,pad.t+ih);ctx.stroke();ctx.setLineDash([]);
  ctx.fillStyle='#95612f';ctx.textAlign=xTarget>w-70?'right':'left';ctx.fillText('umbral '+fmt(target),xTarget+(xTarget>w-70?-5:5),pad.t+11);
  ctx.fillStyle='#6c7b7e';ctx.textAlign='center';for(let k=0;k<=4;k++){const v=min+(max-min)*k/4;ctx.fillText(fmt(v),pad.l+iw*k/4,h-10);}ctx.textAlign='left';ctx.textAlign='center';
}
function renderSensitivity(factors, baseProbability) {
  const host=$('sensitivity');host.innerHTML='';if(!factors.length){host.innerHTML='<p class="empty-state">Añade factores para ver la sensibilidad.</p>';return;}
  const rows=factors.map((f,i)=>{const low=simulate(factors,900,{[f.id]:f.low},state.seed+100+i*2).probability;const high=simulate(factors,900,{[f.id]:f.high},state.seed+101+i*2).probability;return {f,low,high,delta:Math.abs(high-low)};}).sort((a,b)=>b.delta-a.delta).slice(0,8);
  const max=Math.max(.02,...rows.map(x=>x.delta));
  rows.forEach(r=>{const row=document.createElement('div');row.className='sens-row';row.innerHTML=`<span class="sens-name" title="${esc(r.f.name)}">${esc(r.f.name)}</span><span class="sens-bar"><i class="sens-fill" style="width:${Math.max(3,r.delta/max*100)}%"></i></span><span class="sens-label">${pct(r.low)} → ${pct(r.high)}</span>`;host.appendChild(row);});
  const caption=document.createElement('p');caption.className='subtext';caption.textContent=`Probabilidad al fijar el impacto bajo frente al alto, manteniendo los demás factores inciertos. Referencia central: ${pct(baseProbability)}.`;host.appendChild(caption);
  return rows;
}
const trajectoryProfiles=[
  {key:'linear',label:'Lineal',color:'#177c76',progress:t=>t},
  {key:'s',label:'Curva S',color:'#7b69a8',progress:t=>t<=0?0:t>=1?1:(t*t)/(t*t+(1-t)*(1-t))},
  {key:'milestone',label:'Por hitos',color:'#c27a37',progress:t=>t<1/3?0:t<2/3?.5:1}
];
function buildTrajectory(factors, horizon, baseline, seed, count=1800){
  const mode=impactMode(), rng=mulberry32((seed+9029)>>>0), scenarios=jointScenarioConfig(),delayConfig=readDelayConfig(),samples=Array.from({length:count},()=>{
    const context=sampleJointScenario(rng,scenarios),delayMonths=sampleDelay(rng,delayConfig);
    const draws=factors.map(f=>{
      const effect=contextualEffect(context,f,rng);
      if(f.mode==='event'){
        const occurs=rng()<f.probability, start=clamp((Number(f.eventStart)||0)/horizon,0,1), endMonth=Number.isFinite(Number(f.eventEnd))?Number(f.eventEnd):horizon, end=clamp(endMonth/horizon,start,1);
        return {event:true,effect,when:occurs?start+rng()*Math.max(0,end-start):2};
      }
      return {event:false,effect,when:0};
    });
    return {delayMonths,draws};
  });
  const months=Array.from({length:horizon+1},(_,m)=>m);
  return trajectoryProfiles.map(profile=>{
    const points=months.map(month=>{
      const t=horizon?month/horizon:1, progress=profile.progress(t), values=new Array(count);
      for(let i=0;i<count;i++){
        let multiplier=1, additive=0;
        for(let j=0;j<factors.length;j++){
          const f=factors[j],draw=samples[i].draws[j];
          const factorProgress=f.delayAffected?profile.progress(Math.max(0,(month-samples[i].delayMonths)/horizon)):progress;
          const effect=draw.event?(t>=draw.when?draw.effect:0):draw.effect*factorProgress;
          if(mode==='relative')multiplier*=Math.max(.05,1+effect/100);else additive+=effect;
        }
        values[i]=mode==='relative'?baseline*multiplier:Math.max(0,baseline+additive);
      }
      values.sort((a,b)=>a-b);
      return {month,p10:percentile(values,.10),p50:percentile(values,.50),p90:percentile(values,.90)};
    });
    return {...profile,points};
  });
}
function drawTrajectory(canvas, series, baseline, target, horizon, observations=[]){
  const rect=canvas.getBoundingClientRect(), dpr=window.devicePixelRatio||1, w=Math.max(rect.width,320), h=300;
  canvas.width=w*dpr;canvas.height=h*dpr;const ctx=canvas.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  const pad={l:54,r:18,t:18,b:40}, iw=w-pad.l-pad.r, ih=h-pad.t-pad.b;
  const activeObs=observations.filter(o=>Number.isFinite(o.month)&&o.month>=0&&o.month<=horizon);
  const all=series.flatMap(s=>s.points.flatMap(p=>[p.p10,p.p90])).concat([baseline,target],activeObs.map(o=>o.value));
  let min=Math.min(...all),max=Math.max(...all);if(max-min<1e-8){min-=1;max+=1;}const margin=(max-min)*.08;min=Math.max(0,min-margin);max+=margin;if(max<=min)max=min+1;
  const x=m=>pad.l+(m/Math.max(1,horizon))*iw, y=v=>pad.t+(max-v)/(max-min)*ih;
  ctx.font='10px system-ui';ctx.strokeStyle='#e6eceb';ctx.fillStyle='#77888a';ctx.lineWidth=1;
  for(let k=0;k<=4;k++){const val=min+(max-min)*k/4, yy=y(val);ctx.beginPath();ctx.moveTo(pad.l,yy);ctx.lineTo(w-pad.r,yy);ctx.stroke();ctx.textAlign='right';ctx.fillText(fmt(val),pad.l-7,yy+3);}
  const baseY=y(baseline);ctx.strokeStyle='#75878b';ctx.setLineDash([3,4]);ctx.beginPath();ctx.moveTo(pad.l,baseY);ctx.lineTo(w-pad.r,baseY);ctx.stroke();ctx.setLineDash([]);
  const targetY=y(target);ctx.strokeStyle='#bf6f35';ctx.lineWidth=1.5;ctx.setLineDash([6,4]);ctx.beginPath();ctx.moveTo(pad.l,targetY);ctx.lineTo(w-pad.r,targetY);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#a45e30';ctx.font='9px system-ui';ctx.textAlign='right';ctx.fillText('umbral final',w-pad.r-2,targetY<31?targetY+11:targetY-5);
  for(const s of series){

    ctx.beginPath();s.points.forEach((p,i)=>{const xx=x(p.month),yy=y(p.p90);i?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy);});
    for(let i=s.points.length-1;i>=0;i--){const p=s.points[i];ctx.lineTo(x(p.month),y(p.p10));}
    ctx.closePath();ctx.fillStyle=s.color+'20';ctx.fill();
    ctx.beginPath();s.points.forEach((p,i)=>{const xx=x(p.month),yy=y(p.p50);i?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy);});
    ctx.strokeStyle=s.color;ctx.lineWidth=2.4;ctx.stroke();
  }
  if(activeObs.length){
    ctx.beginPath();activeObs.forEach((o,i)=>{const xx=x(o.month),yy=y(o.value);i?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy);});
    ctx.strokeStyle='#183d59';ctx.lineWidth=2;ctx.setLineDash([4,3]);ctx.stroke();ctx.setLineDash([]);
    activeObs.forEach(o=>{ctx.beginPath();ctx.arc(x(o.month),y(o.value),4.5,0,Math.PI*2);ctx.fillStyle='#fff';ctx.fill();ctx.strokeStyle='#183d59';ctx.lineWidth=2;ctx.stroke();});
  }
  ctx.fillStyle='#6c7b7e';ctx.textAlign='center';
  const ticks=[0,Math.round(horizon/2),horizon];
  ticks.forEach(m=>ctx.fillText(`${m} мес.`,x(m),h-12));
  ctx.textAlign='left';
}
function renderObservationList(metric,unit,horizon){
  const host=$('observation-list');
  if(!state.observations.length){host.innerHTML='<p class="subtext">Aún no has añadido mediciones reales.</p>';return;}
  host.innerHTML=`<div class="observation-list-heading">Mediciones introducidas <span>(solo esta sesión)</span></div><ul>${state.observations.slice().sort((a,b)=>a.month-b.month).map(o=>{
    const current=o.metric===metric&&o.unit===unit, status=!current?'Indicador/unidad diferente':o.month>horizon?'Fuera del horizonte actual':'Incluida en el gráfico';
    return `<li><span><b>Mes ${o.month}:</b> ${fmt(o.value)} ${esc(o.unit)} <small>${esc(o.metric)} · ${status}</small></span><button type="button" class="remove-observation" data-remove-observation="${o.id}" aria-label="Eliminar medición del mes ${o.month}">×</button></li>`;
  }).join('')}</ul>`;
}
function renderObservationAssessment(series,observations,metric,unit,horizon,sensitivityRows){
  const panel=$('observation-assessment');panel.className='observation-assessment';
  const active=observations.filter(o=>o.metric===metric&&o.unit===unit&&o.month>=0&&o.month<=horizon).sort((a,b)=>a.month-b.month);
  const excluded=observations.length-active.length;
  if(!active.length){
    $('observation-assessment').innerHTML=`<div class="assessment-heading">Seguimiento y ajustes</div><p>Añade una medición real para compararla con las bandas. No se generan recomendaciones específicas sin observaciones del indicador. ${excluded?`${excluded} medición(es) están excluidas por usar otra unidad/indicador o quedar fuera del horizonte.`:''}</p>`;
    return;
  }
  const latest=active.at(-1), point=series.map(s=>s.points[latest.month]), inside=point.filter(p=>latest.value>=p.p10&&latest.value<=p.p90).length;
  const allLow=Math.min(...point.map(p=>p.p10)), allHigh=Math.max(...point.map(p=>p.p90));
  let headline, recommendations=[];
  if(inside===3){
    headline=`En el mes ${latest.month}, el dato (${fmt(latest.value)} ${unit}) está dentro de los rangos de las tres formas de avance. Encaja con lo que imaginaste, pero no demuestra qué causó el resultado.`;
    recommendations=['Mantener la medición periódica y la definición del indicador; un solo punto no valida la trayectoria.'];
  } else if(inside>0){
    headline=`En el mes ${latest.month}, el dato encaja con ${inside} de las 3 formas de avance. El momento en que ocurre puede cambiar la lectura.`;
    recommendations=['Contrastar el calendario real de despliegue con las curvas lineal, S y por hitos; registrar fechas de inicio, retrasos y adopción.'];
  } else if(latest.value<allLow){
    panel.classList.add('observation-alert');
    headline=`Revisa el dato del mes ${latest.month}: quedó por debajo de los tres rangos que muestra el Explorador.`;
    recommendations=['Verificar primero periodo, unidad, población cubierta y calidad de la medición; revisar cambios externos que el modelo no incluya.'];
    const names=(sensitivityRows||[]).slice(0,2).map(x=>x.f.name);
    if(names.length) recommendations.push(`Revisar evidencia y rangos de los factores más sensibles (${names.join(', ')}); no tratarlos automáticamente como causas.`);
    recommendations.push('Si la brecha se mantiene, probar un ajuste operativo pequeño y medible antes de escalar; conservar el umbral de éxito para no maquillar el resultado.');
  } else if(latest.value>allHigh){
    headline=`En el mes ${latest.month}, el dato fue mayor que los tres rangos del Explorador. Comprueba el dato y qué pudo hacer que el resultado fuese mejor.`
    recommendations=['Validar el dato y comprobar si hubo un factor favorable no modelado; actualizar rangos solo con evidencia y no escalar automáticamente.'];
  } else {
    headline=`En el mes ${latest.month}, el dato queda fuera de algunos rangos. Revisa cada forma de avance y sus supuestos.`;
    recommendations=['Revisar la forma temporal y los supuestos que explican las diferencias entre perfiles; recopilar más puntos antes de concluir.'];
  }
  if(excluded) recommendations.push(`${excluded} medición(es) no se muestran por pertenecer a otra unidad/indicador o superar el horizonte actual.`);
  $('observation-assessment').innerHTML=`<div class="assessment-heading">${esc(headline)}</div><ul>${recommendations.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`;
}
function renderTrajectory(factors, metric='indicador', unit='unidades', sensitivityRows=[]){
  const horizon=Number($('horizon').value)||12, baseline=Math.max(0,Number($('baseline').value)||0), target=Math.max(0,Number($('target').value)||0);
  const series=buildTrajectory(factors,horizon,baseline,state.seed);
  const contextSummary=jointScenarioConfig().map(s=>`${s.name||'Escenario'} ${Number(s.probability)} %`).join('; '),delay=readDelayConfig(),delayedNames=factors.filter(f=>f.delayAffected).map(f=>f.name);
  const active=state.observations.filter(o=>o.metric===metric&&o.unit===unit).sort((a,b)=>a.month-b.month);
  drawTrajectory($('trajectory-chart'),series,baseline,target,horizon,active);
  $('observation-month').max=String(horizon);
  renderObservationList(metric,unit,horizon);
  renderObservationAssessment(series,state.observations,metric,unit,horizon,sensitivityRows);
  $('trajectory-note').textContent=`Estas tres líneas muestran distintas maneras de repartir el cambio a lo largo del tiempo. La franja refleja que los resultados varían con los supuestos; no son datos observados ni pronósticos. El posible retraso que has indicado afecta solo a: ${delayedNames.length?delayedNames.join(', '):'ninguna parte marcada'}.`;
}
function renderRationale(factors, probability, p10, p50, p90, target, unit, metric, sensitivityRows) {
  const reasons=[], delay=readDelayConfig(), delayed=factors.filter(f=>f.delayAffected), contexts=jointScenarioConfig();
  if(delay.probability===0)reasons.push('No has incluido un posible retraso. Si aún no lo sabes, déjalo pendiente.');
  else if(!delayed.length)reasons.push(`Has indicado ${delay.probabilityPercent} % de posibilidad de retraso, pero ninguna cosa marcada cambiaría por eso.`);
  else reasons.push(`El retraso que has supuesto (${delay.probabilityPercent} %; ${delay.low}–${delay.high} meses) afectaría solo a: ${delayed.map(f=>f.name).join(', ')}.`);
  if(contexts.length>1||contexts.some(s=>Object.keys(s.overrides).length)){
    reasons.push(`Has incluido situaciones que podrían pasar juntas: ${contexts.map(s=>`${s.name||'Situación'} (${Number(s.probability)} %)`).join(', ')}. Sus porcentajes son estimaciones del equipo, no hechos comprobados.`);
  }
  if(!factors.length){
    reasons.push('No has marcado ninguna cosa que pueda cambiar el resultado. La comparación solo mira el punto de partida y la meta.');
  }else{
    const gap=p50-target,relation=gap>=0?'por encima':'por debajo';
    reasons.push(`El resultado central queda ${fmt(Math.abs(gap))} ${unit} ${relation} de la meta que elegiste para «${metric}».`);
    reasons.push(`En las pruebas del modelo, los resultados van de ${fmt(p10)} a ${fmt(p90)} ${unit}. Ese rango depende de tus supuestos; no es un margen de error medido en la realidad.`);
    const downs=factors.filter(f=>(f.mode==='event'?f.base*f.probability:f.base)<0).sort((a,b)=>(a.mode==='event'?a.base*a.probability:a.base)-(b.mode==='event'?b.base*b.probability:b.base)).slice(0,2);
    if(downs.length)reasons.push(`Has incluido posibles dificultades relacionadas con ${downs.map(x=>x.name).join(' y ')}. Son cosas para revisar, no causas demostradas.`);
    else reasons.push('Con los números centrales que has puesto, no aparece una bajada. Piensa si falta algún obstáculo o problema posible.');
    if(sensitivityRows?.length){const top=sensitivityRows.slice(0,2).map(x=>x.f.name);reasons.push(`El cálculo cambia más cuando cambias ${top.join(' o ')}. Puede ser útil comprobar primero esos supuestos; no significa que sean la causa del resultado.`);}
    const pending=factors.filter(f=>!f.source.trim()||!f.sourceDate.trim()||!f.territory.trim()||f.confidence==='Pendiente de validar').length;
    if(pending)reasons.push(`${pending} de ${factors.length} cosas incluidas todavía no tienen una fuente, fecha o revisión anotada.`);
  }
  const heading=$('decision-heading');
  if(probability<.4)heading.textContent='Con estos supuestos, pocas pruebas llegan a la meta.';
  else if(probability<.75)heading.textContent='Con estos supuestos, el resultado puede ir de varias maneras.';
  else heading.textContent='Con estos supuestos, la mayoría de las pruebas llega a la meta.';
  $('decision-text').textContent=`De cada 100 resultados calculados con los números que has puesto, aproximadamente ${Math.round(probability*100)} llegan a tu meta. Esto no es una probabilidad real del proyecto ni una garantía.`;
  $('decision-reasons').innerHTML=reasons.map(x=>`<li>${esc(x)}</li>`).join('');
  $('sustainability-note').textContent='Este cálculo no dice si el proyecto se podrá mantener. Revisa también si habrá equipo, tiempo, dinero y apoyos suficientes.';
}
function runModel() {
  try{jointScenarioConfig();readDelayConfig();}catch{updateJointScenarioStatus();updateDelayStatus();return;}
  const horizonNow=Number($('horizon').value)||12;
  document.querySelectorAll('.factor-card').forEach(card=>{
    const start=card.querySelector('[data-key="event-start"]'),end=card.querySelector('[data-key="event-end"]');
    if(start&&end){start.max=String(horizonNow);end.max=String(horizonNow);const s=clamp(Number(start.value)||0,0,horizonNow),e=end.value===''?horizonNow:Number(end.value);start.value=String(s);end.value=String(clamp(e,s,horizonNow));}
  });
  const factors=readFactors(), count=6000, result=simulate(factors,count);
  const sorted=Array.from(result.values).sort((a,b)=>a-b), p10=percentile(sorted,.10),p50=percentile(sorted,.50),p90=percentile(sorted,.90);
  const metric=$('metric-name').value.trim()||'Resultado', unit=$('metric-unit').value.trim()||'unidades';
  $('result-title').textContent=`Resultado: ${$('project-name').value.trim()||'Proyecto'}`;
  $('success-prob').textContent=pct(result.probability);
  $('success-note').textContent=`Por cada 100 resultados calculados con tus datos; no es una garantía real.`;
  $('median-result').textContent=fmt(p50);
  $('median-note').textContent=`${metric} · ${unit}`;
  $('range-result').textContent=`${fmt(p10)} – ${fmt(p90)}`;
  $('unit-base').textContent=unit;$('unit-target').textContent=unit;
  $('horizon-label').textContent=`${$('horizon').value} meses`;
  histogram($('histogram'),result.values,Number($('target').value)||0);
  const sensitivityRows=renderSensitivity(factors,result.probability);
  renderTrajectory(factors,metric,unit,sensitivityRows);
  renderRationale(factors,result.probability,p10,p50,p90,Number($('target').value)||0,unit,metric,sensitivityRows);
  state.lastResult=result;
}
let timer;
function schedule(){clearTimeout(timer);if(window.invalidateNewsWhatIf)window.invalidateNewsWhatIf();timer=setTimeout(runModel,140);}
function updateAreaMenu(){
  const sector=$('sector'),buttons=[...document.querySelectorAll('[data-sector-choice]')],status=$('area-menu-status');
  buttons.forEach(button=>{const selected=button.dataset.sectorChoice===sector.value;button.setAttribute('aria-pressed',String(selected));});
  const active=buttons.find(button=>button.dataset.sectorChoice===sector.value),label=active?.querySelector('b')?.textContent||'Personalizada';
  if(status)status.textContent=`Área actual: ${label}`;
  if($('sector-current'))$('sector-current').textContent=label;
}
function sectorChanged(force=false){
  const key=$('sector').value;
  if(!force&&!confirm('Cambiar de área sustituirá la lista actual de variables, los escenarios conjuntos y las mediciones temporales. ¿Continuar?')){
    const prev=$('sector').dataset.previous||'social';$('sector').value=prev;updateAreaMenu();return;
  }
  state.observations=[];resetJointScenarios();$('sector').dataset.previous=key;renderFactors(copyTemplate(key));renderSources(key);updateAreaMenu();
}

window.previewNewsWhatIf=params=>simulateNewsWhatIf(params);
window.applyNewsEvent=params=>{
  const horizon=Number($('horizon').value)||12;
  const event=factor(`Noticia/evento: ${params.title}`,'event',Number(params.low),Number(params.base),Number(params.high),Number(params.probability),`Impacto hipotético en el indicador relacionado con «${params.relatedVariable}». Revisa fuente, vigencia y mecanismo antes de usarlo.`);
  event.source=params.url||'';event.sourceDate=params.sourceDate||'';event.confidence=params.verified?'Fuente primaria revisada':'Pendiente de validar';
  event.eventStart=clamp(Number(params.start)||0,0,horizon);const rawEnd=params.end===''?horizon:Number(params.end);event.eventEnd=clamp(rawEnd,event.eventStart,horizon);
  $('factors').appendChild(buildFactorCard(event));updateCount();renderJointScenarios();updateDelayStatus();schedule();
  return event.id;
};

const SESSION_STORAGE_KEY='simulador.session.local.v1';
function sessionSnapshot(){
  const factors=[...document.querySelectorAll('.factor-card')].map(card=>{
    const formFields={};card.querySelectorAll('[data-key]').forEach(input=>{formFields[input.dataset.key]=input.type==='checkbox'?input.checked:input.value;});
    return {id:card.dataset.id,name:formFields.name,mode:formFields.mode,low:Number(formFields.low),base:Number(formFields.base),high:Number(formFields.high),probability:Number(formFields.probability||0)/100,eventStart:Number(formFields['event-start']||0),eventEnd:Number(formFields['event-end']||$('horizon').value),guidance:card.querySelector('.factor-guidance')?.textContent||'',included:!!formFields.include,delayAffected:!!formFields['delay-affected'],isTemplate:card.querySelector('.template-badge')!==null,formFields};
  });
  return {format:'simulador-viabilidad-session',version:1,savedAt:new Date().toISOString(),project:{name:$('project-name').value,sector:$('sector').value,geography:$('geography').value,horizon:$('horizon').value,metric:$('metric-name').value,unit:$('metric-unit').value,baseline:$('baseline').value,target:$('target').value},delay:{probability:$('delay-probability').value,low:$('delay-low').value,base:$('delay-base').value,high:$('delay-high').value,evidence:$('delay-evidence').value},factors,jointScenarios:JSON.parse(JSON.stringify(jointScenarios)),observations:JSON.parse(JSON.stringify(state.observations)),resultSummary:{success:$('success-prob').textContent,median:$('median-result').textContent,range:$('range-result').textContent},seed:state.seed>>>0};
}
function validateSession(data){
  if(!data||data.format!=='simulador-viabilidad-session'||data.version!==1)throw new Error('El archivo no es una sesión compatible del simulador.');
  if(!data.project||!['social','education','housing','climate','health','digital','infrastructure','custom'].includes(data.project.sector)||![12,36,60].includes(Number(data.project.horizon))||!['name','geography','metric','unit'].every(k=>typeof data.project[k]==='string')||!Number.isFinite(Number(data.project.baseline))||Number(data.project.baseline)<0||!Number.isFinite(Number(data.project.target))||Number(data.project.target)<0)throw new Error('El proyecto tiene campos obligatorios no válidos.');
  if(!Array.isArray(data.factors)||data.factors.length>100||!Array.isArray(data.jointScenarios)||data.jointScenarios.length<1||data.jointScenarios.length>30||!Array.isArray(data.observations)||data.observations.length>200)throw new Error('El archivo excede los límites permitidos o tiene una estructura incompleta.');
  const ids=new Set();data.factors.forEach(f=>{if(!f||typeof f!=='object'||typeof f.name!=='string'||!['event','continuous'].includes(f.mode)||![f.low,f.base,f.high,f.probability].every(v=>Number.isFinite(Number(v)))||Number(f.probability)<0||Number(f.probability)>1)throw new Error('Hay una variable con datos no válidos.');if(typeof f.id!=='string'||!/^[A-Za-z0-9_-]{1,80}$/.test(f.id)||ids.has(f.id))throw new Error('La sesión contiene identificadores de variable no válidos o duplicados.');ids.add(f.id);});
  data.jointScenarios.forEach(s=>{if(!s||typeof s.name!=='string'||!Number.isFinite(Number(s.probability))||Number(s.probability)<0||Number(s.probability)>100)throw new Error('Hay un escenario conjunto no válido.');});
  data.observations.forEach(o=>{if(!Number.isFinite(Number(o.month))||!Number.isFinite(Number(o.value))||typeof o.metric!=='string'||typeof o.unit!=='string')throw new Error('Hay una medición no válida.');});
  if(data.delay){const vals=['probability','low','base','high'].map(k=>Number(data.delay[k]));if(!vals.every(Number.isFinite)||vals[0]<0||vals[0]>100||![vals[1],vals[2],vals[3]].every(Number.isInteger)||vals[1]<0||vals[1]>vals[2]||vals[2]>vals[3]||vals[3]>Number(data.project.horizon))throw new Error('La configuración del retraso no es válida.');}
  return data;
}
function applySession(raw){
  const data=validateSession(raw),p=data.project,d=data.delay||{};
  const set=(id,value)=>{if(value!==undefined&&$(id))$(id).value=String(value);};
  set('project-name',p.name);set('sector',p.sector);set('geography',p.geography);set('horizon',p.horizon);set('metric-name',p.metric);set('metric-unit',p.unit);set('baseline',p.baseline);set('target',p.target);
  set('delay-probability',d.probability);set('delay-low',d.low);set('delay-base',d.base);set('delay-high',d.high);set('delay-evidence',d.evidence);
  $('sector').dataset.previous=p.sector;confirmedImpactMode=Number(p.baseline)>0?'relative':'absolute';state.seed=Number.isInteger(data.seed)?data.seed>>>0:64291;
  const allowedKeys=new Set(['name','mode','mode-visible','low','base','high','probability','event-start','event-end','delay-affected','include','source','source-date','territory','confidence','observed','observed-error','observed-n']);
  const factors=data.factors.map(f=>{const fields={};if(f.formFields&&typeof f.formFields==='object')Object.entries(f.formFields).forEach(([key,value])=>{if(allowedKeys.has(key)&&(typeof value==='string'||typeof value==='number'||typeof value==='boolean'))fields[key]=['delay-affected','include'].includes(key)?value===true||value==='true':String(value).slice(0,500);});fields.name=String(f.name).slice(0,100);fields.mode=f.mode;fields['mode-visible']=f.mode;return {...f,name:fields.name,formFields:fields};});const factorIds=new Set(factors.map(f=>f.id));
  jointScenarios=data.jointScenarios.map((s,i)=>({id:typeof s.id==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(s.id)?s.id:`joint-import-${i}`,name:s.name.slice(0,70),probability:Number(s.probability),overrides:Object.fromEntries(Object.entries(s.overrides||{}).filter(([id,v])=>factorIds.has(id)&&['low','base','high'].includes(v)))}));
  state.observations=data.observations.map((o,i)=>({id:typeof o.id==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(o.id)?o.id:`obs-import-${i}`,month:Number(o.month),value:Number(o.value),metric:o.metric.slice(0,90),unit:o.unit.slice(0,40)}));
  $('delay-low').max=$('delay-base').max=$('delay-high').max=String(p.horizon);updateImpactUnits();renderFactors(factors);renderSources(p.sector);updateAreaMenu();runModel();
}
function sessionMessage(text,error=false){const status=$('session-status');status.textContent=text;status.className=`session-status${error?' is-error':''}`;}
function downloadSession(){
  const data=sessionSnapshot(),blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');
  const safeName=(data.project.name||'sesion').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replace(/[^a-zA-Z0-9_-]+/g,'-').replace(/^-|-$/g,'').slice(0,48)||'sesion';
  a.href=url;a.download=`simulador-${safeName}.json`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);sessionMessage('Archivo JSON descargado en este dispositivo. No se ha enviado a ningún servicio.');
}
$('save-session').addEventListener('click',()=>{try{localStorage.setItem(SESSION_STORAGE_KEY,JSON.stringify(sessionSnapshot()));sessionMessage('Sesión guardada solo en el almacenamiento local de este navegador.');}catch(e){sessionMessage(`No se pudo guardar localmente: ${e.message||'almacenamiento no disponible'}`,true);}});
$('restore-session').addEventListener('click',()=>{try{const text=localStorage.getItem(SESSION_STORAGE_KEY);if(!text){sessionMessage('No hay ninguna sesión guardada en este navegador.',true);return;}if(!confirm('Restaurar sustituirá los valores actuales de esta sesión. ¿Continuar?'))return;applySession(JSON.parse(text));sessionMessage('Sesión restaurada desde este navegador.');}catch(e){sessionMessage(`No se pudo restaurar: ${e.message}`,true);}});
$('export-session').addEventListener('click',downloadSession);
$('import-session').addEventListener('click',()=>$('session-file').click());
$('session-file').addEventListener('change',async e=>{const file=e.target.files?.[0];if(!file)return;try{if(file.size>2*1024*1024)throw new Error('El archivo supera el límite de 2 MB.');const data=JSON.parse(await file.text());if(!confirm('Importar sustituirá los valores actuales de esta sesión. El archivo se procesa localmente. ¿Continuar?'))return;applySession(data);sessionMessage(`Sesión importada localmente desde «${file.name}». No se ha subido a ningún servidor.`);}catch(err){sessionMessage(`No se pudo importar: ${err.message}`,true);}finally{e.target.value='';}});
$('delete-session').addEventListener('click',()=>{if(!confirm('¿Borrar la sesión guardada de este navegador? Esto no borra los datos estadísticos en caché.'))return;try{localStorage.removeItem(SESSION_STORAGE_KEY);sessionMessage('Guardado local eliminado. La sesión actual permanece abierta.');}catch(e){sessionMessage(`No se pudo borrar: ${e.message}`,true);}});
$('sector').dataset.previous=$('sector').value;
renderFactors(copyTemplate($('sector').value));
renderSources($('sector').value);
updateAreaMenu();
confirmedImpactMode=impactMode();
updateImpactUnits();
$('baseline').addEventListener('change',()=>{
  const next=Number($('baseline').value)>0?'relative':'absolute';
  if(next!==confirmedImpactMode){
    const unit=$('metric-unit').value.trim()||'unidades';
    const message=next==='absolute'
      ? `La línea base es cero. Desde ahora los rangos actuales se interpretarán como cambios absolutos en ${unit}, no como porcentajes. ¿Continuar?`
      : 'La línea base es positiva. Desde ahora los rangos actuales se interpretarán como porcentajes relativos, no como cantidades absolutas. ¿Continuar?';
    if(!confirm(message)){$('baseline').value=confirmedImpactMode==='relative'?'1':'0';schedule();return;}
    confirmedImpactMode=next;updateImpactUnits();
  }
  schedule();
});
$('metric-unit').addEventListener('input',updateImpactUnits);
['delay-probability','delay-low','delay-base','delay-high','delay-evidence'].forEach(id=>$(id).addEventListener('input',()=>{updateDelayStatus();schedule();}));
$('delay-low').max=$('delay-base').max=$('delay-high').max=$('horizon').value;
document.querySelectorAll('[data-sector-choice]').forEach(button=>button.addEventListener('click',()=>{
  const key=button.dataset.sectorChoice;
  if(key===$('sector').value){$('area-menu').open=false;$('factors-section').scrollIntoView({behavior:'smooth',block:'start'});return;}
  $('sector').value=key;sectorChanged();
  if($('sector').value===key){$('area-menu').open=false;$('factors-section').scrollIntoView({behavior:'smooth',block:'start'});}
}));
document.querySelectorAll('.sim-menu-panel a[href^="#"]').forEach(link=>link.addEventListener('click',()=>{const target=$(link.getAttribute('href').slice(1));if(target?.tagName==='DETAILS')target.open=true;target?.querySelectorAll('details').forEach(details=>details.open=true);$('sim-menu-details').open=false;}));
$('geography').addEventListener('input',()=>renderSources($('sector').value));
$('reset-template').addEventListener('click',()=>{if(confirm('¿Restaurar las variables sugeridas para esta área? Se perderán los cambios de la lista y los escenarios conjuntos.')){resetJointScenarios();renderFactors(copyTemplate($('sector').value));}});
$('add-factor').addEventListener('click',addBlankFactor);
$('add-joint-scenario').addEventListener('click',()=>{
  jointScenarios.push({id:`joint-${Math.random().toString(36).slice(2,9)}`,name:`Nuevo escenario ${jointScenarios.length}`,probability:0,overrides:{}});
  renderJointScenarios();
});
$('joint-scenario-list').addEventListener('input',jointScenarioInput);
$('joint-scenario-list').addEventListener('change',jointScenarioChange);
$('joint-scenario-list').addEventListener('click',e=>{
  const button=e.target.closest('[data-joint-remove]');if(!button)return;
  jointScenarios=jointScenarios.filter(s=>s.id!==button.dataset.jointRemove);renderJointScenarios();
  try{jointScenarioConfig();schedule();}catch{}
});
$('run-model').addEventListener('click',async()=>{
  try{jointScenarioConfig();readDelayConfig();}catch{updateJointScenarioStatus();updateDelayStatus();return;}
  const button=$('run-model'), oldLabel=button.textContent;button.disabled=true;button.textContent='Preparando resultados…';
  try{if(window.searchNewsBeforeSimulation)await window.searchNewsBeforeSimulation();}
  finally{if(window.invalidateNewsWhatIf)window.invalidateNewsWhatIf();state.seed=(state.seed+7919)>>>0;runModel();button.disabled=false;button.textContent=oldLabel;}
});
$('add-observation').addEventListener('click',()=>{
  const month=Number($('observation-month').value), raw=$('observation-value').value, horizon=Number($('horizon').value)||12;
  if(!Number.isInteger(month)||month<0||month>horizon){$('observation-assessment').textContent=`El mes debe ser un entero entre 0 y ${horizon}.`;return;}
  if(raw===''){ $('observation-assessment').textContent='Introduce el valor realmente observado antes de añadir la medición.';return; }
  const value=Number(raw), metric=$('metric-name').value.trim()||'Resultado', unit=$('metric-unit').value.trim()||'unidades';
  if(!Number.isFinite(value)||value<0){$('observation-assessment').textContent='Introduce un valor numérico válido, igual o mayor que cero.';return;}
  const existing=state.observations.find(o=>o.month===month&&o.metric===metric&&o.unit===unit);
  if(existing) existing.value=value;
  else state.observations.push({id:`obs-${Math.random().toString(36).slice(2,9)}`,month,value,metric,unit});
  $('observation-value').value='';runModel();
});
$('observation-list').addEventListener('click',e=>{
  const button=e.target.closest('[data-remove-observation]');if(!button)return;
  state.observations=state.observations.filter(o=>o.id!==button.dataset.removeObservation);runModel();
});
$('clear-observations').addEventListener('click',()=>{state.observations=[];runModel();});
['project-name','geography','horizon','metric-name','metric-unit','target'].forEach(id=>$(id).addEventListener('input',schedule));
$('horizon').addEventListener('change',()=>{ $('horizon-label').textContent=`${$('horizon').value} meses`;$('delay-low').max=$('delay-base').max=$('delay-high').max=$('horizon').value;updateDelayStatus();schedule(); });
window.addEventListener('resize',()=>{if(state.lastResult){try{histogram($('histogram'),state.lastResult.values,Number($('target').value)||0);renderTrajectory(readFactors(),$('metric-name').value.trim()||'indicador',$('metric-unit').value.trim()||'unidades');}catch{updateDelayStatus();}}});
