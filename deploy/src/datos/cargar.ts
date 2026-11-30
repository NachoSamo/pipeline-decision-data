import type { Arista, Contrato, EntradaIndice, Nodo } from '../types/contrato';

export interface Datos {
  contrato: Contrato;
  porId: Map<string, Nodo>;
  // id -> vecinos con el tipo de arista que los une.
  vecinos: Map<string, { nodo: Nodo; tipo: string }[]>;
  grado: Map<string, number>;
  // Nodos marcados como vacío, en orden de puesto: son el recorrido guiado.
  vacios: Nodo[];
  categorias: string[];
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
  const categorias = new Set<string>();
  for (const n of contrato.nodos) {
    if (!grado.has(n.id)) grado.set(n.id, 0);
    n.categorias?.forEach((c) => categorias.add(c));
  }
  const limite = contrato.meta.textos.recorrido_vacios ?? Infinity;
  const vacios = contrato.nodos
    .filter((n) => n.destacado === 'vacio')
    .sort((a, b) => (a.puesto ?? 0) - (b.puesto ?? 0))
    .slice(0, limite);
  return { contrato, porId, vecinos, grado, vacios, categorias: [...categorias].sort((a, b) => a.localeCompare(b, 'es')) };
}
