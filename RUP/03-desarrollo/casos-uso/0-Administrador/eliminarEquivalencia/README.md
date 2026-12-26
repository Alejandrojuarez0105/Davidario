# Davidario > eliminarEquivalencia > Desarrollo

> |[🏠️](/RUP/README.md)|[ 📊](/images/00-requisitos/01-casos-de-uso/2-DiagramaDeContexto/0-Administrador/DiagramaDeContextoAdministradorDatosReales.svg)|[Detalle](/RUP/00-requisitos/01-casos-de-uso/5-Prototipo/0-Administrador/eliminarEquivalencia/eliminarEquivalencia.md)|[🔍 Análisis](/RUP/01-analisis/casos-uso/0-Administrador/eliminarEquivalencia/README.md)|[📂 Diseño](/RUP/02-diseño/casos-uso/0-Administrador/eliminarEquivalencia/README.md)|**Desarrollo**|Pruebas|
> |-|-|-|-|-|-|-|

- **Backend:** [equivalencias.controller.ts](/src/backend/src/modules/equivalencias/equivalencias.controller.ts) · [equivalencias.service.ts](/src/backend/src/modules/equivalencias/equivalencias.service.ts)
- **Frontend:** [EliminarEquivalenciaView.tsx](/src/frontend/src/features/admin/equivalencias/EliminarEquivalenciaView.tsx) · [equivalencias.service.ts](/src/frontend/src/services/equivalencias.service.ts)

## Descripción

Eliminación de uno o varios grupos de equivalencia. Las asignaturas se conservan y vuelven a examinarse por separado.

## Estado

✅ **Completado** - Entrega 3

## Endpoints

|Método y ruta|Función|Respuestas|
|-|-|-|
|`DELETE /equivalencias/:id`|Elimina el grupo.|204, 404|

## Flujo de ejecución

1. El Administrador selecciona uno o varios grupos y pulsa **Eliminar seleccionado**.
2. El sistema los muestra en `/admin/equivalencias/eliminar` y advierte del efecto en los exámenes.
3. Al confirmar, elimina los grupos y vuelve al listado (`<<include>> abrirEquivalencias()`).
4. **Cancelar** vuelve al listado sin cambios.

## Notas de implementación

- **Las asignaturas se conservan** (`onDelete: SetNull`), porque el grupo es una agregación.
- **Una sola confirmación**: no se borran asignaturas y el grupo se puede volver a crear, a diferencia de `eliminarGrado()`, que elimina en cascada.
- **Solo se eliminan grupos visibles**: un grupo seleccionado que la búsqueda oculta no se incluye.

## Verificación

Probado el 26/12/2026 en una base de datos temporal con datos ficticios, a través de la API y de las pantallas en Chrome.
