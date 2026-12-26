# Davidario > importarEquivalencias > Desarrollo

> |[🏠️](/RUP/README.md)|[ 📊](/images/00-requisitos/01-casos-de-uso/2-DiagramaDeContexto/0-Administrador/DiagramaDeContextoAdministradorDatosReales.svg)|[Detalle](/RUP/00-requisitos/01-casos-de-uso/5-Prototipo/0-Administrador/importarEquivalencias/importarEquivalencias.md)|[🔍 Análisis](/RUP/01-analisis/casos-uso/0-Administrador/importarEquivalencias/README.md)|[📂 Diseño](/RUP/02-diseño/casos-uso/0-Administrador/importarEquivalencias/README.md)|**Desarrollo**|Pruebas|
> |-|-|-|-|-|-|-|

- **Backend:** [importacion.controller.ts](/src/backend/src/modules/importacion/importacion.controller.ts) · [importacion.service.ts](/src/backend/src/modules/importacion/importacion.service.ts) · [equivalencias.importador.ts](/src/backend/src/modules/importacion/importadores/equivalencias.importador.ts)
- **Frontend:** [ImportarEquivalenciasView.tsx](/src/frontend/src/features/admin/equivalencias/ImportarEquivalenciasView.tsx) · [ImportarDatos.tsx](/src/frontend/src/features/admin/importacion/ImportarDatos.tsx) · [VistaPrevia.tsx](/src/frontend/src/features/admin/importacion/VistaPrevia.tsx) · [importacion.service.ts](/src/frontend/src/services/importacion.service.ts)

## Descripción

Carga de los grupos de equivalencia desde un fichero Excel, CSV o de texto, con una vista previa de lo que se va a guardar.

## Estado

✅ **Completado** - Entrega 3

## Endpoints

|Método y ruta|Función|Respuestas|
|-|-|-|
|`GET /equivalencias/importar/formato`|Columnas admitidas, con su descripción y un ejemplo.|200|
|`POST /equivalencias/importar/previsualizar`|Analiza el fichero sin guardar nada.|200, 400, 413|
|`POST /equivalencias/importar/confirmar`|Repite el análisis y guarda los grupos nuevos y actualizados.|200, 400, 409, 413|

## Flujo de ejecución

1. El Administrador pulsa **Importar equivalencias** en el listado y se abre `/admin/equivalencias/importar`.
2. Elige un fichero o pega el texto, y pulsa **Revisar datos**.
3. El sistema muestra los grupos nuevos, los que cambian y los errores, sin guardar nada.
4. Al pulsar **Importar** y confirmar, guarda los grupos correctos y vuelve al listado.
5. **Cancelar** vuelve al listado sin cambios.

## Notas de implementación

- **Una fila por asignatura**, con el nombre de su grupo repetido. La asignatura se identifica por su código o, si falta, por su nombre normalizado (RP-19), incluidos los que recibe en cada titulación.
- **Un grupo con algún error no se guarda**, porque un grupo incompleto juntaría mal los exámenes. Los demás sí se importan.
- **Importar solo añade**: las asignaturas de un grupo que no figuran en el fichero se conservan. Para quitarlas está `editarEquivalencia()`.
- **Confirmación sin estado en el servidor**: el fichero se envía de nuevo con la `huella` de la vista previa. Si los datos han cambiado, se responde 409 y no se guarda nada.

## Verificación

Probado el 26/12/2026 en una base de datos temporal con datos ficticios, a través de la API y de las pantallas en Chrome.
