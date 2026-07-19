# Avakot el Impredecible — análisis del `.bic` 64 (niveles 1–16)

## Resultado

El BIC contiene 16 entradas de historial. Totales finales: **Brujo 7 / Paladín Oscuro 4 / Ladrón Cofrade 5**. Raza: **Humano**.

La copia local `./avakotelimpred64.bic` tiene 516.127 bytes y SHA-256 `caa5cfe029ca06adcf9dbdf0d09fd3b9120abe43fd6c57712a22b2c95a853a22`, idéntico al origen.

## Características

| Momento | FUE | DES | CON | INT | SAB | CAR |
|---------|----:|----:|----:|----:|----:|----:|
| Creación inferida | 16 | 14 | 12 | 12 | 8 | 14 |
| Nivel 4 (+INT) | 16 | 14 | 12 | 13 | 8 | 14 |
| Nivel 8 (+INT) | 16 | 14 | 12 | 14 | 8 | 14 |
| Nivel 12 (+FUE) | 17 | 14 | 12 | 14 | 8 | 14 |
| Nivel 16 (+FUE) | 18 | 14 | 12 | 14 | 8 | 14 |

La creación se infiere restando los cuatro `LvlStatAbility` de los campos raíz finales. El orden compacto usado abajo es **FUE/DES/CON/INT/SAB/CAR**.
Con la tabla de costes vigente, la base suma **30/30 puntos** (10+6+4+4+0+6); Humano no aplica ajustes raciales a características.

## Progresión nivel a nivel

`PH` muestra **ganados / gastados / remanente final**. `★` marca dotes elegidas; el resto son automáticas o de clase. Un rango transcláseo cuesta 2 puntos.

| N | Clase | PH + / − / rem. | Rangos comprados en el nivel → acumulado | Dotes nuevas registradas | Características |
|--:|-------|----------------:|------------------------------------------|--------------------------|-----------------|
| 1 | Brujo 1 | +16 / −0 / 16 | — | ★ Competencia con arma marcial (espadón); ★ Dureza; automáticas Humano/Brujo/PB (22; ver detalle) | 16/14/12/12/8/14 |
| 2 | Brujo 2 | +4 / −20 / 0 | Concentración +5 → 5; Usar objeto mágico +5 → 5; Intimidar +5 → 5; Disfrazarse +5 → 5 | — | 16/14/12/12/8/14 |
| 3 | Brujo 3 | +4 / −3 / 1 | Engañar +3 → 3 | Reducción del daño 1; ★ Ataque poderoso | 16/14/12/12/8/14 |
| 4 | Paladín Oscuro 1 | +4 / −0 / 5 | — | Paquete automático de Paladín Oscuro (34; ver detalle) | 16/14/12/13/8/14 (+INT) |
| 5 | Paladín Oscuro 2 | +4 / −8 / 1 | Esconderse +8 → 8 | Imposición de manos; Bendición oscura | 16/14/12/13/8/14 |
| 6 | Paladín Oscuro 3 | +4 / −4 / 1 | Moverse sigilosamente +3 → 3; Montar +1 → 1 | Salud divina; Aura de desesperación; ★ Matón | 16/14/12/13/8/14 |
| 7 | Brujo 4 | +4 / −0 / 5 | — | Engañar Objeto | 16/14/12/13/8/14 |
| 8 | Brujo 5 | +5 / −10 / 0 | Usar objeto mágico +4 → 9; Reunir información +3 → 3 (6 pt., transclásea) | — | 16/14/12/14/8/14 (+INT) |
| 9 | Paladín Oscuro 4 | +5 / −2 / 3 | Piruetas +1 → 1 (2 pt., transclásea) | Expulsar o reprender muertos vivientes; ★ Escudo divino | 16/14/12/14/8/14 |
| 10 | Brujo 6 | +5 / −8 / 0 | Conocimiento de conjuros +8 → 8 | — | 16/14/12/14/8/14 |
| 11 | Ladrón Cofrade 1 | +9 / −0 / 9 | — | Soltura con una habilidad (Diplomacia); Ataque furtivo (+1d6); Soltura con una habilidad (Engañar); Soltura con una habilidad (Falsificar) | 16/14/12/14/8/14 |
| 12 | Ladrón Cofrade 2 | +9 / −0 / 18 | — | Esquiva asombrosa; ★ Pericia en combate; ★ Pericia en combate mejorada | 17/14/12/14/8/14 (+FUE) |
| 13 | Ladrón Cofrade 3 | +9 / −0 / 27 | — | Ataque furtivo (+2d6); Soltura con una habilidad (Reunir información); Reputación +1 | 17/14/12/14/8/14 |
| 14 | Ladrón Cofrade 4 | +9 / −36 / 0 | Escuchar +17 → 17; Avistar +11 → 11; Piruetas +4 → 5 (8 pt., transclásea) | Reputación +2; ★ Lucha a ciegas | 17/14/12/14/8/14 |
| 15 | Brujo 7 | +5 / −4 / 1 | Usar objeto mágico +4 → 13 | Reducción del daño 2; ★ Voluntad de hierro | 17/14/12/14/8/14 |
| 16 | Ladrón Cofrade 5 | +9 / −10 / 0 | Escuchar +2 → 19; Avistar +8 → 19 | Ataque furtivo (+3d6); Reputación +3; Esquiva asombrosa mejorada | 18/14/12/14/8/14 (+FUE) |

