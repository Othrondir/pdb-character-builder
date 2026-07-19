# Avakot el Impredecible — análisis del `.bic` 54 (niveles 1–16)

## Resultado

El BIC contiene 16 entradas de historial. Totales finales: **Brujo 7 / Paladín Oscuro 4 / Ladrón Cofrade 5**. Raza: **Humano**.

La copia local `./avakotelimpred54.bic` tiene 481.769 bytes y SHA-256 `b409c34859cc8bdc13e2c53e878dfcdeabcf1a7860eb6990cddd0cbff122c5fd`, idéntico al origen.

## Características

| Momento | FUE | DES | CON | INT | SAB | CAR |
|---------|----:|----:|----:|----:|----:|----:|
| Creación inferida | 16 | 14 | 12 | 12 | 8 | 14 |
| Nivel 4 (+INT) | 16 | 14 | 12 | 13 | 8 | 14 |
| Nivel 8 (+INT) | 16 | 14 | 12 | 14 | 8 | 14 |
| Nivel 12 (+FUE) | 17 | 14 | 12 | 14 | 8 | 14 |
| Nivel 16 (+FUE) | 18 | 14 | 12 | 14 | 8 | 14 |

La creación se infiere restando los cuatro `LvlStatAbility` de los campos raíz finales. El orden compacto usado abajo es **FUE/DES/CON/INT/SAB/CAR**.

## Progresión nivel a nivel

`PH` muestra **ganados / gastados / remanente final**. `★` marca dotes elegidas; el resto son automáticas o de clase. Un rango transcláseo cuesta 2 puntos.

| N | Clase | PH + / − / rem. | Rangos comprados en el nivel → acumulado | Dotes nuevas registradas | Características |
|--:|-------|----------------:|------------------------------------------|--------------------------|-----------------|
| 1 | Brujo 1 | +16 / −0 / 16 | — | ★ Competencia con arma marcial (espadón); ★ Dureza; automáticas Humano/Brujo/PB (22; ver detalle) | 16/14/12/12/8/14 |
| 2 | Brujo 2 | +4 / −0 / 20 | — | — | 16/14/12/12/8/14 |
| 3 | Brujo 3 | +4 / −21 / 3 | Saber (arcano) +1 → 1; Conocimiento de conjuros +6 → 6; Saber (otros) +1 → 1; Engañar +3 → 3; Intimidar +3 → 3; Disfrazarse +1 → 1; Reunir información +3 → 3 (6 pt., transclásea) | Reducción del daño 1; ★ Ataque poderoso | 16/14/12/12/8/14 |
| 4 | Paladín Oscuro 1 | +4 / −0 / 7 | — | Paquete automático de Paladín Oscuro (34; ver detalle) | 16/14/12/13/8/14 (+INT) |
| 5 | Paladín Oscuro 2 | +4 / −0 / 11 | — | Imposición de manos; Bendición oscura | 16/14/12/13/8/14 |
| 6 | Paladín Oscuro 3 | +4 / −12 / 3 | Esconderse +8 → 8; Moverse sigilosamente +3 → 3; Montar +1 → 1 | Salud divina; Aura de desesperación; ★ Matón | 16/14/12/13/8/14 |
| 7 | Brujo 4 | +4 / −0 / 7 | — | Engañar Objeto | 16/14/12/13/8/14 |
| 8 | Brujo 5 | +5 / −9 / 3 | Conocimiento de conjuros +5 → 11; Usar objeto mágico +4 → 4 | — | 16/14/12/14/8/14 (+INT) |
| 9 | Paladín Oscuro 4 | +5 / −8 / 0 | Piruetas +4 → 4 (8 pt., transclásea) | Expulsar o reprender muertos vivientes; ★ Escudo divino | 16/14/12/14/8/14 |
| 10 | Brujo 6 | +5 / −5 / 0 | Conocimiento de conjuros +2 → 13; Usar objeto mágico +3 → 7 | — | 16/14/12/14/8/14 |
| 11 | Ladrón Cofrade 1 | +9 / −0 / 9 | — | Soltura con una habilidad (Diplomacia); Ataque furtivo (+1d6); Soltura con una habilidad (Engañar); Soltura con una habilidad (Falsificar) | 16/14/12/14/8/14 |
| 12 | Ladrón Cofrade 2 | +9 / −0 / 18 | — | Esquiva asombrosa; ★ Pericia en combate; ★ Pericia en combate mejorada | 17/14/12/14/8/14 (+FUE) |
| 13 | Ladrón Cofrade 3 | +9 / −0 / 27 | — | Ataque furtivo (+2d6); Soltura con una habilidad (Reunir información); Reputación +1 | 17/14/12/14/8/14 |
| 14 | Ladrón Cofrade 4 | +9 / −32 / 4 | Escuchar +17 → 17; Poner trampas +1 → 1; Avistar +10 → 10; Piruetas +1 → 5 (2 pt., transclásea); Hablar un idioma +1 → 1 (2 pt., transclásea) | Reputación +2; ★ Lucha a ciegas | 17/14/12/14/8/14 |
| 15 | Brujo 7 | +5 / −7 / 2 | Usar objeto mágico +7 → 14 | Reducción del daño 2; ★ Alerta | 17/14/12/14/8/14 |
| 16 | Ladrón Cofrade 5 | +9 / −11 / 0 | Escuchar +2 → 19; Avistar +9 → 19 | Ataque furtivo (+3d6); Reputación +3; Esquiva asombrosa mejorada | 18/14/12/14/8/14 (+FUE) |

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
- Nivel 15: Alerta.

