#!/usr/bin/env bash
# deploy.sh — construye la imagen y despliega el portfolio en Cloud Run
# mediante Cloud Build (usa cloudbuild.yaml en este mismo directorio).
#
# SOLO Carlos ejecuta este script. Antes de tocar nada en GCP verifica que
# la sesión de gcloud es EXACTAMENTE la autorizada (cuenta + proyecto): si
# no coincide, aborta sin desplegar.
#
# Uso:
#   ./deploy.sh
#
# Variables de entorno opcionales:
#   REGION      región de Artifact Registry / Cloud Run (default: southamerica-west1)
#   SERVICE     nombre del servicio de Cloud Run (default: portfolio)
#   REPO        repositorio Docker de Artifact Registry (default: web)
#   TAG         etiqueta de la imagen (default: hash corto de git, o fecha-hora)
#
# Requiere el setup one-time descrito en docs/deploy.md (APIs habilitadas,
# repo de Artifact Registry creado, permisos de la SA de Cloud Build).

set -euo pipefail

# --- Identidad autorizada para desplegar -------------------------------------
# Guarda de seguridad explícita: este portfolio SOLO se despliega con esta
# cuenta y en este proyecto. Cualquier otra combinación aborta antes de
# enviar nada a Cloud Build. No se pueden sobrescribir por entorno.
readonly REQUIRED_ACCOUNT="carlos.escobar.arroyo@gmail.com"
readonly REQUIRED_PROJECT="glamour-peru-dw"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CLOUDBUILD_CONFIG="${SCRIPT_DIR}/cloudbuild.yaml"

REGION="${REGION:-southamerica-west1}"
SERVICE="${SERVICE:-portfolio}"
REPO="${REPO:-web}"
# Etiqueta de imagen para trazabilidad/rollback. `gcloud builds submit` desde
# una fuente local NO rellena $COMMIT_SHA, así que la calculamos aquí y la
# pasamos como substitución (_TAG) a cloudbuild.yaml.
TAG="${TAG:-$(git -C "${SCRIPT_DIR}" rev-parse --short HEAD 2>/dev/null || date +%Y%m%d-%H%M%S)}"

if ! command -v gcloud >/dev/null 2>&1; then
  echo "Error: no se encuentra 'gcloud' en el PATH." >&2
  echo "  Instala el CLI de Google Cloud: https://cloud.google.com/sdk/docs/install" >&2
  exit 1
fi

# --- Verificación de cuenta activa -------------------------------------------
ACTIVE_ACCOUNT="$(gcloud auth list --filter=status:ACTIVE --format='value(account)' 2>/dev/null || true)"
if [[ "${ACTIVE_ACCOUNT}" != "${REQUIRED_ACCOUNT}" ]]; then
  echo "Error: la cuenta activa de gcloud no es la autorizada para desplegar." >&2
  echo "  Activa:    ${ACTIVE_ACCOUNT:-(ninguna)}" >&2
  echo "  Requerida: ${REQUIRED_ACCOUNT}" >&2
  echo >&2
  echo "  Cámbiala con:" >&2
  echo "    gcloud config set account ${REQUIRED_ACCOUNT}" >&2
  echo "  (si esa cuenta no aparece en 'gcloud auth list', primero: gcloud auth login)" >&2
  exit 1
fi

# --- Verificación de proyecto activo -----------------------------------------
ACTIVE_PROJECT="$(gcloud config get-value project 2>/dev/null || true)"
if [[ "${ACTIVE_PROJECT}" != "${REQUIRED_PROJECT}" ]]; then
  echo "Error: el proyecto de GCP activo no es el autorizado para desplegar." >&2
  echo "  Activo:    ${ACTIVE_PROJECT:-(ninguno)}" >&2
  echo "  Requerido: ${REQUIRED_PROJECT}" >&2
  echo >&2
  echo "  Cámbialo con:" >&2
  echo "    gcloud config set project ${REQUIRED_PROJECT}" >&2
  exit 1
fi

PROJECT_ID="${REQUIRED_PROJECT}"

if [[ ! -f "${CLOUDBUILD_CONFIG}" ]]; then
  echo "Error: no se encuentra ${CLOUDBUILD_CONFIG}" >&2
  exit 1
fi

echo "==> Cuenta autorizada:       ${ACTIVE_ACCOUNT}  ✓"
echo "==> Proyecto GCP:            ${PROJECT_ID}  ✓"
echo "==> Región:                  ${REGION}"
echo "==> Servicio Cloud Run:      ${SERVICE}"
echo "==> Repo Artifact Registry:  ${REPO}"
echo "==> Etiqueta de imagen:      ${TAG}"
echo "==> Enviando build a Cloud Build..."
echo "    (esto construye la imagen Docker, la sube a Artifact Registry"
echo "    y despliega la nueva revisión en Cloud Run; puede tardar unos"
echo "    minutos)"
echo

gcloud builds submit \
  --project="${PROJECT_ID}" \
  --config="${CLOUDBUILD_CONFIG}" \
  --substitutions="_REGION=${REGION},_SERVICE=${SERVICE},_REPO=${REPO},_TAG=${TAG}" \
  "${SCRIPT_DIR}"

echo
echo "==> Deploy completado."
SERVICE_URL="$(gcloud run services describe "${SERVICE}" \
  --project="${PROJECT_ID}" \
  --region="${REGION}" \
  --format="value(status.url)" 2>/dev/null || true)"

if [[ -n "${SERVICE_URL}" ]]; then
  echo "==> URL del servicio: ${SERVICE_URL}"
else
  echo "==> No se pudo obtener la URL automáticamente. Consulta:"
  echo "    gcloud run services list --project=${PROJECT_ID} --region=${REGION}"
fi
