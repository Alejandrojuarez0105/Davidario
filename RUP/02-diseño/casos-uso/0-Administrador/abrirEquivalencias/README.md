<div align="right">

|[🏠️](/RUP/README.md)|[ 📊](/images/00-requisitos/01-casos-de-uso/2-DiagramaDeContexto/0-Administrador/DiagramaDeContextoAdministradorDatosReales.svg)|[Detalle](/RUP/00-requisitos/01-casos-de-uso/5-Prototipo/0-Administrador/abrirEquivalencias/abrirEquivalencias.md)|[🔍 Análisis](/RUP/01-analisis/casos-uso/0-Administrador/abrirEquivalencias/README.md)|**Diseño**|[Desarrollo](/RUP/03-desarrollo/casos-uso/0-Administrador/abrirEquivalencias/README.md)|Pruebas|
|-|-|-|-|-|-|-|

</div>

# Davidario > abrirEquivalencias > Diseño

## información del artefacto

- **Proyecto**: Davidario - Sistema de Gestión de Exámenes
- **Fase RUP**: Construcción (Entrega 3: adaptación a los datos reales)
- **Disciplina**: Diseño
- **Versión**: 1.0
- **Fecha**: 26/12/2026
- **Autor**: Alejandro Juárez

## propósito

Listado de los grupos de equivalencia con sus asignaturas, búsqueda por asignatura y acceso a crear, editar y eliminar.

## diagrama de secuencia de diseño

<div align=center>

|![Diseño de Secuencia: abrirEquivalencias()](/images/02-diseño/casos-uso/0-Administrador/abrirEquivalencias/secuencia-diseño.svg)|
|-|
|[Código PlantUML](/modelosUML/02-diseño/casos-uso/0-Administrador/abrirEquivalencias/secuencia-diseño.puml)|

</div>

## especificación de componentes

### frontend (react)

#### EquivalenciasView (Component)
- Muestra cada grupo con el código, el nombre y las titulaciones de sus asignaturas.
- Filtra por código o nombre de asignatura, sin distinguir acentos ni mayúsculas.
- Avisa de los grupos con menos de dos asignaturas, que pueden aparecer al eliminar una asignatura.

#### useEquivalencias (Hook)
- Carga los grupos y expone `grupos`, `loading` y `error`.

### backend (nestjs)

|Método y ruta|Función|Respuestas|
|-|-|-|
|`GET /equivalencias`|Grupos ordenados por nombre, con sus asignaturas.|200|

Todas las rutas exigen el rol `Admin` (`JwtRolesGuard`).

### decisiones de diseño

- **La búsqueda se hace en el cliente**, como en el resto de listados: hay pocos grupos y ya están cargados.
- **Titulaciones**: salen del plan de estudios. Si una asignatura aún no tiene plan (fase 1 de la migración), se usa su grado.
- **`importarEquivalencias()`** se incorporará con el bloque de importación; hasta entonces, el listado no muestra ese botón.

## trazabilidad con análisis

|Análisis|Diseño|
|-|-|
|`AbrirEquivalenciasView`|`EquivalenciasView`|
|`EquivalenciasController`|`EquivalenciasController` + `EquivalenciasService`|
|`GrupoEquivalenciaRepository`|`PrismaService` (`grupoEquivalencia`)|
|`buscarPorAsignatura()`|`coincide()` en el cliente|

## referencias

- [Análisis: abrirEquivalencias()](/RUP/01-analisis/casos-uso/0-Administrador/abrirEquivalencias/README.md)
- [Arquitectura y secuencias de los datos reales](/RUP/02-diseño/arquitectura-datos-reales/README.md)
- [Modelo de datos adaptado](/RUP/02-diseño/modelo-de-datos-reales/README.md)
- [Reglas de planificación](/RUP/00-requisitos/05-reglas-de-planificacion/README.md) (RP-17 y RP-18)
