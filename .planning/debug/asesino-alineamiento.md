---
slug: asesino-alineamiento
status: resolved
trigger: "Es porque, no me deja ponerme asesino cuando cumples los requisitos, cliqueas y nada"
created: "2026-12-14T17:41:00+01:00"
updated: "2026-12-14T17:51:00+01:00"
resolved: "2026-12-14T17:51:00+01:00"
---

# Asesino en el nivel 9

## Symptoms

- Se esperaba poder elegir Asesino al cumplir los requisitos visibles.
- El botón no responde y no se ve el motivo. Se desconoce desde qué versión ocurre.
- Para reproducirlo, abrir el nivel 9 con Pícaro 5 / Explorador 3, alineamiento caótico neutral, Esconderse 11, Moverse sigilosamente 11 y Disfrazarse 8.

## Evidence

- Al importar la ficha en Edge, Asesino mostraba dos requisitos cumplidos. El botón estaba desactivado porque el motor rechazaba el alineamiento caótico neutral. Cambiar solo el alineamiento a caótico maligno permitía elegir la clase.
- La descripción del catálogo y las tablas locales de Puerta de Baldur (manifiesto `a0633f54`) coinciden. En `classes.2da`, Asesino admite los tres alineamientos malignos. En `cls_pres_asasin.2da` y `skills.2da` figuran Disfrazarse 4, Moverse sigilosamente 8 y Esconderse 8.

## Resolution

- El selector descartaba los detalles de la evaluación de entrada a clase. Ahora las clases de prestigio muestran el requisito de alineamiento y, cuando se incumple, el alineamiento actual. La descripción accesible incluye los requisitos.
- Se añadió Disfrazarse a los requisitos de Asesino. Solo cuentan los rangos de niveles anteriores. Se mantienen los controles de alineamiento y multiclase.

## Verification

- Pasan las cinco pruebas de `tests/phase-12.8/assassin-class-picker.spec.tsx`, TypeScript y la compilación de producción.
- Playwright con Edge comprobó el motivo del bloqueo en pantalla y en la descripción accesible. Al cambiar a caótico maligno, elegir Asesino abrió Habilidades. Al exportar y volver a importar se conservó la selección. Los únicos cambios en los datos del personaje fueron el alineamiento y la clase de nivel 9.
- Vitest pasó de 2516/2518 a 2521/2523. Los dos fallos de `tests/phase-12.1/racial-skill-bonuses.spec.tsx` son los mismos que antes de la corrección.
