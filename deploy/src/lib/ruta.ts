import { useSyncExternalStore } from 'react';

// Páginas por hash (#/, #/metodo, #/rankings): el deploy estático no necesita reescribir rutas.
export type Pagina = 'grafo' | 'metodo' | 'rankings';

const PAGINAS: Pagina[] = ['grafo', 'metodo', 'rankings'];

export function paginaDeHash(hash: string): Pagina {
  const p = hash.replace(/^#\/?/, '').split('?')[0];
  return (PAGINAS as string[]).includes(p) ? (p as Pagina) : 'grafo';
}

const suscribir = (cambio: () => void) => {
  addEventListener('hashchange', cambio);
  return () => removeEventListener('hashchange', cambio);
};

export function usePagina(): Pagina {
  return useSyncExternalStore(suscribir, () => paginaDeHash(location.hash), () => 'grafo');
}

export function hrefPagina(p: Pagina): string {
  return p === 'grafo' ? '#/' : `#/${p}`;
}

// Abre la página del grafo con un nodo seleccionado (desde un ranking).
export function irAGrafoCon(id: string): void {
  const u = new URL(location.href);
  u.searchParams.set('nodo', id);
  history.replaceState(null, '', u);
  location.hash = hrefPagina('grafo');
}
