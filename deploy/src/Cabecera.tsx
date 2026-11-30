import type { EntradaIndice } from './types/contrato';
import { hrefPagina, type Pagina } from './lib/ruta';

interface Props {
  indice: EntradaIndice[];
  ds: string;
  onCambiarDs: (id: string) => void;
  pagina: Pagina;
  // En la página del grafo la cabecera flota sobre la escena; en las demás es una barra arriba.
  flotante?: boolean;
}

const SECCIONES: [Pagina, string][] = [['grafo', 'Grafo'], ['metodo', 'Método'], ['rankings', 'Rankings']];

export default function Cabecera({ indice, ds, onCambiarDs, pagina, flotante = false }: Props) {
  return (
    <header className={flotante ? 'dataset' : 'cabecera'}>
      <nav className="secciones" aria-label="Secciones">
        {SECCIONES.map(([p, texto]) => (
          <a key={p} href={hrefPagina(p)} aria-current={pagina === p ? 'page' : undefined}>{texto}</a>
        ))}
      </nav>
      <label className="visual-oculto" htmlFor="selector-dataset">Dataset</label>
      <select id="selector-dataset" value={ds} onChange={(e) => onCambiarDs(e.target.value)}>
        {indice.map((d) => (
          <option key={d.id} value={d.id}>{`${d.tema.charAt(0).toUpperCase()}${d.tema.slice(1)} · ${d.version}`}</option>
        ))}
      </select>
    </header>
  );
}
