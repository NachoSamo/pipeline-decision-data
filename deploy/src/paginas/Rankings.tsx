import type { CSSProperties } from 'react';
import type { Datos } from '../datos/cargar';
import type { Contrato, DefinicionRanking, FilaRanking } from '../types/contrato';
import { humanizar, nf2 } from '../lib/presentacion';
import { irAGrafoCon } from '../lib/ruta';
import { useIdioma } from '../lib/idioma';
import { UI } from '../lib/textos-ui';
import type { TextosUI } from '../lib/textos-ui';

interface Props {
  contrato: Contrato;
  datos: Datos;
}

function valorRanking(formato: DefinicionRanking['formato'], f: FilaRanking, ui: TextosUI): string {
  switch (formato) {
    case 'gap': return nf2(ui.locale).format(Number(f.gap_score));
    case 'gema': return nf2(ui.locale).format(Number(f.score_gema_oculta));
    case 'cuello': return `${f.problemas_que_la_padecen} / ${f.soluciones_que_la_mitigan}`;
    case 'vacio': return ui.demandaOferta(Number(f.demanda), Number(f.oferta_propia));
    case 'demanda': return ui.deDemanda(Number(f.demanda));
  }
}

// La versión en texto del grafo. Cada fila abre ese nodo en la página del grafo.
export default function Rankings({ contrato, datos }: Props) {
  const { meta, rankings } = contrato;
  const t = meta.textos;
  const lang = useIdioma();
  const ui = UI[lang];

  return (
    <main className="ensayo">
      <section id="rankings" aria-labelledby="rankings-titulo">
        <h2 id="rankings-titulo">{ui.rankings}</h2>
        <p>{ui.rankingsTexto}</p>
        <div className="rankings">
          {t.rankings.map((def) => {
            const filas = (rankings[def.clave] ?? []).slice(0, 10);
            return (
              <div key={def.clave}>
                <h3><span className="punto" style={{ '--c': `var(--${def.color})` } as CSSProperties} />{def.titulo}</h3>
                {def.nota && <p className="col-nota">{def.nota}</p>}
                <ol>
                  {filas.map((f) => {
                    const n = datos.porId.get(f.nodo_id);
                    if (!n) return null;
                    return (
                      <li key={f.nodo_id}>
                        <button type="button" onClick={() => irAGrafoCon(n.id)} title={humanizar(n.etiqueta)}>
                          <span>{datos.titulos[n.id] ?? (f.titulo_breve as string | undefined) ?? n.titulo_breve ?? humanizar(n.etiqueta)}</span>
                          <span className="valor">{valorRanking(def.formato, f, ui)}</span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
