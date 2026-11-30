# Gate de la clasificación v2 de movilidad

Generado el 28/11/2026 19:57 con `scripts/clasificacion/evaluar_movilidad.py`. Compara la salida de Qwen2.5-7B (vLLM, Kaggle) con la referencia de Haiku (300 notas). La referencia tiene criterios dispares en tarifas, paros, anuncios, aviación y proyectos sin aprobar: parte de los desacuerdos viene de ahí.

## Resumen

| Medida | Valor | Umbral |
|---|---|---|
| Relevancia: recall | 0,67 (42 de 63) | ≥ 0,85 |
| Relevancia: precisión | 0,89 (42 de 47) | ≥ 0,70 |
| Relevancia: kappa | 0,71 | |
| Tipo, en relevantes para los dos | 32 de 42 (76 %) | |
| Categorías (Jaccard) | 0,43 | |
| Notas sin respuesta | 0 de 300 | 0 |
| JSON inválidos | 0 de 300 | 0 |

## Por dataset

| Dataset | Recall | Precisión | Kappa | Relevantes en la referencia | Relevantes para Qwen |
|---|---|---|---|---|---|
| problematicas | 0,64 | 0,88 | 0,70 | 33 | 24 |
| soluciones | 0,70 | 0,91 | 0,63 | 30 | 23 |

## Motivos: referencia contra Qwen

| Referencia | Qwen | Notas |
|---|---|---:|
| `problema_o_solucion_concreta` | `gestion_sin_problema_ni_solucion` | 14 |
| `otro_tema` | `politica_o_economia_sin_medida` | 11 |
| `otro_tema` | `seguridad_vial` | 10 |
| `politica_o_economia_sin_medida` | `gestion_sin_problema_ni_solucion` | 9 |
| `otro_tema` | `otro_track_ambiental` | 9 |
| `problema_o_solucion_concreta` | `politica_o_economia_sin_medida` | 6 |
| `otro_tema` | `gestion_sin_problema_ni_solucion` | 6 |
| `nota_de_color` | `seguridad_vial` | 4 |
| `otro_track_ambiental` | `politica_o_economia_sin_medida` | 4 |
| `gestion_sin_problema_ni_solucion` | `politica_o_economia_sin_medida` | 4 |
| `seguridad_vial` | `nota_de_color` | 3 |
| `otro_track_ambiental` | `otro_tema` | 3 |
| `otro_tema` | `nota_de_color` | 2 |
| `politica_o_economia_sin_medida` | `problema_o_solucion_concreta` | 2 |
| `movilidad_de_pasada` | `otro_tema` | 2 |
| `politica_o_economia_sin_medida` | `otro_tema` | 2 |
| `seguridad_vial` | `gestion_sin_problema_ni_solucion` | 2 |
| `movilidad_de_pasada` | `politica_o_economia_sin_medida` | 2 |
| `movilidad_de_pasada` | `gestion_sin_problema_ni_solucion` | 1 |
| `otro_tema` | `problema_o_solucion_concreta` | 1 |
| `nota_de_color` | `otro_tema` | 1 |
| `otro_tema` | `movilidad_de_pasada` | 1 |
| `gestion_sin_problema_ni_solucion` | `problema_o_solucion_concreta` | 1 |
| `seguridad_vial` | `politica_o_economia_sin_medida` | 1 |
| `nota_de_color` | `movilidad_de_pasada` | 1 |
| `movilidad_de_pasada` | `problema_o_solucion_concreta` | 1 |
| `gestion_sin_problema_ni_solucion` | `otro_tema` | 1 |
| `problema_o_solucion_concreta` | `nota_de_color` | 1 |
| `movilidad_de_pasada` | `nota_de_color` | 1 |
| `gestion_sin_problema_ni_solucion` | `nota_de_color` | 1 |

## Desacuerdos en relevancia

