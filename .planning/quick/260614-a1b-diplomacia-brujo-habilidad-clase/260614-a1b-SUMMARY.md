---
quick_id: 260614-a1b
title: Diplomacia como habilidad de clase de Brujo
status: complete
completed: 2026-06-14
---

# Resumen

Se corrigio el catalogo runtime para que Brujo (`class:warlock`) trate
Diplomacia (`skill:diplomacia`) como habilidad de clase. El archivo generado
`compiled-skills.ts` queda sin editar; el ajuste vive en la capa
`compiled-skill-catalog.ts`, donde ya se aplican adaptaciones runtime del
planner.

El test focalizado valida que Brujo nivel 1 puede asignar 4 rangos de
Diplomacia con coste de clase y estado legal.

# Validacion

- Test focalizado -> 1 file / 5 tests passed.
- Typecheck -> passed.
- Build planner -> passed.
