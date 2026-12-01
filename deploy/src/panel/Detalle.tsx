import type { CSSProperties } from 'react';
import type { Datos } from '../datos/cargar';
import type { Nodo } from '../types/contrato';
import { TIPOS, fechaLarga, humanizar, nf, nf2, recortar } from '../lib/presentacion';
import { useIdioma } from '../lib/idioma';
import { UI, type TextosUI } from '../lib/textos-ui';

interface Props {
  n: Nodo | null;
  datos: Datos;
  puesto?: number;
  onSeleccionar: (n: Nodo) => void;
  onCerrar: () => void;
}

const esGrupo = (n: Nodo) => n.tipo === 'Grupo';

function marca(n: Nodo, ui: TextosUI) {
  if (!n.destacado) return null;
  if (esGrupo(n) && n.demanda != null) {
    return ui.marcaGrupo(ui.marcas[n.destacado], n.puesto, n.demanda, n.oferta_propia ?? 0);
  }
  const valor = typeof n.score === 'number' ? nf2(ui.locale).format(n.score) : String(n.score);
  return ui.marcaPuntaje(ui.marcas[n.destacado], n.puesto, valor);
}

export default function Detalle({ n, datos, onSeleccionar, onCerrar }: Props) {
  const lang = useIdioma();
  const ui = UI[lang];
  const f = nf(ui.locale);
  const cat = (c: string) => datos.categorias[c] ?? c;
  const tipo = n ? { singular: ui.tipos[n.tipo]?.[1] ?? n.tipo, color: TIPOS[n.tipo]?.color ?? '#cdd3ff' } : null;
  const vecinos = n ? datos.vecinos.get(n.id) ?? [] : [];
  const ordenados = [...vecinos].sort(
    (a, b) => Number(!!b.nodo.destacado) - Number(!!a.nodo.destacado) || (datos.grado.get(b.nodo.id) ?? 0) - (datos.grado.get(a.nodo.id) ?? 0),
  );
  const lugar = n?.ubicaciones?.length ? n.ubicaciones.join(', ') : n?.ubicacion && !/^no especificad/i.test(n.ubicacion) ? n.ubicacion : '';
  const alcance = n?.alcance_demanda
    ? Object.entries(n.alcance_demanda).filter(([, v]) => v > 0).map(([k, v]) => `${ui.alcances[k] ?? k} ${v}`).join(' · ')
    : n?.alcance ? ui.alcances[n.alcance] ?? n.alcance : '';
  const textoMarca = n ? marca(n, ui) : null;

  return (
    <aside className={`detalle${n ? ' abierto' : ''}`} aria-label={ui.detalleNodo} aria-hidden={!n}>
      <button className="cerrar" onClick={onCerrar} aria-label={ui.cerrarDetalle}>
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8" /></svg>
      </button>
      {n && tipo && (
        <>
          <h2>{humanizar(n.etiqueta)}</h2>
          {textoMarca && <p className="detalle-marca">{textoMarca}</p>}
          {n.descripcion && <p className="detalle-desc">{n.descripcion}</p>}
          {n.generico && (
            <p className="detalle-desc">{ui.rotuloGenerico}</p>
          )}
          <dl className="detalle-datos">
            <dt>{ui.tipo}</dt>
            <dd><span className="punto" style={{ '--c': tipo.color } as CSSProperties} />{tipo.singular}</dd>
            {n.categorias_problema?.length ? <><dt>{ui.categoriasProblema}</dt><dd>{n.categorias_problema.map(cat).join(', ')}</dd></> : null}
            {n.categorias_solucion?.length ? <><dt>{ui.categoriasSolucion}</dt><dd>{n.categorias_solucion.map(cat).join(', ')}</dd></> : null}
            {!n.categorias_problema?.length && !n.categorias_solucion?.length && n.categoria && <><dt>{ui.categoria}</dt><dd>{cat(humanizar(n.categoria))}</dd></>}
            {lugar && <><dt>{ui.lugar}</dt><dd>{lugar}</dd></>}
            {n.notas != null && <><dt>{ui.notas}</dt><dd>{f.format(n.notas)}</dd></>}
            {n.demanda != null && <><dt>{ui.demanda}</dt><dd>{f.format(n.demanda)}</dd></>}
            {n.oferta_propia != null && <><dt>{ui.ofertaPropia}</dt><dd>{f.format(n.oferta_propia)}</dd></>}
            {alcance && <><dt>{ui.alcance}</dt><dd>{alcance}</dd></>}
            {n.fuente && <><dt>{ui.medio}</dt><dd>{n.fuente}</dd></>}
            {n.fecha && <><dt>{ui.fecha}</dt><dd>{fechaLarga(n.fecha, ui.locale)}</dd></>}
            <dt>{ui.conexiones}</dt>
            <dd>{f.format(datos.grado.get(n.id) ?? 0)}</dd>
          </dl>
          {n.url_fuente && (
            <a className="detalle-fuente" href={n.url_fuente} target="_blank" rel="noopener noreferrer">
              {ui.leerNota} <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3h7v7M13 3 4 12" /></svg>
            </a>
          )}
          {ordenados.length > 0 && <h3>{ui.conectadoCon}</h3>}
          <ul className="vecinos">
            {ordenados.slice(0, 14).map((v) => (
              <li key={`${v.nodo.id}-${v.tipo}`}>
                <button type="button" onClick={() => onSeleccionar(v.nodo)}>
                  <span className="punto" style={{ '--c': TIPOS[v.nodo.tipo]?.color } as CSSProperties} />
                  {recortar(humanizar(v.nodo.etiqueta), 60)}
                  <span className="rel">{ui.relaciones[v.tipo] ?? ''}</span>
                </button>
              </li>
            ))}
            {ordenados.length > 14 && <li className="rel">{ui.yMas(ordenados.length - 14)}</li>}
          </ul>
        </>
      )}
    </aside>
  );
}
