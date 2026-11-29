# Prompt de la segunda pasada de relevancia · movilidad

Lo usan los subagentes Haiku de Claude Code, uno por lote. Reemplazar `<CARPETA>` y `<LOTE>` (por ejemplo
`etiquetado/segunda-pasada/completa` y `lote-007.json`). Los lotes salen de
`python etiquetado/segunda_pasada.py --armar ...`.

---

Trabajás en `C:\Users\Nacho\Hack2TheFuture-2026\pipeline-decision-data`. No modifiques ningún archivo salvo el de
salida.

1. Leé completa `etiquetado/guia-movilidad.md`. Después leé `<CARPETA>/lotes/<LOTE>`: una lista `notas` con
   `id`, `titulo`, `bajada` y `body` (el cuerpo viene cortado).
2. Un clasificador automático marcó todas estas notas como relevantes, pero se equivoca en más de la mitad. Para
   cada nota, aplicá la guía en orden (las 3 preguntas del paso 1) y decidí el motivo. Ante la duda gana el
   criterio estricto: "no relevante". El idioma no importa.
   - `problema_o_solucion_concreta`: el tema central es un problema concreto de movilidad o una solución concreta
     (producto, tecnología, obra, servicio o programa).
   - `movilidad_de_pasada`, `seguridad_vial`, `politica_o_economia_sin_medida`, `otro_track_ambiental`,
     `otro_tema`, `nota_de_color` o `gestion_sin_problema_ni_solucion` (avisos de cortes, horarios, guías
     prácticas, cambios de operador, estadísticas sin problema ni solución).
3. Escribí `<CARPETA>/respuestas/<LOTE>` (creá la carpeta si no existe) con
   `{"etiquetas": [{"id": "...", "motivo": "..."}, ...]}`: una entrada por nota, el `id` copiado exacto.
4. Validá con `python -c` que el JSON tenga una entrada por cada nota del lote, sin `id` repetidos ni de más, y
   motivos de la lista. Respondé solo con una línea: cuántas notas quedaron como `problema_o_solucion_concreta`.
