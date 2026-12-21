<div align="right">

|[🏠️](/RUP/README.md)|[ 📊](/images/00-requisitos/01-casos-de-uso/2-DiagramaDeContexto/0-Administrador/DiagramaDeContextoAdministrador.svg)|[Detalle](/RUP/00-requisitos/01-casos-de-uso/5-Prototipo/0-Administrador/importarAsignaturas/importarAsignaturas.md)|**Análisis**|[Diseño](/RUP/02-diseño/casos-uso/0-Administrador/importarAsignaturas/README.md)|[Desarrollo](/RUP/03-desarrollo/casos-uso/0-Administrador/importarAsignaturas/README.md)|Pruebas|
|-|-|-|-|-|-|-|

</div>

# Davidario > importarAsignaturas > Análisis

## información del artefacto

- **Proyecto**: Davidario - Sistema de Gestión de Exámenes
- **Fase RUP**: Elaboración
- **Disciplina**: Análisis
- **Versión**: 1.0
- **Fecha**: 25/05/2026
- **Autor**: Alejandro Juárez

## propósito

Análisis de colaboración del caso de uso `importarAsignaturas()` mediante el patrón MVC, identificando las clases de análisis, sus responsabilidades y colaboraciones necesarias para cumplir con los requisitos de importación masiva de asignaturas desde un archivo.

## diagrama de colaboración

<div align=center>

|![Análisis: importarAsignaturas()](/images/01-analisis/casos-uso/0-Administrador/importarAsignaturas/importarAsignaturas-analisis.svg)|
|-|
|**Disciplina**: Análisis RUP<br>**Enfoque**: Diagramas de colaboración MVC|

</div>

## clases de análisis identificadas

### clases de vista (boundary)

#### ImportarAsignaturasView
**Estereotipo**: Vista (Boundary)  
**Responsabilidades**:
- Presentar la interfaz de importación y obtener el formato requerido.
- Capturar el archivo seleccionado por el administrador.
- Mostrar los resultados de la importación (éxito/error).
- Manejar la navegación de retorno a la vista de gestión.

**Colaboraciones**:
- **Entrada**: Recibe `importarAsignaturas()` desde `:Asignaturas Abierto`.
- **Control**: Se comunica con `AsignaturaController`.
- **Salida**: Navega de regreso a `:Asignaturas Abierto`.

### clases de control

#### AsignaturaController
**Estereotipo**: Control  
**Responsabilidades**:
- Coordinar el flujo de importación masiva.
- Proporcionar la estructura/formato requerido para la importación.
- Solicitar el procesamiento y guardado de las asignaturas al repositorio.

**Colaboraciones**:
- **Vista**: Responde a solicitudes de `ImportarAsignaturasView`.
- **Repositorio**: Delega la persistencia masiva a `AsignaturaRepository`.

### clases de entidad (entity)

#### AsignaturaRepository
**Estereotipo**: Entidad  
**Responsabilidades**:
- Procesar y persistir el lote de asignaturas importadas.

#### Asignatura
**Estereotipo**: Entidad  
**Responsabilidades**:
- Representar las asignaturas individuales procesadas.

## flujo de colaboración

### secuencia de operaciones

1. **Solicitud**: `:Asignaturas Abierto` → `ImportarAsignaturasView.importarAsignaturas()`
2. **Obtención formato**: `ImportarAsignaturasView` → `AsignaturaController.obtenerFormatoRequerido()`
3. **Importación**: `ImportarAsignaturasView` → `AsignaturaController.importar(archivo)`
4. **Persistencia**: `AsignaturaController` → `AsignaturaRepository.guardarLote(asignaturas)`
5. **Resultado**: `ImportarAsignaturasView` → `:Asignaturas Abierto` (mostrar resultado o cancelar)

## correspondencia con requisitos

|Requisito del caso de uso|Clase responsable|Método/Colaboración|
|-|-|-|
|Seleccionar archivo|`ImportarAsignaturasView`|Interfaz de usuario|
|Procesar datos|`AsignaturasController`|`importar(archivo)`|
|Persistir datos masivos|`AsignaturaRepository`|`procesarImportacion(datos)`|

