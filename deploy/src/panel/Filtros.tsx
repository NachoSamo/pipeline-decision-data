import type { CSSProperties } from 'react';
import { TIPOS, nf } from '../lib/presentacion';

interface Props {
  // Tipos presentes en el dataset, con cuántos nodos tiene cada uno.
  tipos: { tipo: string; cuenta: number }[];
  activos: Set<string>;
  onToggleTipo: (tipo: string) => void;
  categorias: string[];
  categoriasActivas: Set<string>;
  onToggleCategoria: (c: string) => void;
}

export default function Filtros({ tipos, activos, onToggleTipo, categorias, categoriasActivas, onToggleCategoria }: Props) {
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
      {categorias.length > 0 && (
        <fieldset className="filtros">
          <legend>Categoría</legend>
          <p className="col-nota">Sin marcar ninguna se ven todas.</p>
          {categorias.map((c) => (
            <label key={c} className="filtro">
              <input type="checkbox" value={c} checked={categoriasActivas.has(c)} onChange={() => onToggleCategoria(c)} />
              <span className="nombre">{c}</span>
            </label>
          ))}
        </fieldset>
      )}
    </>
  );
}
