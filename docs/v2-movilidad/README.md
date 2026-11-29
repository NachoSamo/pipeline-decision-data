# Clasificación v2 de movilidad

Foto del 29/11/2026. **Versión vigente de movilidad.** Los archivos están en
[`data/resultados/v2-movilidad/`](../../data/resultados/v2-movilidad/). Todas las cifras salen de contar sobre esos
Parquet.

## Cómo se clasificó

1. **Filtro determinístico** ([`filtrar_movilidad.py`](../../scripts/clasificacion/filtrar_movilidad.py)): 23.203 notas
   (18.709 de problemáticas y 4.494 de soluciones, sin ids repetidos).
2. **Qwen2.5-7B AWQ con vLLM** en Kaggle, 2 × T4 ([`clasificar_vllm.py`](../../scripts/clasificacion/clasificar_vllm.py)):
   relevancia en todas las notas y, en las relevantes, tipo, categorías, problema, solución y ubicación.
3. **Revisión de Haiku** ([`segunda_pasada.py`](../../etiquetado/segunda_pasada.py)): 95 subagentes de Claude Code,
   uno por lote de hasta 125 notas, con la guía de movilidad y el cuerpo cortado a 2.000 caracteres. Solo vuelve a
   decidir la relevancia de lo que Qwen marcó como relevante. Tipo y categorías siguen siendo los de Qwen.

## Calidad, contra la referencia de 300 notas

| Medida | Qwen solo (gate2) | Qwen + Haiku |
|---|---|---|
| Precisión | 0,40 (58 de 146) | 0,89 (42 de 47) |
| Recall | 0,92 (58 de 63) | 0,67 (42 de 63) |
| Kappa | 0,37 | 0,71 |
| Tipo, en relevantes para los dos | 74 % | 76 % |
| Categorías (Jaccard) | 0,43 | 0,43 |
| JSON inválidos | 0 de 300 | 0 de 300 |

- **Sesgo a favor:** la referencia la armó Haiku con la misma guía. Parte del acuerdo puede venir de compartir el
  criterio. Las cifras de Qwen + Haiku son optimistas.
- **Recall:** se pierde un tercio de las relevantes de la referencia. Una causa probable es el cuerpo cortado
  (2.000 caracteres contra 6.000 al armar la referencia).
- **Criterio dispar entre lotes:** algunos subagentes contaron los lanzamientos de autos y productos como solución
  concreta y otros no. La guía no lo resuelve; es uno de los criterios pendientes del equipo.

## Velocidad de Qwen en Kaggle

- Etapa 1, 23.203 notas: 52 a 55 notas/min por GPU, unas 3,7 h.
- Etapa 2, 11.847 notas: 34 a 39 notas/min por GPU, unas 2,9 h.
- Total: 397,8 min. El prefix caching reusó el 85 a 87 % del prompt.

## Qué quedó

| Medida | Valor |
|---|---|
| Notas | 23.203 |
| Relevantes para Qwen | 11.847 (51 %) |
| Relevantes después de Haiku | **3.830** (16,5 %) |
| Por dataset | 2.292 problemáticas, 1.538 soluciones |
| Por tipo | 2.957 solución, 551 problema, 313 ambas (9 sin tipo, por error de etapa 2) |
| Por alcance | 1.506 nacional, 1.131 internacional, 892 Latinoamérica, 301 Córdoba |
| Con ubicación | 3.272 |
| Por año | 979 de 2026, 841 de 2025, 585 de 2024; antes de 2024, entre 7 y 238 por año |

Motivos de Haiku en las 11.847 que revisó: 4.009 gestión sin problema ni solución, 3.830 relevantes, 1.388 política o
economía sin medida, 944 seguridad vial, 665 otro tema, 385 nota de color, 379 otro track ambiental y 247
movilidad de pasada.

| Categoría de problema | Notas | Categoría de solución | Notas |
|---|---:|---|---:|
| Congestión y demoras | 411 | Electromovilidad y buses eléctricos | 1.450 |
| Déficit de transporte público | 347 | Infraestructura de bicicletas y peatonal | 1.397 |
| Emisiones y flota obsoleta | 292 | Sistemas inteligentes de tránsito | 696 |
| Falta de infraestructura ciclista y peatonal | 166 | Redes ferroviarias y subte | 449 |
| Otro | 14 | Otra | 6 |

Hay muchas más soluciones que problemas: 2.957 notas de tipo solución contra 551 de problema.

## Pendiente

- El equipo define los criterios que la guía no cubre (tarifas, paros, lanzamientos de producto, aviación, proyectos
  sin aprobar). Si cambian, habría que revisar esas notas.
- Embeddings y análisis de vacíos (parte C).
