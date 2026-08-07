---
slug: flujo-clase-antes-atributos
status: resolved
trigger: "El flujo de creación debe elegir primero la clase básica y después los atributos, aplicando automáticamente los mínimos de característica que NWN asigna según la clase (por ejemplo, INT para mago o SAB para explorador)."
created: "2026-08-07T00:00:00+02:00"
updated: "2026-08-07T18:36:00+02:00"
---

# Debug Session: flujo-clase-antes-atributos

## Symptoms

- **Expected behavior:** En nivel 1 se elige la clase básica antes de repartir atributos; al entrar en Atributos, las características mínimas propias de esa clase ya están asignadas y cuentan contra el presupuesto, igual que en NWN1.
- **Actual behavior:** El flujo actual permite repartir atributos antes de elegir clase, por lo que no puede sembrar ni forzar los mínimos de clase en el momento correcto.
- **Error messages:** No hay error técnico informado; es una discrepancia de flujo y fidelidad de reglas.
- **Timeline:** Presente en el flujo actual; no se ha indicado que funcionase antes.
- **Reproduction:** Iniciar una construcción nueva y observar que Atributos precede a la selección de clase de nivel 1.

## Current Focus

```yaml
hypothesis: "confirmed and fixed"
test: "completed"
expecting: "resolved"
next_action: "none"
```

## Evidence

- `apps/planner/src/lib/sections.ts` define `originSteps` como Raza, Alineamiento,
  Atributos; `levelSubSteps` coloca Clase después, dentro de la progresión.
- `OriginBoard` navega Alineamiento -> Atributos y `AttributesBoard` navega al
  subpaso Clase del nivel 1.
- `ClassPicker` escribe `levels[0].classId` y navega directamente a Habilidades;
  no aplica ninguna reserva al point-buy.
- `selectAttributeBudgetSnapshot` sólo recibe el estado de foundation, por lo que
  no puede validar ninguna regla dependiente de la clase inicial.
- La documentación de `classes.2da` confirma que sus columnas `Str/Dex/Con/Wis/Int/Cha`
  alimentan la opción Recomendada, no un mínimo. La regla de creación del motor fija
  en 11 la característica primaria de una clase capaz de lanzar conjuros, después de
  modificadores raciales.
- El catálogo compilado ya expone `spellCaster` y `primaryAbility`; por tanto puede
  cubrir de forma data-driven tanto las clases estándar como las básicas personalizadas.
- Alcance de la regla: sólo la clase de nivel 1. Las clases lanzadoras tomadas por
  multiclase en niveles posteriores no heredan este mínimo de creación.

## Eliminated

## Resolution

- El registro de pasos de origen ahora sigue Raza -> Alineamiento -> Clase ->
  Atributos. Confirmar alineamiento abre la selección de clase inicial; elegirla
  abre Atributos; confirmar Atributos entra directamente en Habilidades de L1.
- La clase inicial sigue almacenada en `levels[0].classId`, evitando duplicar
  verdad mecánica entre foundation y progresión.
- Se añadió una regla pura al rules-engine para derivar el mínimo de lanzador:
  puntuación final 11, base `11 - modificador racial`.
- El adaptador del planner usa `spellCaster`, `primaryAbility` y la proyección
  base/prestigio del catálogo. Cubre automáticamente las 7 clases estándar
  lanzadoras y las 6 clases básicas personalizadas lanzadoras actuales.
- Elegir una clase lanzadora eleva automáticamente su característica si está
  por debajo del mínimo; las clases no lanzadoras no reservan puntos.
- El botón de reducción y Reiniciar base respetan el suelo de clase. El
  presupuesto y la legalidad de L1 también detectan estados importados o
  manipulados por debajo del mínimo y los marcan como ilegales.
- La regla sólo consulta `levels[0]`: una clase lanzadora adquirida por
  multiclase en un nivel posterior no impone el mínimo de creación.

## Verification

- `vitest` focalizado (shell, flujo, point-buy, fases 02/03/05.2/10/12.4/17/18):
  23 archivos, 148/148 pruebas verdes.
- Nueva regresión Phase 18: 7/7 pruebas verdes (cobertura data-driven de 13
  lanzadores básicos, ajuste racial, reserva automática, no-lanzador,
  navegación, fail-closed y suelo del botón).
- Suite total: 2487/2489 verdes. Los 2 fallos de
  `tests/phase-12.1/racial-skill-bonuses.spec.tsx` se reprodujeron idénticos
  contra un `git archive HEAD` limpio, por lo que son baseline ajeno.
- `tsc -p tsconfig.base.json --noEmit`: verde.
- `vite build` de `apps/planner`: verde.
- `git diff --check`: verde.
