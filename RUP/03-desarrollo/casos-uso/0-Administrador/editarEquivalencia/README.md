# Davidario > editarEquivalencia > Desarrollo

> |[🏠️](/RUP/README.md)|[ 📊](/images/00-requisitos/01-casos-de-uso/2-DiagramaDeContexto/0-Administrador/DiagramaDeContextoAdministradorDatosReales.svg)|[Detalle](/RUP/00-requisitos/01-casos-de-uso/5-Prototipo/0-Administrador/editarEquivalencia/editarEquivalencia.md)|[🔍 Análisis](/RUP/01-analisis/casos-uso/0-Administrador/editarEquivalencia/README.md)|[📂 Diseño](/RUP/02-diseño/casos-uso/0-Administrador/editarEquivalencia/README.md)|**Desarrollo**|Pruebas|
> |-|-|-|-|-|-|-|

- **Backend:** [equivalencias.controller.ts](/src/backend/src/modules/equivalencias/equivalencias.controller.ts) · [equivalencias.service.ts](/src/backend/src/modules/equivalencias/equivalencias.service.ts) · [actualizar-equivalencia.dto.ts](/src/backend/src/modules/equivalencias/dto/actualizar-equivalencia.dto.ts)
- **Frontend:** [EditarEquivalenciaView.tsx](/src/frontend/src/features/admin/equivalencias/EditarEquivalenciaView.tsx) · [FormularioEquivalencia.tsx](/src/frontend/src/features/admin/equivalencias/FormularioEquivalencia.tsx) · [equivalencias.service.ts](/src/frontend/src/services/equivalencias.service.ts)

## Descripción

Modificación del nombre y de las asignaturas de un grupo, por ejemplo cuando una asignatura se activa o desactiva en un curso.

## Estado

✅ **Completado** - Entrega 3

## Endpoints

|Método y ruta|Función|Respuestas|
|-|-|-|
|`GET /equivalencias/:id`|Grupo con sus asignaturas.|200, 404|
|`GET /equivalencias/asignaturas`|Asignaturas que se pueden elegir.|200|
|`PATCH /equivalencias/:id`|Cambia el nombre, las asignaturas o ambos.|200, 400, 404, 409|

## Flujo de ejecución

1. El Administrador pulsa **Editar** en un grupo y se abre `/admin/equivalencias/editar/:id`.
2. Cambia el nombre, o añade y quita asignaturas.
3. **Guardar y salir** vuelve al listado; **Guardar y continuar** permanece en la edición.
4. **Cancelar** descarta los cambios, previa confirmación.

## Notas de implementación

- **`asignaturaIds` es la lista completa** del grupo: las que faltan dejan de pertenecer a él.
- **Mismas reglas que al crear**: `ActualizarEquivalenciaDto` hereda de `CrearEquivalenciaDto` y solo valida los campos enviados.
- **Una transacción**: si una asignatura no se puede añadir, no se guarda ningún cambio.

## Verificación

Probado el 26/12/2026 en una base de datos temporal con datos ficticios, a través de la API y de las pantallas en Chrome.
