/* =========================================================
   Lic. Georgina Trujillo Fernández · «El Expediente Vivo»
   JS vanilla. Un solo bucle rAF, sin dependencias.
   ========================================================= */

/* ÚNICO lugar donde vive el número de WhatsApp (formato 52 + 10 dígitos). */
const WHATSAPP_NUMBER = "523223539959";

function waLink(texto) {
  if (!WHATSAPP_NUMBER) return "#contacto";
  return "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(texto || "");
}

(function () {
  "use strict";
  window.__gtf = 1; // avisa al <head> que el JS cargó

  var doc = document, root = doc.documentElement, body = doc.body;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(pointer: fine)").matches;
  var desk = window.matchMedia("(min-width: 900px)");
  var wide = window.matchMedia("(min-width: 960px)");

  /* ---------- WhatsApp: enlaces y modo sin número ---------- */
  var sinNumero = !WHATSAPP_NUMBER;
  $$("[data-wa]").forEach(function (a) {
    if (sinNumero) { a.classList.add("sin-wa"); return; }
    a.href = waLink(a.getAttribute("data-wa"));
    a.target = "_blank";
    a.rel = "noopener";
  });
  if (sinNumero) {
    var wa = $("#wa"); if (wa) wa.classList.add("sin-wa");
    var env = $("#enviar"); if (env) env.classList.add("sin-wa");
    var av = $("#aviso"); if (av) av.hidden = false;
  }

  /* ---------- Cargador: apertura de expediente ---------- */
  var cargador = $("#cargador");
  var listoHecho = false;
  function listo() {
    if (listoHecho) return;
    listoHecho = true;
    body.classList.add("listo");
    startDemoWa();
  }
  (function cargar() {
    if (!cargador) { listo(); return; }
    var num = $("#cargadorNum"), barra = $("#cargadorBarra");
    var dur = reduce ? 300 : 1100, t0 = performance.now(), abierto = false;
    function abrir() {
      if (abierto) return; abierto = true;
      cargador.classList.add("fin");
      setTimeout(function () {
        cargador.classList.add("abre");
        listo();
        setTimeout(function () { if (cargador.parentNode) cargador.parentNode.removeChild(cargador); }, 760);
      }, reduce ? 0 : 220);
    }
    function paso(now) {
      var p = clamp((now - t0) / dur, 0, 1);
      var e = 1 - Math.pow(1 - p, 2.2);
      var n = Math.round(e * 100);
      if (num) num.textContent = ("00" + n).slice(-3);
      if (barra) barra.style.transform = "scaleX(" + e + ")";
      if (p < 1) requestAnimationFrame(paso); else abrir();
    }
    requestAnimationFrame(paso);
    setTimeout(abrir, 1700);   // tope duro
    setTimeout(listo, 2300);   // respaldo extra
  })();

  /* ---------- Hero: letras ---------- */
  (function dividirH1() {
    var h1 = $("#h1"); if (!h1) return;
    $$("[data-split]", h1).forEach(function (linea) {
      var i = 0;
      (function walk(node) {
        Array.prototype.slice.call(node.childNodes).forEach(function (n) {
          if (n.nodeType === 3) {
            var frag = doc.createDocumentFragment();
            n.textContent.split(/(\s+)/).forEach(function (parte) {
              if (!parte) return;
              if (/^\s+$/.test(parte)) { frag.appendChild(doc.createTextNode(" ")); return; }
              var wd = doc.createElement("span"); wd.className = "wd"; wd.setAttribute("aria-hidden", "true");
              parte.split("").forEach(function (c) {
                var ch = doc.createElement("span"); ch.className = "ch"; ch.textContent = c;
                ch.style.setProperty("--i", i++); wd.appendChild(ch);
              });
              frag.appendChild(wd);
            });
            n.parentNode.replaceChild(frag, n);
          } else if (n.nodeType === 1) walk(n);
        });
      })(linea);
    });
    h1.classList.add("is-split");
  })();

  /* ---------- Cinta: clonar grupos ---------- */
  var cintaRows = [];
  $$(".cinta__track").forEach(function (track) {
    var g = $("[data-clone]", track);
    if (g) for (var k = 0; k < 3; k++) { var c = g.cloneNode(true); c.removeAttribute("data-clone"); track.appendChild(c); }
    cintaRows.push({ track: track, dir: track.parentNode.getAttribute("data-dir") === "-1" ? -1 : 1 });
  });

  /* ---------- Manifiesto: palabras ---------- */
  var scrubEl = $("#manifP"), words = [];
  if (scrubEl) {
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = doc.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(doc.createTextNode(" ")); return; }
            var s = doc.createElement("span"); s.className = "w"; s.textContent = p; words.push(s); frag.appendChild(s);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1) walk(n);
      });
    })(scrubEl);
  }

  /* ---------- Revelados con respaldo por geometría ---------- */
  $$(".rv-stagger").forEach(function (el) { $$(":scope > *", el).forEach(function (c, i) { c.style.setProperty("--k", i); }); });
  var revs = $$(".rv, .rv-mask, .rv-stagger, .card, .mapa, .arco, .princ");
  var pendientes = revs.slice();
  function revelar(el) {
    el.classList.add("in");
    var i = pendientes.indexOf(el); if (i > -1) pendientes.splice(i, 1);
  }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { revelar(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
    revs.forEach(function (el) { io.observe(el); });
  }
  function respaldoGeometria() {
    var vh = window.innerHeight, vw = window.innerWidth;
    pendientes.slice().forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < vh * 0.94 && r.bottom > 0 && r.left < vw && r.right > 0) revelar(el);
    });
  }
  setTimeout(respaldoGeometria, 2000);
  setTimeout(respaldoGeometria, 4500);

  /* ---------- Polvo dorado (canvas) ---------- */
  function polvo(canvas, n, host) {
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext("2d"), W = 0, H = 0, ps = [], visible = true, mx = -999, my = -999;
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    function size() {
      var r = host.getBoundingClientRect(); W = r.width; H = r.height;
      canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function nueva(y) {
      return { x: Math.random() * W, y: y === undefined ? Math.random() * H : y, r: .6 + Math.random() * 1.4, v: .1 + Math.random() * .3, a: .15 + Math.random() * .65, fa: .01 + Math.random() * .02, ph: Math.random() * 6.28, amp: .2 + Math.random() * .5 };
    }
    size();
    for (var i = 0; i < n; i++) ps.push(nueva());
    function dibujar(mover) {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < ps.length; i++) {
        var p = ps[i];
        if (mover) {
          p.y -= p.v; p.ph += p.fa; p.x += Math.sin(p.ph) * p.amp * .4;
          var dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
          if (d2 < 14400 && d2 > 1) { var d = Math.sqrt(d2), f = (120 - d) / 120 * 1.6; p.x += dx / d * f; p.y += dy / d * f; }
          if (p.y < -5) { ps[i] = nueva(H + 5); continue; }
        }
        var al = clamp(p.a * (0.55 + 0.45 * Math.sin(p.ph * 2.2)), .05, .85);
        ctx.beginPath(); ctx.fillStyle = "rgba(227,194,127," + al.toFixed(3) + ")"; ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
      }
    }
    if (reduce) { dibujar(false); window.addEventListener("resize", function () { size(); dibujar(false); }); return; }
    function bucle() { if (visible) dibujar(true); requestAnimationFrame(bucle); }
    requestAnimationFrame(bucle);
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(host);
    host.addEventListener("pointermove", function (e) { var r = host.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; }, { passive: true });
    host.addEventListener("pointerleave", function () { mx = my = -999; });
    window.addEventListener("resize", size);
  }
  var hero = $("#inicio"), contSec = $("#contacto");
  polvo($("#polvoHero"), window.innerWidth < 700 ? 48 : 90, hero);
  polvo($("#polvoCont"), 24, contSec);

  /* ---------- Bucles que solo corren a la vista ---------- */
  if ("IntersectionObserver" in window) {
    var ioLoop = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle("vis", e.isIntersecting); }); });
    $$(".loopy").forEach(function (el) { ioLoop.observe(el); });
  } else $$(".loopy").forEach(function (el) { el.classList.add("vis"); });

  /* ---------- Cursor, magnéticos, tilt ---------- */
  var cursor = $("#cursor"), cx = -100, cy = -100, tx = -100, ty = -100, tiltX = 0, tiltY = 0, tiltTX = 0, tiltTY = 0;
  if (fine && cursor) {
    window.addEventListener("pointermove", function (e) { tx = e.clientX; ty = e.clientY; cursor.classList.add("on"); }, { passive: true });
    doc.addEventListener("pointerover", function (e) { cursor.classList.toggle("grow", !!(e.target.closest && e.target.closest("a, button, label, input, textarea"))); });
    doc.addEventListener("pointerleave", function () { cursor.classList.remove("on"); });
  }
  if (fine && !reduce) {
    $$(".btn--mag").forEach(function (b) {
      b.addEventListener("pointermove", function (e) {
        var r = b.getBoundingClientRect();
        var dx = clamp((e.clientX - (r.left + r.width / 2)) / r.width * 16, -8, 8), dy = clamp((e.clientY - (r.top + r.height / 2)) / r.height * 16, -8, 8);
        b.style.transform = "translate(" + dx + "px," + dy + "px)";
      });
      b.addEventListener("pointerleave", function () { b.style.transform = ""; });
    });
    $$("[data-tilt]").forEach(function (c) {
      c.addEventListener("pointermove", function (e) {
        if (e.pointerType === "touch") return;
        var r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        c.style.setProperty("--ry", ((px - .5) * 12).toFixed(2) + "deg");
        c.style.setProperty("--rx", ((.5 - py) * 12).toFixed(2) + "deg");
        c.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
        c.style.setProperty("--my", (py * 100).toFixed(1) + "%");
      });
      c.addEventListener("pointerleave", function () { c.style.setProperty("--rx", "0deg"); c.style.setProperty("--ry", "0deg"); });
    });
    if (hero) hero.addEventListener("pointermove", function (e) {
      var r = hero.getBoundingClientRect();
      tiltTY = ((e.clientX - r.left) / r.width - .5) * 12; tiltTX = -((e.clientY - r.top) / r.height - .5) * 12;
    }, { passive: true });
  }

  /* ---------- Referencias para el bucle de scroll ---------- */
  var header = $("#header"), progBar = $("#progresoBarra");
  var stage = $("#stage"), tilt = $("#stageTilt");
  var cintaSec = $(".cinta"), cintaRot = $(".cinta__rot");
  var manif = $("#manifiesto"), cruces = $$(".cruz");
  var areas = $("#materias"), areasSticky = $(".areas__sticky"), areasTrack = $("#areasTrack"), areasNum = $("#areasNum"), areasBar = $("#areasBar");
  var areasPuntos = $$("#areasPuntos i");
  var portal = $("#portal"), metodo = $("#metodo"), pasosEl = $("#pasos"), pasoItems = $$(".paso"), hojas = $$("#pila .hoja");
  var pie = $("#pie");
  var pars = $$("[data-par]");
  var temaSecs = $$("[data-tema]").filter(function (s) { return s !== header; });
  var dotLinks = $$("#dots a"), dotSecs = dotLinks.map(function (a) { return doc.getElementById(a.getAttribute("data-t")); });
  var lastY = -1, lastW = 0, lastH = 0, dirty = true, vel = 0, velSuave = 0, prevY = window.scrollY, pasoAct = -1, areasAct = -1, dotAct = -1;

  function prog(rect, ini, fin) { // progreso 0..1 de un elemento entre dos posiciones de ventana
    var vh = window.innerHeight;
    return clamp((vh * ini - rect.top) / ((rect.height || 1) - vh * (ini - fin)), 0, 1);
  }

  function medir() {
    var vh = window.innerHeight, vw = window.innerWidth, y = window.scrollY;
    var total = Math.max(1, doc.documentElement.scrollHeight - vh);

    // lecturas
    var hr = hero ? hero.getBoundingClientRect() : null;
    var mr = scrubEl ? scrubEl.getBoundingClientRect() : null;
    var mansr = manif ? manif.getBoundingClientRect() : null;
    var ar = areas ? areas.getBoundingClientRect() : null;
    var pr = portal ? portal.getBoundingClientRect() : null;
    var mer = metodo ? metodo.getBoundingClientRect() : null;
    var pasr = pasosEl ? pasosEl.getBoundingClientRect() : null;
    var pier = pie ? pie.getBoundingClientRect() : null;
    var pasoRects = pasoItems.map(function (p) { return p.getBoundingClientRect(); });
    var temaRects = temaSecs.map(function (s) { return s.getBoundingClientRect(); });
    var dotRects = dotSecs.map(function (s) { return s ? s.getBoundingClientRect() : null; });
    var parRects = pars.map(function (p) { return p.parentNode.getBoundingClientRect(); });

    // escrituras
    if (progBar) progBar.style.transform = "scaleX(" + (y / total).toFixed(4) + ")";
    if (header) header.classList.toggle("sc", y > 80);

    // tema del header según la sección bajo él
    var tema = "dark";
    for (var i = 0; i < temaSecs.length; i++) {
      if (temaRects[i].top <= 40 && temaRects[i].bottom > 40) { tema = temaSecs[i].getAttribute("data-tema"); break; }
    }
    if (header && header.getAttribute("data-tema") !== tema) header.setAttribute("data-tema", tema);

    // puntos laterales
    var act = 0;
    dotRects.forEach(function (r, i) { if (r && r.top <= vh * .45) act = i; });
    if (act !== dotAct) { dotAct = act; dotLinks.forEach(function (a, i) { a.classList.toggle("on", i === act); }); }

    // hero
    if (hero && hr) hero.style.setProperty("--hero-p", clamp(-hr.top / (hr.height * .9), 0, 1).toFixed(4));

    // manifiesto: scrub palabra por palabra
    if (mr && words.length && !reduce) {
      var p0 = clamp((vh * .85 - mr.top) / ((vh * .85 - vh * .45) + mr.height), 0, 1);
      var n = words.length;
      for (var w = 0; w < n; w++) {
        var v = clamp(p0 * (n + 6) - w, 0, 1).toFixed(2);
        if (words[w]._v !== v) { words[w]._v = v; words[w].style.setProperty("--wp", v); }
      }
    }
    if (mansr) { var rot = (y * 360 / vh) % 360; cruces.forEach(function (c, k) { c.style.setProperty("--rot", (k ? -rot : rot).toFixed(1) + "deg"); }); }

    // materias pinned (≥ 900)
    if (ar && areasTrack) {
      if (desk.matches && !reduce) {
        var totalA = ar.height - vh, pA = clamp(-ar.top / Math.max(1, totalA), 0, 1);
        var vistaW = areasSticky.clientWidth, maxTx = Math.max(0, areasTrack.scrollWidth - vistaW);
        areasTrack.style.setProperty("--tx", (-pA * maxTx).toFixed(1) + "px");
        areasSticky.style.setProperty("--areas-p", pA.toFixed(4));
        if (areasBar) areasBar.style.transform = "scaleX(" + pA.toFixed(4) + ")";
        var idx = Math.round(pA * 4);
        if (idx !== areasAct) { areasAct = idx; if (areasNum) areasNum.textContent = "0" + (idx + 1); }
      } else if (areasTrack.style.getPropertyValue("--tx")) {
        areasTrack.style.removeProperty("--tx");
      }
    }

    // portal
    if (pr && portal && !reduce) {
      var pp = clamp(-pr.top / Math.max(1, pr.height - vh), 0, 1);
      portal.style.setProperty("--p", pp.toFixed(4));
      portal.classList.toggle("open", pp > .68);
    } else if (portal) portal.classList.add("open");

    // método
    if (mer && metodo) {
      if (pasr) metodo.style.setProperty("--metodo-p", clamp((vh * .5 - pasr.top) / pasr.height, 0, 1).toFixed(4));
      var mejor = 0, dmin = 1e9;
      pasoRects.forEach(function (r, i) { var d = Math.abs(r.top + r.height / 2 - vh * .5); if (d < dmin) { dmin = d; mejor = i; } });
      var aqui = mer.top < vh * .6 && mer.bottom > vh * .3;
      pasoItems.forEach(function (p, i) { p.classList.toggle("on", aqui ? (wide.matches ? i <= mejor : true) : false); });
      if (!(mer.top < vh * .6)) pasoItems.forEach(function (p) { p.classList.remove("on"); });
      if (mejor !== pasoAct) {
        pasoAct = mejor;
        hojas.forEach(function (h, i) {
          h.classList.toggle("on", i === mejor); h.classList.toggle("past", i < mejor);
          if (i > mejor) h.style.setProperty("--d", i - mejor); else h.style.setProperty("--d", 0);
        });
      }
    }

    // paralaje
    pars.forEach(function (el, i) {
      var r = parRects[i], k = parseFloat(el.getAttribute("data-par")) || 30;
      var c = clamp((r.top + r.height / 2 - vh / 2) / vh, -1, 1);
      var img = el.firstElementChild; if (img) img.style.setProperty("--par", (c * -k).toFixed(1) + "px");
    });

    // pie
    if (pier && pie) pie.style.setProperty("--foot-p", clamp((vh - pier.top) / (vh * .75), 0, 1).toFixed(3));

    respaldoGeometria();
  }

  function bucle() {
    var y = window.scrollY, w = window.innerWidth, h = window.innerHeight;
    var dy = y - prevY; prevY = y;
    vel = dy; velSuave += (Math.abs(vel) - velSuave) * .12;
    if (y !== lastY || w !== lastW || h !== lastH || dirty) { lastY = y; lastW = w; lastH = h; dirty = false; medir(); }

    // cinta: velocidad + inclinación según el scroll
    if (cintaRows.length && !reduce) {
      var boost = clamp(velSuave * .35, 0, 6);
      cintaRows.forEach(function (row) {
        if (!row.anim) { var an = row.track.getAnimations ? row.track.getAnimations()[0] : null; if (an) row.anim = an; }
        if (row.anim) row.anim.playbackRate = (1 + boost) * (row.hover ? 0 : 1);
      });
      if (cintaRot) cintaRot.style.setProperty("--skew", clamp(Math.sign(vel) * velSuave * .35, -8, 8).toFixed(2) + "deg");
    }

    // cursor y tilt del hero
    if (fine && cursor) {
      cx += (tx - cx) * .18; cy += (ty - cy) * .18;
      cursor.style.transform = "translate3d(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px,0)";
    }
    if (tilt && !reduce && fine) {
      tiltX += (tiltTX - tiltX) * .08; tiltY += (tiltTY - tiltY) * .08;
      tilt.style.transform = "rotateX(" + tiltX.toFixed(2) + "deg) rotateY(" + tiltY.toFixed(2) + "deg)";
    }
    requestAnimationFrame(bucle);
  }
  window.addEventListener("scroll", function () { dirty = true; }, { passive: true });
  window.addEventListener("resize", function () { dirty = true; });
  window.addEventListener("load", function () { dirty = true; });
  requestAnimationFrame(bucle);
  cintaRows.forEach(function (row) {
    row.track.parentNode.addEventListener("pointerenter", function () { row.hover = true; });
    row.track.parentNode.addEventListener("pointerleave", function () { row.hover = false; });
  });

  /* ---------- Materias en móvil: puntos según el scroll horizontal ---------- */
  if (areasTrack) {
    areasTrack.addEventListener("scroll", function () {
      if (desk.matches) return;
      var cards = $$(".card", areasTrack); if (!cards.length) return;
      var paso = cards[0].offsetWidth + 16, i = clamp(Math.round(areasTrack.scrollLeft / paso), 0, cards.length - 1);
      areasPuntos.forEach(function (d, k) { d.classList.toggle("on", k === i); });
    }, { passive: true });
  }

  /* ---------- Menú móvil ---------- */
  var burger = $("#burger"), menu = $("#menu");
  function menuToggle(abrir) {
    body.classList.toggle("menu-open", abrir);
    burger.setAttribute("aria-expanded", abrir ? "true" : "false");
    burger.setAttribute("aria-label", abrir ? "Cerrar menú" : "Abrir menú");
    menu.setAttribute("aria-hidden", abrir ? "false" : "true");
  }
  if (burger && menu) {
    burger.addEventListener("click", function () { menuToggle(!body.classList.contains("menu-open")); });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menuToggle(false); }); });
    doc.addEventListener("keydown", function (e) { if (e.key === "Escape" && body.classList.contains("menu-open")) { menuToggle(false); burger.focus(); } });
    window.addEventListener("resize", function () { if (window.innerWidth >= 900 && body.classList.contains("menu-open")) menuToggle(false); });
  }

  /* ---------- Acordeón (uno abierto a la vez) ---------- */
  var acs = $$(".ac");
  acs.forEach(function (ac) {
    var btn = $("button", ac);
    btn.addEventListener("click", function () {
      var abierto = ac.classList.contains("open");
      acs.forEach(function (o) { o.classList.remove("open"); $("button", o).setAttribute("aria-expanded", "false"); });
      if (!abierto) { ac.classList.add("open"); btn.setAttribute("aria-expanded", "true"); }
    });
  });

  /* ---------- Formulario → WhatsApp + escrito en vivo ---------- */
  var form = $("#form"), fNombre = $("#f-nombre"), fMsg = $("#f-msg"), cuenta = $("#cuenta"), errN = $("#errNombre");
  var escrito = $("#escrito"), hojaP = $("#hojaP"), mostrado = "", objetivo = "";
  function materiaSel() { var r = $("input[name=materia]:checked", form); return r ? r.value : "por definir"; }
  function armarMensaje() {
    var nombre = (fNombre.value || "").trim(), msg = (fMsg.value || "").trim();
    return "Hola Lic. Georgina, soy " + (nombre || "…") + ". Me gustaría consultar un asunto de materia " + materiaSel() + "." + (msg ? " " + msg : "");
  }
  function actualizarEscrito() {
    objetivo = armarMensaje();
    if (cuenta) cuenta.textContent = fMsg.value.length + " / 400";
    if (reduce && escrito) { mostrado = objetivo; escrito.textContent = objetivo; }
  }
  if (form) {
    ["input", "change"].forEach(function (ev) { form.addEventListener(ev, actualizarEscrito); });
    actualizarEscrito();
    setInterval(function () {
      if (!escrito || mostrado === objetivo) return;
      if (objetivo.indexOf(mostrado) === 0) mostrado = objetivo.slice(0, mostrado.length + 2);
      else mostrado = mostrado.slice(0, Math.max(0, mostrado.length - 4));
      escrito.textContent = mostrado;
    }, 22);
    fNombre.addEventListener("input", function () { errN.textContent = ""; });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!(fNombre.value || "").trim()) {
        errN.textContent = "Escriba su nombre para que sepa con quién habla.";
        fNombre.focus(); return;
      }
      if (sinNumero) return;
      if (hojaP) hojaP.classList.add("sent");
      window.open(waLink(armarMensaje()), "_blank", "noopener");
    });
  }

  /* ---------- Botón flotante: etiqueta a los 6 s, una sola vez ---------- */
  var waBox = $("#wa");
  function startDemoWa() {
    if (!waBox || sinNumero) return;
    setTimeout(function () { waBox.classList.add("tag"); setTimeout(function () { waBox.classList.remove("tag"); }, 1000); }, 6000);
  }
})();
