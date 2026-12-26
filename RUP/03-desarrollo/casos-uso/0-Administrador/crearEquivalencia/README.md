# Davidario > crearEquivalencia > Desarrollo

> |[🏠️](/RUP/README.md)|[ 📊](/images/00-requisitos/01-casos-de-uso/2-DiagramaDeContexto/0-Administrador/DiagramaDeContextoAdministradorDatosReales.svg)|[Detalle](/RUP/00-requisitos/01-casos-de-uso/5-Prototipo/0-Administrador/crearEquivalencia/crearEquivalencia.md)|[🔍 Análisis](/RUP/01-analisis/casos-uso/0-Administrador/crearEquivalencia/README.md)|[📂 Diseño](/RUP/02-diseño/casos-uso/0-Administrador/crearEquivalencia/README.md)|**Desarrollo**|Pruebas|
> |-|-|-|-|-|-|-|

- **Backend:** [equivalencias.controller.ts](/src/backend/src/modules/equivalencias/equivalencias.controller.ts) · [equivalencias.service.ts](/src/backend/src/modules/equivalencias/equivalencias.service.ts) · [crear-equivalencia.dto.ts](/src/backend/src/modules/equivalencias/dto/crear-equivalencia.dto.ts)
- **Frontend:** [CrearEquivalenciaView.tsx](/src/frontend/src/features/admin/equivalencias/CrearEquivalenciaView.tsx) · [FormularioEquivalencia.tsx](/src/frontend/src/features/admin/equivalencias/FormularioEquivalencia.tsx) · [equivalencias.service.ts](/src/frontend/src/services/equivalencias.service.ts)

## Descripción

Creación manual de un grupo de equivalencia con un nombre y al menos dos asignaturas que no pertenezcan a otro grupo.

## Estado

✅ **Completado** - Entrega 3

## Endpoints

|Método y ruta|Función|Respuestas|
|-|-|-|
|`GET /equivalencias/asignaturas`|Asignaturas con sus titulaciones y el grupo al que pertenecen.|200|
|`POST /equivalencias`|Crea el grupo. Cuerpo: `{ nombre, asignaturaIds }`.|201, 400, 409|

## Flujo de ejecución

1. El Administrador pulsa **Crear nuevo** en el listado y se abre `/admin/equivalencias/crear`.
2. Escribe el nombre, busca las asignaturas y las añade.
3. Al pulsar **Crear**, el sistema valida los datos y guarda el grupo.
4. Se abre la edición del grupo creado. **Cancelar** vuelve al listado.

## Notas de implementación

- **Una asignatura pertenece como mucho a un grupo.** La condición va en el propio `UPDATE`, dentro de una transacción: dos altas simultáneas no pueden quedarse con la misma asignatura.
- **Error explicable**: el `409 Conflict` indica qué asignaturas están ocupadas y en qué grupo.
- **Destino**: al crear se pasa a `EQUIVALENCIA_ABIERTA`, según el diagrama de contexto.

## Verificación

Probado el 26/12/2026 en una base de datos temporal con datos ficticios, a través de la API y de las pantallas en Chrome.
