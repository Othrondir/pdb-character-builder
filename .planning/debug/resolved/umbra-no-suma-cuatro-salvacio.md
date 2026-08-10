---
slug: umbra-no-suma-cuatro-salvacio
status: resolved
trigger: "El umbra no suma +4 a las salvaciones"
created: "2026-08-10T23:46:20+02:00"
updated: "2026-08-10T23:50:33+02:00"
---

# Debug Session: umbra-no-suma-cuatro-salvacio

## Symptoms

- **Expected behavior:** Un personaje con la plantilla/subraza Umbra recibe +4 a Fortaleza, Reflejos y Voluntad en los totales mostrados.
- **Actual behavior:** Los totales de salvaciones no incluyen ese +4.
- **Error messages:** Ninguno comunicado.
- **Timeline:** No comunicado; se trata como comportamiento actual reproducible.
- **Reproduction:** Seleccionar Umbra y consultar las salvaciones finales en la hoja o el resumen.

## Current Focus

```yaml
hypothesis: "confirmed"
test: "completed"
expecting: "Brujo 16 Umbra: 11/11/13 en hoja y resumen."
next_action: "none"
reasoning_checkpoint:
  hypothesis: "El +4 no se suma porque el dato solo está en el texto de CURATED_SUBRACE_TEMPLATES; el runtime únicamente proyecta abilityAdjustments y skillBonuses."
  confirming_evidence:
    - "La prueba de hoja obtiene 7/7/9: incluye +2 CON de Umbra, pero no el +4 de suerte."
    - "La prueba de resumen reproduce los mismos 7/7/9."
    - "plannerSubraceMechanicsById devuelve savingThrowBonus undefined para Umbra."
  falsification_test: "La hipótesis quedaría refutada si existiera otro dato estructurado +4 consumido antes o después de computeSavingThrowTotals."
  fix_rationale: "Modelar savingThrowBonus en la mecánica de plantilla y sumarlo dentro del helper común corrige hoja, resumen y requisitos que consumen esas salvaciones."
  blind_spots: "No se está generalizando todavía ningún otro bono racial descrito solo en texto."
  candidate_causes:
    - "data: falta el campo mecánico en la plantilla Umbra."
    - "code: computeSavingThrowTotals no acepta un bono racial uniforme."
  and_gate: "sí: el fallo requiere tanto que falte el dato estructurado como que el cálculo no tenga entrada para consumirlo."
```

## Evidence

- `apps/planner/src/data/race-catalog.ts` declara “Tiros de salvación: +4 de suerte” únicamente dentro de `description`; `PlannerSubraceMechanics` contiene solo atributos y habilidades.
- `computeSavingThrowTotals` suma exclusivamente progresión de clase + modificador de atributo.
- RED confirmado: 3 pruebas fallan exactamente por el bono ausente; otras 52 pasan.
- Valores observados con Brujo 16 Umbra: 7/7/9; valores esperados: 11/11/13.

## Eliminated

- **Bonos de atributo de Umbra ausentes:** refutado; Fortaleza aumenta de 6 a 7 por el +2 CON.
- **Fallo exclusivo de presentación:** refutado; el selector de resumen produce los mismos totales incompletos.

## Resolution

- `PlannerSubraceMechanics` incorpora `savingThrowBonus`; la plantilla Umbra fija el valor en 4 y todas sus variantes generadas lo heredan.
- `getPlannerSubraceSavingThrowBonus` ofrece un acceso fail-safe que devuelve 0 para subrazas sin bono.
- `computeSavingThrowTotals` acepta un bono uniforme y lo suma a Fortaleza, Reflejos y Voluntad.
- La hoja y el resumen pasan el bono de la subraza al helper compartido; los requisitos de dotes que consumen las salvaciones del resumen reciben los mismos totales.

## Verification

- RED previo: 3 fallos / 52 pruebas verdes; catálogo `undefined` y hoja/resumen 7/7/9.
- Focalizada tras el arreglo: 68/68 pruebas verdes en hoja, helper, resumen y subrazas.
- TypeScript: `pnpm exec tsc -p tsconfig.base.json --noEmit`, correcto.
- Build: `pnpm --dir apps/planner build`, correcto.
- Suite completa: 2517/2519 verdes. Los dos únicos fallos son la línea base histórica de `tests/phase-12.1/racial-skill-bonuses.spec.tsx`, documentada antes de este cambio en varias verificaciones del proyecto.
