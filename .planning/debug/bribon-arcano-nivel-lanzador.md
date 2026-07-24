---
slug: bribon-arcano-nivel-lanzador
status: resolved
trigger: "El Bribón Arcano debería exigir nivel de lanzador 5, pero actualmente exige poder lanzar conjuros de nivel 5. Investigar, corregir y añadir pruebas de regresión."
created: "2026-07-24T13:44:18Z"
updated: "2026-07-24T13:52:00Z"
---

# Debug Session: bribon-arcano-nivel-lanzador

## Symptoms

- **Expected behavior:** El Bribón Arcano debe exigir nivel de lanzador 5 como prerrequisito de acceso.

- **Actual behavior:** La validación actual exige poder lanzar conjuros de nivel 5, que es un requisito distinto y más restrictivo.

- **Error messages:** No se han reportado errores; el fallo es de lógica de validación.

- **Timeline:** Desconocido. Incidencia detectada en el estado actual del repositorio.

- **Reproduction:**
  1. Revisar los prerrequisitos configurados para la clase de prestigio Bribón Arcano.
  2. Comparar la regla implementada con la regla esperada del servidor.
  3. Verificar que el sistema rechaza por nivel de conjuro en lugar de usar nivel de lanzador.

## Current Focus

```yaml
hypothesis: "Confirmada: la definición de prerrequisitos de Bribón Arcano reutilizaba el predicado de nivel de conjuro máximo disponible."
test: "Bardo 5, cuyo nivel de lanzador arcano es 5 pero cuyo máximo nivel de conjuro es 2, cumple el nuevo requisito."
expecting: "El requisito muestra nivel de lanzador arcano 5 y no conjuros arcanos de nivel 5."
next_action: "resolved"
```

## Evidence

- `PRESTIGE_PREREQ_OVERRIDES['class:bribon-arcano']` usaba
  `minArcaneSpellLevel: 5`.
- El motor solo conocía los predicados de nivel de conjuro, por lo que no era
  posible expresar el requisito de nivel de lanzador sin confundir conceptos.
- Las 65 pruebas focalizadas pasan, incluyendo un caso de integración con
  Bardo 5 y los casos existentes del gate de prestigio.
- `tsc -p tsconfig.base.json --noEmit` y `vite build` terminan correctamente.

## Eliminated

- No era un error de copy: la clase estaba realmente bloqueada por el valor
  `highestArcaneSpellLevel`.

## Resolution

- Añadido el predicado de dominio `minArcaneCasterLevel` y el blocker
  `arcane-caster-level`.
- El estado del planner calcula `highestArcaneCasterLevel` de forma separada
  al máximo nivel de conjuro.
- Bribón Arcano exige ahora `minArcaneCasterLevel: 5`.
- La UI muestra `Requiere nivel de lanzador arcano 5`.
- Añadidas pruebas unitarias e integradas que distinguen nivel de lanzador 5
  de esfera 5.
