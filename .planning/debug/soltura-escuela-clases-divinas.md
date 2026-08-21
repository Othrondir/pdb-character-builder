---
slug: soltura-escuela-clases-divinas
status: resolved
trigger: "con el clerigo no deja coger soltura con escuela de magia; esto debería también revisarse con alma predilecta o clases divinas en general"
created: "2026-08-21T00:00:00+02:00"
updated: "2026-08-21T19:51:00+02:00"
resolved: "2026-08-21T19:51:00+02:00"
---

# Debug Session: soltura con escuela de magia en clases divinas

## Symptoms

- **Expected behavior:** Clérigo, Alma predilecta y cualquier otra clase divina que pueda lanzar conjuros de nivel 1 deben poder elegir una variante de `Soltura con una escuela de magia` cuando dispongan de un hueco de dote general.
- **Actual behavior:** Clérigo no puede elegir la familia; se sospecha el mismo fallo en Alma predilecta y otras clases divinas.
- **Error messages:** No hay error visible; la opción queda fuera del conjunto seleccionable.
- **Timeline:** Desconocido; el fallo está presente en el estado actual.
- **Reproduction:** Crear un lanzador divino con atributo de lanzamiento suficiente, situarse en un nivel con hueco general y buscar `Soltura con una escuela de magia`.

## Current Focus

```yaml
hypothesis: "Confirmada: las variantes se codifican como list=0,onMenu=false en las tablas de Clérigo, Alma predilecta y otras clases divinas, pero el backfill anterior de la familia solo admitía entradas list=1/2."
test: "Matriz de elegibilidad positiva para lanzadores divinos completos, parciales y Teúrgo con lanzamiento previo; control negativo antes de acceder a conjuros de nivel 1; regresión UI de Clérigo N1."
expecting: "Toda entrada no concedida de la familia spell-focus expuesta por la tabla de clase llega al pool general, y minSpellLevel=1 sigue bloqueando personajes sin lanzamiento real."
next_action: "resolved"
```

## Evidence

- La sesión resuelta `solturas-magia-hechicero-n3` incorporó `feat:spell-focus` como familia general restringida, pero `isSelectableClassScopedGeneralFeat` exige actualmente `list=1/2`.
- Hechicero, Mago y Druida publican las variantes como `list=1,onMenu=false`; por eso están cubiertos por la corrección anterior.
- Clérigo, Alma predilecta, Paladín, Explorador, Teúrgo y las variantes de Paladín las publican como `list=0,onMenu=false`, siempre con `grantedOnLevel=null`.
- `minSpellLevel: 1` ya se evalúa a partir de `spellGainTableRef` y del atributo primario, por lo que ampliar la visibilidad no legaliza personajes que todavía no lanzan conjuros.
- La regresión inicial produjo ocho fallos exactos: Clérigo, Alma predilecta, cinco lanzadores divinos parciales y Teúrgo; Druida y Hechicero ya pasaban por usar `list=1`.
- Tras la corrección, las suites de fase 06 y 12.4 pasan 326/326 y el chequeo TypeScript queda limpio.
- La suite completa pasa 2.528/2.530; los dos únicos fallos son los preexistentes de `tests/phase-12.1/racial-skill-bonuses.spec.tsx`, fuera del sistema de dotes.
- El build de producción de `apps/planner` finaliza correctamente con Vite.

## Eliminated

- No falta la familia en el catálogo compilado: las ocho variantes existen y tienen el backfill `minSpellLevel: 1`.
- No es un fallo exclusivo de la progresión divina: Clérigo y Alma predilecta usan tablas de progresión ya reconocidas; el descarte ocurre antes, al clasificar la fila de su tabla de dotes.

## Resolution

- `isSelectableClassScopedGeneralFeat` acepta ahora cualquier fila de la familia curada que pertenezca a la tabla de la clase, no haya sido concedida automáticamente y no sea pasiva (`list !== 3`).
- Se conserva `minSpellLevel: 1` como puerta de legalidad: Paladín N3 sigue sin poder elegir la dote y la obtiene cuando su progresión alcanza conjuros de nivel 1.
- Se añadieron regresiones de motor para Clérigo, Druida, Alma predilecta, Paladín, Explorador, las tres variantes de Paladín y Teúrgo, además de una regresión de UI para Clérigo N1.
