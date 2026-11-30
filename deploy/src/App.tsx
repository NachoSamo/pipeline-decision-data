import { useEffect, useState } from 'react';
import Visor from './Visor';
import { cargarDataset, cargarIndice, type Datos } from './datos/cargar';
import type { EntradaIndice } from './types/contrato';

export default function App() {
  const [indice, setIndice] = useState<EntradaIndice[]>([]);
  const [ds, setDs] = useState('');
  const [datos, setDatos] = useState<Datos | null>(null);
  const [error, setError] = useState(false);

  // Índice de versiones y la elegida: la del parámetro ?ds, o la primera (la vigente).
  useEffect(() => {
    let cancelado = false;
    cargarIndice()
      .then((idx) => {
        if (cancelado) return;
        setIndice(idx);
        const pedida = new URLSearchParams(location.search).get('ds');
        setDs(idx.find((d) => d.id === pedida)?.id ?? idx[0]?.id ?? '');
      })
      .catch(() => { if (!cancelado) setError(true); });
    return () => { cancelado = true; };
  }, []);

  useEffect(() => {
    const entrada = indice.find((d) => d.id === ds);
    if (!entrada) return;
    let cancelado = false;
    cargarDataset(entrada.archivo)
      .then((d) => { if (!cancelado) setDatos(d); })
      .catch(() => { if (!cancelado) setError(true); });
    return () => { cancelado = true; };
  }, [indice, ds]);

  const cambiarDs = (id: string) => {
    const u = new URL(location.href);
    u.searchParams.set('ds', id);
    u.searchParams.delete('nodo');
    history.replaceState(null, '', u);
    setDatos(null);
    setDs(id);
  };

  if (error) {
    return (
      <section className="escena">
        <div className="cargando error">No se pudo cargar el grafo. Revisá la conexión y recargá la página.</div>
      </section>
    );
  }
  if (!datos) {
    return (
      <section className="escena">
        <div className="cargando" aria-live="polite">Cargando el grafo…</div>
      </section>
    );
  }
  return (
    <Visor
      key={`${datos.contrato.meta.version}-${datos.contrato.meta.tema}`}
      datos={datos}
      indice={indice}
      ds={ds}
      onCambiarDs={cambiarDs}
    />
  );
}
