import type { Idioma } from './idioma';

// Todos los textos fijos de la interfaz. Los del dataset vienen del JSON (y de public/data/en/ en inglés).
const es = {
  locale: 'es-AR',
  cambiarIdioma: 'Switch to English',
  otroIdioma: 'EN',

  // App
  errorCarga: 'No se pudo cargar el grafo. Revisá la conexión y recargá la página.',
  cargando: 'Cargando el grafo…',
  pie: (analisis: string, exportacion: string, nodos: string) =>
    `Análisis del ${analisis} · datos exportados el ${exportacion} · ${nodos} nodos`,

  // Cabecera
  secciones: 'Secciones',
  seccionGrafo: 'Grafo',
  seccionMetodo: 'Método',
  seccionRankings: 'Rankings',
  dataset: 'Dataset',
  temas: { movilidad: 'Movilidad', residuos: 'Residuos' } as Record<string, string>,

  // Página del grafo
  grafoInteractivo: 'Grafo interactivo',
  comoLoHicimos: 'Cómo lo hicimos',
  filtros: 'Filtros',
  vacioAnterior: 'Vacío anterior',
  vacioSiguiente: 'Vacío siguiente',
  vacioDe: (i: number, n: number) => `Vacío ${i} de ${n}`,
  vacios: 'Vacíos',
  salir: 'Salir',
  recorrerVacios: 'Recorrer vacíos',
  posibleMitigacion: 'Posible mitigación',
  destacadoRanking: 'Destacado en un ranking',
  ayudaMovil: 'Arrastrá para girar · pellizcá para acercar',
  ayudaEscritorio: 'Arrastrá para girar · Ctrl + rueda para acercar',
  grafoAria: 'Grafo 3D de problemas, soluciones y grupos. Hay una versión en texto en la página de Rankings.',

  // Filtros
  mostrar: 'Mostrar',
  categoria: 'Categoría',
  deProblema: 'De problema',
  deSolucion: 'De solución',
  todas: 'Todas',

  // Demanda y oferta (lista de vacíos, rankings y detalle)
  demandaOferta: (d: number, o: number) => `${d} de demanda · ${o} de oferta`,
  deDemanda: (d: number) => `${d} de demanda`,

  // Detalle
  detalleNodo: 'Detalle del nodo',
  cerrarDetalle: 'Cerrar detalle',
  marcaGrupo: (marca: string, puesto: number | null | undefined, d: number, o: number) =>
    `${marca} n.º ${puesto} · ${d} de demanda, ${o} de oferta`,
  marcaPuntaje: (marca: string, puesto: number | null | undefined, valor: string) => `${marca} n.º ${puesto} · puntaje ${valor}`,
  rotuloGenerico: 'Rótulo genérico: Qwen escribió el nombre de una categoría como problema. Ver «Qué tan confiable es».',
  tipo: 'Tipo',
  categoriasProblema: 'Categorías de problema',
  categoriasSolucion: 'Categorías de solución',
  lugar: 'Lugar',
  notas: 'Notas',
  demanda: 'Demanda',
  ofertaPropia: 'Oferta propia',
  alcance: 'Alcance',
  medio: 'Medio',
  fecha: 'Fecha',
  conexiones: 'Conexiones',
  leerNota: 'Leer la nota original',
  conectadoCon: 'Conectado con',
  yMas: (n: number) => `y ${n} más`,

  // Tipos de nodo: [plural, singular]
  tipos: {
    Problema: ['Problemas', 'Problema'],
    Solucion: ['Soluciones', 'Solución'],
    CausaRaiz: ['Causas raíz', 'Causa raíz'],
    Actor: ['Actores', 'Actor'],
    Categoria: ['Categorías', 'Categoría'],
    Ubicacion: ['Ubicaciones', 'Ubicación'],
    Grupo: ['Grupos de problemas', 'Grupo de problemas'],
  } as Record<string, [string, string]>,

  relaciones: {
    PERTENECE_A: 'categoría',
    CAUSADO_POR: 'causa',
    AFECTA_A: 'afecta a',
    UBICADO_EN: 'lugar',
    IMPULSADA_POR: 'impulsa',
    APUNTA_A_CATEGORIA: 'apunta a',
    MITIGA_POTENCIALMENTE: 'posible mitigación',
    SOLUCION_CERCANA: 'solución cercana',
  } as Record<string, string>,

  marcas: {
    vacio: 'Vacío',
    gema: 'Gema oculta',
    cuello: 'Cuello de botella',
  } as Record<string, string>,

  alcances: {
    CORDOBA_LOCAL: 'Córdoba',
    ARGENTINA_NACIONAL: 'Argentina',
    LATAM_REGIONAL: 'Latinoamérica',
    INTERNACIONAL_GLOBAL: 'Internacional',
  } as Record<string, string>,

  // Método
  objetivo: 'Objetivo',
  objetivoTexto: 'Encontrar problemas de movilidad que se repiten en los medios y casi no tienen soluciones publicadas, para decidir cuál vale la pena abordar.',
  deDondeSurgio: 'De dónde surgió',
  origenTexto: 'Nos faltaba conocimiento sobre las problemáticas de cada vertical, y nos dio curiosidad. La idea viene del video «Idea Plotter», de @re_skob: convierte 189.495 juegos de Steam en un mapa de significado para encontrar zonas vacías. Queremos llevar ese enfoque a problemas reales, aunque no necesariamente con el mismo método.',
  comoLoHicimosTitulo: 'Cómo lo hicimos',
  pasoAPaso: 'Del archivo al grafo, paso a paso',
  pasoAPasoTexto: 'Cada barra es una etapa del pipeline. El largo es proporcional a lo que queda, sin escala logarítmica: así se ve cuánto se pierde en el camino.',
  sinRecorrido: 'Esta versión todavía no tiene el recorrido medido.',
  fuenteCifras: 'Fuente de las cifras:',
  confiable: 'Qué tan confiable es',
  confiableTexto: 'Esto es lo que sabemos que está mal o incompleto en los datos que estás viendo.',
  sinAdvertencias: 'Esta versión no declara límites conocidos. Eso no quiere decir que no los tenga.',
  recall: 'Recall',
  recallNota: 'de las notas relevantes de la referencia',
  precision: 'Precisión',
  precisionNota: 'de las notas marcadas como relevantes',
  kappa: 'Kappa',
  tipoAcuerdo: 'Tipo',
  tipoAcuerdoNota: 'de acuerdo en relevantes',
  categorias: 'Categorías',
  referencia: (n: string, fuente: string) => `Referencia de ${n} notas. Fuente: ${fuente}.`,

  // Rankings
  rankings: 'Rankings',
  rankingsTexto: 'Cada fila abre ese nodo en el grafo.',
};

