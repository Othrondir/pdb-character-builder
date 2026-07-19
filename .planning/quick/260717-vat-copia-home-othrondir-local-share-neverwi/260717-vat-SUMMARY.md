---
type: quick-summary
quick_id: 260717-vat
status: complete
completed: 2026-07-17
---

# Copia y análisis de `avakotelimpred54.bic`

Se copió la revisión 54 de Avakot el Impredecible desde el `localvault` activo a la raíz del repositorio como `./avakotelimpred54.bic`, preservando contenido, tamaño y marca temporal. Origen y destino tienen 481.769 bytes y SHA-256 `b409c34859cc8bdc13e2c53e878dfcdeabcf1a7860eb6990cddd0cbff122c5fd`; `cmp` no encuentra diferencias.

El BIC conserva 16 entradas de historial y confirma **Brujo 7 / Paladín Oscuro 4 / Ladrón Cofrade 5**. Las características parten de `16/14/12/12/8/14`, suben `INT/INT/FUE/FUE` en niveles 4/8/12/16 y terminan en `18/14/12/14/8/14`.

Cada `SkillList` de nivel es un vector directo de 39 deltas. La suma de los 16 vectores coincide 39/39 con la lista raíz, y el coste de clase/transcláseo explica el movimiento del banco en todos los niveles. El informe detalla puntos ganados/gastados/remanentes, compras y acumulados por nivel.

Las nueve dotes elegidas se reconstruyen cruzando el historial con los huecos generales, el hueco racial humano y los bonus de Ladrón Cofrade. El cambio principal frente a la revisión 39 está en nivel 15: **Alerta** sustituye a **Potenciar Aptitud Sortílega**. Las siete invocaciones presentes solo en la lista global se dejan expresamente sin nivel verificable.

Los requisitos mecánicos visibles de dotes, topes de habilidad y acceso a Ladrón Cofrade son coherentes; el BIC no permite certificar requisitos roleados. Hay una incompatibilidad explícita con el planner actual: el historial deja más de 4 puntos sin gastar al cerrar ocho niveles, por lo que no puede reproducirse literalmente bajo su límite de carryover `0..4` aunque los rangos finales cuadren.

Artefactos:

- `./avakotelimpred54.bic`
- `.planning/quick/260717-vat-copia-home-othrondir-local-share-neverwi/260717-vat-PLAN.md`
- `.planning/quick/260717-vat-copia-home-othrondir-local-share-neverwi/260717-vat-BIC-DUMP.json`
- `.planning/quick/260717-vat-copia-home-othrondir-local-share-neverwi/260717-vat-REPORT.md`
- `.planning/quick/260717-vat-copia-home-othrondir-local-share-neverwi/260717-vat-VERIFICATION.md`
- `.planning/quick/260717-vat-copia-home-othrondir-local-share-neverwi/260717-vat-analyze-bic.mjs`

No se modificó código de producto, no se hizo commit y no se hizo push.
