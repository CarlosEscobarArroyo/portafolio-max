# Handoff: Portafolio web — Máximo Vasco Aguilar (Arvorco)

## Overview
Portafolio académico de un estudiante de Arquitectura (VIII ciclo, Universidad de Lima). Tres páginas enlazadas: **Inicio** (hero, sobre mí, habilidades, proceso, proyectos destacados, CTA), **Proyectos** (índice + 2 catálogos de láminas PDF navegables) y **Contacto** (datos, redes, CV descargable). Estética editorial: tipografía Archivo en negro/azul marino, esquinas rectas, sin sombras, divisores de 1px, acentos en azul.

## About the Design Files
Los archivos de `screens/` son **referencias de diseño creadas en HTML** (prototipos con la apariencia y comportamiento final), no código de producción. La tarea es **recrear estos diseños en el entorno del proyecto destino** usando sus patrones existentes. Nota técnica: son "Design Components" — el markup relevante está entre `<x-dc>` y `</x-dc>` con **todos los estilos inline** (valores exactos, sin clases), y la lógica JS está en el `<script data-dc-script>` al final. Ignora `support.js`; `{{ ... }}` son huecos de plantilla resueltos por la lógica.

## Fidelity
**High-fidelity.** Colores, tamaños, espaciados y copy son finales; recrear píxel a píxel.

## Screens / Views

### 1. Inicio (`screens/Inicio.dc.html`)
- **Header sticky** (todas las páginas): fondo `--bg`, borde inferior 1px `--ink`, padding 18px 48px. Logo = cuadrado 14px `--accent` + "ARVORCO" 12px/900/ls 0.22em. Nav 3 links 11px/700/uppercase/ls 0.2em, activo con border-bottom 2px `--accent`. Tagline derecha 9px `--muted`.
- **Hero**: fondo `#0E2247`, texto `#F7F8FA`. Grid 1.05fr/1fr, gap 56px, padding 72px 48px 88px. Izq: nombre 13px/900, subtítulo 11px `#EDF1F6`, titular "ARQUITEC-TURA." con punto blanco, flechas decorativas 34px borde 1px, chip "2026" blanco, párrafo 13px `#E6EBF2`, firma de 3 cuadrados 12px (blanco frío / `#3D5A8C` / blanco). Der: foto 480px con bloque blanco desplazado -24px detrás (foto actual: `assets/hero.jpeg`).
- **Sobre mí**: grid 220px/1fr/320px, gap 56px. Kicker "01 — Sobre mí" + barra 48×3px `--accent`. H2 32px/900. Párrafo 13px `--ink-soft`. 3 stats (26px/900 + label 10px): VIII ciclo / 02 proyectos / 03 años en ARVOAGUI SAC. Retrato 340px (`assets/retrato.jpeg`).
- **Habilidades**: grid 4 columnas dentro de borde 1px `--ink`, celdas separadas por border-right, padding 28px 24px 36px. Número 12px/900 `--accent-text`, título 17px/900/uppercase, texto 12px. (Diseño arquitectónico / Modelado 3D y BIM / Dibujo técnico / Coordinación y gestión).
- **Proceso**: fondo `#0E2247`. 4 columnas gap 40px, cada una con border-top 1px `#2A466F`, número 40px/900 blanco, título 15px/900/uppercase, texto 12px `#E6EBF2`. (Escucha/Concepto/Desarrollo/Entrega).
- **Proyectos destacados**: grid auto-fill minmax(320px,1fr) gap 40px 32px. Card = imagen 280px + fila título 16px/900 y año 11px `--accent-text` sobre border-top 1px + tipo 11px `--muted`. 2 cards → enlazan a Proyectos#p01/#p02. Portadas: `assets/portada-sync-urb.jpeg`, `assets/portada-vivienda.jpeg`.
- **CTA contacto**: fondo `--ink`, titular clamp(44-76px), botón blanco "ESCRÍBEME →" (padding 16px 28px). Footer: border-top `#2A3348`, 10px `#D8DFE9`.

