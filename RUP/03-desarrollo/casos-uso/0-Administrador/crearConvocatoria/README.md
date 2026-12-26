# Davidario > crearConvocatoria > Desarrollo

> |[🏠️](/RUP/README.md)|[ 📊](/images/00-requisitos/01-casos-de-uso/2-DiagramaDeContexto/0-Administrador/DiagramaDeContextoAdministradorDatosReales.svg)|[Detalle](/RUP/00-requisitos/01-casos-de-uso/5-Prototipo/0-Administrador/crearConvocatoria/crearConvocatoria.md)|[🔍 Análisis](/RUP/01-analisis/casos-uso/0-Administrador/crearConvocatoria/README.md)|[📂 Diseño](/RUP/02-diseño/casos-uso/0-Administrador/crearConvocatoria/README.md)|**Desarrollo**|Pruebas|
> |-|-|-|-|-|-|-|

- **Backend:** [convocatorias.controller.ts](/src/backend/src/modules/convocatorias/convocatorias.controller.ts) · [convocatorias.service.ts](/src/backend/src/modules/convocatorias/convocatorias.service.ts) · [crear-convocatoria.dto.ts](/src/backend/src/modules/convocatorias/dto/crear-convocatoria.dto.ts)
- **Frontend:** [CrearConvocatoriaView.tsx](/src/frontend/src/features/admin/convocatorias/CrearConvocatoriaView.tsx) · [FormularioConvocatoria.tsx](/src/frontend/src/features/admin/convocatorias/FormularioConvocatoria.tsx) · [convocatorias.service.ts](/src/frontend/src/services/convocatorias.service.ts)

## Descripción

Alta de una convocatoria con los parámetros que necesita la generación del calendario: fechas, semestre, franjas, festivos y ventanas por curso.

## Estado

✅ **Completado** - Entrega 3

## Endpoints

|Método y ruta|Función|Respuestas|
|-|-|-|
|`POST /convocatorias`|Crea la convocatoria con sus franjas y ventanas.|201, 400, 409|

## Flujo de ejecución

1. El Administrador pulsa **Crear nueva** en el listado y se abre `/admin/convocatorias/crear`.
2. Introduce el curso académico, el semestre y las fechas, y ajusta franjas, festivos y ventanas.
3. Al pulsar **Crear**, el sistema valida los datos y guarda la convocatoria.
4. Se abre la edición de la convocatoria creada. **Cancelar** vuelve al listado.

## Notas de implementación

- **Validación en dos niveles**: el DTO comprueba el formato de cada campo y `validar()`, las reglas entre campos: fin posterior al inicio, fechas dentro del curso académico, y festivos y ventanas dentro de la convocatoria.
- **Una convocatoria por curso académico y semestre**: la garantiza la clave única de la base de datos, también con altas simultáneas.
- **Sin fechas solapadas**: dos convocatorias no pueden coincidir en el tiempo. Si ocurre, se responde 409 indicando con cuál coincide.
- **El curso académico se crea la primera vez que se usa**, sin una pantalla propia.
- **Destino**: al crear se pasa a `CONVOCATORIA_ABIERTA`, según el diagrama de contexto.

## Verificación

Probado el 26/12/2026 en una base de datos temporal con datos ficticios, a través de la API y de las pantallas en Chrome.
