import { useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import type { Datos } from '../datos/cargar';
import type { Nodo } from '../types/contrato';
import { TIPOS, humanizar, normalizar, recortar } from '../lib/presentacion';

interface Props {
  datos: Datos;
  onElegir: (n: Nodo) => void;
}

export default function Buscador({ datos, onElegir }: Props) {
  const [texto, setTexto] = useState('');
  const [activo, setActivo] = useState(-1);
  const [abierto, setAbierto] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listaId = useId();

  const encontrados = useMemo(() => {
    const q = normalizar(texto.trim());
    if (q.length < 2) return [];
    return datos.contrato.nodos
      .filter((n) => normalizar(n.etiqueta).includes(q))
      .sort((a, b) => (datos.grado.get(b.id) ?? 0) - (datos.grado.get(a.id) ?? 0))
      .slice(0, 8);
  }, [texto, datos]);

  const mostrar = abierto && texto.trim().length >= 2;

  const elegir = (n: Nodo) => {
    setAbierto(false);
    setTexto('');
    setActivo(-1);
    inputRef.current?.blur();
    onElegir(n);
  };

  const teclas = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!mostrar || !encontrados.length) return;
    if (e.key === 'ArrowDown') { setActivo((a) => Math.min(a + 1, encontrados.length - 1)); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { setActivo((a) => Math.max(a - 1, 0)); e.preventDefault(); }
    else if (e.key === 'Enter') { elegir(encontrados[Math.max(activo, 0)]); e.preventDefault(); }
    else if (e.key === 'Escape') setAbierto(false);
  };

  return (
    <div className="buscador">
      <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5" /><path d="m10.5 10.5 3 3" /></svg>
      <label className="visual-oculto" htmlFor="buscar">Buscar en el grafo</label>
      <input
        id="buscar"
        ref={inputRef}
        type="search"
        placeholder="Buscar un problema, causa…"
        autoComplete="off"
        role="combobox"
        aria-expanded={mostrar}
        aria-controls={listaId}
        value={texto}
        onChange={(e) => { setTexto(e.target.value); setAbierto(true); setActivo(-1); }}
        onKeyDown={teclas}
        onBlur={() => setTimeout(() => setAbierto(false), 100)}
      />
      <ul id={listaId} className="resultados" role="listbox" hidden={!mostrar}>
        {mostrar && (encontrados.length ? encontrados.map((n, i) => (
          <li
            key={n.id}
            role="option"
            id={`r-${i}`}
            aria-selected={i === activo}
            onMouseDown={(e) => { e.preventDefault(); elegir(n); }}
          >
            <span className="punto" style={{ '--c': TIPOS[n.tipo]?.color } as CSSProperties} />
            {recortar(humanizar(n.etiqueta), 70)}
          </li>
        )) : <li className="vacio">Sin resultados</li>)}
      </ul>
    </div>
  );
}
