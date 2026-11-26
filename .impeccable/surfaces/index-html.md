---
version: 5
slug: "index-html"
primary_target: "index.html"
related_targets: ["estilos.css", "app.js", "datos.js", "plano3d.css", "plano3d.js"]
---

# Portada Abiel (index.html)

Modo: Persuade. Visitante: dueño o gerente de un negocio ya constituido en Lima (inmobiliaria, clínica, transporte, movilidad escolar, colegio), muchas veces desde el celular. Acción: escribir por WhatsApp para la primera conversación, que es gratis. Prueba: los cinco tipos de negocio que ya atendemos, cada uno con su pantalla y la marca «En uso».

Versión 5 del 2026-11-25. Christian aprobó de la v4 la primera pantalla (7/10), las integraciones (8/10), las preguntas y el cierre; rechazó «Negocios» con pantallas sin fotos («se ve bastante IA») y aún veía mucho texto. El sistema visual está en `DESIGN.md`; la v4 quedó copiada en el scratchpad de la sesión.

## Contrato

- **Dirección:** «noche y verde azulado», ahora con fotos de personas usando un equipo. Referencias de Christian: Toast, Procore, ServiceTitan, Jane y Alegra (sin copiar). Nada de scroll fijado ni secuestrado.
- **Orden:** primera pantalla (entrada animada al estilo Jane) → integraciones (frase + grilla de logos, al estilo Procore) → 01 negocios (historias con foto, al estilo Toast) → 02 «Tu operación en una pantalla» (laptop real con nuestro panel dentro; absorbe «Del Excel al sistema») → 03 cómo trabajamos (panel + 4 pasos en círculos) → 04 preguntas → cierre → pie.
- **Negocios:** escritorio, panel grande con foto + tarjeta de nuestro sistema (miniatura viva, «En uso», una línea, «Quiero uno así») y franjas angostas; avanza cada 6 s con barra, clic o flechas, botón «Pausar». Celular: tarjetas en scroll-snap horizontal que avanzan solas hasta que la persona toca la fila.
- **Pantalla compuesta:** `oficina-pantalla-*.webp` es frontal; el panel va con porcentajes (39,0 / 20,4 / 40,9 / 45,7 %) y escala con `cqi`. La hoja de Excel pasa al sistema (barrido; con `reduce`, fundido) y la tabla se llena fila por fila.
- **Movimiento para todos:** con `reduce` siguen fundidos, avance solo, filas que llegan, miniaturas y avisos; se quitan el parallax, las subidas largas, la inclinación de la computadora, el ancho que se estira en las franjas y el barrido. Sin JS todo el contenido queda visible (las historias pasan a tarjetas deslizables).
- **Alto:** 5,7 pantallas a 1600×900 (5125 px); 5,5 a 1870×950; 6,4 a 390×844.
- **Accesibilidad:** contraste AA, foco visible, objetivos de 44 px, franjas con `aria-expanded`, pasos como pestañas (flechas, Inicio, Fin), avance que se pausa con el foco dentro.
- **SEO:** sin cambios (title, description, Open Graph, JSON-LD `ProfessionalService` y `FAQPage`). `og.jpg` no cambia: oculta la bajada y lo demás de la primera pantalla es igual.

## Reglas de contenido

- Nada inventado: ni cifras reales, ni resultados, ni testimonios, ni clientes, ni logos de clientes. Nombres y cifras de las pantallas son ficticios y van marcados «Ejemplo».
- No publicar «el código es tuyo», NDA, plazos, RUC ni garantías concretas. Sin precios.
- Dominios de ejemplo que no pueden existir: `sistema.tuempresa.ejemplo`, `pago.tuempresa.ejemplo`.
- Contacto solo por WhatsApp (+51 913 412 590), mensajes que empiezan «Hola Abiel, …».
- Logos de SUNAT, Niubiz, Izipay y WhatsApp solo para decir con qué se integra (`assets/integraciones/FUENTES.md`).
- Fotos de Pexels (`assets/fotos/CREDITOS.md`): personas usando un equipo, con el rótulo «Foto ilustrativa»; nunca se presentan como clientes.

## Verificación del 2026-11-25 (v5)

Scroll real (mouse.wheel de 200 px) a 1870×950 con `reduce`, 1600×900 con movimiento y 390×844 con `reduce`, comprobando en cada paso que haya texto o imagen visibles (opacidad > 0,1): ninguna pantalla vacía. Consola sin errores, CLS ≤ 0,0004, sin scroll horizontal entre 360 y 1920 px. Las historias avanzan solas (0→1→2→3→4 cada 6 s; en celular la fila se desliza sola), clic y flechas eligen; los pasos avanzan solos y se detienen al elegir uno; la pantalla compuesta calza con el marco de la laptop. Sin JS, todo el contenido visible.