Los niveles sin rangos comprados representan puntos conservados en el banco: el vector de 39 habilidades contiene ceros y el banco crece. No son datos ausentes. Parte de ese remanente supera el máximo de 4 puntos que admite actualmente el planner; se detalla al final.

### Paquetes automáticos extensos

- **Nivel 1:** (PB) Varita de emociones; (PB) Bolsa de dados; (PB) Herramientas del jugador; Competencia con arma (sencilla); Aprendizaje rápido; (PB) Guardar personaje; (PB) Ausente; (PB) Controlar Convocados; Derribo; Desarme; Embestida; Combatir a la defensiva; Defensa total; Competencia con armadura (ligera); Cargar; Daño atenuado; Fintar; Presa; Romper arma; Arrollar; Prestar ayuda; Explosión Sobrenatural.
- **Nivel 4:** Competencia con escudo; Castigar al bien; Competencia con arma marcial (espada corta); Competencia con arma marcial (hacha arrojadiza); Competencia con arma marcial (hacha de mano); Competencia con arma marcial (kukri); Competencia con arma marcial (martillo ligero); Competencia con arma marcial (cimitarra); Competencia con arma marcial (espada larga); Competencia con arma marcial (estoque); Competencia con arma marcial (hacha de batalla); Competencia con arma marcial (mangual ligero); Competencia con arma marcial (martillo de guerra); Competencia con arma marcial (alabarda); Competencia con arma marcial (gran hacha); Competencia con arma marcial (guadaña); Competencia con arma marcial (mangual pesado); Competencia con arma marcial (arco corto); Competencia con arma marcial (arco largo); Competencia con arma marcial (tridente); Competencia con arma marcial (pico ligero); Competencia con arma marcial (pico pesado); Competencia con arma marcial (alfanje); Competencia con arma marcial (cachiporra); Competencia con arma marcial (mazo); Competencia con arma marcial (aguijada); Competencia con armadura (intermedia); Competencia con armadura (pesada); Competencia con arma marcial (lanza de caballería); Detectar el bien; Competencia con arma marcial (lanza de guerra); Competencia con arma marcial (espadón enorme); Competencia con arma marcial (mazo enorme); Competencia con arma marcial (hacha enorme).

## Dotes elegidas reconstruidas

- Nivel 1: Competencia con arma marcial (espadón); Dureza.
- Nivel 3: Ataque poderoso.
- Nivel 6: Matón.
- Nivel 9: Escudo divino.
- Nivel 12: Pericia en combate; Pericia en combate mejorada.
- Nivel 14: Lucha a ciegas.
- Nivel 15: Voluntad de hierro.

El BIC no guarda un booleano «elegida»: la separación se reconstruye cruzando las nueve entradas seleccionables con los seis huecos generales, el hueco racial humano y los bonus de Ladrón Cofrade 2 y 4. En nivel 1 no distingue qué elección usa el hueco general y cuál el racial. En nivel 12, la lista de dotes permitidas para el bonus de Puerta permite inferir la asignación: Pericia en combate pertenece a esa lista y Pericia en combate mejorada no, por lo que esta última ocupa el hueco general. Lucha a ciegas en nivel 14 ocupa el bonus de Ladrón Cofrade 4.

## Rangos finales de habilidades

