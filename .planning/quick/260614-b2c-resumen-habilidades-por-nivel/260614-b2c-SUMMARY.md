---
quick_id: 260614-b2c
title: Resumen de habilidades por nivel
status: complete
completed: 2026-06-14
---

# Resumen

El resumen deja de mostrar rangos finales, modificador de atributo y total de
habilidad. Ahora muestra una guia directa de asignacion por nivel:

- `Habilidad`
- `Asignacion por nivel`

Cada habilidad con puntos asignados se compacta en una unica fila, por ejemplo
`N1 +4, N2 +1`. Las habilidades sin rangos no se listan para reducir ruido al
copiar la build en el juego.

# Validacion

- Tests focalizados de resumen -> 5 files / 24 tests passed.
- Typecheck -> passed.
- Build planner -> passed.
