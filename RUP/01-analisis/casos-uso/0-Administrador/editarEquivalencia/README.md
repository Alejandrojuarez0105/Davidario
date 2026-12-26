<div align="right">

|[🏠️](/RUP/README.md)|[ 📊](/images/00-requisitos/01-casos-de-uso/2-DiagramaDeContexto/0-Administrador/DiagramaDeContextoAdministradorDatosReales.svg)|[Casos de uso](/RUP/00-requisitos/01-casos-de-uso/1-CasosDeUso/README.md)|[Detalle](/RUP/00-requisitos/01-casos-de-uso/5-Prototipo/0-Administrador/editarEquivalencia/editarEquivalencia.md)|**Análisis**|[Diseño](/RUP/02-diseño/casos-uso/0-Administrador/editarEquivalencia/README.md)|[Desarrollo](/RUP/03-desarrollo/casos-uso/0-Administrador/editarEquivalencia/README.md)|Pruebas|
|-|-|-|-|-|-|-|-|

</div>

# Davidario > editarEquivalencia > Análisis

## información del artefacto

- **Proyecto**: Davidario - Sistema de Gestión de Exámenes
- **Fase RUP**: Elaboración (Entrega 2: adaptación a los datos reales)
- **Disciplina**: Análisis
- **Versión**: 1.0
- **Fecha**: 22/12/2026
- **Autor**: Alejandro Juárez

## propósito

Análisis de colaboración del caso de uso `editarEquivalencia()` mediante el patrón MVC: modificación de las asignaturas de un grupo de equivalencia, por ejemplo cuando una asignatura se activa o desactiva en un curso.

## diagrama de colaboración

<div align=center>

|![Análisis: editarEquivalencia()](/images/01-analisis/casos-uso/0-Administrador/editarEquivalencia/editarEquivalencia-analisis.svg)|
|-|
|**Disciplina**: Análisis RUP<br>**Enfoque**: Diagramas de colaboración MVC|

</div>

## clases de análisis identificadas

### clases de vista (boundary)

#### EditarEquivalenciaView
**Estereotipo**: Vista (Boundary)  
**Responsabilidades**:
- Mostrar el grupo con sus asignaturas.
- Permitir añadir o quitar asignaturas y renombrar el grupo.

### clases de control

#### EquivalenciaController
**Estereotipo**: Control  
**Responsabilidades**:
- Validar los cambios con las mismas reglas que en la creación.
- Actualizar el grupo.

### clases de entidad (entity)

#### GrupoEquivalenciaRepository
**Estereotipo**: Entidad  
**Responsabilidades**:
- Recuperar y actualizar el grupo.

#### GrupoDeEquivalencia
**Estereotipo**: Entidad  
**Responsabilidades**:
- Conjunto de asignaturas que se examinan juntas (RP-17).

## flujo de colaboración

### secuencia de operaciones

1. **Inicio**: `:Equivalencias Abierto` → `EditarEquivalenciaView.editarEquivalencia(Grupo)`.
2. **Carga**: `EquivalenciaController.obtener(id)` → `GrupoEquivalenciaRepository.buscarPorId()`.
3. **Actualización**: `EquivalenciaController.actualizar()` valida, aplica `<<update>>` y guarda.
4. **Retorno**: seguir editando en `:Equivalencia Abierta`, o finalizar (`abrirEquivalencias()`) o cancelar hacia `:Equivalencias Abierto`.

## correspondencia con requisitos

|Requisito|Clase responsable|Método/Colaboración|
|-|-|-|
|Mantener las equivalencias entre cursos (RP-18)|`EquivalenciaController`|`actualizar()`|

**Código fuente:** [colaboracion.puml](/modelosUML/01-analisis/casos-uso/0-Administrador/editarEquivalencia/colaboracion.puml)

## referencias

- [Casos de uso incorporados con los datos reales](/RUP/00-requisitos/01-casos-de-uso/1-CasosDeUso/README.md)
- [Reglas de planificación](/RUP/00-requisitos/05-reglas-de-planificacion/README.md) (RP-17 a RP-19)
- [Modelo del dominio adaptado](/RUP/00-requisitos/00-modelo-del-dominio/README.md)
- [Flujos de datos](/RUP/01-analisis/flujos-de-datos/README.md)
- [AGENTES.md](/AGENTES.md) - Metodología de análisis RUP
