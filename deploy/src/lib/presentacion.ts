// Colores, nombres y formatos. Los colores de cada tipo son los de DESIGN.md (deploy/DESIGN.md).

// Los nombres de cada tipo, relación y marca están en textos-ui.ts.
export const TIPOS: Record<string, { color: string }> = {
  Problema: { color: '#ffffff' },
  Solucion: { color: '#7cf5d0' },
  CausaRaiz: { color: '#ffc46b' },
  Actor: { color: '#c9b8ff' },
  Categoria: { color: '#ff9ad5' },
  Ubicacion: { color: '#8fe3ff' },
  Grupo: { color: '#ffffff' },
};

// Aristas que cuentan como mitigación: se pintan en verde y llevan partículas.
export const ARISTAS_MITIGACION = new Set(['MITIGA_POTENCIALMENTE', 'SOLUCION_CERCANA']);

export const COLOR_HALO: Record<string, string> = { vacio: '#e6ff3d', gema: '#7cf5d0', cuello: '#ffc46b' };

export const sinMovimiento = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

// Formatos según el locale del idioma activo (UI[lang].locale).
export const nf = (locale: string) => new Intl.NumberFormat(locale);
export const nf2 = (locale: string) => new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const normalizar = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// Las etiquetas en mayúsculas con guiones bajos (códigos de categoría) se leen como frases.
export const humanizar = (s: string) =>
  /^[A-Z0-9_ ]+$/.test(s)
    ? s.replaceAll('_', ' ').toLowerCase().replace(/^./, (c) => c.toUpperCase())
    : s;

export const recortar = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

export const escapar = (s: string) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const fechaLarga = (s: string, locale: string) =>
  new Date(`${s}T12:00`).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' });

export const fechaCorta = (s: string, locale: string) =>
  new Date(`${s}T12:00`).toLocaleDateString(locale, { day: 'numeric', month: 'numeric', year: 'numeric' });
