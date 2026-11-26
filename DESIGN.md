---
name: Abiel
description: Portada de un equipo de software a medida en Lima. Sistema «noche y verde azulado» — marca #08857B, azul noche para las secciones oscuras, blancos y grises fríos, y un ámbar cálido solo para estados y detalles. El producto manda: computadora y celular con marco fino, plano de lotes 3D y avisos de WhatsApp que se mueven solos, también con movimiento reducido.
colors:
  marca: "#08857B"          # botones; texto blanco encima 4,51:1 (AA)
  marca-hondo: "#06756C"    # hover del botón, 5,57:1
  marca-texto: "#076E66"    # marca como texto sobre blanco 6,1:1, sobre gris 5,6:1
  marca-claro: "#E3F3F1"    # fondos de íconos, chips «ok», «En uso»
  marca-linea: "#C6E7E2"
  marca-brillo: "#3DD6C3"   # marca sobre azul noche, 10:1
  noche: "#0A1721"          # primera pantalla, casos, cierre, cabecera
  noche-2: "#102332"        # tarjetas sobre noche, barra lateral de la app
  noche-3: "#16304A"
  en-noche: "#E8F0F4"
  en-noche-2: "#ABB6BD"     # texto secundario sobre noche, 8,8:1
  blanco: "#FFFFFF"
  gris: "#F3F6F8"           # módulos y preguntas
  gris-2: "#E9EEF2"
  linea: "#DCE3E8"
  tinta: "#0E1A23"
  tinta-2: "#45535E"        # 7,3:1 sobre gris
  tinta-3: "#5E6C77"        # 5,0:1 sobre gris
  ambar: "#F4A73B"          # acento cálido: separado, por vencer, foco de detalles
  ambar-claro: "#FDF1DE"
  ambar-texto: "#8A4B00"
  rojo: "#E0524A"
  rojo-claro: "#FDE8E6"
  rojo-texto: "#B3261E"
  azul-claro: "#E6F0FA"
  azul-texto: "#1F5E99"
typography:
  fuente: "Plus Jakarta Sans 400–800 (Google Fonts), con respaldo métrico «Jakarta respaldo» sobre Arial"
  mono: "JetBrains Mono 400–600: rótulos, números de sección, montos y horas"
  h1: "clamp(2.25rem, 1.45rem + 2.4vw, 3.35rem) / 800 / -0.035em / 1.04; 2rem en celular"
  h2: "clamp(2rem, 1.35rem + 2.1vw, 3.2rem) / 800 / -0.03em / 1.1"
  cuerpo: "16px / 1.6; lead 1.0625–1.1875rem"
  rotulo: "0.8125rem mono, mayúsculas, +0.1em, raya de 22 px y número de sección en caja («— 01 SOLUCIONES POR RUBRO»)"
radius: { s: 8px, m: 12px, base: 18px, tarjetas grandes: 20–22px, botón: 12px }
---

# Abiel · sistema visual (rediseño del 2026-11-25; versión 5, con fotos de personas, del mismo día)

Reemplaza el sistema de papel crema y acento verde de WhatsApp, que Christian rechazó. Referencias elegidas por él: Doctocliq, Samsara, VelezCode y Rootstack (descartó Stripe, Linear y Sperant). La investigación está en `.impeccable/investigacion/`.

## Qué se tomó de cada referencia

- **Doctocliq:** producto en computadora + celular, bloques de beneficios con ícono en un cuadrito teñido, aire limpio y claro en las secciones de producto (Negocios, Excel y Preguntas).
- **Samsara:** mapas de flota en vivo (primera pantalla y tarjeta de transporte), titulares grandes y de peso 800.
- **VelezCode:** primera pantalla oscura con cuadrícula tenue y brillo, rótulo monoespaciado, ventana del sistema con un aviso flotante que se sale del marco, secciones numeradas.
- **Rootstack:** estructura de agencia (rubros como servicios), franja de integraciones con logos, alternancia de franjas oscuras y claras.

## Paleta y uso

