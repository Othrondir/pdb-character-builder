---
quick_id: 260807-pyo
status: complete
completed: 2026-08-07
code_commit: 5b35918
---

# Resumen rápido 260807-pyo

Se retiró de la pantalla de atributos el texto «Mínimo de clase: 11», además de su copy y regla CSS sin consumidores. La validación funcional no cambia: la característica de lanzamiento sigue sin poder reducirse por debajo del mínimo de la clase inicial.

## Archivos modificados

- `apps/planner/src/features/character-foundation/attributes-board.tsx`
- `apps/planner/src/lib/copy/es.ts`
- `apps/planner/src/styles/app.css`
- `tests/phase-18/starting-class-ability-minimum.spec.tsx`

## Verificación

- `pnpm exec vitest run tests/phase-18/starting-class-ability-minimum.spec.tsx --reporter=dot` — 7/7 pruebas superadas.
- `pnpm exec tsc -p tsconfig.base.json --noEmit` — correcto.
- `pnpm --dir apps/planner build` — build de producción correcto.
- El script raíz `pnpm build:planner` no arrancó porque `corepack` no está instalado en el entorno; se ejecutó directamente el mismo script `build` del paquete del planner.

