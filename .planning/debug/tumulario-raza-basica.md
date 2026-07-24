---
slug: tumulario-raza-basica
status: resolved
created: 2026-07-24
---

# Debug: Tumulario debe ser una raza básica aislada

## Síntoma

El selector ofrece Tumulario como subraza combinable con las razas básicas,
aunque el dataset canónico ya contiene `race:tumulario` como raza independiente
con sus propias reglas.

## Hipótesis

- `race-catalog.ts` duplica Tumulario como plantilla curada
  `subrace:tumulario`.
- La expansión cartesiana de plantillas curadas permite combinaciones ilegales
  como `subrace:elf-tumulario`.
- Las pruebas actuales fijan por error esa clasificación.

## Resultado esperado

- `race:tumulario` aparece una sola vez entre las razas básicas.
- Tumulario no aparece en el catálogo de subrazas.
- No se generan variantes combinadas de Tumulario con otras razas.
- Se conservan sus ajustes y reglas propios desde el dataset compilado.

## Resolución

- Se eliminó Tumulario de `CURATED_SUBRACE_TEMPLATES`, por lo que ya no se
  generan `subrace:tumulario` ni combinaciones como
  `subrace:elf-tumulario`.
- Se conserva exclusivamente el registro canónico `race:tumulario`, incluido
  su `+2 Destreza`, clase predilecta Pícaro y descripción de rasgos propios.
- El `+8 a Moverse sigilosamente` pasó al mapa de bonificadores de raza para
  que siga aplicándose sin depender de una subraza ficticia.
- La cobertura comprueba que existe una sola raza Tumulario, que no tiene
  variantes de subraza y que recibe su bonificador racial de habilidad.

## Seguimiento: agrupación visual

La primera corrección eliminó las variantes de subraza, pero el selector
clasifica por `sourceRow` toda raza sin subrazas hijas. Como Tumulario ocupa la
fila 162, terminó bajo «Subrazas menores» en vez de «Razas básicas». Falta una
clasificación explícita para las razas básicas independientes.

Se añadió `race:tumulario` a la clasificación explícita de razas básicas
independientes. La prueba del selector confirma que Tumulario aparece bajo
«Razas básicas» y no bajo «Subrazas menores».
