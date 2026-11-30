import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import ForceGraph3D, { type ForceGraph3DInstance } from '3d-force-graph';
import type { Datos } from '../datos/cargar';
import type { Nodo } from '../types/contrato';
import { ARISTAS_MITIGACION, COLOR_HALO, TIPOS, escapar, humanizar } from '../lib/presentacion';

type Grafo = ForceGraph3DInstance;
// El .d.ts del paquete declara un constructor, pero en ejecución es una fábrica: ForceGraph3D(config)(elemento).
type FabricaGrafo = (config: { rendererConfig: object }) => (el: HTMLElement) => Grafo;
const crearGrafo = ForceGraph3D as unknown as FabricaGrafo;
type Punto = Nodo & { x?: number; y?: number; z?: number };
// Los enlaces llevan origen y destino como ids (o como nodos, después de que el layout los reemplaza).
type Enlace = { origen: unknown; destino: unknown; tipo: string };
const enlace = (a: unknown) => a as Enlace;

const ATENUADO = 'rgba(60,70,88,0.14)'; // translúcido: el resto queda de fondo, no tapa
const movil = matchMedia('(max-width: 900px)').matches;
const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches;
const modoOg = new URLSearchParams(location.search).has('og'); // ?og: encuadre para la imagen de redes

export interface EstadoGrafo {
  activos: Set<string>;
  categorias: Set<string>;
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

export default function Grafo({ datos, activos, categorias, seleccion, resaltados, onSeleccionar, onFondo }: Props) {
  const contenedorRef = useRef<HTMLDivElement>(null);
  const estadoRef = useRef<EstadoGrafo>({ activos, categorias, seleccion, resaltados });
  const callbacksRef = useRef({ onSeleccionar, onFondo });
  const refrescarRef = useRef<() => void>(() => {});
  const encuadrarRef = useRef<() => void>(() => {});
  const enfocarRef = useRef<(n: Nodo, ms?: number) => void>(() => {});
  const orbitandoRef = useRef(false);

  // Montaje del grafo: una vez por dataset.
  useEffect(() => {
    const contenedor = contenedorRef.current;
    if (!contenedor) return;
    const { porId, grado } = datos;
    const estado = () => estadoRef.current;
    const halos: THREE.Mesh[] = [];
    let distancia = 0;
    let desplazamiento: [number, number] = [0, 0];
    document.body.classList.toggle('modo-og', modoOg);

    const idDe = (x: unknown) => (typeof x === 'object' && x !== null ? (x as Nodo).id : (x as string));
    const nodoDe = (x: unknown) => (typeof x === 'object' && x !== null ? (x as Nodo) : porId.get(x as string));
    const nodoVisible = (n: Nodo | undefined) => {
      if (!n) return false;
      const e = estado();
      if (!e.activos.has(n.tipo)) return false;
      if (!e.categorias.size || !n.categorias) return true;
      return n.categorias.some((c) => e.categorias.has(c));
    };
    const esDeSeleccion = (a: { origen: unknown; destino: unknown }) => {
      const id = estado().seleccion?.id;
      return idDe(a.origen) === id || idDe(a.destino) === id;
    };
    const colorNodo = (n: Nodo) => {
      const e = estado();
      if (e.resaltados.size && !e.resaltados.has(n.id)) return ATENUADO;
      return TIPOS[n.tipo]?.color ?? '#9aa6b8';
    };
    const colorArista = (a: { origen: unknown; destino: unknown; tipo: string }) => {
      const e = estado();
      const mitiga = ARISTAS_MITIGACION.has(a.tipo);
      if (e.resaltados.size) {
        return e.seleccion && (idDe(a.origen) === e.seleccion.id || idDe(a.destino) === e.seleccion.id)
          ? (mitiga ? '#5fd4a8' : '#c3ccda')
          : 'rgba(40,48,62,0.25)';
      }
      return mitiga ? 'rgba(95,212,168,0.35)' : 'rgba(120,135,160,0.22)';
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
      .backgroundColor('#0b0e14')
      .showNavInfo(false)
      .nodeId('id')
      .linkSource('origen')
      .linkTarget('destino')
      .nodeRelSize(4)
      .nodeVal((n) => tamano(n as Nodo, grado.get((n as Nodo).id) ?? 0))
      .nodeColor((n) => colorNodo(n as Nodo))
      .nodeOpacity(0.95)
      .nodeResolution(movil ? 8 : 14)
      .nodeLabel((n) => `${TIPOS[(n as Nodo).tipo]?.singular || (n as Nodo).tipo}: ${escapar(humanizar((n as Nodo).etiqueta))}`)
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
      .linkDirectionalParticleColor(() => '#5fd4a8')
      .warmupTicks(movil ? 80 : 160) // el layout arranca armado, sin la explosión inicial
      .cooldownTicks(movil ? 80 : 120)
      .onNodeClick((n) => callbacksRef.current.onSeleccionar(n as Nodo))
      .onBackgroundClick(() => callbacksRef.current.onFondo())
      .graphData({ nodes: datos.contrato.nodos, links: datos.contrato.aristas.map((a) => ({ ...a })) });

    g.d3Force('charge')?.strength(-28);
    g.d3Force('link')?.distance((a: { tipo: string }) => (a.tipo === 'PERTENECE_A' ? 60 : 32));
    // Distancia inicial según el tamaño real del layout, que ya viene armado por warmupTicks.
    const bb = g.getGraphBbox();
    const radio = bb ? Math.max(bb.x[1] - bb.x[0], bb.y[1] - bb.y[0], bb.z[1] - bb.z[0]) / 2 : 400;
    distancia = radio * (movil ? 5.2 : 3.6); // el layout sigue abriéndose un poco tras el warmup
    g.cameraPosition({ z: distancia });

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

    const encuadrar = () => {
      const w = g.width(), h = g.height();
      const sel = !!estado().seleccion;
      contenedor.closest('.escena')?.classList.toggle('con-seleccion', sel);
      // Celular: la hoja de detalle ocupa la parte de abajo. Escritorio: el panel derecho es más ancho que el riel.
      const dx = modoOg ? -0.2 * w : !movil && sel ? 40 : 0;
      const dy = movil ? (sel ? 0.16 * h : -0.1 * h) : 0;
      desplazamiento = [dx, dy];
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
  }, [datos]);

  // Callbacks siempre al día, sin recrear el grafo.
  useEffect(() => {
    callbacksRef.current = { onSeleccionar, onFondo };
  }, [onSeleccionar, onFondo]);

  // Filtros, selección y resaltados: se reaplican los accesores sin recrear el grafo.
  useEffect(() => {
    estadoRef.current = { activos, categorias, seleccion, resaltados };
    refrescarRef.current();
  }, [activos, categorias, seleccion, resaltados]);

  // Un nodo elegido enfoca la cámara y saca la órbita.
  useEffect(() => {
    if (seleccion) {
      orbitandoRef.current = false;
      enfocarRef.current(seleccion);
    }
    encuadrarRef.current();
  }, [seleccion]);

  return <div ref={contenedorRef} id="grafo" className="lienzo" role="img"
    aria-label="Grafo 3D de problemas, soluciones y grupos. Hay una versión en texto más abajo, en Rankings." />;
}
