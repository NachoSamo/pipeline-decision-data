---
name: Grafo del método
description: Un grafo 3D vivo de notas de medios sobre residuos, seguido del ensayo que explica cómo se construyó.
colors:
  fondo: "#1530ff"
  fondo-lectura: "#0a1580"
  panel: "#0f22d9"
  panel-alto: "#2a43ff"
  borde: "#5a6bff"
  borde-fuerte: "#8794ff"
  texto: "#ffffff"
  texto-2: "#cdd3ff"
  texto-3: "#b8c0ff"
  acento: "#e6ff3d"
  tinta-sobre-acento: "#1530ff"
  problema: "#ffffff"
  vacio: "#e6ff3d"
  solucion: "#7cf5d0"
  causa: "#ffc46b"
  actor: "#c9b8ff"
  categoria: "#ff9ad5"
  ubicacion: "#8fe3ff"
  arista-activa: "#ffffff"
typography:
  display:
    fontFamily: "Archivo Black, Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(28px, 3.6vw, 48px)"
    fontWeight: 400
    lineHeight: 1.05
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Archivo Black, Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(28px, 3vw, 38px)"
    fontWeight: 400
    lineHeight: 1.1
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Archivo Black, Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 400
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  lead:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 400
    lineHeight: 1.6
  body-ensayo:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.7
  body:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 500
    lineHeight: 1.35
  cifra:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "12px"
    fontWeight: 500
    fontFeature: "tnum"
rounded:
  fino: "3px"
  fila: "6px"
  panel: "8px"
  pastilla: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  seccion: "112px"
components:
  boton:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.texto}"
    typography: "{typography.label}"
    rounded: "{rounded.panel}"
    padding: "8px 14px"
  boton-hover:
    backgroundColor: "{colors.panel-alto}"
  boton-primario:
    backgroundColor: "{colors.acento}"
    textColor: "{colors.tinta-sobre-acento}"
    typography: "{typography.label}"
    rounded: "{rounded.panel}"
    padding: "8px 14px"
  boton-primario-hover:
    backgroundColor: "color-mix(in srgb, {colors.acento} 80%, white)"
  boton-primario-activo:
    backgroundColor: "{colors.panel-alto}"
    textColor: "{colors.acento}"
  panel-detalle:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.texto}"
    rounded: "{rounded.panel}"
    padding: "18px 18px 14px"
    width: "340px"
  fila-lista:
    textColor: "{colors.texto}"
    rounded: "{rounded.fila}"
    padding: "6px 8px"
  fila-lista-hover:
    backgroundColor: "{colors.panel-alto}"
---

# Design System: Grafo del método

## Overview

**Creative North Star: "Señal"**

Un campo de azul eléctrico donde los datos brillan en blanco, aqua y lima. Es la estética del carrusel de LinkedIn ([`linkedin/carrusel.html`](../linkedin/carrusel.html), tema `senal`), para que el post y la web se vean iguales. El grafo ocupa todo el primer viewport y la interfaz flota encima en paneles de línea fina, sin peso propio: el color pertenece a los nodos, no a los controles. Debajo, el ensayo de método se lee como una columna tranquila de 68 caracteres, con las cifras en mono tabular para que se puedan comparar de un vistazo.

La densidad es de herramienta: textos de 12 a 14 px en la interfaz, filas de 6 a 8 px de relleno, paneles de 8 px de radio. El ensayo cambia de registro: cuerpo de 17 px con interlineado 1,7 y aire vertical generoso entre secciones. El movimiento es de salida suave, la misma curva en todo, y se apaga con movimiento reducido.

Es el estándar de la categoría ejecutado sin ironía: grafo con terminación de Obsidian, ensayo con terminación de The Pudding.

