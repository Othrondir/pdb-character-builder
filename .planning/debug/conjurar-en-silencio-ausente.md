---
slug: conjurar-en-silencio-ausente
status: investigating
trigger: 'Silent spell o conjurar en silencio que requisitos tiene?, algunos users se quejan de que no sale cuando toca'
created: 2026-08-10
updated: 2026-08-10
---

# Debug: Conjurar en silencio no aparece cuando se espera

## Symptoms

- expected: `Conjurar en silencio` aparece como seleccionable cuando el personaje cumple sus prerrequisitos y dispone de un hueco compatible.
- actual: Algunos usuarios indican que la dote no aparece cuando esperan poder escogerla.
- errors: No se ha indicado ningún mensaje de error.
- timeline: No indicado; se desconoce si funcionó antes en las progresiones afectadas.
- reproduction: No se ha aportado una progresión concreta; revisar el catálogo, el evaluador y la compatibilidad de huecos para los casos representativos.

## Current Focus

- hypothesis: La dote exige acceso real a conjuros de nivel 1 y un hueco general o de clase compatible; algunas expectativas confunden nivel de clase/lanzador o cualquier dote adicional con un hueco válido.
- test: Contrastar `feat:silent` con el `feat.2da`, evaluar lanzadores representativos y revisar su inclusión en los pools general y de bonificación de clase.
- expecting: Se habilita con acceso efectivo a conjuros de nivel 1 y característica lanzadora >= 11; en un hueco exclusivamente marcial no aparece.
- next_action: Obtener una build afectada (clases por nivel, características y nivel del hueco) si la dote está literalmente ausente en un nivel con hueco general.
- reasoning_checkpoint: El catálogo y el evaluador son coherentes en los casos representativos. La explicación más probable es confundir cumplir el prerrequisito con disponer de un hueco compatible; sin una build afectada no se puede confirmar otra causa.
- tdd_checkpoint: Diagnóstico solamente; prueba temporal 8/8 y regresión focalizada 95/95, sin conservar cambios de tests.

## Evidence

- timestamp: 2026-08-10
  finding: La fila 33 de `feat.2da` declara `MINSPELLLVL=1`; el catálogo compilado la publica como `feat:silent`, `Conjurar en silencio`, `minSpellLevel: 1` y `allClassesCanUse: true`.
- timestamp: 2026-08-10
  finding: El evaluador calcula acceso efectivo por nivel de la clase lanzadora y limita el resultado por la característica principal (`puntuación - 10`).
- timestamp: 2026-08-10
  finding: El selector solo proyecta una dote en huecos compatibles; ser una dote general no la vuelve válida para cualquier hueco de bonificación de clase.
- timestamp: 2026-08-10
  finding: Matriz temporal 8/8: Mago 1 INT 11, Clérigo 1 SAB 11 y Hechicero 1 CAR 11 cumplen; Mago 1 INT 10 y Paladín 3 fallan; Paladín/Explorador 4 cumplen con SAB 11; Brujo 16 no cuenta sus invocaciones como conjuros.
- timestamp: 2026-08-10
  finding: `feat-prerequisite`, `feat-eligibility` y `feat-selectability-states` pasan 95/95 pruebas.

## Eliminated

- hypothesis: El catálogo carece del requisito de nivel de conjuro de `Conjurar en silencio`.
  reason: `compiled-feats.ts` contiene explícitamente `minSpellLevel: 1` para `feat:silent`.
- hypothesis: El evaluador falla de forma general para lanzadores básicos.
  reason: La matriz representativa 8/8 y las 95 pruebas focalizadas pasan.

## Resolution

- root_cause: No se ha reproducido un defecto general. La ausencia es esperable si aún no hay acceso efectivo a conjuros de nivel 1 o si el nivel solo concede un hueco de bonificación de clase cuyo pool no contiene la dote. Si existe un caso con hueco general y requisitos cumplidos, falta la progresión concreta para aislarlo.
- fix: Ninguno; diagnóstico solamente.
- verification: Matriz temporal 8/8 y regresión focalizada 95/95. El test temporal se eliminó tras ejecutarlo.
- files_changed: Solo este checkpoint de diagnóstico; sin cambios de producto.
