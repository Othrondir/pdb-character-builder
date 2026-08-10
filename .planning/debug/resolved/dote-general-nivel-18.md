---
slug: dote-general-nivel-18
status: resolved
trigger: "el nivel 18 no tiene dote implementada"
created: "2026-08-10T14:30:00+02:00"
updated: "2026-08-10T14:45:00+02:00"
---

# Debug Session: dote general en nivel 18

## Symptoms

- **Expected behavior:** La cadencia estándar de dotes generales concede una dote en los niveles de personaje 1, 3, 6, 9, 12, 15 y 18.
- **Actual behavior:** El nivel 18 no expone la dote general reglamentaria.
- **Error messages:** No se han observado errores; falta el espacio de selección.
- **Timeline:** No determinada; se trata como una omisión de implementación.
- **Reproduction:** Crear una progresión con clases básicas hasta nivel 18 y comprobar los espacios de dote general de cada nivel.

## Current Focus

```yaml
hypothesis: "confirmed"
test: "completed"
expecting: "resolved"
next_action: "none"
```

## Evidence

- `packages/rules-engine/src/feats/feat-eligibility.ts` define
  `GENERAL_FEAT_LEVELS = [1, 3, 6, 9, 12, 15]`; nivel 18 está ausente.
- `computePerLevelBudget` consume `determineFeatSlots`, por lo que la omisión
  se propaga desde el motor a los slots visibles y a la validación del nivel.
- La nueva regresión falló antes del cambio: para `class:barbarian` obtuvo
  `[1, 3, 6, 9, 12, 15]` en vez de `[1, 3, 6, 9, 12, 15, 18]`.

## Eliminated

## Resolution

- **Root cause:** La cadencia de dotes generales era una lista cerrada heredada
  del alcance anterior que terminaba en nivel 15.
- **Fix:** `determineFeatSlots` aplica ahora la regla estándar: nivel 1 y, desde
  nivel 3, cada múltiplo de 3. Esto concede correctamente la dote de nivel 18.
- **Regression coverage:** La matriz nueva recorre todas las clases básicas y
  comprueba, nivel por nivel hasta 18, que solo 1, 3, 6, 9, 12, 15 y 18
  conceden dote general.

## Verification

- `pnpm exec vitest run tests/phase-18/general-feat-cadence.spec.ts tests/phase-06/feat-eligibility.spec.ts tests/phase-12.3/dotes-per-level-gate.spec.tsx tests/phase-12.4/per-level-budget.fixture.spec.ts tests/phase-12.4/feat-schedule-matrix.spec.ts --reporter=dot`: 106/106 passed.
- `pnpm run typecheck`: passed.
- `pnpm --dir apps/planner build`: passed.
- Suite completa: 2510 passed; permanecen 2 fallos preexistentes en
  `tests/phase-12.1/racial-skill-bonuses.spec.tsx`, ajenos a los archivos
  modificados y ya presentes en el estado del proyecto.
