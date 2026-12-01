import { useCallback, useEffect, useMemo, useState, type CSSProperties } from 'react';
import Grafo from '../grafo/Grafo';
import Detalle from '../panel/Detalle';
import Filtros from '../panel/Filtros';
import ListaVacios from '../panel/ListaVacios';
import Cabecera from '../Cabecera';
import type { Datos } from '../datos/cargar';
import type { EntradaIndice, Nodo } from '../types/contrato';
import { TIPOS } from '../lib/presentacion';
import { useIdioma } from '../lib/idioma';
import { UI } from '../lib/textos-ui';

interface Props {
  datos: Datos;
  indice: EntradaIndice[];
  ds: string;
  onCambiarDs: (id: string) => void;
}

const alternar = (prev: Set<string>, c: string) => {
  const next = new Set(prev);
  if (next.has(c)) next.delete(c); else next.add(c);
  return next;
};
const comoSet = (c: string) => new Set(c ? [c] : []);

const Flecha = ({ d }: { d: string }) => <svg viewBox="0 0 16 16" aria-hidden="true"><path d={d} /></svg>;
const IZQ = 'M10 3.5 5.5 8l4.5 4.5';
const DER = 'M6 3.5 10.5 8 6 12.5';

// La página del grafo. Se monta de nuevo al cambiar de versión o de página (key en App).
export default function PaginaGrafo({ datos, indice, ds, onCambiarDs }: Props) {
  const { contrato } = datos;
  const { meta } = contrato;
  const t = meta.textos;
  const lang = useIdioma();
  const ui = UI[lang];

  const tipos = useMemo(
    () => Object.keys(TIPOS).filter((tipo) => contrato.nodos.some((n) => n.tipo === tipo)),
    [contrato],
  );
  const conteos = useMemo(
    () => tipos.map((tipo) => ({ tipo, cuenta: contrato.nodos.filter((n) => n.tipo === tipo).length })),
    [tipos, contrato],
  );

  // Un nodo en la URL (?nodo=) se abre al llegar, por ejemplo desde un ranking.
  const [seleccion, setSeleccion] = useState<Nodo | null>(() => {
    const id = new URLSearchParams(location.search).get('nodo');
    return id ? datos.porId.get(id) ?? null : null;
  });
  const [activos, setActivos] = useState<Set<string>>(() => new Set(tipos));
  const [problema, setProblema] = useState('');
  const [solucion, setSolucion] = useState('');
  const categoriasProblema = useMemo(() => comoSet(problema), [problema]);
  const categoriasSolucion = useMemo(() => comoSet(solucion), [solucion]);
  const [paso, setPaso] = useState(-1);

  const resaltados = useMemo(
    () => (seleccion ? new Set([seleccion.id, ...(datos.vecinos.get(seleccion.id) ?? []).map((v) => v.nodo.id)]) : new Set<string>()),
    [seleccion, datos],
  );

  const deseleccionar = useCallback(() => {
    setSeleccion(null);
    setPaso(-1);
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
    setActivos((prev) => alternar(prev, tipo));
    if (quitar && seleccion?.tipo === tipo) deseleccionar();
  };

  // Recorrido de vacíos: mismo orden que la lista de la derecha (puesto ascendente).
  const vacios = datos.vacios;
  const irAVacio = useCallback((i: number) => {
    setPaso(i);
    seleccionar(vacios[i], true);
  }, [vacios, seleccionar]);
  const recorrer = useCallback((delta: number) => {
    if (vacios.length) irAVacio((paso + delta + vacios.length) % vacios.length);
  }, [paso, vacios, irAVacio]);

  // Teclado: Escape cierra; con el recorrido activo, las flechas avanzan y retroceden.
  useEffect(() => {
    const alTeclear = (e: KeyboardEvent) => {
      const objetivo = e.target as HTMLElement | null;
      if (objetivo && objetivo.matches('input, select')) return;
      if (e.key === 'Escape') deseleccionar();
      if (paso >= 0 && e.key === 'ArrowRight') recorrer(1);
      if (paso >= 0 && e.key === 'ArrowLeft') recorrer(-1);
    };
    addEventListener('keydown', alTeclear);
    return () => removeEventListener('keydown', alTeclear);
  }, [paso, recorrer, deseleccionar]);

  const nombresLeyenda = tipos.map((tipo) => ({ tipo, nombre: ui.tipos[tipo]?.[0] ?? tipo, color: TIPOS[tipo].color }));
  const movil = matchMedia('(max-width: 900px)').matches;
  const pasos = paso >= 0 && (
    <div className="pasos">
      <button onClick={() => recorrer(-1)} aria-label={ui.vacioAnterior}><Flecha d={IZQ} /></button>
      <span aria-live="polite">{ui.vacioDe(paso + 1, vacios.length)}</span>
      <button onClick={() => recorrer(1)} aria-label={ui.vacioSiguiente}><Flecha d={DER} /></button>
    </div>
  );

  return (
    <section className={`escena${seleccion ? ' con-seleccion' : ''}`} aria-label={ui.grafoInteractivo}>
      <Grafo
        datos={datos}
        activos={activos}
        categoriasProblema={categoriasProblema}
        categoriasSolucion={categoriasSolucion}
        seleccion={seleccion}
        resaltados={resaltados}
        onSeleccionar={seleccionar}
        onFondo={deseleccionar}
      />

      <header className="titulo">
        <h1>{t.titulo}{t.titulo_acento && <>, <span>{t.titulo_acento}</span></>}</h1>
        <p className="bajada">{t.bajada}</p>
        <a className="enlace-metodo" href="#/metodo">
          {ui.comoLoHicimos} <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3.5 8.5 8 13l4.5-4.5" /></svg>
        </a>
      </header>

      <Cabecera flotante indice={indice} ds={ds} onCambiarDs={onCambiarDs} pagina="grafo" />

      <aside className="riel" aria-label={ui.filtros}>
        <Filtros
          tipos={conteos}
          activos={activos}
          onToggleTipo={toggleTipo}
          categoriasProblema={datos.categoriasProblema}
          categoriasSolucion={datos.categoriasSolucion}
          nombresCategoria={datos.categorias}
          problema={problema}
          solucion={solucion}
          onProblema={setProblema}
          onSolucion={setSolucion}
        />
      </aside>

      {/* Escritorio: columna de vacíos pegada a la derecha; con un nodo elegido muestra su detalle. */}
      <div className="derecha">
        {seleccion && (
          <div className="derecha-barra">
            <button className="boton" onClick={deseleccionar}>
              <Flecha d={IZQ} /> {ui.vacios}
            </button>
            {pasos}
          </div>
        )}
        {!seleccion && <ListaVacios vacios={vacios} titulos={datos.titulos} onElegir={irAVacio} />}
        <Detalle n={seleccion} datos={datos} onSeleccionar={(n) => seleccionar(n)} onCerrar={deseleccionar} />

        {/* Celular: la lista no entra; queda el recorrido como barra. */}
        <div className="recorrido">
          {paso >= 0 ? (
            <>
              {pasos}
              <button className="boton" onClick={deseleccionar}>{ui.salir}</button>
            </>
          ) : (
            <button className="boton primario" onClick={() => recorrer(1)}>{ui.recorrerVacios}</button>
          )}
        </div>
      </div>

      <div className="barra">
        <div className="leyenda" aria-hidden="true">
          {nombresLeyenda.map((l) => (
            <span key={l.tipo}><span className="punto" style={{ '--c': l.color } as CSSProperties} />{l.nombre}</span>
          ))}
          <span><i className="linea" />{ui.posibleMitigacion}</span>
          <span><i className="anillo" />{t.leyenda_destacado ?? ui.destacadoRanking}</span>
          <span className="ayuda">{movil ? ui.ayudaMovil : ui.ayudaEscritorio}</span>
        </div>
      </div>
    </section>
  );
}
