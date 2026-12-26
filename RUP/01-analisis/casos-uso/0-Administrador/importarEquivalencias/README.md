<div align="right">

|[🏠️](/RUP/README.md)|[ 📊](/images/00-requisitos/01-casos-de-uso/2-DiagramaDeContexto/0-Administrador/DiagramaDeContextoAdministradorDatosReales.svg)|[Casos de uso](/RUP/00-requisitos/01-casos-de-uso/1-CasosDeUso/README.md)|[Detalle](/RUP/00-requisitos/01-casos-de-uso/5-Prototipo/0-Administrador/importarEquivalencias/importarEquivalencias.md)|**Análisis**|[Diseño](/RUP/02-diseño/casos-uso/0-Administrador/importarEquivalencias/README.md)|[Desarrollo](/RUP/03-desarrollo/casos-uso/0-Administrador/importarEquivalencias/README.md)|Pruebas|
|-|-|-|-|-|-|-|-|

</div>

# Davidario > importarEquivalencias > Análisis

## información del artefacto

- **Proyecto**: Davidario - Sistema de Gestión de Exámenes
- **Fase RUP**: Elaboración (Entrega 2: adaptación a los datos reales)
- **Disciplina**: Análisis
- **Versión**: 1.0
- **Fecha**: 22/12/2026
- **Autor**: Alejandro Juárez

## propósito

Análisis de colaboración del caso de uso `importarEquivalencias()` mediante el patrón MVC: carga de los grupos de equivalencia desde el fichero de Ordenación Académica, con normalización de nombres y vista previa antes de guardar.

## diagrama de colaboración

<div align=center>

|![Análisis: importarEquivalencias()](/images/01-analisis/casos-uso/0-Administrador/importarEquivalencias/importarEquivalencias-analisis.svg)|
|-|
|**Disciplina**: Análisis RUP<br>**Enfoque**: Diagramas de colaboración MVC|

</div>

## clases de análisis identificadas

### clases de vista (boundary)

#### ImportarEquivalenciasView
**Estereotipo**: Vista (Boundary)  
**Responsabilidades**:
- Mostrar el formato requerido: una fila por asignatura con el identificador de su grupo.
- Seleccionar el fichero (Excel o texto).
- Presentar la vista previa: grupos nuevos, grupos modificados, asignaturas no encontradas y conflictos.
- Solicitar la confirmación.

### clases de control

#### EquivalenciaController
**Estereotipo**: Control  
**Responsabilidades**:
- Leer y validar el fichero.
- Normalizar los nombres y resolver cada asignatura por código o nombre normalizado (RP-19).
- Detectar asignaturas inexistentes y asignaturas que ya pertenecen a otro grupo.
- Guardar los grupos en una única transacción tras la confirmación.

### clases de entidad (entity)

#### AsignaturaRepository
**Estereotipo**: Entidad  
**Responsabilidades**:
- Buscar asignaturas por código o por nombre normalizado.

#### GrupoEquivalenciaRepository
**Estereotipo**: Entidad  
**Responsabilidades**:
- Guardar el lote de grupos de equivalencia.

#### GrupoDeEquivalencia
**Estereotipo**: Entidad  
**Responsabilidades**:
- Conjunto de asignaturas que se examinan juntas (RP-17).

#### ImportResult
**Estereotipo**: Entidad  
**Responsabilidades**:
- Resumen de la importación: altas, modificaciones y errores por fila.

## flujo de colaboración

### secuencia de operaciones

1. **Inicio**: `:Equivalencias Abierto` → `ImportarEquivalenciasView.importarEquivalencias()`.
2. **Formato**: la vista muestra el formato con `obtenerFormatoRequerido()`.
3. **Vista previa**: `EquivalenciaController.previsualizar(archivo)` normaliza los nombres, resuelve cada asignatura con `AsignaturaRepository` y crea un `ImportResult`.
4. **Confirmación**: `EquivalenciaController.confirmar(importResult)` crea los `GrupoDeEquivalencia` y los guarda con `guardarLote()` en una transacción.
5. **Retorno**: `mostrarResultado()` o `cancelarImportacion()` hacia `:Equivalencias Abierto`.

## correspondencia con requisitos

|Requisito|Clase responsable|Método/Colaboración|
|-|-|-|
|Importar las equivalencias desde un fichero (RP-18)|`EquivalenciaController`|`previsualizar()` y `confirmar()`|
|Normalizar nombres para resolver asignaturas (RP-19)|`AsignaturaRepository`|`buscarPorCodigoONombreNormalizado()`|
|Revisar antes de guardar|`ImportarEquivalenciasView`|Vista previa con `ImportResult`|
|Guardar todo o nada|`GrupoEquivalenciaRepository`|`guardarLote()` en transacción|

**Código fuente:** [colaboracion.puml](/modelosUML/01-analisis/casos-uso/0-Administrador/importarEquivalencias/colaboracion.puml)

## referencias

- [Casos de uso incorporados con los datos reales](/RUP/00-requisitos/01-casos-de-uso/1-CasosDeUso/README.md)
- [Reglas de planificación](/RUP/00-requisitos/05-reglas-de-planificacion/README.md) (RP-17 a RP-19)
- [Modelo del dominio adaptado](/RUP/00-requisitos/00-modelo-del-dominio/README.md)
- [Flujos de datos](/RUP/01-analisis/flujos-de-datos/README.md)
- [AGENTES.md](/AGENTES.md) - Metodología de análisis RUP