- **#08857B** es la marca: botones principales (siempre con el ícono de WhatsApp de Phosphor), íconos, barras y líneas de progreso. Texto blanco encima: 4,51:1, por eso el texto del botón va en 16–17 px y peso 700.
- **Azul noche** para la primera pantalla, la tarjeta de transporte, el cierre, la cabecera y el pie. Sobre noche la marca se usa en su versión brillo (#3DD6C3).
- **Blancos y grises fríos** para todo lo claro. Nada de beige ni crema: también el plano 3D se repinta con el tema frío (variables `--p3-*` en `estilos.css`).
- **Ámbar** solo para estados («separado», «por vencer», «pendiente») y detalles. El rojo, solo para «atrasado» o «vencido». Chips de estado: `.chip.ok | .pend | .mal | .info`.
- Foco visible: contorno de 3 px en `--foco` (#076E66 en claro, #5EE6D4 en oscuro).

## Secciones (orden, v5)

Christian calificó la v4: primera pantalla 7/10, integraciones 8/10, preguntas y cierre bien; «Negocios» con pantallas sin fotos «se ve bastante IA» y aún había mucho texto. La v5 toma de sus referencias: Toast (historias con foto grande y franjas, pasos numerados en círculos), Procore (frase grande + grilla de logos; pantalla real funcionando a todo el ancho), ServiceTitan (panel que se llena fila por fila) y Jane (entrada animada, tarjeta de interfaz con etiqueta flotante sobre verde azulado oscuro, laptop en un escritorio real). A 1600×900 la página mide unas 5,7 pantallas.

1. Primera pantalla oscura (igual a la v4) con **entrada al estilo Jane**: el texto aparece, la computadora sube con un fundido, luego entran el celular y el aviso «El plano se actualizó solo». Bajada de una línea: «Cobros, citas y viajes conectados con WhatsApp y SUNAT.»
2. Integraciones al estilo Procore: «Se conecta con lo que tu negocio ya usa.» grande a la izquierda; SUNAT, Niubiz, Izipay y WhatsApp en grilla 2×2 a la derecha; las 7 funciones en una fila discreta debajo.
3. `01` Negocios que ya atendemos, al estilo de las historias de Toast: en escritorio, un panel grande con la **foto de una persona** del rubro y encima una tarjeta de nuestro sistema (miniatura viva, nombre, «En uso», una línea, «Quiero uno así»); los otros rubros son franjas angostas con su foto. Avanza solo cada 6 s con barra de progreso; clic o flechas para elegir; botón «Pausar». En celular, tarjetas que se deslizan en horizontal (scroll-snap) con puntos. Rótulo «Foto ilustrativa» en cada foto.
4. `02` Del Excel al sistema → «Tu operación en una pantalla.»: foto a todo el ancho de una laptop en un escritorio con nuestro panel **compuesto dentro de la pantalla** (la pantalla es frontal: porcentajes medidos, sin deformar). En la pantalla, la hoja de Excel pasa al sistema y la tabla de cobranzas se llena fila por fila; una etiqueta flotante dice «Antes: el Excel» / «Ahora: tu sistema». Reemplaza la sección del Excel de la v4.
5. `03` Cómo trabajamos al estilo «Data. Decision. Action.» de Toast: panel a la izquierda sobre verde azulado oscuro (chat de WhatsApp, propuesta con «Precio cerrado y por escrito», vista previa, chat de soporte) con etiqueta flotante; 4 pasos numerados en círculos a la derecha (pestañas accesibles). Avanza solo; un clic elige y detiene el avance.
6. `04` Preguntas y cierre: sin cambios.

## Componentes clave

- **Columna bajo el celular (`--res`):** cada pantalla de la computadora deja a la derecha una columna de relleno (esqueleto) que es lo único que tapa el celular. Escritorio 17 %, celular 22 %.
- **Plano 3D (`plano3d.css`, `plano3d.js`):** copia publicada del prototipo `.impeccable/mocks/plano-3d/`. Desde la v5 solo vive en la primera pantalla: se dibuja a 760 px y `app.js` lo escala con `transform`; el componente mide con `offsetWidth` para no sufrir la escala. Sin JS se ve un plano isométrico en SVG. La tarjeta de inmobiliaria usa una miniatura plana de lotes.
- **Íconos:** Phosphor 2.1.1 (MIT), en un sprite SVG dentro de `index.html`: `#i-*` regular, `#d-*` duotone, `#f-whatsapp-logo` fill.

## Movimiento

- **Para todos, también con `prefers-reduced-motion: reduce`:** la entrada de la primera pantalla como fundidos con subidas de 8–14 px, el avance solo de las historias (6 s), de los pasos (5,5 s) y de la pantalla del Excel, las filas que llegan una a una, las miniaturas de cada rubro, fundidos de entrada (desplazamiento de 10 px), pantallas de ejemplo que cambian solas cada 8 s, lotes que cambian de color con sus conteos (cada 2,6 s), avisos de WhatsApp que llegan, citas que se confirman, pagos que suben la barra del mes, unidades del mapa y la movilidad que avanzan a saltos cortos (≤ 9 px, como un GPS), luz que recorre las integraciones y el cambio hoja → panel del Excel por fundido.
- **Solo con movimiento normal:** la subida larga (60 px) e inclinación de la computadora en la entrada, el ancho de las franjas que se estira (con `reduce` cambia al instante y la foto entra con un fundido), el barrido de la pantalla del Excel, entradas con 24–26 px, giro del plano, parallax de celular y computadora en la primera pantalla, deriva de los brillos y barrido del Excel (línea que cruza y recorte del panel).
- **Nada se fija.** La v3 fijaba el Excel con ScrollTrigger (pin + pin-spacer de 1000 px con `reduce`) y ocultaba con opacidad 0 cada bloque hasta que un disparador de ScrollTrigger, calculado antes del fijado, lo mostrara; eso dejaba pantallas en blanco. En la v4 no hay pin ni ScrollTrigger fuera de la primera pantalla: las entradas usan IntersectionObserver sobre la posición real, solo ocultan lo que empieza debajo de la pantalla y tienen una red de seguridad al dejar de bajar.
- Todo se pausa fuera de pantalla y con la pestaña oculta; la rotación de la primera pantalla, las historias de negocios y la pantalla del Excel tienen botón de pausa, y los pasos se detienen al elegir uno (WCAG 2.2.2). GSAP 3.12.5 desde cdnjs, solo para el parallax de la primera pantalla y los eventos del plano; la entrada va en CSS (`animation-fill-mode: backwards`, así el parallax sigue funcionando) y sin GSAP todo queda visible.

## Reglas de contenido

Nada inventado: los nombres y cifras de las pantallas son ficticios y van marcados «Ejemplo». Desde la v5 hay fotos de Pexels de personas usando un equipo (`assets/fotos/uso-*` y `oficina-pantalla-*`, créditos en `assets/fotos/CREDITOS.md`): cada una lleva el rótulo «Foto ilustrativa» y nunca se presenta como cliente. Dominios de ejemplo imposibles: `sistema.tuempresa.ejemplo`, `pago.tuempresa.ejemplo`. Contacto solo por WhatsApp (`wa.me/51913412590?text=Hola%20Abiel%2C…`). Sin precios, plazos, RUC ni garantías concretas.
