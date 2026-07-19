---
type: quick-summary
quick_id: 260719-e8e
status: complete
completed: 2026-07-19
---

# Copia y análisis de `avakotelimpred64.bic`

Se copió el snapshot 64 de Avakot el Impredecible desde el `localvault` activo a la raíz del repositorio como `./avakotelimpred64.bic`. Origen y destino tienen 516.127 bytes, la misma marca temporal y SHA-256 `caa5cfe029ca06adcf9dbdf0d09fd3b9120abe43fd6c57712a22b2c95a853a22`; `cmp` no encuentra diferencias.

El BIC conserva 16 entradas de historial y confirma **Brujo 7 / Paladín Oscuro 4 / Ladrón Cofrade 5**. Las características parten de `16/14/12/12/8/14` (point-buy 30/30), suben `INT/INT/FUE/FUE` en niveles 4/8/12/16 y terminan en `18/14/12/14/8/14`.

Las nueve elecciones reconstruidas son: L1 Espadón+Dureza; L3 Ataque poderoso; L6 Matón; L9 Escudo divino; L12 Pericia en combate+Pericia mejorada; L14 Lucha a ciegas; L15 Voluntad de hierro. Las otras 76 dotes históricas son automáticas/de clase/raza. Siete invocaciones solo aparecen en la lista global y permanecen sin nivel verificable.

Los vectores de habilidad suman 39/39 contra la raíz y sus 18 compras cuestan 105 puntos, sin exceder topes. Rangos finales: Concentración 5; Esconderse 8; Escuchar 19; Moverse sigilosamente 3; Conocimiento de conjuros 8; Avistar 19; Usar objeto mágico 13; Piruetas 5; Engañar 3; Intimidar 5; Montar 1; Disfrazarse 5; Reunir información 3.

Frente al 54, la ruta de clases y las características no cambian. La elección general de L15 pasa de Alerta a Voluntad de hierro y el reparto de habilidades se rehace. El snapshot 63 tiene la misma progresión relevante que el 64.

El historial BIC es aritméticamente consistente, pero no es reproducible de forma literal con el carryover máximo de cuatro puntos del planner: deja bancos superiores a cuatro en seis niveles y provocaría falta de puntos en L2, L8 y L14 si se truncase el arrastre.

Artefactos:

- `./avakotelimpred64.bic`
- `260719-e8e-PLAN.md`
- `260719-e8e-analyze-bic.mjs`
- `260719-e8e-BIC-DUMP.json`
- `260719-e8e-REPORT.md`
- `260719-e8e-VERIFICATION.md`
- `260719-e8e-SUMMARY.md`

No se modificó código de producto, no se hizo commit y no se hizo push. Los cambios pendientes preexistentes de la revisión 54 se preservaron.
