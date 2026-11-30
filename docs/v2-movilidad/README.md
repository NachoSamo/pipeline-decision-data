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

## Parte C: grupos, soluciones y vacíos (30/11/2026)

Con [`vacios_movilidad.py`](../../scripts/grafo/vacios_movilidad.py). Informe completo en
[`data/resultados/v2-movilidad/vacios/informe.md`](../../data/resultados/v2-movilidad/vacios/informe.md).

- **Embeddings** de Qwen3-Embedding-0.6B sobre 3.821 frases de problema y 3.268 de solución.
- **395 grupos** de problemas. 151 tienen 3 notas o más y cubren la mayoría de las notas. La mitad de los grupos tiene
  1 o 2 notas.
- **Hay mucha más oferta que demanda:** 2.830 notas de oferta propia contra 694 de demanda en los grupos de 5 notas o
  más. Los grupos más grandes son genéricos (emisiones, congestión, carga de autos eléctricos) y casi todo es oferta.
- **21 vacíos relativos:** grupos con 3 notas de demanda o más y menos oferta propia que demanda. Predominan el mal
  estado y la falta de mantenimiento de trenes y subtes, las rutas y caminos deteriorados o inundados, y el servicio
  nocturno.
- **Por alcance**, notas de demanda en grupos de 3 o más: Córdoba 122 (9 vacíos), nacional 432 (17), Latinoamérica 81
  (4) e internacional 136 (4). Un vacío cuenta en cada alcance donde tiene demanda.

Límites:
- **El método es una elección.** Los umbrales (`--umbral-grupo 0.35`, `--min-demanda 3`) son decisiones; si cambian,
  cambian los grupos.
- **La similitud no separa bien.** Con este modelo, la similitud con la solución más cercana queda entre 0,59 y 0,78
  en todos los grupos. Por eso no decide si un grupo es vacío.
- **Problemas genéricos.** Qwen a veces escribió el nombre de la categoría como problema, y esas notas forman grupos
  grandes y genéricos.
- **El desbalance de fuentes.** El dataset de soluciones viene de medios especializados, y eso empuja la oferta hacia
  arriba.

## Pendiente

- El equipo define los criterios que la guía no cubre (tarifas, paros, lanzamientos de producto, aviación, proyectos
  sin aprobar). Si cambian, habría que revisar esas notas.
- Leer los grupos y los vacíos a mano antes de usarlos como evidencia.

## Parte D: grafo para la web (30/11)

Con [`grafo_movilidad.py`](../../scripts/grafo/grafo_movilidad.py), sobre los grupos y la caché de embeddings de `vacios/`. Escribe [`deploy/public/data/v2-movilidad.json`](../../deploy/public/data/v2-movilidad.json), con el contrato de la web.

- **Nodos:** 151 grupos de problemas (3 notas o más) y 377 soluciones que aparecen en el top 5 de algún grupo. Las categorías no son nodos: los grupos llevan `categorias_problema` y las soluciones `categorias_solucion`, y la web las filtra por separado.
- **Aristas:** 755 `SOLUCION_CERCANA`, cinco por grupo. El peso es la similitud coseno entre la solución y el centro del grupo, entre 0,52 y 0,78.
- **Vacíos:** los 21 de la parte C, con halo en el grafo. El recorrido de la web los recorre todos.
- **Esfera:** las posiciones las calcula [`posicionar_esfera.py`](../../scripts/grafo/posicionar_esfera.py). Primero toma la dirección espectral de cada nodo (eigenvectores 2 a 4 del Laplaciano normalizado, por componente conexa; los componentes de 6 nodos se centran en direcciones propias). Después asigna esas direcciones a 528 puntos repartidos parejo sobre la esfera (Fibonacci), con una asignación óptima (`scipy.optimize.linear_sum_assignment`). La esfera queda llena y los vecinos espectrales quedan cerca. Las posiciones se guardan en cada nodo (`pos`).
- **Títulos breves:** los 33 grupos que aparecen en los rankings tienen un título de 3 a 7 palabras escrito a mano ([`titulos_breves_movilidad.json`](../../scripts/grafo/titulos_breves_movilidad.json)). La web lo usa en la lista de vacíos y en los rankings; el título completo queda en el detalle. El generador falla si falta uno.
- **Advertencias:** la web de la v2 muestra una sola: «Los vacíos son relativos a estas notas…». Los demás límites siguen en este documento.
- **Títulos traducidos:** tres grupos tienen como título un texto en portugués (G_43, G_135 y G_270). Se traducen con [`traducciones_movilidad.json`](../../scripts/grafo/traducciones_movilidad.json), y el generador falla si alguna traducción no se aplica. El `informe.md` de `vacios/` no cambia: es el reporte crudo.
- **Rótulos genéricos:** dos grupos tienen como rótulo un código o el nombre de una categoría: "Deficit_transporte_publico" y "Emisiones y flota obsoleta". Se marcan como rótulo genérico, como ya señalaba el informe.
- **Calidad:** recall, precisión, kappa, acuerdo de tipo y Jaccard salen de [`gate2-revisado/gate-informe.md`](../../data/resultados/v2-movilidad/gate2-revisado/gate-informe.md), con la referencia de 300 notas. No se escriben a mano. La web muestra los límites de la sección anterior.

Límites: el peso es una similitud de un modelo que la comprime entre 0,59 y 0,78. Sirve para ordenar, no como verdad. Si se regeneran los embeddings, cambian los grupos, los pesos y los vacíos, y hay que volver a correr el generador.

Verificación: `python scripts/grafo/test_grafo_movilidad.py` comprueba 151 grupos, 21 vacíos, 755 aristas con pesos entre 0 y 1, y las cifras de calidad del gate.
