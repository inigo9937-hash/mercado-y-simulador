# Manual — Explorador de escenarios e hipótesis

**Versión:** prototipo 1.3  
**Propósito:** estructurar hipótesis, explorar incertidumbre y contrastar proyecciones con datos.  
**Estado:** herramienta exploratoria; no es una evaluación causal ni una predicción oficial.

---

## 1. ¿Para qué sirve?

El Explorador ayuda a ordenar dos preguntas: **¿qué tendría que ocurrir para alcanzar el resultado que definimos?, y qué datos necesitamos para evaluar esos supuestos?** La probabilidad que aparece en pantalla es condicional a los valores introducidos; no debe interpretarse como probabilidad real del proyecto sin calibración con datos pertinentes.

Puede adaptarse a proyectos sociales, educativos, de vivienda, clima, salud, tecnología, infraestructura u otras áreas. No considera que el éxito tenga que ser económico: el indicador puede ser, por ejemplo, personas atendidas que completan una gestión, alumnado que logra un nivel, hogares con acceso a vivienda o una reducción de incidencias.

El prototipo permite:

- fijar área, territorio, plazo, línea base e indicador de éxito;
- seleccionar una plantilla por sector y editar sus variables;
- representar impactos inciertos como rangos bajo, probable y alto;
- representar cambios externos como eventos con probabilidad en una ventana temporal definida;
- simular miles de escenarios mediante Monte Carlo;
- visualizar probabilidad de alcanzar el objetivo, distribución de resultados y sensibilidad;
- introducir después un efecto observado para ver si es compatible con el rango hipotetizado.

**No descubre por sí solo qué causa un resultado.** La calidad de la salida depende de la evidencia y de los supuestos que introduzca el equipo.

---

## 2. Privacidad y tratamiento de los datos

### Cómo funciona este prototipo

- No exige registro ni cuenta.
- Por defecto, cálculos, escenarios conjuntos, fuentes/fechas/territorios anotados y mediciones se mantienen en memoria durante la sesión. No se guardan automáticamente ni se envían.
- La sección «Guardar o exportar sesión» permite, solo por acción explícita, guardar una copia en `localStorage` de este navegador o descargar/importar un archivo JSON local. El archivo incluye los campos de trabajo, variables, escenarios conjuntos, notas de fuentes, mediciones y el resumen del último resultado calculado. No hay sincronización ni servidor de sesiones; el archivo exportado puede contener información confidencial, así que protégelo y compártelo solo por decisión propia. El guardado local puede desaparecer si se borran los datos del navegador.
- Los conectores estadísticos consultan fuentes públicas usando solo la localidad: Eustat recibe códigos territoriales; Open-Meteo recibe el nombre para geocodificar y coordenadas aproximadas.
- La búsqueda de noticias está desactivada por defecto y requiere una casilla separada. Si se activa, al pulsar «Buscar actualidad y simular» el servidor local recibe la localidad y hasta cuatro nombres de variables incluidas en el cálculo con mayor rango; los usa para filtrar RSS oficiales y envía a Google News y GDELT esos nombres junto con términos de búsqueda derivados. No se transmite el nombre del proyecto, rangos numéricos ni resultados. El servidor no escribe consultas en logs ni las guarda en disco; la caché de noticias, si existe, es solo en memoria y temporal.
- El navegador guarda localmente la preferencia de actualización estadística y una caché de datos públicos. «Borrar caché local» elimina esos datos y desactiva las actualizaciones automáticas. Las mediciones se pierden al recargar salvo que el usuario guarde o exporte explícitamente la sesión.
- No se necesitan nombres, direcciones particulares, expedientes ni otros datos personales para hacer una simulación.
- Conviene trabajar con datos agregados o anonimizados y no introducir información confidencial.

La herramienta minimiza los datos que salen del navegador, pero los conectores usan proveedores externos para sus consultas. Si la localidad o los nombres de variables son sensibles, deja desactivada la búsqueda de noticias. La privacidad también depende del dispositivo y del entorno de trabajo; evita usar un equipo compartido si las hipótesis son confidenciales.

### ¿Debería haber registro de usuarios?

Para una versión con privacidad máxima, **no recomendaría exigir registro al inicio**. Una cuenta añade datos personales y no es necesaria para probar la metodología. Si más adelante se necesita sincronización o trabajo en equipo, el registro debería ser opcional y pedir solo lo imprescindible.

Antes de guardar proyectos en un servidor habría que definir, como mínimo:

- cifrado en tránsito y en almacenamiento;
- controles de acceso por proyecto y organización;
- ubicación y plazo de conservación de los datos;
- exportación, borrado y recuperación;
- consentimiento separado para compartir datos con fines comparativos;
- anonimización y reglas para evitar reidentificar grupos pequeños;
- revisión de protección de datos aplicable, incluidos RGPD y LOPDGDD cuando correspondan.

**Los datos de un usuario nunca deben incorporarse a una biblioteca de proyectos comparables sin permiso explícito.** La opción preferible es compartir solo resultados agregados y anonimizados.

---

## 3. Flujo recomendado de trabajo

### Paso 1 — Delimitar el proyecto

1. Escribe el nombre y el área de trabajo.
2. Indica el ámbito geográfico: por ejemplo, municipio, distritos, comarca o región.
3. Define el horizonte temporal: 12, 36 o 60 meses.
4. Describe a quién va dirigido y qué problema concreto intenta resolver.

Distingue el **área donde se presta el servicio** del **área de donde pueden proceder las personas usuarias**. Una aplicación accesible por Internet puede tener un área de acceso amplia, aunque su contenido y sus recursos solo cubran un municipio.

### Paso 2 — Elegir un indicador que represente el resultado

Define **un indicador principal** y su unidad. Debe medir el cambio que importa, no solo actividad.

| Indicador débil por sí solo | Indicador de resultado más útil |
|---|---|
| Descargas o visitas | Personas que completan el paso o trámite que necesitaban |
| Número de cursos impartidos | Participantes que alcanzan el nivel definido y lo mantienen |
| Número de viviendas anunciadas | Hogares que acceden a una vivienda adecuada y estable |
| Alertas enviadas | Personas expuestas que reciben y siguen la medida preventiva |

