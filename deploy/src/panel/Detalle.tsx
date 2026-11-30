import type { CSSProperties } from 'react';
import type { Datos } from '../datos/cargar';
import type { Nodo } from '../types/contrato';
import { ALCANCE_NOMBRE, MARCAS, RELACIONES, TIPOS, fechaLarga, humanizar, nf, nf2, recortar } from '../lib/presentacion';

interface Props {
  n: Nodo | null;
  datos: Datos;
  puesto?: number;
  onSeleccionar: (n: Nodo) => void;
  onCerrar: () => void;
}

const esGrupo = (n: Nodo) => n.tipo === 'Grupo';

function marca(n: Nodo) {
  if (!n.destacado) return null;
  if (esGrupo(n) && n.demanda != null) {
    return `${MARCAS[n.destacado]} n.º ${n.puesto} · ${n.demanda} de demanda, ${n.oferta_propia ?? 0} de oferta`;
  }
  const valor = typeof n.score === 'number' ? nf2.format(n.score) : n.score;
  return `${MARCAS[n.destacado]} n.º ${n.puesto} · puntaje ${valor}`;
}

export default function Detalle({ n, datos, onSeleccionar, onCerrar }: Props) {
  const tipo = n ? TIPOS[n.tipo] ?? { singular: n.tipo, color: '#9aa6b8' } : null;
  const vecinos = n ? datos.vecinos.get(n.id) ?? [] : [];
  const ordenados = [...vecinos].sort(
    (a, b) => Number(!!b.nodo.destacado) - Number(!!a.nodo.destacado) || (datos.grado.get(b.nodo.id) ?? 0) - (datos.grado.get(a.nodo.id) ?? 0),
  );
  const lugar = n?.ubicaciones?.length ? n.ubicaciones.join(', ') : n?.ubicacion && !/^no especificad/i.test(n.ubicacion) ? n.ubicacion : '';
  const alcance = n?.alcance_demanda
    ? Object.entries(n.alcance_demanda).filter(([, v]) => v > 0).map(([k, v]) => `${ALCANCE_NOMBRE[k] ?? k} ${v}`).join(' · ')
    : n?.alcance ? ALCANCE_NOMBRE[n.alcance] ?? n.alcance : '';
  const textoMarca = n ? marca(n) : null;

  return (
    <aside className={`detalle${n ? ' abierto' : ''}`} aria-label="Detalle del nodo" aria-hidden={!n}>
      <button className="cerrar" onClick={onCerrar} aria-label="Cerrar detalle">
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8" /></svg>
      </button>
      {n && tipo && (
        <>
          <h2>{humanizar(n.etiqueta)}</h2>
          {textoMarca && <p className="detalle-marca">{textoMarca}</p>}
          {n.descripcion && <p className="detalle-desc">{n.descripcion}</p>}
          {n.generico && (
            <p className="detalle-desc">Rótulo genérico: Qwen escribió el nombre de una categoría como problema. Ver «Qué tan confiable es».</p>
          )}
          <dl className="detalle-datos">
            <dt>Tipo</dt>
            <dd><span className="punto" style={{ '--c': tipo.color } as CSSProperties} />{tipo.singular}</dd>
            {n.categorias_problema?.length ? <><dt>Categorías de problema</dt><dd>{n.categorias_problema.join(', ')}</dd></> : null}
            {n.categorias_solucion?.length ? <><dt>Categorías de solución</dt><dd>{n.categorias_solucion.join(', ')}</dd></> : null}
            {!n.categorias_problema?.length && !n.categorias_solucion?.length && n.categoria && <><dt>Categoría</dt><dd>{humanizar(n.categoria)}</dd></>}
            {lugar && <><dt>Lugar</dt><dd>{lugar}</dd></>}
            {n.notas != null && <><dt>Notas</dt><dd>{nf.format(n.notas)}</dd></>}
            {n.demanda != null && <><dt>Demanda</dt><dd>{nf.format(n.demanda)}</dd></>}
            {n.oferta_propia != null && <><dt>Oferta propia</dt><dd>{nf.format(n.oferta_propia)}</dd></>}
            {alcance && <><dt>Alcance</dt><dd>{alcance}</dd></>}
            {n.fuente && <><dt>Medio</dt><dd>{n.fuente}</dd></>}
            {n.fecha && <><dt>Fecha</dt><dd>{fechaLarga(n.fecha)}</dd></>}
            <dt>Conexiones</dt>
            <dd>{nf.format(datos.grado.get(n.id) ?? 0)}</dd>
          </dl>
          {n.url_fuente && (
            <a className="detalle-fuente" href={n.url_fuente} target="_blank" rel="noopener noreferrer">
              Leer la nota original <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3h7v7M13 3 4 12" /></svg>
            </a>
          )}
          {ordenados.length > 0 && <h3>Conectado con</h3>}
          <ul className="vecinos">
            {ordenados.slice(0, 14).map((v) => (
              <li key={`${v.nodo.id}-${v.tipo}`}>
                <button type="button" onClick={() => onSeleccionar(v.nodo)}>
                  <span className="punto" style={{ '--c': TIPOS[v.nodo.tipo]?.color } as CSSProperties} />
                  {recortar(humanizar(v.nodo.etiqueta), 60)}
                  <span className="rel">{RELACIONES[v.tipo] ?? ''}</span>
                </button>
              </li>
            ))}
            {ordenados.length > 14 && <li className="rel">{`y ${ordenados.length - 14} más`}</li>}
          </ul>
        </>
      )}
    </aside>
  );
}