export type TextosUI = typeof es;

const en: TextosUI = {
  locale: 'en-US',
  cambiarIdioma: 'Cambiar a español',
  otroIdioma: 'ES',

  // App
  errorCarga: 'Could not load the graph. Check your connection and reload the page.',
  cargando: 'Loading the graph…',
  pie: (analisis: string, exportacion: string, nodos: string) =>
    `Analyzed on ${analisis} · data exported on ${exportacion} · ${nodos} nodes`,

  // Cabecera
  secciones: 'Sections',
  seccionGrafo: 'Graph',
  seccionMetodo: 'Method',
  seccionRankings: 'Rankings',
  dataset: 'Dataset',
  temas: { movilidad: 'Mobility', residuos: 'Waste' } as Record<string, string>,

  // Página del grafo
  grafoInteractivo: 'Interactive graph',
  comoLoHicimos: 'How we did it',
  filtros: 'Filters',
  vacioAnterior: 'Previous gap',
  vacioSiguiente: 'Next gap',
  vacioDe: (i: number, n: number) => `Gap ${i} of ${n}`,
  vacios: 'Gaps',
  salir: 'Exit',
  recorrerVacios: 'Walk through gaps',
  posibleMitigacion: 'Possible mitigation',
  destacadoRanking: 'Featured in a ranking',
  ayudaMovil: 'Drag to rotate · pinch to zoom',
  ayudaEscritorio: 'Drag to rotate · Ctrl + wheel to zoom',
  grafoAria: '3D graph of problems, solutions and groups. There is a text version on the Rankings page.',

  // Filtros
  mostrar: 'Show',
  categoria: 'Category',
  deProblema: 'From problem',
  deSolucion: 'From solution',
  todas: 'All',

  // Demanda y oferta (lista de vacíos, rankings y detalle)
  demandaOferta: (d: number, o: number) => `${d} demand · ${o} supply`,
  deDemanda: (d: number) => `${d} demand`,

  // Detalle
  detalleNodo: 'Node detail',
  cerrarDetalle: 'Close detail',
  marcaGrupo: (marca: string, puesto: number | null | undefined, d: number, o: number) =>
    `${marca} #${puesto} · ${d} demand, ${o} supply`,
  marcaPuntaje: (marca: string, puesto: number | null | undefined, valor: string) => `${marca} #${puesto} · score ${valor}`,
  rotuloGenerico: 'Generic label: Qwen wrote a category name as a problem. See “How reliable it is”.',
  tipo: 'Type',
  categoriasProblema: 'Problem categories',
  categoriasSolucion: 'Solution categories',
  lugar: 'Place',
  notas: 'Articles',
  demanda: 'Demand',
  ofertaPropia: 'Own supply',
  alcance: 'Scope',
  medio: 'Outlet',
  fecha: 'Date',
  conexiones: 'Connections',
  leerNota: 'Read the original article',
  conectadoCon: 'Connected to',
  yMas: (n: number) => `and ${n} more`,

  // Tipos de nodo: [plural, singular]
  tipos: {
    Problema: ['Problems', 'Problem'],
    Solucion: ['Solutions', 'Solution'],
    CausaRaiz: ['Root causes', 'Root cause'],
    Actor: ['Actors', 'Actor'],
    Categoria: ['Categories', 'Category'],
    Ubicacion: ['Locations', 'Location'],
    Grupo: ['Problem groups', 'Problem group'],
  } as Record<string, [string, string]>,

  relaciones: {
    PERTENECE_A: 'category',
    CAUSADO_POR: 'cause',
    AFECTA_A: 'affects',
    UBICADO_EN: 'place',
    IMPULSADA_POR: 'driven by',
    APUNTA_A_CATEGORIA: 'targets',
    MITIGA_POTENCIALMENTE: 'possible mitigation',
    SOLUCION_CERCANA: 'nearby solution',
  } as Record<string, string>,

  marcas: {
    vacio: 'Gap',
    gema: 'Hidden gem',
    cuello: 'Bottleneck',
  } as Record<string, string>,

  alcances: {
    CORDOBA_LOCAL: 'Córdoba',
    ARGENTINA_NACIONAL: 'Argentina',
    LATAM_REGIONAL: 'Latin America',
    INTERNACIONAL_GLOBAL: 'International',
  } as Record<string, string>,

  // Método
  objetivo: 'Goal',
  objetivoTexto: 'Find mobility problems that repeat in the media and have almost no published solutions, to decide which one is worth tackling.',
  deDondeSurgio: 'Where it came from',
  origenTexto: 'We lacked knowledge about the problems in each vertical, and it sparked our curiosity. The idea comes from the video “Idea Plotter”, by @re_skob: it turns 189,495 Steam games into a map of meaning to find empty zones. We want to bring that approach to real problems, though not necessarily with the same method.',
  comoLoHicimosTitulo: 'How we did it',
  pasoAPaso: 'From file to graph, step by step',
  pasoAPasoTexto: 'Each bar is a pipeline stage. Length is proportional to what remains, with no log scale: this shows how much is lost along the way.',
  sinRecorrido: 'This version does not have a measured flow yet.',
  fuenteCifras: 'Source of the figures:',
  confiable: 'How reliable it is',
  confiableTexto: 'This is what we know is wrong or incomplete in the data you are seeing.',
  sinAdvertencias: 'This version does not declare any known limits. That does not mean it has none.',
  recall: 'Recall',
  recallNota: 'of the relevant articles in the reference',
  precision: 'Precision',
  precisionNota: 'of the articles marked as relevant',
  kappa: 'Kappa',
  tipoAcuerdo: 'Type',
  tipoAcuerdoNota: 'agreement on relevant ones',
  categorias: 'Categories',
  referencia: (n: string, fuente: string) => `Reference of ${n} articles. Source: ${fuente}.`,

  // Rankings
  rankings: 'Rankings',
  rankingsTexto: 'Each row opens that node in the graph.',
};

export const UI: Record<Idioma, TextosUI> = { es, en };
