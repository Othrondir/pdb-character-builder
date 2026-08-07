---
quick_id: 260807-qcb
status: complete
---

# Quick Task 260807-qcb: Actualizar README — Summary

## Resultado

El README público refleja ahora el flujo real de creación, incluida la clase
inicial antes del reparto de atributos, las capacidades y límites actuales del
planificador y las herramientas usadas por el repositorio.

## Cambios

- Documentado el flujo raza/subraza → alineamiento → clase → atributos.
- Sustituido el estado genérico por alcance implementado y exclusiones actuales.
- Actualizados stack, versiones recomendadas y comandos de desarrollo.
- Corregido el comando de extracción para usar `pnpm extract`.

## Verificación

- `git diff --check`
- `tsc -p tsconfig.base.json --noEmit`
- Comprobación programática de los seis scripts documentados en `package.json`.
- Contraste con `sections.ts`, pruebas de mínimos de clase y workflow de Pages.

## Commit

- `91bceb2` — `docs(readme): document current planner flow and tooling`
