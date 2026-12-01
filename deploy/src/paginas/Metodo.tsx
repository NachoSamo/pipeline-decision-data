import { Fragment, useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import type { Contrato, Formula, Paso } from '../types/contrato';
import { nf, nf2, sinMovimiento } from '../lib/presentacion';
import { useIdioma } from '../lib/idioma';
import { UI, type TextosUI } from '../lib/textos-ui';

// El texto del método puede llevar <em>…</em> para el énfasis. Se parte en vez de usar innerHTML.
function conEnfasis(texto: string): ReactNode[] {
  return texto.split(/(<em>.*?<\/em>)/g).map((parte, i) =>
    parte.startsWith('<em>')
      ? <em key={i}>{parte.slice(4, -5)}</em>
      : <Fragment key={i}>{parte}</Fragment>,
  );
}

function Embudo({ pasos, fuente, ui }: { pasos: Paso[]; fuente: string; ui: TextosUI }) {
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
            <span className="cifra">{nf(ui.locale).format(p.cifra)}<small>{p.unidad}</small></span>
            <div className="pista"><div className="relleno" style={{ '--w': `${(p.cifra / max) * 100}%` } as CSSProperties} /></div>
            <span className="det">{p.detalle}</span>
          </li>
        ))}
      </ol>
      <p className="nota-fuente">{ui.fuenteCifras} {fuente}.</p>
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
  const lang = useIdioma();
  const ui = UI[lang];
  const decimal = (n: number) => nf2(ui.locale).format(n);
  const adv = meta.advertencias.length ? meta.advertencias : [ui.sinAdvertencias];

  return (
    <main className="ensayo">
      <section aria-labelledby="objetivo-titulo">
        <h2 id="objetivo-titulo">{ui.objetivo}</h2>
        <p className="entrada">{ui.objetivoTexto}</p>
        <h3>{ui.deDondeSurgio}</h3>
        <p>{ui.origenTexto}</p>
      </section>

      <article id="metodo">
        <h2>{ui.comoLoHicimosTitulo}</h2>

        <h3>{ui.pasoAPaso}</h3>
        <p>{ui.pasoAPasoTexto}</p>
        {meta.recorrido?.pasos.length
          ? <Embudo pasos={meta.recorrido.pasos} fuente={meta.recorrido.fuente} ui={ui} />
          : <p>{ui.sinRecorrido}</p>}

        {t.secciones.map((s) => (
          <Fragment key={s.titulo}>
            <h3>{s.titulo}</h3>
            {s.parrafos.map((p, i) => <p key={i}>{conEnfasis(p)}</p>)}
            {s.formulas && <Formulas formulas={s.formulas} />}
          </Fragment>
        ))}
      </article>

      <section id="limites" className="limites" aria-labelledby="limites-titulo">
        <h2 id="limites-titulo">{ui.confiable}</h2>
        <p>{ui.confiableTexto}</p>
        {cal && (
          <>
            <dl className="calidad">
              <dt>{ui.recall}</dt><dd>{decimal(cal.recall)} <small>{ui.recallNota}</small></dd>
              <dt>{ui.precision}</dt><dd>{decimal(cal.precision)} <small>{ui.precisionNota}</small></dd>
              <dt>{ui.kappa}</dt><dd>{decimal(cal.kappa)}</dd>
              <dt>{ui.tipoAcuerdo}</dt><dd>{Math.round(cal.tipo_acuerdo * 100)} % <small>{ui.tipoAcuerdoNota}</small></dd>
              <dt>{ui.categorias}</dt><dd>{decimal(cal.categorias_jaccard)} <small>(Jaccard)</small></dd>
            </dl>
            <p className="nota-fuente">{cal.nota} {ui.referencia(nf(ui.locale).format(cal.referencia_notas), cal.fuente)}</p>
          </>
        )}
        <ul>
          {adv.map((a) => <li key={a}>{a}</li>)}
        </ul>
      </section>
    </main>
  );
}
