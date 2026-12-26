# Davidario > eliminarConvocatoria > Desarrollo

> |[🏠️](/RUP/README.md)|[ 📊](/images/00-requisitos/01-casos-de-uso/2-DiagramaDeContexto/0-Administrador/DiagramaDeContextoAdministradorDatosReales.svg)|[Detalle](/RUP/00-requisitos/01-casos-de-uso/5-Prototipo/0-Administrador/eliminarConvocatoria/eliminarConvocatoria.md)|[🔍 Análisis](/RUP/01-analisis/casos-uso/0-Administrador/eliminarConvocatoria/README.md)|[📂 Diseño](/RUP/02-diseño/casos-uso/0-Administrador/eliminarConvocatoria/README.md)|**Desarrollo**|Pruebas|
> |-|-|-|-|-|-|-|

- **Backend:** [convocatorias.controller.ts](/src/backend/src/modules/convocatorias/convocatorias.controller.ts) · [convocatorias.service.ts](/src/backend/src/modules/convocatorias/convocatorias.service.ts)
- **Frontend:** [EliminarConvocatoriaView.tsx](/src/frontend/src/features/admin/convocatorias/EliminarConvocatoriaView.tsx) · [convocatorias.service.ts](/src/frontend/src/services/convocatorias.service.ts)

## Descripción

Eliminación de una o varias convocatorias, junto con los exámenes que planifican. Una convocatoria confirmada no se puede eliminar.

## Estado

✅ **Completado** - Entrega 3

## Endpoints

|Método y ruta|Función|Respuestas|
|-|-|-|
|`DELETE /convocatorias/:id`|Elimina la convocatoria y sus exámenes.|204, 404, 409|

## Flujo de ejecución

1. El Administrador selecciona una o varias convocatorias y pulsa **Eliminar seleccionada**.
2. El sistema las muestra en `/admin/convocatorias/eliminar` con su número de exámenes.
3. Al confirmar, las elimina y vuelve al listado (`<<include>> abrirConvocatorias()`).
4. **Cancelar** vuelve al listado sin cambios.

## Notas de implementación

- **Una sola operación**: el estado se comprueba en el propio `DELETE`, por lo que no se puede eliminar una convocatoria que se confirme en ese momento.
- **Los exámenes se eliminan con ella** (`onDelete: Cascade`), porque es una composición.
- **Exámenes sin convocatoria**: los que crea la pantalla actual de exámenes todavía no se asocian a una convocatoria y no se ven afectados, hasta que se adapte `crearExamen()`.

## Verificación

Probado el 26/12/2026 en una base de datos temporal con datos ficticios, a través de la API y de las pantallas en Chrome.
