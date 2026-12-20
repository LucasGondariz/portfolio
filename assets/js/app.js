// Lee los datos de /data y arma la página. Para editar contenido, cambiá los JSON, no este archivo.
(() => {
  const $ = (sel) => document.querySelector(`[data-slot="${sel}"]`);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const visibles = (arr) => (arr || []).filter((x) => x.publicado !== false).sort((a, b) => (a.orden ?? 99) - (b.orden ?? 99));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  async function cargar(nombre, porDefecto) {
    try {
      const r = await fetch(`data/${nombre}.json`, { cache: "no-cache" });
      if (!r.ok) throw new Error(r.status);
      return await r.json();
    } catch (e) {
      console.error(`No se pudo leer data/${nombre}.json`, e);
      return porDefecto;
    }
  }

  const chips = (items) => `<ul class="chips">${(items || []).map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`;

  function bindPerfil(p) {
    document.querySelectorAll("[data-bind]").forEach((el) => {
      const v = p[el.dataset.bind];
      if (v) el.textContent = v; else if (el.dataset.bind !== "nombre") el.hidden = true;
    });
    const badge = $("badge");
    if (badge && p.badge) { badge.textContent = p.badge; badge.hidden = false; }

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

  async function home() {
    const [perfil, impl, logros, exp, skills, eventos] = await Promise.all([
      cargar("perfil", {}), cargar("implementaciones", []), cargar("logros", []),
      cargar("experiencia", []), cargar("skills", { dominios: [], formacion: [] }), cargar("eventos", []),
    ]);
    bindPerfil(perfil);
    reloj();

    const ls = visibles(logros);
    $("kpis").innerHTML = ls.filter((l) => l.hero).slice(0, 3)
      .map((l) => `<li><strong>${esc(l.cifra)}</strong><span>${esc(l.titulo)}</span></li>`).join("");
    logReplay(eventos);

    $("implementaciones").innerHTML = visibles(impl).map((c, i) => `
      <a class="case" href="caso.html?id=${encodeURIComponent(c.id)}">
        <div class="case__meta"><span>case_file/${String(i + 1).padStart(3, "0")}</span><span class="case__cat">${esc(c.categoria)}</span></div>
        <h3>${esc(c.nombre)}</h3>
        <p class="case__sub">${esc(c.subtitulo)}</p>
        <p>${esc(c.resumen)}</p>
        ${c.impacto ? `<span class="case__impact">impacto: ${esc(c.impacto)}</span>` : ""}
        ${chips(c.stack)}
        <span class="case__open">Abrir →</span>
      </a>`).join("");

    $("logros").innerHTML = ls.map((l) => `
      <li><strong>${esc(l.cifra)}</strong><h3>${esc(l.titulo)}</h3><p>${esc(l.texto)}</p></li>`).join("");

    $("experiencia").innerHTML = visibles(exp).map((j) => {
      const fecha = [j.desde, j.hasta].filter(Boolean).join(" — ");
      return `<li class="job">
        <div class="job__fecha">${esc(fecha)}</div>
        <div>
          <h3>${esc(j.rol)} <span>· ${esc(j.empresa)}</span></h3>
          ${j.resumen ? `<p class="job__resumen">${esc(j.resumen)}</p>` : ""}
          ${(j.logros || []).length ? `<ul class="items">${j.logros.map((x) => `<li><b>${esc(x.titulo)}:</b> ${esc(x.texto)}</li>`).join("")}</ul>` : ""}
          ${(j.stack || []).length ? chips(j.stack) : ""}
        </div></li>`;
    }).join("");

    $("skills").innerHTML = (skills.dominios || []).map((d) => `
      <div class="skill"><h3>${esc(d.nombre)}</h3><ul>${d.items.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div>`).join("");
    $("formacion").innerHTML = (skills.formacion || []).map((f) => {
      const e = f.estado || "";
      const cls = /complet|finaliz|obtenid/i.test(e) ? "estado--ok" : /curso/i.test(e) ? "" : "estado--neutral";
      return `<li><span><b>${esc(f.titulo)}</b> · ${esc(f.institucion)}</span><span class="estado ${cls}">${esc(e)}</span></li>`;
    }).join("");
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
      `<li><div class="nodo"><b>${String(i + 1).padStart(2, "0")}</b>${esc(n)}</div>${i < c.flujo.length - 1 ? '<span class="flecha" aria-hidden="true">→</span>' : ""}</li>`).join("")}</ol>` : "";
    const modulos = (c.modulos || []).length ? `<div class="modulos">${c.modulos.map((m) =>
      `<div class="bloque"><h2>${esc(m.nombre)}</h2><p>${esc(m.texto)}</p></div>`).join("")}</div>` : "";
    main.innerHTML = `
      <a class="back" href="./#implementaciones">← Volver a implementaciones</a>
      <h1>${esc(c.nombre)}</h1>
      <p class="caso__sub">${esc(c.subtitulo)}</p>
      <p class="caso__resumen">${esc(c.resumen)}</p>
      ${flujo}${modulos}
      <div class="bloques">
        <div class="bloque"><h2>Problema</h2><p>${esc(c.problema)}</p></div>
        <div class="bloque"><h2>Solución</h2><p>${esc(c.solucion)}</p></div>
        <div class="bloque"><h2>Resultado</h2><p>${esc(c.resultado)}</p></div>
      </div>
      ${chips(c.stack)}`;
  }

  document.body.dataset.page === "caso" ? caso() : home();
})();
