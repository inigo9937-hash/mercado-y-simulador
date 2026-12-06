# Explorador de escenarios e hipótesis

Herramienta local para explorar escenarios Monte Carlo y registrar hipótesis sobre un indicador de proyecto. No es una predicción validada ni una evaluación causal.

## Ejecutar

Requiere Python 3 y usa únicamente su biblioteca estándar para el servidor local.

```bash
python3 news_server.py
```

Abre `http://localhost:8002/`. El prototipo funciona localmente; las consultas de actualidad son opcionales y están desactivadas por defecto. Las consultas de datos estadísticos también pueden activarse aparte desde la interfaz.

## Contenido del paquete

- `index.html`, `app.js` y hojas CSS: interfaz, simulación y estilos.
- `connectors.js`: consultas estadísticas contextuales opcionales.
- `news.js`, `news_server.py` y `news.css`: búsqueda de noticias bajo demanda.
- `manual_simulador.md`: metodología, supuestos, fuentes y limitaciones.

## Supuestos y privacidad

Las plantillas se etiquetan como valores demostrativos; sus rangos y probabilidades no son evidencia ni probabilidades reales. Los datos de contexto no se convierten automáticamente en impactos causales.

No requiere cuenta. Guardar en el navegador y exportar/importar JSON son acciones explícitas y locales. No hay sincronización de sesiones. Los JSON exportados no están cifrados: guárdalos y compártelos con cuidado. Si se activa la búsqueda de noticias, se envían localidad y nombres de variables a servicios externos; nunca se envían los rangos numéricos ni el resultado.

## Validación de interfaz

Prueba de navegador automatizada en Chromium: navegación entre los dos menús, cambio de plantilla, alta de medición, guardado/restauración local, exportación/importación JSON y cálculo de resultado. Sin errores JavaScript en el flujo probado.
