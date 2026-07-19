---
status: resolved
trigger: "danzarin sombrio pide 5 de equilibrio en vez de 5 interpretar que es como debe ser"
created: 2026-07-19T11:01:25+02:00
updated: 2026-07-19T11:03:15+02:00
---

# Debug: Danzarín sombrío pide Equilibrio en vez de Interpretar

## Current Focus

reasoning_checkpoint:
  hypothesis: "CONFIRMADA: el override manual de Danzarín sombrío quedó basado en una interpretación errónea de las reglas vanilla: usaba skill:equilibrio, omitía Esconderse y conservaba un BAB mínimo que no aparece en la tabla vigente de Puerta."
  confirming_evidence:
    - "prestige-prereq-data.ts exige Moverse sigilosamente 8 + Equilibrio 5 y BAB 2."
    - "compiled-classes.ts describe Esconderse 10 + Moverse sigilosamente 8 + Interpretar 5, Esquiva y Movilidad."
    - "La cls_pres_shadow.2da vigente exige SKILL 5 10, SKILL 8 8 y SKILL 11 5; skills.2da identifica la fila 11 como Interpretar."
    - "La prueba prestige-gate-overrides.spec.ts consolida el valor erróneo al esperar la etiqueta Equilibrio."
  falsification_test: "SUPERADO: con BAB 0 y sin habilidades ni dotes, el gate produce exactamente tres bloqueos de habilidad (Esconderse 10, Moverse sigilosamente 8 e Interpretar 5), dos de dote y ninguno de BAB ni Equilibrio."
  fix_rationale: "Alinear el override completo con el recurso vigente y fijar el contrato mediante una regresión que compruebe tanto requisitos presentes como requisitos obsoletos ausentes."

hypothesis: "Confirmada: override manual y prueba de regresión desactualizados respecto a cls_pres_shadow.2da"
test: "Regresión focalizada ejecutada con BAB 0"
expecting: "Cumplido: cinco bloqueos, tres skill-rank y dos feat; Interpretar presente; Equilibrio y BAB ausentes"
next_action: "Sesión cerrada; corrección verificada."

## Symptoms

expected: "Danzarín sombrío requiere Esconderse 10, Moverse sigilosamente 8, Interpretar 5, Esquiva y Movilidad."
actual: "El planificador pide Moverse sigilosamente 8, Equilibrio 5, BAB 2, Esquiva y Movilidad; no pide Esconderse."
errors: "Sin excepción técnica; validación de reglas incorrecta en el selector de clase."
reproduction: |
  1. Abrir la progresión de niveles con Danzarín sombrío aún no disponible.
  2. Consultar sus requisitos pendientes.
  3. Observar que aparece Equilibrio 5 en lugar de Interpretar 5 y que falta Esconderse 10.
started: "El override se introdujo en abril de 2026 a partir de una equivalencia incorrecta entre Tumble y Equilibrio."

## Eliminated

- "No es un error del catálogo de habilidades: skill:interpretar y skill:equilibrio existen como IDs distintos."
- "No es un error de la descripción compilada de la clase: ya muestra los requisitos vigentes correctos."
- "No es solo una etiqueta: el gate consulta realmente skill:equilibrio."

## Evidence

- timestamp: 2026-07-19T11:01:25+02:00
  checked: "apps/planner/src/features/level-progression/prestige-prereq-data.ts"
  found: "class:shadowdancer contiene minBab: 2, Moverse sigilosamente 8 y Equilibrio 5; no contiene Esconderse ni Interpretar."
  implication: "El bloqueo incorrecto nace en el override consumido por el gate."

- timestamp: 2026-07-19T11:01:25+02:00
  checked: "apps/planner/src/data/compiled-classes.ts y apps/planner/src/data/compiled-skills.ts"
  found: "La descripción exige Esconderse 10, Moverse sigilosamente 8 e Interpretar 5; el catálogo contiene skill:interpretar y skill:equilibrio como habilidades diferentes."
  implication: "Los IDs y el texto correctos ya están disponibles; no hace falta regenerar datasets."

- timestamp: 2026-07-19T11:01:25+02:00
  checked: "cls_pres_shadow.2da y skills.2da del manifiesto NWsync vigente cf6e8aad5751930e345266b84a3be31d9d67f3b1"
  found: "SKILL 5 10 (Esconderse), SKILL 8 8 (Moverse sigilosamente), SKILL 11 5 (Interpretar), FEAT 10 (Esquiva), FEAT 26 (Movilidad); no hay requisito BAB."
  implication: "El override debe reflejar esos cinco requisitos mecánicos y retirar BAB 2."

- timestamp: 2026-07-19T11:01:25+02:00
  checked: "tests/phase-12.8/prestige-gate-overrides.spec.ts"
  found: "La regresión espera explícitamente Equilibrio y no verifica Esconderse, Interpretar ni la ausencia de BAB."
  implication: "La prueba protegía el comportamiento incorrecto y debe endurecerse."

- timestamp: 2026-07-19T11:03:15+02:00
  checked: "Regresión focalizada, suite phase-12.8, typecheck y build de producción"
  found: "32/32 pruebas focalizadas, 59/59 pruebas de phase-12.8, TypeScript exit 0 y Vite build exit 0."
  implication: "La corrección funciona en el gate, no rompe la suite vecina y compila en la SPA estática."

## Resolution

root_cause: |
  El override manual PRESTIGE_PREREQ_OVERRIDES['class:shadowdancer'] se creó
  con la equivalencia incorrecta de que Equilibrio era la habilidad exigida
  por Danzarín sombrío. Además omitía Esconderse 10 y conservaba minBab: 2,
  requisitos que contradecían cls_pres_shadow.2da y el texto compilado vigente.
  La prueba de Phase 12.8 esperaba Equilibrio explícitamente y consolidaba el
  error en vez de detectar la divergencia.

fix: |
  - Sustituido skill:equilibrio 5 por skill:interpretar 5.
  - Añadido skill:esconderse 10.
  - Conservado skill:moversesigilosamente 8, Esquiva y Movilidad.
  - Retirado minBab: 2 porque no forma parte de la tabla vigente.
  - Endurecida la regresión con BAB 0 y el array exacto de cinco bloqueos,
    incluida una aserción explícita de que no aparece Equilibrio.

verification: |
  - `pnpm exec vitest run tests/phase-12.8/prestige-gate-overrides.spec.ts --reporter=dot`
    → 1 archivo, 32/32 pruebas superadas.
  - `pnpm exec vitest run tests/phase-12.8 --reporter=dot`
    → 6 archivos, 59/59 pruebas superadas.
  - `pnpm run typecheck` → exit 0.
  - `pnpm --dir apps/planner build` → exit 0; solo permanece el aviso conocido
    de tamaño de chunks.

files_changed:
  - apps/planner/src/features/level-progression/prestige-prereq-data.ts
  - tests/phase-12.8/prestige-gate-overrides.spec.ts
  - .planning/debug/danzarin-sombrio-interpretar.md
