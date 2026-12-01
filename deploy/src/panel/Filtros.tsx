import type { CSSProperties } from 'react';
import { TIPOS, nf } from '../lib/presentacion';
import { useIdioma } from '../lib/idioma';
import { UI } from '../lib/textos-ui';

interface Props {
  // Tipos presentes en el dataset, con cuántos nodos tiene cada uno.
  tipos: { tipo: string; cuenta: number }[];
  activos: Set<string>;
  onToggleTipo: (tipo: string) => void;
  categoriasProblema: string[];
  categoriasSolucion: string[];
  // Nombre a mostrar de cada categoría (traducción); el valor del filtro sigue siendo el original.
  nombresCategoria: Record<string, string>;
  problema: string; // '' = todas
  solucion: string;
  onProblema: (c: string) => void;
  onSolucion: (c: string) => void;
}

function Selector({ id, titulo, lista, nombres, todas, valor, onCambio }: {
  id: string; titulo: string; lista: string[]; nombres: Record<string, string>; todas: string; valor: string; onCambio: (c: string) => void;
}) {
  if (!lista.length) return null;
  return (
    <label className="selector-categoria" htmlFor={id}>
      <span>{titulo}</span>
      <select id={id} value={valor} onChange={(e) => onCambio(e.target.value)}>
        <option value="">{todas}</option>
        {lista.map((c) => <option key={c} value={c}>{nombres[c] ?? c}</option>)}
      </select>
    </label>
  );
}

export default function Filtros({
  tipos, activos, onToggleTipo, categoriasProblema, categoriasSolucion, nombresCategoria,
  problema, solucion, onProblema, onSolucion,
}: Props) {
  const lang = useIdioma();
  const ui = UI[lang];
  const hayCategorias = categoriasProblema.length > 0 || categoriasSolucion.length > 0;
  return (
    <>
      <fieldset className="filtros">
        <legend>{ui.mostrar}</legend>
        {tipos.map(({ tipo, cuenta }) => (
          <label key={tipo} className="filtro">
            <input type="checkbox" value={tipo} checked={activos.has(tipo)} onChange={() => onToggleTipo(tipo)} />
            <span className="punto" style={{ '--c': TIPOS[tipo]?.color } as CSSProperties} />
            <span className="nombre">{ui.tipos[tipo]?.[0] ?? tipo}</span>
            <span className="cuenta">{nf(ui.locale).format(cuenta)}</span>
          </label>
        ))}
      </fieldset>
      {hayCategorias && (
        <fieldset className="filtros categorias">
          <legend>{ui.categoria}</legend>
          <Selector id="cat-problema" titulo={ui.deProblema} lista={categoriasProblema} nombres={nombresCategoria} todas={ui.todas} valor={problema} onCambio={onProblema} />
          <Selector id="cat-solucion" titulo={ui.deSolucion} lista={categoriasSolucion} nombres={nombresCategoria} todas={ui.todas} valor={solucion} onCambio={onSolucion} />
        </fieldset>
      )}
    </>
  );
}
