<div align="right">

|[🏠️](/RUP/README.md)|[ 📊](/images/00-requisitos/01-casos-de-uso/2-DiagramaDeContexto/0-Administrador/DiagramaDeContextoAdministrador.svg)|[Detalle](/RUP/00-requisitos/01-casos-de-uso/5-Prototipo/0-Administrador/generarCalendario/generarCalendario.md)|**Análisis**|[Diseño](/RUP/02-diseño/casos-uso/0-Administrador/generarCalendario/README.md)|[Desarrollo](/RUP/03-desarrollo/casos-uso/0-Administrador/generarCalendario/README.md)|Pruebas|
|-|-|-|-|-|-|-|

</div>

# Davidario > generarCalendario > Análisis

## información del artefacto

- **Proyecto**: Davidario - Sistema de Gestión de Exámenes
- **Fase RUP**: Elaboración
- **Disciplina**: Análisis
- **Versión**: 1.1
- **Fecha**: 31/05/2026
- **Autor**: Alejandro Juárez

## propósito

Análisis de colaboración del caso de uso `generarCalendario()` mediante el patrón MVC, identificando las clases de análisis, sus responsabilidades y colaboraciones necesarias para ejecutar el proceso algorítmico de asignación de fechas, horarios, aulas y profesores supervisores a los exámenes pendientes.

## diagrama de colaboración

<div align=center>

|![Análisis: generarCalendario()](/images/01-analisis/casos-uso/0-Administrador/generarCalendario/generarCalendario-analisis.svg)|
|-|
|**Disciplina**: Análisis RUP<br>**Enfoque**: Diagramas de colaboración MVC|

</div>

## clases de análisis identificadas

### clases de vista (boundary)

#### GenerarCalendarioView
**Estereotipo**: Vista (Boundary)  
**Responsabilidades**:
- Proporcionar la interfaz para configurar los parámetros de generación (fecha inicio/fin, franjas horarias).
- Capturar la orden de inicio del proceso de generación.
- Presentar el resultado de la generación (`GeneracionResult`) al administrador.
- Manejar la navegación hacia la revisión de conflictos y la persistencia final del calendario.

**Colaboraciones**:
- **Entrada**: Recibe `generarCalendario()` desde `:Sistema Disponible`.
- **Control**: Se comunica con `CalendarioController`.
- **Salida**: Navega a `:Calendario Generado` (guardar) o regresa a `:Sistema Disponible` (cancelar).
- **CRUD Relacionado**: Enlaza con `:Collaboration ListarConflictosExamenes`.

### clases de control

#### CalendarioController
**Estereotipo**: Control  
**Responsabilidades**:
- Orquestar el flujo lógico de generación masiva.
- Coordinar la recuperación de datos desde múltiples repositorios (Exámenes, Aulas, Profesores).
- Validar la disponibilidad docente y las preferencias horarias.
- Gestionar la creación del objeto de resultados y la actualización de entidades.

**Colaboraciones**:
- **Vista**: Responde a solicitudes de `GenerarCalendarioView`.
- **Repositorio**: Colabora con `ExamenRepository`, `AulaRepository`, `ProfesorRepository` y `PreferenciaRepository`.

### clases de entidad (entity)

#### ExamenRepository / AulaRepository / ProfesorRepository
**Estereotipo**: Entidad  
**Responsabilidades**:
- Proporcionar acceso filtrado a las entidades pendientes o disponibles para el proceso de asignación.

#### PreferenciaRepository
**Estereotipo**: Entidad  
**Responsabilidades**:
- Abstraer el acceso a las restricciones y preferencias de los docentes para su validación durante la generación.

#### Examen / Calendario / GeneracionResult
**Estereotipo**: Entidad  
**Responsabilidades**:
- **Examen**: Encapsular la actualización de la asignación de supervisores.
- **Calendario**: Representar el estado global actualizado de la programación.
- **GeneracionResult**: Objeto de transferencia que contiene el balance del proceso realizado.

## flujo de colaboración

### secuencia de operaciones

1. **Configuración**: `:Sistema Disponible` → `GenerarCalendarioView.generarCalendario()`
2. **Solicitud de Generación**: `GenerarCalendarioView` → `CalendarioController.generar(fechaInicio, fechaFin, franjas) : GeneracionResult`
3. **Carga de Datos**: 
   - `CalendarioController` → `ExamenRepository.obtenerExamenesPendientes()`
   - `CalendarioController` → `AulaRepository.obtenerAulasDisponibles()`
   - `CalendarioController` → `ProfesorRepository.obtenerProfesoresDisponibles()`
4. **Validación de Restricciones**: `CalendarioController` → `PreferenciaRepository.verificarPreferenciasDocentes(franja, fecha)`
5. **Asignación y Actualización**: 
   - `CalendarioController` → `Examen.asignarProfesorAExamen()` (`<<update>>`)
   - `CalendarioController` → `Calendario` (`<<update>>`)
   - `CalendarioController` → `GeneracionResult` (`<<create>>`)
6. **Revisión (opcional)**: `GenerarCalendarioView` ..> `ListarConflictosExamenes.revisarConflictos()`
7. **Retorno**: 
   - Finalizar: `GenerarCalendarioView` → `:Calendario Generado.guardarCalendario()`
   - Cancelar: `GenerarCalendarioView` → `:Sistema Disponible`

## correspondencia con requisitos

|Requisito del caso de uso|Clase responsable|Método/Colaboración|
|-|-|-|
|Configurar parámetros técnicos|`GenerarCalendarioView`|Interfaz de configuración|
|Validar disponibilidad docente|`PreferenciaRepository`|`verificarPreferenciasDocentes()`|
|Asignar supervisores|`Examen`|`asignarProfesorAExamen()`|
|Generar reporte de resultados|`CalendarioController`|Instancia `GeneracionResult`|