| Nota | Fuente | Referencia | Qwen | Comentario de Haiku |
|---|---|---|---|---|
| Prefeitura oferece transporte público gratuito para as eleições | Mobilidade Sampa | problema_o_solucion_concreta | gestion_sin_problema_ni_solucion | Medida concreta de transporte (gratuidad en 101 líneas); el problema de llegar a votar aparece como contexto. Dudosa: es |
| Pedalear más seguros | TN | otro_tema | problema_o_solucion_concreta | Podcast promocional de un seguro para bicicletas (robo y siniestros). Dudosa: es un producto para ciclistas y podría ser |
| Colectivos con servicio reducido: el Gobierno de Kicillof asegura que pagará hoy | Clarín | problema_o_solucion_concreta | politica_o_economia_sin_medida | Reducción de frecuencias de colectivos del AMBA por deuda de subsidios. Dudosa: el pago anunciado es un remedio transito |
| A group of young people just forced Hawaiʻi to take major climate action | Grist | politica_o_economia_sin_medida | problema_o_solucion_concreta | Acuerdo judicial que obliga a Hawái a descarbonizar el transporte al 2045: meta y plan, sin medida concreta. Dudosa: el  |
| Mercedes-Benz VLE: debutto ufficiale il 10 marzo a Stoccarda | HDmotori | gestion_sin_problema_ni_solucion | problema_o_solucion_concreta | Lanzamiento de una van eléctrica premium: anuncio de producto sin problema de movilidad planteado. Dudosa: un vehículo e |
| Piano Mobilità e Trasporti Lombardia, Legambiente: “Poca innovazione e rischi pe | Eco dalle Città | problema_o_solucion_concreta | politica_o_economia_sin_medida | Paso 1, pregunta 3: problema o solucion concreta: Critica un plan regional concreto: congestion, contaminacion, auto en  |
| El tren recupera pasajeros pero sigue lejos de su mejor momento | Clarín | problema_o_solucion_concreta | gestion_sin_problema_ni_solucion | Paso 1, pregunta 3: problema o solucion concreta: Trenes que no recuperan frecuencias ni infraestructura (problema), con |
| Ciudad: hasta cuándo funciona el boleto educativo | La Nación | problema_o_solucion_concreta | gestion_sin_problema_ni_solucion | Paso 1, pregunta 3: problema o solucion concreta: Programa concreto de boleto subsidiado (ampliado a nivel superior). Du |
| Expo Ferroviaria 2025 a Milano: innovazione e investimenti per il trasporto su r | Eco dalle Città | problema_o_solucion_concreta | politica_o_economia_sin_medida | Paso 1, pregunta 3: problema o solucion concreta: Feria ferroviaria con obras concretas (vinculo T2 Malpensa, estaciones |
| Este motor ultracompacto ha destrozado al hidrógeno: es el futuro de la movilida | Ecoportal | movilidad_de_pasada | problema_o_solucion_concreta | Paso 1, pregunta 1: movilidad de pasada: Motor rotativo de combustion para multiples usos (motos, generadores, drones).  |
| Tras dos meses de trabajos, todos los ramales del Tren Mitre vuelven a llegar a  | Clarín | problema_o_solucion_concreta | gestion_sin_problema_ni_solucion | Paso 1, pregunta 3: problema o solucion concreta: Nuevo sistema de senalizacion del Tren Mitre a Retiro con reemplazo de |
| La vuelta desde  la Costa, otra vez con demoras | Clarín | problema_o_solucion_concreta | gestion_sin_problema_ni_solucion | Paso 1, pregunta 3: problema o solucion concreta: Demoras de casi dos horas en autopista y ruta 2 al regreso del fin de  |
| Cierran la avenida Lugones este miércoles: dónde serán los cortes y cuándo volve | TN | problema_o_solucion_concreta | gestion_sin_problema_ni_solucion | Paso 1, pregunta 3: problema o solucion concreta: Obra vial concreta, con corte de transito solo como contexto. Duda: la |
| Caos de tránsito en avenida Lugones, EN VIVO: cortes por obras, kilómetros de co | La Nación | problema_o_solucion_concreta | gestion_sin_problema_ni_solucion | Paso 1, pregunta 3: problema o solucion concreta: Congestion de horas pico en Lugones por cierre de carriles para obras  |
| En la empresa TBA sospechan de los incidentes | Clarín | problema_o_solucion_concreta | nota_de_color | Paso 1, pregunta 3: problema o solucion concreta: Problema concreto de servicio ferroviario (paralizacion y menos formac |
| Tren Mitre: dos ramales del ferrocarril no van a funcionar durante tres días por | Clarín | problema_o_solucion_concreta | gestion_sin_problema_ni_solucion | Paso 1, pregunta 3: problema o solucion concreta: Obras concretas en dos ramales del Tren Mitre (puente y vias) dentro d |
| Adiós al peaje: la lista de autos que están exentos y cómo gestionarlo | TN | problema_o_solucion_concreta | gestion_sin_problema_ni_solucion | Paso 1, pregunta 3: problema o solucion concreta: Exencion de peaje en autopistas porteñas para autos electricos e hibri |
| El Gobierno acelera la privatización de los trenes de pasajeros y divide el nego | Clarín | problema_o_solucion_concreta | politica_o_economia_sin_medida | Medida concreta de transporte (concesión de trenes de pasajeros y división de cargas). Duda fuerte: el foco es económico |
| Todo lo que puedes hacer con la BYD App: 10 funciones que te sorprenderán | Movilidad Eléctrica | problema_o_solucion_concreta | gestion_sin_problema_ni_solucion | Regla 3: funciones de una app que gestiona un vehículo eléctrico (carga programada, precalentamiento). Duda fuerte: expl |
| Autolotações dos morros de Santos iniciam integração com VLT em 1º de maio | Mobilidade Sampa | problema_o_solucion_concreta | gestion_sin_problema_ni_solucion | Regla 3: integración concreta de servicios de transporte público (tarifa y validadores). No encaja en ninguna categoría  |
| Two Sessions: EVs dominate Chinese provincial plans | Dialogue Earth | problema_o_solucion_concreta | politica_o_economia_sin_medida | Regla 3: planes provinciales concretos de vehículos eléctricos y carga. Duda fuerte: el enfoque es industrial. |
| La red de recarga para coches eléctricos alcanza los 50.000 puntos operativos en | Movilidad Eléctrica | problema_o_solucion_concreta | gestion_sin_problema_ni_solucion | Regla 3: despliegue concreto de puntos de recarga para vehículos eléctricos. La recarga no está en ninguna categoría de  |
| El Centro de Vehículos Eléctricos Ford ya es una realidad | Ecoticias | politica_o_economia_sin_medida | problema_o_solucion_concreta | Inauguración de una planta industrial de vehículos eléctricos: economía e inversión, sin medida de transporte ni problem |
| Boleto estudiantil universitario. A partir de cuándo regirá el nuevo beneficio e | La Nación | problema_o_solucion_concreta | gestion_sin_problema_ni_solucion | Regla 3, tipo ambas: boleto gratuito para estudiantes universitarios frente al costo del transporte. Duda fuerte: es una |
| Prefeitura de Araraquara amplia horários de linha de ônibus para atender unidade | Mobilidade Sampa | problema_o_solucion_concreta | gestion_sin_problema_ni_solucion | Regla 3: cambio concreto de servicio de colectivo (de 16 a 37 horarios). Duda moderada: la categoría de solución es la d |
| Kenya rolls out national electric mobility policy to drive low-carbon transport  | Africa Sustainability Matters | problema_o_solucion_concreta | politica_o_economia_sin_medida | Regla 3: política nacional de movilidad eléctrica con incentivos e infraestructura de carga. Duda moderada: mezcla polít |
