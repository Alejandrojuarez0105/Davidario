<div align="right">

|[🏠️](/RUP/README.md)|[ 📊](/images/00-requisitos/01-casos-de-uso/2-DiagramaDeContexto/0-Administrador/DiagramaDeContextoAdministradorDatosReales.svg)|[Casos de uso](/RUP/00-requisitos/01-casos-de-uso/1-CasosDeUso/README.md)|[Detalle](/RUP/00-requisitos/01-casos-de-uso/5-Prototipo/0-Administrador/crearEquivalencia/crearEquivalencia.md)|**Análisis**|[Diseño](/RUP/02-diseño/casos-uso/0-Administrador/crearEquivalencia/README.md)|[Desarrollo](/RUP/03-desarrollo/casos-uso/0-Administrador/crearEquivalencia/README.md)|Pruebas|
|-|-|-|-|-|-|-|-|

</div>

# Davidario > crearEquivalencia > Análisis

## información del artefacto

- **Proyecto**: Davidario - Sistema de Gestión de Exámenes
- **Fase RUP**: Elaboración (Entrega 2: adaptación a los datos reales)
- **Disciplina**: Análisis
- **Versión**: 1.0
- **Fecha**: 22/12/2026
- **Autor**: Alejandro Juárez

## propósito

Análisis de colaboración del caso de uso `crearEquivalencia()` mediante el patrón MVC: creación manual de un grupo de asignaturas equivalentes, para corregir o completar la importación.

## diagrama de colaboración

<div align=center>

|![Análisis: crearEquivalencia()](/images/01-analisis/casos-uso/0-Administrador/crearEquivalencia/crearEquivalencia-analisis.svg)|
|-|
|**Disciplina**: Análisis RUP<br>**Enfoque**: Diagramas de colaboración MVC|

</div>

## clases de análisis identificadas

### clases de vista (boundary)

#### CrearEquivalenciaView
**Estereotipo**: Vista (Boundary)  
**Responsabilidades**:
- Buscar y seleccionar al menos dos asignaturas.
- Indicar un nombre descriptivo para el grupo.
- Mostrar los errores de validación.

### clases de control

#### EquivalenciaController
**Estereotipo**: Control  
**Responsabilidades**:
- Validar que el grupo tiene al menos dos asignaturas.
- Comprobar que ninguna asignatura pertenece ya a otro grupo.
- Crear el grupo.

### clases de entidad (entity)

#### AsignaturaRepository
**Estereotipo**: Entidad  
**Responsabilidades**:
- Buscar asignaturas por código o nombre.

#### GrupoEquivalenciaRepository
**Estereotipo**: Entidad  
**Responsabilidades**:
- Comprobar la pertenencia de las asignaturas y guardar el grupo.

#### GrupoDeEquivalencia
**Estereotipo**: Entidad  
**Responsabilidades**:
- Conjunto de asignaturas que se examinan juntas (RP-17).

## flujo de colaboración

### secuencia de operaciones

1. **Inicio**: `:Equivalencias Abierto` → `CrearEquivalenciaView.crearEquivalencia()`.
2. **Selección**: `EquivalenciaController.buscarAsignaturas(criterio)` → `AsignaturaRepository.buscarPorCriterio()`.
3. **Validación**: al menos dos asignaturas y ninguna en otro grupo (`perteneceAGrupo()`).
4. **Creación**: `<<create>>` de `GrupoDeEquivalencia` y `guardar()`.
5. **Retorno**: finalizar hacia `:Equivalencia Abierta` o cancelar.

## correspondencia con requisitos

|Requisito|Clase responsable|Método/Colaboración|
|-|-|-|
|Definir equivalencias a mano (RP-18)|`EquivalenciaController`|`crear()`|
|Una asignatura pertenece como mucho a un grupo|`GrupoEquivalenciaRepository`|`perteneceAGrupo()`|

**Código fuente:** [colaboracion.puml](/modelosUML/01-analisis/casos-uso/0-Administrador/crearEquivalencia/colaboracion.puml)

## referencias

- [Casos de uso incorporados con los datos reales](/RUP/00-requisitos/01-casos-de-uso/1-CasosDeUso/README.md)
- [Reglas de planificación](/RUP/00-requisitos/05-reglas-de-planificacion/README.md) (RP-17 a RP-19)
- [Modelo del dominio adaptado](/RUP/00-requisitos/00-modelo-del-dominio/README.md)
- [Flujos de datos](/RUP/01-analisis/flujos-de-datos/README.md)
- [AGENTES.md](/AGENTES.md) - Metodología de análisis RUP
