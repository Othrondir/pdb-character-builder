# Debug: Señor de guerra Muranni no reconoce Supervivencia

Status: fixed
Date: 2026-06-21

## Síntoma

El selector de la clase de prestigio Señor de guerra Muranni mantenía el
requisito de 5 rangos de Supervivencia como incumplido aunque el personaje
hubiera acumulado esos rangos en niveles anteriores.

## Causa raíz

El override de requisitos consultaba `skill:superviviencia`, un identificador
inexistente. El catálogo y las asignaciones por nivel usan
`skill:supervivencia`, por lo que la puerta de prestigio siempre leía 0 rangos.

## Corrección

- Cambiado el requisito al identificador canónico `skill:supervivencia`.
- Corregida la etiqueta visible de `Superviviencia` a `Supervivencia`.
- Añadida una regresión de interfaz que reparte los 5 rangos entre los niveles
  1 a 5 y verifica que la clase queda disponible en nivel 6.

## Verificación

- Regresión focalizada:
  `pnpm exec vitest run tests/phase-12.8/muranni-class-picker.spec.tsx --reporter=dot`
  → 1 prueba superada.
- Suite vecina de puertas de prestigio:
  `pnpm exec vitest run tests/phase-12.8/prestige-gate-overrides.spec.ts tests/phase-12.8/ladron-cofrade-class-picker.spec.tsx tests/phase-12.8/muranni-class-picker.spec.tsx --reporter=dot`
  → 36 pruebas superadas.
- Typecheck: `pnpm run typecheck` → exit 0.
- Build: `pnpm --dir apps/planner build` → exit 0.
