---
type: quick
objective: "Copiar avakotelimpred33.bic al directorio raíz del repositorio sin alterar bytes ni nombre, verificar la copia y dejar constancia del resultado."
scope:
  in:
    - "Copiar /home/othrondir/.local/share/Neverwinter Nights/localvault/avakotelimpred33.bic al root del repo"
    - "Verificar igualdad binaria y nombre exacto"
    - "Registrar el resultado de la verificación en el directorio de quick task"
  out:
    - "Analizar niveles 1-16"
    - "Cambios de código de producto"
    - "Push remoto"
files_modified:
  - "./avakotelimpred33.bic"
  - ".planning/quick/260712-mll-copia-al-directorio-raiz-de-este-reposit/260712-mll-SUMMARY.md"
autonomous: true
---

<objective>
Dejar una copia exacta del archivo binario `avakotelimpred33.bic` en la raíz del repositorio, conservando nombre y bytes sin modificación.

Purpose: preparar el artefacto local que luego servirá como insumo para un análisis posterior del personaje sin mezclar ese análisis en esta quick task.
Output: `./avakotelimpred33.bic` verificado contra el origen y una nota breve con el resultado.
</objective>

<context>
@./AGENTS.md
@.planning/STATE.md

Contexto posterior, fuera de alcance ahora: más adelante se analizarán los niveles 1-16 (clase, dotes, habilidades por nivel y características), pero esta tarea no debe implementar ni adelantar ese análisis.
</context>

<tasks>

<task type="auto">
  <name>Task 1: Copiar el archivo binario al root del repositorio</name>
  <files>./avakotelimpred33.bic</files>
  <action>Copiar `/home/othrondir/.local/share/Neverwinter Nights/localvault/avakotelimpred33.bic` a la raíz del repositorio usando una operación de copia binaria directa, preservando exactamente el nombre `avakotelimpred33.bic` y sin abrir, reinterpretar, reserializar ni transformar el contenido.</action>
  <verify>
    <automated>test -f "./avakotelimpred33.bic"</automated>
  </verify>
  <done>El archivo existe en la raíz del repositorio con el nombre exacto solicitado.</done>
</task>

<task type="auto">
  <name>Task 2: Verificar integridad binaria y registrar el resultado</name>
  <files>./avakotelimpred33.bic, .planning/quick/260712-mll-copia-al-directorio-raiz-de-este-reposit/260712-mll-SUMMARY.md</files>
  <action>Comparar origen y copia con verificación byte a byte y con hash para demostrar que no hubo alteraciones. Registrar en `260712-mll-SUMMARY.md` la ruta origen, la ruta destino, el nombre final, el resultado de `cmp`, y los hashes obtenidos. No incluir interpretación del contenido del `.bic`; solo evidencia de copia intacta y una nota explícita de que el análisis 1-16 queda pendiente y fuera de alcance.</action>
  <verify>
    <automated>cmp -s "/home/othrondir/.local/share/Neverwinter Nights/localvault/avakotelimpred33.bic" "./avakotelimpred33.bic" &amp;&amp; sha256sum "/home/othrondir/.local/share/Neverwinter Nights/localvault/avakotelimpred33.bic" "./avakotelimpred33.bic"</automated>
  </verify>
  <done>La comparación byte a byte pasa, ambos SHA-256 coinciden, y queda un resumen escrito con la evidencia y el alcance pendiente.</done>
</task>

</tasks>

<success_criteria>
- `./avakotelimpred33.bic` existe en la raíz del repositorio.
- El nombre del archivo copiado coincide exactamente con el original.
- La comparación binaria entre origen y copia pasa sin diferencias.
- El resultado queda registrado en `260712-mll-SUMMARY.md`.
- No hay cambios en código de producto ni se realiza push.
</success_criteria>
