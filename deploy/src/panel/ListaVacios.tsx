import type { Nodo } from '../types/contrato';
import { humanizar, nf } from '../lib/presentacion';

interface Props {
  vacios: Nodo[];
  onElegir: (indice: number) => void;
}

// Columna derecha en escritorio: los vacíos en texto, para elegir uno y recorrerlos.
export default function ListaVacios({ vacios, onElegir }: Props) {
  if (!vacios.length) return null;
  return (
    <nav className="lista-vacios" aria-label="Vacíos">
      <h2>Vacíos <span>{nf.format(vacios.length)}</span></h2>
      <ol>
        {vacios.map((n, i) => (
          <li key={n.id}>
            <button type="button" onClick={() => onElegir(i)} title={humanizar(n.etiqueta)}>
              <span className="titulo-vacio">{n.titulo_breve ?? humanizar(n.etiqueta)}</span>
              {n.demanda != null && (
                <span className="valor">{`${n.demanda} de demanda · ${n.oferta_propia ?? 0} de oferta`}</span>
              )}
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
