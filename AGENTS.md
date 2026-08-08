<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Portafolio ARVORCO — Máximo Vasco Aguilar

Portafolio académico de un estudiante de Arquitectura (VIII ciclo, U. de Lima).
Una sola app Next.js, contenido estático en el repo, sin base de datos. Idioma:
**español**. Deploy: **Docker + Cloud Run (GCP)** — el deploy lo ejecuta siempre
Carlos, nunca Claude.

El diseño definitivo (integrado el 2026-07-23) vive como referencia de solo
lectura en `design_handoff_portafolio/` (README + tokens.css + screens HTML).
Fidelidad alta: ante cualquier duda visual, esa carpeta es la fuente de verdad.

## Stack

- Next.js 16 (App Router, `src/`, alias `@/*`), TypeScript, Tailwind CSS v4
  (tokens vía `@theme` en `src/app/globals.css`; no hay tailwind.config).
- Tipografía Archivo (next/font/google, pesos 400/700/900). Estética editorial:
  blanco frío `#F7F8FA` / azul marino `#0E2247`, esquinas rectas, sin sombras,
  divisores 1px, hovers instantáneos (sin transition).
- Scroll: Lenis (`SmoothScroll.tsx`). Entradas above-the-fold: clase CSS `.enter`
  (el HTML SSR llega VISIBLE — nunca `opacity:0` inline arriba del fold).
  Reveals below-fold: `.reveal` (CSS + IntersectionObserver) con fallback
  `<noscript>`. `prefers-reduced-motion` respetado.
- Pipeline de PDF (dev-time, no runtime): `pdf-to-img` + `sharp`.
- `next.config.ts`: `output: "standalone"`, imágenes sin optimizador runtime.
  **No modificar sin coordinarlo.**
- Trampa Tailwind v4: `text-[var(--x)]` compila como COLOR; para tamaños usar
  `text-[length:var(--x)]` o utilidades del theme.

## Rutas

- `/` — Inicio: hero navy, sobre mí + stats, habilidades, proceso, proyectos
  destacados, CTA.
- `/proyectos` — índice + 2 fichas con visor de láminas (anclas `#p01`/`#p02`).
- `/contacto` — HABLEMOS., datos, redes, CV descargable (`public/cv.pdf`).

## Contenido y PDFs

- `content/site.json` (`SiteContent`) y `content/projects.json` (`Project[]`) —
  todo el copy editable. Tipos en `src/lib/types.ts`.
- `content/pdf/{sync-urb,vivienda-mixta}.pdf` — PDFs fuente de los catálogos.
- `public/pdf/{id}/` — generado por `npm run pdf:process`: AVIF/WebP por página
  en anchos [640,1280,1920] + `manifest.json` (`PdfManifest`, **interfaz
  intocable**: el pipeline depende de ella) + `source.pdf`.
- Visor (`PdfLightbox.tsx`): lámina 0 = portada JPEG (`public/images/site/`),
  láminas 1..n = imágenes del manifest. Navegación circular, contador
  "Lámina NN / NN" (total = pageCount+1), puntos, etiquetas por lámina
  (`laminaLabels`, longitud = pageCount+1). Nada de pdf.js en runtime.

## Comandos

- `npm run dev` / `npm run build` / `npm start`
- `npm run pdf:process [ruta.pdf] [id]` — regenerar un catálogo si cambia el PDF
- `npm run pdf:sample` — PDF de prueba para el pipeline (no usado por la web)
- `./deploy.sh` — deploy a Cloud Run (guía en `docs/deploy.md`). **Solo Carlos.**

## Convenciones

- Componentes de servidor por defecto; `"use client"` solo con interacción.
- Texto visible al usuario: español. Nada de sombras/gradientes/transiciones
  que no estén en el diseño.
- Servidor de producción local de verificación: puerto 3777 (standalone).
