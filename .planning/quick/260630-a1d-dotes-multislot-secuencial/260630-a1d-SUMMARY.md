---
quick_id: 260630-a1d
status: completed
date: 2026-06-30
files:
  - apps/planner/src/features/feats/feat-sheet.tsx
  - tests/phase-16/feat-board-race-bonus-section.spec.tsx
---

# Quick Task 260630-a1d Summary

La seleccion de dotes con varias ranuras ahora avanza a la siguiente ranura
pendiente sin obligar al usuario a buscarla manualmente.

## Resultado

- El auto-scroll de Dotes ya no esta limitado a clase -> general; ahora sigue
  cualquier cambio de ranura activa, incluyendo clase -> racial y racial ->
  general.
- Si la ranura racial ya esta elegida y el usuario pulsa otra dote en esa
  lista visible mientras la ranura general esta pendiente, la nueva dote se
  asigna a la general en vez de sobrescribir la racial.
- La seleccion de dotes generales usa el indice logico de la siguiente ranura
  pendiente y lo traduce al indice real del store, preservando el hueco usado
  por la dote racial.

## Verificacion

- `pnpm exec vitest run tests/phase-16/feat-board-race-bonus-section.spec.tsx tests/phase-12.4/feat-picker-search-and-remove.spec.tsx tests/phase-12.4/feat-selectability-states.spec.tsx --reporter=dot` -> 49/49
- `pnpm run typecheck` -> exit 0
- `git diff --check` -> exit 0
- `pnpm --dir apps/planner build` -> exit 0

## Notas

El build conserva el warning existente de Vite sobre chunks mayores de 500 kB.
