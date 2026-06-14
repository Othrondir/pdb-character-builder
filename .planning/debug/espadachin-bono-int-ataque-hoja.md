---
status: resolved
created: 2026-06-14
route: /gsd:debug unavailable in local shell; manual debug artifact
---

# Espadachin atributo de ataque en hoja

## Sintoma

El valor visible `Ataques/asalto` de la hoja de personaje no suma el bono de
Inteligencia para Espadachin. La correccion posterior aclara que no debe sumar
Inteligencia encima de Fuerza: debe elegir el atributo de ataque correcto.

## Diagnostico

`CharacterSheet` calculaba los ataques visibles como:

- BAB total
- modificador de Fuerza
- bono simulado de equipo
- +1 si hay alguna Soltura con arma

No existia una rama para Sutileza ni para Espadachin como atributo alternativo.

## Decision

Usar un unico modificador de caracteristica para el ataque visible:

- Espadachin (`class:swashbuckler`) usa Inteligencia.
- Si no es Espadachin y tiene Sutileza (`feat:weapfinesse`), usa Destreza.
- En caso contrario usa Fuerza.

Los bonos de equipo y Soltura con arma se siguen sumando aparte. El BAB base
mostrado no cambia.

## Validacion prevista

- Test focalizado de `CharacterSheet` para Sutileza manual con Destreza.
- Test focalizado de `CharacterSheet` para Espadachin con Inteligencia.
- Typecheck.
- Build planner.

## Resultado

`CharacterSheet` elige ahora un unico modificador de caracteristica para
`Ataques/asalto`:

- Espadachin usa Inteligencia.
- Sutileza usa Destreza.
- El resto usa Fuerza.

La hoja tambien incluye dotes automaticas de clase al evaluar Sutileza, asi
que Espadachin no depende de una seleccion manual para reconocer sus dotes
concedidas.

## Evidencia

- `./node_modules/.bin/vitest run tests/phase-05.2/character-sheet.spec.tsx --reporter=dot` -> 1 file / 31 tests passed.
- `./node_modules/.bin/tsc -p tsconfig.base.json --noEmit` -> passed.
- `pnpm --dir apps/planner build` -> passed.
