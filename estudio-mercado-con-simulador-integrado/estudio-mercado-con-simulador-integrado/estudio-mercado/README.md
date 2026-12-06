# Estudio de mercado y necesidades

Módulo independiente y local para preparar investigaciones antes de lanzar productos, servicios o proyectos sociales/públicos. Se ha creado como complemento del **Explorador de escenarios e hipótesis** y queda separado para facilitar una integración futura.

## Abrirlo

Con el servidor local del Explorador activo:

- Estudio: `http://localhost:8002/estudio-mercado/`
- Explorador existente: `http://localhost:8002/`

También se puede servir esta carpeta con un servidor HTTP estático; abrir el HTML como `file://` puede limitar algunas funciones del navegador.

## Qué permite hacer

- Abrir desde el inicio el **Explorador de escenarios e hipótesis** en la misma pestaña cuando el estudio está dentro del proyecto completo; se puede volver al estudio con Atrás del navegador. Si se abre una copia aislada, la página avisa y no deja enlaces rotos. El simulador se mantiene independiente y no recibe automáticamente los datos del estudio.
- Delimitar grupo, territorio, problema y decisión; guardar emplazamiento del servicio por separado del territorio de estudio.
- Anotar un objetivo general y, si se desea, varios objetivos concretos con acciones para intentar lograrlos; el bloque es visible al inicio y se puede ampliar.
- Empezar con un DAFO breve: un punto inicial por cuadrante, prioridad elegida por la persona y opción de añadir o eliminar puntos. La prioridad organiza la conversación; no es una puntuación ni altera las estimaciones.
- Registrar si el transporte es esencial, importante, secundario, no relevante o aún no evaluado; anotar modos, tiempo, horarios, accesibilidad y fuente. El transporte no tiene un peso automático: solo puede informar el supuesto de alcance si es pertinente y está fundamentado.
- Estimar demanda alcanzable con rangos explícitos de población, necesidad, alcance y uso.
- Registrar alternativas existentes y evidencia con fuente, muestra, fecha y limitaciones.
- Organizar entrevistas, encuestas y pruebas de comportamiento; las metas de muestra y notas de planificación quedan como detalles opcionales.
- Documentar una recomendación humana, sin puntuación ni «go/no-go» automático.
- Guardar/restaurar localmente, importar/exportar JSON y generar una copia imprimible/PDF.

No consulta servicios externos ni envía datos automáticamente. La estimación no es una previsión ni garantiza resultados; los recuentos de muestra son organizativos, no umbrales universales. Los JSON exportados no están cifrados.

## Comprobación reciente

Se probaron en Chromium el resumen al cambiar el tipo de evidencia, la estructura de las tres tarjetas de trabajo de campo, que los avisos no oculten otros recuentos, los campos numéricos vacíos, la reapertura de secciones con datos al recuperar/importar, la impresión con los detalles visibles, los diálogos propios (sin `confirm()`), el aviso al salir con cambios sin guardar, la legibilidad en móvil y el enlace al simulador en el proyecto integrado y en una copia aislada. También se comprobó el cálculo de ejemplo (1 / 7 / 25 personas), el DAFO y los objetivos. No aparecieron errores de JavaScript. Los objetivos se muestran al inicio; los detalles secundarios empiezan plegados. No se ha hecho una validación con personas usuarias.

La cuenta usa población × porcentaje con necesidad × porcentaje alcanzable × porcentaje de uso. Son escenarios basados en los supuestos introducidos, no una predicción.
