---
quick_id: 260807-qj7
status: complete
completed: 2026-08-07
code_commit: 72850f4
---

# Quick 260807-qj7 — Vista Grid detallada

## Resultado

Tipo Grid muestra ahora la progresión completa por nivel con la jerarquía de
la referencia: Clase, Características, BAB, Salvaciones, Dotes y Extra. Las
dotes elegidas aparecen juntas y Extra recoge las aptitudes y competencias
automáticas concedidas directamente por la clase.

La presentación elimina ruido de datos: oculta herramientas administrativas
de Puerta y resume las competencias marciales individuales en una sola
entrada. La tabla conserva 20 niveles, cabeceras y columnas de contexto fijas,
y desplazamiento accesible en pantallas estrechas.

En Tipo Grid la hoja lateral se oculta para ceder su espacio a la tabla; la
navegación continúa disponible. La comprobación visual se hizo a 1600×1000
con una progresión Guerrero configurada y confirmó que todos los grupos quedan
visibles a la vez.

## Archivos modificados

- `apps/planner/src/features/summary/resumen-selectors.ts`
- `apps/planner/src/features/summary/level-grid-board.tsx`
- `apps/planner/src/components/shell/planner-shell-frame.tsx`
- `apps/planner/src/lib/copy/es.ts`
- `apps/planner/src/styles/app.css`
- `tests/phase-12.9/tipo-grid.spec.tsx`

## Verificación

- Pruebas focalizadas Tipo Grid: 6/6 superadas.
- TypeScript del planner: correcto.
- Build de producción Vite: correcto; conserva el aviso informativo previo de
  chunk principal superior a 500 kB.
- Suite completa: 2489 pruebas superadas y 2 fallos preexistentes en
  `racial-skill-bonuses.spec.tsx`, idénticos a la línea base anterior.

## Commit

- `72850f4` — `feat(grid): show detailed per-level progression`

