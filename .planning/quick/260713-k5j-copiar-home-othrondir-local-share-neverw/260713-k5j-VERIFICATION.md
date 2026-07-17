---
type: quick-verification
quick_id: 260713-k5j
status: passed
verified: 2026-07-13
---

# Verificacion

## Copia binaria

- Origen: `/home/othrondir/.local/share/Neverwinter Nights/localvault/avakotelimpred39.bic`.
- Destino: `./avakotelimpred39.bic`.
- Tamaño en ambos: `500170` bytes.
- Marca temporal en ambos: `2026-07-13 14:26:28.703928062 +0200`.
- `cmp -s`: exit 0, sin diferencias.
- SHA-256 en ambos: `475f4bc82bf0b8db94ec4d05d6887dd6e03710af0128327bda3e560e72b99ba0`.

## Dump y consistencia

- `jq empty .planning/quick/260713-k5j-copiar-home-othrondir-local-share-neverw/260713-k5j-BIC-DUMP.json`: exit 0.
- Cabecera leida: `BIC V3.2`, `2309` estructuras y `21849` campos.
- `LvlStatList`: 16 entradas.
- `ClassList`: filas `57:7`, `61:4`, `44:5`; coincide con la secuencia nivel-a-nivel del dump.
- Aumentos de caracteristica: `INT`, `INT`, `FUE`, `FUE`; al restarlos de los campos raiz se obtiene `16/14/12/12/8/14` y al reaplicarlos se obtiene `18/14/12/14/8/14`.
- Dotes historicas: `85`. Dotes globales: `92`. Diferencia exacta: siete invocaciones globales sin nivel verificable.
- `SkillList` raiz: 17 habilidades con rango final no nulo.
- Cada `LvlStatList[*].SkillList` contiene 39 posiciones y guarda los deltas comprados en ese nivel. La suma de los 16 vectores coincide con `SkillList` raiz en las 39 filas (`skillHistoryMatchesRoot: true`).
- `SkillPoints` es el remanente al terminar el nivel. Para los 16 niveles, `remanente anterior + ganados - remanente actual` coincide con el coste de los rangos de clase/transclasea (`skillPointCostsMatchBank: true`).
- Puntos `ganados/gastados/remanentes` por nivel: `16/0/16`, `4/0/20`, `4/24/0`, `4/4/0`, `4/4/0`, `4/4/0`, `4/0/4`, `5/9/0`, `5/2/3`, `5/8/0`, `9/0/9`, `9/0/18`, `9/0/27`, `9/36/0`, `5/3/2`, `9/11/0`.
- Asignaciones transclaseas verificadas: nivel 3, Hablar un idioma +1 y Reunir informacion +3; nivel 9, Piruetas +1; nivel 14, Piruetas +4.

## Semantica del historial verificada

- Los niveles sin compras llevan un vector de 39 ceros: representan ahorro de puntos, no datos ausentes.
- Los vectores grandes de los niveles 3 y 14 registran compras exactas realizadas despues de ahorrar el banco de niveles anteriores.
- Cada `FeatList` de nivel es directa, no acumulativa. La concatenacion de las 16 listas da las 85 dotes historicas sin duplicados.
- La unica atribucion por nivel que el BIC no permite son las siete invocaciones presentes solo en la `FeatList` global.

## Alcance del repositorio

- No se modifico codigo bajo `apps/`, `packages/`, `scripts/` ni `tests/`.
- Los artefactos untracked preexistentes de revisiones 33 y 37 siguen presentes.
- `STATE.md` solo recibio la fila y la actividad de finalizacion de `260713-k5j`, preservando su cambio previo de la revision 37.
- No se hizo commit.
- No se realizo push remoto.
