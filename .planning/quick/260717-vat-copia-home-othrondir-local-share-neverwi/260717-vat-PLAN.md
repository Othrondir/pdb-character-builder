---
type: quick
objective: "Copiar avakotelimpred54.bic al directorio raíz del repositorio, verificar la copia con SHA-256 y dejar planificado un análisis forense honesto de la progresión 1-16 sin tocar código de la aplicación."
scope:
  in:
    - "Copiar /home/othrondir/.local/share/Neverwinter Nights/localvault/avakotelimpred54.bic al root del repo conservando el nombre"
    - "Verificar igualdad binaria con SHA-256 y contraste byte a byte"
    - "Analizar el BIC actual y contrastarlo con snapshots previos del mismo personaje si hacen falta para reconstruir clase, dotes, habilidades y características 1-16"
    - "Generar artefactos locales de quick task y, si aporta valor, un informe Markdown de análisis"
  out:
    - "Modificar apps/, packages/, scripts/ o tests/"
    - "Inventar progresión no sustentada por el BIC o por snapshots comparables"
    - "Commit o push"
files_modified:
  - "./avakotelimpred54.bic"
  - ".planning/quick/260717-vat-copia-home-othrondir-local-share-neverwi/260717-vat-BIC-DUMP.json"
  - ".planning/quick/260717-vat-copia-home-othrondir-local-share-neverwi/260717-vat-REPORT.md"
  - ".planning/quick/260717-vat-copia-home-othrondir-local-share-neverwi/260717-vat-VERIFICATION.md"
  - ".planning/quick/260717-vat-copia-home-othrondir-local-share-neverwi/260717-vat-SUMMARY.md"
  - ".planning/quick/260717-vat-copia-home-othrondir-local-share-neverwi/260717-vat-analyze-bic.mjs"
autonomous: true
---

<objective>
Dejar una copia exacta de `avakotelimpred54.bic` en la raíz del repositorio y producir un análisis forense reproducible de Avakot el Impredecible hasta nivel 16.

Purpose: capturar el snapshot actual del personaje, demostrar que la copia es idéntica al origen y documentar solo aquello que el BIC y los snapshots comparables permiten afirmar con evidencia.
Output: `./avakotelimpred54.bic`, un volcado estructural, un informe Markdown, una verificación con hashes y un resumen breve.
</objective>

<context>
@./AGENTS.md
@.planning/STATE.md
@./avakotelimpred33.bic
@./avakotelimpred37.bic
@./avakotelimpred39.bic
@.planning/quick/260713-k5j-copiar-home-othrondir-local-share-neverw/260713-k5j-REPORT.md

Patrón útil: reutilizar el enfoque local ya usado para inspeccionar BICs de Avakot, pero sin sobrescribir artefactos previos ni asumir que la revisión 54 conserva el mismo grado de historial interno que 33/37/39.
</context>

<tasks>

<task type="auto">
  <name>Task 1: Copiar `avakotelimpred54.bic` al root y demostrar integridad binaria</name>
  <files>./avakotelimpred54.bic, .planning/quick/260717-vat-copia-home-othrondir-local-share-neverwi/260717-vat-VERIFICATION.md</files>
  <action>Copiar `/home/othrondir/.local/share/Neverwinter Nights/localvault/avakotelimpred54.bic` a la raíz del repositorio conservando exactamente el nombre `avakotelimpred54.bic`. Verificar la copia con al menos dos evidencias: comparación byte a byte y SHA-256 de origen/destino. Registrar en `260717-vat-VERIFICATION.md` rutas, tamaño, marca temporal observada y los hashes coincidentes. No reinterpretar el binario durante la copia ni alterar otros `.bic` ya presentes.</action>
  <verify>
    <automated>cmp -s "/home/othrondir/.local/share/Neverwinter Nights/localvault/avakotelimpred54.bic" "./avakotelimpred54.bic" &amp;&amp; sha256sum "/home/othrondir/.local/share/Neverwinter Nights/localvault/avakotelimpred54.bic" "./avakotelimpred54.bic"</automated>
  </verify>
  <done>Existe `./avakotelimpred54.bic`, `cmp` no encuentra diferencias y `260717-vat-VERIFICATION.md` deja trazabilidad explícita de la identidad binaria.</done>
