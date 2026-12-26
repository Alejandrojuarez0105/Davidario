<div align="right">

|[🏠️](/RUP/README.md)|[ 📊](/images/00-requisitos/01-casos-de-uso/2-DiagramaDeContexto/0-Administrador/DiagramaDeContextoAdministradorDatosReales.svg)|[Detalle](/RUP/00-requisitos/01-casos-de-uso/5-Prototipo/0-Administrador/editarConvocatoria/editarConvocatoria.md)|[🔍 Análisis](/RUP/01-analisis/casos-uso/0-Administrador/editarConvocatoria/README.md)|**Diseño**|[Desarrollo](/RUP/03-desarrollo/casos-uso/0-Administrador/editarConvocatoria/README.md)|Pruebas|
|-|-|-|-|-|-|-|

</div>

# Davidario > editarConvocatoria > Diseño

## información del artefacto

- **Proyecto**: Davidario - Sistema de Gestión de Exámenes
- **Fase RUP**: Construcción (Entrega 3: adaptación a los datos reales)
- **Disciplina**: Diseño
- **Versión**: 1.0
- **Fecha**: 26/12/2026
- **Autor**: Alejandro Juárez

## propósito

Modificación de las fechas, franjas, festivos y ventanas de una convocatoria, con aviso si ya tiene un calendario generado.

## diagrama de secuencia de diseño

<div align=center>

|![Diseño de Secuencia: editarConvocatoria()](/images/02-diseño/casos-uso/0-Administrador/editarConvocatoria/secuencia-diseño.svg)|
|-|
|[Código PlantUML](/modelosUML/02-diseño/casos-uso/0-Administrador/editarConvocatoria/secuencia-diseño.puml)|

</div>

## especificación de componentes

### frontend (react)

#### EditarConvocatoriaView (Component)
- Carga la convocatoria y detecta si hay cambios.
- Si ya tiene calendario, lo advierte y pide confirmación al guardar.
- Permite guardar y salir, o guardar y seguir editando.

#### FormularioConvocatoria (Component)
- Formulario común de creación y edición: datos generales, franjas, festivos y ventanas de curso.

### backend (nestjs)

|Método y ruta|Función|Respuestas|
|-|-|-|
|`GET /convocatorias/:id`|Convocatoria con sus franjas y ventanas.|200, 404|
|`PATCH /convocatorias/:id`|Cambia los campos enviados. Las listas sustituyen a las guardadas.|200, 400, 404, 409|

Todas las rutas exigen el rol `Admin` (`JwtRolesGuard`).

### decisiones de diseño

- **Calendario pendiente de regenerar**: al guardar cambios, la convocatoria vuelve al estado `BORRADOR`. Los exámenes se conservan hasta la siguiente generación.
- **Sin fechas solapadas**: tampoco al editar puede coincidir con otra convocatoria (409).
- **Se valida el resultado completo**: los campos enviados se combinan con los guardados. Por ejemplo, no se puede acortar el periodo si deja fuera un festivo.
- **Bloqueo de la fila** durante la edición, para que dos cambios simultáneos no mezclen sus franjas o ventanas.

## trazabilidad con análisis

|Análisis|Diseño|
|-|-|
|`EditarConvocatoriaView`|`EditarConvocatoriaView` + `FormularioConvocatoria`|
|`ConvocatoriaController`|`ConvocatoriasController` + `ConvocatoriasService`|
|`buscarPorId()`|`obtener()`|
|Marca de pendiente de regenerar|`estado = BORRADOR`|

## referencias

- [Análisis: editarConvocatoria()](/RUP/01-analisis/casos-uso/0-Administrador/editarConvocatoria/README.md)
- [Arquitectura y secuencias de los datos reales](/RUP/02-diseño/arquitectura-datos-reales/README.md)
- [Modelo de datos adaptado](/RUP/02-diseño/modelo-de-datos-reales/README.md)
- [Reglas de planificación](/RUP/00-requisitos/05-reglas-de-planificacion/README.md) (RP-01 a RP-04 y RP-13)
