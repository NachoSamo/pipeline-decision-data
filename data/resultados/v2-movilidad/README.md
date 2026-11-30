# Resultados v2: movilidad

Clasificación v2 del track de movilidad. **Es la versión vigente de movilidad.** El archivo final es
`movilidad_clasificado_revisado.parquet`. El análisis está en [`docs/v2-movilidad/`](../../../docs/v2-movilidad/).

Cascada:
1. Qwen2.5-7B AWQ con vLLM en Kaggle (2 × T4), sobre las 23.203 notas filtradas.
2. Haiku revisa las 11.847 que Qwen marcó como relevantes y puede bajarlas, nunca subirlas.

| Archivo o carpeta | Qué es | Cómo se generó |
|---|---|---|
| `movilidad_clasificado_revisado.parquet` | **Final.** 23.203 notas, 3.830 relevantes. `relevante` y `motivo` son los de Haiku donde revisó; las columnas de Qwen quedan en `relevante_qwen`, `motivo_qwen` y `motivo_haiku` | `python etiquetado/segunda_pasada.py --unir data/resultados/v2-movilidad/movilidad_clasificado.parquet etiquetado/segunda-pasada/completa` |
| `movilidad_clasificado.parquet` | Salida de Qwen sola: 11.847 relevantes | Celda 2 de `notebooks/kaggle_movilidad_v2.ipynb`, commit en Kaggle del 27/11 al 28/11/2026 (397,8 min) |
| `gate/` | Primer gate: Qwen sobre las 300 notas de referencia, prompt viejo | Celda 1 del notebook, 27/11 |
| `gate2/` | Segundo gate, con el prompt ajustado | Celda 1 del notebook, mismo commit que la corrida completa |
| `gate2-revisado/` | El gate2 después de la revisión de Haiku (piloto) | `segunda_pasada.py --unir` sobre `gate2/` con `etiquetado/segunda-pasada/piloto` |
| `humo/` | Prueba de humo, 50 notas | Celda 0 del notebook |
| `vacios/` | Embeddings en caché (`emb_*.npy`), grupos de problemas, grupo por nota e `informe.md` de vacíos | `python scripts/grafo/vacios_movilidad.py`, 30/11 |

Cada carpeta de gate tiene su `gate-informe.md`, de `python scripts/clasificacion/evaluar_movilidad.py --salida <carpeta>`.

La constante `VERSION` de `scripts/clasificacion/version.py` sigue en `"v1"`: la usan los scripts de residuos, y
cambiarla los mandaría a una carpeta `v2-residuos/` que no existe. La v2 de movilidad escribe directo en esta carpeta.
