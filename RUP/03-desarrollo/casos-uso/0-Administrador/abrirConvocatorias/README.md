# Davidario > abrirConvocatorias > Desarrollo

> |[🏠️](/RUP/README.md)|[ 📊](/images/00-requisitos/01-casos-de-uso/2-DiagramaDeContexto/0-Administrador/DiagramaDeContextoAdministradorDatosReales.svg)|[Detalle](/RUP/00-requisitos/01-casos-de-uso/5-Prototipo/0-Administrador/abrirConvocatorias/abrirConvocatorias.md)|[🔍 Análisis](/RUP/01-analisis/casos-uso/0-Administrador/abrirConvocatorias/README.md)|[📂 Diseño](/RUP/02-diseño/casos-uso/0-Administrador/abrirConvocatorias/README.md)|**Desarrollo**|Pruebas|
> |-|-|-|-|-|-|-|

- **Backend:** [convocatorias.controller.ts](/src/backend/src/modules/convocatorias/convocatorias.controller.ts) · [convocatorias.service.ts](/src/backend/src/modules/convocatorias/convocatorias.service.ts)
- **Frontend:** [ConvocatoriasView.tsx](/src/frontend/src/features/admin/convocatorias/ConvocatoriasView.tsx) · [useConvocatorias.ts](/src/frontend/src/hooks/useConvocatorias.ts) · [convocatorias.service.ts](/src/frontend/src/services/convocatorias.service.ts)

## Descripción

Listado de las convocatorias de exámenes con sus fechas, franjas, número de exámenes y estado, con filtros y acceso a crear, editar y eliminar.

## Estado

✅ **Completado** - Entrega 3

## Endpoints

|Método y ruta|Función|Respuestas|
|-|-|-|
|`GET /convocatorias`|Convocatorias, de la más reciente a la más antigua.|200|

## Flujo de ejecución

1. El Administrador pulsa **Convocatorias** en el panel y se abre `/admin/convocatorias`.
2. El sistema muestra las convocatorias.
3. El Administrador puede filtrar, crear, editar o seleccionar convocatorias para eliminarlas.
4. **Salir** vuelve al panel (`completarGestion()`).

## Notas de implementación

- **El filtro se aplica en el cliente**: hay pocas convocatorias (dos por curso académico) y ya están cargadas.
- **Las fechas viajan como texto `AAAA-MM-DD`**, para que la zona horaria no cambie el día.

## Verificación

Probado el 26/12/2026 en una base de datos temporal con datos ficticios, a través de la API y de las pantallas en Chrome.