**Key Characteristics:**
- Azul eléctrico (#1530ff) en la escena del grafo, la cabecera y el lienzo 3D; azul noche (#0a1580) en las páginas de lectura y el pie.
- Seis tonos de nodo por tipo; los controles son neutros.
- Paneles de 1 px a 8 px de radio, translúcidos sobre el grafo.
- Archivo Black en titulares, Archivo en el texto y JetBrains Mono solo para cifras e identificadores.
- Una sola curva de salida para todas las transiciones.

## Colors

Azules saturados de fondo, blanco para el texto y una paleta categórica clara que se lee sobre azul. Un solo acento lima para la interacción y los vacíos.

### Primary
- **Lima Acento** (acento) y **Lima Vacío** (vacio), el mismo #e6ff3d: enlaces, aro de foco, selección de texto (al 45 %), el único botón primario ("Recorrer vacíos") y los vacíos (nodo, aro y conteo). Sobre lima, el texto va en **Tinta sobre Acento** (#1530ff).
- **Blanco Problema** (problema): nodos de problema y grupos de problemas.

### Secondary
- **Aqua Solución** (solucion): nodos de solución, gemas ocultas, aristas MITIGA_POTENCIALMENTE y sus partículas, y la pastilla "vigente".

### Tertiary
- **Ámbar Causa** (causa): causas raíz, cuellos de botella, la pastilla "no vigente" y el rombo de cada límite.
- **Lavanda Actor** (actor): nodos de actor y relleno por defecto de las barras del embudo.
- **Rosa Categoría** (categoria): nodos de categoría.
- **Celeste Ubicación** (ubicacion): nodos de ubicación.

### Neutral
- **Azul Señal** (fondo): escena del grafo, cabecera, lienzo 3D y viñetas de la escena.
- **Azul Noche** (fondo-lectura): página, ensayo (Método y Rankings) y pie.
- **Panel** (panel) y **Panel Alto** (panel-alto): superficies de controles, y hover de filas y desplegables.
- **Borde** (borde): todas las líneas de 1 px; **Borde Fuerte** (borde-fuerte) al pasar sobre campos y botones.
- **Texto** (texto), **Texto 2** (texto-2, también la prosa del ensayo) y **Texto 3** (texto-3): de mayor a menor jerarquía. Texto 3 es el mínimo para leyendas, conteos y placeholders.
- **Arista Activa** (arista-activa): aristas de la selección que no son de mitigación.

### Named Rules
**The Color Es Dato Rule.** Los seis tonos de tipo solo identifican tipos de nodo y sus métricas (vacío lima, gema aqua, cuello ámbar). Un control nunca toma un tono de tipo para decorar; el lima de los controles es el acento, que coincide a propósito con el de los vacíos.

**The Mismo Hex Rule.** Los colores de tipo son idénticos en `src/styles.css`, `src/lib/presentacion.ts` y el tema `senal` de `linkedin/carrusel.html`. Un tono nuevo se agrega en los dos lados a la vez.

**The Atenuado Translúcido Rule.** Con una selección, el resto de los nodos pasa a blanco translúcido (rgba(255,255,255,0.12)) y las aristas ajenas a rgba(255,255,255,0.1): quedan de fondo sin tapar lo resaltado.

## Typography

**Display Font:** Archivo Black (con Archivo, ui-sans-serif, system-ui)
**Body Font:** Archivo (con ui-sans-serif, system-ui)
**Label/Mono Font:** JetBrains Mono (con ui-monospace), solo cifras e identificadores

**Character:** Titulares pesados y compactos en Archivo Black, que tiene un solo peso (400); el texto, en Archivo, de la misma familia.

### Hierarchy
- **Display** (Archivo Black 400, clamp(28px, 3.6vw, 48px), 1.05, -0.01em): el titular del grafo. En el celular, 28 px fijos. La segunda parte va en Texto 2.
- **Headline** (Archivo Black 400, clamp(28px, 3vw, 38px), 1.1, -0.01em): títulos de sección del ensayo.
- **Title** (19 a 20 px, 1.25, -0.01em): título del panel de detalle en Archivo Black 400; subtítulos del ensayo en Archivo 600.
- **Lead** (400, 20px, 1.6): el párrafo de entrada del ensayo.
- **Body ensayo** (400, 17px, 1.7, máximo 68ch): párrafos del método, en Texto 2.
- **Body** (400, 16px, 1.6): base de la página; la bajada usa 15 px y máximo 52ch.
- **Label** (500, 12 a 13px): botones, filtros, leyenda, pastillas y subtítulos del panel. Sin mayúsculas forzadas ni tracking abierto.
- **Cifra** (JetBrains Mono 400 a 500, 12 a 15px, tabular-nums): conteos de filtros, valores de rankings, cifras del embudo y el contador del recorrido.

### Named Rules
**The Mono Es Número Rule.** JetBrains Mono aparece solo en cifras, identificadores de versión y contadores, siempre con números tabulares. Nunca en titulares ni en prosa.

## Layout

La escena del grafo ocupa 100svh (mínimo 560px). El lienzo 3D va de borde a borde, detrás; encima, una grilla de tres columnas (280px, 1fr, 340px) y tres filas: titular y dataset arriba, riel de filtros y panel de detalle al medio, leyenda y acciones abajo. El relleno es de 24px y el gap de 16px. La columna central queda libre para el grafo, y los contenedores dejan pasar el puntero salvo en sus hijos.

Dos viñetas en degradado de Azul Señal (220px arriba, 120px abajo, al 85 %) garantizan la lectura del texto sobre el grafo.

**Columna de vacíos.** En escritorio la columna derecha (360px) va de la cabecera al borde inferior. Sin selección lista los vacíos: número en mono, título breve en 15px 500 y demanda/oferta en mono 11,5px. Con selección muestra el detalle, con «Vacíos» y anterior/siguiente arriba.

**Encuadre en el área libre.** La esfera se centra en el espacio que no tapan riel, título, barra y columna de vacíos, y la cámara se aleja hasta que entra entera (mínimo 3,2 radios, para que no se deforme). El view offset se reaplica en cada cuadro porque la librería lo borra.

**Celular (900px o menos).** Una columna, en orden dataset, titular, riel, recorrido y barra; relleno de 16px y gap de 12px. La escena baja a 86svh (mínimo 620px) para que asome el ensayo y se pueda scrollear, ya que arrastrar sobre el grafo lo gira. La viñeta superior se vuelve opaca hasta 230px. Los filtros se ocultan; el recorrido de vacíos queda a la derecha, sobre la barra. Con una selección, titular, riel y leyenda se ocultan y el detalle sube como hoja encima del recorrido. El grafo usa menos resolución por nodo y no muestra partículas.

**Ensayo.** Columna de 68ch centrada, relleno de 96px arriba y 64px abajo, 112px entre secciones (64px y 80px en el celular). Los rankings se abren a 1120px en tantas columnas como rankings (mínimo 300px cada una) con gap de 40px; el valor va debajo del título. Pasan a una columna en el celular.

**Ritmo.** Pasos de 4, 8, 12, 16 y 24px en la interfaz; 56px antes de cada subtítulo del ensayo.

## Elevation & Depth

Híbrido: la profundidad principal es la del propio espacio 3D y la translucidez de los paneles sobre él. Las superficies de interfaz son planas, con borde de 1px. Solo dos piezas flotantes llevan sombra difusa: el desplegable del buscador y el panel de detalle.

### Shadow Vocabulary
- **Panel flotante** (`box-shadow: 0 16px 40px rgb(5 10 80 / 0.45)`): panel de detalle sobre el grafo.

### Named Rules
**The Plano Salvo Que Flote Rule.** Botones, campos, filtros y tarjetas de límites no llevan sombra. La sombra queda para lo que se superpone al grafo y puede taparlo.

## Shapes

Rectángulos de esquina suave y líneas finas. Paneles, campos, botones y tarjetas a 8px; filas internas, tooltips y la marca del detalle a 6px; las barras del embudo a 3px; las pastillas de estado a 999px. Los puntos de tipo son círculos de 8px; un filtro apagado deja solo el contorno de 1,5px. Los destacados del grafo son aros finos (grosor del 12 % del radio, al 70 % de opacidad) que miran a la cámara y respiran ±8 %. Los íconos son SVG de trazo 1,6px a 16px.

## Components

### Buttons
Neutros y discretos; solo uno lleva color.
- **Shape:** esquina suave (8px), borde de 1px en Borde.
- **Por defecto:** fondo Panel, texto Texto, label 13px 500, relleno 8px 14px. Al pasar, Panel Alto y Borde Fuerte, transición de 0,2s.
- **Primario:** fondo y borde Lima Acento, texto Tinta sobre Acento; al pasar, lima con 20 % de blanco. Activo (aria-pressed): fondo Panel Alto, texto lima y borde lima al 50 %.
- **Ícono:** 30 a 32px cuadrados; el de cerrar no tiene borde y toma Panel Alto al pasar.
- **Focus:** contorno de 2px en Lima Acento con 2px de separación.


### Cards / Containers
- **Corner Style:** 8px.
- **Background:** Panel al 88 % (filtros) o al 94 % (detalle) sobre el grafo; Panel sólido en el ensayo y en la hoja del celular.
- **Shadow Strategy:** ver Elevation & Depth.
- **Border:** 1px en Borde.
- **Internal Padding:** 18px en el detalle; 14px 16px en las tarjetas de límites, con un rombo ámbar de contorno a la izquierda.

### Inputs / Fields
- **Style:** fondo Panel, borde de 1px, radio 8px, 13 a 14px. El selector lleva una flecha SVG en Texto 2.
- **Focus:** contorno de 2px en Lima Acento. Al pasar, Borde Fuerte.

### Navigation
- **Riel de filtros:** filas de 7px 8px y radio 6px, con punto de color, nombre y conteo en mono. Apagado: texto en Texto 3 y punto hueco.
- **Listas de vecinos:** filas de 13px con punto de tipo y relación en 11px Texto 3 alineada a la derecha.
- **Enlace "Cómo lo hicimos":** 14px 500 en Texto, pasa a Lima al hacer hover; la flecha baja 2px con la curva de salida.

### Panel de detalle
Se desliza desde la derecha (translateX del 100 % + 32px) en 0,45s con la curva de salida, y la opacidad en 0,3s. En el celular sube desde abajo como hoja entre 12px de los bordes, sobre la barra, con alto máximo de 38svh.

### Grafo
Fondo Azul Señal, nodos al 95 % de opacidad (los vacíos, en lima), tamaño según grado. Las aristas en reposo van en blanco al 22 % (MITIGA en aqua al 40 %). Al seleccionar, la cámara vuela al nodo en 1,1s, los vecinos quedan con color, el resto se atenúa translúcido y las aristas propias toman 1,2px de ancho. En escritorio, dos partículas aqua recorren cada arista MITIGA. Al entrar, la cámara orbita hasta 14s y se detiene al primer toque. Con movimiento reducido no hay órbita, ni partículas, ni respiración de aros, y el vuelo es instantáneo.

### Embudo
Filas de etapa y cifra mono tabular sobre una pista de 10px en Panel, a 3px de radio. El relleno crece en 1,2s con la curva de salida al entrar en vista. Las dos últimas etapas van en Aqua y el resto en Lavanda.

### Rankings
Listas numeradas con contador mono en Texto 3, filas separadas por líneas de 1px, valor mono en Texto 2. Hover en Panel.

## Do's and Don'ts

### Do:
- **Do** usar una sola curva para todo el movimiento: cubic-bezier(0.16, 1, 0.3, 1).
- **Do** mantener los colores de tipo idénticos en styles.css, presentacion.ts y el carrusel.
- **Do** poner toda cifra en JetBrains Mono con números tabulares.
- **Do** dibujar los paneles sobre el grafo con 1px de Borde, 8px de radio y fondo Panel translúcido.
- **Do** marcar los destacados con aros finos que miran a la cámara, en el color de su métrica.
- **Do** atenuar lo no seleccionado con translucidez, no con un gris opaco.
- **Do** correr el centro de la cámara con view offset para que lo enfocado no quede detrás de un panel.
- **Do** desactivar órbita, partículas y respiración con prefers-reduced-motion.

### Don't:
- **Don't** usar un tono de tipo de nodo para decorar controles, fondos o titulares.
- **Don't** agregar sombras a botones, campos o tarjetas planas.
- **Don't** usar JetBrains Mono en prosa o titulares.
- **Don't** bajar de Texto 3 (#b8c0ff) para texto legible sobre Azul Señal.
- **Don't** forzar mayúsculas ni tracking abierto en labels.
