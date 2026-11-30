import { Fragment, useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import type { Contrato, Formula, Paso } from '../types/contrato';
import { nf, sinMovimiento } from '../lib/presentacion';

// Texto del proyecto, igual en todas las versiones: qué se buscaba y de dónde salió la idea.
const OBJETIVO = [
  'Encontrar problemas de movilidad que se repiten en los medios y casi no tienen soluciones publicadas, para decidir cuál vale la pena abordar.',
];
const ORIGEN = [
  'Nos faltaba conocimiento sobre las problemáticas de cada vertical, y nos dio curiosidad. La idea viene del video «Idea Plotter», de @re_skob: convierte 189.495 juegos de Steam en un mapa de significado para encontrar zonas vacías. Queremos llevar ese enfoque a problemas reales, aunque no necesariamente con el mismo método.',
];

// El texto del método puede llevar <em>…</em> para el énfasis. Se parte en vez de usar innerHTML.
function conEnfasis(texto: string): ReactNode[] {
  return texto.split(/(<em>.*?<\/em>)/g).map((parte, i) =>
    parte.startsWith('<em>')
      ? <em key={i}>{parte.slice(4, -5)}</em>
      : <Fragment key={i}>{parte}</Fragment>,
  );
}

const decimal = (n: number) => n.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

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

export default function Metodo({ contrato }: { contrato: Contrato }) {
  const { meta } = contrato;
  const t = meta.textos;
  const cal = meta.calidad;
  const adv = meta.advertencias.length ? meta.advertencias : ['Esta versión no declara límites conocidos. Eso no quiere decir que no los tenga.'];

  return (
    <main className="ensayo">
      <section aria-labelledby="objetivo-titulo">
        <h2 id="objetivo-titulo">Objetivo</h2>
        {OBJETIVO.map((p) => <p key={p} className="entrada">{p}</p>)}
        <h3>De dónde surgió</h3>
        {ORIGEN.map((p) => <p key={p}>{p}</p>)}
      </section>

      <article id="metodo">
        <h2>Cómo lo hicimos</h2>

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
    </main>
  );
}
