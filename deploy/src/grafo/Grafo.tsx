import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import ForceGraph3D, { type ForceGraph3DInstance } from '3d-force-graph';
import type { Datos } from '../datos/cargar';
import type { Nodo } from '../types/contrato';
import { ARISTAS_MITIGACION, COLOR_HALO, TIPOS, escapar, humanizar } from '../lib/presentacion';
import { useIdioma, type Idioma } from '../lib/idioma';
import { UI } from '../lib/textos-ui';

type Grafo = ForceGraph3DInstance;
// El .d.ts del paquete declara un constructor, pero en ejecución es una fábrica: ForceGraph3D(config)(elemento).
type FabricaGrafo = (config: { rendererConfig: object }) => (el: HTMLElement) => Grafo;
const crearGrafo = ForceGraph3D as unknown as FabricaGrafo;
// Nodo con las coordenadas que escribe 3d-force-graph (x, y, z) y las fijas (fx, fy, fz) de la esfera.
type Punto = Nodo & { x?: number; y?: number; z?: number; fx?: number; fy?: number; fz?: number };
// Los enlaces llevan origen y destino como ids (o como nodos, después de que el layout los reemplaza).
type Enlace = { origen: unknown; destino: unknown; tipo: string };
const enlace = (a: unknown) => a as Enlace;

const ATENUADO = 'rgba(255,255,255,0.12)'; // translúcido: el resto queda de fondo, no tapa
const RADIO_ESFERA_MINIMO = 100;
const RADIO_DISTANCIA_MINIMA = 3.2; // distancia de la cámara a la esfera, en radios
const ALTO_DETALLE_MOVIL = 0.38; // proporción del alto de la hoja de detalle en celular
const movil = matchMedia('(max-width: 900px)').matches;
const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches;
const modoOg = new URLSearchParams(location.search).has('og'); // ?og: encuadre para la imagen de redes

export interface EstadoGrafo {
  activos: Set<string>;
  categoriasProblema: Set<string>;
  categoriasSolucion: Set<string>;
  seleccion: Nodo | null;
  resaltados: Set<string>;
}

interface Props extends EstadoGrafo {
  datos: Datos;
  onSeleccionar: (n: Nodo) => void;
  onFondo: () => void;
}

const tamano = (n: Nodo, grado: number) =>
  n.tipo === 'Grupo'
    ? 2 + Math.sqrt(n.notas ?? 1) * 0.5 + (n.destacado ? 2 : 0)
    : (n.tipo === 'Categoria' ? 6 : 1) + Math.min(grado, 30) * 0.25 + (n.destacado ? 2 : 0);

// Caja de un panel en coordenadas de la escena, o null si no se ve.
function caja(escena: HTMLElement, sel: string) {
  const el = escena.querySelector<HTMLElement>(sel);
  if (!el || el.getClientRects().length === 0 || getComputedStyle(el).visibility === 'hidden') return null;
  const e = escena.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  return { x0: r.left - e.left, x1: r.right - e.left, y0: r.top - e.top, y1: r.bottom - e.top };
}

// Área del lienzo que no tapan los paneles: ahí se centra la esfera.
function areaLibre(escena: HTMLElement | null, w: number, h: number, seleccion: boolean) {
  const area = { x0: 0, x1: w, y0: 0, y1: h };
  if (!escena) return area;
  const titulo = caja(escena, '.titulo');
  const riel = caja(escena, '.riel');
  const barra = caja(escena, '.barra');
  const derecha = caja(escena, '.derecha');
  if (movil) {
    if (titulo) area.y0 = titulo.y1 + 8;
    area.y1 = seleccion
      ? h - 72 - ALTO_DETALLE_MOVIL * h - 8
      : (derecha ?? barra) ? (derecha ?? barra)!.y0 - 8 : h; // en celular la fila del recorrido va sobre la barra
  } else {
    if (riel) area.x0 = riel.x1 + 16;
    if (titulo) area.y0 = titulo.y1 + 8;
    // La columna de vacíos (o el detalle) siempre ocupa la derecha.
    area.x1 = derecha ? derecha.x0 - 16 : w - 24;
    if (barra) area.y1 = barra.y0 - 8;
  }
  // En pantallas chicas el área libre no alcanza: se usa todo el lienzo.
  if (area.x1 - area.x0 < 160) { area.x0 = 0; area.x1 = w; }
  if (area.y1 - area.y0 < 160) { area.y0 = 0; area.y1 = h; }
  return area;
}

