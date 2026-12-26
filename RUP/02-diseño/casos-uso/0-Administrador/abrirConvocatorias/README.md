<div align="right">

|[🏠️](/RUP/README.md)|[ 📊](/images/00-requisitos/01-casos-de-uso/2-DiagramaDeContexto/0-Administrador/DiagramaDeContextoAdministradorDatosReales.svg)|[Detalle](/RUP/00-requisitos/01-casos-de-uso/5-Prototipo/0-Administrador/abrirConvocatorias/abrirConvocatorias.md)|[🔍 Análisis](/RUP/01-analisis/casos-uso/0-Administrador/abrirConvocatorias/README.md)|**Diseño**|[Desarrollo](/RUP/03-desarrollo/casos-uso/0-Administrador/abrirConvocatorias/README.md)|Pruebas|
|-|-|-|-|-|-|-|

</div>

# Davidario > abrirConvocatorias > Diseño

## información del artefacto

- **Proyecto**: Davidario - Sistema de Gestión de Exámenes
- **Fase RUP**: Construcción (Entrega 3: adaptación a los datos reales)
- **Disciplina**: Diseño
- **Versión**: 1.0
- **Fecha**: 26/12/2026
- **Autor**: Alejandro Juárez

## propósito

Listado de las convocatorias de exámenes con sus fechas, franjas, número de exámenes y estado, con filtros y acceso a crear, editar y eliminar.

## diagrama de secuencia de diseño

<div align=center>

|![Diseño de Secuencia: abrirConvocatorias()](/images/02-diseño/casos-uso/0-Administrador/abrirConvocatorias/secuencia-diseño.svg)|
|-|
|[Código PlantUML](/modelosUML/02-diseño/casos-uso/0-Administrador/abrirConvocatorias/secuencia-diseño.puml)|

</div>

## especificación de componentes

### frontend (react)

#### ConvocatoriasView (Component)
- Muestra cada convocatoria y su estado: sin generar, generada o confirmada.
- Filtra por curso académico y semestre.

#### useConvocatorias (Hook)
- Carga las convocatorias y expone `convocatorias`, `loading` y `error`.

### backend (nestjs)

|Método y ruta|Función|Respuestas|
|-|-|-|
|`GET /convocatorias`|Convocatorias, de la más reciente a la más antigua.|200|

Todas las rutas exigen el rol `Admin` (`JwtRolesGuard`).

### decisiones de diseño

- **El filtro se aplica en el cliente**: hay pocas convocatorias (dos por curso académico) y ya están cargadas.
- **Las fechas viajan como texto `AAAA-MM-DD`**, para que la zona horaria no cambie el día.

## trazabilidad con análisis

|Análisis|Diseño|
|-|-|
|`AbrirConvocatoriasView`|`ConvocatoriasView`|
|`ConvocatoriasController`|`ConvocatoriasController` + `ConvocatoriasService`|
|`ConvocatoriaRepository`|`PrismaService` (`convocatoria`)|
|`filtrarConvocatorias()`|Filtro en el cliente|

## referencias

- [Análisis: abrirConvocatorias()](/RUP/01-analisis/casos-uso/0-Administrador/abrirConvocatorias/README.md)
- [Arquitectura y secuencias de los datos reales](/RUP/02-diseño/arquitectura-datos-reales/README.md)
- [Modelo de datos adaptado](/RUP/02-diseño/modelo-de-datos-reales/README.md)
- [Reglas de planificación](/RUP/00-requisitos/05-reglas-de-planificacion/README.md) (RP-01 a RP-04 y RP-13)
