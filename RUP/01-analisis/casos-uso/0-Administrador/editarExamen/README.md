<div align="right">

|[🏠️](/RUP/README.md)|[ 📊](/images/00-requisitos/01-casos-de-uso/2-DiagramaDeContexto/0-Administrador/DiagramaDeContextoAdministrador.svg)|[Detalle](/RUP/00-requisitos/01-casos-de-uso/5-Prototipo/0-Administrador/editarExamen/editarExamen.md)|**Análisis**|[Diseño](/RUP/02-diseño/casos-uso/0-Administrador/editarExamen/README.md)|[Desarrollo](/RUP/03-desarrollo/casos-uso/0-Administrador/editarExamen/README.md)|Pruebas|
|-|-|-|-|-|-|-|

</div>

# Davidario > editarExamen > Análisis

## información del artefacto

- **Proyecto**: Davidario - Sistema de Gestión de Exámenes
- **Fase RUP**: Elaboración
- **Disciplina**: Análisis
- **Versión**: 1.0
- **Fecha**: 25/05/2026
- **Autor**: Alejandro Juárez

## propósito

Análisis de colaboración del caso de uso `editarExamen()` mediante el patrón MVC, identificando las clases de análisis, sus responsabilidades y colaboraciones necesarias para cumplir con los requisitos de modificación de un examen existente.

## diagrama de colaboración

<div align=center>

|![Análisis: editarExamen()](/images/01-analisis/casos-uso/0-Administrador/editarExamen/editarExamen-analisis.svg)|
|-|
|**Disciplina**: Análisis RUP<br>**Enfoque**: Diagramas de colaboración MVC|

</div>

## clases de análisis identificadas

### clases de vista (boundary)

#### EditarExamenView
**Estereotipo**: Vista (Boundary)  
**Responsabilidades**:
- Presentar el formulario de edición con los datos actuales del examen.
- Capturar las modificaciones realizadas por el administrador.
- Mostrar mensajes de validación y confirmación.
- Manejar la navegación tras guardar o cancelar.

**Colaboraciones**:
- **Entrada**: Recibe `editarExamen()` desde `:Examenes Abierto` o `:Examen Abierto`.
- **Control**: Se comunica con `ExamenController`.
- **Salida**: Navega a `:Examen Abierto` tras editar o a `:Examenes Abierto` tras finalizar/cancelar.

### clases de control

#### ExamenController
**Estereotipo**: Control  
**Responsabilidades**:
- Coordinar el flujo de edición.
- Recuperar los datos actuales del examen para la vista.
- Validar los nuevos datos ingresados.
- Solicitar la actualización al repositorio.

**Colaboraciones**:
- **Vista**: Responde a solicitudes de `EditarExamenView`.
- **Repositorio**: Delega la búsqueda y persistencia a `ExamenRepository`.

### clases de entidad (entity)

#### ExamenRepository
**Estereotipo**: Entidad  
**Responsabilidades**:
- Recuperar un examen por su identificador.
- Ejecutar la actualización de los datos del examen en la persistencia.

#### Examen
**Estereotipo**: Entidad  
**Responsabilidades**:
- Representar el examen cuyos datos están siendo modificados.

## flujo de colaboración

### secuencia de operaciones

1. **Solicitud**: `:Examenes Abierto` / `:Examen Abierto` → `EditarExamenView.editarExamen()`
2. **Carga**: `EditarExamenView` → `ExamenController.solicitarEdicion(examenId)`
3. **Búsqueda**: `ExamenController` → `ExamenRepository.buscarPorId(examenId)`
4. **Modificación**: `EditarExamenView` → `ExamenController.actualizar(examenId, codigo, fechaHora, duracion, asignatura, aula)`
5. **Validación**: `ExamenController` → `ExamenRepository.existeCodigo(codigo)`
6. **Actualización**: `ExamenController` → `ExamenRepository.actualizar(examen)`
7. **Actualización de entidad**: `ExamenController` → `Examen`
8. **Retorno**: 
   - Finalizar: `EditarExamenView` → `:Examenes Abierto` o `:Examen Abierto`
   - Cancelar: `EditarExamenView` → `:Examenes Abierto`

