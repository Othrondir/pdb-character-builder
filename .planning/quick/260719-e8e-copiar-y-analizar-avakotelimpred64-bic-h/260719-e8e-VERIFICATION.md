---
type: quick-verification
quick_id: 260719-e8e
status: passed
verified: 2026-07-19
---

# Verificación

## Copia binaria

- Origen: `/home/othrondir/.local/share/Neverwinter Nights/localvault/avakotelimpred64.bic`.
- Destino: `./avakotelimpred64.bic`.
- Tamaño en ambos: `516127` bytes.
- Marca temporal en ambos: `2026-07-19 10:11:57.668000466 +0200`.
- Modo en ambos: `0644`.
- Cabecera: `BIC V3.2`.
- `cmp -s`: exit 0, sin diferencias.
- SHA-256 en ambos: `caa5cfe029ca06adcf9dbdf0d09fd3b9120abe43fd6c57712a22b2c95a853a22`.

## Estructura y progresión

- `LvlStatList` contiene exactamente 16 entradas.
- `ClassList`: Brujo 7 / Paladín Oscuro 4 / Ladrón Cofrade 5; la secuencia directa de niveles coincide con esos totales.
- Características inferidas de creación: `16/14/12/12/8/14`; aumentos directos `INT`, `INT`, `FUE`, `FUE` en niveles 4/8/12/16; raíz final `18/14/12/14/8/14`.
- El reparto inicial suma 30/30 puntos con la tabla vigente; Humano no aplica ajustes raciales a características.
- Cada `LvlStatList[*].SkillList` contiene 39 deltas. Su suma coincide 39/39 con la `SkillList` raíz (`skillHistoryMatchesRoot: true`).
- En los 16 niveles, `remanente anterior + puntos ganados - coste de asignaciones = remanente final` (`skillPointCostsMatchBank: true`).
- Las 18 compras suman 105 puntos; ninguna excede el tope de rango aplicable. Solo Reunir información y Piruetas se compran como transcláseas.
- Remanentes por nivel: `16, 0, 1, 5, 1, 1, 5, 0, 3, 0, 9, 18, 27, 0, 1, 0`.
- Las 16 listas históricas contienen 85 dotes; la lista global contiene 92. La diferencia exacta son siete invocaciones globales sin nivel verificable.
- La clasificación curada cubre exactamente nueve elecciones: L1 espadón+Dureza; L3 Ataque poderoso; L6 Matón; L9 Escudo divino; L12 Pericia+Pericia mejorada; L14 Lucha a ciegas; L15 Voluntad de hierro.
- La clasificación se apoya en el calendario general/humano y en `cls_feat_warlok.2da`, `cls_feat_palo.2da`, `cls_feat_ladsom.2da` y `cls_bfeat_ladsom.2da`. El BIC no contiene un booleano de «dote elegida».

## Comparaciones

- La proyección de progresión del snapshot 63 (clases, características, compras de habilidad, dotes históricas e invocaciones globales) es idéntica a la del 64.
- Frente al 54, clases, características, invocaciones globales y 84/85 dotes históricas son iguales. En L15, Voluntad de hierro (row 22) sustituye a Alerta (row 0).
- Los snapshots 59–62 contienen solo una reconstrucción de nivel 3 y se excluyen de la comparación final 1–16.
- El reparto de habilidades del 64 se concilia de forma independiente con sus rangos raíz y difiere materialmente del 54; el informe enumera todos los cambios.

## Límites detectados

- Las siete invocaciones presentes solo en `FeatList` raíz no pueden asignarse honestamente a un nivel concreto.
- El historial deja más de cuatro puntos sin gastar al cerrar L1, L4, L7, L11, L12 y L13. Es aritméticamente coherente con el BIC, pero no se puede reproducir literalmente bajo el carryover `0..4` configurado actualmente en el planner: L1 quedaría bloqueado y, si se truncase el banco, faltarían puntos en L2 (`20 > 8`), L8 (`10 > 9`) y L14 (`36 > 13`).
- El BIC demuestra requisitos mecánicos visibles, no requisitos interpretativos o de pertenencia roleada.

## Comandos y alcance

- El analizador `260719-e8e-analyze-bic.mjs` terminó con exit 0 sobre `./avakotelimpred64.bic`.
- La aserción `jq -e` sobre cabecera, identidad, 16 niveles, clases, características, habilidades, nueve elecciones, conteos de dotes y remanentes terminó con exit 0.
- La comparación estructural 63/64 terminó con exit 0.
- La comparación 54/64 terminó con exit 0 y aisló exactamente el cambio de dote `[0] → [22]`.
- `git diff --quiet -- apps packages scripts tests` termina con exit 0: no se modificó código de producto.
- No se ejecutó la suite de la aplicación porque el alcance añade un binario y artefactos forenses independientes, sin cambiar runtime ni tests.
- No se hizo commit ni push.
