# Davidario > Diseño > Algoritmo de generación del calendario

> |[🏠️](/RUP/README.md)|[🔍 Análisis](/RUP/01-analisis/README.md)|[📂 Diseño](/RUP/02-diseño/README.md)|[Modelo de datos](/RUP/02-diseño/modelo-de-datos-reales/README.md)|**Algoritmo de generación**|
> |-|-|-|-|-|

## información del artefacto

- **Proyecto**: Davidario - Sistema de Gestión de Exámenes
- **Fase RUP**: Elaboración (Entrega 2: adaptación a los datos reales)
- **Disciplina**: Diseño
- **Versión**: 1.0
- **Fecha**: 22/12/2026
- **Autor**: Alejandro Juárez

## propósito

Diseñar el algoritmo que usa `MotorDeGeneracion` (ver el [análisis adaptado de generarCalendario](/RUP/01-analisis/casos-uso/0-Administrador/generarCalendario/README.md#adaptación-a-los-datos-reales-v20)) para colocar los exámenes de una convocatoria cumpliendo las [reglas de planificación](/RUP/00-requisitos/05-reglas-de-planificacion/README.md). Sustituye al algoritmo actual de `examenes.service.ts`, que solo separa por grado y año, usa un aula por examen a capacidad completa y empareja exámenes y asignaturas por texto.

## enfoque

Se elige un **algoritmo voraz con ordenación por dificultad** (el examen más difícil de colocar va primero y ocupa el primer hueco válido de menor coste):

- **Es suficiente para el tamaño del problema**: unos 190 exámenes, 17 días hábiles y 4 franjas, es decir, unas 13.000 evaluaciones de hueco por generación.
- **Es explicable**: cada examen sin asignar tiene un motivo concreto, que el administrador puede resolver editando el examen o la convocatoria.
- **Es determinista**: con los mismos datos se obtiene el mismo calendario, lo que permite comparar versiones y probarlo.
- **Separa reglas duras y blandas**: las duras descartan huecos, y las blandas solo encarecen un hueco y generan avisos.

Una búsqueda exhaustiva o un solver de restricciones daría mejores soluciones en casos límite, pero añade una dependencia y hace los resultados más difíciles de explicar. Queda como mejora posible si la comparación con el calendario real (Entrega 4) lo justifica.

## diagrama de actividad

<div align=center>

|![Algoritmo de generación](/images/02-diseño/algoritmo-de-generacion/algoritmo-generacion.svg)|
|:-:|
|[Código PlantUML](/modelosUML/02-diseño/algoritmo-de-generacion/algoritmo-generacion.puml)|

</div>

## fase 1: construcción de exámenes

1. Tomar las filas de `PlanDeEstudios` del semestre de la convocatoria (RP-01).
2. Agrupar las asignaturas con una estructura *union-find*:
   - una asignatura compartida por varias titulaciones es un solo examen (RP-16);
   - las asignaturas de un mismo `GrupoEquivalencia` se unen en un solo examen (RP-17).
3. Para cada examen se calcula:
   - **grupos afectados**: los pares *grado + curso* de sus filas del plan de estudios, cada uno con su tipo (obligatoria u optativa) en ese grupo;
   - **alumnos**: el valor de `Examen.numAlumnos`: los matriculados por defecto, o la previsión que indique el administrador (ver [decisiones confirmadas por el cliente](#decisiones-confirmadas-por-el-cliente));
   - **profesores candidatos**: los de `ProfesorAsignatura` para sus asignaturas;
   - **días disponibles**: los días hábiles, no festivos, dentro de la ventana de todos sus cursos (RP-02, RP-04).
4. Los exámenes con `horaEspecial` o ya confirmados se respetan tal como están.

## fase 2: ordenación por dificultad

Primero se colocan los exámenes fijados a mano. El resto se ordena por estos criterios, en este orden:

|Orden|Criterio|Motivo|
|-|-|-|
|1|Más grupos *grado + curso* afectados (descendente)|Cada grupo añade restricciones de alumnos; es el criterio de la Ficha del proyecto|
|2|Más alumnos (descendente)|Necesitan más aulas y tienen menos huecos con aforo suficiente|
|3|Menos días disponibles (ascendente)|Por ejemplo, los de 4.º curso con ventana de una semana|
|4|Código del examen (ascendente)|Desempate estable para que el resultado sea determinista|

## fase 3: asignación

Para cada examen, en el orden anterior:

### 3.1 Huecos candidatos y reglas duras

Un **hueco** es un par (día, franja) dentro de los días disponibles del examen. Se descarta si incumple alguna regla dura frente a los exámenes ya colocados:

|Regla|Comprobación|
|-|-|
|RP-09|Ningún otro examen de un grupo común en la misma franja, salvo que ambos sean optativas en ese grupo|
|RP-10|Ningún otro examen de un grupo común el mismo día si alguno de los dos es obligatorio en ese grupo|
|RP-14|Si el profesor responsable ya tiene otro examen en esa franja, se busca otro candidato; si no queda ninguno, se descarta el hueco|

Para comprobar RP-09 y RP-10 en tiempo constante se mantiene un índice `ocupacion[grupo][día] → lista de (franja, tipo)`.

### 3.2 Coste de un hueco (reglas blandas)

Los huecos válidos se ordenan por un coste, de menor a mayor:

|Componente|Peso orientativo|Regla|
|-|-|-|
|Cada grupo que queda sin día libre (examen el día hábil anterior o siguiente, si su ventana exige día libre)|100|RP-12, RP-13|
|Cada aula adicional que necesitaría el examen en esa franja|10|RP-08|
|Posición del día dentro de la ventana (antes es mejor)|1 por día|Deja margen a los exámenes que vienen después|

Los pesos son parámetros del motor, no constantes del código, y se ajustarán con los datos reales en la Entrega 4.

### 3.3 Reparto en aulas

Cada aula ofrece, en cada franja, **dos plazas de examen** de `floor(capacidad / 2)` puestos cada una (RP-05, RP-06): un examen solo ocupa una plaza, y dos exámenes intercalados ocupan una cada uno. Para repartir `n` alumnos:

1. Si cabe en **una sola plaza**, se elige la plaza libre más pequeña que alcance, prefiriendo las de aulas que ya tienen otro examen (RP-08).
2. Si no, se toman plazas de mayor a menor hasta cubrir `n`. Así se obtiene el **menor número de aulas** posible. Después, la última plaza se sustituye por la más pequeña que cubra el resto, para no desperdiciar puestos.
3. Un examen no ocupa las dos plazas de la misma aula: ya llenaría el aula completa sin dejar el puesto libre entre alumnos.
4. Si las plazas libres de la franja no alcanzan, se prueba el siguiente hueco. Si ningún hueco tiene aforo suficiente, el examen queda `SIN_ASIGNAR` con el motivo *aforo insuficiente*.

Cada `AsignacionAula` guarda su número de alumnos, y la suma es igual al total del examen.

### 3.4 Profesores y vigilantes

1. **Responsable**: el primer profesor candidato libre en la franja (RP-14), en la primera aula.
2. **Vigilantes**: uno por cada aula adicional (RP-15). Se elige entre los profesores libres en la franja, prefiriendo los candidatos del examen y, después, los que llevan menos vigilancias en la convocatoria, para repartir la carga.
3. Si no hay vigilante libre, el aula queda sin vigilante y se genera un **aviso**. No impide colocar el examen: el administrador lo asigna con `asignarProfesorAExamen()`.

### 3.5 Exámenes sin asignar

Si se descartan todos los huecos, el examen queda `SIN_ASIGNAR` y `motivoSinAsignar` indica **la regla que más huecos descartó** y los exámenes con los que choca, por ejemplo: *"RP-10: coincide en todos los días disponibles con exámenes obligatorios de GTEL 2.º"*.

## pseudocódigo

```text
generar(convocatoria):
    examenes  ← construirExamenes(convocatoria)                # fase 1
    fijados   ← examenes con horaEspecial o CONFIRMADO
    pendientes← ordenarPorDificultad(examenes − fijados)       # fase 2
    estado    ← nuevoEstado(convocatoria)                      # ocupación de grupos, aulas y profesores
    para cada e en fijados: estado.registrar(e)
    resultado ← nuevo GeneracionResult

    para cada e en pendientes:                                 # fase 3
        huecos ← [ (d, f) para d en diasDisponibles(e), f en franjas(convocatoria) ]
        validos, descartes ← validador.filtrarReglasDuras(e, huecos, estado)
        si validos está vacío:
            e.sinAsignar(motivo(descartes)); resultado.añadirSinAsignar(e); continuar
        colocado ← falso
        para cada h en ordenarPorCoste(validos, e, estado):
            aulas ← repartirEnAulas(e.numAlumnos, estado.plazasLibres(h))
            si aulas ≠ nulo:
                profesores ← asignarProfesores(e, h, aulas, estado)
                e.asignar(h, aulas, profesores); estado.registrar(e)
                resultado.añadirAsignado(e, validador.avisos(e, h, estado))
                colocado ← verdadero; salir
        si no colocado:
            e.sinAsignar("aforo insuficiente"); resultado.añadirSinAsignar(e)

    devolver resultado
```

## validación del diseño

El algoritmo se validará en la Entrega 4 con los **mismos datos** del calendario real de enero de 2027, comparando estas métricas con las del calendario hecho a mano ([estudio de los datos reales](/RUP/00-requisitos/04-datos-reales/README.md)):

|Métrica|Calendario real|Objetivo de Davidario|
|-|-|-|
|Pares de exámenes del mismo grupo el mismo día, incumpliendo RP-10|8|0|
|Pares en días consecutivos (avisos de RP-12)|100, en 40 de 64 grupos|Menos que el calendario real|
|Exámenes sin asignar|0|0, o con un motivo que el administrador pueda resolver|
|Aulas por examen (máximo)|6|Igual o menos|

Para las pruebas unitarias (Entrega 3) se usarán datos **ficticios** con casos pequeños y conocidos: dos optativas del mismo curso en la misma franja, un examen que necesita tres aulas, dos exámenes que comparten aula, una ventana de una semana sin día libre y un examen imposible de colocar.

## decisiones confirmadas por el cliente

1. **Alumnos matriculados y, a veces, previsiones.** El cliente planifica con los **alumnos matriculados**, y en algunos exámenes con una **previsión** de presentados. Por eso, en el calendario real, unos 36 de los ~190 exámenes tienen más matriculados que el aforo a la mitad de sus aulas. Por ejemplo, un examen de 401 alumnos ocupa 6 aulas que, a la mitad, suman 228 puestos. En el diseño, `Examen.numAlumnos` toma por defecto el número de matriculados y el administrador puede sustituirlo por una previsión antes de generar. El reparto en aulas usa siempre ese valor.
2. **Exámenes en línea.** La modalidad *Online* se modela como un **aula virtual sin límite de aforo** que queda fuera del reparto en aulas físicas.

## cuestiones abiertas

1. **Pesos del coste.** Los pesos de la sección 3.2 son orientativos y se ajustarán con los datos reales.

## referencias

- [Reglas de planificación](/RUP/00-requisitos/05-reglas-de-planificacion/README.md)
- [Modelo de datos adaptado](/RUP/02-diseño/modelo-de-datos-reales/README.md)
- [Análisis adaptado de generarCalendario](/RUP/01-analisis/casos-uso/0-Administrador/generarCalendario/README.md)
- [Flujos de datos: generación](/RUP/01-analisis/flujos-de-datos/README.md)
- [Estudio de los datos reales](/RUP/00-requisitos/04-datos-reales/README.md)