| Habilidad | Rangos |
|-----------|-------:|
| Concentración | 5 |
| Esconderse | 8 |
| Escuchar | 19 |
| Moverse sigilosamente | 3 |
| Conocimiento de conjuros | 8 |
| Avistar | 19 |
| Usar objeto mágico | 13 |
| Piruetas | 5 |
| Engañar | 3 |
| Intimidar | 5 |
| Montar | 1 |
| Disfrazarse | 5 |
| Reunir información | 3 |

La suma por fila de los 16 vectores de nivel coincide **39/39** con la `SkillList` raíz. El coste calculado de las asignaciones también coincide con el movimiento del banco en los 16 niveles.

## Dotes globales sin nivel verificable

La lista global contiene 92 dotes; las listas directas de los 16 niveles contienen 85. Las 7 restantes no aparecen en ningún nivel:

- Invocación Seducción (row 1471)
- Invocación Suerte del Oscuro (row 1472)
- Invocación Huir de escena (row 1482)
- Invocación Hechizar monstruo (row 1483)
- Invocación Explosión de Azufre (row 1484)
- Invocación Golpe Horrible (row 1486)
- Invocación Explosión de repulsión (row 1493)

Son invocaciones presentes en el personaje, pero el BIC no permite asignarlas honestamente a un nivel concreto.

## Contraste con revisiones previas

La progresión relevante del `.bic` 63 coincide con la del 64. Frente al 54, clases, características, las siete invocaciones globales y 84 de las 85 dotes históricas permanecen iguales; cambia la elección general de nivel 15: **Voluntad de hierro** sustituye a **Alerta**, mientras Reducción del daño 2 permanece como dote automática de Brujo. Los snapshots 59–62 son una reconstrucción incompleta de nivel 3 y no se mezclan con la progresión final 1–16.

En habilidades, frente al 54 aparece Concentración 5; Intimidar sube de 3 a 5 y Disfrazarse de 1 a 5. Desaparecen Saber (arcano) 1, Poner trampas 1, Saber (otros) 1 y Hablar un idioma 1; Conocimiento de conjuros baja de 13 a 8 y Usar objeto mágico de 14 a 13. El reparto por nivel también se rehízo, por lo que este informe usa exclusivamente los vectores directos del 64.

## Validaciones mecánicas y límite de carryover

- Al entrar en Ladrón Cofrade en el nivel 11 ya constan Engañar 3, Esconderse 8, Intimidar 5, Moverse sigilosamente 3, Reunir información 3 y Matón.
- Ninguna compra excede su tope de rango de clase o transcláseo.
- Las 18 compras suman 105 puntos de habilidad. Solo Reunir información (3 rangos/6 puntos) y Piruetas (5 rangos/10 puntos) se compran como transcláseas; el resto son de clase en el nivel correspondiente.
- Las dotes elegidas cumplen sus requisitos en el nivel correspondiente; Pericia en combate mejorada usa Pericia en combate adquirida antes en el mismo nivel 12.
- Estas son comprobaciones de consistencia mecánica, no una certificación exhaustiva de todas las reglas personalizadas o requisitos roleados; por ejemplo, el BIC no puede demostrar la pertenencia interpretada a un gremio exigida por Ladrón Cofrade.
- **Advertencia:** el historial literal deja más de 4 puntos sin gastar al cerrar los niveles 1 (16), 4 (5), 7 (5), 11 (9), 12 (18) y 13 (27). Aunque las sumas finales son internamente coherentes, esos estados intermedios incumplen el carryover `0..4` configurado hoy en el planner. El gate ya bloquearía L1; si se limitase artificialmente el banco a 4, faltarían puntos para las compras de L2 (20 gastados frente a 8 disponibles), L8 (10 frente a 9) y L14 (36 frente a 13). La progresión literal no es reproducible bajo esa regla actual.

## Trazabilidad

- Evidencia estructural: `.planning/quick/260719-e8e-copiar-y-analizar-avakotelimpred64-bic-h/260719-e8e-BIC-DUMP.json`.
- Cada `LvlStatList[*].SkillList` es un vector directo de deltas de ese nivel, indexado por fila de habilidad; no es una foto acumulada.
- Cada `LvlStatList[*].FeatList` es la lista directa de dotes registradas en ese nivel; tampoco es acumulada.
- Las etiquetas salen de `compiled-classes.ts`, `compiled-feats.ts` y del orden de `compiled-skills.ts`; los costes de clase/transclásea se contrastan con los `defaultClassIds`.