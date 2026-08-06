---
slug: dotes-divinas-ausentes-clases
status: resolved
trigger: "Parece ser que algunas dotes no aparecen como poder divino o escudo divino en paladin, paladin oscuro y vengador, comprueba cualquier clase para encontrar el error, pues es algo recurrente"
created: "2026-08-06T00:00:00+02:00"
updated: "2026-08-06T18:50:00+02:00"
---

# Debug Session: dotes-divinas-ausentes-clases

## Symptoms

- **Expected behavior:** Toda dote seleccionable debe aparecer para cualquier clase cuando el personaje cumple sus prerrequisitos y dispone de un hueco compatible.

- **Actual behavior:** Algunas dotes, entre ellas Poder divino y Escudo divino, no aparecen al construir Paladín, Paladín oscuro o Paladín vengador; el patrón parece afectar también a otras clases.

- **Error messages:** No se han reportado errores visibles; el fallo se manifiesta como opciones ausentes en el selector.

- **Timeline:** Desconocido. Se investigará el estado actual y el historial del repositorio.

- **Reproduction:** Crear progresiones de clases que puedan cumplir los prerrequisitos de Poder divino o Escudo divino, llegar a un nivel con hueco de dote y buscar esas dotes; repetir la auditoría con otras clases y familias de dotes.

## Current Focus

```yaml
hypothesis: "Confirmada: el ensamblador excluía del catálogo maestro las dotes restringidas presentes solo como list=0/onMenu=true, aunque el selector considera exactamente esas filas elecciones generales válidas para la clase."
test: "El catálogo regenerado no contiene referencias seleccionables huérfanas; Poder divino y Escudo divino se prueban en las siete clases autorizadas, con prerrequisitos positivos y negativos."
expecting: "Poder divino, Escudo divino y las demás dotes seleccionables huérfanas existen en feats[] y solo se habilitan cuando se cumplen sus prerrequisitos reales y la clase está autorizada."
next_action: "resolved"
```

## Evidence

- `feat:divinemight` y `feat:divineshield` aparecen en las listas de Clérigo,
  Paladín, Teúrgo, Alma predilecta y variantes de paladín como
  `list=0,onMenu=true`, pero no existen en `compiledFeatCatalog.feats`.
- `getEligibleFeats` y el selector de UI recorren únicamente
  `compiledFeatCatalog.feats`, por lo que una referencia presente solo en
  `classFeatLists` nunca puede renderizarse ni evaluarse.
- El ensamblador llena `featsInClassLists` solo cuando `list > 0`, mientras
  que el motor define `list=0,onMenu=true` como entrada general seleccionable.
- Auditoría del catálogo actual: 41 identificadores de listas de clase están
  huérfanos; 39 de ellos tienen al menos una fila `list=0,onMenu=true`, entre
  ellos nueve dotes divinas y treinta infusiones de Artífice.
- Tras regenerar, el catálogo crece de 1.485 a 1.524 dotes y el número de
  referencias seleccionables huérfanas baja de 39 a cero.
- Poder divino y Escudo divino se compilan con Fue 13, Car 13, Ataque poderoso
  y Expulsar muertos vivientes; ambas quedan restringidas a Clérigo, Paladín,
  Teúrgo, Alma predilecta, Paladín de los Antiguos, Paladín oscuro y Paladín
  vengador.
- Verificación: fase 06, 101/101; fase 05.1, 91/91; TypeScript y build Vite,
  correctos. Suite completa: 2.479/2.481; los dos fallos de bonificadores
  raciales de habilidades se reprodujeron sin estos cambios sobre `HEAD`.

## Eliminated

- No es un fallo del buscador ni un prerrequisito de clase demasiado
  restrictivo: las dos dotes faltan por completo del array maestro antes de
  que el motor llegue a evaluar Expulsar muertos vivientes o Ataque poderoso.

## Resolution

- El ensamblador ahora considera contenido de jugador tanto `list > 0` como
  `list=0,onMenu=true`, alineándose con `isSelectableGeneralFeatEntry`.
- Se regeneró `compiled-feats.ts`, incorporando las 39 dotes que las listas de
  clase ya exponían pero el catálogo maestro había descartado.
- Se añadieron pruebas de contrato del ensamblador, una invariante genérica de
  cero dotes seleccionables huérfanas y regresiones de Poder/Escudo divino en
  todas las clases autorizadas, incluyendo bloqueo por prerrequisitos y por
  clase no autorizada.