export default function Grafo({ datos, activos, categoriasProblema, categoriasSolucion, seleccion, resaltados, onSeleccionar, onFondo }: Props) {
  const contenedorRef = useRef<HTMLDivElement>(null);
  const estadoRef = useRef<EstadoGrafo>({ activos, categoriasProblema, categoriasSolucion, seleccion, resaltados });
  const callbacksRef = useRef({ onSeleccionar, onFondo });
  const refrescarRef = useRef<() => void>(() => {});
  const encuadrarRef = useRef<() => void>(() => {});
  const enfocarRef = useRef<(n: Nodo, ms?: number) => void>(() => {});
  const orbitandoRef = useRef(false);
  const lang = useIdioma();
  const idiomaRef = useRef<Idioma>(lang);
  // Lo que usa el montaje: no cambia al traducir los textos, así el grafo no se rearma.
  const { porId, grado, contrato: { nodos: nodosContrato, aristas } } = datos;

  // Montaje del grafo: una vez por dataset.
  useEffect(() => {
    const contenedor = contenedorRef.current;
    if (!contenedor) return;
    const nodos = nodosContrato as Punto[];
    const estado = () => estadoRef.current;
    const halos: THREE.Mesh[] = [];
    let distancia = 0;
    let desplazamiento: [number, number] = [0, 0];
    document.body.classList.toggle('modo-og', modoOg);

    // Con posición en el JSON (esfera), los nodos quedan fijos: no corre la física.
    const conPos = nodos.length > 0 && nodos.every((n) => n.pos);
    const radioEsfera = Math.max(RADIO_ESFERA_MINIMO, ...nodos.map((n) => (n.pos ? Math.hypot(...n.pos) : 0)));
    if (conPos) {
      for (const n of nodos) {
        const [x, y, z] = n.pos as [number, number, number];
        Object.assign(n, { x, y, z, fx: x, fy: y, fz: z });
      }
    }

    const idDe = (x: unknown) => (typeof x === 'object' && x !== null ? (x as Nodo).id : (x as string));
    const nodoDe = (x: unknown) => (typeof x === 'object' && x !== null ? (x as Nodo) : porId.get(x as string));
    const nodoVisible = (n: Nodo | undefined) => {
      if (!n) return false;
      const e = estado();
      if (!e.activos.has(n.tipo)) return false;
      if (n.tipo === 'Grupo' && e.categoriasProblema.size) {
        return (n.categorias_problema ?? []).some((c) => e.categoriasProblema.has(c));
      }
      if (n.tipo === 'Solucion' && e.categoriasSolucion.size) {
        return (n.categorias_solucion ?? []).some((c) => e.categoriasSolucion.has(c));
      }
      return true;
    };
    const esDeSeleccion = (a: { origen: unknown; destino: unknown }) => {
      const id = estado().seleccion?.id;
      return idDe(a.origen) === id || idDe(a.destino) === id;
    };
    const colorNodo = (n: Nodo) => {
      const e = estado();
      if (e.resaltados.size && !e.resaltados.has(n.id)) return ATENUADO;
      if (n.destacado === 'vacio') return COLOR_HALO.vacio;
      return TIPOS[n.tipo]?.color ?? '#cdd3ff';
    };
    const colorArista = (a: { origen: unknown; destino: unknown; tipo: string }) => {
      const e = estado();
      const mitiga = ARISTAS_MITIGACION.has(a.tipo);
      if (e.resaltados.size) {
        return e.seleccion && (idDe(a.origen) === e.seleccion.id || idDe(a.destino) === e.seleccion.id)
          ? (mitiga ? '#7cf5d0' : '#ffffff')
          : 'rgba(255,255,255,0.1)';
      }
      return mitiga ? 'rgba(124,245,208,0.4)' : 'rgba(255,255,255,0.22)';
    };

    // Halo de los nodos destacados (vacío, gema o cuello): un anillo que mira a la cámara.
    const halo = (n: Nodo) => {
      if (!n.destacado) return null;
      const r = Math.cbrt(tamano(n, grado.get(n.id) ?? 0)) * 4 * 1.9;
      const malla = new THREE.Mesh(
        new THREE.RingGeometry(r, r * 1.12, 48),
        new THREE.MeshBasicMaterial({ color: COLOR_HALO[n.destacado], transparent: true, opacity: 0.7, side: THREE.DoubleSide, depthWrite: false }),
      );
      malla.userData = { fase: Math.random() * Math.PI * 2, nodo: n };
      halos.push(malla);
      return malla;
    };

    const g: Grafo = crearGrafo({ rendererConfig: { antialias: true, preserveDrawingBuffer: true, alpha: false } })(contenedor)
      .backgroundColor('#1530ff')
      .showNavInfo(false)
      .nodeId('id')
      .linkSource('origen')
      .linkTarget('destino')
      .nodeRelSize(4)
      .nodeVal((n) => tamano(n as Nodo, grado.get((n as Nodo).id) ?? 0))
      .nodeColor((n) => colorNodo(n as Nodo))
      .nodeOpacity(0.95)
      .nodeResolution(movil ? 8 : 14)
      .nodeLabel((n) => `${UI[idiomaRef.current].tipos[(n as Nodo).tipo]?.[1] || (n as Nodo).tipo}: ${escapar(humanizar((n as Nodo).etiqueta))}`)
      .nodeThreeObject((n) => halo(n as Nodo) as unknown as THREE.Object3D)
      .nodeThreeObjectExtend(true)
      .nodeVisibility((n) => nodoVisible(n as Nodo))
      .linkVisibility((a) => nodoVisible(nodoDe(enlace(a).origen)) && nodoVisible(nodoDe(enlace(a).destino)))
      .linkColor((a) => colorArista(enlace(a)))
      .linkOpacity(1)
      .linkWidth((a) => (estado().seleccion && esDeSeleccion(enlace(a)) ? 1.2 : 0))
      .linkDirectionalParticles((a) =>
        !movil && !sinMovimiento && ARISTAS_MITIGACION.has(enlace(a).tipo) && (!estado().seleccion || esDeSeleccion(enlace(a))) ? 2 : 0)
      .linkDirectionalParticleWidth(1.4)
      .linkDirectionalParticleSpeed(0.004)
      .linkDirectionalParticleColor(() => '#7cf5d0')
      // Con esfera no hay layout que calcular; sin ella, el layout arranca armado como antes.
      .warmupTicks(conPos ? 0 : movil ? 80 : 160)
      .cooldownTicks(conPos ? 0 : movil ? 80 : 120)
      .onNodeClick((n) => callbacksRef.current.onSeleccionar(n as Nodo))
      .onBackgroundClick(() => callbacksRef.current.onFondo())
      .graphData({ nodes: nodos, links: aristas.map((a) => ({ ...a })) });

    g.d3Force('charge')?.strength(-28);
    g.d3Force('link')?.distance((a: { tipo: string }) => (a.tipo === 'PERTENECE_A' ? 60 : 32));

    // La rueda scrollea la página; Ctrl + rueda (o pellizcar) acerca y aleja.
    (g.controls() as unknown as { noZoom: boolean }).noZoom = true;
    const alRueda = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const cam = g.camera();
      const centro = (g.controls() as unknown as { target: THREE.Vector3 }).target;
      const v = cam.position.clone().sub(centro).multiplyScalar(Math.exp(e.deltaY * 0.002));
      if (v.length() > 40 && v.length() < 4000) cam.position.copy(centro).add(v);
    };
    contenedor.addEventListener('wheel', alRueda, { passive: false });

    // La esfera se centra en el área que no tapan los paneles, y la distancia hace que entre entera.
    const encuadrar = () => {
      const w = g.width(), h = g.height();
      const escena = contenedor.closest<HTMLElement>('.escena');
      const sel = !!estado().seleccion;
      escena?.classList.toggle('con-seleccion', sel);
      if (modoOg) {
        desplazamiento = [-0.2 * w, 0];
        return;
      }
      const area = areaLibre(escena, w, h, sel);
      const cx = (area.x0 + area.x1) / 2;
      const cy = (area.y0 + area.y1) / 2;
      // Un offset de vista positivo mueve el contenido hacia la izquierda: por eso w/2 - cx.
      desplazamiento = [w / 2 - cx, h / 2 - cy];
      const fov = (g.camera() as THREE.PerspectiveCamera).fov;
      const focal = (h / 2) / Math.tan((fov * Math.PI) / 360);
      const lado = Math.min(area.x1 - area.x0, area.y1 - area.y0);
      // Lejos de la esfera la perspectiva no la deforma: no se acerca más de 3,2 radios.
      distancia = Math.max((2 * focal * radioEsfera) / lado * 1.25, // margen para el tamaño de los nodos
 RADIO_DISTANCIA_MINIMA * radioEsfera);
      if (!sel) g.cameraPosition({ z: distancia });
    };
    // three-render-objects borra el view offset en cada actualización; se reaplica en cada cuadro.
    const aplicarDesplazamiento = () => {
      const cam = g.camera() as THREE.PerspectiveCamera;
      const w = g.width(), h = g.height();
      const [dx, dy] = desplazamiento;
      const v = cam.view;
      if (!dx && !dy) { if (v?.enabled) cam.clearViewOffset(); return; }
      if (!v?.enabled || v.offsetX !== dx || v.offsetY !== dy || v.fullWidth !== w || v.fullHeight !== h) {
        cam.setViewOffset(w, h, dx, dy, w, h);
      }
    };
    const enfocar = (n: Nodo, ms = 1100) => {
      const p = n as Punto;
      if (p.x == null || p.y == null || p.z == null) return;
      const d = 420;
      const r = 1 + d / Math.hypot(p.x, p.y, p.z || 1);
      g.cameraPosition({ x: p.x * r, y: p.y * r, z: p.z * r }, n as unknown as { x: number; y: number; z: number }, sinMovimiento ? 0 : ms);
    };
    const refrescar = () => {
      g.nodeColor(g.nodeColor()).linkColor(g.linkColor()).linkWidth(g.linkWidth())
        .linkDirectionalParticles(g.linkDirectionalParticles())
        .nodeVisibility(g.nodeVisibility()).linkVisibility(g.linkVisibility());
    };
    refrescarRef.current = refrescar;
    encuadrarRef.current = encuadrar;
    enfocarRef.current = enfocar;

    // Con un nodo ya elegido, vuelve a enfocarlo cuando el layout se asienta.
    let primeraParada = true;
    g.onEngineStop(() => {
      if (primeraParada && estado().seleccion) enfocar(estado().seleccion as Nodo, 800);
      primeraParada = false;
    });

    const ajustar = () => { g.width(contenedor.clientWidth).height(contenedor.clientHeight); encuadrar(); };
    addEventListener('resize', ajustar);
    ajustar();

    // Órbita lenta al empezar (14 s), salvo con movimiento reducido o con un nodo ya elegido.
    const pararOrbita = () => (orbitandoRef.current = false);
    contenedor.addEventListener('pointerdown', pararOrbita);
    const inicioTiempo = performance.now();
    let angulo = 0;
    const inicioOrbita = performance.now();
    let raf = 0;
    const animar = () => {
      const t = (performance.now() - inicioTiempo) / 1000;
      if (orbitandoRef.current) {
        if (performance.now() - inicioOrbita > 14000) orbitandoRef.current = false;
        else {
          angulo += 0.0016;
          g.cameraPosition({ x: distancia * Math.sin(angulo), z: distancia * Math.cos(angulo) });
        }
      }
      aplicarDesplazamiento();
      const cam = g.camera();
      const e = estado();
      for (const h of halos) {
        h.quaternion.copy(cam.quaternion);
        const nodo = h.userData.nodo as Nodo;
        h.visible = e.activos.has(nodo.tipo) && (!e.resaltados.size || e.resaltados.has(nodo.id));
        if (!sinMovimiento) {
          const s = 1 + Math.sin(t * 1.6 + h.userData.fase) * 0.08;
          h.scale.set(s, s, s);
        }
      }
      raf = requestAnimationFrame(animar);
    };
    orbitandoRef.current = !sinMovimiento && !estado().seleccion;
    raf = requestAnimationFrame(animar);

    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('resize', ajustar);
      contenedor.removeEventListener('wheel', alRueda);
      contenedor.removeEventListener('pointerdown', pararOrbita);
      (g as unknown as { _destructor?: () => void })._destructor?.();
      contenedor.replaceChildren();
    };
    // El grafo se monta una vez por dataset; el resto de los cambios van por los efectos de abajo.
  }, [porId, grado, nodosContrato, aristas]);

  // La etiqueta al pasar el mouse se arma al vuelo: alcanza con tener el idioma al día.
  useEffect(() => {
    idiomaRef.current = lang;
  }, [lang]);

  // Callbacks siempre al día, sin recrear el grafo.
  useEffect(() => {
    callbacksRef.current = { onSeleccionar, onFondo };
  }, [onSeleccionar, onFondo]);

  // Filtros, selección y resaltados: se reaplican los accesores sin recrear el grafo.
  useEffect(() => {
    estadoRef.current = { activos, categoriasProblema, categoriasSolucion, seleccion, resaltados };
    refrescarRef.current();
  }, [activos, categoriasProblema, categoriasSolucion, seleccion, resaltados]);

  // Un nodo elegido enfoca la cámara y saca la órbita; los paneles cambian, así que se reencuadra.
  useEffect(() => {
    if (seleccion) {
      orbitandoRef.current = false;
      enfocarRef.current(seleccion);
    }
    encuadrarRef.current();
  }, [seleccion]);

  return <div ref={contenedorRef} id="grafo" className="lienzo" role="img" aria-label={UI[lang].grafoAria} />;
}