Si hay varios resultados importantes, se recomienda analizarlos por separado. No se deben combinar en una puntuación única hasta que se acuerden sus pesos y significado.

### Paso 3 — Fijar la línea base y el umbral

- **Línea base:** resultado de referencia antes de los cambios del proyecto.
- **Umbral de éxito:** valor mínimo que el equipo, las personas usuarias y las entidades responsables consideran suficiente.
- **Unidad:** debe ser la misma en la línea base, el umbral y las observaciones posteriores.

El prototipo usa valores de demostración. Hay que reemplazarlos por datos reales antes de interpretar la probabilidad mostrada.

### Paso 4 — Formular factores como hipótesis

Cada tarjeta de variable debe expresar una hipótesis verificable. Ejemplo:

> “Si aumenta la cobertura de idiomas prioritarios, crecerá la proporción de personas que completa el siguiente paso de su gestión”.

Para cada hipótesis, registra:

- nombre del factor y mecanismo esperado;
- impacto bajo, probable y alto sobre el indicador: porcentaje relativo si la línea base es positiva, o cambio absoluto en la unidad del indicador si la línea base es cero;
- si es un factor continuo o un evento;
- probabilidad del evento en la ventana temporal elegida, si aplica;
- fuente, fecha, territorio y calidad de evidencia;
- qué dato permitiría comprobarla.

En cada tarjeta, anota la fuente, la fecha o periodo de referencia y el territorio en campos separados, además de la calidad de evidencia. Si falta uno, la lectura razonada cuenta el supuesto como pendiente de documentación. La casilla «Incluir en simulación» permite dejar un candidato visible como contexto sin incorporarlo al cálculo; esa selección se mantiene solo en la sesión actual.

Los rangos son **cambios sobre el indicador**, no la medida original de la variable. Con línea base positiva se introducen como porcentajes relativos; con línea base cero se interpretan como cantidades absolutas en la unidad del indicador. Por ejemplo, “alquiler equivalente al 40 % de los ingresos” es un dato contextual; el impacto de ese factor sobre el resultado del proyecto es otra estimación y necesita evidencia propia. Si cambias entre línea base cero y positiva, la interfaz pide confirmación: los rangos no se convierten automáticamente y debes revisarlos.

#### Cribado de variables antes de simular

No conviertas cada dato contextual en un factor. Primero decide si la variable es:

- **Resultado o demanda:** quién necesita el servicio y cuánto; no implica automáticamente mayor éxito.
- **Capacidad/insumo del proyecto:** equipo, horas, plazas, financiación, interpretación o infraestructura.
- **Mecanismo de acceso o prestación:** derivación, participación, asistencia, continuidad o finalización.
- **Contexto externo:** demografía, empleo, salarios, vivienda, educación o clima. Solo entra como factor si se explicita una vía plausible hasta el indicador.
- **Evento discreto:** cambio legal, interrupción de ayuda o emergencia; define qué sucede, a quién afecta y en qué periodo.

Para incluir un factor, completa la frase «cambia ___, lo que modifica ___, y por eso puede cambiar el indicador ___». Si no puedes especificar esa cadena, conserva la cifra como contexto/fuente, pero no le asignes un impacto ficticio. Las plantillas tienen rangos de demostración y aparecen activas al inicio. Usa «Incluir en simulación» para desactivar un candidato sin borrarlo; solo los factores marcados entran en el cálculo. Reemplaza sus rangos por evidencia antes de interpretar resultados.

#### Lista de comprobación para acogida y acceso a servicios en Bilbao

La plantilla social es un punto de partida, no una lista obligatoria. Estas dimensiones cubren factores explícitamente relevantes para el caso y deben adaptarse al indicador del proyecto:

| Dimensión | Qué observar (según cobertura disponible) | Mecanismo que habría que justificar |
|---|---|---|
| Demografía y migración | Población, edad, lugar de nacimiento/nacionalidad distinguidos, flujos, proyecciones y necesidades observadas por territorio | Cómo cambian el grupo destinatario, la demanda y la capacidad de atención; la cifra de población no es demanda ni impacto por sí sola |
| Vivienda | Disponibilidad efectiva, coste/alquiler, hacinamiento, estabilidad y listas de espera, siempre con periodo y ámbito | Posibles efectos sobre movilidad, asistencia, continuidad o acceso; stock total de viviendas no equivale a oferta disponible |
| Empleo, salarios e ingresos | Empleo/paro, salarios o ingresos de hogares y condiciones laborales | Posible relación con tiempo, transporte, estabilidad residencial y participación; no traducir una variación salarial directamente a éxito del proyecto |
| Educación y formación | Plazas y acceso a formación, cursos de idioma, reconocimiento de estudios y necesidades formativas pertinentes | Cómo afecta a comprensión, elegibilidad, participación o finalización; el nivel educativo agregado no es sustituto de alfabetización funcional |
| Idioma y accesibilidad | Necesidad de interpretación, idiomas solicitados, accesibilidad y ajustes razonables | Cómo reduce barreras en el recorrido concreto del servicio; no inferir idioma a partir de nacionalidad u origen |
| Marco legal y procedimientos | Texto oficial, población afectada, calendario, aprobación y entrada en vigor | Cambio de requisitos, elegibilidad, pasos o plazos; distinguir anuncio de norma vigente |
| Meteorología y emergencias | Peligro, exposición local, avisos y población/servicios expuestos | Interrupción o desplazamiento concretos; un aviso general no equivale a daño ni a probabilidad de impacto del proyecto |
| Subvenciones y continuidad institucional | Convocatoria, concesión, plazo, renovación, dependencia y alternativas | Qué recursos o capacidad se perderían, cuándo y qué sustitución real existe |
| Capacidad de prestación y red local | Carga de casos, vacantes, rotación, plazas, horas de interpretación y derivaciones efectivas | Cuántas personas pueden recibir el servicio con calidad y continuidad; no confundir acuerdos o contactos con atenciones completadas |
| Plazo e hitos | Fecha prevista/real de inicio, permisos, contratación, integración, entregas y camino crítico | Cuántos meses desplaza el retraso y qué parte del resultado se pierde antes del horizonte; evita contar dos veces la misma causa y consecuencia |

