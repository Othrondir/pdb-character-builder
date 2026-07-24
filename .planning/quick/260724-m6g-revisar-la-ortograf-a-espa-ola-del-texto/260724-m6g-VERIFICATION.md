---
type: quick-verification
quick_id: 260724-m6g
status: passed-with-pre-existing-failures
verified: 2026-07-24
---

# Verificación

## Ortografía

- El escaneo de `apps/planner/src` y `packages/rules-engine/src`, excluyendo
  datasets compilados, no devuelve palabras visibles conocidas sin tilde.
- Las coincidencias restantes pertenecen a clases CSS, rutas o comentarios
  técnicos y no se deben renombrar.
- La prueba `spanish-orthography.spec.ts` evita reintroducir las faltas
  detectadas y exige caracteres españoles representativos.

## Tipografía

- Cormorant Garamond y Spectral importan sus hojas `400.css` y `600.css`.
- Las hojas latinas declaran `unicode-range: U+0000-00FF`, que contiene
  `áéíóúüñÁÉÍÓÚÜÑ¿¡`.
- `fc-query` confirma esos glifos en los WOFF2 latinos generados.
- El build de Vite incluye los recursos latinos de ambas familias.

## Comandos

- 84/84 pruebas focalizadas: correcto.
- `tsc -p tsconfig.base.json --noEmit`: correcto.
- `vite build`: correcto.
- Suite completa: 2465 pruebas pasan; permanecen dos fallos previos en
  `tests/phase-12.1/racial-skill-bonuses.spec.tsx`, ajenos a este cambio.

