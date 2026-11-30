import { useCallback, useEffect, useMemo, useState, type CSSProperties } from 'react';
import Grafo from './grafo/Grafo';
import Detalle from './panel/Detalle';
import Filtros from './panel/Filtros';
import Buscador from './panel/Buscador';
import Ensayo from './ensayo/Ensayo';
import type { Datos } from './datos/cargar';
import type { EntradaIndice, Nodo } from './types/contrato';
import { TIPOS, fechaCorta, nf } from './lib/presentacion';

interface Props {
  datos: Datos;
  indice: EntradaIndice[];
  ds: string;
  onCambiarDs: (id: string) => void;
}

// Todo lo que depende del dataset elegido. Se monta de nuevo al cambiar de versión (key en App).
export default function Visor({ datos, indice, ds, onCambiarDs }: Props) {
  const { contrato } = datos;
  const { meta } = contrato;
  const t = meta.textos;

  const tipos = useMemo(
    () => Object.keys(TIPOS).filter((tipo) => contrato.nodos.some((n) => n.tipo === tipo)),
    [contrato],
  );
  const conteos = useMemo(
    () => tipos.map((tipo) => ({ tipo, cuenta: contrato.nodos.filter((n) => n.tipo === tipo).length })),
    [tipos, contrato],
  );

  const [seleccion, setSeleccion] = useState<Nodo | null>(() => {
    const id = new URLSearchParams(location.search).get('nodo');
    return id ? datos.porId.get(id) ?? null : null;
  });
  const [activos, setActivos] = useState<Set<string>>(() => new Set(tipos));
  const [categoriasActivas, setCategoriasActivas] = useState<Set<string>>(() => new Set());
  const [paso, setPaso] = useState(-1);

  const resaltados = useMemo(
    () => (seleccion ? new Set([seleccion.id, ...(datos.vecinos.get(seleccion.id) ?? []).map((v) => v.nodo.id)]) : new Set<string>()),
    [seleccion, datos],
  );

  const deseleccionar = useCallback(() => {
    setSeleccion(null);
    const u = new URL(location.href);
    u.searchParams.delete('nodo');
    history.replaceState(null, '', u);
  }, []);

  const seleccionar = useCallback((n: Nodo, desdeRecorrido = false) => {
    setActivos((prev) => (prev.has(n.tipo) ? prev : new Set(prev).add(n.tipo)));
    setSeleccion(n);
    if (!desdeRecorrido) setPaso(-1);
    const u = new URL(location.href);
    u.searchParams.set('nodo', n.id);
    history.replaceState(null, '', u);
  }, []);

  const toggleTipo = (tipo: string) => {
    const quitar = activos.has(tipo);
    setActivos((prev) => {
      const next = new Set(prev);
      if (next.has(tipo)) next.delete(tipo); else next.add(tipo);
      return next;
    });
    if (quitar && seleccion?.tipo === tipo) deseleccionar();
  };

  const toggleCategoria = (c: string) =>
    setCategoriasActivas((prev) => {
      const next = new Set(prev);
      if (next.has(c)) next.delete(c); else next.add(c);
      return next;
    });

  // Recorrido de vacíos: mismo cálculo que la versión estática, para que el paso sea el mismo.
  const vacios = datos.vacios;
  const recorrer = useCallback((delta: number) => {
    if (!vacios.length) return;
    const nuevo = (paso + delta + vacios.length) % vacios.length;
    setPaso(nuevo);
    seleccionar(vacios[nuevo], true);
  }, [paso, vacios, seleccionar]);

  const salirDelRecorrido = () => setPaso(-1);

  // Teclado: Escape cierra; con el recorrido activo, las flechas avanzan y retroceden.
  useEffect(() => {
    const alTeclear = (e: KeyboardEvent) => {
      const objetivo = e.target as HTMLElement | null;
      if (objetivo && objetivo.matches('input, select')) return;
      if (e.key === 'Escape') { setPaso(-1); deseleccionar(); }
      if (paso >= 0 && e.key === 'ArrowRight') recorrer(1);
      if (paso >= 0 && e.key === 'ArrowLeft') recorrer(-1);
    };
    addEventListener('keydown', alTeclear);
    return () => removeEventListener('keydown', alTeclear);
  }, [paso, recorrer, deseleccionar]);

  const descargar = () => {
    const fuente = document.querySelector<HTMLCanvasElement>('#grafo canvas');
    if (!fuente) return;
    const lienzo = document.createElement('canvas');
    lienzo.width = fuente.width;
    lienzo.height = fuente.height;
    const ctx = lienzo.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(fuente, 0, 0);
    const esc = lienzo.width / fuente.clientWidth;
    ctx.fillStyle = 'rgba(11,14,20,0.82)';
    ctx.fillRect(0, lienzo.height - 56 * esc, lienzo.width, 56 * esc);
    ctx.fillStyle = '#e8ecf2';
    ctx.font = `600 ${16 * esc}px Geist, sans-serif`;
    ctx.fillText(`${t.titulo} ${t.titulo_acento} · ${meta.tema} ${meta.version}${meta.vigente ? '' : ' (no vigente)'}`, 20 * esc, lienzo.height - 24 * esc);
    ctx.fillStyle = '#9aa6b8';
    ctx.font = `400 ${13 * esc}px Geist, sans-serif`;
    ctx.textAlign = 'right';
    ctx.fillText(t.pie, lienzo.width - 20 * esc, lienzo.height - 24 * esc);
    const a = document.createElement('a');
    a.href = lienzo.toDataURL('image/png');
    a.download = `grafo-${meta.version}-${meta.tema}.png`;
    a.click();
  };

  const nombresLeyenda = tipos.map((tipo) => ({ tipo, nombre: TIPOS[tipo].nombre, color: TIPOS[tipo].color }));
  const movil = matchMedia('(max-width: 900px)').matches;

  return (
    <>
      <a className="saltar" href="#metodo">Saltar al texto</a>
      <section className={`escena${seleccion ? ' con-seleccion' : ''}`} aria-label="Grafo interactivo">
        <Grafo
          datos={datos}
          activos={activos}
          categorias={categoriasActivas}
          seleccion={seleccion}
          resaltados={resaltados}
          onSeleccionar={seleccionar}
          onFondo={deseleccionar}
        />

        <header className="titulo">
          <h1>{t.titulo}, <span>{t.titulo_acento}</span></h1>
          <p className="bajada">{t.bajada}</p>
          <a className="enlace-metodo" href="#metodo">
            Cómo lo hicimos <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3.5 8.5 8 13l4.5-4.5" /></svg>
          </a>
        </header>

        <div className="dataset">
          <label className="visual-oculto" htmlFor="selector-dataset">Dataset</label>
          <select id="selector-dataset" value={ds} onChange={(e) => onCambiarDs(e.target.value)}>
            {indice.map((d) => (
              <option key={d.id} value={d.id}>{`${d.tema.charAt(0).toUpperCase()}${d.tema.slice(1)} · ${d.version}`}</option>
            ))}
          </select>
          <span
            className={`estado ${meta.vigente ? 'vigente' : 'no-vigente'}`}
            title={meta.vigente ? 'Versión vigente del análisis' : 'Versión anterior: ver «Qué tan confiable es»'}
          >
            {`${meta.version} · ${meta.vigente ? 'vigente' : 'no vigente'}`}
          </span>
        </div>

        <aside className="riel" aria-label="Filtros y búsqueda">
          <Buscador datos={datos} onElegir={(n) => seleccionar(n)} />
          <Filtros
            tipos={conteos}
            activos={activos}
            onToggleTipo={toggleTipo}
            categorias={datos.categorias}
            categoriasActivas={categoriasActivas}
            onToggleCategoria={toggleCategoria}
          />
        </aside>

        <Detalle n={seleccion} datos={datos} onSeleccionar={(n) => seleccionar(n)} onCerrar={deseleccionar} />

        <div className="barra">
          <div className="leyenda" aria-hidden="true">
            {nombresLeyenda.map((l) => (
              <span key={l.tipo}><span className="punto" style={{ '--c': l.color } as CSSProperties} />{l.nombre}</span>
            ))}
            <span><i className="linea" />Posible mitigación</span>
            <span><i className="anillo" />{t.leyenda_destacado ?? 'Destacado en un ranking'}</span>
            <span className="ayuda">{movil ? 'Arrastrá para girar · pellizcá para acercar' : 'Arrastrá para girar · Ctrl + rueda para acercar'}</span>
          </div>
          <div className="acciones">
            {paso >= 0 && (
              <div className="recorrido-vacios">
                <button onClick={() => recorrer(-1)} aria-label="Vacío anterior">
                  <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3.5 5.5 8l4.5 4.5" /></svg>
                </button>
                <span aria-live="polite">{`Vacío ${paso + 1} de ${vacios.length}`}</span>
                <button onClick={() => recorrer(1)} aria-label="Vacío siguiente">
                  <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5" /></svg>
                </button>
              </div>
            )}
            <button
              className="boton primario"
              aria-pressed={paso >= 0}
              onClick={() => { if (paso >= 0) { salirDelRecorrido(); deseleccionar(); } else recorrer(1); }}
            >
              {paso >= 0 ? 'Salir' : 'Recorrer vacíos'}
            </button>
            <button className="boton" onClick={descargar}>Descargar imagen</button>
          </div>
        </div>
      </section>

      <Ensayo contrato={contrato} datos={datos} onVerNodo={(id) => { const n = datos.porId.get(id); if (n) seleccionar(n); }} />

      <footer className="pie">
        <p><strong>{t.pie}</strong></p>
        <p>{`Análisis del ${fechaCorta(meta.fecha_analisis)} · datos exportados el ${fechaCorta(meta.fecha_exportacion)} · ${nf.format(contrato.nodos.length)} nodos`}</p>
      </footer>
    </>
  );
}
