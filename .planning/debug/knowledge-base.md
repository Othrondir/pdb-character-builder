# GSD Debug Knowledge Base

Resolved debug sessions. Used by `gsd-debugger` to surface known-pattern hypotheses at the start of new investigations.

---

## umbra-bono-habilidad-por-nivel — Umbra heredaba el punto humano recurrente
- **Date:** 2026-08-10
- **Error patterns:** umbra, humano, +1 punto de habilidad por nivel, plantilla, nivel 2
- **Root cause(s):** El contrato de bonos de puntos de habilidad y sus adaptadores solo consideraban `raceId`, por lo que humano+umbra heredaba `laterLevels=1` aunque la plantilla debía conservar únicamente los beneficios humanos de nivel 1.
- **Fix:** `getRaceSkillPointBonus` ahora acepta `subraceId`, aplica `firstLevel=4/laterLevels=0` a humano+umbra y recibe el ID desde las tres rutas runtime.
- **Files changed:** packages/rules-engine/src/progression/race-constants.ts, packages/rules-engine/src/progression/per-level-budget.ts, apps/planner/src/features/skills/skill-inputs.ts, apps/planner/src/features/level-progression/selectors.ts, apps/planner/src/features/feats/selectors.ts, tests/phase-12.1/racial-skill-bonuses.spec.tsx, tests/phase-12.4/per-level-budget.fixture.spec.ts
- **Why not caught:** No existía una puerta de pruebas para cadencias de puntos de habilidad específicas de subraza/plantilla entre N1 y N2.
- **Recurrence guard:** Regresiones `keeps the human skill-point grant at level 1 for Umbra without granting +1 at level 2` en `tests/phase-12.1/racial-skill-bonuses.spec.tsx` y `Umbra keeps the human L1 grants but not the recurring skill point at L2` en `tests/phase-12.4/per-level-budget.fixture.spec.ts`.
---
