---
status: awaiting_human_verify
trigger: "La dote furia intimidatoria no se muestra seleccionable con la clase bárbaro. Es necesaria para la clase de prestigio berserker frenético."
created: 2026-07-17T17:55:56+02:00
updated: 2026-07-17T18:04:21+02:00
---

## Current Focus

hypothesis: Confirmada y corregida; Furia Intimidatoria ya pertenece al pool general restringido de Bárbaro.
test: Verificación automatizada completa en motor, tablero, puerta de prestigio, typecheck y build.
expecting: El usuario puede seleccionar la dote con Bárbaro y Berserker frenético la marca como cumplida.
next_action: Confirmación manual del usuario en el flujo Bárbaro → Dotes → Furia Intimidatoria.
reasoning_checkpoint: { hypothesis: "La dote queda atrapada en un pool bonus sin casilla", confirming_evidence: "RED: generalFeats no contiene el ID y la fila DOM no existe; Bárbaro sí tiene Furia automática", falsification_test: "Exponer solo el ID para Bárbaro y repetir motor/UI/prestigio", fix_rationale: "Reutiliza la allowlist curada existente y evita editar datos generados o relajar list=1 globalmente", blind_spots: "La disponibilidad al subir un nivel de otra clase en un multiclase sigue el modelo class-scoped ya existente" }
tdd_checkpoint: { test_file: "tests/phase-06/feat-eligibility.spec.ts + tests/phase-12.4/feat-selectability-states.spec.tsx + tests/phase-12.4/class-picker-prestige-reachability.spec.tsx", name: "Furia Intimidatoria para Bárbaro y Berserker frenético", status: "green", failure_output: null }

## Symptoms

expected: Un Bárbaro que posee Furia automática puede elegir Furia Intimidatoria en una casilla de dote general y usarla para cumplir Berserker frenético.
actual: Furia Intimidatoria no aparece como seleccionable para Bárbaro, por lo que bloquea la ruta a Berserker frenético.
errors: No hay mensaje de error visible.
reproduction: Crear o progresar un Bárbaro hasta una casilla de dote general, abrir Dotes y buscar Furia Intimidatoria.
started: Presente en el estado actual del repositorio; no consta una versión anterior funcional.

## Eliminated

- hypothesis: El registro de la dote o su referencia de prestigio usa un identificador incorrecto.
  evidence: El catálogo y PRESTIGE_PREREQ_OVERRIDES comparten feat:furiaintimidatoria; el único prerrequisito es feat:barbarianrage, autoconcedido a Bárbaro 1.
  timestamp: 2026-07-17T17:55:56+02:00

## Evidence

- timestamp: 2026-07-17T17:55:56+02:00
  checked: apps/planner/src/data/compiled-feats.ts y packages/rules-engine/src/feats/feat-eligibility.ts
  found: La fila de Bárbaro es list=1/onMenu=true, allClassesCanUse=false; list=1 solo entra al pool adicional y la allowlist general restringida no incluye Bárbaro.
  implication: Sin casilla adicional de clase, el selector descarta la dote aunque Furia satisfaga su prerrequisito.
- timestamp: 2026-07-17T17:55:56+02:00
  checked: apps/planner/src/features/level-progression/prestige-prereq-data.ts
  found: Berserker frenético exige exactamente feat:furiaintimidatoria junto a BAB 6, Hendedura y Ataque poderoso.
  implication: El defecto de selectabilidad hace inalcanzable la ruta de prestigio prevista.
- timestamp: 2026-07-17T18:00:06+02:00
  checked: Fase RED de Vitest focalizada
  found: Solo fallaron la inclusión en generalFeats y la presencia de la fila en el tablero; la puerta de prestigio reconoció el ID inyectado.
  implication: Confirma que la causa está en la clasificación del pool, no en los prerrequisitos ni en Berserker frenético.
- timestamp: 2026-07-17T18:03:04+02:00
  checked: opencode run --command gsd:debug
  found: El servicio devolvió dos errores internos antes de crear la sesión GSD.
  implication: Se mantuvo el contrato con este artefacto DEBUG local y el mismo ciclo RED/GREEN/verificación.

## Resolution

root_cause: feat:furiaintimidatoria es list=1/allClassesCanUse=false; se clasificaba solo como bonus de clase aunque Bárbaro tiene bonusFeatSchedule vacío.
fix: Añadir feat:furiaintimidatoria a las dotes generales restringidas de class:barbarian.
verification: "Vitest focalizado 82/82, incluidos casos positivo y negativo de Berserker frenético; regresión de dotes 146/146; typecheck correcto; build Vite correcto. Suite completa: 2458/2460, con 2 fallos baseline ajenos en racial-skill-bonuses.spec.tsx (el archivo no fue modificado y fallaba también aislado)."
files_changed: [packages/rules-engine/src/feats/feat-eligibility.ts, tests/phase-06/feat-eligibility.spec.ts, tests/phase-12.4/feat-selectability-states.spec.tsx, tests/phase-12.4/class-picker-prestige-reachability.spec.tsx, .planning/debug/furia-intimidatoria-barbaro.md]
