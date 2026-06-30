---
quick_id: 260630-b2e
status: completed
date: 2026-06-30
files:
  - packages/rules-engine/src/feats/feat-implications.ts
  - tests/phase-06/feat-eligibility.spec.ts
  - tests/phase-16/class-feature-feat-implications.spec.ts
  - tests/phase-16/feat-slot-revalidation.spec.ts
---

# Quick Task 260630-b2e Summary

La competencia con armadura pesada ya no puede seleccionarse solo por tener
competencia intermedia autoconcedida.

## Resultado

- Las competencias de armadura quedan tratadas como dotes aisladas.
- `Competencia con armadura (intermedia)` ya no implica `ligera`.
- `Competencia con armadura (pesada)` ya no implica `intermedia` ni `ligera`.
- Maestro de multiples formas con intermedia autoconcedida mantiene intermedia
  como autoconcedida, deja ligera seleccionable y bloquea pesada por faltar
  ligera.
- Una build que ya tenga pesada seleccionada en ese estado se revalida como
  ilegal.

## Verificacion

- `pnpm exec vitest run tests/phase-16/class-feature-feat-implications.spec.ts tests/phase-16/feat-slot-revalidation.spec.ts tests/phase-06/feat-eligibility.spec.ts --reporter=dot` -> 40/40
- `pnpm exec vitest run tests/phase-06 tests/phase-16 --reporter=dot` -> 131/131
- `pnpm exec vitest run tests/phase-12.4/feat-selectability-states.spec.tsx --reporter=dot` -> 31/31
- `pnpm run typecheck` -> exit 0
- `git diff --check` -> exit 0
- `pnpm --dir apps/planner build` -> exit 0

## Notas

El build conserva el warning existente de Vite sobre chunks mayores de 500 kB.
