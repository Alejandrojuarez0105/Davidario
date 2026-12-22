<div align="right">

|[🏠️](/RUP/README.md)|[ 📊](/images/00-requisitos/01-casos-de-uso/2-DiagramaDeContexto/0-Administrador/DiagramaDeContextoAdministrador.svg)|[Detalle](/RUP/00-requisitos/01-casos-de-uso/5-Prototipo/0-Administrador/crearAsignatura/crearAsignatura.md)|**Análisis**|[Diseño](/RUP/02-diseño/casos-uso/0-Administrador/crearAsignatura/README.md)|[Desarrollo](/RUP/03-desarrollo/casos-uso/0-Administrador/crearAsignatura/README.md)|Pruebas|
|-|-|-|-|-|-|-|

</div>

# Davidario > crearAsignatura > Análisis

## información del artefacto

- **Proyecto**: Davidario - Sistema de Gestión de Exámenes
- **Fase RUP**: Elaboración
- **Disciplina**: Análisis
- **Versión**: 1.0
- **Fecha**: 25/05/2026
- **Autor**: Alejandro Juárez

## propósito

Análisis de colaboración del caso de uso `crearAsignatura()` mediante el patrón MVC, identificando las clases de análisis, sus responsabilidades y colaboraciones necesarias para cumplir con los requisitos de creación de una nueva asignatura académica.

## diagrama de colaboración

<div align=center>

|![Análisis: crearAsignatura()](/images/01-analisis/casos-uso/0-Administrador/crearAsignatura/crearAsignatura-analisis.svg)|
|-|
|**Disciplina**: Análisis RUP<br>**Enfoque**: Diagramas de colaboración MVC|

</div>

## clases de análisis identificadas

### clases de vista (boundary)

#### CrearAsignaturaView
**Estereotipo**: Vista (Boundary)  
**Responsabilidades**:
- Presentar el formulario de creación de asignaturas.
- Capturar los datos (código, nombre, créditos, grado) ingresados por el administrador.
- Comunicar el éxito o error tras la operación.
- Manejar la navegación de regreso a la vista de gestión o a la edición de la nueva asignatura.

**Colaboraciones**:
- **Entrada**: Recibe `crearAsignatura()` desde `:Asignaturas Abierto`.
- **Control**: Se comunica con `AsignaturaController`.
- **Salida**: Navega a `:Asignatura Abierta` tras finalizar o a `:Asignaturas Abierto` tras cancelar.

### clases de control

#### AsignaturaController
**Estereotipo**: Control  
**Responsabilidades**:
- Coordinar la lógica de creación.
- Validar la unicidad del código mediante `AsignaturaRepository`.
- Instanciar la nueva `Asignatura` y solicitar su persistencia.

**Colaboraciones**:
- **Vista**: Responde a solicitudes de `CrearAsignaturaView`.
- **Repositorio**: Colabora con `AsignaturaRepository` para validar unicidad y guardar la nueva asignatura.

### clases de entidad (entity)

#### AsignaturaRepository
**Estereotipo**: Entidad  
**Responsabilidades**:
- Verificar si un código de asignatura ya existe.
- Ejecutar la persistencia del nuevo registro.

#### Asignatura
**Estereotipo**: Entidad  
**Responsabilidades**:
- Representar la nueva asignatura académica a crear.

## flujo de colaboración

### secuencia de operaciones

1. **Solicitud**: `:Asignaturas Abierto` → `CrearAsignaturaView.crearAsignatura()`
2. **Creación**: `CrearAsignaturaView` → `AsignaturaController.crear(codigo, nombre, creditos, grado)`
3. **Validación**: `AsignaturaController` → `AsignaturaRepository.existeCodigo(codigo)`
4. **Instanciación**: `AsignaturaController` → `Asignatura`
5. **Persistencia**: `AsignaturaController` → `AsignaturaRepository.guardar(asignatura)`
6. **Retorno**: 
   - Finalizar: `CrearAsignaturaView` → `:Asignatura Abierta`
   - Cancelar: `CrearAsignaturaView` → `:Asignaturas Abierto`

## correspondencia con requisitos

|Requisito del caso de uso|Clase responsable|Método/Colaboración|
|-|-|-|
|Capturar datos|`CrearAsignaturaView`|Formulario de entrada|
|Validar y persistir|`AsignaturaController`|`guardarAsignatura(datos)`|
|Persistir registro|`AsignaturaRepository`|`guardar(datos)`|

**Código fuente:** [colaboracion.puml](../../../../../modelosUML/01-analisis/casos-uso/0-Administrador/crearAsignatura/colaboracion.puml)

## adaptación a los datos reales (v2.0)

> Ampliación de la Entrega 2 (22/12/2026). El análisis anterior se conserva arriba como referencia; esta versión incorpora el [modelo del dominio adaptado](/RUP/00-requisitos/00-modelo-del-dominio/README.md) y las [reglas de planificación](/RUP/00-requisitos/05-reglas-de-planificacion/README.md).

La creación manual sigue el mismo modelo que la importación: la asignatura se crea una vez y se vincula a **una o varias titulaciones**, con su curso, semestre y tipo en cada una.

### cambios respecto al análisis anterior

|Aspecto|Antes|Ahora|Reglas|
|-|-|-|-|
|Titulación|Un único grado obligatorio|Una o varias titulaciones, cada una con curso, semestre y tipo|RP-16|
|Duplicados|Solo por código|Por código y por nombre normalizado|RP-19|

### diagrama de colaboración adaptado

<div align=center>

|![Análisis adaptado: crearAsignatura()](/images/01-analisis/casos-uso/0-Administrador/crearAsignatura/crearAsignatura-analisis-datos-reales.svg)|
|-|
|**Disciplina**: Análisis RUP<br>**Enfoque**: Diagrama de colaboración MVC adaptado a los datos reales|

</div>

### clases nuevas o modificadas

- **CrearAsignaturaView** (Vista, modificada): permite añadir varias filas de plan de estudios (titulación, curso, semestre y tipo).
- **AsignaturaController** (Control, modificada): valida que no exista la asignatura por código ni por nombre normalizado y crea sus vínculos.
- **PlanDeEstudios** (Entidad, nueva): vínculo con cada titulación, con curso, semestre y tipo.

### secuencia de operaciones adaptada

1. `CrearAsignaturaView` → `AsignaturaController.crear(codigo, nombre, creditos, planes)`.
2. Validación de duplicados por código y nombre normalizado.
3. `<<create>>` de `Asignatura` y de un `PlanDeEstudios` por titulación; guardado conjunto.

**Código fuente:** [colaboracion-datos-reales.puml](/modelosUML/01-analisis/casos-uso/0-Administrador/crearAsignatura/colaboracion-datos-reales.puml)

## referencias

- [Especificación detallada: crearAsignatura()](/RUP/00-requisitos/01-casos-de-uso/5-Prototipo/0-Administrador/crearAsignatura/crearAsignatura.md)
- [Diagrama de contexto - Administrador](/images/00-requisitos/01-casos-de-uso/2-DiagramaDeContexto/0-Administrador/DiagramaDeContextoAdministrador.svg)
- [Modelo del dominio](/RUP/00-requisitos/00-modelo-del-dominio/README.md)
- [AGENTES.md](/AGENTES.md) - Metodología de análisis RUP
