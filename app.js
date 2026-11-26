/* Abiel · comportamiento de la portada.
   Principio: el HTML ya trae el estado final de cada pantalla de ejemplo (sin JS se ve completo).
   Movimiento para todos: con prefers-reduced-motion: reduce siguen los fundidos, las pantallas que cambian solas,
   los avisos que llegan, los conteos, el plano que cambia de color, las unidades del mapa (saltos de ≤ 9 px)
   y las transiciones cortas. Solo con movimiento normal se suman el parallax, los desplazamientos largos de la entrada y el barrido del Excel.
   Nada se fija con ScrollTrigger y ningún bloque espera una animación para verse: las entradas usan
   IntersectionObserver sobre la posición real. Todo se pausa fuera de pantalla y con la pestaña oculta. */
(() => {
  "use strict";
  const D = window.ABIEL || {};
  const raiz = document.documentElement;
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => Array.from(el.querySelectorAll(sel));
  const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const conIO = "IntersectionObserver" in window;
  // Llama a fn(visible) cada vez que el elemento entra o sale de la pantalla
  const alVer = (el, fn, umbral = 0.2) => {
    if (!el) return;
    if (!conIO) { fn(true); return; }
    new IntersectionObserver((e) => fn(e[0].isIntersecting), { threshold: umbral }).observe(el);
  };

  /* ---------- 1. WhatsApp: medir clics (dataLayer, si algún día se instala GA4/GTM) ---------- */
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href*="wa.me/"]');
    if (!a) return;
    (window.dataLayer = window.dataLayer || []).push({ event: "click_whatsapp", origen: a.dataset.origen || "otro" });
  });

  /* ---------- 2. Cabecera con borde al bajar ---------- */
  const cab = $("#cabecera");
  const alBajar = () => cab && cab.classList.toggle("con-borde", window.scrollY > 8);
  addEventListener("scroll", alBajar, { passive: true });
  alBajar();

  /* ---------- 3. Botón fijo de WhatsApp (celular): solo cuando no hay otro botón a la vista ---------- */
  const fija = $("#wa-fija");
  if (fija && conIO) {
    const vistos = new Set();
    const io = new IntersectionObserver((entradas) => {
      entradas.forEach((en) => (en.isIntersecting ? vistos.add(en.target) : vistos.delete(en.target)));
      fija.classList.toggle("mostrar", vistos.size === 0);
      raiz.classList.toggle("fija-visible", vistos.size === 0);
    });
    ["#wa-inicio", "#wa-cierre"].map((s) => $(s)).filter(Boolean).forEach((el) => io.observe(el));
  } else if (fija) {
    fija.classList.add("mostrar");
    raiz.classList.add("fija-visible");
  }

  /* ---------- 4. Entradas al bajar ----------
     Solo se ocultan los bloques que al cargar están debajo de la pantalla; vuelven cuando entran (o si ya se pasaron).
     IntersectionObserver mide la posición real en cada momento: no hay posiciones calculadas de antemano que puedan quedar viejas. */
  const entra = $$("[data-entra]");
  if (conIO) {
    const mostrarEl = (el) => { el.classList.remove("antes"); el.classList.add("visto"); };
    const io = new IntersectionObserver((es) => es.forEach((en) => {
      if (en.isIntersecting || en.boundingClientRect.top < 0) { mostrarEl(en.target); io.unobserve(en.target); }
    }), { rootMargin: "0px 0px -6% 0px" });
    entra.forEach((el) => {
      if (el.getBoundingClientRect().top > innerHeight * 0.94) el.classList.add("antes"); else el.classList.add("visto");
      io.observe(el);
    });
    // Red de seguridad: al dejar de bajar, nada que esté a la vista queda oculto
    let quieto = 0;
    addEventListener("scroll", () => {
      clearTimeout(quieto);
      quieto = setTimeout(() => $$(".antes").forEach((el) => { if (el.getBoundingClientRect().top < innerHeight) mostrarEl(el); }), 180);
    }, { passive: true });
  } else entra.forEach((el) => el.classList.add("visto"));

  /* ---------- 5. Plano 3D: se dibuja a un ancho fijo y se escala para caber (primera pantalla y tarjeta) ---------- */
  $$(".p3-caja").forEach((caja) => {
    const esc = $(".p3-escala", caja);
    if (!esc) return;
    const ajustar = () => {
      const w = caja.clientWidth, h = caja.clientHeight;
      if (!w || !h) return;
      // La primera pantalla usa 760 px; la tarjeta elige un ancho que deje al menos 420 px de alto de plano
      const base = caja.dataset.base === "auto" ? Math.round(Math.max(620, Math.min(1000, (w * 420) / h))) : 760;
      const k = w / base;
      esc.style.width = base + "px";
      esc.style.setProperty("--k", k.toFixed(4));
      esc.style.height = Math.round(h / k) + "px";
    };
    ajustar();
    if ("ResizeObserver" in window) new ResizeObserver(ajustar).observe(caja);
    else addEventListener("resize", ajustar);
  });

  /* ---------- 6. Primera pantalla: los ejemplos cambian solos ---------- */
  const equipos = $("#equipos"), rota = $("#rota"), inicio = $("#inicio");
  const chips = $$(".rota-chip", rota || document);
  const escenas = D.escenas || ["inmo", "clin", "trans", "movi"];
  const dur = (D.rotacionSeg || 8) * 1000;
  const textoIni = D.textoInicial || {};
  let idx = 0, timer = null, inicioT = 0, transcurrido = 0, pausaUsuario = false, heroVisible = true;
  const pend = [];
  const luego = (ms, fn) => pend.push(setTimeout(fn, ms));
  const limpiar = () => { pend.forEach(clearTimeout); pend.length = 0; };

  // Chips que empiezan en un estado y pasan al final (el HTML trae el final)
  const guardar = (ch) => { if (!ch.dataset.finClase) { ch.dataset.finClase = ["ok", "pend", "mal", "info"].find((c) => ch.classList.contains(c)) || "ok"; ch.dataset.finTexto = ch.textContent; } };
  const poner = (ch, clase, texto) => { ch.classList.remove("ok", "pend", "mal", "info"); ch.classList.add(clase); ch.textContent = texto; };
  const saltar = (el) => { el.classList.remove("salta"); void el.offsetWidth; el.classList.add("salta"); };

  let primera = true; // la primera vez, los mensajes esperan la entrada del celular
  function animarEscena(nombre) {
    limpiar();
    const o = primera ? 900 : 0;
    primera = false;
    if (!equipos) return;
    const esc = $(`.escena[data-escena="${nombre}"]`, equipos);
    const chat = $(`.chat[data-escena="${nombre}"]`, equipos);
    const toast = $(`.toast-t[data-escena="${nombre}"]`, equipos);
    const msjs = chat ? $$(".msj", chat) : [];
    msjs.forEach((m) => m.classList.add("oculto"));
    msjs.forEach((m, i) => luego(450 + o + i * 1250, () => m.classList.remove("oculto")));
    const vars = esc ? $$("[data-ini]", esc) : [];
    const contador = esc && $("[data-confirmadas], [data-abordo]", esc);
    const total = contador ? Number(contador.textContent) : 0;
    vars.forEach((ch) => { guardar(ch); poner(ch, ch.dataset.ini, textoIni[nombre] || "Pendiente"); });
    if (contador) contador.textContent = total - vars.length;
    vars.forEach((ch, i) => luego(1100 + o + i * 1300, () => {
      poner(ch, ch.dataset.finClase, ch.dataset.finTexto);
      saltar(ch);
      if (contador) contador.textContent = total - vars.length + i + 1;
    }));
    $$(".toast-t", equipos).forEach((t) => t.classList.remove("activa"));
    if (toast) luego(o ? 1800 : 1500, () => toast.classList.add("activa"));
  }

  function mostrar(nombre) {
    if (!equipos) return;
    $$(".escena, .chat", equipos).forEach((el) => el.classList.toggle("activa", el.dataset.escena === nombre));
    $$(".app-lado .i[data-lado]", equipos).forEach((i) => i.classList.toggle("on", i.dataset.lado === nombre));
    setTimeout(() => chips.forEach((c) => {
      const on = c.dataset.ir === nombre;
      c.classList.toggle("activo", on);
      c.setAttribute("aria-pressed", String(on));
      const barra = $(".rota-barra", c);
      if (on && barra) { barra.style.animation = "none"; void barra.offsetWidth; barra.style.animation = ""; }
      // En celulares angostos la tira de chips se desliza: el chip activo (con su nombre) queda entero a la vista
      const tira = c.parentElement;
      if (on && tira && tira.scrollWidth > tira.clientWidth) {
        const caja = tira.getBoundingClientRect(), r = c.getBoundingClientRect();
        if (r.left < caja.left) tira.scrollLeft += r.left - caja.left - 2;
        else if (r.right > caja.right) tira.scrollLeft += r.right - caja.right + 2;
      }
    }), 100);
    animarEscena(nombre);
  }
  const corre = () => !pausaUsuario && heroVisible && !document.hidden;
  function programar() {
    clearTimeout(timer); timer = null;
    if (!corre()) return;
    inicioT = performance.now();
    timer = setTimeout(() => { transcurrido = 0; idx = (idx + 1) % escenas.length; mostrar(escenas[idx]); programar(); }, Math.max(0, dur - transcurrido));
  }
  function detener() {
    if (timer) { clearTimeout(timer); timer = null; transcurrido += performance.now() - inicioT; }
  }
  function estado() {
    if (rota) rota.classList.toggle("pausado", !corre());
    if (corre()) { if (!timer) programar(); } else detener();
  }
  if (equipos && rota) {
    rota.style.setProperty("--dur", dur / 1000 + "s");
    chips.forEach((c) => c.addEventListener("click", () => {
      idx = Math.max(0, escenas.indexOf(c.dataset.ir));
      transcurrido = 0; mostrar(escenas[idx]); programar();
    }));
    const btnPausa = $("#rota-pausa");
    btnPausa && btnPausa.addEventListener("click", () => {
      pausaUsuario = !pausaUsuario;
      btnPausa.setAttribute("aria-pressed", String(pausaUsuario));
      btnPausa.setAttribute("aria-label", pausaUsuario ? "Reanudar el cambio automático de ejemplos" : "Pausar el cambio automático de ejemplos");
      estado();
    });
    alVer(inicio, (v) => { heroVisible = v; estado(); }, 0.12);
    document.addEventListener("visibilitychange", estado);
    mostrar(escenas[0]);
    programar();
  }

  // Cambia un texto con un fundido corto
  const cambiarTexto = (el, texto) => {
    if (!el || el.textContent === texto) return;
    el.classList.add("cambia");
    setTimeout(() => { el.textContent = texto; el.classList.remove("cambia"); }, 300);
  };
  // Reloj común de las pantallas de ejemplo: avanza solo mientras se ven y la pestaña está a la vista
  const PASO = 600;

  /* ---------- 7. Mapas de la primera pantalla: las unidades avanzan a saltos cortos, como un GPS (≤ 9 px por paso) ---------- */
  const vehs = $$(".equipos .veh[data-ruta]");
  if (vehs.length) {
    const datos = vehs.map((v) => {
      const ruta = document.getElementById(v.dataset.ruta);
      const L = ruta ? ruta.getTotalLength() : 0;
      return { v, ruta, L, d: L * Number(v.dataset.desde || 0), paso: Math.min(9, L * 0.03) };
    }).filter((x) => x.L);
    const ubicar = (x, sinTransicion) => {
      const p = x.ruta.getPointAtLength(x.d);
      if (sinTransicion) x.v.style.transition = "none";
      x.v.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
      if (sinTransicion) { void x.v.getBoundingClientRect(); x.v.style.transition = ""; }
    };
    datos.forEach((x) => ubicar(x, true));
    setInterval(() => {
      if (document.hidden) return;
      datos.forEach((x) => {
        if (!(heroVisible && x.v.closest(".escena.activa"))) return;
        x.d = Math.min(x.L, x.d + x.paso);
        ubicar(x);
        if (x.d >= x.L) {
          x.d = 0; x.v.style.opacity = "0";
          setTimeout(() => { ubicar(x, true); x.v.style.opacity = ""; }, 350);
        }
      });
    }, 1200);
  }

  /* ---------- 8. Miniaturas del sistema en las tarjetas de negocios (datos de ejemplo) ----------
     Cada una tiene reset() (al volverse activa) y tick() (cada PASO ms mientras se ve). */
  const azar = (lista) => lista[Math.floor(Math.random() * lista.length)];
  function crearMini(it) {
    const rubro = it.dataset.rubro;
    const aviso = $(".mini-aviso", it), avisoT = $("[data-aviso]", it);
    const avisar = (texto) => cambiarTexto(avisoT, texto);
    if (rubro === "inmo") {
      const lotes = $$(".lotes .lt", it), ini = lotes.map((l) => l.className);
      const cont = { l: $('[data-c="l"]', it), s: $('[data-c="s"]', it), v: $('[data-c="v"]', it) };
      const contar = () => Object.keys(cont).forEach((c) => { if (cont[c]) cont[c].textContent = lotes.filter((l) => l.classList.contains(c)).length; });
      let n = 0;
      return {
        reset() { lotes.forEach((l, i) => { l.className = ini[i]; }); contar(); n = 0; },
        tick() {
          if (++n % 2) return;
          const libres = lotes.filter((l) => l.classList.contains("l")), seps = lotes.filter((l) => l.classList.contains("s"));
          if (!libres.length) { this.reset(); return; }
          const vender = (n / 2) % 2 === 0 && seps.length > 0;
          const lote = vender ? azar(seps) : azar(libres);
          lote.classList.remove(vender ? "s" : "l"); lote.classList.add(vender ? "v" : "s");
          saltar(lote); contar();
        },
      };
    }
    if (rubro === "clin") {
      const chips = $$("[data-pend]", it);
      let n = 0;
      const pendientes = () => chips.forEach((ch) => poner(ch, "pend", "Por confirmar"));
      pendientes();
      return {
        reset() { pendientes(); n = 0; },
        tick() {
          n++;
          const i = (n - 2) / 3;
          if (Number.isInteger(i) && i >= 0 && i < chips.length) { poner(chips[i], "ok", "Confirmada"); saltar(chips[i]); }
          if (n > 2 + chips.length * 3 + 5) this.reset();
        },
      };
    }
    if (rubro === "trans") {
      const ruta = $(".mt-ruta", it), veh = $(".mt-veh", it), chip = $("[data-chip]", it);
      if (!ruta || !veh) return null;
      const L = ruta.getTotalLength(), INI = L * 0.74;
      let d = INI, espera = 0;
      const ubicar = (sin) => {
        const p = ruta.getPointAtLength(d);
        if (sin) veh.style.transition = "none";
        veh.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
        if (sin) { void veh.getBoundingClientRect(); veh.style.transition = ""; }
      };
      ubicar(true);
      return {
        reset() { d = INI; espera = 0; poner(chip, "info", "En ruta"); veh.style.opacity = ""; ubicar(true); },
        tick() {
          if (espera) {
            if (--espera === 1) veh.style.opacity = "0";
            if (espera === 0) this.reset();
            return;
          }
          d = Math.min(L, d + 9); ubicar();
          if (d >= L) { poner(chip, "ok", "Llegó"); saltar(chip); espera = 6; }
        },
      };
    }
    if (rubro === "movi") {
      const linea = $(".mv-linea", it);
      let p = 0.3, cerca = false, espera = 0;
      const pintar = () => linea && linea.style.setProperty("--p", p.toFixed(3));
      return {
        reset() { p = 0.3; cerca = false; espera = 0; pintar(); if (avisoT) avisoT.textContent = "Mateo subió a la movilidad · 6:52 a. m."; },
        tick() {
          if (espera) { if (--espera === 0) this.reset(); return; }
          p = Math.min(1, p + 0.08); pintar();
          if (!cerca && p >= 0.7) { cerca = true; avisar("La movilidad está a 5 minutos del colegio"); }
          if (p >= 1) { avisar("Mateo llegó al colegio · 7:31 a. m."); espera = 6; }
        },
      };
    }
    if (rubro === "cole") {
      const pct = $("[data-pct]", it), barra = $("[data-barra]", it);
      const pagos = ["Pago recibido · 4.° A", "Pago con tarjeta · 2.° B", "Pago recibido · 5.° A", "Pago con Izipay · 1.° C"];
      let c = 82, n = 0, k = 0;
      const pintar = () => { barra.style.setProperty("--c", c); pct.textContent = c; };
      return {
        reset() { c = 82; n = 0; pintar(); if (avisoT) avisoT.textContent = "Aviso de pensión enviado por WhatsApp"; },
        tick() {
          if (++n % 3) return;
          if (c >= 90) { if (n > 18) this.reset(); return; }
          c += 2; pintar(); saltar(pct); avisar(pagos[k++ % pagos.length]);
        },
      };
    }
    return null;
  }

  /* ---------- 9. Negocios: un panel grande que avanza solo cada 6 s (como las historias de Toast) ----------
     Escritorio: las franjas son botones (aria-expanded) y se eligen con clic o con las flechas.
     Celular: tarjetas que se deslizan en horizontal; avanzan solas hasta que la persona toca la fila. */
  const histL = $("#hist");
  if (histL) {
    const items = $$(".hist", histL), btns = items.map((it) => $(".hist-btn", it));
    const puntos = $$(".hist-puntos i");
    const btnP = $("#pausa-hist");
    const escritorio = matchMedia("(min-width: 960px)");
    const DUR = 6000;
    histL.style.setProperty("--dur-hist", DUR / 1000 + "s");
    const minis = items.map(crearMini);
    const cardVisible = items.map(() => false);
    let act = 0, t = null, t0 = 0, resto = DUR, vis = false, pausa = false, foco = false, tocado = false;
    const corre = () => vis && !pausa && !foco && !document.hidden && (escritorio.matches || !tocado);

    const activar = (i) => {
      act = i;
      items.forEach((it, k) => {
        const on = k === i;
        it.classList.toggle("activo", on);
        btns[k] && btns[k].setAttribute("aria-expanded", String(on));
        const barra = $(".hist-prog i", it);
        if (on && barra) { barra.style.animation = "none"; void barra.offsetWidth; barra.style.animation = ""; }
      });
      puntos.forEach((p, k) => p.classList.toggle("on", k === i));
      if (escritorio.matches && minis[i]) minis[i].reset();
    };
    const programar = () => {
      clearTimeout(t); t = null;
      if (!corre()) return;
      t0 = performance.now();
      t = setTimeout(siguiente, resto);
    };
    const detener = () => { if (t) { clearTimeout(t); t = null; resto = Math.max(0, resto - (performance.now() - t0)); } };
    const estado = () => { histL.classList.toggle("pausado", !corre()); if (corre()) { if (!t) programar(); } else detener(); };
    function siguiente() {
      t = null; resto = DUR;
      const i = (act + 1) % items.length;
      activar(i);
      if (!escritorio.matches) {
        const it = items[i];
        histL.scrollTo({ left: it.offsetLeft - (histL.clientWidth - it.clientWidth) / 2, behavior: reducido ? "auto" : "smooth" });
      }
      programar();
    }
    btns.forEach((b, k) => {
      if (!b) return;
      b.addEventListener("click", () => { resto = DUR; activar(k); programar(); estado(); });
      b.addEventListener("keydown", (e) => {
        const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        let n = d ? (k + d + items.length) % items.length : e.key === "Home" ? 0 : e.key === "End" ? items.length - 1 : null;
        if (n === null) return;
        e.preventDefault(); resto = DUR; activar(n); btns[n].focus();
      });
    });
    btnP && btnP.addEventListener("click", () => {
      pausa = !pausa;
      btnP.setAttribute("aria-pressed", String(pausa));
      $("span", btnP).textContent = pausa ? "Reanudar" : "Pausar";
      estado();
    });
    histL.addEventListener("focusin", () => { foco = true; estado(); });
    histL.addEventListener("focusout", (e) => { if (!histL.contains(e.relatedTarget)) { foco = false; estado(); } });
    // Celular: si la persona desliza, manda ella; los puntos siguen la tarjeta del centro
    ["pointerdown", "touchstart", "wheel"].forEach((ev) => histL.addEventListener(ev, () => { if (!escritorio.matches && !tocado) { tocado = true; estado(); } }, { passive: true }));
    let quietoH = 0;
    histL.addEventListener("scroll", () => {
      clearTimeout(quietoH);
      quietoH = setTimeout(() => {
        if (escritorio.matches) return;
        const centro = histL.scrollLeft + histL.clientWidth / 2;
        let mejor = 0, dist = Infinity;
        items.forEach((it, k) => { const dd = Math.abs(it.offsetLeft + it.clientWidth / 2 - centro); if (dd < dist) { dist = dd; mejor = k; } });
        if (mejor !== act) { act = mejor; puntos.forEach((p, k) => p.classList.toggle("on", k === mejor)); }
      }, 120);
    }, { passive: true });
    if (conIO) {
      const ioC = new IntersectionObserver((es) => es.forEach((en) => { cardVisible[items.indexOf(en.target)] = en.isIntersecting; }), { threshold: 0.6 });
      items.forEach((it) => ioC.observe(it));
    }
    escritorio.addEventListener("change", () => { resto = DUR; activar(act); estado(); });
    alVer(histL, (v) => { vis = v; estado(); }, 0.35);
    document.addEventListener("visibilitychange", estado);
    // Las miniaturas se mueven mientras se ven (en escritorio, solo la del panel activo)
    setInterval(() => {
      if (document.hidden || pausa) return;
      items.forEach((it, k) => {
        const m = minis[k];
        if (!m) return;
        if (escritorio.matches ? vis && k === act : cardVisible[k]) m.tick();
      });
    }, PASO);
    activar(0);
  }

  /* ---------- 10. Tu operación en una pantalla: la hoja de Excel pasa al sistema y el panel se llena fila por fila ---------- */
  const opEsc = $(".op-escena");
  if (opEsc) {
    const filas = $$(".op-fila:not(.op-fila-cab)", opEsc);
    const k = { cob: $('[data-k="cob"]', opEsc), pen: $('[data-k="pen"]', opEsc), atr: $('[data-k="atr"]', opEsc) };
    const btnO = $("#pausa-op");
    const soles = (n) => "S/ " + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const T = { hoja: 3000, pasa: reducido ? 700 : 1200, fila: 750, fin: 4500 };
    let vis = false, pausa = false, tm = [];
    const limpiarOp = () => { tm.forEach(clearTimeout); tm = []; };
    const en = (ms, fn) => tm.push(setTimeout(fn, ms));
    const kpis = (hasta) => {
      let c = 0, p = 0, a = 0;
      filas.slice(0, hasta).forEach((f) => { c += Number(f.dataset.cob || 0); p += Number(f.dataset.pen || 0); a += Number(f.dataset.atr || 0); });
      if (k.cob) k.cob.textContent = soles(c);
      if (k.pen) k.pen.textContent = soles(p);
      if (k.atr) k.atr.textContent = a;
    };
    const corre = () => vis && !pausa && !document.hidden;
    function ciclo() {
      limpiarOp();
      if (!corre()) return;
      opEsc.dataset.fase = "hoja";
      opEsc.classList.remove("con-aviso");
      filas.forEach((f) => f.classList.remove("ya", "nueva"));
      kpis(0);
      const t1 = T.hoja, t2 = t1 + T.pasa, t3 = t2 + 350;
      en(t1, () => { opEsc.dataset.fase = "pasa"; });
      en(t2, () => { opEsc.dataset.fase = "panel"; });
      filas.forEach((f, i) => en(t3 + i * T.fila, () => {
        f.classList.add("ya", "nueva");
        kpis(i + 1);
        setTimeout(() => f.classList.remove("nueva"), 900);
      }));
      const tAviso = t3 + filas.length * T.fila + 150;
      en(tAviso, () => opEsc.classList.add("con-aviso"));
      en(tAviso + T.fin, ciclo);
    }
    const estadoOp = () => { if (corre()) { if (!tm.length) ciclo(); } else limpiarOp(); };
    btnO && btnO.addEventListener("click", () => {
      pausa = !pausa;
      btnO.setAttribute("aria-pressed", String(pausa));
      $("span", btnO).textContent = pausa ? "Reanudar" : "Pausar";
      if (pausa) {
        // Al pausar se queda el sistema completo, quieto
        limpiarOp(); opEsc.dataset.fase = "panel"; opEsc.classList.add("con-aviso");
        filas.forEach((f) => { f.classList.add("ya"); f.classList.remove("nueva"); }); kpis(filas.length);
      } else estadoOp();
    });
    opEsc.dataset.fase = "hoja";
    alVer(opEsc, (v) => { vis = v; if (!v) limpiarOp(); else estadoOp(); }, 0.3);
    document.addEventListener("visibilitychange", () => { if (document.hidden) limpiarOp(); else estadoOp(); });
  }

  /* ---------- 11. Cómo trabajamos: panel a la izquierda y 4 pasos en círculos (como Toast) ----------
     Pestañas accesibles (flechas, Inicio y Fin). Avanza solo mientras se ve; un clic elige el paso y detiene el avance. */
  const pr = $("#pr");
  if (pr) {
    const tabs = $$('[role="tab"]', pr), paneles = $$(".pr-panel", pr);
    const DURP = 5500;
    pr.style.setProperty("--dur-pr", DURP / 1000 + "s");
    let act = 0, t = null, t0 = 0, resto = DURP, vis = false, manual = false, foco = false, iniciado = false;
    const piezas = (p) => $$(".msj, .pr-doc-lista li, .pr-doc-pie, .mini-filas li", p);
    const prPend = [];
    const animarPanel = (p) => {
      prPend.forEach(clearTimeout); prPend.length = 0;
      const ps = piezas(p);
      ps.forEach((el) => el.classList.add("pr-oculto"));
      ps.forEach((el, i) => prPend.push(setTimeout(() => el.classList.remove("pr-oculto"), 350 + i * 480)));
      const chips = $$("[data-pend]", p);
      chips.forEach((ch) => poner(ch, "pend", "Por confirmar"));
      chips.forEach((ch, i) => prPend.push(setTimeout(() => { poner(ch, "ok", "Confirmada"); saltar(ch); }, 1500 + i * 650)));
    };
    const seleccionar = (i, enfocar) => {
      // Lo que quedó a medias en el panel anterior se muestra completo
      paneles.forEach((p) => piezas(p).forEach((el) => el.classList.remove("pr-oculto")));
      act = i;
      tabs.forEach((tb, n) => {
        const on = n === i;
        tb.setAttribute("aria-selected", String(on));
        tb.tabIndex = on ? 0 : -1;
        const b = $(".pr-barra i", tb);
        if (on && b) { b.style.animation = "none"; void b.offsetWidth; b.style.animation = ""; }
      });
      paneles.forEach((p, n) => p.classList.toggle("activo", n === i));
      animarPanel(paneles[i]);
      if (enfocar) tabs[i].focus();
    };
    const corre = () => vis && !manual && !foco && !document.hidden;
    const programar = () => { clearTimeout(t); t = null; if (!corre()) return; t0 = performance.now(); t = setTimeout(() => { t = null; resto = DURP; seleccionar((act + 1) % tabs.length); programar(); }, resto); };
    const detener = () => { if (t) { clearTimeout(t); t = null; resto = Math.max(0, resto - (performance.now() - t0)); } };
    const estado = () => { pr.classList.toggle("pausado", !corre()); if (corre()) { if (!t) programar(); } else detener(); };
    const elegir = (i, enfocar) => { manual = true; pr.classList.add("manual"); detener(); seleccionar(i, enfocar); };
    tabs.forEach((tb, n) => {
      tb.addEventListener("click", () => elegir(n));
      tb.addEventListener("keydown", (e) => {
        const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        const sig = d ? (n + d + tabs.length) % tabs.length : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : null;
        if (sig === null) return;
        e.preventDefault(); elegir(sig, true);
      });
    });
    pr.addEventListener("focusin", () => { foco = true; estado(); });
    pr.addEventListener("focusout", (e) => { if (!pr.contains(e.relatedTarget)) { foco = false; estado(); } });
    // Si empieza debajo de la pantalla, el primer chat se arma cuando se ve
    if (pr.getBoundingClientRect().top > innerHeight) piezas(paneles[0]).forEach((el) => el.classList.add("pr-oculto"));
    alVer(pr, (v) => {
      vis = v;
      if (v && !iniciado) { iniciado = true; seleccionar(0); }
      estado();
    }, 0.3);
    document.addEventListener("visibilitychange", estado);
  }

  /* ---------- 12. GSAP: parallax de la primera pantalla, solo con movimiento normal ----------
     La entrada (texto, computadora, celular y aviso) va en CSS para que no dependa de que GSAP cargue. */
  document.addEventListener("DOMContentLoaded", () => {
    const gsap = window.gsap, ST = window.ScrollTrigger;
    if (!gsap || !ST || reducido || !equipos) return; // sin GSAP todo queda visible y quieto
    gsap.registerPlugin(ST);
    gsap.to(".equipos .cel", { yPercent: -10, ease: "none", scrollTrigger: { trigger: inicio, start: "top top", end: "bottom top", scrub: true } });
    gsap.to(".equipos .laptop", { yPercent: 6, ease: "none", scrollTrigger: { trigger: inicio, start: "top top", end: "bottom top", scrub: true } });
  });
})();