## correspondencia con requisitos

|Requisito del caso de uso|Clase responsable|Método/Colaboración|
|-|-|-|
|Presentar datos actuales|`ExamenController`|`solicitarEdicion(examenId)`|
|Capturar modificaciones|`EditarExamenView`|Formulario de edición|
|Validar y actualizar|`ExamenController`|`actualizar(examen)`|
|Persistir cambios|`ExamenRepository`|`actualizar(examen)`|

**Código fuente:** [colaboracion.puml](../../../../../modelosUML/01-analisis/casos-uso/0-Administrador/editarExamen/colaboracion.puml)

## adaptación a los datos reales (v2.0)

> Ampliación de la Entrega 2 (22/12/2026). El análisis anterior se conserva arriba como referencia; esta versión incorpora el [modelo del dominio adaptado](/RUP/00-requisitos/00-modelo-del-dominio/README.md) y las [reglas de planificación](/RUP/00-requisitos/05-reglas-de-planificacion/README.md).

Editar un examen es la herramienta de **ajuste manual** tras la generación y de **resolución de incidencias y conflictos**. Permite cambiar fecha, franja, aulas, vigilantes y fechas de publicación y revisión, y cada cambio se revalida con el validador común.

### cambios respecto al análisis anterior

|Aspecto|Antes|Ahora|Reglas|
|-|-|-|-|
|Campos|Código, fecha y hora, duración, asignatura y aula|Asignaturas, fecha, franja u hora especial, asignaciones de aula, vigilantes, fecha de publicación y fecha de revisión|RP-15, RP-23|
|Validación|Solo código único|Reglas duras y blandas con el validador común|RP-05 a RP-14|
|Origen|Listado de exámenes|Listado de exámenes, listado de conflictos o gestión de incidencias|—|

### diagrama de colaboración adaptado

<div align=center>

|![Análisis adaptado: editarExamen()](/images/01-analisis/casos-uso/0-Administrador/editarExamen/editarExamen-analisis-datos-reales.svg)|
|-|
|**Disciplina**: Análisis RUP<br>**Enfoque**: Diagrama de colaboración MVC adaptado a los datos reales|

</div>

### clases nuevas o modificadas

- **EditarExamenView** (Vista, modificada): muestra y edita el examen completo y presenta los conflictos y avisos del cambio.
- **ExamenController** (Control, modificada): aplica los cambios tras validarlos.
- **ValidadorDeReglas** (Control, nueva): evalúa el examen modificado frente al resto del calendario.
- **Examen** (Entidad, modificada): examen con sus asignaturas, asignaciones de aula, vigilantes y fechas de publicación y revisión.

### secuencia de operaciones adaptada

1. `EditarExamenView` carga el examen con `ExamenController.solicitarEdicion()`.
2. `ExamenController.actualizar(examenId, cambios)` evalúa el examen modificado con `ValidadorDeReglas` frente al resto del calendario.
3. Si no hay conflictos (o el administrador acepta los avisos), `<<update>>` y `actualizar()`.

**Código fuente:** [colaboracion-datos-reales.puml](/modelosUML/01-analisis/casos-uso/0-Administrador/editarExamen/colaboracion-datos-reales.puml)

## referencias

- [Especificación detallada: editarExamen()](/RUP/00-requisitos/01-casos-de-uso/5-Prototipo/0-Administrador/editarExamen/editarExamen.md)
- [Diagrama de contexto - Administrador](/images/00-requisitos/01-casos-de-uso/2-DiagramaDeContexto/0-Administrador/DiagramaDeContextoAdministrador.svg)
- [Modelo del dominio](/RUP/00-requisitos/00-modelo-del-dominio/README.md)
- [AGENTES.md](/AGENTES.md) - Metodología de análisis RUP
