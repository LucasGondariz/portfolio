// Lee los datos de /data y arma la página. Para editar contenido, cambiá los JSON, no este archivo.
(() => {
  const $ = (sel) => document.querySelector(`[data-slot="${sel}"]`);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const visibles = (arr) => (arr || []).filter((x) => x.publicado !== false).sort((a, b) => (a.orden ?? 99) - (b.orden ?? 99));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Versión de la web (la pone el workflow). Sirve para guardar los datos por sesión sin mezclar versiones.
  const VER = (document.currentScript && new URL(document.currentScript.src).searchParams.get("v")) || "dev";
  // Si el navegador mostró una página guardada de una versión anterior, recarga una vez la última
  if (/^[0-9a-f]{7}$/.test(VER)) {
    fetch("version.txt", { cache: "no-store" }).then((r) => (r.ok ? r.text() : "")).then((t) => {
      const nueva = t.trim();
      if (!/^[0-9a-f]{7}$/.test(nueva) || nueva === VER) return;
      try { if (sessionStorage.getItem(`pf:recarga:${nueva}`)) return; sessionStorage.setItem(`pf:recarga:${nueva}`, "1"); } catch { return; }
      const u = new URL(location.href);
      u.searchParams.set("v", nueva);
      location.replace(u.toString());
    }).catch(() => {});
  }

  const memo = {
    get(k) { try { const v = sessionStorage.getItem(`pf:${VER}:${k}`); return v ? JSON.parse(v) : null; } catch { return null; } },
    set(k, v) { try { sessionStorage.setItem(`pf:${VER}:${k}`, JSON.stringify(v)); } catch { /* sin almacenamiento */ } },
  };

  async function cargar(nombre, porDefecto) {
    const guardado = memo.get(nombre);
    if (guardado) return guardado;
    try {
      const r = await fetch(`data/${nombre}.json`, { cache: "no-cache" });
      if (!r.ok) throw new Error(r.status);
      const datos = await r.json();
      memo.set(nombre, datos);
      return datos;
    } catch (e) {
      console.error(`No se pudo leer data/${nombre}.json`, e);
      return porDefecto;
    }
  }

  const chips = (items, max) => {
    const list = items || [];
    const extra = max && list.length > max ? `<li class="chip-more">+${list.length - max}</li>` : "";
    return `<ul class="chips${max ? " chips--limit" : ""}">${list.map((t) => `<li>${esc(t)}</li>`).join("")}${extra}</ul>`;
  };
  const esMobile = () => window.matchMedia("(max-width: 640px)").matches;

  function bindPerfil(p) {
    document.querySelectorAll("[data-bind]").forEach((el) => {
      const v = p[el.dataset.bind];
      if (v) el.textContent = v; else if (el.dataset.bind !== "nombre") el.hidden = true;
    });
    const badge = $("badge");
    if (badge && p.badge) { badge.textContent = p.badge; badge.hidden = false; }
    if (p.resumen_corto) document.body.classList.add("has-corto");
    if (p.rol_corto) document.body.classList.add("has-rol-corto");

    const links = [
      p.linkedin && `<a href="${esc(p.linkedin)}" target="_blank" rel="noopener">LinkedIn ↗</a>`,
      p.github && `<a href="${esc(p.github)}" target="_blank" rel="noopener">GitHub ↗</a>`,
    ].filter(Boolean).join("");
    if ($("toplinks")) $("toplinks").innerHTML = links;

    if ($("cta")) $("cta").innerHTML = [
      `<a class="btn btn--primary" href="#implementaciones">Ver implementaciones</a>`,
      p.cv && `<a class="btn" href="${esc(p.cv)}" download>Descargar CV</a>`,
      `<a class="btn" href="#contacto">Contacto</a>`,
    ].filter(Boolean).join("");

    if ($("contacto")) $("contacto").innerHTML = [
      p.email && `<a class="btn btn--primary" href="mailto:${esc(p.email)}">${esc(p.email)}</a>`,
      p.linkedin && `<a class="btn" href="${esc(p.linkedin)}" target="_blank" rel="noopener">LinkedIn ↗</a>`,
      p.github && `<a class="btn" href="${esc(p.github)}" target="_blank" rel="noopener">GitHub ↗</a>`,
      p.cv && `<a class="btn" href="${esc(p.cv)}" download>Descargar CV</a>`,
    ].filter(Boolean).join("");

    if ($("cvlink") && p.cv) $("cvlink").innerHTML = `<a href="${esc(p.cv)}" download>Ver CV completo →</a>`;
    if ($("year")) $("year").textContent = new Date().getFullYear();
  }

  function reloj() {
    const el = $("clock");
    if (!el) return;
    const tick = () => (el.textContent = new Date().toLocaleTimeString("es-AR", { hour12: false }) + " ART");
    tick();
    setInterval(tick, 1000);
  }

  function logReplay(eventos) {
    const el = $("log");
    if (!el || !eventos.length) return;
    const MAX = 8;
    const linea = (ev) => {
      const t = new Date().toLocaleTimeString("es-AR", { hour12: false });
      return `<li><time>${t}</time><span class="lvl lvl--${esc(ev.nivel)}">${esc(ev.nivel)}</span><span class="svc">${esc(ev.servicio)}</span><span class="msg">${esc(ev.mensaje)}</span></li>`;
    };
    if (reduceMotion) { el.innerHTML = eventos.slice(0, MAX).map(linea).join(""); return; }
    let i = 0;
    const paso = () => {
      el.insertAdjacentHTML("beforeend", linea(eventos[i % eventos.length]));
      while (el.children.length > MAX) el.firstElementChild.remove();
      i++;
    };
    for (let k = 0; k < 4; k++) paso();
    setInterval(paso, 2200);
  }

  // Red de fondo del hero: nodos tenues y algunos paquetes que viajan por los enlaces
  function redFondo() {
    const el = $("net");
    if (!el) return;
    const N = [[60,70],[190,40],[330,90],[470,50],[600,110],[120,200],[260,230],[420,200],[560,250],[80,330],[220,360],[380,340],[520,370],[650,320]];
    const L = [[0,1],[1,2],[2,3],[3,4],[0,5],[1,6],[2,6],[3,7],[4,8],[5,6],[6,7],[7,8],[5,9],[6,10],[7,11],[8,12],[9,10],[10,11],[11,12],[12,13],[8,13]];
    const on = new Set([2, 7, 11]);
    const lines = L.map(([a, b]) => `<line x1="${N[a][0]}" y1="${N[a][1]}" x2="${N[b][0]}" y2="${N[b][1]}"/>`).join("");
    const nodes = N.map(([x, y], i) => `<circle class="n${on.has(i) ? " n--on" : ""}" cx="${x}" cy="${y}" r="${on.has(i) ? 3.5 : 2.5}" style="animation-delay:${i * .4}s"/>`).join("");
    const rutas = [[1, 2], [6, 7], [10, 11], [3, 7], [8, 12]];
    const pkts = reduceMotion ? "" : rutas.map(([a, b], i) =>
      `<circle class="pkt" r="2"><animateMotion dur="${3 + i * .7}s" begin="${i * 1.3}s" repeatCount="indefinite" path="M${N[a][0]},${N[a][1]} L${N[b][0]},${N[b][1]}"/></circle>`).join("");
    el.innerHTML = `<svg viewBox="0 0 700 420" preserveAspectRatio="xMidYMid slice">${lines}${nodes}${pkts}</svg>`;
  }

  // Aparición suave al entrar en pantalla, con un leve escalonado entre hermanos
  function revelar(selector) {
    const els = document.querySelectorAll(selector);
    if (reduceMotion || !("IntersectionObserver" in window)) return;
    els.forEach((el) => {
      el.classList.add("reveal");
      el.style.setProperty("--i", [...el.parentElement.children].indexOf(el) % 4);
    });
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
    }), { threshold: 0.12 });
    els.forEach((el) => io.observe(el));
  }

  // Brillo que sigue al mouse en las tarjetas de implementaciones
  function brillo() {
    document.querySelectorAll(".case").forEach((c) => c.addEventListener("pointermove", (e) => {
      const r = c.getBoundingClientRect();
      c.style.setProperty("--mx", `${e.clientX - r.left}px`);
      c.style.setProperty("--my", `${e.clientY - r.top}px`);
    }));
  }

  // Barra de progreso de lectura bajo la barra superior
  function progreso() {
    const el = document.querySelector(".progreso");
    if (!el) return;
    const upd = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      el.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
    };
    addEventListener("scroll", upd, { passive: true });
    addEventListener("resize", upd);
    upd();
  }

  // Miniatura animada (recreación) para la tarjeta que la tenga en los datos
  const miniaturaViva = (m) => `<div class="case__thumb case__live" aria-hidden="true">
      <div class="live__hd"><i>${esc((m.titulo || "M")[0])}</i>${esc(m.titulo)}<small>· recreación</small></div>
      <div class="live__msgs">
        <div class="live__bub live__b1"><b>${esc((m.titulo || "").split(" ")[0])}</b><span class="live__dot live__dot--alerta"></span>${esc(m.alerta)}<span class="live__ctx">${esc(m.detalle)}</span><span class="live__btn">${esc(m.boton)}</span></div>
        <div class="live__bub live__b2"><b>${esc((m.titulo || "").split(" ")[0])}</b><span class="live__dot"></span>${esc(m.resultado)}</div>
      </div>
    </div>`;

  // Transición tarjeta → caso: la imagen de la tarjeta se vuelve el encabezado del caso (View Transitions)
  function transicionCasos(impl) {
    const pista = $("implementaciones");
    pista.addEventListener("click", (e) => {
      const a = e.target.closest("a.case");
      if (!a) return;
      pista.querySelectorAll(".case__thumb").forEach((t) => (t.style.viewTransitionName = ""));
      const t = a.querySelector(".case__thumb");
      if (t) t.style.viewTransitionName = "caso-img";
      try { sessionStorage.setItem("pf:vt", a.dataset.id); } catch { /* nada */ }
    });
    // Precarga la primera imagen de cada caso cuando la sección aparece, para que la transición llegue con la imagen lista
    const sec = document.getElementById("implementaciones");
    if (sec && "IntersectionObserver" in window) {
      const io = new IntersectionObserver((es) => {
        if (!es.some((x) => x.isIntersecting)) return;
        io.disconnect();
        impl.forEach((c) => { if ((c.imagenes || [])[0]) new Image().src = c.imagenes[0].src; });
      }, { rootMargin: "200px" });
      io.observe(sec);
    }
  }

  // Al volver de un caso, la imagen vuelve a su tarjeta
  addEventListener("pagereveal", (e) => {
    document.querySelectorAll(".case__thumb").forEach((t) => (t.style.viewTransitionName = ""));
    if (!e.viewTransition || document.body.dataset.page === "caso") return;
    let id = null;
    try { id = sessionStorage.getItem("pf:vt"); } catch { /* nada */ }
    const a = id && document.querySelector(`a.case[data-id="${CSS.escape(id)}"]`);
    const t = a && a.querySelector(".case__thumb");
    if (!t) return;
    a.classList.add("is-in");
    const pista = a.parentElement;
    if (pista.scrollWidth > pista.clientWidth) pista.scrollLeft = a.offsetLeft - (pista.clientWidth - a.offsetWidth) / 2;
    t.style.viewTransitionName = "caso-img";
    e.viewTransition.finished.finally(() => (t.style.viewTransitionName = ""));
  });

  // Experiencia: el haz baja por la línea siguiendo el scroll y enciende cada puesto al alcanzarlo
  // (misma mecánica que el Timeline de Aceternity UI, sin React)
  function lineaTiempo() {
    const ol = $("experiencia");
    if (!ol) return;
    const jobs = [...ol.querySelectorAll(".job")];
    if (!jobs.length) return;
    ol.classList.add("timeline--viva");
    if (reduceMotion) { ol.style.setProperty("--largo", `${jobs[jobs.length - 1].offsetTop + 5}px`); ol.style.setProperty("--beam", `${jobs[jobs.length - 1].offsetTop + 5}px`); jobs.forEach((j) => j.classList.add("is-lit")); return; }
    const ultimo = jobs[jobs.length - 1];
    const upd = () => {
      const r = ol.getBoundingClientRect();
      const largo = ultimo.offsetTop + 5;
      ol.style.setProperty("--largo", `${largo}px`);
      const fin = Math.max(0, Math.min(largo, innerHeight * 0.6 - r.top - 6));
      ol.style.setProperty("--beam", `${Math.round(fin)}px`);
      jobs.forEach((j) => {
        const f = j.querySelector(".job__fecha");
        const y = (f || j).getBoundingClientRect().top - r.top + 8;
        j.classList.toggle("is-lit", y <= fin + 6);
      });
    };
    addEventListener("scroll", upd, { passive: true });
    addEventListener("resize", upd);
    upd();
  }

  // Caso: el flujo se recorre paso a paso, como un dato que viaja de una caja a la otra
  function flujoVivo() {
    const ol = document.querySelector(".flujo");
    if (!ol || reduceMotion) return;
    const lis = [...ol.children], PASO = 1300;
    let timers = [];
    const ciclo = () => {
      lis.forEach((l) => { l.classList.remove("is-on"); const f = l.querySelector(".flecha"); if (f) f.classList.remove("go"); });
      lis.forEach((l, k) => {
        timers.push(setTimeout(() => l.classList.add("is-on"), 200 + k * PASO));
        const f = l.querySelector(".flecha");
        if (f) timers.push(setTimeout(() => { void f.offsetWidth; f.classList.add("go"); }, 200 + k * PASO + 450));
      });
    };
    const io = new IntersectionObserver((es) => {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      ciclo();
      timers.push(setInterval(ciclo, lis.length * PASO + 1800));
    }, { threshold: 0.3 });
    io.observe(ol);
  }

  // Caso: comparación antes / después (solo si está publicada en los datos)
  function comparacion(cmp) {
    if (!cmp || cmp.publicado === false || !cmp.antes || !cmp.despues) return "";
    const lista = (l, cls) => `<div class="comp__wrap comp__wrap--${cls}"><ol>${(l.pasos || []).map((x) => `<li><span>${esc(x)}</span></li>`).join("")}</ol></div>`;
    return `<section class="comp" aria-label="Antes y después">
      <p class="eyebrow mono">// antes y después</p>
      <h2>${esc(cmp.titulo)}</h2>
      <div class="comp__seg" role="group" aria-label="Comparar">
        <button type="button" aria-pressed="true" data-m="antes">${esc(cmp.antes.etiqueta)}</button>
        <button type="button" aria-pressed="false" data-m="despues">${esc(cmp.despues.etiqueta)}</button>
      </div>
      <p class="comp__cifra mono" aria-live="polite">${esc(cmp.antes.cifra)}</p>
      ${lista(cmp.antes, "antes")}${lista(cmp.despues, "despues")}
    </section>`;
  }
  function comparacionEventos(main, cmp) {
    const sec = main.querySelector(".comp");
    if (!sec) return;
    sec.querySelectorAll(".comp__seg button").forEach((b) => b.addEventListener("click", () => {
      const desp = b.dataset.m === "despues";
      sec.classList.toggle("is-despues", desp);
      sec.querySelectorAll(".comp__seg button").forEach((x) => x.setAttribute("aria-pressed", x === b));
      sec.querySelector(".comp__cifra").textContent = desp ? cmp.despues.cifra : cmp.antes.cifra;
    }));
  }

  // Indicador del carrusel de implementaciones (solo se ve en celular)
  function carrusel() {
    const pista = $("implementaciones"), nav = $("carrusel");
    if (!pista || !nav) return;
    const cards = [...pista.querySelectorAll(".case")];
    if (cards.length < 2) return;
    nav.innerHTML = `<div class="carrusel__dots">${cards.map((c, i) =>
      `<button type="button" aria-label="Ver ${esc(c.querySelector("h3").textContent)}"></button>`).join("")}</div>
      <span class="carrusel__num mono"><b>1</b> / ${cards.length}</span>`;
    const dots = [...nav.querySelectorAll("button")], num = nav.querySelector("b");
    let actual = -1;
    const marcar = () => {
      const centro = pista.scrollLeft + pista.clientWidth / 2;
      let i = 0, mejor = Infinity;
      cards.forEach((c, k) => { const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - centro); if (d < mejor) { mejor = d; i = k; } });
      if (i === actual) return;
      actual = i;
      dots.forEach((d, k) => d.setAttribute("aria-current", k === i ? "true" : "false"));
      num.textContent = i + 1;
    };
    pista.addEventListener("scroll", marcar, { passive: true });
    window.addEventListener("resize", marcar);
    dots.forEach((d, k) => d.addEventListener("click", () => {
      const c = cards[k];
      pista.scrollTo({ left: c.offsetLeft - (pista.clientWidth - c.offsetWidth) / 2, behavior: reduceMotion ? "auto" : "smooth" });
    }));
    marcar();
  }

  async function home() {
    const [perfil, impl, logros, exp, skills, eventos] = await Promise.all([
      cargar("perfil", {}), cargar("implementaciones", []), cargar("logros", []),
      cargar("experiencia", []), cargar("skills", { dominios: [], formacion: [] }), cargar("eventos", []),
    ]);
    bindPerfil(perfil);
    reloj();

    const ls = visibles(logros);
    $("kpis").innerHTML = ls.filter((l) => l.hero).slice(0, 3)
      .map((l, i) => `<li style="--i:${i}"><strong>${esc(l.cifra)}</strong><span>${esc(l.titulo)}</span></li>`).join("");
    if (!esMobile()) { logReplay(eventos); redFondo(); }

    $("implementaciones").innerHTML = visibles(impl).map((c, i) => `
      <a class="case" href="caso.html?id=${encodeURIComponent(c.id)}" data-id="${esc(c.id)}">
        ${c.miniatura_viva ? miniaturaViva(c.miniatura_viva) : c.miniatura ? `<img class="case__thumb" src="${esc(c.miniatura)}" alt="" loading="lazy" width="960" height="540">` : ""}
        <div class="case__meta"><span>case_file/${String(i + 1).padStart(3, "0")}</span><span class="case__cat">${esc(c.categoria)}</span></div>
        <h3>${esc(c.nombre)}</h3>
        <p class="case__sub">${esc(c.subtitulo)}</p>
        <p>${esc(c.resumen)}</p>
        ${c.impacto ? `<span class="case__impact">impacto: ${esc(c.impacto)}</span>` : ""}
        ${chips(c.stack, 3)}
        <span class="case__open">Abrir →</span>
      </a>`).join("");

    carrusel();
    transicionCasos(visibles(impl));

    $("logros").innerHTML = ls.map((l) => `
      <li><strong>${esc(l.cifra)}</strong><h3>${esc(l.titulo)}</h3><p>${esc(l.texto)}</p></li>`).join("");

    $("experiencia").innerHTML = visibles(exp).map((j) => {
      const fecha = [j.desde, j.hasta].filter(Boolean).join(" — ");
      return `<li class="job">
        <div class="job__fecha">${esc(fecha)}</div>
        <div>
          <h3>${esc(j.rol)} <span>· ${esc(j.empresa)}</span></h3>
          ${j.resumen ? `<p class="job__resumen">${esc(j.resumen)}</p>` : ""}
          ${(j.logros || []).length ? `<details class="job__det"${esMobile() ? "" : " open"}><summary class="mono">Ver logros (${j.logros.length})</summary><ul class="items">${j.logros.map((x) => `<li><b>${esc(x.titulo)}:</b> ${esc(x.texto)}</li>`).join("")}</ul></details>` : ""}
          ${(j.stack || []).length ? chips(j.stack, 3) : ""}
        </div></li>`;
    }).join("");

    $("skills").innerHTML = (skills.dominios || []).map((d) => `
      <div class="skill"><h3>${esc(d.nombre)}</h3><ul>${d.items.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div>`).join("");
    $("formacion").innerHTML = (skills.formacion || []).map((f) => {
      const e = f.estado || "";
      const cls = /complet|finaliz|obtenid/i.test(e) ? "estado--ok" : /curso/i.test(e) ? "" : "estado--neutral";
      return `<li><span><b>${esc(f.titulo)}</b> · ${esc(f.institucion)}</span><span class="estado ${cls}">${esc(e)}</span></li>`;
    }).join("");

    brillo();
    lineaTiempo();
    progreso();
    revelar(".section__head, .case, .logros li, .job, .skill, .formacion li, .contacto > *");
  }

  async function caso() {
    const [perfil, impl] = await Promise.all([cargar("perfil", {}), cargar("implementaciones", [])]);
    bindPerfil(perfil);
    const id = new URLSearchParams(location.search).get("id");
    const c = visibles(impl).find((x) => x.id === id);
    const main = $("caso");
    if (!c) { main.innerHTML = `<a class="back" href="./#implementaciones">← Volver</a><h1>No encontré esa implementación</h1>`; return; }
    document.title = `${c.nombre} · ${perfil.nombre || "Portfolio"}`;
    const flujo = (c.flujo || []).length ? `<ol class="flujo" aria-label="Flujo">${c.flujo.map((n, i) =>
      `<li style="--i:${i}"><div class="nodo"><b>${String(i + 1).padStart(2, "0")}</b>${esc(n)}</div>${i < c.flujo.length - 1 ? '<span class="flecha" aria-hidden="true">→</span>' : ""}</li>`).join("")}</ol>` : "";
    const modulos = (c.modulos || []).length ? `<div class="modulos">${c.modulos.map((m) =>
      `<div class="bloque"><h2>${esc(m.nombre)}</h2><p>${esc(m.texto)}</p></div>`).join("")}</div>` : "";
    const imgs = c.imagenes || [];
    const galeria = imgs.length ? `
      <div class="galeria">
        <button class="galeria__main" type="button" aria-label="Ver imagen ampliada">
          <img src="${esc(imgs[0].src)}" alt="${esc(imgs[0].alt)}">
          <span class="galeria__zoom mono">ampliar ⤢</span>
        </button>
        ${imgs.length > 1 ? `<div class="galeria__thumbs">${imgs.map((im, i) =>
          `<button type="button" class="${i === 0 ? "is-on" : ""}" data-i="${i}" aria-label="Imagen ${i + 1}"><img src="${esc(im.src)}" alt="" loading="lazy"></button>`).join("")}</div>` : ""}
      </div>` : "";
    main.innerHTML = `
      <a class="back" href="./#implementaciones">← Volver a implementaciones</a>
      <div class="caso__top${imgs.length ? "" : " caso__top--solo"}">
        ${galeria}
        <div class="caso__info">
          <div class="caso__titulo">
            ${c.icono ? `<img class="caso__icono" src="${esc(c.icono)}" alt="" width="56" height="56">` : ""}
            <h1>${esc(c.nombre)}</h1>
          </div>
          <p class="caso__sub">${esc(c.subtitulo)}</p>
          <p class="caso__resumen">${esc(c.resumen)}</p>
          ${c.impacto ? `<p class="case__impact">impacto: ${esc(c.impacto)}</p>` : ""}
          ${chips(c.stack)}
        </div>
      </div>
      ${comparacion(c.comparacion)}${flujo}${modulos}
      <div class="bloques">
        <div class="bloque"><h2>Problema</h2><p>${esc(c.problema)}</p></div>
        <div class="bloque"><h2>Solución</h2><p>${esc(c.solucion)}</p></div>
        <div class="bloque"><h2>Resultado</h2><p>${esc(c.resultado)}</p></div>
      </div>
      <dialog class="lightbox" aria-label="Imagen ampliada"><img alt=""><span class="mono">cerrar ✕</span></dialog>`;

    if (imgs.length) {
      const mainImg = main.querySelector(".galeria__main img");
      const dlg = main.querySelector(".lightbox");
      let actual = 0;
      main.querySelectorAll(".galeria__thumbs button").forEach((b) => b.addEventListener("click", () => {
        actual = Number(b.dataset.i);
        mainImg.src = imgs[actual].src; mainImg.alt = imgs[actual].alt;
        main.querySelectorAll(".galeria__thumbs button").forEach((x) => x.classList.toggle("is-on", x === b));
      }));
      main.querySelector(".galeria__main").addEventListener("click", () => {
        const im = dlg.querySelector("img"); im.src = imgs[actual].src; im.alt = imgs[actual].alt;
        dlg.showModal();
      });
      dlg.addEventListener("click", () => dlg.close());
    }
    comparacionEventos(main, c.comparacion);
    flujoVivo();
    progreso();
    revelar(".comp, .flujo, .modulos .bloque, .bloques .bloque");
  }

  document.body.dataset.page === "caso" ? caso() : home();
})();
