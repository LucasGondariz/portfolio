# CLAUDE.md · Portfolio de Lucas Gondariz

Guía para cualquier sesión de Claude (o Claude Code) que trabaje en este repo.

## Qué es

Portfolio personal de Lucas, supervisor de NOC en Buenos Aires. Muestra solo trabajo del NOC: implementaciones (Meribot, MeriChat, MeriWA, MeriBoard), logros con cifra, experiencia, skills y contacto. Los proyectos personales quedan fuera por ahora.

Público: recruiters y clientes. Tiene que entenderse en 30 segundos qué hace Lucas y qué resultados logró.

## Cómo está hecho

- Sitio estático sin build: `index.html`, `caso.html` (detalle de una implementación vía `?id=`), `assets/css/styles.css`, `assets/js/app.js`.
- Todo el contenido vive en `data/*.json`. El código solo renderiza. **Para cambiar contenido, editá los JSON, no el HTML.**
- Publicación: `.github/workflows/publicar.yml` valida los JSON y publica en GitHub Pages (fuente: GitHub Actions). Dominio: gondariz.com (Cloudflare, DNS only).
- Ítems con `"publicado": false` no se muestran; `"orden"` define la posición.

## Estilo

- Tema oscuro de consola de NOC. Colores con significado: verde `#22C55E` = OK y acento, ámbar `#F59E0B` = advertencia, rojo `#EF4444` = solo incidentes.
- Fondo `#0B1220`, tarjetas `#111A2E`, texto `#E2E8F0`, secundario `#94A3B8`. Contraste mínimo WCAG AA (4,5:1).
- Tipografías: Inter (texto) y JetBrains Mono (etiquetas, cifras, log).
- Orden de la página: hero (texto + panel `noc.status` con log) → implementaciones → logros (menos peso visual) → experiencia → skills y formación → contacto.
- Referencias: brittanychiang.com (claridad, experiencia), kingpin-v1.github.io/network-portfolio (links de contacto), portfolio.lautim.workers.dev (panel y log), portfolio-callegari.vercel.app (badge y skills por dominio, pero evitar el aire de plantilla).
- Movimiento suave y siempre respetando `prefers-reduced-motion`. La primera pantalla queda quieta; el movimiento va donde muestra trabajo:
  - Tarjeta → caso con View Transitions (la imagen de la tarjeta pasa a ser el encabezado del caso). Los datos se guardan por sesión para que el caso se dibuje antes del primer cuadro.
  - Miniatura viva: recreación animada en la tarjeta que tenga `miniatura_viva` en `implementaciones.json` (rotulada "recreación").
  - Experiencia: línea de tiempo con fecha fija al costado y un haz que baja con el scroll (adaptado del Timeline de Aceternity UI, MIT). Caso: el flujo se recorre paso a paso.
  - Antes/después en el caso: campo `comparacion`; no se muestra mientras tenga `"publicado": false`.
  - Barra de progreso de lectura bajo la barra superior.

## Reglas de contenido (obligatorias)

- Nunca nombrar bancos ni clientes, ni poner IPs, hostnames reales, chat IDs, tokens o capturas sin anonimizar. El repo es público.
- El log del inicio es un replay de eventos anonimizados y debe estar rotulado así; no presentarlo como telemetría real.
- Cada logro necesita una cifra confirmada por Lucas. No inventar métricas.
- Español rioplatense, tono profesional y concreto.
- Mensajes de commit neutros y descriptivos del cambio visible ("Actualiza experiencia", "Ajusta estilos"). Nunca mencionar clientes, bancos, empleadores anteriores ni qué se ocultó o anonimizó: el historial es público.

## Revisión

Antes de cerrar un cambio visual: abrir la web con `python -m http.server`, revisar en 1440 px y 375 px de ancho, contraste, y que se entienda el perfil en la primera pantalla.

## Pendiente (datos que faltan de Lucas)

Badge de estado, CV en PDF, foto (sí/no), cantidad de sitios monitoreados, capturas anonimizadas, versión en inglés. Certificaciones: no figura ninguna en LinkedIn. Experiencia y formación tomadas de linkedin.com/in/gondariz (dic. 2026).

Empleadores a mostrar: Meridiana (actual) y COS Mantenimiento (Operador NOC, dic. 2019 – dic. 2025). Nunca nombrar el banco donde prestaba servicio.