El BIC no guarda un booleano «elegida»: la separación se reconstruye cruzando las nueve entradas seleccionables con los seis huecos generales, el hueco racial humano y los bonus de Ladrón Cofrade 2 y 4. En nivel 1 no distingue qué elección usa el hueco general y cuál el racial. En nivel 12, la lista de dotes permitidas para el bonus de Puerta permite inferir la asignación: Pericia en combate pertenece a esa lista y Pericia en combate mejorada no, por lo que esta última ocupa el hueco general. Lucha a ciegas en nivel 14 ocupa el bonus de Ladrón Cofrade 4.

## Rangos finales de habilidades

| Habilidad | Rangos |
|-----------|-------:|
| Esconderse | 8 |
| Escuchar | 19 |
| Saber (arcano) | 1 |
| Moverse sigilosamente | 3 |
| Poner trampas | 1 |
| Conocimiento de conjuros | 13 |
| Avistar | 19 |
| Saber (otros) | 1 |
| Usar objeto mágico | 14 |
| Piruetas | 5 |
| Engañar | 3 |
| Intimidar | 3 |
| Montar | 1 |
| Disfrazarse | 1 |
| Hablar un idioma | 1 |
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

La progresión relevante del `.bic` 53 coincide con la del 54. Frente al 39, clases, características, las siete invocaciones globales y 84 de las 85 dotes históricas permanecen iguales; cambia la elección de nivel 15: **Alerta** sustituye a **Potenciar Aptitud Sortílega**. Entre los snapshots directamente comparables, 33–35 llevaban Derribo mejorado, 36–39 y 42–46 Potenciar Aptitud Sortílega, y 53–54 Alerta en esa misma posición, mientras Reducción del daño 2 permanece fija. Los 40–41 pertenecen a otra progresión de clases y no se usan para esta comparación.

En habilidades, frente al 39 desaparecen Saber (local) 1 y Saber (religión) 1; aparece Poner trampas 1 y Usar objeto mágico termina en 14 en lugar de 13. El resto del reparto también se ha reordenado entre niveles, por lo que este informe usa únicamente los vectores del 54.

## Validaciones mecánicas y límite de carryover

- Al entrar en Ladrón Cofrade en el nivel 11 ya constan Engañar 3, Esconderse 8, Intimidar 3, Moverse sigilosamente 3, Reunir información 3 y Matón.
- Ninguna compra excede su tope de rango de clase o transcláseo.
- Las dotes elegidas cumplen sus requisitos en el nivel correspondiente; Pericia en combate mejorada usa Pericia en combate adquirida antes en el mismo nivel 12.
- Estas son comprobaciones de consistencia mecánica, no una certificación exhaustiva de todas las reglas personalizadas o requisitos roleados; por ejemplo, el BIC no puede demostrar la pertenencia interpretada a un gremio exigida por Ladrón Cofrade.
- **Advertencia:** el historial literal deja más de 4 puntos sin gastar al cerrar los niveles 1 (16), 2 (20), 4 (7), 5 (11), 7 (7), 11 (9), 12 (18) y 13 (27). Aunque las sumas finales son internamente coherentes, esos estados intermedios incumplen el carryover `0..4` configurado hoy en el planner y quedarían bloqueados si se reprodujeran exactamente.

## Trazabilidad

- Evidencia estructural: `.planning/quick/260717-vat-copia-home-othrondir-local-share-neverwi/260717-vat-BIC-DUMP.json`.
- Cada `LvlStatList[*].SkillList` es un vector directo de deltas de ese nivel, indexado por fila de habilidad; no es una foto acumulada.
- Cada `LvlStatList[*].FeatList` es la lista directa de dotes registradas en ese nivel; tampoco es acumulada.
- Las etiquetas salen de `compiled-classes.ts`, `compiled-feats.ts` y del orden de `compiled-skills.ts`; los costes de clase/transclásea se contrastan con los `defaultClassIds`.