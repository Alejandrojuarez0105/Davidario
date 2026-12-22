<div align="right">

|[🏠️](/RUP/README.md)|[ 📊](/images/00-requisitos/01-casos-de-uso/2-DiagramaDeContexto/0-Administrador/DiagramaDeContextoAdministrador.svg)|[Detalle](/RUP/00-requisitos/01-casos-de-uso/5-Prototipo/0-Administrador/listarConflictosExamenes/listarConflictosExamenes.md)|**Análisis**|[Diseño](/RUP/02-diseño/casos-uso/0-Administrador/listarConflictosExamenes/README.md)|[Desarrollo](/RUP/03-desarrollo/casos-uso/0-Administrador/listarConflictosExamenes/README.md)|Pruebas|
|-|-|-|-|-|-|-|

</div>

# Davidario > listarConflictosExamenes > Análisis

## información del artefacto

- **Proyecto**: Davidario - Sistema de Gestión de Exámenes
- **Fase RUP**: Elaboración
- **Disciplina**: Análisis
- **Versión**: 1.1
- **Fecha**: 30/05/2026
- **Autor**: Alejandro Juárez

## propósito

Análisis de colaboración del caso de uso `listarConflictosExamenes()` mediante el patrón MVC, identificando las clases de análisis, sus responsabilidades y colaboraciones necesarias para detectar, presentar y resolver solapamientos horarios o de disponibilidad de un profesor.

## diagrama de colaboración

<div align=center>

|![Análisis: listarConflictosExamenes()](/images/01-analisis/casos-uso/0-Administrador/listarConflictosExamenes/listarConflictosExamenes-analisis.svg)|
|-|
|**Disciplina**: Análisis RUP<br>**Enfoque**: Diagramas de colaboración MVC|

</div>

## clases de análisis identificadas

### clases de vista (boundary)

#### ListarConflictosView
**Estereotipo**: Vista (Boundary)  
**Responsabilidades**:
- Recibir la solicitud de visualización de conflictos de un profesor (`profesorId`).
- Presentar la lista de solapamientos detectados al administrador.
- Capturar acciones de resolución de conflictos.
- Manejar la navegación de regreso a la edición del profesor o a preferencias.

**Colaboraciones**:
- **Entrada**: Recibe `listarConflictosExamenes(profesorId)` desde `:Profesor Abierto`.
- **Control**: Se comunica con `ConflictosController`.
- **Salida**: Navega a `:Profesor Preferencias Abierto` (finalizar) o `:Profesor Abierto` (editarProfesor).

### clases de control

#### ConflictosController
**Estereotipo**: Control  
**Responsabilidades**:
- Coordinar la detección de conflictos horarios.
- Recuperar los exámenes asociados al profesor mediante `ExamenRepository`.
- Aplicar la lógica de detección de solapamientos y resolución de los mismos.
- Actualizar el estado de los exámenes tras una resolución.

**Colaboraciones**:
- **Vista**: Responde a solicitudes de `ListarConflictosView`.
- **Repositorio**: Consulta y actualiza `ExamenRepository` y `ProfesorRepository`.

### clases de entidad (entity)

#### ProfesorRepository
**Estereotipo**: Entidad  
**Responsabilidades**:
- Proporcionar datos del profesor y sus preferencias de disponibilidad.

**Colaboraciones**:
- **Control**: Responde a `ConflictosController`.
- **Entidad**: Gestiona e interactúa con `Profesor`.

#### ExamenRepository
**Estereotipo**: Entidad  
**Responsabilidades**:
- Proporcionar la lista de exámenes programados del profesor.
- Actualizar datos de exámenes tras la resolución de conflictos.

**Colaboraciones**:
- **Control**: Responde a `ConflictosController`.

#### Profesor
**Estereotipo**: Entidad  
**Responsabilidades**:
- Representar al profesor consultado.

## flujo de colaboración

### secuencia de operaciones

1. **Inicio**: `:Profesor Abierto` → `ListarConflictosView.listarConflictosExamenes(profesorId)`
2. **Solicitud**: `ListarConflictosView` → `ConflictosController.obtenerConflictos(profesorId)`
3. **Carga de Datos**: 
   - `ConflictosController` → `ProfesorRepository.buscarPorId(profesorId)`
   - `ConflictosController` → `ExamenRepository.buscarPorProfesor(profesorId)`
4. **Detección**: `ConflictosController` aplica lógica interna `detectarSolapamientos(examenes)`
5. **Resolución (opcional)**: `ListarConflictosView` → `ConflictosController.resolverConflicto(conflictoId, cambios)`
6. **Persistencia**: `ConflictosController` → `ExamenRepository.actualizarExamen(examen)`
7. **Refresco**: `ConflictosController` re-ejecuta `detectarSolapamientos(examenes)`
8. **Retorno**: 
   - Finalizar: `ListarConflictosView` → `:Profesor Preferencias Abierto`
   - Volver: `ListarConflictosView` → `:Profesor Abierto` (editarProfesor)

## correspondencia con requisitos

