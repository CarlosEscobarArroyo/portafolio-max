# syntax=docker/dockerfile:1
#
# Build multi-stage para el portfolio (Next.js 16, output: "standalone").
# Pensado para Cloud Run: ver docs/deploy.md para el flujo completo.
#
# Decisión de imagen base: node:22-alpine en las tres fases.
#   - Next.js 16 exige Node >=20.9 (ver "engines" en node_modules/next/package.json);
#     usamos 22 porque coincide con la versión usada en desarrollo.
#   - La única dependencia nativa del repo es `sharp`, y es devDependency
#     usada solo por scripts/process-pdf.mjs (pipeline de PDF, dev-time).
#     `next build` no la importa desde src/, así que el output file
#     tracing de Next NUNCA la copia a .next/standalone/node_modules: su
#     compatibilidad con musl (alpine) es irrelevante para la imagen final,
#     solo tiene que poder instalarse en la fase `deps`. sharp >=0.32
#     publica binarios prebuilt para linux-musl-x64, así que `npm ci`
#     dentro de esta imagen (arquitectura Linux, que es la que importa
#     porque se instala DENTRO del contenedor) no debería fallar.
#   - alpine da una imagen final más pequeña -> arranques en frío más
#     rápidos, relevante con min-instances=0 en Cloud Run.
#   - Si en algún momento surgen problemas de compatibilidad nativa,
#     cambiar esta única línea a `node:22-bookworm-slim` (glibc) es
#     suficiente; el resto del Dockerfile no depende de alpine.
FROM node:22-alpine AS base

# ---------------------------------------------------------------------
# deps: instala dependencias con npm ci (incluye devDependencies: hacen
# falta typescript y @tailwindcss/postcss para compilar en la fase build)
# ---------------------------------------------------------------------
FROM base AS deps
# libc6-compat: recomendado por la guía oficial de Next.js para alpine
# (algunos paquetes con bindings nativos lo esperan en tiempo de install).
RUN apk add --no-cache libc6-compat
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# ---------------------------------------------------------------------
# builder: compila la app. Las imágenes del PDF ya están commiteadas en
# public/ (el pipeline de PDF corre en la máquina de dev, no aquí) y los
# componentes de servidor leen content/*.json y public/pdf/*/manifest.json
# con fs durante `next build` para generar las páginas (ver AGENTS.md).
# Por eso necesitamos el árbol completo del repo (COPY . .), no solo src/.
# ---------------------------------------------------------------------
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# ---------------------------------------------------------------------
# runner: imagen mínima de producción. El server.js que genera
# output: "standalone" NO copia automáticamente public/ ni .next/static
# (por diseño: Next asume que sueles servirlos desde una CDN aparte), hay
# que copiarlos a mano — ver node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/output.md.
# ---------------------------------------------------------------------
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
# Cloud Run inyecta PORT (por defecto 8080) y espera que el proceso
# escuche en 0.0.0.0; el server.js standalone respeta las env vars
# PORT/HOSTNAME (documentado en el output.md citado arriba).
ENV HOSTNAME=0.0.0.0
ENV PORT=8080

# Usuario no-root
RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs

COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# content/*.json (site.json, projects.json): el output file tracing de
# Next debería incluirlos solo ya que se leen con fs durante el build
# (nft trackea fs.readFileSync con rutas estáticas), y el sitio hoy es
# estático de facto (sin DB, sin params dinámicos en runtime). Aun así se
# copian aquí explícitamente como cinturón y tirantes: son JSON pequeños,
# y así el runtime no depende de que el tracing haya adivinado bien todas
# las rutas de fs si en el futuro algún componente pasa a leerlos por
# request (ISR, revalidación, etc.) en vez de solo en build. El PDF
# fuente (content/pdf/*.pdf) NO se copia: no lo necesita el runtime, solo
# el pipeline de dev (ver .dockerignore).
COPY --from=builder --chown=nextjs:nodejs /app/content ./content

USER nextjs

EXPOSE 8080

CMD ["node", "server.js"]
