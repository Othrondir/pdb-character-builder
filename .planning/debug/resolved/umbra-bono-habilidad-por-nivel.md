---
slug: umbra-bono-habilidad-por-nivel
status: resolved
trigger: "El umbra está dando en el creador de fichas +1 un punto de habilidad por nivel, cuando no debería. Solo da los bonos de humano a nivel 1 (los 4 puntos y la dote extra), antes de la aplicación de plantilla."
created: "2026-08-10"
updated: "2026-08-10"
---

# Debug Session: umbra-bono-habilidad-por-nivel

## Symptoms

- **Expected behavior:** Umbra/sombra conserva únicamente los beneficios humanos aplicados antes de la plantilla a nivel 1: 4 puntos de habilidad y una dote extra. No recibe `+1` punto de habilidad humano en niveles posteriores.
- **Actual behavior:** El creador concede al umbra/sombra `+1` punto de habilidad adicional en cada nivel.
- **Error messages:** Ninguno.
- **Timeline:** No indicada; se tratará como comportamiento actual reproducible.
- **Reproduction:** Crear un personaje umbra/sombra, avanzar más allá del nivel 1 y comparar el presupuesto de puntos de habilidad por nivel con una raza sin bono humano recurrente.

## Current Focus

```yaml
bug_class: "bohrbug"
known_pattern_candidate: "none; no existe .planning/debug/knowledge-base.md"
hypothesis: "createSkillLevelInput deriva siempre el bono recurrente desde raceId=race:human e ignora que subraceId=subrace:umbra debe anular laterLevels sin anular firstLevel."
test: "Cierre de handoff basado en la ruta SkillSheet real, presupuesto puro, build, typecheck, pruebas adyacentes y revert-and-reconfirm."
expecting: "El registro deja explícito que no se realizó UAT manual y que no se requiere para este handoff de código."
next_action: "Archivar la sesión en .planning/debug/resolved y registrar el patrón preventivo en knowledge-base.md."
reasoning_checkpoint:
  hypothesis: "El contrato de bono racial solo recibe raceId; por ello humano+umbra es indistinguible de humano y laterLevels queda en 1 en todas las rutas."
  confirming_evidence:
    - "La regresión de hoja observó 12 en L2: base 7 + arrastre 4 + bono humano recurrente 1, donde se esperan 11."
    - "La regresión pura observó 3 en L2 en vez de 2, mientras L1 conservó correctamente presupuesto 12 y una dote racial."
    - "Los tres adaptadores runtime conservan foundationState.subraceId en origen pero no lo entregan al contrato de presupuesto."
  falsification_test: "Si pasar subraceId y anular solo laterLevels para humano+umbra no cambia ambos resultados L2 manteniendo L1, la hipótesis es falsa."
  fix_rationale: "La consulta de origen distinguirá la plantilla en el único punto que decide bonos de puntos, y propagar el ID evita que las rutas de hoja/presupuesto vuelvan a perderlo."
  blind_spots: "La petición identifica el Umbra humano; no se generaliza sin evidencia a plantillas Umbra generadas sobre otras razas. La hoja incluye arrastre legal de L1 y el oráculo lo separa del +1 defectuoso."
  candidate_causes:
    - "code: API getRaceSkillPointBonus y sus tres consumidores omiten subraceId."
    - "data: el catálogo sí contiene subrace:umbra emparejado con race:human; se descarta corrupción/ausencia del ID, pero falta una semántica de bono progresivo en el contrato curado."
    - "environment: descartado porque el fallo se reproduce en una función pura y en el selector runtime bajo Vitest."
  and_gate: "no; cada ruta calcula mal por sí sola al reducir el origen a raceId, sin requerir otra condición simultánea."
```

## Evidence

- timestamp: "2026-08-10"
  checked: "Conocimiento previo y suite disponible"
  found: "No existe .planning/debug/knowledge-base.md; no hay una prueba fallida previa con cobertura por prueba para SBFL."
  implication: "No hay patrón conocido que priorizar y SBFL se omite de forma registrada; procede reproducción determinista focalizada."

- timestamp: "2026-08-10"
  checked: "packages/rules-engine/src/progression/race-constants.ts y apps/planner/src/features/skills/skill-inputs.ts"
  found: "Humano está definido como firstLevel=4/laterLevels=1 y createSkillLevelInput consulta únicamente foundationState.raceId, aunque recibe también subraceId."
  implication: "Una plantilla umbra con raza base humana hereda mecánicamente +1 en niveles posteriores; coincide con un error determinista de contrato/forma de datos."

- timestamp: "2026-08-10"
  checked: "apps/planner/src/data/race-catalog.ts, el store de origen y los adaptadores de computePerLevelBudget"
  found: "subrace:umbra es una plantilla válida de race:human; el store preserva ambos IDs. Tanto buildSnapshotFromStores como buildSnapshotForBudget descartan subraceId antes de llamar al motor."
  implication: "El dato de plantilla existe y es válido, pero se pierde en dos límites de adaptación además de la ruta directa de la hoja de habilidades."

- timestamp: "2026-08-10"
  checked: "Regresiones agent-authored en la hoja real y computePerLevelBudget"
  found: "Antes del arreglo, el presupuesto puro L2 es 3 en vez de 2. La hoja L2 es 12: 7 base + 4 arrastrados legítimamente desde L1 + 1 humano recurrente defectuoso. L1 conserva 32 en la hoja y 12+dote en el presupuesto puro."
  implication: "La incidencia es reproducible y el punto exacto extra es laterLevels=1; el oráculo de hoja debe esperar 11, no 7, por la regla de arrastre."

