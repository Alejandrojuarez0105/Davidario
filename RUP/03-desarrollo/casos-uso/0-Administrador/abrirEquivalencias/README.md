# Davidario > abrirEquivalencias > Desarrollo

> |[🏠️](/RUP/README.md)|[ 📊](/images/00-requisitos/01-casos-de-uso/2-DiagramaDeContexto/0-Administrador/DiagramaDeContextoAdministradorDatosReales.svg)|[Detalle](/RUP/00-requisitos/01-casos-de-uso/5-Prototipo/0-Administrador/abrirEquivalencias/abrirEquivalencias.md)|[🔍 Análisis](/RUP/01-analisis/casos-uso/0-Administrador/abrirEquivalencias/README.md)|[📂 Diseño](/RUP/02-diseño/casos-uso/0-Administrador/abrirEquivalencias/README.md)|**Desarrollo**|Pruebas|
> |-|-|-|-|-|-|-|

- **Backend:** [equivalencias.controller.ts](/src/backend/src/modules/equivalencias/equivalencias.controller.ts) · [equivalencias.service.ts](/src/backend/src/modules/equivalencias/equivalencias.service.ts)
- **Frontend:** [EquivalenciasView.tsx](/src/frontend/src/features/admin/equivalencias/EquivalenciasView.tsx) · [useEquivalencias.ts](/src/frontend/src/hooks/useEquivalencias.ts) · [equivalencias.service.ts](/src/frontend/src/services/equivalencias.service.ts)

## Descripción

Listado de los grupos de equivalencia con sus asignaturas, búsqueda por asignatura y acceso a crear, editar y eliminar.

## Estado

✅ **Completado** - Entrega 3

## Endpoints

|Método y ruta|Función|Respuestas|
|-|-|-|
|`GET /equivalencias`|Grupos ordenados por nombre, con sus asignaturas.|200|

## Flujo de ejecución

1. El Administrador pulsa **Equivalencias** en el panel y se abre `/admin/equivalencias`.
2. El sistema muestra los grupos con sus asignaturas.
3. El Administrador puede filtrar, crear, editar o seleccionar grupos para eliminarlos.
4. **Salir** vuelve al panel (`completarGestion()`).

## Notas de implementación

- **La búsqueda se hace en el cliente**, como en el resto de listados: hay pocos grupos y ya están cargados.
- **Titulaciones**: salen del plan de estudios. Si una asignatura aún no tiene plan (fase 1 de la migración), se usa su grado.
- **`importarEquivalencias()`** se incorporará con el bloque de importación; hasta entonces, el listado no muestra ese botón.

## Verificación

Probado el 26/12/2026 en una base de datos temporal con datos ficticios, a través de la API y de las pantallas en Chrome.
