// Contrato JSON que escriben scripts/grafo/exportar_web.py (v1) y scripts/grafo/grafo_movilidad.py (v2).

export type TipoNodo = 'Problema' | 'Solucion' | 'CausaRaiz' | 'Actor' | 'Categoria' | 'Ubicacion' | 'Grupo';
export type Destacado = 'vacio' | 'gema' | 'cuello';

export interface Nodo {
  id: string;
  tipo: TipoNodo;
  etiqueta: string;
  descripcion: string;
  categoria: string;
  ubicacion: string;
  fuente: string;
  fecha: string;
  url_fuente: string;
  destacado: Destacado | null;
  puesto: number | null;
  score: number | null;
  // Posición en la esfera (scripts/grafo/posicionar_esfera.py).
  pos?: [number, number, number];
  // Solo en la v2 de movilidad: categorías de problema (grupos) y de solución (soluciones).
  categorias_problema?: string[];
  categorias_solucion?: string[];
  ubicaciones?: string[];
  notas?: number;
  demanda?: number;
  oferta_propia?: number;
  alcance?: string;
  alcance_demanda?: Record<string, number>;
  generico?: boolean;
  // Título corto escrito a mano para listas y rankings (solo grupos de la v2 que aparecen en rankings).
  titulo_breve?: string | null;
}

export interface Arista {
  origen: string;
  destino: string;
  tipo: string;
  peso: number | null;
}

// Fila de un ranking: depende de la versión, pero siempre trae nodo_id.
export type FilaRanking = { nodo_id: string } & Record<string, string | number | null>;

export interface Paso {
  etapa: string;
  cifra: number;
  unidad: string;
  detalle: string;
}

export interface Formula {
  nombre: string;
  color: string;
  texto: string;
}

export interface Seccion {
  titulo: string;
  parrafos: string[];
  formulas?: Formula[];
}

export interface DefinicionRanking {
  clave: string;
  titulo: string;
  color: string;
  formato: 'gap' | 'gema' | 'cuello' | 'vacio' | 'demanda';
  nota?: string;
}

export interface Textos {
  titulo: string;
  titulo_acento: string;
  bajada: string;
  secciones: Seccion[];
  rankings: DefinicionRanking[];
  pie: string;
  // Cuántos vacíos recorre el botón; si falta, recorre todos.
  recorrido_vacios?: number;
  leyenda_destacado?: string;
}

export interface Calidad {
  recall: number;
  precision: number;
  kappa: number;
  tipo_acuerdo: number;
  categorias_jaccard: number;
  referencia_notas: number;
  fuente: string;
  nota: string;
}

export interface Meta {
  version: string;
  tema: string;
  vigente: boolean;
  fecha_analisis: string;
  fecha_exportacion: string;
  totales: Record<string, number | string[]>;
  advertencias: string[];
  calidad?: Calidad;
  recorrido: { fuente: string; pasos: Paso[] } | null;
  textos: Textos;
}

export interface Contrato {
  meta: Meta;
  nodos: Nodo[];
  aristas: Arista[];
  rankings: Record<string, FilaRanking[]>;
}

export interface EntradaIndice {
  id: string;
  version: string;
  tema: string;
  vigente: boolean;
  fecha: string;
  archivo: string;
}
