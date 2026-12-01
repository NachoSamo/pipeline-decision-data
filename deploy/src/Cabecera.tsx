import type { EntradaIndice } from './types/contrato';
import { hrefPagina, type Pagina } from './lib/ruta';
import { cambiarIdioma, useIdioma } from './lib/idioma';
import { UI } from './lib/textos-ui';

interface Props {
  indice: EntradaIndice[];
  ds: string;
  onCambiarDs: (id: string) => void;
  pagina: Pagina;
  // En la página del grafo la cabecera flota sobre la escena; en las demás es una barra arriba.
  flotante?: boolean;
}

const SECCIONES = [['grafo', 'seccionGrafo'], ['metodo', 'seccionMetodo'], ['rankings', 'seccionRankings']] as const;

export default function Cabecera({ indice, ds, onCambiarDs, pagina, flotante = false }: Props) {
  const lang = useIdioma();
  const ui = UI[lang];
  return (
    <header className={flotante ? 'dataset' : 'cabecera'}>
      <nav className="secciones" aria-label={ui.secciones}>
        {SECCIONES.map(([p, clave]) => (
          <a key={p} href={hrefPagina(p)} aria-current={pagina === p ? 'page' : undefined}>{ui[clave]}</a>
        ))}
      </nav>
      <label className="visual-oculto" htmlFor="selector-dataset">{ui.dataset}</label>
      <select id="selector-dataset" value={ds} onChange={(e) => onCambiarDs(e.target.value)}>
        {indice.map((d) => (
          <option key={d.id} value={d.id}>{`${ui.temas[d.tema] ?? d.tema} · ${d.version}`}</option>
        ))}
      </select>
      <button type="button" className="boton idioma" lang={lang === 'es' ? 'en' : 'es'} aria-label={ui.cambiarIdioma}
        onClick={() => cambiarIdioma(lang === 'es' ? 'en' : 'es')}>{ui.otroIdioma}</button>
    </header>
  );
}