**Código fuente:** [colaboracion.puml](../../../../../modelosUML/01-analisis/casos-uso/0-Administrador/generarCalendario/colaboracion.puml)

## adaptación a los datos reales (v2.0)

> Ampliación de la Entrega 2 (22/12/2026). El análisis anterior se conserva arriba como referencia; esta versión incorpora el [modelo del dominio adaptado](/RUP/00-requisitos/00-modelo-del-dominio/README.md) y las [reglas de planificación](/RUP/00-requisitos/05-reglas-de-planificacion/README.md).

La generación pasa a trabajar **por convocatoria** y sobre **exámenes construidos** a partir del plan de estudios y de las equivalencias: un único examen por asignatura compartida o grupo de equivalencia. Cada examen se coloca solo en huecos que cumplen las reglas duras, se reparte en una o varias aulas (pudiendo compartirlas con otro examen intercalado) y recibe sus vigilantes. Las reglas blandas generan avisos, y los exámenes sin hueco quedan sin asignar con su motivo.

### cambios respecto al análisis anterior

|Aspecto|Antes|Ahora|Reglas|
|-|-|-|-|
|Parámetros|Fecha de inicio y fin y franjas sueltas|Una `Convocatoria` (semestre, fechas, franjas, festivos y ventanas por curso)|RP-01 a RP-04|
|Exámenes de partida|Exámenes ya creados, uno por asignatura|Construidos por el sistema: uno por asignatura compartida o grupo de equivalencia del semestre|RP-16, RP-17|
|Restricción de alumnos|Solo separación por grado y año|Reglas por grado y curso con distinción entre obligatorias y optativas|RP-09 a RP-12|
|Aulas|Una por examen, a capacidad completa|Varias aulas por examen, aforo de examen a la mitad e intercalado de dos exámenes|RP-05 a RP-08|
|Profesores|Uno por examen|Profesor de la asignatura más un vigilante por aula adicional|RP-14, RP-15|
|Resultado|Asignados y no asignados|Asignados, avisos (reglas blandas) y sin asignar con su motivo|RP-12|

### diagrama de colaboración adaptado

<div align=center>

|![Análisis adaptado: generarCalendario()](/images/01-analisis/casos-uso/0-Administrador/generarCalendario/generarCalendario-analisis-datos-reales.svg)|
|-|
|**Disciplina**: Análisis RUP<br>**Enfoque**: Diagrama de colaboración MVC adaptado a los datos reales|

</div>

### clases nuevas o modificadas

- **GenerarCalendarioView** (Vista, modificada): selecciona la convocatoria y presenta asignados, avisos y sin asignar.
- **CalendarioController** (Control, modificada): orquesta la generación de la convocatoria y delega en el motor.
- **MotorDeGeneracion** (Control, nueva): construye y ordena los exámenes, busca huecos que cumplan las reglas duras, reparte aulas y asigna vigilantes.
- **ValidadorDeReglas** (Control, nueva): evalúa las reglas duras y blandas de un examen en una fecha, franja y conjunto de aulas; lo reutilizan la generación, la edición y la detección de conflictos.
- **ConvocatoriaRepository** (Entidad, nueva): proporciona la convocatoria con sus franjas y ventanas.
- **PlanDeEstudiosRepository** (Entidad, nueva): proporciona las asignaturas del semestre con sus titulaciones, cursos y tipos.
- **GrupoEquivalenciaRepository** (Entidad, nueva): proporciona los grupos de equivalencia.
- **MatriculaRepository** (Entidad, nueva): proporciona el número de alumnos por asignatura.
- **Examen** (Entidad, modificada): examen de la convocatoria con sus asignaturas, franja, asignaciones de aula y vigilantes.
- **GeneracionResult** (Entidad, modificada): balance de la generación: asignados, avisos y sin asignar con su motivo.

### secuencia de operaciones adaptada

1. `GenerarCalendarioView` → `CalendarioController.generar(convocatoriaId)` → `ConvocatoriaRepository.buscarPorId()`.
2. `MotorDeGeneracion.ejecutar(convocatoria)` carga el plan de estudios del semestre, las equivalencias, las matrículas, las aulas y los profesores.
3. **Construcción**: agrupa asignaturas compartidas y equivalentes en exámenes, calcula sus alumnos y los grupos de grado y curso afectados, y los ordena de más difícil a más fácil.
4. **Asignación**: para cada examen recorre días y franjas de su ventana; `ValidadorDeReglas.evaluar()` descarta los huecos que incumplen una regla dura y señala las blandas.
5. **Aulas y vigilantes**: reparte los alumnos en aulas (prefiriendo aulas compartidas y pocas aulas) y asigna profesor y vigilantes.
6. **Resultado**: `GeneracionResult` con asignados, avisos y sin asignar; revisión de conflictos y confirmación del calendario.

**Código fuente:** [colaboracion-datos-reales.puml](/modelosUML/01-analisis/casos-uso/0-Administrador/generarCalendario/colaboracion-datos-reales.puml)

## referencias

- [Especificación detallada: generarCalendario()](/RUP/00-requisitos/01-casos-de-uso/5-Prototipo/0-Administrador/generarCalendario/generarCalendario.md)
- [Diagrama de contexto - Administrador](/images/00-requisitos/01-casos-de-uso/2-DiagramaDeContexto/0-Administrador/DiagramaDeContextoAdministrador.svg)
- [Modelo del dominio](/RUP/00-requisitos/00-modelo-del-dominio/README.md)
- [AGENTES.md](/AGENTES.md) - Metodología de análisis RUP
