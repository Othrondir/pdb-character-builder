---
slug: potenciar-conjuro-nivel-2
status: resolved
trigger: 'El selector de dotes deja seleccionar metamagicas que requieren capacidad de lanzar conjuros de segunda esfera en la creación de PJ (concretamente "potenciar conjuro").'
created: 2026-08-08
updated: 2026-08-08
---

# Debug: Potenciar conjuro no exige conjuros de nivel 2

## Symptoms

- expected: Durante la creación del personaje, `Potenciar conjuro` debe permanecer bloqueada hasta que el personaje pueda lanzar conjuros de nivel 2.
- actual: El selector permite elegirla antes de alcanzar esa capacidad.
- errors: No se ha indicado ningún mensaje de error.
- timeline: No se conoce cuándo comenzó ni si funcionó anteriormente.
- reproduction: Abrir la selección de dotes durante la creación con un personaje que todavía no puede lanzar conjuros de nivel 2 y seleccionar `Potenciar conjuro`.

## Current Focus

- hypothesis: El catálogo compilado codifica un umbral incorrecto para `Potenciar conjuro`.
- test: Verificar extractor, evaluador y selector con Hechicero 3 y Mago 3.
- expecting: Hechicero 3 queda bloqueado; Mago 3 con INT 12 puede seleccionarla.
- next_action: resolved
- reasoning_checkpoint: El parser solo reconocía primer nivel y el evaluador solo calculaba acceso a conjuros de nivel 1; ambos límites han sido eliminados.
- tdd_checkpoint: RED confirmado con 3 fallos; GREEN confirmado con 72/72 pruebas focalizadas.

## Evidence

- timestamp: 2026-08-08
  finding: `apps/planner/src/data/compiled-feats.ts` no asignaba ningún `minSpellLevel` a `Potenciar conjuro`, pese a que su descripción exige nivel 2.
- timestamp: 2026-08-08
  finding: El parser de requisitos solo reconocía las formas `primer nivel` y `1.er nivel`; no reconocía `2º`, `3.er` ni `4.º`.
- timestamp: 2026-08-08
  finding: El evaluador reducía toda progresión mágica válida a nivel de conjuro 1 y no podía habilitar legalmente requisitos superiores.

## Eliminated

- hypothesis: El selector ignora por completo los requisitos de nivel de conjuro.
  reason: `feat-prerequisite.ts` evalúa `minSpellLevel` y `selectors.ts` proyecta el motivo de bloqueo.

## Resolution

- root_cause: El extractor descartaba ordinales de nivel de conjuro superiores a 1 y el evaluador solo modelaba acceso binario a conjuros de nivel 1.
- fix: Parseo genérico de ordinales españoles; catálogo vigente enriquecido para Potenciar/Maximizar/Apresurar; cálculo de nivel de conjuro por progresión de clase y característica lanzadora.
- verification: 72/72 pruebas focalizadas, 154/154 regresiones de dotes, TypeScript limpio y build Vite correcto. Suite completa 2494/2496; los 2 fallos restantes pertenecen a `racial-skill-bonuses.spec.tsx` y no afectan a archivos modificados.
- files_changed: `feat-assembler.ts`, `feat-prerequisite.ts`, `compiled-feats.ts` y tres especificaciones de regresión.
