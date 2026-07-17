---
type: quick-verification
quick_id: 260712-o21
status: passed
verified: 2026-07-12
---

# Verificación

## Copia binaria

- Origen: `/home/othrondir/.local/share/Neverwinter Nights/localvault/avakotelimpred37.bic`.
- Destino: `./avakotelimpred37.bic`.
- Tamaño en ambos: `503940` bytes.
- Marca temporal en ambos: `2026-07-12 17:12:45.604000071 +0200`.
- `cmp`: exit 0, sin diferencias.
- SHA-256 en ambos: `13be96aaf56a663d5415f16a2b39117d0f4d7b5fa9b145fa8bab3e4c40df87d7`.

## Volcado y consistencia

- `jq empty 260712-o21-BIC-DUMP.json`: exit 0.
- Cabecera leída: `BIC V3.2`, 2.325 estructuras y 22.057 campos.
- `LvlStatList`: 16 entradas.
- Recuento de clases derivado de los niveles: filas `57:7`, `61:4`, `44:5`; coincide con `ClassList`.
- La suma de cada `SkillList[*].Rank` por nivel coincide exactamente con la `SkillList` raíz para las 16 habilidades no nulas.
- Dotes históricas: 85. Dotes globales: 92. Diferencia exacta: las siete invocaciones documentadas como globales sin nivel verificable.
- Aumentos de característica: dos en Fuerza y dos en Inteligencia; al restarlos de los campos raíz se obtiene `16/14/12/12/8/14` y al reaplicarlos se obtiene `18/14/12/14/8/14`.

## Alcance del repositorio

- No se modificó código bajo `apps/`, `packages/`, `scripts/` ni `tests/`.
- Los artefactos untracked anteriores de `avakotelimpred33.bic` y su quick task permanecen presentes e intactos.
- No se realizó push remoto.

## Limitaciones registradas

- El GFF no marca directamente la procedencia de una dote (electiva, racial, automática o concedida por script); las selecciones se reconstruyeron con la cadencia de slots y los catálogos de clase.
- Las siete invocaciones solo aparecen en `FeatList` global y no pueden asignarse con evidencia a un nivel.
- Se priorizaron los campos estructurados de características frente al texto libre desactualizado `Carisma Base 18`.
