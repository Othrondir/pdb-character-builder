---
quick_id: 260810-j3z
status: complete
completed: 2026-08-10
test_commit: f4d820e
code_commit: fdc3d6c
coverage:
  - id: D1
    description: Las cinco plantillas curadas de Humano y las cinco de Semielfo conservan los cuatro puntos de nivel 1 y pierden el punto recurrente desde nivel 2.
    verification:
      - kind: integration
        ref: tests/phase-12.4/per-level-budget.fixture.spec.ts#curated-template-matrices
        status: pass
    human_judgment: false
  - id: D2
    description: Humano y Semielfo base, una subraza independiente y una pareja padre-plantilla cruzada conservan el bono recurrente normal.
    verification:
      - kind: integration
        ref: tests/phase-12.4/per-level-budget.fixture.spec.ts#negative-controls
        status: pass
    human_judgment: false
---

# Quick 260810-j3z — Plantillas sin punto de habilidad recurrente

## Resultado

Las cinco plantillas curadas —Liche, Licántropo, Umbra, Vampiro y Engendro—
dejan de heredar el `+1` punto de habilidad por nivel cuando se aplican sobre
Humano o Semielfo. Las diez combinaciones conservan los cuatro puntos de
habilidad de nivel 1; las variantes humanas mantienen además la dote racial
inicial y las semielfas siguen sin recibirla.

La regla usa una allowlist cerrada por raza padre e identificador de plantilla.
No clasifica por prefijos o sufijos, de modo que las razas base, las subrazas
independientes y las parejas con padre incorrecto conservan su comportamiento.
Los tres adaptadores runtime existentes continúan entregando `subraceId` al
resolver compartido sin duplicar la regla.

## Archivos modificados

- `packages/rules-engine/src/progression/race-constants.ts`
- `tests/phase-12.4/per-level-budget.fixture.spec.ts`

## Verificación

- RED: 9 fallos esperados y 41 casos correctos antes de generalizar la regla.
- Matriz y controles focalizados: 15/15 superados.
- Suite autoritativa de presupuesto por nivel: 50/50 superada.
- TypeScript global: correcto con `tsc -p tsconfig.base.json --noEmit`.
- Los tres cableados runtime de `subraceId` siguen presentes.

## Commits

- `f4d820e` — matriz RED de plantillas y controles negativos.
- `fdc3d6c` — allowlist GREEN por raza padre y plantilla curada.

## Desviaciones del plan

- `corepack` no está disponible y `/usr/bin/pnpm` no pudo abrir su base de
  datos. Se usaron los binarios ya fijados en `node_modules/.bin` sin instalar
  ni modificar dependencias.
- El ejecutor delegado quedó detenido después de aplicar GREEN; el orquestador
  conservó el commit RED, verificó y comprometió GREEN, y completó este cierre.

## Self-Check: PASSED

- Los dos commits existen y contienen únicamente sus archivos previstos.
- PLAN.md y SUMMARY.md existen en el directorio de la tarea rápida.
- El árbol de producción queda verificado antes del commit documental.
