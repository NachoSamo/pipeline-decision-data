import type { Arista, Contrato, EntradaIndice, Nodo } from '../types/contrato';
import { superponer, type Traduccion } from '../lib/idioma';

export interface Datos {
  contrato: Contrato;
  porId: Map<string, Nodo>;
  // id -> vecinos con el tipo de arista que los une.
  vecinos: Map<string, { nodo: Nodo; tipo: string }[]>;
  grado: Map<string, number>;
  // Nodos marcados como vacío, en orden de puesto: son el recorrido guiado.
  vacios: Nodo[];
  // Categorías por tipo: problema (grupos) y solución (soluciones). Vacías en la v1.
  categoriasProblema: string[];
  categoriasSolucion: string[];
  // Títulos breves y nombres de categoría traducidos (vacíos en español): solo para mostrar.
  titulos: Record<string, string>;
  categorias: Record<string, string>;
}

export async function cargarIndice(): Promise<EntradaIndice[]> {
  const r = await fetch('data/index.json');
  if (!r.ok) throw new Error(`index.json: ${r.status}`);
  return r.json();
}

export async function cargarDataset(archivo: string): Promise<Datos> {
  const r = await fetch(`data/${archivo}`);
  if (!r.ok) throw new Error(`${archivo}: ${r.status}`);
  return preparar((await r.json()) as Contrato);
}

const ordenar = (s: Set<string>) => [...s].sort((a, b) => a.localeCompare(b, 'es'));

export function preparar(contrato: Contrato): Datos {
  const porId = new Map<string, Nodo>();
  const vecinos = new Map<string, { nodo: Nodo; tipo: string }[]>();
  const grado = new Map<string, number>();
  for (const n of contrato.nodos) {
    porId.set(n.id, n);
    vecinos.set(n.id, []);
  }
  for (const a of contrato.aristas as Arista[]) {
    const o = porId.get(a.origen);
    const d = porId.get(a.destino);
    if (!o || !d) continue;
    vecinos.get(a.origen)?.push({ nodo: d, tipo: a.tipo });
    vecinos.get(a.destino)?.push({ nodo: o, tipo: a.tipo });
    grado.set(a.origen, (grado.get(a.origen) ?? 0) + 1);
    grado.set(a.destino, (grado.get(a.destino) ?? 0) + 1);
  }
  const problema = new Set<string>();
  const solucion = new Set<string>();
  for (const n of contrato.nodos) {
    if (!grado.has(n.id)) grado.set(n.id, 0);
    n.categorias_problema?.forEach((c) => problema.add(c));
    n.categorias_solucion?.forEach((c) => solucion.add(c));
  }
  const limite = contrato.meta.textos.recorrido_vacios ?? Infinity;
  const vacios = contrato.nodos
    .filter((n) => n.destacado === 'vacio')
    .sort((a, b) => (a.puesto ?? 0) - (b.puesto ?? 0))
    .slice(0, limite);
  return {
    contrato, porId, vecinos, grado, vacios,
    categoriasProblema: ordenar(problema),
    categoriasSolucion: ordenar(solucion),
    titulos: {},
    categorias: {},
  };
}

// Textos en inglés del dataset. Si no hay, null: la página queda en español.
export async function cargarTraduccion(archivo: string): Promise<Traduccion | null> {
  const r = await fetch(`data/en/${archivo}`).catch(() => null);
  return r?.ok ? r.json() : null;
}

// Misma estructura del grafo (porId, nodos y vecinos no cambian), con los textos superpuestos.
export function traducir(datos: Datos, tr: Traduccion | null): Datos {
  if (!tr) return datos;
  return {
    ...datos,
    contrato: { ...datos.contrato, meta: superponer(datos.contrato.meta, tr.meta) },
    titulos: tr.titulos_breves ?? {},
    categorias: tr.categorias ?? {},
  };
}