- timestamp: "2026-08-10"
  checked: "Pruebas focalizadas post-fix con filtro Umbra"
  found: "Las dos regresiones pasan: hoja 32 en L1/11 en L2 y presupuesto puro 12+dote en L1/2 en L2."
  implication: "El cambio corrige tanto la experiencia real de asignación como el presupuesto autoritativo sin perder los beneficios humanos iniciales."

- timestamp: "2026-08-10"
  checked: "Diff, configuración de mutación, pruebas adyacentes y typecheck"
  found: "El diff añade semántica y propagación sin eliminar ni cortocircuitar comportamiento; no hay Stryker configurado; 9 archivos de pruebas adyacentes pasan (1332/1332) y pnpm typecheck termina con código 0."
  implication: "Las señales de no-op, vecinos y tipos aceptan el arreglo; la mutación degrada a skipped de forma explícita."

- timestamp: "2026-08-10"
  checked: "Revert-and-reconfirm focalizado"
  found: "Al retirar solo el override reaparecen exactamente hoja 12!=11 y presupuesto 3!=2; al reponerlo ambas regresiones pasan."
  implication: "El cambio es causal y las regresiones matan la ausencia del comportamiento corregido."

- timestamp: "2026-08-10"
  checked: "Baseline del archivo racial y build estática"
  found: "El archivo racial conserva exactamente los mismos dos fallos de resumen ya presentes antes del arreglo; la nueva regresión pasa. El script raíz no puede invocar corepack en este entorno, pero Vite directo compila 2002 módulos y genera la build correctamente."
  implication: "No hay regresión nueva en el vecino conocido y el artefacto estático compila; la limitación de corepack es ambiental, no del cambio."

## Eliminated

- hypothesis: "El catálogo o el store pierde subrace:umbra antes de calcular."
  evidence: "El catálogo registra subrace:umbra bajo race:human y el store conserva ambos IDs; la pérdida ocurre en los adaptadores/consulta de bono."
  timestamp: "2026-08-10"

- hypothesis: "El entorno o una operación asíncrona añade el punto."
  evidence: "computePerLevelBudget reproduce determinísticamente 3 en vez de 2 sin React, IO ni concurrencia."
  timestamp: "2026-08-10"

## Resolution

```yaml
root_cause: "El contrato de bonos de puntos de habilidad y sus adaptadores solo consideran raceId, por lo que humano+umbra hereda laterLevels=1 aunque la plantilla deba conservar únicamente los beneficios humanos de nivel 1."
fix: "getRaceSkillPointBonus acepta subraceId y para race:human+subrace:umbra conserva firstLevel=4 pero fuerza laterLevels=0; los tres adaptadores runtime ahora propagan subraceId."
verification:
  target_test: { result: "pass", tests: "2/2 Umbra regressions" }
  mutation_check: { result: "skipped", reason: "Stryker no está instalado ni configurado" }
  no_op_deletion: { result: "pass", deletion_justified_by_rca: false }
  adjacent_tests: { result: "pass", suites_run: ["phase-12.4 per-level budget", "phase-12.7", "phase-16 race feat slots"], tests: "1332/1332" }
  baseline_neighbor: { result: "unchanged", detail: "racial-skill-bonuses conserva 2 fallos preexistentes de resumen tanto antes como después; 5 pasan, incluida Umbra" }
  typecheck: { result: "pass", command: "pnpm typecheck" }
  build: { result: "pass", command: "apps/planner/../../node_modules/.bin/vite build", note: "pnpm build:planner no pudo hallar corepack en el entorno" }
  revert_and_reconfirm: { result: "pass", bug_returned_on_revert: true, fixed_on_reapply: true }
  guardrail_verdict: "accepted"
  human_verification: "not_performed; not required for this code handoff"
oracle_type: "specified"
files_changed:
  - "packages/rules-engine/src/progression/race-constants.ts"
  - "packages/rules-engine/src/progression/per-level-budget.ts"
  - "apps/planner/src/features/skills/skill-inputs.ts"
  - "apps/planner/src/features/level-progression/selectors.ts"
  - "apps/planner/src/features/feats/selectors.ts"
  - "tests/phase-12.1/racial-skill-bonuses.spec.tsx"
  - "tests/phase-12.4/per-level-budget.fixture.spec.ts"
```

## Prevention

- **Blameless 5-Whys (code):** El cálculo recurrente veía solo `raceId`; el contrato se diseñó para bonos de raza base; los adaptadores siguieron ese contrato y descartaron `subraceId`; no existía una regresión que cruzara la frontera N1/N2 de una plantilla.
- **Blameless 5-Whys (data):** Umbra estaba correctamente catalogado como subraza humana, pero su excepción temporal de puntos no tenía representación en la tabla curada de bonos; al no existir ese dato/contrato, el comportamiento humano recurrente se aplicaba por defecto.
- **Why not caught:** No existía una puerta de pruebas para cadencias de puntos de habilidad específicas de subraza/plantilla; la cobertura anterior comprobaba razas base y bonos numéricos de habilidades, no el presupuesto Umbra entre N1 y N2.
- **Recurrence guard:** `tests/phase-12.1/racial-skill-bonuses.spec.tsx` prueba la ruta real SkillSheet en N1/N2; `tests/phase-12.4/per-level-budget.fixture.spec.ts` fija simultáneamente +4 y dote en N1 y ausencia de +1 en N2.
