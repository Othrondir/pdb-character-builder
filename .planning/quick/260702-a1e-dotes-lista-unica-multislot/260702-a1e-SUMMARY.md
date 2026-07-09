---
quick_id: 260702-a1e
status: completed
date: 2026-07-02
files:
  - apps/planner/src/features/feats/feat-board.tsx
  - apps/planner/src/features/feats/feat-family-expander.tsx
  - apps/planner/src/features/feats/feat-sheet.tsx
  - apps/planner/src/features/feats/selectors.ts
  - apps/planner/src/lib/copy/es.ts
  - tests/phase-12.4/feat-family-expander.spec.tsx
  - tests/phase-12.4/feat-selectability-states.spec.tsx
  - tests/phase-12.8/feat-auto-scroll.e2e.spec.ts
  - tests/phase-12.8/skill-scroll-snap.e2e.spec.ts
  - tests/phase-16/feat-board-race-bonus-section.spec.tsx
---

# Quick Task 260702-a1e Summary

La seleccion de dotes multislot ya usa una unica lista por nivel. Las tarjetas
de ranura se mantienen como resumen, pero la lista visible es `feats` y cada
fila conoce que slots internos puede llenar.

## Resultado

- Se elimino el auto-scroll entre secciones de dotes.
- La lista unificada asigna cada click al siguiente slot compatible abierto:
  clase, racial o general.
- Las dotes ya elegidas se mantienen visibles y se pueden quitar por segundo
  click o con la accion `Quitar`.
- Las familias plegadas siguen funcionando y ahora entregan el objetivo completo
  para que la seleccion respete compatibilidad de slots.
- Las selecciones activas directamente ilegales se limpian automaticamente al
  montar/revalidar la pantalla de dotes.

## Verificacion

- `pnpm exec vitest run tests/phase-12.4/feat-family-expander.spec.tsx tests/phase-12.4/feat-picker-search-and-remove.spec.tsx tests/phase-12.4/feat-selectability-states.spec.tsx tests/phase-16/feat-board-race-bonus-section.spec.tsx --reporter=dot` -> 63/63
- `pnpm run typecheck` -> exit 0
- `pnpm --dir apps/planner build` -> exit 0
- `git diff --check` -> exit 0

## Limitacion

`pnpm exec playwright test tests/phase-12.8/feat-auto-scroll.e2e.spec.ts tests/phase-12.8/skill-scroll-snap.e2e.spec.ts` no pudo completar porque falta el Chromium de Playwright. Se intento `pnpm exec playwright install chromium`; descargo parcialmente y quedo sin progreso, por lo que se detuvieron los procesos de instalacion. Los tests e2e quedaron sin ejecutar por entorno.