### 2. Proyectos (`screens/Proyectos.dc.html`)
- **Cabecera índice**: fondo `#0E2247`. Grid 1fr/380px. H1 "PROYECTOS." + párrafo. Índice: 2 filas con border-top `#3D5A8C` (nº 12px blanco, nombre 13px/700, nº láminas 11px).
- **Ficha de proyecto** (×2, la 2ª con fondo `#DBE4F1`): grid 340px/1fr gap 56px, padding 64px 48px, columna izquierda sticky (top 96px): kicker, H2 38px/900/uppercase con punto `--accent-text`, descripción 12px, lista "Detalles:" con viñetas cuadradas 8px `--accent`, botón "DESCARGAR PDF ↓" fondo `--ink`.
- **Visor catálogo**: canvas dentro de borde 1px `--ink` fondo blanco; barra inferior (mismo borde) con flechas ← → (38px, borde 1px, hover `#C9D8EE`), contador "LÁMINA 01 / 09" 11px/700, puntos 10px (activo `--accent`, inactivo `--bg`, borde 1px). Debajo, etiqueta de lámina 10px `--muted`. **Comportamiento**: lámina 0 = imagen de portada (assets), láminas 1..n = páginas del PDF renderizadas con pdf.js (pdfjs-dist@4.10.38, escala = min(2, anchoCanvas×dpr/anchoPágina)); navegación circular; estado "CARGANDO LÁMINA…" superpuesto; cancelar render pendiente al cambiar (RenderingCancelledException).
- **Proyecto 01 — SYNC-URB**: puente orgánico de conexión directa a la Estación La Cultura por la Vía Expresa Javier Prado, Lima. 8 láminas (`assets/sync-urb.pdf`). Etiquetas: Portada, A-01 Plot plan, A-02 Cortes generales, A-03/A-04 Plantas de nivel, A-05 Elevaciones, A-06 Cortes, A-07 Detalles, A-08 Vistas.
- **Proyecto 02 — Vivienda Familiar Mixta**: Calle Aricota 106, Santiago de Surco, Lima; curso RAR226; escalas 1:50–1:100; 7 láminas (`assets/vivienda-mixta.pdf`). Etiquetas: Portada, A-01 Emplazamiento, A-02/A-03 Plantas, A-04 Cortes, A-05 Elevaciones, A-06 Detalles, A-07 Vistas.
- **CTA + footer** igual que Inicio ("¿Te interesa mi trabajo?").

### 3. Contacto (`screens/Contacto.dc.html`)
- Grid 1.1fr/1fr gap 64px. Izq: H1 "HABLEMOS." + párrafo (busca prácticas preprofesionales) + lista de filas con border-top 1px: Correo maxy029wqf3@gmail.com, Teléfono +51 953 428 673, Ciudad Lima Perú, Redes (Instagram/LinkedIn/Behance, 12px/700 con subrayado 2px `--accent`). Indicador: punto 10px redondo `--accent-text` + "DISPONIBLE PARA PRÁCTICAS PREPROFESIONALES — 2026".
- Der: foto 420px con bloque desplazado detrás + caja borde 1px "CURRÍCULUM EN PDF" con botón oscuro "DESCARGAR ↓" → `assets/cv.pdf`.
- Footer oscuro simple.

## Interactions & Behavior
- Navegación entre páginas por links del header; índice de Proyectos usa anchors #p01/#p02.
- Hovers instantáneos (sin transición): links → `--accent-text`; botón claro CTA → gris más claro; botón oscuro → `#12325C`; flechas/puntos del visor → `#C9D8EE`.
- Visor de láminas: ver comportamiento arriba. Botones de descarga usan atributo `download` con nombre amigable.
- Responsive: titulares con clamp(); grid de destacados auto-fill. Los grids de columnas fijas no tienen breakpoints definidos — decidir en la implementación.
- Las fotos en el prototipo usan un componente drag-and-drop (`image-slot.js`); en producción son `<img>` normales con `object-fit: cover`.

## State Management (página Proyectos)
- Por visor: página actual (0-index), total (numPages+1 por la portada), cargando (bool), token de render para descartar renders obsoletos.
- Carga de PDFs en mount; total se actualiza al resolver.

## Design Tokens
Ver `tokens.css` (los HTML usan valores literales inline; tokens extraídos de ahí).

## Assets (`assets/`)
- `hero.jpeg` — foto hero Inicio (rascacielos b/n claro)
- `retrato.jpeg` — retrato en Sobre mí y Contacto
- `portada-sync-urb.jpeg` — render puente (card + lámina 0 del catálogo 1)
- `portada-vivienda.jpeg` — render vivienda (card + lámina 0 del catálogo 2)
- `sync-urb.pdf` — 8 láminas
- `vivienda-mixta.pdf` — 7 láminas
- `cv.pdf` — currículum
- Tipografía: **Archivo** (Google Fonts), pesos 400/700/900 → `https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700;900&display=swap`

## Files
- `screens/Inicio.dc.html`, `screens/Proyectos.dc.html`, `screens/Contacto.dc.html` — fuente de verdad del diseño
- `screens/image-slot.js` — solo para abrir los prototipos; no portar
- `tokens.css` — tokens extraídos
