---
type: quick-verification
quick_id: 260717-vat
status: passed
verified: 2026-07-17
---

# Verificacion

## Copia binaria

- Origen: `/home/othrondir/.local/share/Neverwinter Nights/localvault/avakotelimpred54.bic`.
- Destino: `./avakotelimpred54.bic`.
- Tamaño en ambos: `481769` bytes.
- Marca temporal en ambos: `2026-07-17 22:29:31.475081260 +0200`.
- Modo en ambos: `0644`.
- `cmp -s`: exit 0, sin diferencias.
- SHA-256 en ambos: `b409c34859cc8bdc13e2c53e878dfcdeabcf1a7860eb6990cddd0cbff122c5fd`.

## Dump y consistencia

- Cabecera leída: `BIC V3.2`; `LvlStatList` contiene 16 entradas.
- `ClassList`: Brujo 7 / Paladín Oscuro 4 / Ladrón Cofrade 5; la secuencia directa de niveles coincide con esos totales.
- Aumentos de característica: `INT`, `INT`, `FUE`, `FUE`; la base reconstruida es `16/14/12/12/8/14` y el final raíz `18/14/12/14/8/14`.
- Cada `LvlStatList[*].SkillList` contiene 39 deltas. Su suma coincide 39/39 con la `SkillList` raíz (`skillHistoryMatchesRoot: true`).
- En los 16 niveles, `remanente anterior + puntos ganados - coste de asignaciones = remanente final` (`skillPointCostsMatchBank: true`).
- Puntos ganados/gastados/remanentes por nivel: `16/0/16`, `4/0/20`, `4/21/3`, `4/0/7`, `4/0/11`, `4/12/3`, `4/0/7`, `5/9/3`, `5/8/0`, `5/5/0`, `9/0/9`, `9/0/18`, `9/0/27`, `9/32/4`, `5/7/2`, `9/11/0`.
- Las 16 listas de nivel contienen 85 dotes únicas; la lista raíz contiene 92. La diferencia exacta son siete invocaciones globales sin nivel verificable.
- Auditoría manual de las 2DA reales de Puerta (`cls_feat_warlok`, `cls_feat_palo`, `cls_feat_ladsom` y `cls_bfeat_ladsom`) más el calendario general/humano: los nueve huecos elegibles quedan ocupados exactamente por L1 espadón+Dureza; L3 Ataque poderoso; L6 Matón; L9 Escudo divino; L12 Pericia+Pericia mejorada; L14 Lucha a ciegas; L15 Alerta. El dump declara este origen curado; no presenta el dato como un booleano contenido en el BIC.
- El `.bic` 53 tiene la misma progresión relevante. Entre snapshots comparables, la segunda dote de L15 es Derribo mejorado en 33–35, Potenciar Aptitud Sortílega en 36–39 y 42–46, y Alerta en 53–54; Reducción del daño 2 permanece fija. Los 40–41 son otra progresión de clases y quedan fuera de esa comparación.
- El historial es aritméticamente consistente, pero los remanentes de L1, L2, L4, L5, L7, L11, L12 y L13 superan el carryover máximo de 4 puntos configurado en el planner. Esta incompatibilidad se documenta y no se oculta como progresión legal literal.

## Comandos de verificación

- `node .planning/quick/260717-vat-copia-home-othrondir-local-share-neverwi/260717-vat-analyze-bic.mjs ./avakotelimpred54.bic`: exit 0.
- La aserción `jq -e` sobre 16 niveles, características finales, IDs curados de las nueve elecciones, conteos de dotes y ambas banderas de consistencia: exit 0. Esta aserción comprueba que el dump conserva la clasificación auditada; la evidencia semántica de la clasificación son las 2DA y snapshots indicados arriba.
- `git diff --quiet -- apps packages scripts tests`: exit 0; no hay cambios de producto.
- No se ejecutó la suite de la aplicación porque el alcance solo añade un binario, documentación y un analizador forense independiente.
