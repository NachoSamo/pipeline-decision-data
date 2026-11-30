// Colores, nombres y formatos. Los colores de cada tipo son los de DESIGN.md (Frontend/DESIGN.md).

export const TIPOS: Record<string, { nombre: string; singular: string; color: string }> = {
  Problema: { nombre: 'Problemas', singular: 'Problema', color: '#ff7a6b' },
  Solucion: { nombre: 'Soluciones', singular: 'Solución', color: '#5fd4a8' },
  CausaRaiz: { nombre: 'Causas raíz', singular: 'Causa raíz', color: '#f2b84b' },
  Actor: { nombre: 'Actores', singular: 'Actor', color: '#7b93b8' },
  Categoria: { nombre: 'Categorías', singular: 'Categoría', color: '#a78bfa' },
  Ubicacion: { nombre: 'Ubicaciones', singular: 'Ubicación', color: '#4fc3d9' },
  Grupo: { nombre: 'Grupos de problemas', singular: 'Grupo de problemas', color: '#ff7a6b' },
};

export const RELACIONES: Record<string, string> = {
  PERTENECE_A: 'categoría',
  CAUSADO_POR: 'causa',
  AFECTA_A: 'afecta a',
  UBICADO_EN: 'lugar',
  IMPULSADA_POR: 'impulsa',
  APUNTA_A_CATEGORIA: 'apunta a',
  MITIGA_POTENCIALMENTE: 'posible mitigación',
  SOLUCION_CERCANA: 'solución cercana',
};

// Aristas que cuentan como mitigación: se pintan en verde y llevan partículas.
export const ARISTAS_MITIGACION = new Set(['MITIGA_POTENCIALMENTE', 'SOLUCION_CERCANA']);

export const MARCAS: Record<string, string> = {
  vacio: 'Vacío',
  gema: 'Gema oculta',
  cuello: 'Cuello de botella',
};

export const COLOR_HALO: Record<string, string> = { vacio: '#ff7a6b', gema: '#5fd4a8', cuello: '#f2b84b' };

export const sinMovimiento = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export const ALCANCE_NOMBRE: Record<string, string> = {
  CORDOBA_LOCAL: 'Córdoba',
  ARGENTINA_NACIONAL: 'Argentina',
  LATAM_REGIONAL: 'Latinoamérica',
  INTERNACIONAL_GLOBAL: 'Internacional',
};

export const nf = new Intl.NumberFormat('es-AR');
export const nf2 = new Intl.NumberFormat('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const normalizar = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// Las etiquetas en mayúsculas con guiones bajos (códigos de categoría) se leen como frases.
export const humanizar = (s: string) =>
  /^[A-Z0-9_ ]+$/.test(s)
    ? s.replaceAll('_', ' ').toLowerCase().replace(/^./, (c) => c.toUpperCase())
    : s;

export const recortar = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

export const escapar = (s: string) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const fechaLarga = (s: string) =>
  new Date(`${s}T12:00`).toLocaleDateString('es-AR', { day: 'numeric', month: 'short', year: 'numeric' });

export const fechaCorta = (s: string) =>
  new Date(`${s}T12:00`).toLocaleDateString('es-AR', { day: 'numeric', month: 'numeric', year: 'numeric' });
