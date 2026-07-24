---
type: quick-summary
quick_id: 260724-m6g
status: complete
completed: 2026-07-24
---

# Revisión ortográfica de la interfaz

Se corrigieron 26 apariciones visibles con tildes ausentes o puntuación
incompleta en navegación, progresión, dotes, habilidades, atributos y
requisitos. Entre ellas: «Creación», «Progresión», «Estadísticas»,
«Selección», «búsqueda», «reparación», «inválidas», «Automática»,
«Salvación», «épico», «máximo», «Sombrío» y las confirmaciones con `¿...?`.

Los datos compilados del juego y del servidor no se reescribieron. El nombre
visible «Adepto Sombrío» se normaliza únicamente al proyectarlo en el planner,
sin alterar la etiqueta heredada que permite distinguir las dos variantes del
dataset.

Se añadió una prueba contra regresiones ortográficas y otra que exige el rango
latino completo en Cormorant Garamond y Spectral. Las fuentes actuales cubren
todos los caracteres españoles y el build genera correctamente sus WOFF/WOFF2.

No se hizo commit, push ni despliegue.