Usa fuentes oficiales para definir el contexto y documenta su ámbito, periodo y limitaciones. La evidencia de que un contexto influye en el **resultado del proyecto** puede requerir registros del servicio, entrevistas, piloto o estudios comparables; las estadísticas agregadas no la establecen por sí solas.

### Paso 5 — Simular y revisar sensibilidad

Revisa el rango P10–P90, la probabilidad de superar el umbral y el gráfico de sensibilidad. La sensibilidad orienta sobre qué incertidumbre merece más investigación; no demuestra que una variable sea causa del resultado.

### Paso 6 — Contrastar con datos observados

Al terminar un piloto o periodo de seguimiento:

1. registra el efecto observado, su incertidumbre y el número de observaciones;
2. anota cómo se recogieron los datos y su fuente;
3. compara el intervalo observado con el rango hipotetizado;
4. clasifica la hipótesis como compatible, inconclusa o no respaldada;
5. conserva tanto resultados favorables como desfavorables y actualiza el modelo para la siguiente versión.

---

## 4. Cómo interpretar las variables del prototipo

### Impacto bajo / probable / alto

El modelo representa cada cambio con una **distribución triangular** formada por tres valores: mínimo plausible, valor más probable y máximo plausible. Se usa porque es sencilla cuando solo se dispone de esos tres juicios; no significa que los datos sigan realmente una distribución triangular. La unidad depende automáticamente de la línea base: si es positiva, los rangos son porcentajes relativos y se componen multiplicativamente; si es cero, son cambios absolutos en la unidad del indicador y se suman. En el modo absoluto, el resultado final no baja de cero. Al cambiar de modo, los números no se convierten: la app solicita confirmación y se deben volver a revisar los rangos.

- El impacto puede ser positivo o negativo.
- El valor probable debe quedar entre el bajo y el alto.
- Los rangos deben basarse en datos, estudios, proyectos comparables o una opinión experta documentada.
- Si no hay evidencia, usa rangos amplios y marca el supuesto como pendiente de validar.

### Factor continuo

El cambio introducido representa el efecto acumulado aproximado al final del horizonte (porcentaje relativo o cantidad absoluta, según la línea base). El gráfico temporal compara tres maneras ilustrativas de repartirlo durante el periodo (lineal, curva S y por hitos); no se personaliza la rampa por variable todavía.

### Evento

Se sortea si el evento ocurre en la ventana de meses indicada usando la probabilidad definida para esa ventana. Si ocurre, se aplica un impacto sorteado entre el bajo, probable y alto; si no, su impacto es cero. En la trayectoria, el momento se sortea uniformemente entre los meses “Desde/Hasta” y el efecto completo empieza desde ese momento. La fecha exacta de una noticia no se convierte automáticamente en probabilidad.

Ejemplos de eventos: cambio normativo, interrupción de una subvención o episodio meteorológico relevante. El retraso del proyecto se configura aparte, en **Riesgo de calendario → Retraso de puesta en marcha**: se introducen probabilidad y duración baja/probable/alta en meses; la probabilidad inicial de 0 % significa pendiente de estimar, no que no habrá demora. Anota el fundamento del calendario.

Marca «El efecto de este factor se retrasa con el proyecto» solo en factores continuos que dependan de que el proyecto esté operativo. En cada simulación se sortea una demora; los factores marcados empiezan más tarde y acumulan menos efecto antes del horizonte. La estimación final usa una aproximación lineal de tiempo perdido; el gráfico desplaza su perfil temporal. Los factores de contexto y los eventos no marcados no se mueven. El retraso se muestrea independientemente de los escenarios conjuntos. Evita marcar factores cuya consecuencia ya esté recogida por separado en permisos, clima, suministros o contratación, para no contar dos veces la misma pérdida.

Hay que definir cualquier evento con precisión: no es suficiente escribir “mal tiempo”; se debe indicar el peligro, la zona expuesta, quién puede verse afectado y qué resultado podría cambiar.

### Factores relacionados y escenarios conjuntos

Por defecto, los factores se simulan de forma independiente. Para representar que varios pueden cambiar juntos sin inventar una correlación numérica, la interfaz permite definir **escenarios conjuntos**:

1. conserva «Contexto de referencia» y añade, por ejemplo, «presión de vivienda e ingresos»;
2. asigna a cada escenario una probabilidad; la suma debe ser 100 %;
3. para cada factor que cambia en ese contexto, selecciona impacto bajo, probable o alto. Los demás conservan su distribución habitual;
4. los escenarios con probabilidad mayor que cero se mezclan en el Monte Carlo según esos pesos.

Los valores seleccionados se fijan en ese nivel dentro del escenario; una misma simulación mantiene ese contexto durante todo el horizonte. Si el factor es un evento, su probabilidad de ocurrencia sigue siendo la definida en su tarjeta y el nivel elegido es el impacto condicional al ocurrir. La herramienta no estima las probabilidades ni descubre correlaciones: son supuestos explícitos del equipo. Evita asignar el mismo mecanismo dos veces y documenta por qué los factores se agrupan. La sensibilidad por factor sigue siendo una perturbación individual, así que puede romper temporalmente la coherencia del paquete para mostrar cuánto influye ese factor por separado.

---

## 5. Método de simulación

1. El prototipo toma la línea base del indicador.
2. Para cada factor continuo, sortea un impacto entre los valores bajo, probable y alto.
3. Para cada evento, primero sortea si ocurre y, si ocurre, sortea su impacto.
4. Si la línea base es positiva, combina los multiplicadores porcentuales; si es cero, suma los cambios absolutos en la unidad del indicador y limita el resultado mínimo a cero.
5. Repite el proceso 6.000 veces y compara cada resultado con el umbral de éxito.

De las simulaciones se obtienen:

