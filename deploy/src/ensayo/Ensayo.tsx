import { Fragment, useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import type { Datos } from '../datos/cargar';
import type { Contrato, DefinicionRanking, FilaRanking, Formula, Paso } from '../types/contrato';
import { humanizar, nf, nf2, sinMovimiento } from '../lib/presentacion';

interface Props {
  contrato: Contrato;
  datos: Datos;
  onVerNodo: (id: string) => void;
}

// El texto del método puede llevar <em>…</em> para el énfasis. Se parte en vez de usar innerHTML.
function conEnfasis(texto: string): ReactNode[] {
  return texto.split(/(<em>.*?<\/em>)/g).map((parte, i) =>
    parte.startsWith('<em>')
      ? <em key={i}>{parte.slice(4, -5)}</em>
      : <Fragment key={i}>{parte}</Fragment>,
  );
}

const decimal = (n: number) => n.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function valorRanking(formato: DefinicionRanking['formato'], f: FilaRanking): string {
  switch (formato) {
    case 'gap': return nf2.format(Number(f.gap_score));
    case 'gema': return nf2.format(Number(f.score_gema_oculta));
    case 'cuello': return `${f.problemas_que_la_padecen} / ${f.soluciones_que_la_mitigan}`;
    case 'vacio': return `${f.demanda} de demanda · ${f.oferta_propia} de oferta`;
    case 'demanda': return `${f.demanda} de demanda`;
  }
}

function Embudo({ pasos, fuente }: { pasos: Paso[]; fuente: string }) {
  const ref = useRef<HTMLOListElement>(null);
  const max = Math.max(...pasos.map((p) => p.cifra));

  // La barra se anima al entrar en pantalla; con movimiento reducido aparece de una vez.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (sinMovimiento) { el.classList.add('visto'); return; }
    const obs = new IntersectionObserver(([e], o) => {
      if (e.isIntersecting) { el.classList.add('visto'); o.disconnect(); }
    }, { threshold: 0.3 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <>
      <ol className="embudo" ref={ref}>
        {pasos.map((p) => (
          <li key={p.etapa}>
            <span className="etapa">{p.etapa}</span>
            <span className="cifra">{nf.format(p.cifra)}<small>{p.unidad}</small></span>
            <div className="pista"><div className="relleno" style={{ '--w': `${(p.cifra / max) * 100}%` } as CSSProperties} /></div>
            <span className="det">{p.detalle}</span>
          </li>
        ))}
      </ol>
      <p className="nota-fuente">Fuente de las cifras: {fuente}.</p>
    </>
  );
}

function Formulas({ formulas }: { formulas: Formula[] }) {
  return (
    <dl className="formulas">
      {formulas.map((f) => (
        <div key={f.nombre}>
          <dt><span className="punto" style={{ '--c': `var(--${f.color})` } as CSSProperties} />{f.nombre}</dt>
          <dd>{f.texto}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function Ensayo({ contrato, datos, onVerNodo }: Props) {
  const { meta, rankings } = contrato;
  const t = meta.textos;
  const cal = meta.calidad;
  const adv = meta.advertencias.length ? meta.advertencias : ['Esta versión no declara límites conocidos. Eso no quiere decir que no los tenga.'];

  const irA = (id: string) => {
    document.querySelector('.escena')?.scrollIntoView({ behavior: sinMovimiento ? 'auto' : 'smooth' });
    setTimeout(() => onVerNodo(id), sinMovimiento ? 0 : 500);
  };

  return (
    <main className="ensayo">
      <article id="metodo">
        <h2>Cómo lo hicimos</h2>
        <p className="entrada">{t.intro}</p>

        <h3>Del archivo al grafo, paso a paso</h3>
        <p>Cada barra es una etapa del pipeline. El largo es proporcional a lo que queda, sin escala logarítmica: así se ve cuánto se pierde en el camino.</p>
        {meta.recorrido?.pasos.length
          ? <Embudo pasos={meta.recorrido.pasos} fuente={meta.recorrido.fuente} />
          : <p>Esta versión todavía no tiene el recorrido medido.</p>}

        {t.secciones.map((s) => (
          <Fragment key={s.titulo}>
            <h3>{s.titulo}</h3>
            {s.parrafos.map((p, i) => <p key={i}>{conEnfasis(p)}</p>)}
            {s.formulas && <Formulas formulas={s.formulas} />}
          </Fragment>
        ))}
      </article>

      <section id="limites" className="limites" aria-labelledby="limites-titulo">
        <h2 id="limites-titulo">Qué tan confiable es</h2>
        <p>Esto es lo que sabemos que está mal o incompleto en los datos que estás viendo.</p>
        {cal && (
          <>
            <dl className="calidad">
              <dt>Recall</dt><dd>{decimal(cal.recall)} <small>de las notas relevantes de la referencia</small></dd>
              <dt>Precisión</dt><dd>{decimal(cal.precision)} <small>de las notas marcadas como relevantes</small></dd>
              <dt>Kappa</dt><dd>{decimal(cal.kappa)}</dd>
              <dt>Tipo</dt><dd>{Math.round(cal.tipo_acuerdo * 100)} % <small>de acuerdo en relevantes</small></dd>
              <dt>Categorías</dt><dd>{decimal(cal.categorias_jaccard)} <small>(Jaccard)</small></dd>
            </dl>
            <p className="nota-fuente">{cal.nota} Referencia de {nf.format(cal.referencia_notas)} notas. Fuente: {cal.fuente}.</p>
          </>
        )}
        <ul>
          {adv.map((a) => <li key={a}>{a}</li>)}
        </ul>
      </section>

      <section id="rankings" aria-labelledby="rankings-titulo">
        <h2 id="rankings-titulo">Rankings</h2>
        <p>La versión en texto del grafo. Cada fila lo enfoca arriba.</p>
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
                        <button type="button" onClick={() => irA(n.id)}>
                          <span>{humanizar(n.etiqueta)}</span>
                          <span className="valor">{valorRanking(def.formato, f)}</span>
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
