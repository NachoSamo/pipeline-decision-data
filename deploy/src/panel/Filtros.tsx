import type { CSSProperties } from 'react';
import { TIPOS, nf } from '../lib/presentacion';

interface Props {
  // Tipos presentes en el dataset, con cuántos nodos tiene cada uno.
  tipos: { tipo: string; cuenta: number }[];
  activos: Set<string>;
  onToggleTipo: (tipo: string) => void;
  categoriasProblema: string[];
  categoriasSolucion: string[];
  problema: string; // '' = todas
  solucion: string;
  onProblema: (c: string) => void;
  onSolucion: (c: string) => void;
}

function Selector({ id, titulo, lista, valor, onCambio }: {
  id: string; titulo: string; lista: string[]; valor: string; onCambio: (c: string) => void;
}) {
  if (!lista.length) return null;
  return (
    <label className="selector-categoria" htmlFor={id}>
      <span>{titulo}</span>
      <select id={id} value={valor} onChange={(e) => onCambio(e.target.value)}>
        <option value="">Todas</option>
        {lista.map((c) => <option key={c} value={c}>{c}</option>)}
      </select>
    </label>
  );
}

export default function Filtros({
  tipos, activos, onToggleTipo, categoriasProblema, categoriasSolucion,
  problema, solucion, onProblema, onSolucion,
}: Props) {
  const hayCategorias = categoriasProblema.length > 0 || categoriasSolucion.length > 0;
  return (
    <>
      <fieldset className="filtros">
        <legend>Mostrar</legend>
        {tipos.map(({ tipo, cuenta }) => (
          <label key={tipo} className="filtro">
            <input type="checkbox" value={tipo} checked={activos.has(tipo)} onChange={() => onToggleTipo(tipo)} />
            <span className="punto" style={{ '--c': TIPOS[tipo]?.color } as CSSProperties} />
            <span className="nombre">{TIPOS[tipo]?.nombre ?? tipo}</span>
            <span className="cuenta">{nf.format(cuenta)}</span>
          </label>
        ))}
      </fieldset>
      {hayCategorias && (
        <fieldset className="filtros categorias">
          <legend>Categoría</legend>
          <Selector id="cat-problema" titulo="De problema" lista={categoriasProblema} valor={problema} onCambio={onProblema} />
          <Selector id="cat-solucion" titulo="De solución" lista={categoriasSolucion} valor={solucion} onCambio={onSolucion} />
        </fieldset>
      )}
    </>
  );
}