</task>

<task type="auto">
  <name>Task 2: Extraer la estructura relevante del BIC y contrastar inferencias con snapshots previos</name>
  <files>.planning/quick/260717-vat-copia-home-othrondir-local-share-neverwi/260717-vat-analyze-bic.mjs, .planning/quick/260717-vat-copia-home-othrondir-local-share-neverwi/260717-vat-BIC-DUMP.json</files>
  <action>Reutilizar o adaptar el parser local ya existente para volcar la estructura necesaria del `.bic` 54 a `260717-vat-BIC-DUMP.json`: clases por nivel, `LvlStatList`, `FeatList`, `SkillList`, atributos raíz y aumentos. Contrastar el snapshot actual con los `.bic` previos del mismo personaje ya guardados en el repo (`33`, `37`, `39`) y con cualquier snapshot homónimo disponible en `localvault` si hace falta resolver ambigüedades. El objetivo es decidir con evidencia qué partes de la progresión 1-16 son reconstruibles exactamente y cuáles solo admiten acumulados o límites de inferencia. Si el BIC 54 no preserva historial suficiente para un dato concreto, dejar la laguna explícita en vez de interpolarla.</action>
  <verify>
    <automated>node ".planning/quick/260717-vat-copia-home-othrondir-local-share-neverwi/260717-vat-analyze-bic.mjs" "./avakotelimpred54.bic"</automated>
  </verify>
  <done>Hay un volcado reproducible del BIC 54 y una base empírica suficiente para distinguir entre reconstrucción exacta, reconstrucción asistida por snapshots y datos no inferibles honestamente.</done>
</task>

<task type="auto">
  <name>Task 3: Redactar el informe forense y el resumen ejecutivo sin tocar código de producto</name>
  <files>.planning/quick/260717-vat-copia-home-othrondir-local-share-neverwi/260717-vat-REPORT.md, .planning/quick/260717-vat-copia-home-othrondir-local-share-neverwi/260717-vat-SUMMARY.md, .planning/quick/260717-vat-copia-home-othrondir-local-share-neverwi/260717-vat-VERIFICATION.md</files>
  <action>Redactar `260717-vat-REPORT.md` en español con el análisis de Avakot hasta nivel 16: clase elegida en cada nivel, dotes por nivel separando elegidas de automáticas cuando la evidencia lo permita, puntos/rangos de habilidades por nivel y acumulados, y características iniciales más aumentos de nivel. Incluir una sección de límites forenses que explique con precisión qué sale del BIC 54 directamente, qué sale de comparar snapshots previos y qué no puede fijarse. Cerrar con `260717-vat-SUMMARY.md` y completar `260717-vat-VERIFICATION.md` con la evidencia final de copia y de comandos ejecutados. Mantener intactos `apps/`, `packages/`, `scripts/` y `tests/`.</action>
  <verify>
    <automated>test -f ".planning/quick/260717-vat-copia-home-othrondir-local-share-neverwi/260717-vat-REPORT.md" &amp;&amp; test -f ".planning/quick/260717-vat-copia-home-othrondir-local-share-neverwi/260717-vat-SUMMARY.md" &amp;&amp; grep -q "SHA-256" ".planning/quick/260717-vat-copia-home-othrondir-local-share-neverwi/260717-vat-VERIFICATION.md"</automated>
  </verify>
  <done>Queda un informe autocontenido y auditable que documenta solo afirmaciones respaldadas por evidencia, junto con el resumen y la verificación de la copia.</done>
</task>

</tasks>

<success_criteria>
- `./avakotelimpred54.bic` existe en la raíz con el nombre exacto solicitado.
- La copia queda validada con `cmp` y SHA-256 coincidente entre origen y destino.
- Hay un volcado estructural reproducible del BIC 54.
- El informe enumera la progresión 1-16 solo hasta donde la evidencia lo permite y explica explícitamente cualquier hueco de inferencia.
- No se modifica código de la aplicación ni se sobrescriben artefactos previos de Avakot.
</success_criteria>
