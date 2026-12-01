import { useSyncExternalStore } from 'react';

// Idioma de la interfaz. Se guarda en localStorage y se refleja en <html lang>.
export type Idioma = 'es' | 'en';

const CLAVE = 'idioma';
let actual: Idioma = localStorage.getItem(CLAVE) === 'en' ? 'en' : 'es';
document.documentElement.lang = actual;
const oyentes = new Set<() => void>();

export function cambiarIdioma(l: Idioma): void {
  actual = l;
  localStorage.setItem(CLAVE, l);
  document.documentElement.lang = l;
  oyentes.forEach((f) => f());
}

const suscribir = (f: () => void) => {
  oyentes.add(f);
  return () => { oyentes.delete(f); };
};

export function useIdioma(): Idioma {
  return useSyncExternalStore(suscribir, () => actual, () => 'es');
}

// Textos en inglés de un dataset (public/data/en/<archivo>). Los nodos no se traducen.
export interface Traduccion {
  meta?: unknown;
  titulos_breves?: Record<string, string>;
  categorias?: Record<string, string>;
}

// Superpone la traducción sobre el original: los arrays se cruzan por índice y lo que falta queda en español.
export function superponer<T>(base: T, encima: unknown): T {
  if (encima == null) return base;
  if (Array.isArray(base)) {
    return (Array.isArray(encima) ? base.map((b, i) => superponer(b, encima[i])) : base) as T;
  }
  if (base && typeof base === 'object') {
    if (typeof encima !== 'object') return base;
    const r = { ...base } as Record<string, unknown>;
    for (const [k, v] of Object.entries(base)) r[k] = superponer(v, (encima as Record<string, unknown>)[k]);
    return r as T;
  }
  return typeof encima === typeof base ? (encima as T) : base;
}
