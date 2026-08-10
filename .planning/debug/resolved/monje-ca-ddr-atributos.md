---
slug: monje-ca-ddr-atributos
status: resolved
trigger: 'al monje no se le suma la SAB a su CA; el DDR no aumenta FUE (ni CAR ni CON)'
created: 2026-08-10
updated: 2026-08-10
---

# Debug: CA de monje y aumentos de atributos del DDR

## Symptoms

- expected: Un personaje con niveles de Monje suma su modificador de SAB a la CA cuando cumple las condiciones de la aptitud; los niveles de Discípulo del Dragón Rojo aplican sus aumentos automáticos de FUE, CON y CAR en los niveles correspondientes.
- actual: La CA no incluye SAB para el Monje y la progresión del DDR no incrementa FUE, CON ni CAR.
- errors: No se muestra ningún mensaje de error; los valores derivados son incorrectos.
- timeline: No indicado; se trata como defecto vigente del cálculo actual.
- reproduction: Crear una progresión con Monje y SAB positiva y revisar la CA; crear otra con niveles de Discípulo del Dragón Rojo y revisar los atributos derivados por nivel.

## Current Focus

- hypothesis: Confirmada y corregida: los datos contenían ambas aptitudes, pero los cálculos derivados no las consumían.
- test: Tres regresiones: atributos DDR en hoja, progresión DDR por nivel en Grid y CA de Monje con SAB 16.
- expecting: Resuelto.
- next_action: Ninguna.
- reasoning_checkpoint: Las pruebas RED reprodujeron ambos defectos; la integración central aplica los aumentos DDR a todos los consumidores y la hoja consulta la aptitud automática del Monje para su CA sin armadura ni escudo.
- tdd_checkpoint: RED 3/40; GREEN 40/40. TypeScript y build correctos.

## Evidence

- timestamp: 2026-08-10
  finding: El catálogo compilado concede `feat:monkacbonus` al Monje 1 y su descripción indica que añade el modificador de SAB a la CA.
- timestamp: 2026-08-10
  finding: El catálogo concede `feat:feat-dragon-abilities` a DDR 2 y documenta FUE +2 en 2 y 4, CON +2 en 7, INT +2 en 9 y FUE +4/CAR +2 en 10.
- timestamp: 2026-08-10
  finding: `computeFinalAttributeTotals` no contemplaba ninguna bonificación por clase; `StatsPanel` usaba `11 + mod(DES)` sin consultar `feat:monkacbonus`.
- timestamp: 2026-08-10
  finding: Regresión RED focalizada: 3 fallos esperados, 37 pruebas existentes verdes.
- timestamp: 2026-08-10
  finding: Regresión GREEN focalizada: 40/40 pruebas pasan; la progresión Bard 5 / DDR 10 recibe cada aumento en el nivel de clase correcto.
- timestamp: 2026-08-10
  finding: Suite completa: 2513/2515 pruebas pasan. Los dos fallos de `racial-skill-bonuses.spec.tsx` se reproducen también sobre un árbol limpio de HEAD y son preexistentes.
- timestamp: 2026-08-10
  finding: `pnpm exec tsc -p tsconfig.base.json --noEmit`, `pnpm --dir apps/planner build` y `git diff --check` pasan.

## Eliminated

- hypothesis: Faltan las aptitudes en los datos compilados.
  reason: `feat:monkacbonus` y `feat:feat-dragon-abilities` existen y están concedidas por sus tablas de clase.
- hypothesis: El defecto solo afecta a la presentación final de la hoja.
  reason: La cuadrícula por nivel también omitía los aumentos DDR, confirmando que el origen era el cálculo central de atributos.

## Resolution

- root_cause: Las aptitudes automáticas estaban presentes en el catálogo, pero `computeFinalAttributeTotals` no modelaba bonificaciones permanentes por nivel de clase y la CA de la hoja no consultaba `feat:monkacbonus`.
- fix: Se añadió un cálculo puro de aumentos DDR por nivel de clase (FUE +2/+2/+4, CON +2, INT +2 y CAR +2), integrado en los atributos finales. La CA suma el modificador de SAB cuando el personaje posee la aptitud de Monje y no usa armadura ni escudo.
- verification: 40/40 regresiones focalizadas, 2513/2515 suite completa con dos fallos preexistentes demostrados en HEAD limpio, TypeScript correcto y build Vite correcta.
- files_changed: `class-derived-stats.ts`, `final-attributes.ts`, `character-sheet.tsx`, `character-sheet.spec.tsx`, `tipo-grid.spec.tsx` y este checkpoint.