**Código fuente:** [colaboracion.puml](../../../../../modelosUML/01-analisis/casos-uso/0-Administrador/importarAsignaturas/colaboracion.puml)

## adaptación a los datos reales (v2.0)

> Ampliación de la Entrega 2 (22/12/2026). El análisis anterior se conserva arriba como referencia; esta versión incorpora el [modelo del dominio adaptado](/RUP/00-requisitos/00-modelo-del-dominio/README.md) y las [reglas de planificación](/RUP/00-requisitos/05-reglas-de-planificacion/README.md).

Con los datos reales, importar asignaturas significa importar el **plan de estudios**: una misma asignatura aparece en varias titulaciones, con un curso, un semestre y un tipo (obligatoria u optativa) que pueden cambiar en cada una. La importación crea cada asignatura **una sola vez** y registra sus vínculos con las titulaciones.

### cambios respecto al análisis anterior

|Aspecto|Antes|Ahora|Reglas|
|-|-|-|-|
|Unidad importada|Asignatura de un único grado|Fila del plan de estudios: titulación, curso, semestre, tipo y asignatura|RP-16|
|Identificación|Por nombre, tal como llega|Por código o por nombre normalizado (sin acentos, mayúsculas ni espacios sobrantes)|RP-19|
|Asignaturas repetidas|Se duplican|Se reutiliza la asignatura existente y solo se añade el vínculo con la titulación|RP-16|
|Guardado|Directo|Vista previa (altas, vínculos, duplicados y errores) y guardado en una transacción|—|

### diagrama de colaboración adaptado

<div align=center>

|![Análisis adaptado: importarAsignaturas()](/images/01-analisis/casos-uso/0-Administrador/importarAsignaturas/importarAsignaturas-analisis-datos-reales.svg)|
|-|
|**Disciplina**: Análisis RUP<br>**Enfoque**: Diagrama de colaboración MVC adaptado a los datos reales|

</div>

### clases nuevas o modificadas

- **ImportarAsignaturasView** (Vista, modificada): muestra el formato del plan de estudios y la vista previa antes de confirmar.
- **AsignaturaController** (Control, modificada): normaliza los nombres, resuelve las asignaturas existentes y separa altas de vínculos nuevos.
- **TitulacionRepository** (Entidad, nueva): comprueba que cada titulación del fichero existe.
- **AsignaturaRepository** (Entidad, modificada): busca asignaturas por código o nombre normalizado y guarda las nuevas.
- **PlanDeEstudiosRepository** (Entidad, nueva): guarda los vínculos titulación–asignatura con curso, semestre y tipo.
- **ImportResult** (Entidad, modificada): resume altas, vínculos, duplicados y errores por fila.

### secuencia de operaciones adaptada

1. `ImportarAsignaturasView` → `AsignaturaController.previsualizar(archivo)`.
2. Por cada fila: comprobar la titulación (`TitulacionRepository.existe()`), normalizar el nombre y buscar la asignatura (`buscarPorCodigoONombreNormalizado()`).
3. Clasificar cada fila como asignatura nueva, vínculo nuevo, duplicado o error, y crear el `ImportResult`.
4. Tras la confirmación: `guardarNuevas()` y `PlanDeEstudiosRepository.guardarLote()` en una única transacción.

**Código fuente:** [colaboracion-datos-reales.puml](/modelosUML/01-analisis/casos-uso/0-Administrador/importarAsignaturas/colaboracion-datos-reales.puml)

## referencias

- [Especificación detallada: importarAsignaturas()](/RUP/00-requisitos/01-casos-de-uso/5-Prototipo/0-Administrador/importarAsignaturas/importarAsignaturas.md)
- [Diagrama de contexto - Administrador](/images/00-requisitos/01-casos-de-uso/2-DiagramaDeContexto/0-Administrador/DiagramaDeContextoAdministrador.svg)
- [Modelo del dominio](/RUP/00-requisitos/00-modelo-del-dominio/README.md)
- [AGENTES.md](/AGENTES.md) - Metodología de análisis RUP
