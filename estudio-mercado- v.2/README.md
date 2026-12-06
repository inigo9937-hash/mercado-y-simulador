# Estudio de mercado y necesidades

Aplicación web local para preparar investigaciones antes de lanzar productos, servicios o proyectos sociales/públicos.

## Funcionalidades principales

- **01 · Tu idea**: define proyecto, tipo de iniciativa, territorio, público objetivo, problema, decisión a tomar, objetivos (general y concretos), métricas y contexto de lugar/transporte.
- **02 · DAFO**: registra fortalezas, debilidades, oportunidades y amenazas con prioridad elegida manualmente y fuente opcional.
- **03 · Demanda estimada (opcional)**: rangos bajo, central y alto con validación de orden y fuentes.
- **04 · Alternativas actuales**: qué hace la gente hoy y sus ventajas/límites.
- **05 · Evidencia**: registro de fuentes secundarias, entrevistas, encuestas y pruebas reales, sincronizado en tiempo real con el resumen final.
- **06 · Trabajo de campo**: seguimiento de conversaciones, encuestas y pruebas pequeñas.
- **07 · Decisión**: recomendación humana documentada, fecha de revisión, condiciones de cambio y resumen orientativo.
- **Persistencia local y PDF**: guardado en `localStorage` del navegador, importación/exportación en JSON (compatible con `estudio-mercado-necesidades` v1) e impresión/PDF con despliegue automático de secciones opcionales.

## Cómo ejecutarlo en local

```bash
npm install
npm run dev
```

Para generar la compilación de producción:

```bash
npm run build
```