- **Probabilidad de éxito:** proporción de escenarios simulados que alcanza el umbral elegido.
- **P10:** el 10 % de los escenarios queda por debajo de ese resultado.
- **P50:** mediana; la mitad de escenarios queda por debajo y la otra mitad por encima.
- **P90:** el 90 % de los escenarios queda por debajo de ese resultado.
- **Análisis de sensibilidad:** compara la probabilidad al fijar un factor en su valor bajo o alto y mantener los demás inciertos.

P10–P90 es un **rango de incertidumbre del modelo**, no un margen de error estadístico observado ni una garantía de que el futuro quede dentro del rango. Muchas simulaciones reducen el ruido numérico, pero no corrigen datos malos ni supuestos equivocados.

La probabilidad de éxito se refiere al indicador y al umbral elegidos. No significa “probabilidad de que el proyecto sea bueno” en todos los sentidos.

### Justificación razonada de una señal baja

La tarjeta **Lectura razonada** explica por qué el escenario actual puede no alcanzar el objetivo: contrasta P50 con el umbral, describe el rango P10–P90, identifica supuestos centrales desfavorables y señala las variables sensibles o pendientes de evidencia. Los impactos negativos se presentan como supuestos introducidos, no como causas demostradas.

Las etiquetas “señal de baja viabilidad”, “incierta” y “favorable” son lecturas orientativas del modelo. En esta versión usan cortes heurísticos de probabilidad (menos de 40 %, 40–74 % y 75 % o más); no son estándares universales ni una decisión automática de aprobar/cancelar. La justificación siempre queda condicionada a línea base, umbral, datos y rangos introducidos.

**Sostenibilidad es distinta de viabilidad frente a un objetivo.** La app no certifica sostenibilidad: para ello hay que evaluar, con horizonte adecuado, continuidad de financiación y equipo, capacidad operativa, cumplimiento normativo, riesgos y efectos sociales y ambientales. Si esas dimensiones no están medidas, la conclusión correcta es “sostenibilidad no evaluada”, no “insostenible”.

---

## 6. Contrastar, no “confirmar” automáticamente

La interfaz permite introducir un efecto observado y un margen de incertidumbre. Compara ese intervalo con el rango hipotetizado:

- **Compatible con el rango:** el intervalo observado queda dentro del rango previsto. Esto no demuestra causalidad.
- **Solapamiento parcial / inconcluso:** hay valores compatibles y otros no; hace falta más información o una estimación más precisa.
- **Fuera del rango / revisar:** los intervalos no se solapan. La hipótesis o el modelo no anticipó bien lo observado y debe investigarse.

La etiqueta es una ayuda de lectura, no una prueba estadística completa. El campo “N observaciones” se conserva como referencia, pero el prototipo **no calcula automáticamente** el margen observado a partir de N. Ese margen debe estimarse con un método adecuado al indicador y al diseño de recogida de datos.

“Compatible” no equivale a “confirmado”. Una relación puede coincidir con la predicción por azar, por una tendencia externa o por otras variables. Para atribuir un efecto causal se necesita un diseño apropiado, por ejemplo comparación antes/después con un grupo comparable, series temporales o una evaluación experimental cuando sea ética y viable.

---

## 7. Uso de experiencias de proyectos similares

Los proyectos anteriores pueden mejorar las estimaciones, pero solo si se comparan con cuidado. Una ficha de referencia debería contener:

- sector, zona y periodo;
- población objetivo y escala;
- problema e intervención concreta;
- indicador y definición exacta;
- línea base, duración y resultado observado;
- método de evaluación y tamaño de muestra;
- factores contextuales relevantes;
- fuente, limitaciones y nivel de evidencia;
- autorización y condiciones de uso de los datos.

No se debe tratar un proyecto como comparable solo porque pertenezca al mismo sector. También importan la población, el contexto, la escala, la intervención, el periodo y cómo se midió el resultado.

### Niveles prácticos de evidencia

- **A — Evaluación sólida:** datos de seguimiento consistentes y diseño de evaluación adecuado.
- **B — Datos observados:** registro o piloto con definiciones claras, pero limitaciones de muestra o comparación.
- **C — Experiencia experta/documentada:** opinión de profesionales o informe sin datos completos.
- **D — Hipótesis inicial:** supuesto no contrastado; útil para explorar, no para afirmar.

Una futura biblioteca de comparables debería incluir proyectos publicados o aportados con consentimiento, preferiblemente agregados/anónimos, y conservar siempre sus limitaciones. No se deben mezclar datos privados de usuarios de forma automática.

---

## 8. Variables que suelen considerarse por sector

Las plantillas del Explorador son un punto de partida; cada proyecto debe elegir solo factores con un mecanismo plausible y evidencia posible.

- **Social/acogida:** población con necesidad, idioma, acceso y derivaciones, vivienda/ingresos, cambios de procedimientos, emergencias y continuidad de apoyos.
- **Educación:** tamaño de cohorte, asistencia, permanencia, capacidad docente, apoyo lingüístico, participación familiar y cambios curriculares.
- **Vivienda/urbanismo:** demanda, suelo/vivienda disponible, materiales, salarios y mano de obra, permisos, meteorología y continuidad de financiación.
- **Clima/medioambiente:** exposición, peligro, adopción de medidas, mantenimiento, coordinación y eventos extremos.
- **Salud/cuidados:** población con necesidad, participación, capacidad de personal, accesibilidad, suministros, normativa y continuidad.
- **Tecnología/servicios digitales:** necesidad, adopción y confianza, competencias digitales, accesibilidad, disponibilidad técnica, privacidad y soporte.
- **Infraestructura/construcción:** demanda, materiales, trabajo, permisos, meteorología, cambios de alcance y financiación.

En todos los casos, el coste, los ingresos o las subvenciones solo se incluyen cuando afecten al criterio definido. Una subvención puede ser un factor de continuidad operativa sin convertir el análisis en una previsión de ingresos.

---

## 9. Datos y fuentes: reglas de calidad

Para cada dato, registra:

| Campo | Qué anotar |
|---|---|
| Fuente | Organismo, estudio, sistema de seguimiento o persona responsable |
| Fecha | Año/periodo del dato y fecha de extracción |
| Geografía | Municipio, distrito, comarca o población cubierta |
| Definición | Qué cuenta exactamente el dato; evitar mezclar conceptos distintos |
| Método | Registro, encuesta, muestra, evaluación, proyección o juicio experto |
| Incertidumbre | Rango, error, limitación o razón para usar bajo/probable/alto |
| Uso | Qué hipótesis ayuda a estimar y qué no permite concluir |

