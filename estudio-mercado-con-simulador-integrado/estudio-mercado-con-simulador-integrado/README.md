# Estudio de mercado + Explorador de escenarios e hipótesis

Este paquete reúne las dos herramientas en una misma carpeta de proyecto, pero conserva cada aplicación por separado. La página de Estudio de mercado ofrece el enlace al Explorador de escenarios e hipótesis; los datos no se transfieren automáticamente entre ellas.

## Cómo abrir

1. Requiere Python 3.
2. Desde esta carpeta ejecuta `python3 news_server.py`.
3. Abre `http://localhost:8002/` para el Explorador o `http://localhost:8002/estudio-mercado/` para el Estudio de mercado.
4. Desde el estudio, pulsa **Abrir el Explorador**. Se abre en la misma pestaña; usa Atrás para volver. Si hay cambios sin guardar, la página avisa antes de salir.

Si el puerto 8002 ya está ocupado, detén el otro servicio o cambia `PORT` en `news_server.py`.

## Qué hace cada herramienta

- **Estudio de mercado y necesidades:** define el grupo, DAFO, objetivos opcionales, evidencia y pruebas pequeñas; las cifras son opcionales.
- **Explorador de escenarios e hipótesis:** compara escenarios condicionales a los supuestos introducidos. No predice ni garantiza el éxito.

Son herramientas de apoyo a la decisión, no predicciones validadas. El DAFO ordena ideas, no calcula probabilidades. El transporte no altera automáticamente la estimación del estudio de mercado.

## Datos y privacidad

Cada herramienta guarda y exporta su trabajo por separado. El guardado local y las copias JSON son acciones explícitas; los archivos JSON no están cifrados. El estudio de mercado no consulta fuentes externas automáticamente. En el Explorador, los conectores públicos son opcionales; la búsqueda de noticias está desactivada por defecto y, si se activa, envía el lugar y temas de búsqueda a servicios externos, no las cifras ni los resultados numéricos.

Consulta `README-explorador.md`, `manual_simulador.md` y `estudio-mercado/README.md` para instrucciones y limitaciones más detalladas.
