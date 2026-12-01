import { useEffect, useMemo, useState } from 'react';
import PaginaGrafo from './paginas/PaginaGrafo';
import Metodo from './paginas/Metodo';
import Rankings from './paginas/Rankings';
import Cabecera from './Cabecera';
import { cargarDataset, cargarIndice, cargarTraduccion, traducir, type Datos } from './datos/cargar';
import { usePagina } from './lib/ruta';
import { fechaCorta, nf } from './lib/presentacion';
import { useIdioma, type Traduccion } from './lib/idioma';
import { UI } from './lib/textos-ui';
import type { EntradaIndice } from './types/contrato';

// Grafo que se abre sin ?ds (decisión del 30/11/2026). Si no está en el índice, se usa el primero.
const DS_INICIAL = 'v1-residuos';

export default function App() {
  const [indice, setIndice] = useState<EntradaIndice[]>([]);
  const [ds, setDs] = useState('');
  const [original, setOriginal] = useState<Datos | null>(null);
  const [traduccion, setTraduccion] = useState<{ archivo: string; tr: Traduccion | null } | null>(null);
  const [error, setError] = useState(false);
  const pagina = usePagina();
  const lang = useIdioma();
  const ui = UI[lang];
  const archivo = indice.find((d) => d.id === ds)?.archivo;

  // Índice de versiones y la elegida: la del parámetro ?ds, o DS_INICIAL, o la primera (la vigente).
  useEffect(() => {
    let cancelado = false;
    cargarIndice()
      .then((idx) => {
        if (cancelado) return;
        setIndice(idx);
        const pedida = new URLSearchParams(location.search).get('ds');
        setDs((idx.find((d) => d.id === pedida) ?? idx.find((d) => d.id === DS_INICIAL) ?? idx[0])?.id ?? '');
      })
      .catch(() => { if (!cancelado) setError(true); });
    return () => { cancelado = true; };
  }, []);

  useEffect(() => {
    const entrada = indice.find((d) => d.id === ds);
    if (!entrada) return;
    let cancelado = false;
    cargarDataset(entrada.archivo)
      .then((d) => { if (!cancelado) setOriginal(d); })
      .catch(() => { if (!cancelado) setError(true); });
    return () => { cancelado = true; };
  }, [indice, ds]);

  // En inglés se piden los textos del dataset aparte; el grafo no se vuelve a cargar.
  useEffect(() => {
    if (lang !== 'en' || !archivo) return;
    let cancelado = false;
    cargarTraduccion(archivo).then((tr) => { if (!cancelado) setTraduccion({ archivo, tr }); });
    return () => { cancelado = true; };
  }, [lang, archivo]);

  const datos = useMemo(
    () => (original && lang === 'en' && traduccion && traduccion.archivo === archivo ? traducir(original, traduccion.tr) : original),
    [original, lang, traduccion, archivo],
  );

  // Al cambiar de página, la vista arranca arriba.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pagina]);

  const cambiarDs = (id: string) => {
    const u = new URL(location.href);
    u.searchParams.set('ds', id);
    u.searchParams.delete('nodo');
    history.replaceState(null, '', u);
    setOriginal(null);
    setDs(id);
  };

  if (error) {
    return (
      <section className="escena">
        <div className="cargando error">{ui.errorCarga}</div>
      </section>
    );
  }
  if (!datos) {
    return (
      <section className="escena">
        <div className="cargando" aria-live="polite">{ui.cargando}</div>
      </section>
    );
  }

  const { contrato } = datos;
  const { meta } = contrato;
  if (pagina === 'grafo') {
    return (
      <PaginaGrafo
        key={`${meta.version}-${meta.tema}`}
        datos={datos}
        indice={indice}
        ds={ds}
        onCambiarDs={cambiarDs}
      />
    );
  }

  return (
    <>
      <Cabecera indice={indice} ds={ds} onCambiarDs={cambiarDs} pagina={pagina} />
      {pagina === 'metodo' ? <Metodo contrato={contrato} /> : <Rankings contrato={contrato} datos={datos} />}
      <footer className="pie">
        <p><strong>{meta.textos.pie}</strong></p>
        <p>{ui.pie(fechaCorta(meta.fecha_analisis, ui.locale), fechaCorta(meta.fecha_exportacion, ui.locale), nf(ui.locale).format(contrato.nodos.length))}</p>
      </footer>
    </>
  );
}
