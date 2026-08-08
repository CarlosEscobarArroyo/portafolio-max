/**
 * Acceso a contenido del sitio. SOLO para componentes de servidor: lee ficheros
 * del repositorio con `fs` en build time. No importar desde componentes cliente.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import type { PdfManifest, Project, SiteContent } from "@/lib/types";

const CONTENT_DIR = path.join(process.cwd(), "content");
const PUBLIC_DIR = path.join(process.cwd(), "public");

function readJson<T>(filePath: string): T {
  return JSON.parse(readFileSync(filePath, "utf8")) as T;
}

/** Contenido global del sitio (content/site.json). */
export function getSiteContent(): SiteContent {
  return readJson<SiteContent>(path.join(CONTENT_DIR, "site.json"));
}

/** Todos los proyectos, en el orden del fichero (content/projects.json). */
export function getProjects(): Project[] {
  return readJson<Project[]>(path.join(CONTENT_DIR, "projects.json"));
}

/**
 * Manifest del PDF ya procesado en `public/pdf/{id}/manifest.json`.
 * Devuelve `null` si aún no existe (el pipeline corre en paralelo): el build
 * NUNCA debe romperse por un manifest ausente.
 */
export function getPdfManifest(id: string): PdfManifest | null {
  try {
    return readJson<PdfManifest>(
      path.join(PUBLIC_DIR, "pdf", id, "manifest.json"),
    );
  } catch {
    return null;
  }
}
