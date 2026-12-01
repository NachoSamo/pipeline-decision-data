<div align="center">

# pipeline-decision-data

**Saber qué problemas se repiten antes de elegir cuál resolver.**

Pipeline de análisis de problemáticas · Hack to the Future · Córdoba Tech Week 2026

[![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![pandas](https://img.shields.io/badge/pandas-150458?style=for-the-badge&logo=pandas&logoColor=white)](https://pandas.pydata.org/)
[![PyArrow](https://img.shields.io/badge/PyArrow-Parquet-111111?style=for-the-badge&logo=apache&logoColor=white)](https://arrow.apache.org/docs/python/)
[![Requests](https://img.shields.io/badge/Requests-111111?style=for-the-badge&logo=python&logoColor=white)](https://requests.readthedocs.io/)

**Ignacio, Lauti y Gina**

</div>

---

Hack to the Future plantea cuatro temáticas de sostenibilidad, y el equipo tiene que elegir qué problema
abordar. Nadie del equipo tiene experiencia directa con residuos, el primer track que va a analizar.

Este proyecto busca reunir miles de notas periodísticas, ordenarlas por problema y mostrar cuáles se
repiten. El objetivo es descubrir alguno que el equipo no conocía y usar esa información como punto 0
para elegir la problemática y plantear el producto.

```text
Formato de ejemplo, sin datos reales:

Problema:             <nombre del problema>
Track:                Residuos
Notas y hechos:       <cantidad de notas> · <hechos distintos>
Medios:               <medios independientes>
Tiempo:               <años en que aparece> · <continuidad> · <tendencia>
Lugares:              <ciudades, provincias o países>
Actores:              <actores afectados> · <origen de la voz>
Magnitud:             <cifras informadas en las notas>
Soluciones fallidas:  <planes o anuncios previos>
```

> [!IMPORTANT]
> **Los datos orientan. El equipo decide.** Los resultados ayudan a elegir, pero no prueban por sí solos
> que un problema importe. Las noticias muestran lo que se publica, no todo lo que pasa.

> [!NOTE]
> **Estado actual:** al 8/11/2026 los datasets están descargados, limpios y deduplicados, en un Parquet por
> dataset: 40.232 notas de residuos, 33.620 de problemáticas de biodiversidad, 53.029 de problemáticas de
> movilidad y 19.817 de soluciones tecnológicas en los cuatro tracks. Sus pros y contras están en el
> [análisis de residuos](docs/v1-residuos/analisis-dataset-residuos.md), el [de soluciones](docs/analisis-datasets/analisis-dataset-soluciones.md),
> el [de biodiversidad](docs/analisis-datasets/analisis-dataset-biodiversidad.md) y el [de movilidad](docs/analisis-datasets/analisis-dataset-movilidad.md).
> Falta medir cuántas notas son útiles. Todavía no hay clasificación ni análisis.

---

## Por qué este proyecto

La idea surge del video "Idea Plotter", de @re_skob, basado en una receta de Synthetic Beef. Ahí
convierten 189.495 juegos de Steam en un mapa de significado para encontrar zonas vacías. El equipo
quiere llevar ese enfoque a problemas reales, aunque no necesariamente con el mismo método.

El pipeline busca:

1. **Reunir** noticias de medios locales, nacionales e internacionales.
2. **Ordenar** cada nota con título, fuente, cuerpo y fecha.
3. **Clasificar y segmentar** el contenido según el problema que describe.
4. **Medir** cuánto se repite cada problema, dónde y durante cuánto tiempo.
5. **Decidir** qué problemática abordar a partir de ese análisis.

---

## De las notas a la decisión

```mermaid
flowchart LR
    A["Fuentes"] --> B["Scraping<br/>por fuente"]
    B --> C["Dataset"]
    C --> D["Filtro y<br/>limpieza"]
    D --> E["Clasificar y<br/>segmentar"]
    E --> F["Agrupar y medir<br/>en dos ramas"]
    F --> G["Ranking, grafo<br/>y mapa"]
    G --> H["Contraste"]
    H --> I["Decisiones"]
```

### Medidas de recurrencia

| Grupo | Pregunta que responde | Medidas |
|---|---|---|
| **Volumen** | ¿Cuánto se habla del problema? | Cantidad de notas · hechos distintos · medios independientes |
| **Tiempo** | ¿Persiste o fue un pico? | Años en que aparece · continuidad · tendencia |
| **Alcance** | ¿A quién y dónde afecta? | Lugares afectados · actores afectados · magnitud informada |
| **Respuesta** | ¿Quién lo plantea y qué se intentó? | Soluciones fallidas · origen de la voz |

---

## Alcance objetivo

| Etapa | Qué incluye | Qué tendría que mostrar |
|---|---|---|
| **Residuos** | Hasta 10.000 notas de medios locales y nacionales, y fuentes internacionales desde 2024 | Si el pipeline revela problemas que el equipo no conocía |
| **Biodiversidad, agro y movilidad** | El mismo proceso, con hasta 10.000 notas por track, si hay tiempo | Qué problemas se repiten en cada temática |

Si no llegamos a procesar los otros tres tracks, el análisis de residuos sigue siendo válido.

---

## Arquitectura objetivo

Hoy están construidas las etapas de fuentes, scraping, dataset y limpieza, para residuos, biodiversidad,
movilidad y soluciones. El filtro de ruido sin LLM está hecho para movilidad (25/11); falta en los otros tracks. El resto es el diseño acordado; las dudas abiertas están en
[`docs/pipeline-arquitectura.html`](docs/pipeline-arquitectura.html).

```mermaid
flowchart TB
    subgraph Datos["1 · Datos"]
        A["Fuentes por dataset:<br/>33 en residuos, 13 en biodiversidad,<br/>10 en movilidad y 62 en soluciones"] --> B["Scraping por fuente"] --> C["Un Parquet por dataset,<br/>limpio y con el mismo esquema"]
    end

    subgraph Preparacion["2 · Preparación"]
        D["Filtro por utilidad"] --> E["Clasificar: problema,<br/>solución, ambas u otra"]
    end

    subgraph Analisis["3 · Análisis"]
        F["Problemas: agrupar<br/>y medir recurrencia"]
        G["Soluciones: agrupar<br/>y registrar evidencia"]
        H["Ranking, grafo y<br/>mapa de embeddings"]
        W["Web del grafo:<br/>JSON + three.js"]
        F --> H
        G --> H
        H --> W
    end

    subgraph Decision["4 · Decisión"]
        I["Contraste con soluciones<br/>validadas y datos abiertos"] --> J["Decisiones en base<br/>al análisis"]
    end

    C --> D
    E --> F
    E --> G
    H --> I
```

### Criterios de ponderación

- **Geografía:** tienen más peso los problemas locales y los que aparecen en varios países. Faltan los
  valores y definir qué cuenta como local.
- **Fecha:** se guarda para filtrar y comparar, no como peso fijo. Un problema que persiste de 2021 a
  2026 es justo lo que se busca.

### Límites del método

- Un problema frecuente en los diarios no es necesariamente el más grave.
- Lo más recurrente suele ser lo más visible, y eso puede chocar con la búsqueda de algo desconocido.
- Que una solución no aparezca en las noticias no significa que no exista.

---

## Dónde está la evidencia

| Afirmación | Dónde está | Cómo revisarla |
|---|---|---|
| Objetivo, decisiones y dudas abiertas | [`docs/analisis-datasets/contexto-pipeline.md`](docs/analisis-datasets/contexto-pipeline.md) | Leer las secciones de decisiones y "Falta aclarar" |
| Diseño del pipeline | [`docs/pipeline-arquitectura.html`](docs/pipeline-arquitectura.html) | Abrir el boceto y la lista "Por definir" |
| Hay 43 fuentes posibles, con su acceso revisado | [`docs/analisis-fuentes/Fuentes para el dataset del pipeline.md`](docs/analisis-fuentes/Fuentes%20para%20el%20dataset%20del%20pipeline.md) | Comparar cada fila con el `robots.txt` del medio |
| Hay 4 datasets limpios y deduplicados; movilidad además tiene una versión sin el ruido obvio de diarios | Análisis de [residuos](docs/v1-residuos/analisis-dataset-residuos.md), [biodiversidad](docs/analisis-datasets/analisis-dataset-biodiversidad.md), [movilidad](docs/analisis-datasets/analisis-dataset-movilidad.md) y [soluciones](docs/analisis-datasets/analisis-dataset-soluciones.md), y [`data/`](data/) | Leer el análisis y recontar los Parquet; los títulos permiten repetir la lectura de muestra |
| Cómo se limpió y qué se descartó | [`contexto-pipeline.md`](docs/analisis-datasets/contexto-pipeline.md#limpieza-y-consolidación-8112026) y [`scripts/limpiar.py`](scripts/limpiar.py) | Correr `python scripts/limpiar.py --selfcheck` y leer la tabla de descartes |
| Cada fuente se lista por una vía que su `robots.txt` no excluye | [`docs/scrapping-webs.md`](docs/scrapping-webs.md) y [`scripts/`](scripts/) | Comparar la sección "Permisos" de cada fuente con su `robots.txt` |
| La web solo muestra cifras medidas, con los límites a la vista | [`scripts/grafo/exportar_web.py`](scripts/grafo/exportar_web.py), [`scripts/grafo/recorridos/`](scripts/grafo/recorridos) y [`deploy/public/data/`](deploy/public/data) | Correr `python scripts/grafo/test_exportar_web.py` y comparar el embudo con los análisis de la v1 |
| Datos del evento y reglas confirmadas | [`CLAUDE.md`](CLAUDE.md) | Comparar con la [fuente oficial](https://cordobatechweek.com/side-events/hack-to-the-future/) y lo informado por la organización |

---

## Estado del repositorio

| Área | Estado |
|---|---|
| Contexto y decisiones | **Documentado** |
| Boceto de la arquitectura | **Digitalizado**, con dudas abiertas |
| Relevamiento de fuentes | **Inicial:** falta revisar términos de uso y foros |
| Medición del volumen | **Parcial:** hay conteos por fuente y track; falta medir utilidad y notas reescritas entre medios |
| Scraping | **Completo por ahora:** 33 fuentes en residuos, 13 en biodiversidad, 10 en movilidad y 62 en soluciones. Infobae y Clarín bajaron solo lo prioritario. Futuro Sustentable no tiene datos; Cadena 3 quedó de lado por falta de volumen |
| Dataset | **Limpio y consolidado (8/11):** un Parquet por dataset, con el mismo esquema: residuos 40.232 notas, biodiversidad 33.620, movilidad 53.029 y soluciones 19.817 con su columna `tracks`. **Movilidad filtrada (25/11):** [`filtrar_movilidad.py`](scripts/clasificacion/filtrar_movilidad.py) deja 18.709 notas sin el ruido obvio de diarios (secciones fuera del track, seguridad vial y notas sin raíces del tema). Falta auditarlo y filtrar los otros tracks |
| Limpieza | **Hecha:** [`limpiar.py`](scripts/limpiar.py) quitó pies de suscripción, notas sin cuerpo, títulos seriados y duplicados por `id`, título y cuerpo. Se eliminaron las señales de problema y de opinión, poco precisas. El circuito de problemáticas está en [`docs/circuito-problematicas.md`](docs/circuito-problematicas.md) |
| CI de Python | **Implementado:** en cada PR corre lint de errores graves, el límite de 100 MB por Parquet y los tests de [`scripts/clasificacion/`](scripts/clasificacion). El test de integración se omite si falta la muestra local. Lean no iniciado |
| Clasificación y segmentación | **Piloto de residuos (10/11):** Qwen 2.5 3B en Kaggle, en [`scripts/clasificacion/`](scripts/clasificacion), con resultados flojos. **Etiquetado manual hecho (25/11):** Ignacio y Lauti etiquetaron 25 notas por track de movilidad y residuos, en [`etiquetado/`](etiquetado). Coincidieron en todos los campos en 12 de 25 notas de movilidad y en 3 de 25 de residuos. Los dos tracks ya están reconciliados: 4 de 25 notas son relevantes en movilidad y 17 de 25 en residuos. Las reglas están en las guías de [movilidad](etiquetado/guia-movilidad.md) y [residuos](etiquetado/guia-residuos.md), que son la base del prompt. **v2 de movilidad, parte A (26/11):** Haiku etiquetó 300 notas de referencia: 63 relevantes (21 %), con criterios dispares en tarifas, paros y anuncios. Coincidió con el gold en 23 a 24 de 25 notas, cifra inflada porque la guía cita notas del gold. **v2 de movilidad, cierre (29/11):** Qwen2.5-7B en Kaggle marcó 11.847 de 23.203 notas como relevantes, con precisión 0,40 contra la referencia. Haiku revisó esas 11.847 y dejó 3.830; en el piloto, la precisión subió a 0,89 y el recall bajó a 0,67. Detalle en [`docs/v2-movilidad/`](docs/v2-movilidad/README.md). **Parte C (30/11):** embeddings de Qwen3-Embedding-0.6B, 395 grupos de problemas y 21 vacíos relativos (más denuncia que solución publicada), en [`vacios/informe.md`](data/resultados/v2-movilidad/vacios/informe.md). Falta leer los grupos a mano y decidir los criterios pendientes y la taxonomía |
| Grafo y análisis | **v1 de residuos (10/11), sobre una clasificación floja:** [`scripts/grafo/`](scripts/grafo) arma el grafo (1.169 nodos, 1.838 aristas) y los rankings de no-patrones en [`no_patrones/`](data/resultados/v1-residuos/no_patrones). **v2 de movilidad (30/11):** [`grafo_movilidad.py`](scripts/grafo/grafo_movilidad.py) arma el grafo de 151 grupos y 377 soluciones cercanas, con 755 aristas y 21 vacíos. Los grupos y vacíos todavía no se leyeron a mano |
| Web del grafo | **Migrada a React (30/11), sin desplegar:** [`deploy/`](deploy) es la app con Vite, React y TypeScript: grafo 3D en esfera con separación espectral, páginas de grafo, método (con objetivo y límites) y rankings, y filtros de categoría de problema y de solución. Muestra la v2 de movilidad (vigente) y la v1 de residuos (no vigente), elegidas en el selector. Sin `?ds` abre la v1 de residuos, titulada "Lo que los medios cuentan sobre Residuos" (decisión del 30/11). **Toggle ES/EN (1/12):** un botón en la cabecera pasa la interfaz y los textos editoriales de cada dataset al inglés, y lo recuerda en el navegador. Las etiquetas y descripciones de los nodos quedan en español. El contrato del JSON lo escriben [`exportar_web.py`](scripts/grafo/exportar_web.py) (v1) y [`grafo_movilidad.py`](scripts/grafo/grafo_movilidad.py) (v2). **Estética Señal (30/11):** misma paleta y tipografía que el carrusel de LinkedIn (azul #1530ff, acento lima, Archivo y JetBrains Mono), descrita en [`deploy/DESIGN.md`](deploy/DESIGN.md); falta regenerar `public/og.jpg` con la vista `?og`. El deploy lo maneja el equipo |

---

## Ejecutar localmente

Requiere Python con `requests`, `pandas` y `pyarrow`. Los comandos de cada fuente están en
[`docs/scrapping-webs.md`](docs/scrapping-webs.md). Por ejemplo:

```bash
python scripts/scrape_internacional.py
```

Para verificar el código sin descargar nada:

```bash
python scripts/scrape_infobae.py --selfcheck
```

Para limpiar y consolidar después de una descarga (los Parquet por fuente tienen que estar en `data/`):

```bash
python scripts/limpiar.py --simular
python scripts/limpiar.py
```

Para sacar el ruido obvio de movilidad antes del LLM (escribe `data/v1-samo-movilidad/movilidad_filtrado.parquet` y deja el log en `data/logs/`):

```bash
python scripts/clasificacion/filtrar_movilidad.py --selfcheck
python scripts/clasificacion/filtrar_movilidad.py
python scripts/clasificacion/filtrar_movilidad.py --soluciones
```

Para la referencia de movilidad y el clasificador v2 (el etiquetado lo hace un LLM con `etiquetado/referencia/prompt-etiquetador.md`):

```bash
python etiquetado/muestrear_referencia.py
python etiquetado/calibrar.py
python etiquetado/calibrar.py --unir
python scripts/clasificacion/clasificar_vllm.py --selfcheck
```

El clasificador corre en Kaggle con `notebooks/kaggle_movilidad_v2.ipynb`; los pasos están en [`docs/scrapping-webs.md`](docs/scrapping-webs.md#cómo-correrlo-en-kaggle-a-mano-en-la-web). Con la salida del gate en `data/resultados/v2-movilidad/gate/`:

```bash
python scripts/clasificacion/evaluar_movilidad.py
```

La segunda pasada con Haiku (detalle en [`docs/scrapping-webs.md`](docs/scrapping-webs.md#segunda-pasada-de-relevancia-con-haiku)):

```bash
python etiquetado/segunda_pasada.py --armar data/resultados/v2-movilidad/movilidad_clasificado.parquet etiquetado/segunda-pasada/completa
python etiquetado/segunda_pasada.py --unir  data/resultados/v2-movilidad/movilidad_clasificado.parquet etiquetado/segunda-pasada/completa
```

Grupos de problemas, soluciones y vacíos (requiere `pip install sentence-transformers scikit-learn` y torch para CPU; con la caché de embeddings tarda segundos):

```bash
python scripts/grafo/vacios_movilidad.py
```

Para generar el JSON de la v2 de movilidad (grupos, soluciones cercanas y vacíos; usa la caché de embeddings de `vacios/`):

```bash
python scripts/grafo/grafo_movilidad.py
python scripts/grafo/test_grafo_movilidad.py
```

Para calcular las posiciones en esfera de todos los JSON de la web (correrlo después de cada exportación; la web usa esas posiciones como fijas):

```bash
python scripts/grafo/posicionar_esfera.py
python scripts/grafo/posicionar_esfera.py --selfcheck
```

Para exportar la v1 de residuos (el exportador solo usa la biblioteca estándar):

```bash
python scripts/grafo/exportar_web.py --dir-resultados data/resultados/v1-residuos/no_patrones --version v1 --tema residuos --advertencia "Versión no vigente: ..."
python scripts/grafo/test_exportar_web.py
```

Ambos escriben en `deploy/public/data/`. Si cambian los textos de un dataset, hay que actualizar su traducción en `deploy/public/data/en/` y correr `python scripts/grafo/test_traducciones_web.py`, que falla si la traducción quedó desalineada. La web es la app React de [`deploy/`](deploy):

```bash
cd deploy
npm install
npm run dev
```

Después se abre `http://localhost:5173`. Una URL como `?ds=v2-movilidad&nodo=G_60` abre ese dataset con ese nodo seleccionado. Para verificar la compilación: `npm run build` y `npm run lint`. La versión estática anterior se eliminó (queda en el historial de git). El despliegue lo maneja el equipo, y el `og:image` para redes queda pendiente con la publicación.

Para correr los mismos chequeos que el CI (requiere `pip install -r requirements-ci.txt`):

```bash
ruff check --select E9,F63,F7,F82 scripts
pytest scripts/clasificacion -v
```

Para etiquetar notas a mano (movilidad y residuos):

```bash
python etiquetado/muestrear.py
```

El script arma la muestra fija en `etiquetado/muestra.js`. Se corre una sola vez y la muestra se commitea antes de etiquetar, para que todos vean las mismas notas. Después se abre `etiquetado/index.html` con doble clic, se elige persona y track (el alcance no se etiqueta: sale de la fuente), y al terminar se descarga `<persona>-<track>.json` y se copia a `etiquetado/etiquetas/`.

Cuando las dos personas terminaron, la reconciliación las guía nota por nota por los desacuerdos y guarda la etiqueta final:

```bash
python etiquetado/reconciliar.py movilidad
python etiquetado/reconciliar.py residuos --informe
```

Sin `--informe`, abre la sesión interactiva, que se puede cortar con `q` y retomar. Con `--informe`, solo escribe las métricas de acuerdo. Todo queda en `etiquetado/reconciliacion/`. Para verificar el código: `python etiquetado/reconciliar.py --selfcheck`.

Para leer un dataset:

```python
import pandas as pd
notas = pd.read_parquet("data/soluciones.parquet")
notas[notas["tracks"].map(lambda t: "agro" in t)]
```

---

## Mapa del repositorio

```text
.
├── data/
│   ├── biodiversidad.parquet                        Problemas de biodiversidad, limpios
│   ├── movilidad.parquet                            Problemas de movilidad sustentable, limpios
│   ├── v1-samo-movilidad/                           Entradas filtradas de movilidad para el LLM, con alcance
│   │   ├── movilidad_filtrado.parquet               Movilidad sin el ruido obvio de diarios
│   │   └── movilidad_soluciones_filtrado.parquet    Soluciones de movilidad con el mismo filtro
│   ├── residuos.parquet                             Notas de residuos, limpias
│   ├── soluciones.parquet                           Soluciones de los cuatro tracks, con la columna tracks
│   ├── soluciones/crudo/                            Descarga cruda de soluciones, fuera de Git
│   ├── logs/                                        Logs de los scripts, fuera de Git
│   └── resultados/                                  Resultados de la clasificación, una carpeta por versión
│       └── v1-residuos/                             Versión 1: piloto Qwen 2.5 3B (10/11), Parquet para Kaggle y análisis de grafo
│           ├── residuos_listo_para_kaggle.parquet   Entrada del piloto: residuos empaquetados
│           ├── residuos_clasificado_final.parquet   Salida del piloto, con categorías cortadas o inventadas
│           ├── test_residuos_clasificado.parquet    Muestra de prueba del piloto
│       │   ├── README.md                            Qué es la v1 y por qué no es la vigente
│       │   └── no_patrones/                         Reporte, grafo GEXF, mapa UMAP y JSON de no-patrones
│       └── v2-movilidad/                            Versión 2 de movilidad (vigente): Qwen en Kaggle + revisión de Haiku
│           ├── movilidad_clasificado_revisado.parquet  Final: 23.203 notas, 3.830 relevantes
│           ├── movilidad_clasificado.parquet        Salida de Qwen sola
│           ├── gate/, gate2/, gate2-revisado/, humo/ Pruebas contra la referencia, con su gate-informe.md
│           ├── vacios/                              Embeddings (caché), grupos de problemas y informe de vacíos
│           └── README.md                            Qué hay en cada archivo y cómo se generó
├── deploy/                                          App React (Vite + TypeScript) de la web del grafo
│   ├── src/                                         Grafo 3D, páginas (grafo, método, rankings), paneles y tipos del contrato
│   ├── public/data/                                 index.json y un JSON por versión (v1 residuos, v2 movilidad)
│   ├── public/data/en/                              Textos en inglés de cada versión (meta, títulos breves y categorías) para el toggle ES/EN
│   ├── src/lib/idioma.ts, textos-ui.ts              Idioma activo y textos fijos de la interfaz en español e inglés
│   ├── public/og.jpg                                Vista previa para redes
│   ├── PRODUCT.md                                   Público, propósito y principios de la web
│   ├── DESIGN.md                                    Sistema visual de la web: colores, tipografía y reglas
│   └── .impeccable/                                 Contrato de diseño (config y design.json)
├── docs/
│   ├── analisis-datasets/
│   │   ├── analisis-dataset-biodiversidad.md       Pros y contras de las problemáticas de biodiversidad
│   │   ├── analisis-dataset-movilidad.md           Pros y contras de las problemáticas de movilidad
│   │   ├── analisis-dataset-soluciones.md          Pros y contras del dataset de soluciones
│   │   └── contexto-pipeline.md                     Objetivo, decisiones, hechos y dudas abiertas
│   ├── v1-residuos/                                 Versión 1 del análisis de residuos
│   │   ├── analisis-dataset-residuos.md            Pros y contras del dataset de residuos (foto del 8/11)
│   │   ├── insights_auditoria_residuos.pdf         Auditoría de insights de residuos
│   │   └── README.md                               Qué es la v1 y por qué no es la vigente
│   ├── v2-movilidad/README.md                       Clasificación v2 de movilidad: método, calidad y cifras (29/11)
│   ├── analisis-fuentes/
│   │   ├── Fuentes para el dataset del pipeline.md  Fuentes posibles y su acceso
│   │   └── otras-random/                            Análisis de Croma y resumen de 16 publicaciones
│   ├── circuito-problematicas.md                    Circuito y decisiones del scraping de problemáticas
│   ├── pipeline-arquitectura.html                   Boceto digitalizado del pipeline
│   └── scrapping-webs.md                            Cómo funciona cada script
├── etiquetado/
│   ├── muestrear.py                                 Arma la muestra fija de 25 notas por track
│   ├── muestra.js                                   Muestra generada, la que ven todos los que etiquetan
│   ├── config.js                                    Personas, categorías y alcances, editable a mano
│   ├── index.html                                   App de etiquetado manual, sin servidor
│   ├── etiquetas/                                   Un JSON por persona y track
│   ├── reconciliar.py                               Mide el acuerdo y guía la reconciliación
│   ├── guia-movilidad.md                            Reglas de relevancia y clasificación de movilidad, base del prompt
│   ├── guia-residuos.md                             Lo mismo para residuos
│   ├── reconciliacion/                              Gold e informe de acuerdo por track
│   ├── muestrear_referencia.py                      Arma las 300 notas de referencia de movilidad
│   ├── calibrar.py                                  Compara etiquetadores LLM con el gold y une la referencia
│   ├── referencia/                                  Muestra, prompt, etiquetas e informes de la referencia
│   ├── segunda_pasada.py                            Arma lotes y une la revisión de relevancia de Haiku
│   └── segunda-pasada/                              Prompt, piloto y respuestas de los 95 lotes (los lotes, fuera de Git)
├── kaggle/movilidad-v2/                             Paquete para subir a Kaggle, fuera de Git
├── linkedin/
│   ├── carrusel.html                                Carrusel de 6 láminas y un anexo para X (1080 × 1350) con three.js, 3 estilos y textos en español o inglés; cada lámina se descarga en PNG
│   └── datos.js                                     Noticias únicas por medio, exportadas el 30/11/2026
├── notebooks/
│   ├── kaggle_movilidad_v2.ipynb                    Clasificación v2 de movilidad con vLLM en Kaggle, corrida el 28/11
│   └── visualizacion_no_patrones.ipynb              Tablero de no-patrones de la v1 de residuos
├── .github/workflows/
│   └── python-ci.yml                                CI de Python en cada PR: lint, límite de 100 MB y tests
├── scripts/                                         Scraping por fuente y limpieza (limpiar.py)
│   ├── clasificacion/                               Filtro de ruido de movilidad, clasificador v2 con vLLM (clasificar_vllm.py), pipeline v1, versión vigente (version.py) y sus tests (test_*.py)
│   ├── grafo/                                       Grafo de no-patrones (v1), grupos y vacíos de movilidad (vacios_movilidad.py) y grafo de la v2 para la web (grafo_movilidad.py, con su test)
│   │   ├── exportar_web.py                          Exporta el GEXF y el reporte de no-patrones (v1) al JSON de la web en deploy/public/data/
│   │   ├── test_exportar_web.py                     Comprueba el contrato del JSON
│   │   ├── test_traducciones_web.py                 Comprueba que las traducciones de deploy/public/data/en/ sigan alineadas con los JSON
│   │   ├── recorridos/                              Embudo medido de cada versión (notas por etapa), opcional
│   │   ├── posicionar_esfera.py                     Posiciones en esfera con separación espectral para los JSON de la web
│   │   ├── traducciones_movilidad.json              Títulos de grupo en portugués y su traducción revisada
│   │   └── titulos_breves_movilidad.json            Títulos breves de los grupos que aparecen en los rankings
│   └── diccionarios/                                Términos por track y alcance geográfico por fuente (alcance_fuentes.py)
├── CLAUDE.md                       Datos del evento e indicaciones para Claude
├── requirements-ci.txt             Dependencias mínimas del job de CI
└── README.md                       Presentación del proyecto
```

---

## Principios

1. **Los datos orientan; el equipo decide.**
2. **Lo publicado no es todo lo que pasa.**
3. **La persistencia es una señal.**
4. **Primero medir; después escalar.**
5. **Decir lo que todavía no está comprobado.**

---

## Equipo


Preparado en Córdoba para **Hack to the Future**, la hackathon de innovación sostenible de la
**Córdoba Tech Week**, organizada por **Córdoba Cluster**.

<div align="center">

### pipeline-decision-data

*De noticias dispersas a una decisión informada.*

</div>
