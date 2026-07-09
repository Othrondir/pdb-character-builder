---
quick_id: 260709-a1f
title: Caballero Arcano con Tanarukk, Mago y Artifice
date: 2026-07-09
---

## Outcome

Caballero Arcano ahora usa el requisito confirmado de Puerta para este caso:
5 niveles de Mago o 5 niveles de Artifice. Tanarukk satisface racialmente las
competencias con todas las armas marciales solo al evaluar Caballero Arcano.

## Files Changed

- `apps/planner/src/features/level-progression/prestige-prereq-data.ts`
- `apps/planner/src/features/level-progression/class-picker.tsx`
- `tests/phase-12.4/class-picker-prestige-reachability.spec.tsx`
- `tests/phase-12.8/prestige-gate-overrides.spec.ts`

## Verification

- `pnpm exec vitest run tests/phase-12.4/class-picker-prestige-reachability.spec.tsx`
- `pnpm exec vitest run tests/phase-12.8/prestige-gate-overrides.spec.ts`
- `pnpm exec vitest run tests/phase-12.4/prestige-gate.fixture.spec.ts tests/phase-12.8/prestige-gate-schema.spec.ts`
- `pnpm exec vitest run tests/phase-12.4/class-picker-grouping.spec.tsx tests/phase-12.4/prestige-gate.fixture.spec.ts tests/phase-12.8/prestige-gate-schema.spec.ts tests/phase-12.8/prestige-gate-overrides.spec.ts`
- `pnpm run typecheck`
- `pnpm build:planner` no arranca en este entorno: `corepack: command not found`.
- `pnpm --dir apps/planner build`