|Requisito del caso de uso|Clase responsable|Método/Colaboración|
|-|-|-|
|Detectar solapamientos|`ConflictosController`|`detectarSolapamientos(examenes)`|
|Consultar exámenes del profesor|`ExamenRepository`|`buscarPorProfesor(profesorId)`|
|Resolver conflictos|`ConflictosController`|`resolverConflicto(conflictoId, cambios)`|
|Actualizar examen|`ExamenRepository`|`actualizarExamen(examen)`|

**Código fuente:** [colaboracion.puml](../../../../../modelosUML/01-analisis/casos-uso/0-Administrador/listarConflictosExamenes/colaboracion.puml)

## adaptación a los datos reales (v2.0)

> Ampliación de la Entrega 2 (22/12/2026). El análisis anterior se conserva arriba como referencia; esta versión incorpora el [modelo del dominio adaptado](/RUP/00-requisitos/00-modelo-del-dominio/README.md) y las [reglas de planificación](/RUP/00-requisitos/05-reglas-de-planificacion/README.md).

La detección de conflictos conserva la ruta desde la ficha del profesor y se amplía para revisar también **todo el calendario de una convocatoria**. Reutiliza el mismo `ValidadorDeReglas` que la generación, de modo que un conflicto significa exactamente lo mismo al generar, al editar un examen y al revisarlo. Distingue **conflictos** (reglas duras) de **avisos** (reglas blandas).

### cambios respecto al análisis anterior

|Aspecto|Antes|Ahora|Reglas|
|-|-|-|-|
|Ámbito|Exámenes de un profesor|Los de un profesor (como antes) o todos los de una convocatoria, con filtros por tipo, titulación, curso y profesor|—|
|Entrada y retorno|Desde `:Profesor Abierto`; vuelve con `editarProfesor()`|Se mantiene, y se añade una segunda entrada desde `:Calendario Generado`, que vuelve a ese mismo estado|—|
|Tipos|Solapamiento de profesor y de aula|Alumnos (grado y curso), aula (aforo y más de dos exámenes), profesor y día libre|RP-05, RP-06, RP-09 a RP-14|
|Exámenes en varias aulas|No contemplados|Cada asignación de aula se comprueba por separado|RP-07|
|Gravedad|Única|Conflicto (regla dura) o aviso (regla blanda)|RP-12|
|Exámenes sin asignar|No aparecen|Se listan con el motivo que dio el generador|—|

### diagrama de colaboración adaptado

<div align=center>

|![Análisis adaptado: listarConflictosExamenes()](/images/01-analisis/casos-uso/0-Administrador/listarConflictosExamenes/listarConflictosExamenes-analisis-datos-reales.svg)|
|-|
|**Disciplina**: Análisis RUP<br>**Enfoque**: Diagrama de colaboración MVC adaptado a los datos reales|

</div>

### clases nuevas o modificadas

- **ListarConflictosView** (Vista, modificada): lista conflictos y avisos de la convocatoria, con filtros y acceso a editar el examen afectado.
- **ConflictosController** (Control, modificada): obtiene los exámenes de la convocatoria y los evalúa con el validador.
- **ValidadorDeReglas** (Control, nueva): evalúa las reglas duras y blandas (compartido con la generación y la edición).
- **ProfesorRepository** (Entidad, sin cambios): localiza al profesor cuando se entra desde su ficha.
- **ExamenRepository** (Entidad, modificada): proporciona los exámenes de la convocatoria con sus asignaciones de aula y vigilantes.
- **Conflicto** (Entidad, nueva): regla incumplida, gravedad (conflicto o aviso), exámenes implicados y detalle.

### secuencia de operaciones adaptada

1. `ListarConflictosView` → `ConflictosController.obtenerConflictos(convocatoriaId, filtros)`. Desde `:Profesor Abierto`, el filtro es el profesor; desde `:Calendario Generado`, se revisa toda la convocatoria.
2. `ExamenRepository.obtenerPorConvocatoria()` y `ValidadorDeReglas.evaluarCalendario(examenes)`.
3. El validador crea un `Conflicto` por cada regla incumplida, con su gravedad y los exámenes implicados.
4. El administrador resuelve un conflicto con `resolverConflicto()` o, desde el calendario generado, abriendo `editarExamen()`. En ambos casos se revalida con el mismo validador.
5. **Retorno**: por la ruta del profesor, finalizar hacia `:Profesor Preferencias Abierto` o volver a `:Profesor Abierto` con `editarProfesor()`; por la del calendario, finalizar hacia `:Calendario Generado`.

**Código fuente:** [colaboracion-datos-reales.puml](/modelosUML/01-analisis/casos-uso/0-Administrador/listarConflictosExamenes/colaboracion-datos-reales.puml)

## referencias

- [Especificación detallada: listarConflictosExamenes()](/RUP/00-requisitos/01-casos-de-uso/5-Prototipo/0-Administrador/listarConflictosExamenes/listarConflictosExamenes.md)
- [Diagrama de contexto - Administrador](/images/00-requisitos/01-casos-de-uso/2-DiagramaDeContexto/0-Administrador/DiagramaDeContextoAdministrador.svg)
- [Modelo del dominio](/RUP/00-requisitos/00-modelo-del-dominio/README.md)
- [AGENTES.md](/AGENTES.md) - Metodología de análisis RUP
