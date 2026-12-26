<div align="right">

|[🏠️](/RUP/README.md)|[📂 Diseño: modelo de datos](/RUP/02-diseño/modelo-de-datos-reales/README.md)|[Desarrollo](/RUP/03-desarrollo/README.md)|**Migración a los datos reales**|
|-|-|-|-|

</div>

# Davidario > Desarrollo > Migración a los datos reales

## información del artefacto

- **Proyecto**: Davidario - Sistema de Gestión de Exámenes
- **Fase RUP**: Construcción (Entrega 3: adaptación a los datos reales)
- **Disciplina**: Implementación
- **Versión**: 1.0
- **Fecha**: 22/12/2026
- **Autor**: Alejandro Juárez

## propósito

Llevar la base de datos al [modelo de datos adaptado](/RUP/02-diseño/modelo-de-datos-reales/README.md) sin perder los datos existentes ni dejar sin funcionar los módulos actuales.

## dos fases

El diseño preveía un único script que añadía lo nuevo y eliminaba lo antiguo. Como los módulos actuales todavía leen las columnas antiguas, se divide en dos:

|Fase|Qué hace|Cuándo|
|-|-|-|
|**1. Ampliación**|Crea las tablas, columnas y enumerados nuevos y copia los datos. No elimina nada|Ahora: `20261222190000_datos_reales_ampliacion`|
|**2. Reducción**|Vuelve a copiar lo creado entretanto, elimina las columnas antiguas y hace obligatorias las nuevas|Cuando los módulos usen el modelo nuevo|

En la fase 2 se eliminan `Asignatura.gradoId`, `Asignatura.anio`, `Examen.asignatura`, `Examen.profesorId` y `Examen.aulaId`; pasan a obligatorios `Asignatura.nombreNormalizado` y `Examen.convocatoriaId`; `Examen.fecha` y `Examen.hora` pasan a opcionales; y `Examen.codigo` pasa a ser único por convocatoria.

## copia de los datos

|Dato|Criterio|
|-|-|
|Plan de estudios|El grado y el curso actuales de cada asignatura, en el semestre 1 y como obligatoria|
|Convocatoria por defecto|Solo si hay exámenes. Abarca sus fechas, con las cuatro franjas habituales, en el curso académico activo o, si no hay ninguno, en el que corresponde al primer examen|
|Asignatura del examen|Por código y, si no, por nombre normalizado, siempre que identifique una sola asignatura|
|Aula y profesor del examen|Una `AsignacionAula` con los valores actuales|
|Hora fuera de las franjas|Se marca como `horaEspecial`|

Lo que no se puede resolver no se inventa: lo lista el script de verificación, para revisarlo a mano.

## migraciones posteriores

|Migración|Qué hace|
|-|-|
|`20261226213000_nombre_por_titulacion`|Añade `PlanDeEstudios.nombre`: el nombre de la asignatura en una titulación, si es distinto|
|`20261226220000_restricciones_aula_y_creditos`|Unifica las restricciones de capacidad y créditos, que solo tenían las bases anteriores a las migraciones, y permite capacidad 0 en un aula virtual|

## aplicación

Desde `src/backend`, con el backend parado. Se usa `prisma migrate` en lugar de `prisma db push`, que crearía las tablas **sin copiar los datos**.

```bash
# Solo en una base de datos ya existente: marca el esquema inicial como aplicado
npx prisma migrate resolve --applied 00000000000000_inicial

npx prisma migrate deploy
npx prisma generate
node scripts/verificar-migracion-datos-reales.js
```

En una base de datos vacía basta con los dos comandos centrales. Si se crea con `src/database-setup.sql`, cuenta como ya existente. El cliente de Prisma generado con este esquema necesita la migración aplicada.

## pruebas

Realizadas en un PostgreSQL temporal, sin usar la base de datos de desarrollo:

|Prueba|Resultado|
|-|-|
|Base con el esquema anterior y datos ficticios (acentos, nombre ambiguo, asignatura inexistente, hora especial, profesor sin aula)|Migración aplicada; casos dudosos listados por la verificación|
|Base vacía|Las dos migraciones se aplican|
|Comparación de ambas bases con `schema.prisma`|Sin diferencias|
|Backend actual con el esquema nuevo|Compila, arranca, y lista, crea y elimina exámenes y asignaturas|
