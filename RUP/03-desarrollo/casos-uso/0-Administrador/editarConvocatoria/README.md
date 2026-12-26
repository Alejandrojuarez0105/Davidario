# Davidario > editarConvocatoria > Desarrollo

> |[🏠️](/RUP/README.md)|[ 📊](/images/00-requisitos/01-casos-de-uso/2-DiagramaDeContexto/0-Administrador/DiagramaDeContextoAdministradorDatosReales.svg)|[Detalle](/RUP/00-requisitos/01-casos-de-uso/5-Prototipo/0-Administrador/editarConvocatoria/editarConvocatoria.md)|[🔍 Análisis](/RUP/01-analisis/casos-uso/0-Administrador/editarConvocatoria/README.md)|[📂 Diseño](/RUP/02-diseño/casos-uso/0-Administrador/editarConvocatoria/README.md)|**Desarrollo**|Pruebas|
> |-|-|-|-|-|-|-|

- **Backend:** [convocatorias.controller.ts](/src/backend/src/modules/convocatorias/convocatorias.controller.ts) · [convocatorias.service.ts](/src/backend/src/modules/convocatorias/convocatorias.service.ts) · [actualizar-convocatoria.dto.ts](/src/backend/src/modules/convocatorias/dto/actualizar-convocatoria.dto.ts)
- **Frontend:** [EditarConvocatoriaView.tsx](/src/frontend/src/features/admin/convocatorias/EditarConvocatoriaView.tsx) · [FormularioConvocatoria.tsx](/src/frontend/src/features/admin/convocatorias/FormularioConvocatoria.tsx) · [convocatorias.service.ts](/src/frontend/src/services/convocatorias.service.ts)

## Descripción

Modificación de las fechas, franjas, festivos y ventanas de una convocatoria, con aviso si ya tiene un calendario generado.

## Estado

✅ **Completado** - Entrega 3

## Endpoints

|Método y ruta|Función|Respuestas|
|-|-|-|
|`GET /convocatorias/:id`|Convocatoria con sus franjas y ventanas.|200, 404|
|`PATCH /convocatorias/:id`|Cambia los campos enviados. Las listas sustituyen a las guardadas.|200, 400, 404, 409|

## Flujo de ejecución

1. El Administrador pulsa **Editar** en una convocatoria y se abre `/admin/convocatorias/editar/:id`.
2. Cambia los datos necesarios.
3. **Guardar y salir** vuelve al listado; **Guardar y continuar** permanece en la edición.
4. **Cancelar** descarta los cambios, previa confirmación.

## Notas de implementación

- **Calendario pendiente de regenerar**: al guardar cambios, la convocatoria vuelve al estado `BORRADOR`. Los exámenes se conservan hasta la siguiente generación.
- **Sin fechas solapadas**: tampoco al editar puede coincidir con otra convocatoria (409).
- **Se valida el resultado completo**: los campos enviados se combinan con los guardados. Por ejemplo, no se puede acortar el periodo si deja fuera un festivo.
- **Bloqueo de la fila** durante la edición, para que dos cambios simultáneos no mezclen sus franjas o ventanas.

## Verificación

Probado el 26/12/2026 en una base de datos temporal con datos ficticios, a través de la API y de las pantallas en Chrome.
