<div align="right">

|[🏠️](/RUP/README.md)|[ 📊](/images/00-requisitos/01-casos-de-uso/2-DiagramaDeContexto/0-Administrador/DiagramaDeContextoAdministradorDatosReales.svg)|[Casos de uso](/RUP/00-requisitos/01-casos-de-uso/1-CasosDeUso/README.md)|[Detalle](/RUP/00-requisitos/01-casos-de-uso/5-Prototipo/0-Administrador/abrirEquivalencias/abrirEquivalencias.md)|**Análisis**|[Diseño](/RUP/02-diseño/casos-uso/0-Administrador/abrirEquivalencias/README.md)|[Desarrollo](/RUP/03-desarrollo/casos-uso/0-Administrador/abrirEquivalencias/README.md)|Pruebas|
|-|-|-|-|-|-|-|-|

</div>

# Davidario > abrirEquivalencias > Análisis

## información del artefacto

- **Proyecto**: Davidario - Sistema de Gestión de Exámenes
- **Fase RUP**: Elaboración (Entrega 2: adaptación a los datos reales)
- **Disciplina**: Análisis
- **Versión**: 1.0
- **Fecha**: 22/12/2026
- **Autor**: Alejandro Juárez

## propósito

Análisis de colaboración del caso de uso `abrirEquivalencias()` mediante el patrón MVC: listado de los grupos de asignaturas equivalentes y punto de acceso a su importación, creación, edición y eliminación.

## diagrama de colaboración

<div align=center>

|![Análisis: abrirEquivalencias()](/images/01-analisis/casos-uso/0-Administrador/abrirEquivalencias/abrirEquivalencias-analisis.svg)|
|-|
|**Disciplina**: Análisis RUP<br>**Enfoque**: Diagramas de colaboración MVC|

</div>

## clases de análisis identificadas

### clases de vista (boundary)

#### AbrirEquivalenciasView
**Estereotipo**: Vista (Boundary)  
**Responsabilidades**:
- Mostrar cada grupo de equivalencia con sus asignaturas (código, nombre y titulaciones).
- Permitir buscar por nombre o código de asignatura.
- Dar acceso a importar, crear, editar y eliminar grupos.

### clases de control

#### EquivalenciasController
**Estereotipo**: Control  
**Responsabilidades**:
- Recuperar los grupos con sus asignaturas y aplicar la búsqueda.

### clases de entidad (entity)

#### GrupoEquivalenciaRepository
**Estereotipo**: Entidad  
**Responsabilidades**:
- Proporcionar acceso a los grupos de equivalencia almacenados.

#### GrupoDeEquivalencia
**Estereotipo**: Entidad  
**Responsabilidades**:
- Conjunto de asignaturas que se examinan juntas (RP-17).

## flujo de colaboración

### secuencia de operaciones

1. **Apertura**: `:Sistema Disponible` → `AbrirEquivalenciasView.abrirEquivalencias()`.
2. **Listado**: `EquivalenciasController.listarGrupos()` → `GrupoEquivalenciaRepository.obtenerTodosConAsignaturas()`.
3. **Búsqueda (opcional)**: `EquivalenciasController.buscar(criterio)` → `GrupoEquivalenciaRepository.buscarPorAsignatura()`.
4. **Navegación**: hacia importar, crear, editar o eliminar, o retorno con `completarGestion()`.

## correspondencia con requisitos

|Requisito|Clase responsable|Método/Colaboración|
|-|-|-|
|Consultar las equivalencias definidas (RP-17)|`EquivalenciasController`|`listarGrupos()`|
|Localizar una asignatura en sus grupos|`GrupoEquivalenciaRepository`|`buscarPorAsignatura()`|
|Acceder a la gestión de las equivalencias (RP-18)|`AbrirEquivalenciasView`|Colaboraciones con importar, crear, editar y eliminar|

**Código fuente:** [colaboracion.puml](/modelosUML/01-analisis/casos-uso/0-Administrador/abrirEquivalencias/colaboracion.puml)

## referencias

- [Casos de uso incorporados con los datos reales](/RUP/00-requisitos/01-casos-de-uso/1-CasosDeUso/README.md)
- [Reglas de planificación](/RUP/00-requisitos/05-reglas-de-planificacion/README.md) (RP-17 a RP-19)
- [Modelo del dominio adaptado](/RUP/00-requisitos/00-modelo-del-dominio/README.md)
- [Flujos de datos](/RUP/01-analisis/flujos-de-datos/README.md)
- [AGENTES.md](/AGENTES.md) - Metodología de análisis RUP
