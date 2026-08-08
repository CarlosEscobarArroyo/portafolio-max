# Deploy a Cloud Run

Guía paso a paso para desplegar este portfolio (Next.js 16, `output:
"standalone"`) en **Google Cloud Run** usando **Cloud Build** y
**Artifact Registry**. Es un sitio sin base de datos ni secretos, con
tráfico bajo (portfolio personal), así que la infraestructura está
pensada para ser lo más barata y simple posible.

Ficheros relevantes:

- `Dockerfile` — build multi-stage (deps → build → runner mínimo no-root).
- `.dockerignore` — qué queda fuera del contexto de build.
- `cloudbuild.yaml` — build de la imagen, push a Artifact Registry y
  deploy a Cloud Run.
- `deploy.sh` — wrapper de `gcloud builds submit` con defaults sensatos.

## 1. Prerequisitos

1. **Cuenta de Google Cloud con billing habilitado.** Cloud Run,
   Artifact Registry y Cloud Build funcionan con "pay as you go"; hace
   falta una cuenta de facturación vinculada al proyecto aunque, con el
   tráfico esperado, el coste probable sea 0 € (ver [§6](#6-costes-aproximados)).
2. **Un proyecto de GCP** (nuevo o existente). Anota su `PROJECT_ID`.
3. **`gcloud` CLI** instalado y autenticado:

   ```bash
   # instalar: https://cloud.google.com/sdk/docs/install
   gcloud init
   gcloud auth login
   gcloud config set project glamour-peru-dw
   ```

4. **Docker** — no hace falta tenerlo instalado localmente: el build de
   la imagen lo ejecuta Cloud Build en la nube (`gcloud builds submit`
   sube el código y Cloud Build corre `docker build` por ti). Docker
   local solo es útil si quieres probar la imagen en tu máquina antes de
   desplegar (ver [§4](#4-verificación-opcional-antes-de-desplegar)).

## 2. Setup one-time del proyecto GCP

Estos pasos se hacen **una sola vez** por proyecto.

### 2.1 Habilitar las APIs necesarias

```bash
gcloud services enable \
  run.googleapis.com \
  cloudbuild.googleapis.com \
  artifactregistry.googleapis.com \
  --project=glamour-peru-dw
```

### 2.2 Crear el repositorio de Artifact Registry

Repositorio Docker donde se guardan las imágenes construidas. La región
por defecto en `cloudbuild.yaml`/`deploy.sh` es `southamerica-west1`
(Santiago de Chile) — ver razonamiento en §9 (Notas de diseño).

```bash
gcloud artifacts repositories create web \
  --repository-format=docker \
  --location=southamerica-west1 \
  --description="Imágenes Docker del portfolio" \
  --project=glamour-peru-dw
```

(`web` es el `_REPO` por defecto en `cloudbuild.yaml`; si usas otro
nombre, exporta `REPO=otro-nombre` al llamar a `deploy.sh`.)

### 2.3 Dar permisos a la service account de Cloud Build

Cloud Build necesita permiso para desplegar en Cloud Run y para actuar
como la service account que ejecuta el servicio. En proyectos GCP
recientes, la SA por defecto de Cloud Build **ya no tiene el rol Editor
automáticamente**, así que hay que concederlo a mano:

```bash
PROJECT_ID=glamour-peru-dw
PROJECT_NUMBER=$(gcloud projects describe "$PROJECT_ID" --format='value(projectNumber)')
CLOUDBUILD_SA="${PROJECT_NUMBER}@cloudbuild.gserviceaccount.com"

gcloud projects add-iam-policy-binding "$PROJECT_ID" \
  --member="serviceAccount:${CLOUDBUILD_SA}" \
  --role="roles/run.admin"

gcloud projects add-iam-policy-binding "$PROJECT_ID" \
  --member="serviceAccount:${CLOUDBUILD_SA}" \
  --role="roles/iam.serviceAccountUser"

gcloud projects add-iam-policy-binding "$PROJECT_ID" \
  --member="serviceAccount:${CLOUDBUILD_SA}" \
  --role="roles/artifactregistry.writer"
```

- `roles/run.admin` — crear/actualizar el servicio de Cloud Run.
- `roles/iam.serviceAccountUser` — poder "actuar como" la service
  account que ejecuta el contenedor en Cloud Run (necesario para poder
  desplegar, aunque no se use una SA custom para el runtime).
- `roles/artifactregistry.writer` — subir (`docker push`) las imágenes
  al repo creado en el paso 2.2.

No hace falta crear ninguna service account nueva ni gestionar claves:
todo esto usa la identidad de Cloud Build, y el propio servicio de Cloud
Run se ejecuta con la service account por defecto de Compute (no
necesita permisos adicionales porque el sitio no llama a ninguna otra
API de GCP).

## 3. Deploy

Con el setup one-time hecho, cada deploy es:

```bash
./deploy.sh
```

El script:

1. **Verifica la identidad autorizada** (guarda de seguridad): la cuenta
   activa de gcloud debe ser `carlos.escobar.arroyo@gmail.com` y el
   proyecto activo `glamour-peru-dw`. Si cualquiera de las dos no coincide,
   aborta sin tocar nada en GCP e indica cómo corregirlo
   (`gcloud config set account …` / `gcloud config set project …`). Estos
   valores están fijados en `deploy.sh` y no se pueden sobrescribir por
   entorno.
2. Calcula la etiqueta de la imagen (`TAG`): hash corto de git, o
   fecha-hora si no hay commit. Se pasa como substitución `_TAG` porque
   `gcloud builds submit` desde una fuente local **no** rellena `$COMMIT_SHA`.
3. Llama a `gcloud builds submit --config cloudbuild.yaml`, que:
   - Construye la imagen con el `Dockerfile` (build multi-stage: instala
     dependencias, corre `next build`, arma el runner mínimo).
   - La etiqueta con `_TAG` (trazabilidad / rollback) y con `latest`.
   - Sube ambas etiquetas a Artifact Registry.
   - Despliega la etiqueta `_TAG` en Cloud Run (`--allow-unauthenticated`,
     512Mi de memoria, `min-instances=0`, `max-instances=2`).
4. Imprime la URL pública del servicio al terminar.

Para sobrescribir región/servicio/repo/etiqueta (la cuenta y el proyecto
NO son sobrescribibles):

```bash
REGION=us-south1 SERVICE=portfolio-staging REPO=web TAG=pruebas ./deploy.sh
```

## 4. Verificación (opcional, antes de desplegar)

Si tienes Docker instalado localmente, puedes construir y probar la
imagen antes de mandarla a Cloud Build:

```bash
docker build -t portfolio-local .
docker run --rm -p 8080:8080 portfolio-local
curl -I http://localhost:8080
```

## 5. Verificación (después de desplegar)

```bash
# URL del servicio
gcloud run services describe portfolio \
  --region=southamerica-west1 \
  --format='value(status.url)'

# Ping rápido
curl -I "$(gcloud run services describe portfolio --region=southamerica-west1 --format='value(status.url)')"

# Logs recientes
gcloud run services logs read portfolio --region=southamerica-west1 --limit=50

# Revisiones desplegadas
gcloud run revisions list --service=portfolio --region=southamerica-west1
```

Comprueba que:

- La home (`/`) responde 200.
- `/proyectos` responde 200 y el visor de láminas muestra las imágenes de
  los catálogos (sirven desde `public/pdf/{sync-urb,vivienda-mixta}/`).
- `/contacto` responde 200 y el CV (`/cv.pdf`) descarga.
- Las imágenes de `public/` cargan (sirven directamente desde el
  contenedor: `images.unoptimized: true` en `next.config.ts`, no hay
  optimizador de imágenes en runtime).

## 6. Mapear un dominio propio

Cloud Run soporta *domain mappings* gestionados, pero **no están
disponibles en todas las regiones**. Antes de nada, comprueba si tu
región lo soporta:

```bash
gcloud run domain-mappings create \
  --service=portfolio \
  --domain=tudominio.com \
  --region=southamerica-west1
```

- Primero hay que **verificar la propiedad del dominio** en
  [Search Console](https://search.google.com/search-console) con la
  misma cuenta que usas en `gcloud` (o vía
  `gcloud domains verify tudominio.com` si el flujo lo pide).
- Si el comando falla porque la región no soporta domain mappings
  gestionados (esto ha sido históricamente el caso en algunas regiones
  fuera de EE.UU.; compruébalo en el momento porque la disponibilidad
  cambia), la alternativa que funciona en cualquier región es poner un
  **Cloud Load Balancer (HTTPS externo global)** delante del servicio
  usando un **Serverless NEG** apuntando a Cloud Run:

  ```bash
  gcloud compute network-endpoint-groups create portfolio-neg \
    --region=southamerica-west1 \
    --network-endpoint-type=serverless \
    --cloud-run-service=portfolio

  # y luego un backend service + url map + target-https-proxy + certificado
  # gestionado + regla de forwarding, o usar el asistente de
  # "Cargas de trabajo > Cloud Run > Gestionar dominios personalizados"
  # en la consola, que automatiza estos pasos.
  ```

  Esto añade un pequeño coste de Load Balancing (ver §6), a cambio de
  poder usar dominio propio + certificado gestionado desde cualquier
  región.
- En cualquiera de los dos caminos, al final hay que crear en tu DNS un
  registro `A`/`AAAA` (Load Balancer) o `CNAME` (domain mapping directo)
  apuntando a lo que indique `gcloud`/la consola.

## 7. Costes aproximados

Con tráfico bajo (portfolio personal, sin picos), lo esperable es que el
coste total sea **0 €/mes** gracias a las capas siempre-gratuitas:

| Servicio | Capa gratuita mensual | Uso esperado aquí |
| --- | --- | --- |
| Cloud Run | ~2 millones de peticiones, 360.000 GiB-s de memoria, 180.000 vCPU-s | Muy por debajo con tráfico de portfolio personal; `min-instances=0` implica **0 € en reposo** (sin peticiones, no hay contenedor corriendo ni coste) |
| Artifact Registry | 0,5 GB de almacenamiento | La imagen (~150-250 MB con base alpine) cabe holgadamente; solo se paga si acumulas muchas versiones antiguas sin limpiar (~0,10 $/GB/mes por exceso) |
| Cloud Build | 2.500 minutos-build/mes (máquina e2-standard-2) | Un deploy de esta app tarda pocos minutos; con deploys ocasionales, gratis |
| Cloud Logging | 50 GiB/mes | Muy por debajo con tráfico bajo |

Coste realista si se supera algo: unos **pocos céntimos a 1-2 €/mes**,
normalmente por almacenamiento acumulado de imágenes antiguas en
Artifact Registry (limpiar tags viejos lo evita) o, si se añade un
Load Balancer para dominio propio (§6), su coste fijo (~18 €/mes por la
regla de forwarding, sea cual sea el tráfico) — por eso, si no
necesitas certificado gestionado avanzado, la *domain mapping* directa
de Cloud Run (gratis, sin Load Balancer) es preferible cuando la región
la soporta.

Recomendación: revisar la facturación el primer mes tras el deploy para
confirmar que efectivamente se queda en la capa gratuita.

## 8. Rollback

Cloud Run conserva las revisiones anteriores aunque no reciban tráfico.
Hay dos formas de volver atrás:

### 8.1 Redirigir tráfico a una revisión anterior (inmediato, sin rebuild)

```bash
gcloud run revisions list --service=portfolio --region=southamerica-west1

gcloud run services update-traffic portfolio \
  --region=southamerica-west1 \
  --to-revisions=NOMBRE_REVISION_ANTERIOR=100
```

Esto es instantáneo porque la revisión anterior ya está desplegada, solo
cambia el enrutado de tráfico.

### 8.2 Redesplegar una imagen anterior por etiqueta

Cada build queda etiquetado con `_TAG` (hash corto de git de ese deploy)
en Artifact Registry (ver `cloudbuild.yaml`), así que también puedes forzar
un deploy explícito de una versión anterior conocida:

```bash
gcloud run deploy portfolio \
  --image=southamerica-west1-docker.pkg.dev/glamour-peru-dw/web/portfolio:TAG_ANTERIOR \
  --region=southamerica-west1
```

Las etiquetas disponibles se pueden listar con:

```bash
gcloud artifacts docker images list \
  southamerica-west1-docker.pkg.dev/glamour-peru-dw/web/portfolio
```

## 9. Notas de diseño de esta infraestructura

- **Imagen base:** `node:22-alpine` en las tres fases del `Dockerfile`.
  `sharp` (usado solo por el pipeline de PDF en dev, `scripts/process-pdf.mjs`)
  es una devDependency que nunca se importa desde `src/`, así que el
  output file tracing de Next **no la incluye** en
  `.next/standalone/node_modules` — su compatibilidad con musl es
  irrelevante para el runtime, solo necesita poder instalarse en la fase
  `deps` (y sharp ≥0.32 publica binarios prebuilt para linux-musl-x64,
  así que no debería dar problemas). Alpine da una imagen final más
  pequeña, lo que ayuda a los arranques en frío con `min-instances=0`.
  Si algún día aparece un problema real de compatibilidad nativa, es un
  cambio de una línea (`FROM node:22-bookworm-slim AS base`).
- **`content/*.json` en el runner:** el frontend lee `content/site.json`
  y `content/projects.json` con `fs` durante `next build` (según
  AGENTS.md), así que en teoría el output file tracing de Next ya los
  incluye en el trace del standalone. Aun así, el `Dockerfile` los copia
  también explícitamente al runner (son JSON pequeños, coste ~0) como
  medida defensiva por si en el futuro se leen en tiempo de request en
  vez de solo en build. Los PDF fuente (`content/pdf/*.pdf`) **no** se
  copian: no los lee el frontend, solo `npm run pdf:process`, que corre en
  la máquina de dev, no en el build de producción.
- **`public/` completo:** se copia entero al runner (imágenes del PDF ya
  procesadas incluidas — `public/pdf/{id}/*`), porque `output: "standalone"`
  no copia `public/` automáticamente por diseño (Next asume que muchas
  veces se sirve desde una CDN aparte); aquí se sirve directamente desde
  el propio contenedor.
- **Región (`southamerica-west1`, Santiago de Chile):** el arquitecto y su
  público están en Lima, Perú. No hay región de GCP en Perú, y Santiago es
  la más cercana (menor latencia). La alternativa sería `southamerica-east1`
  (São Paulo) o alguna región de EE. UU. (`us-south1`, Dallas), pero
  Santiago gana en latencia hacia Lima. Para cambiarla basta pasar
  `REGION=…` a `deploy.sh` o editar el default en `cloudbuild.yaml`.
  (Ojo: el repo de Artifact Registry del setup one-time, §2.2, debe estar
  en la misma región que uses aquí.)
- **`min-instances=0` / `max-instances=2`:** tráfico bajo esperado
  (portfolio personal) no justifica pagar por una instancia siempre
  caliente; el límite de 2 evita facturas inesperadas ante un pico de
  tráfico anómalo (bot, ataque, loop de un cliente) sin necesitar
  intervención manual.
- **Usuario no-root:** el runner crea y usa el usuario `nextjs`
  (uid 1001) en vez de `root`, buena práctica estándar de contenedores.

## 10. Qué queda pendiente para el primer deploy real

El frontend y el pipeline de PDF ya están completos y `npm run build`
pasa en local. Para el primer deploy real, siguiendo el orden:

1. Confirmar la sesión de gcloud (el guard de `deploy.sh` lo exige):
   cuenta `carlos.escobar.arroyo@gmail.com` y proyecto `glamour-peru-dw`.

   ```bash
   gcloud config set account carlos.escobar.arroyo@gmail.com
   gcloud config set project glamour-peru-dw
   ```

2. Completar el setup one-time de §2 en `glamour-peru-dw` (habilitar APIs,
   crear el repo de Artifact Registry **en `southamerica-west1`**, dar
   permisos a la SA de Cloud Build). Solo la primera vez.
3. (Opcional) Un `docker build .` local para confirmar que la imagen se
   construye bien antes de gastar minutos de Cloud Build.
4. Ejecutar `./deploy.sh` y verificar la URL pública (§5).
5. Si se quiere dominio propio, seguir §6 (comprobar si la región
   soporta domain mappings gestionados en el momento del deploy).
