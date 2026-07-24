---
slug: enano-escudo-subrazas-aplicables
status: resolved
created: 2026-07-24
---

# Debug: Enano Escudo no muestra subrazas aplicables

## Síntoma

Al seleccionar `race:dwarf` (Enano Escudo), el panel «Subraza» no ofrece las
plantillas aplicables: Liche, Licántropo, Umbra, Vampiro y Engendro.

## Causa

`BASIC_SUBRACE_PARENT_RACES` incluye Enano Dorado, pero omite el identificador
canónico `race:dwarf` de Enano Escudo. Por ello la expansión de plantillas no
genera subrazas con `parentRaceId: race:dwarf`.

## Resultado esperado

- Enano Escudo conserva su clasificación como raza básica.
- Al seleccionarlo aparecen las cinco subrazas aplicables.
- Las variantes usan identificadores propios del padre, como
  `subrace:dwarf-liche`.

## Resolución

- Se añadió `race:dwarf` a `BASIC_SUBRACE_PARENT_RACES`.
- El catálogo genera las cinco variantes específicas de Enano Escudo.
- La cobertura valida tanto `selectOriginOptions` como el flujo visible:
  seleccionar Enano Escudo muestra las cinco opciones en «Subraza».
