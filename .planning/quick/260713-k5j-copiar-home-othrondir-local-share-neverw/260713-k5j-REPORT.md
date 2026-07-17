# Avakot el Impredecible — análisis del `.bic` 39 (niveles 1–16)

## Resultado

El BIC contiene 16 entradas de historial. Totales finales: **Brujo 7 / Paladín Oscuro 4 / Ladrón Cofrade 5**. Raza: **Humano**.

La copia local `./avakotelimpred39.bic` tiene 500.170 bytes y SHA-256 `475f4bc82bf0b8db94ec4d05d6887dd6e03710af0128327bda3e560e72b99ba0`, idéntico al origen.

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
| 3 | Brujo 3 | +4 / −24 / 0 | Saber (arcano) +1 → 1; Saber (religión) +1 → 1; Conocimiento de conjuros +6 → 6; Saber (otros) +1 → 1; Engañar +3 → 3; Intimidar +3 → 3; Disfrazarse +1 → 1; Hablar un idioma +1 → 1 (2 pt., transclásea); Reunir información +3 → 3 (6 pt., transclásea) | Reducción del daño 1; ★ Ataque poderoso | 16/14/12/12/8/14 |
| 4 | Paladín Oscuro 1 | +4 / −4 / 0 | Esconderse +4 → 4 | Paquete automático de Paladín Oscuro (34; ver detalle) | 16/14/12/13/8/14 (+INT) |
| 5 | Paladín Oscuro 2 | +4 / −4 / 0 | Esconderse +4 → 8 | Imposición de manos; Bendición oscura | 16/14/12/13/8/14 |
| 6 | Paladín Oscuro 3 | +4 / −4 / 0 | Moverse sigilosamente +3 → 3; Montar +1 → 1 | Salud divina; Aura de desesperación; ★ Matón | 16/14/12/13/8/14 |
| 7 | Brujo 4 | +4 / −0 / 4 | — | Engañar Objeto | 16/14/12/13/8/14 |
| 8 | Brujo 5 | +5 / −9 / 0 | Conocimiento de conjuros +5 → 11; Usar objeto mágico +4 → 4 | — | 16/14/12/14/8/14 (+INT) |
| 9 | Paladín Oscuro 4 | +5 / −2 / 3 | Piruetas +1 → 1 (2 pt., transclásea) | Expulsar o reprender muertos vivientes; ★ Escudo divino | 16/14/12/14/8/14 |
| 10 | Brujo 6 | +5 / −8 / 0 | Conocimiento de conjuros +2 → 13; Usar objeto mágico +6 → 10 | — | 16/14/12/14/8/14 |
| 11 | Ladrón Cofrade 1 | +9 / −0 / 9 | — | Soltura con una habilidad (Diplomacia); Ataque furtivo (+1d6); Soltura con una habilidad (Engañar); Soltura con una habilidad (Falsificar) | 16/14/12/14/8/14 |
| 12 | Ladrón Cofrade 2 | +9 / −0 / 18 | — | Esquiva asombrosa; ★ Pericia en combate; ★ Pericia en combate mejorada | 17/14/12/14/8/14 (+FUE) |
| 13 | Ladrón Cofrade 3 | +9 / −0 / 27 | — | Ataque furtivo (+2d6); Soltura con una habilidad (Reunir información); Reputación +1 | 17/14/12/14/8/14 |
| 14 | Ladrón Cofrade 4 | +9 / −36 / 0 | Saber (local) +1 → 1; Escuchar +17 → 17; Avistar +10 → 10; Piruetas +4 → 5 (8 pt., transclásea) | Reputación +2; ★ Lucha a ciegas | 17/14/12/14/8/14 |
| 15 | Brujo 7 | +5 / −3 / 2 | Usar objeto mágico +3 → 13 | Reducción del daño 2; ★ Potenciar Aptitud Sortílega | 17/14/12/14/8/14 |
| 16 | Ladrón Cofrade 5 | +9 / −11 / 0 | Escuchar +2 → 19; Avistar +9 → 19 | Ataque furtivo (+3d6); Reputación +3; Esquiva asombrosa mejorada | 18/14/12/14/8/14 (+FUE) |

Los niveles sin rangos comprados son ahorro deliberado: el vector de 39 habilidades contiene ceros y el banco crece. No son datos ausentes.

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
- Nivel 15: Potenciar Aptitud Sortílega.

En nivel 1 el BIC no distingue qué elección usa el slot general y cuál el racial. En nivel 12 tampoco distingue el slot general del bonus de Ladrón Cofrade 2. Lucha a ciegas en nivel 14 ocupa el bonus de Ladrón Cofrade 4.

## Rangos finales de habilidades

| Habilidad | Rangos |
|-----------|-------:|
| Saber (local) | 1 |
| Esconderse | 8 |
| Escuchar | 19 |
| Saber (arcano) | 1 |
| Moverse sigilosamente | 3 |
| Saber (religión) | 1 |
| Conocimiento de conjuros | 13 |
| Avistar | 19 |
| Saber (otros) | 1 |
| Usar objeto mágico | 13 |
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

## Trazabilidad

- Evidencia estructural: `.planning/quick/260713-k5j-copiar-home-othrondir-local-share-neverw/260713-k5j-BIC-DUMP.json`.
- Cada `LvlStatList[*].SkillList` es un vector directo de deltas de ese nivel, indexado por fila de habilidad; no es una foto acumulada.
- Cada `LvlStatList[*].FeatList` es la lista directa de dotes registradas en ese nivel; tampoco es acumulada.
- Las etiquetas salen de `compiled-classes.ts`, `compiled-feats.ts` y del orden de `compiled-skills.ts`; los costes de clase/transclásea se contrastan con los `defaultClassIds`.