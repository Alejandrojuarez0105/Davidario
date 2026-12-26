<div align="right">

|[🏠️](/RUP/README.md)|[ 📊](/images/00-requisitos/01-casos-de-uso/2-DiagramaDeContexto/0-Administrador/DiagramaDeContextoAdministradorDatosReales.svg)|[Detalle](/RUP/00-requisitos/01-casos-de-uso/5-Prototipo/0-Administrador/crearConvocatoria/crearConvocatoria.md)|[🔍 Análisis](/RUP/01-analisis/casos-uso/0-Administrador/crearConvocatoria/README.md)|**Diseño**|[Desarrollo](/RUP/03-desarrollo/casos-uso/0-Administrador/crearConvocatoria/README.md)|Pruebas|
|-|-|-|-|-|-|-|

</div>

# Davidario > crearConvocatoria > Diseño

## información del artefacto

- **Proyecto**: Davidario - Sistema de Gestión de Exámenes
- **Fase RUP**: Construcción (Entrega 3: adaptación a los datos reales)
- **Disciplina**: Diseño
- **Versión**: 1.0
- **Fecha**: 26/12/2026
- **Autor**: Alejandro Juárez

## propósito

Alta de una convocatoria con los parámetros que necesita la generación del calendario: fechas, semestre, franjas, festivos y ventanas por curso.

## diagrama de secuencia de diseño

<div align=center>

|![Diseño de Secuencia: crearConvocatoria()](/images/02-diseño/casos-uso/0-Administrador/crearConvocatoria/secuencia-diseño.svg)|
|-|
|[Código PlantUML](/modelosUML/02-diseño/casos-uso/0-Administrador/crearConvocatoria/secuencia-diseño.puml)|

</div>

## especificación de componentes

### frontend (react)

#### CrearConvocatoriaView (Component)
- Propone las cuatro franjas habituales (RP-03).
- Comprueba que no falten datos, crea la convocatoria y navega a su edición.
- Muestra juntos todos los errores que devuelve el servidor.

#### FormularioConvocatoria (Component)
- Formulario común de creación y edición: datos generales, franjas, festivos y ventanas de curso.

### backend (nestjs)

|Método y ruta|Función|Respuestas|
|-|-|-|
|`POST /convocatorias`|Crea la convocatoria con sus franjas y ventanas.|201, 400, 409|

Todas las rutas exigen el rol `Admin` (`JwtRolesGuard`).

### decisiones de diseño

- **Validación en dos niveles**: el DTO comprueba el formato de cada campo y `validar()`, las reglas entre campos: fin posterior al inicio, fechas dentro del curso académico, y festivos y ventanas dentro de la convocatoria.
- **Una convocatoria por curso académico y semestre**: la garantiza la clave única de la base de datos, también con altas simultáneas.
- **Sin fechas solapadas**: dos convocatorias no pueden coincidir en el tiempo. Si ocurre, se responde 409 indicando con cuál coincide.
- **El curso académico se crea la primera vez que se usa**, sin una pantalla propia.
- **Destino**: al crear se pasa a `CONVOCATORIA_ABIERTA`, según el diagrama de contexto.

## trazabilidad con análisis

|Análisis|Diseño|
|-|-|
|`CrearConvocatoriaView`|`CrearConvocatoriaView` + `FormularioConvocatoria`|
|`ConvocatoriaController`|`ConvocatoriasController` + `ConvocatoriasService`|
|`existe(cursoAcademico, semestre)`|Clave única `(cursoAcademicoId, semestre)`|
|`VentanaDeCurso`|`VentanaCurso`|

## referencias

- [Análisis: crearConvocatoria()](/RUP/01-analisis/casos-uso/0-Administrador/crearConvocatoria/README.md)
- [Arquitectura y secuencias de los datos reales](/RUP/02-diseño/arquitectura-datos-reales/README.md)
- [Modelo de datos adaptado](/RUP/02-diseño/modelo-de-datos-reales/README.md)
- [Reglas de planificación](/RUP/00-requisitos/05-reglas-de-planificacion/README.md) (RP-01 a RP-04 y RP-13)
