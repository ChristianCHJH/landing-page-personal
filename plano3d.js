/*
  Plano de lotes en 3D — prototipo independiente con datos de ejemplo.
  HTML + CSS 3D (perspective, rotateX/rotateZ, caras laterales). GSAP 3.12.5 es opcional:
  sin GSAP el plano se ve completo y quieto.

  Uso: <figure class="plano3d" data-tema="claro|oscuro"></figure> y cargar este archivo.
  Movimiento para todos: con prefers-reduced-motion: reduce siguen los cambios de color,
  los fundidos y los conteos; se quitan el giro de cámara y los desplazamientos grandes.
*/
(function () {
  'use strict';

  /* ---------- Datos de ejemplo (urbanización ficticia) ---------- */
  var W = 830, H = 440;          // tamaño del terreno en px de plano (1 m = 3,2 px)
  var PX_M = 3.2, VEREDA = 5, ALTO = 8, GROSOR = 16;
  var PROYECTO = 'Los Álamos (ejemplo)';

  // Lotes angostos y profundos, en dos filas espalda con espalda (como el plano real)
  var MANZANAS = [
    { id: 'A', cx: 156, cy: 110, rot: 0,  cols: 8, frente: 25.6, fondo: 57.6 },
    { id: 'B', cx: 405, cy: 110, rot: 0,  cols: 7, frente: 25.6, fondo: 57.6 },
    { id: 'C', cx: 156, cy: 280, rot: 0,  cols: 8, frente: 25.6, fondo: 57.6 },
    { id: 'D', cx: 628, cy: 190, rot: 76, cols: 6, frente: 28.8, fondo: 57.6 }
  ];
  var PARQUE = { cx: 405, cy: 280, ancho: 179.2, fondo: 115.2 };
  var ARBOLES = [[334, 240, 1], [370, 316, .85], [410, 236, 1.1], [452, 312, .95], [481, 244, .8], [392, 274, .7], [331, 318, .75], [470, 280, .9]];
  var CONTEO_INICIAL = { vendido: 22, separado: 14 }; // el resto, libres

  var NOMBRES = { libre: 'Libre', separado: 'Separado', vendido: 'Vendido' };
  var EVENTOS = {
    ls: { de: 'libre', a: 'separado', texto: 'Separación registrada' },
    sv: { de: 'separado', a: 'vendido', texto: 'Venta firmada' },
    sl: { de: 'separado', a: 'libre', texto: 'Separación vencida, vuelve a estar libre' },
    vl: { de: 'vendido', a: 'libre', texto: 'Lote liberado, vuelve a estar libre' }
  };
  // Ciclo balanceado: al terminar, los conteos vuelven a su valor inicial.
  var SECUENCIA = ['ls', 'sv', 'ls', 'sl', 'ls', 'vl', 'sl'];
  var INTERVALO = 2.6; // segundos entre cambios

  // Cámara: horizontal para escenas anchas; girada para escenas casi cuadradas (celular).
  var CAMARAS = {
    ancha:    { cx: 52, cz: -18, ax: 2, az: 5, periodoX: 15, periodoZ: 23 },
    vertical: { cx: 46, cz: -80, ax: 2, az: 4, periodoX: 15, periodoZ: 23 }
  };

  /* ---------- Utilidades ---------- */
  function azar(semilla) { // mulberry32, para que el plano sea siempre el mismo
    return function () {
      semilla |= 0; semilla = semilla + 0x6D2B79F5 | 0;
      var t = Math.imul(semilla ^ semilla >>> 15, 1 | semilla);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function el(tag, clase, padre) {
    var n = document.createElement(tag);
    if (clase) n.className = clase;
    if (padre) padre.appendChild(n);
    return n;
  }
  function rad(g) { return g * Math.PI / 180; }
  function lados(giro) { // caras laterales que miran a la cámara
    var t = rad(giro);
    return ['lado-' + (Math.cos(t) >= 0 ? 's' : 'n'), 'lado-' + (Math.sin(t) >= 0 ? 'e' : 'o')];
  }
  function ponerLados(nodo, giro) {
    nodo.classList.remove('lado-s', 'lado-n', 'lado-e', 'lado-o');
    nodo.classList.add.apply(nodo.classList, lados(giro));
  }
  var cuenta = 0;

  /* ---------- Suelo (SVG plano sobre la losa) ---------- */
  function sueloSVG(id) {
    return '' +
      '<svg class="p3-suelo" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" aria-hidden="true">' +
      '<defs><pattern id="' + id + '" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.05" class="p3-punto"/></pattern></defs>' +
      '<rect class="p3-terreno" width="' + W + '" height="' + H + '"/>' +
      '<polygon class="p3-urb" points="22,24 676,24 761,366 66,366 22,322"/>' +
      '<polygon class="p3-verde" points="676,24 699,18 784,360 761,366"/>' +
      '<polygon fill="url(#' + id + ')" points="676,24 699,18 784,360 761,366"/>' +
      '<rect class="p3-avenida" x="0" y="384" width="' + W + '" height="38"/>' +
      '<line class="p3-eje" x1="0" y1="403" x2="' + W + '" y2="403"/>' +
      '<polygon class="p3-limite" points="22,24 676,24 761,366 66,366 22,322"/>' +
      '<g class="p3-calle">' +
        '<text x="405" y="39.5">CALLE LAS ACACIAS</text>' +
        '<text x="156" y="198.5">CALLE LOS CEDROS</text>' +
        '<text data-pos="290.5 110" data-giro="-90" data-giro-v="90" transform="translate(290.5 110) rotate(-90)">JR. LAS MAGNOLIAS</text>' +
        '<text transform="translate(527 150) rotate(76)">CALLE LOS PINOS</text>' +
        '<text x="200" y="406.5">AVENIDA PRINCIPAL</text>' +
        '<text x="600" y="406.5">AVENIDA PRINCIPAL</text>' +
      '</g>' +
      '<text class="p3-verde-txt" transform="translate(731 192) rotate(76)">ÁREA VERDE</text>' +
      '</svg>';
  }

  /* ---------- Componente ---------- */
  function Plano3D(raiz) {
    this.raiz = raiz;
    this.reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.visible = false;
    this.paso = 0;
    this.recientes = [];
    this.cam = { cx: CAMARAS.ancha.cx, cz: CAMARAS.ancha.cz };
    this.preset = CAMARAS.ancha;
    this.t = 0;
    this.construir();
    this.ajustar();
    this.camara();
    this.observar();
  }

  Plano3D.prototype.construir = function () {
    var r = this.raiz, self = this, n = ++cuenta;
    r.innerHTML = '';
    r.classList.add('plano3d');

    var cab = el('header', 'p3-cab', r);
    cab.innerHTML =
      '<div><p class="p3-titulo">' + PROYECTO + '</p>' +
      '<p class="p3-sub">Plano de lotes · 4 manzanas · <span data-total></span> lotes</p></div>' +
      '<span class="p3-ejemplo">Datos de ejemplo</span>';

    var escena = this.escena = el('div', 'p3-escena', r);
    escena.setAttribute('role', 'img');
    escena.setAttribute('aria-label', 'Plano 3D de ejemplo de la urbanización ' + PROYECTO + ': cuatro manzanas, un parque y lotes coloreados por estado de venta que cambian en vivo.');

    var mundo = this.mundo = el('div', 'p3-mundo', escena);
    mundo.style.width = W + 'px';
    mundo.style.height = H + 'px';
    mundo.style.marginLeft = (-W / 2) + 'px';
    mundo.style.marginTop = (-H / 2) + 'px';
    el('div', 'p3-sombra', mundo);
    mundo.insertAdjacentHTML('beforeend', sueloSVG('p3-puntos-' + n));

    // Parque con árboles
    var pq = this.parque = el('div', 'p3-parque', mundo);
    pq.style.cssText = 'left:' + (PARQUE.cx - PARQUE.ancho / 2 - VEREDA) + 'px;top:' + (PARQUE.cy - PARQUE.fondo / 2 - VEREDA) + 'px;width:' + (PARQUE.ancho + 2 * VEREDA) + 'px;height:' + (PARQUE.fondo + 2 * VEREDA) + 'px';
    pq.innerHTML = '<span class="p3-parque-txt">Parque</span>';
    this.billboards = [];
    ARBOLES.forEach(function (a) {
      var b = el('div', 'p3-arbol p3-bb', mundo);
      b.style.left = a[0] + 'px'; b.style.top = a[1] + 'px';
      b.style.setProperty('--t', a[2]);
    });

    // Manzanas y lotes
    var azarIni = azar(20261125), lotes = this.lotes = [];
    this.mzNodos = [];
    MANZANAS.forEach(function (m) {
      var ancho = m.cols * m.frente, fondo = 2 * m.fondo;
      var mz = el('div', 'p3-mz', mundo);
      mz.style.cssText = 'left:' + (m.cx - ancho / 2 - VEREDA) + 'px;top:' + (m.cy - fondo / 2 - VEREDA) + 'px;width:' + (ancho + 2 * VEREDA) + 'px;height:' + (fondo + 2 * VEREDA) + 'px;--rot:' + m.rot + 'deg';
      self.mzNodos.push({ nodo: mz, rot: m.rot });
      for (var fila = 0; fila < 2; fila++) {
        for (var c = 0; c < m.cols; c++) {
          var num = fila === 0 ? c + 1 : 2 * m.cols - c;
          var lote = el('div', 'p3-lote', mz);
          lote.style.cssText = 'left:' + (VEREDA + c * m.frente) + 'px;top:' + (VEREDA + fila * m.fondo) + 'px;width:' + m.frente + 'px;height:' + m.fondo + 'px';
          // centro del lote en coordenadas del mundo (para el marcador)
          var lx = (c + .5) * m.frente - ancho / 2, ly = (fila + .5) * m.fondo - m.fondo;
          var t = rad(m.rot);
          lotes.push({
            nodo: lote, mz: m.id, codigo: m.id + '-' + (num < 10 ? '0' : '') + num,
            frente: Math.round(m.frente / PX_M), fondo: Math.round(m.fondo / PX_M),
            x: m.cx + lx * Math.cos(t) - ly * Math.sin(t), y: m.cy + lx * Math.sin(t) + ly * Math.cos(t),
            estado: 'libre'
          });
        }
      }
      var et = el('div', 'p3-et p3-bb', mundo);
      et.textContent = 'Mz ' + m.id;
      et.style.left = m.cx + 'px'; et.style.top = m.cy + 'px';
    });

    // Estados iniciales: misma mezcla siempre (semilla fija)
    var orden = lotes.slice().sort(function () { return azarIni() - .5; });
    orden.forEach(function (l, i) {
      l.estado = i < CONTEO_INICIAL.vendido ? 'vendido' : i < CONTEO_INICIAL.vendido + CONTEO_INICIAL.separado ? 'separado' : 'libre';
      l.nodo.dataset.estado = l.estado;
    });
    this.azar = azar(77);

    // Marcador del lote activo
    var pin = this.pin = el('div', 'p3-pin p3-bb', mundo);
    pin.innerHTML = '<span></span>';

    // Brújula
    var br = el('div', 'p3-brujula', escena);
    br.setAttribute('aria-hidden', 'true');
    br.innerHTML = '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17"/><path class="p3-aguja" d="M20 7 L24 20 L16 20 Z"/><path class="p3-aguja-s" d="M20 33 L24 20 L16 20 Z"/><text x="20" y="2.5">N</text></svg>';

    // Leyenda y ficha
    var pie = el('div', 'p3-pie', r);
    var ley = this.leyenda = el('div', 'p3-leyenda', pie);
    ley.innerHTML = '<p class="p3-pie-tit">Leyenda</p><ul>' +
      ['libre', 'separado', 'vendido'].map(function (e) {
        return '<li data-estado="' + e + '"><i class="p3-muestra"></i><span>' + NOMBRES[e] + '</span><b><span data-n="' + e + '"></span> lotes</b></li>';
      }).join('') + '</ul>';
    var ficha = el('div', 'p3-ficha', pie);
    ficha.innerHTML = '<p class="p3-pie-tit">Último movimiento</p><div class="p3-ficha-cuerpo"></div>';
    this.fichaCuerpo = ficha.querySelector('.p3-ficha-cuerpo');

    r.querySelector('[data-total]').textContent = lotes.length;
    this.contar(false);
    var primero = lotes.filter(function (l) { return l.mz === 'B' && l.estado === 'vendido'; })[0] || lotes[0];
    this.activar(primero, null, true);
  };

  Plano3D.prototype.contar = function (marcar) {
    var c = { libre: 0, separado: 0, vendido: 0 }, ley = this.leyenda;
    this.lotes.forEach(function (l) { c[l.estado]++; });
    Object.keys(c).forEach(function (e) {
      var span = ley.querySelector('[data-n="' + e + '"]');
      if (span.textContent === String(c[e])) return;
      span.textContent = c[e];
      if (marcar && window.gsap) {
        var li = span.closest('li');
        gsap.fromTo(li, { '--flash': 1 }, { '--flash': 0, duration: 1.4, ease: 'power2.out' });
        gsap.fromTo(span, { opacity: .25 }, { opacity: 1, duration: .45, ease: 'power1.out' });
      }
    });
  };

  Plano3D.prototype.fichaHTML = function (l, ev) {
    var area = l.frente * l.fondo;
    return '<p class="p3-ficha-lote">Lote ' + l.codigo + ' <span class="p3-chip" data-estado="' + l.estado + '">' + NOMBRES[l.estado] + '</span></p>' +
      '<p class="p3-ficha-dato">Mz ' + l.mz + ' · ' + area + ' m² · ' + l.frente + ' × ' + l.fondo + ' m</p>' +
      '<p class="p3-ficha-evento">' + (ev ? ev.texto : 'Estado actual del lote') + ' <span>· ' + (ev ? 'hace un momento' : 'hoy') + '</span></p>';
  };

  // Lleva el marcador y la ficha al lote. ev = evento (o null al iniciar).
  Plano3D.prototype.activar = function (l, ev, inmediato) {
    var self = this, pin = this.pin, cuerpo = this.fichaCuerpo, red = this.reducido.matches;
    if (this.activo) this.activo.nodo.classList.remove('es-activo');
    this.activo = l;
    l.nodo.classList.add('es-activo');
    var poner = function () {
      pin.style.left = l.x + 'px'; pin.style.top = l.y + 'px';
      pin.firstChild.textContent = l.codigo;
    };
    if (inmediato || !window.gsap) {
      poner(); cuerpo.innerHTML = this.fichaHTML(l, ev);
      return;
    }
    gsap.to(pin, { opacity: 0, duration: .18, ease: 'power1.in', onComplete: function () {
      poner();
      gsap.fromTo(pin, { opacity: 0, '--caida': red ? 0 : 14 }, { opacity: 1, '--caida': 0, duration: .5, ease: 'power2.out' });
    } });
    gsap.to(cuerpo, { opacity: 0, y: red ? 0 : -4, duration: .22, ease: 'power1.in', onComplete: function () {
      cuerpo.innerHTML = self.fichaHTML(l, ev);
      gsap.fromTo(cuerpo, { opacity: 0, y: red ? 0 : 6 }, { opacity: 1, y: 0, duration: .4, ease: 'power2.out' });
    } });
  };

  Plano3D.prototype.evento = function () {
    var self = this, clave = SECUENCIA[this.paso % SECUENCIA.length], ev = EVENTOS[clave];
    this.paso++;
    var candidatos = this.lotes.filter(function (l) { return l.estado === ev.de && self.recientes.indexOf(l) < 0; });
    if (!candidatos.length) candidatos = this.lotes.filter(function (l) { return l.estado === ev.de; });
    if (candidatos.length) {
      var l = candidatos[Math.floor(this.azar() * candidatos.length)];
      this.recientes.push(l); if (this.recientes.length > 8) this.recientes.shift();
      var red = this.reducido.matches;
      // levantar el bloque, cambiar el color y asentarlo
      gsap.timeline()
        .to(l.nodo, { '--alto': red ? ALTO + 3 : ALTO + 14, duration: .42, ease: 'power2.out' })
        .add(function () { l.estado = ev.a; l.nodo.dataset.estado = ev.a; self.contar(true); }, .12)
        .to(l.nodo, { '--alto': ALTO, duration: .7, ease: 'power2.inOut' }, '+=.6');
      this.activar(l, ev, false);
    }
    this.llamada = gsap.delayedCall(INTERVALO, this.evento.bind(this));
    if (!this.corriendo()) this.llamada.pause();
  };

  /* ---------- Cámara y encuadre ---------- */
  Plano3D.prototype.camara = function () {
    var s = this.raiz.style;
    s.setProperty('--cx', this.cam.cx.toFixed(3) + 'deg');
    s.setProperty('--cz', this.cam.cz.toFixed(3) + 'deg');
  };

  // Caja proyectada del terreno para una escala y un desplazamiento dados.
  Plano3D.prototype.caja = function (s, dx, dy, P) {
    var p = this.preset, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, giroZ = this.reducido.matches ? [p.cz] : [p.cz - p.az, p.cz + p.az];
    giroZ.forEach(function (cz) {
      [p.cx - p.ax, p.cx + p.ax].forEach(function (cx) {
        var cz_ = rad(cz), cx_ = rad(cx);
        [[-W / 2, -H / 2], [W / 2, -H / 2], [W / 2, H / 2], [-W / 2, H / 2]].forEach(function (q) {
          [-GROSOR, 22].forEach(function (z) {
            var xa = q[0] * Math.cos(cz_) - q[1] * Math.sin(cz_), ya = q[0] * Math.sin(cz_) + q[1] * Math.cos(cz_);
            var yb = ya * Math.cos(cx_) - z * Math.sin(cx_), zb = ya * Math.sin(cx_) + z * Math.cos(cx_);
            var f = P / (P - zb * s), X = (xa * s + dx) * f, Y = (yb * s + dy) * f;
            x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
          });
        });
      });
    });
    return { x0: x0, x1: x1, y0: y0, y1: y1 };
  };

  Plano3D.prototype.ajustar = function () {
    var w = this.escena.offsetWidth, h = this.escena.offsetHeight; // tamaño de maqueta: no cambia si la landing escala el plano con transform
    if (!w || !h) return;
    var nuevo = w / h < 1.3 ? CAMARAS.vertical : CAMARAS.ancha;
    if (nuevo !== this.preset || !this.ladosListos) {
      this.preset = nuevo;
      this.cam.cx = nuevo.cx; this.cam.cz = nuevo.cz;
      this.mzNodos.forEach(function (m) { ponerLados(m.nodo, m.rot + nuevo.cz); });
      ponerLados(this.parque, nuevo.cz);
      ponerLados(this.mundo, nuevo.cz);
      // con la cámara girada, voltea los rótulos del suelo que quedarían de cabeza
      Array.prototype.forEach.call(this.mundo.querySelectorAll('[data-giro-v]'), function (t) {
        var g = nuevo === CAMARAS.vertical ? t.getAttribute('data-giro-v') : t.getAttribute('data-giro');
        t.setAttribute('transform', 'translate(' + t.getAttribute('data-pos') + ') rotate(' + g + ')');
      });
      this.ladosListos = true;
    }
    var P = Math.max(800, w * 1.5), ancha = this.preset === CAMARAS.ancha;
    var margen = ancha ? 0.02 * w : 6, arriba = ancha ? 34 : 30, abajo = ancha ? 18 : 6;
    var s = w / W, dx = 0, dy = 0;
    for (var k = 0; k < 6; k++) {
      var b = this.caja(s, dx, dy, P);
      var f = Math.min((w - 2 * margen) / (b.x1 - b.x0), (h - arriba - abajo) / (b.y1 - b.y0));
      s *= f;
      b = this.caja(s, dx, dy, P);
      dx -= (b.x0 + b.x1) / 2;
      dy -= (b.y0 + b.y1) / 2 - (arriba - abajo) / 2;
    }
    this.escena.style.perspective = P + 'px';
    var st = this.raiz.style;
    st.setProperty('--s', s.toFixed(4));
    st.setProperty('--dx', dx.toFixed(1) + 'px');
    st.setProperty('--dy', dy.toFixed(1) + 'px');
    st.setProperty('--be', Math.max(1, 0.82 / s).toFixed(3)); // carteles legibles en pantallas chicas
    this.camara();
  };

  /* ---------- Bucle, pausa y movimiento reducido ---------- */
  Plano3D.prototype.corriendo = function () { return this.visible && !document.hidden; };

  Plano3D.prototype.cuadro = function (ahora) {
    if (!this.corriendo()) { this.raf = 0; return; }
    var dt = this.ultimo ? Math.min(0.05, (ahora - this.ultimo) / 1000) : 0;
    this.ultimo = ahora;
    var p = this.preset;
    if (!this.reducido.matches) {
      this.t += dt;
      this.cam.cz = p.cz + p.az * Math.sin(this.t * 2 * Math.PI / p.periodoZ);
      this.cam.cx = p.cx + p.ax * Math.sin(this.t * 2 * Math.PI / p.periodoX);
      this.camara();
    } else if (this.cam.cz !== p.cz || this.cam.cx !== p.cx) {
      this.cam.cz = p.cz; this.cam.cx = p.cx; this.camara();
    }
    this.raf = requestAnimationFrame(this.cuadro.bind(this));
  };

  Plano3D.prototype.actualizar = function () {
    if (!window.gsap) return; // sin GSAP: plano quieto y completo
    if (this.corriendo()) {
      if (!this.raf) { this.ultimo = 0; this.raf = requestAnimationFrame(this.cuadro.bind(this)); }
      if (!this.llamada) this.llamada = gsap.delayedCall(0.8, this.evento.bind(this));
      else this.llamada.resume();
    } else if (this.llamada) {
      this.llamada.pause();
    }
  };

  Plano3D.prototype.observar = function () {
    var self = this;
    new IntersectionObserver(function (e) {
      self.visible = e[0].isIntersecting;
      self.raiz.classList.toggle('esta-visible', self.visible);
      self.actualizar();
    }, { threshold: 0.15 }).observe(this.raiz);
    document.addEventListener('visibilitychange', function () { self.actualizar(); });
    new ResizeObserver(function () { self.ajustar(); }).observe(this.escena);
    var cambio = function () { self.ajustar(); };
    if (this.reducido.addEventListener) this.reducido.addEventListener('change', cambio);
  };

  window.Plano3D = Plano3D;
  function iniciar() {
    Array.prototype.forEach.call(document.querySelectorAll('.plano3d'), function (n) {
      if (!n.plano3d) n.plano3d = new Plano3D(n);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