Si el proyecto depende de población o demanda, se deben distinguir conceptos como lugar de nacimiento, nacionalidad, tiempo desde llegada, idioma y necesidad real. No son medidas intercambiables. En temas sociales, vivienda y salud, utiliza información agregada y minimiza la posibilidad de identificar personas.

---

### Catálogo inicial de fuentes oficiales incorporado al prototipo

El selector de área muestra referencias generales y fuentes específicas. El catálogo inicial se revisó el **5 de diciembre de 2026**. Son enlaces de consulta; salvo los conectores descritos en la sección 11, la app no descarga ni incorpora automáticamente esos datos. La tabla siguiente documenta ejemplos de cobertura verificados en esa fecha, no garantiza que cada tabla siga idéntica: la ficha de cada operación es la autoridad para la última actualización, el periodo de referencia, la periodicidad efectiva y la desagregación. No confundir actualización del portal con periodo de los datos.

**Transversales**

- [INEbase](https://www.ine.es/dyngs/INEbase/listaoperaciones.htm): operaciones oficiales de demografía, economía, mercado laboral, condiciones de vida, sociedad y otras áreas.
- [Eustat — Banco de datos](https://es.eustat.eus/banku/index.html): referencia principal para series de Euskadi, con numerosas tablas municipales y territoriales.
- [Eurostat — base de datos](https://ec.europa.eu/eurostat/data/database): indicadores armonizados para comparaciones europeas; a menudo con menor detalle local.
- [datos.gob.es — catálogo](https://datos.gob.es/es/catalogo): buscador de datos abiertos estatales, autonómicos y locales; comprobar siempre el organismo publicador del dataset.
- [Eustat — actividad, empleo y paro](https://es.eustat.eus/banku/id_050407/indexlistaopera.html): ocupación, paro, sectores y desgloses sociodemográficos; algunas series por municipio/comarca.
- [Eustat — renta personal y familiar](https://en.eustat.eus/estad/id_160/ti_personal-and-family-income-statistics/latest-press-release.html): operación anual; la ficha consultada ofrecía periodo de referencia 2024 y actualización 19/10/2026. La desagregación varía por tabla; renta fiscal agregada no equivale a salario ni a recursos completos de cada hogar.
- [Eustat — estructura de población](https://es.eustat.eus/banku/id_010154/indexlistaopera.html): censos/estructura con referencias anuales y tablas municipales; la consulta revisada mostraba cortes hasta 2025. Anotar fecha de referencia y metodología administrativa de la tabla concreta.
- [Eustat — proyecciones demográficas](https://es.eustat.eus/banku/id_010301/indexlistaopera.html): escenarios consultados para 2026–2045 y horizontes largos; cobertura principal Euskadi/territorios históricos, no asumir disponibilidad municipal ni tratarlas como predicción cierta.
- [SEPE — estadísticas](https://www.sepe.es/HomeSepe/que-es-el-sepe/estadisticas.html): paro registrado, contratos, ocupaciones, formación y boletines laborales municipales.
- [BDNS / SNPSAP — subvenciones y ayudas públicas](https://www.infosubvenciones.es/bdnstrans/GE/es/index): convocatorias, registros y concesiones de ámbito estatal, autonómico y local; el portal ofrece API con límites de uso y los datos pueden corregirse. Convocatoria ≠ concesión ≠ pago ≠ renovación; el extracto puede remitir a bases y documentos adicionales.
- [BOE y otros diarios oficiales](https://www.boe.es/legislacion/otros_diarios_oficiales.php): legislación oficial y enlaces a boletines autonómicos, incluido el BOPV. Es fuente normativa, no estadística.
- [BOPV](https://www.euskadi.eus/web01-bopv/es/): boletín oficial autonómico y RSS del último boletín; usar publicación original y revisar correcciones, entrada en vigor y territorio competente.
- [AEMET — avisos RSS/Atom de País Vasco](https://www.aemet.es/es/rss_info/avisos/pva): señales CAP actualizadas cuando cambia el estado; disponibles por provincia y zonas, incluido Bizkaia litoral/interior. Los avisos cubren hoy y hasta pasado mañana; no indican por sí solos el impacto en una ubicación/proyecto.
- [Open-Meteo — histórico](https://open-meteo.com/en/docs/historical-weather-api): reanálisis ERA5/ERA5-Land con estimaciones modeladas y resolución espacial propia; no equivale a observación directa de estación. Atribución indicada por el proveedor bajo CC BY 4.0.

**Referencias por área**

| Área | Fuentes de partida | Variables que pueden contextualizar |
|---|---|---|
| Social / acogida | [Ikuspegi](https://www.ikuspegi.eus/es/publicaciones/panoramicas/ver/panoramica-99/215/), [Bilbao Open Data](https://www.bilbao.eus/opendata/es/catalogo/demografia,urbanismo-infraestructuras/csv/anual/nombre-ascendente?np=6), INE y Eustat | Estructura de población, lugar de nacimiento, flujos, barrios y contexto de acogida. Nacionalidad, lugar de nacimiento e idioma no son variables intercambiables. |
| Educación | [Ministerio de Educación — últimas estadísticas](https://www.educacionfpydeportes.gob.es/servicios-al-ciudadano/estadisticas/ultimas.html), [Eustat — educación](https://es.eustat.eus/estadisticas/tema_271/opt_1/tipo_4/temas.html) | Alumnado, centros, profesorado, gasto, becas, resultados y nivel de formación. Distinguir curso escolar de año natural y datos avance de definitivos. |
| Vivienda / urbanismo | [Eustat — viviendas](https://es.eustat.eus/banku/id_122404/indexlistaopera.html), [MIVAU — SERPAVI 2025](https://publicaciones.transportes.gob.es/sistema-estatal-de-referencia-del-precio-del-alquiler-de-vivienda-serpavi-2025-2%C2%AA-edici%C3%B3n-septiembre-2025), [Observatorio de Vivienda y Suelo](https://publicaciones.transportes.gob.es/category/products?categoryId=1013) | Viviendas, tenencia, construcción y alquiler. Revisar cobertura territorial y años, en especial para territorios forales; distinguir alquiler efectivo, precio de oferta e índice de referencia. |
| Clima / medioambiente | [AEMET OpenData](https://opendata.aemet.es/centrodedescargas/productosAEMET), [MITECO — Perfil Ambiental de España](https://libreria.miteco.gob.es/libro/perfil-ambiental-de-espana-2024_4850/), [datos de calidad del aire](https://www.miteco.gob.es/es/calidad-y-evaluacion-ambiental/temas/atmosfera-y-calidad-del-aire/evaluacion-y-datos-de-calidad-del-aire/datos.html) | Series meteorológicas, avisos, extremos, proyecciones, agua, biodiversidad, emisiones y calidad del aire. Relacionar el peligro con exposición y vulnerabilidad locales. |
| Salud / cuidados | [Portal Estadístico del SNS](https://www.sanidad.gob.es/estadEstudios/sanidadDatos/home.htm), [estadísticas del Ministerio de Sanidad](https://www.sanidad.gob.es/estadEstudios/estadisticas/home.htm) | Estado de salud, recursos, actividad asistencial y cobertura. Usar datos agregados; proteger celdas pequeñas y no introducir datos clínicos personales. |
| Tecnología / digital | [INE — encuesta TIC en los hogares](https://www.ine.es/dyngs/INEbase/es/operacion.htm?c=Estadistica_C&cid=1254736176741&menu=ultiDatos&idp=1254735976608), [Eurostat — competencias digitales](https://ec.europa.eu/eurostat/databrowser/view/ISOC_SK_DSKL_I21/default/table) | Conectividad, dispositivos, uso de Internet y habilidades digitales. El acceso a Internet no demuestra por sí mismo capacidad, confianza o adopción del producto. |
| Infraestructura / construcción | [Eustat — construcción y vivienda](https://es.eustat.eus/estadisticas/tema_439/opt_0/tipo_1/ti_construccion-rehabilitacion-y-derribo-de-edificios/temas.html), [SEPE](https://www.sepe.es/HomeSepe/que-es-el-sepe/estadisticas.html), MIVAU | Licencias, viviendas previstas, costes de construcción, empleo y disponibilidad de perfiles. Separar coste de materiales, salarios, plazos de permiso y riesgo meteorológico. |

Para datos de Bilbao, la app añade [Bilbao Open Data](https://www.bilbao.eus/opendata/es/catalogo/) cuando el ámbito geográfico escrito contiene “Bilbao”. Los conjuntos pueden tener periodos de referencia distintos aunque aparezcan en un mismo catálogo.

**Notas de cobertura comprobadas en la revisión:** (a) la tabla Eustat de tasa de ocupación consultada cubría 2010–2024 y señalaba publicación en 2025; verificar el año en la llamada porque otros indicadores laborales tienen distinta periodicidad/definición; (b) las tablas de vivienda Eustat son anuales y sus variables describen stock/características, no disponibilidad real ni precio del alquiler; (c) la actividad educativa se publica por curso académico y desgloses de centros/alumnado, a menudo Euskadi, no necesariamente Bilbao; (d) SERPAVI ofrece medianas y percentiles de rentas/superficies según edición, testigos y unidad territorial; se revisó una actualización 2026 con incorporación de datos 2024 de Álava y Bizkaia, pero no debe asumirse que todas las tablas/versiones anteriores cubren esos territorios; (e) proyecciones de población son escenarios, no observaciones ni pronósticos garantizados. En cualquier comparación, registrar fuente, fecha de consulta, fecha de referencia, escala, definición y limitación en el factor.

### Cómo decidir si una fuente es adecuada

1. **Productor:** priorizar el organismo responsable de la estadística; un portal agregador sirve para localizarla, no sustituye su ficha técnica.
2. **Definición:** comprobar que mide el concepto que necesita la hipótesis.
3. **Territorio y población:** no extrapolar una media estatal a un barrio sin justificarlo.
4. **Periodo y estado:** anotar fecha de referencia, actualización y carácter provisional/definitivo.
5. **Metodología:** consultar ficha metodológica, muestra, posibles rupturas de serie y limitaciones.
6. **Proveniencia:** guardar la URL, fecha de consulta, tabla/indicador exactos y quién incorporó el dato.

## 10. Lectura de los gráficos

### Distribución de resultados

El histograma enseña cómo se reparten los escenarios. La línea vertical es el umbral de éxito. Una distribución estrecha puede reflejar rangos de entrada estrechos; no necesariamente que el proyecto sea predecible. Comprueba que esa estrechez proviene de datos y no de supuestos demasiado optimistas.

### Sensibilidad

Las filas muestran cómo cambia la probabilidad de alcanzar el umbral al fijar cada factor en su extremo bajo o alto. Un factor destacado es un buen candidato para investigar primero. No implica que sea manipulable ni que tenga un efecto causal demostrado.

### Progresión hipotética

El gráfico temporal compara tres perfiles —lineal, curva S y dos hitos escalonados— hasta el horizonte elegido, con línea base, objetivo y bandas P10/P50/P90. Usa las mismas hipótesis finales en todos los perfiles para que se vea cuánto depende la ruta temporal de cómo se supone que crecen los efectos. Por hitos, la app asume por defecto 50 % del efecto en el primer tercio y 100 % en el segundo.

Los impactos continuos se reparten según cada perfil. Cada evento se supone de una sola ocurrencia en su ventana “Desde/Hasta”, con momento uniforme en esa ventana y efecto completo desde que ocurre. Son supuestos ilustrativos porque el modelo no recoge por ahora persistencia, recurrencia ni curvas de adopción reales. **El gráfico compara escenarios hipotéticos, no afirma que la trayectoria real vaya a seguirlos.**

La interfaz permite agregar mediciones reales por mes desde el inicio. Se dibujan sobre el gráfico y la tarjeta de seguimiento avisa si el último dato cae dentro de las bandas de los tres perfiles, dentro de algunos, o fuera de todos. Cuando queda por debajo, propone verificaciones del dato, revisión de los factores sensibles y considerar un piloto o ajuste pequeño; si queda por encima, propone validar el dato y revisar supuestos antes de escalar. Son ayudas de revisión, no recomendaciones automáticas de una intervención ni conclusiones causales.

Las mediciones son temporales: permanecen solo en la sesión del navegador, no se guardan ni envían y se borran al cerrar/recargar la página. Para que una comparación sea válida, introduce el mismo indicador, unidad y definición. La medida se compara con las bandas en su mes; el umbral de éxito se comprueba solo al final del horizonte. Un punto no basta para validar una tendencia.

### Próximas visualizaciones recomendadas

Para versiones posteriores convendría añadir:

- importación/exportación voluntaria de observaciones (CSV) con controles de privacidad;
- perfiles temporales editables por variable, con retardos, fecha de inicio y persistencia;
- panel de estado por hipótesis con fuente y fecha;
- calibración histórica: predicción frente a resultado real en proyectos terminados;
- comparación de escenarios base, adverso y favorable;
- intervalos separados por territorio o grupo, cuando los datos y la privacidad lo permitan.

---

## 11. Recomendaciones para el equipo

1. Definir un indicador principal y el umbral antes de mirar los resultados.
2. Separar hechos observados, experiencia experta e hipótesis.
3. Registrar fuente, fecha y responsable de cada supuesto.
4. Evitar que quien propone una hipótesis sea la única persona que valida sus resultados.
5. Conservar las versiones previas del modelo y documentar por qué cambió cada rango.
6. Calibrar con proyectos terminados mediante backtesting: simular lo que se habría predicho con la información disponible entonces y compararlo con el resultado real.
7. Mantener resultados positivos, negativos e inconclusos; no seleccionar solo casos de éxito.
8. No presentar una probabilidad del prototipo como garantía, certificación o recomendación automática de financiación.

---

## 12. Actualización automática y recomendaciones durante el proyecto

### Conectores disponibles en la versión 1.3

La sección **Conectores de fuentes públicas** de la interfaz consulta datos cuando la persona lo solicita o activa la casilla de actualización automática. Las peticiones se ejecutan desde el navegador; la preferencia de actualización y la caché de datos públicos se almacenan localmente. Con la opción activa, se consulta al abrir la app y como máximo una vez cada 24 horas. La frecuencia no convierte datos anuales en datos diarios: la interfaz debe mostrar el periodo de referencia devuelto por cada fuente.

Conectores implementados:

- **Eustat — población:** API PxWeb, tabla `PX_010154_cepv1_ep06b.px`, serie de población por municipio, grupos de edad y sexo. Busca la localidad introducida dentro de los ámbitos que ofrece la tabla.
- **Eustat — empleo:** API PxWeb, tabla `PX_050407_cempa_empa_po31.px`, tasa de ocupación de la población de 16 y más años, con periodo y desglose territorial. Es contexto laboral, no efecto del proyecto.
- **Eustat — vivienda:** API PxWeb, tabla `PX_122404_cemv_viv01a.px`, stock de viviendas por ámbito y tipo. No es precio de alquiler, oferta disponible ni impacto de una intervención.
- **Open-Meteo — clima reciente:** geocodificación de la localidad y resumen de temperatura media y precipitación de los últimos 12 meses. Utiliza reanálisis/modelo histórico, no observaciones directas de una estación AEMET; el periodo reciente puede revisarse cuando el proveedor publique nuevos datos.

En geografía no vasca, Eustat no aporta una serie equivalente y la app lo indica en vez de sustituirla por un dato de otro territorio. La sección de catálogo sigue disponible como guía para otros territorios y conectores futuros. Si la localidad es ambigua, la geocodificación o el emparejamiento municipal puede fallar; hay que confirmar que el ámbito devuelto es el previsto.

**Estos datos son de contexto y no se introducen en el cálculo Monte Carlo ni cambian variables, supuestos o decisiones del proyecto.** Las actualizaciones solo refrescan las tarjetas visibles; la persona debe decidir si la observación es pertinente para la hipótesis y citarla.

### Radar de noticias y actualidad

La sección **Noticias que podrían afectar a tus variables** ofrece búsqueda antes de cada simulación manual, si se activa la casilla. Las recomputaciones automáticas al editar campos no consultan noticias. En cada búsqueda:

- se leen feeds oficiales del **BOE** (diario y ayudas) y avisos **AEMET** (feed territorial cuando está identificado; en otros casos, feed nacional que debe revisarse por ámbito);
- se consulta **Google News RSS** y el índice **GDELT** para encontrar artículos recientes (ventana de siete días en GDELT), con la localidad y hasta cuatro nombres de variables de mayor rango de impacto;
- se muestran título, editor, fecha, enlace y coincidencias para que una persona abra la fuente original;
- en cada resultado se puede marcar “Revisar como posible evento” o “No relevante”; estas decisiones solo se conservan en memoria durante la sesión y no entrenan el buscador;
- el asistente permite marcar por separado si se abrió la fuente original, se distinguió la fecha del hecho de la publicación, se confirmó el territorio y se comprobó la vigencia/ocurrencia; estas casillas son notas manuales, no validaciones automáticas. También permite elegir una variable relacionada y aportar probabilidad, impacto bajo/probable/alto y ventana “Desde/Hasta”;
- se comparan gráficamente tres escenarios: modelo actual, evento y evento con respuesta hipotética. La respuesta se aplica condicionalmente solo si ocurre el evento, pero no se agrega al modelo principal;
- solo al pulsar “Añadir evento provisional al modelo” se incorpora el factor de evento. Si la noticia no se verificó, permanece marcada como pendiente de validar y puede quitarse desde el mapa de factores.

Los feeds oficiales se filtran en el servidor local; Google News y GDELT reciben los términos de variable y la localidad necesarios para la consulta. El servidor no registra las rutas de búsqueda ni guarda los términos en disco. La consulta de medios está limitada para evitar exceso de peticiones; una respuesta 429 o feed caído se indica como advertencia y no bloquea la simulación.

Una coincidencia **no confirma que el hecho sea cierto, vigente, local ni relevante para el efecto modelado**. Distinguir publicación de fecha del hecho, anuncio de norma aprobada, previsión de evento ocurrido y noticia de evidencia cuantitativa. Las cifras de probabilidad e impacto del escenario son juicios introducidos por quien evalúa; la app no los infiere de titulares. Las casillas de fuente original, fecha del hecho, territorio y vigencia son anotaciones manuales y no verifican por sí solas el dato. El radar no modifica supuestos sin acción explícita. En esta versión, la búsqueda requiere ejecutar `python3 news_server.py` para disponer del agregador local; una página estática sin ese servidor puede mostrar el prototipo, pero no consultar el radar.

### Próximos conectores y ficha de cada serie

Cada serie que se quiera refrescar debería registrar:

- organismo y operación estadística;
- identificador estable de tabla/dataset o endpoint oficial;
- variable, unidad, desagregación territorial y población de referencia;
- frecuencia de publicación y fecha de última observación;
- marca provisional/definitiva, metodología, licencia y URL de metadatos;
- reglas de validación (campos, unidades, valores faltantes, cambios de clasificación);
- fecha de descarga, versión y copia del dato anterior para poder reproducir resultados.

Los conectores futuros deberían actualizar según el calendario real de cada fuente, no con una frecuencia genérica: una serie anual no gana fiabilidad por consultarla todos los días. Si no hay API estable, se ofrecerá un aviso de nueva publicación y revisión/importación controlada en vez de fingir una descarga automática.

### Ciclo de ajustes del proyecto

1. Registrar periódicamente el valor observado del indicador y su incertidumbre.
2. Comparar el dato real con la trayectoria objetivo y con el rango previsto P10–P90.
3. Marcar hipótesis como compatibles, inconclusas o no respaldadas; conservar el historial de cambios.
4. Identificar, con el análisis de sensibilidad, qué factores contribuyen más a la brecha.
5. Distinguir factores **controlables por el equipo** de factores externos que solo se pueden vigilar.
6. Proponer acciones concretas con mecanismo, evidencia, efecto esperado, incertidumbre, esfuerzo, riesgos y responsable.
7. Solicitar aprobación humana antes de cambiar el plan, los rangos o el umbral de éxito; después medir si la acción funcionó.

Las recomendaciones no deberían salir únicamente de que una variable sea sensible. Para sugerir una acción también se necesita evidencia de que el equipo puede modificarla y de que la acción ha funcionado en contextos comparables. Si la información es débil, la propuesta correcta puede ser “recoger más datos” o “hacer un piloto pequeño”, no aumentar escala.

### Privacidad del sistema de actualización

Las peticiones automáticas envían una localidad/código territorial y los parámetros necesarios para consultar datos públicos; nunca incluyen el nombre del usuario, hipótesis, resultados o datos del proyecto. La caché local contiene solo respuestas públicas y preferencias del conector. La biblioteca de experiencias comparables debe ser voluntaria, agregada y anonimizante, con reglas explícitas de consentimiento y retirada.

### Paneles visuales recomendados

- frescura de cada fuente: última comprobación, último dato publicado y aviso de retraso;
- trayectoria de objetivo, valores observados y abanico de proyección P10/P50/P90;
- semáforo por hipótesis, con fuente y calidad de evidencia;
- lista futura de propuestas de ajuste pendientes de aprobación y resultados de acciones anteriores; (todavía no implementada)
- comparación con proyectos similares, mostrando diferencias de población, escala, territorio y calidad del diseño.

## 13. Limitaciones conocidas del prototipo

- Los impactos de las plantillas están etiquetados en la interfaz como «PLANTILLA · HIPÓTESIS»: son valores de demostración, no estimaciones validadas ni evidencia para una probabilidad real. Cambiarlos por datos contextuales no los vuelve causales; hay que justificar por separado el mecanismo y el tamaño del efecto sobre el indicador.
- La app usa un modo automático: porcentajes relativos cuando la línea base es positiva y cambios absolutos cuando es cero. Los rangos no se convierten al cambiar de modo y requieren revisión; el modelo sigue limitado a un indicador único.
- Por defecto se supone independencia; los escenarios conjuntos permiten introducir dependencias por paquetes de supuestos, pero no estiman correlaciones numéricas ni sustituyen datos.
- No se ajustan automáticamente efectos por duración, territorio, población o calidad de evidencia.
- El evento admite una ventana de meses y probabilidad de ocurrencia en ella; el momento se asume uniforme y no se modelan recurrencia, duración del evento ni correlación entre eventos.
- El retraso del proyecto se sortea aparte de los escenarios conjuntos y solo afecta a factores continuos marcados por la persona usuaria. El resultado final supone pérdida lineal del tiempo de efecto y no incluye recuperación acelerada, hitos de recuperación ni retrasos condicionales al contexto.
- El comparador observado usa el margen que introduce el usuario; no estima significación ni causalidad.
- Las experiencias de otros proyectos todavía no forman una base de datos incorporada.
- El prototipo no sincroniza con servidores ni guarda automáticamente. Si se elige guardar localmente, hay una sola copia opcional en `localStorage` de ese navegador; exportar/importar JSON queda bajo control del usuario y no cifra el archivo.

Estas limitaciones deben mostrarse junto a cualquier resultado hasta que las funciones correspondientes estén implementadas y validadas.

---

## Glosario breve

- **Hipótesis:** afirmación comprobable sobre cómo una variable puede influir en un resultado.
- **Línea base:** nivel de partida del indicador.
- **Umbral:** valor mínimo elegido para considerar que se alcanza el objetivo.
- **Monte Carlo:** repetición de cálculos con valores inciertos sorteados para explorar una distribución de resultados.
- **P10 / P50 / P90:** percentiles de la distribución simulada.
- **Sensibilidad:** cuánto cambia el resultado al modificar una variable.
- **Backtesting:** comprobar el modelo usando proyectos pasados como si todavía no se conociera su resultado.
- **Impacto observado:** efecto estimado con los datos recogidos; no es automáticamente causal.
