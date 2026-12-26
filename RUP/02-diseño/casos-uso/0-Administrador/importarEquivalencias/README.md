<div align="right">

|[🏠️](/RUP/README.md)|[ 📊](/images/00-requisitos/01-casos-de-uso/2-DiagramaDeContexto/0-Administrador/DiagramaDeContextoAdministradorDatosReales.svg)|[Detalle](/RUP/00-requisitos/01-casos-de-uso/5-Prototipo/0-Administrador/importarEquivalencias/importarEquivalencias.md)|[🔍 Análisis](/RUP/01-analisis/casos-uso/0-Administrador/importarEquivalencias/README.md)|**Diseño**|[Desarrollo](/RUP/03-desarrollo/casos-uso/0-Administrador/importarEquivalencias/README.md)|Pruebas|
|-|-|-|-|-|-|-|

</div>

# Davidario > importarEquivalencias > Diseño

## información del artefacto

- **Proyecto**: Davidario - Sistema de Gestión de Exámenes
- **Fase RUP**: Construcción (Entrega 3: adaptación a los datos reales)
- **Disciplina**: Diseño
- **Versión**: 1.0
- **Fecha**: 26/12/2026
- **Autor**: Alejandro Juárez

## propósito

Carga de los grupos de equivalencia desde un fichero Excel, CSV o de texto, con una vista previa de lo que se va a guardar.

## diagrama de secuencia de diseño

<div align=center>

|![Diseño de Secuencia: importarEquivalencias()](/images/02-diseño/casos-uso/0-Administrador/importarEquivalencias/secuencia-diseño.svg)|
|-|
|[Código PlantUML](/modelosUML/02-diseño/casos-uso/0-Administrador/importarEquivalencias/secuencia-diseño.puml)|

</div>

## especificación de componentes

### frontend (react)

#### ImportarEquivalenciasView (Component)
- Indica el tipo de datos, el título y el requisito previo a la pantalla común.

#### ImportarDatos (Component)
- Pantalla común a las seis importaciones: formato, plantilla, fichero o texto pegado, y confirmación.
- Cualquier cambio en los datos descarta la vista previa.

#### VistaPrevia (Component)
- Muestra el resumen y los elementos por estado, empezando por los errores, con las filas del fichero.

### backend (nestjs)

|Método y ruta|Función|Respuestas|
|-|-|-|
|`GET /equivalencias/importar/formato`|Columnas admitidas, con su descripción y un ejemplo.|200|
|`POST /equivalencias/importar/previsualizar`|Analiza el fichero sin guardar nada.|200, 400, 413|
|`POST /equivalencias/importar/confirmar`|Repite el análisis y guarda los grupos nuevos y actualizados.|200, 400, 409, 413|

Todas las rutas exigen el rol `Admin` (`JwtRolesGuard`).

### decisiones de diseño

- **Una fila por asignatura**, con el nombre de su grupo repetido. La asignatura se identifica por su código o, si falta, por su nombre normalizado (RP-19), incluidos los que recibe en cada titulación.
- **Un grupo con algún error no se guarda**, porque un grupo incompleto juntaría mal los exámenes. Los demás sí se importan.
- **Importar solo añade**: las asignaturas de un grupo que no figuran en el fichero se conservan. Para quitarlas está `editarEquivalencia()`.
- **Confirmación sin estado en el servidor**: el fichero se envía de nuevo con la `huella` de la vista previa. Si los datos han cambiado, se responde 409 y no se guarda nada.

## trazabilidad con análisis

|Análisis|Diseño|
|-|-|
|`ImportarEquivalenciasView`|`ImportarEquivalenciasView` + `ImportarDatos` + `VistaPrevia`|
|`EquivalenciaController`|`ImportacionController` + `ImportacionService`|
|`buscarPorCodigoONombreNormalizado()`|`EquivalenciasImportador.analizar()`|
|`guardarLote()`|`EquivalenciasImportador.guardar()` dentro de la transacción|
|`ImportResult`|Respuesta de la vista previa: resumen, elementos y huella|

## referencias

- [Análisis: importarEquivalencias()](/RUP/01-analisis/casos-uso/0-Administrador/importarEquivalencias/README.md)
- [Arquitectura y secuencias de los datos reales](/RUP/02-diseño/arquitectura-datos-reales/README.md)
- [Modelo de datos adaptado](/RUP/02-diseño/modelo-de-datos-reales/README.md)
- [Reglas de planificación](/RUP/00-requisitos/05-reglas-de-planificacion/README.md) (RP-17 a RP-19)
