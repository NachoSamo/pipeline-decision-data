import type { Nodo } from '../types/contrato';
import { humanizar, nf } from '../lib/presentacion';
import { useIdioma } from '../lib/idioma';
import { UI } from '../lib/textos-ui';

interface Props {
  vacios: Nodo[];
  titulos: Record<string, string>;
  onElegir: (indice: number) => void;
}

// Columna derecha en escritorio: los vacíos en texto, para elegir uno y recorrerlos.
export default function ListaVacios({ vacios, titulos, onElegir }: Props) {
  const lang = useIdioma();
  const ui = UI[lang];
  if (!vacios.length) return null;
  return (
    <nav className="lista-vacios" aria-label={ui.vacios}>
      <h2>{ui.vacios} <span>{nf(ui.locale).format(vacios.length)}</span></h2>
      <ol>
        {vacios.map((n, i) => (
          <li key={n.id}>
            <button type="button" onClick={() => onElegir(i)} title={humanizar(n.etiqueta)}>
              <span className="titulo-vacio">{titulos[n.id] ?? n.titulo_breve ?? humanizar(n.etiqueta)}</span>
              {n.demanda != null && (
                <span className="valor">{ui.demandaOferta(n.demanda, n.oferta_propia ?? 0)}</span>
              )}
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
