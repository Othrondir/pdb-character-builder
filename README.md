# Planificador de Fichas para Puerta de Baldur (NWN 1 EE)

[Puerta de Baldur](https://puertadebaldur.com)

Pequeño proyecto hecho en ratos libres con ayuda de Claude, Codex y Caveman.

El objetivo es crear un planificador web para **Neverwinter Nights 1 Enhanced Edition** centrado en las reglas, clases, dotes, contenido personalizado y excepciones del servidor español **Puerta de Baldur**.

La aplicación está planteada como una **web estática**, sin backend, pensada para poder publicarse en **GitHub Pages** y seguir siendo útil tanto para uso personal como para compartir builds con otros jugadores.

## Qué es este proyecto

Este repositorio contiene una SPA en React para planificar personajes de nivel 1 a 20 con validación estricta. La idea no es solo "hacer una build bonita", sino comprobar que la build sea legal según las reglas del servidor y que pueda compartirse de forma fiable.

La referencia de flujo es NWN2DB, pero la identidad visual y el enfoque están adaptados a NWN1.

## Cómo funciona la web

Funcionalmente, la web está pensada para acompañar la creación de una ficha paso a paso:

1. **Origen del personaje**
   - Selección de raza y subraza.
   - Selección de alineamiento.
   - Selección de la clase inicial.
   - Reparto de atributos iniciales mediante el *point-buy* de NWN1.
   - Aplicación automática de los mínimos de atributo exigidos por la clase.

2. **Progresión por niveles**
   - Edición de la build del nivel 1 al 20.
   - Selección de clase por nivel.
   - Aumentos de característica en los niveles correspondientes.
   - Selección de habilidades por nivel.
   - Selección de dotes por nivel.

3. **Validación estricta**
   - La app bloquea decisiones ilegales en lugar de limitarse a avisar.
   - Se comprueban prerrequisitos de clases, dotes, habilidades y clases de prestigio.
   - También se tienen en cuenta restricciones del servidor y reglas específicas de multiclaseo.

4. **Resumen de personaje**
   - Vista final de identidad, atributos, progresión, dotes y habilidades.
   - Pensado como hoja resumida de la build ya montada.

5. **Persistencia y compartición**
   - Guardado local.
   - Carga de builds guardadas.
   - Importación y exportación en JSON.
   - Compartición mediante URL.

## En qué se apoya

El proyecto está dividido en tres piezas principales:

- `apps/planner`
  - La aplicación web.
- `packages/rules-engine`
  - El motor de reglas y validación.
- `packages/data-extractor`
  - El compilador de datos que transforma datos base de NWN y datos de Puerta de Baldur en datasets consumibles por la web.

La web no parsea assets crudos del juego en el navegador. En runtime solo consume datasets ya compilados.

## Estado actual

El planificador es funcional y sigue en desarrollo. Actualmente permite crear
personajes de nivel 1 a 20, validar las decisiones principales de raza, clase,
atributos, habilidades y dotes, y guardar o compartir la build completa.

El alcance actual no incluye selección de deidad, dominios ni conjuros. La
deidad se gestiona mediante scripts del servidor y la interfaz de magia fue
retirada del producto actual. Tampoco existe backend, cuenta de usuario o
sincronización en la nube: el guardado es local y las builds se transportan
mediante JSON o URL.

Los datos que usa el navegador son catálogos TypeScript ya compilados. Los
assets originales de NWN y el `nwsync` local solo se leen durante la extracción
y no se publican con la web.

## Stack

- Node.js 24.x y pnpm 10.x.
- TypeScript 5.9, React 19 y Vite 8.
- TanStack Router para rutas compatibles con GitHub Pages.
- Zustand para estado y Zod para validación de fronteras.
- Dexie para persistencia local y `fflate` para URLs compartidas.
- Vitest y Playwright para pruebas.
- `better-sqlite3` y `fzstd` en el extractor de datos.

## Desarrollo local

Requisitos: Node.js 24.x y pnpm 10.x.

Instalación reproducible:

```bash
pnpm install --frozen-lockfile
```

Modo desarrollo:

```bash
pnpm dev:planner
```

Build de producción:

```bash
pnpm build:planner
```

Comprobación de tipos y tests unitarios/integración:

```bash
pnpm typecheck
pnpm test
```

Tests de navegador:

```bash
pnpm test:e2e
```

Extracción de catálogos con datos reales de NWN/Puerta:

```bash
NWN_NWSYNC_DIR="/ruta/a/Neverwinter Nights/nwsync" \
NWN_BASE_GAME_DIR="/ruta/a/Neverwinter Nights" \
pnpm extract
```

También se pueden fijar rutas más concretas con `NWN_NWSYNC_META_DB`,
`NWN_NWSYNC_DATA_DB`, `NWN_BASE_GAME_KEY`, `NWN_BASE_GAME_BIF_2DA` y
`NWN_BASE_GAME_TLK`. El extractor regenera los catálogos de
`apps/planner/src/data/` y su informe; los assets crudos y las rutas locales no
se incluyen en esos resultados.

## Idea del proyecto

La meta es simple: que un jugador de **Puerta de Baldur** pueda preparar una ficha completa con confianza, detectar errores antes de entrar al servidor y compartir esa build de forma cómoda con otra persona.
