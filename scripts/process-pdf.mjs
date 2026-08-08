#!/usr/bin/env node
/**
 * Convierte un PDF de portafolio en imágenes AVIF/WebP optimizadas para la
 * web (múltiples anchos) más un manifest.json que cumple la interfaz
 * `PdfManifest` de src/lib/types.ts. Pipeline de dev-time (no runtime).
 *
 * Uso:
 *   node scripts/process-pdf.mjs [rutaPdf] [id]
 *
 * Por defecto: content/pdf/portfolio.pdf → public/pdf/portfolio/
 */
import { copyFile, mkdir, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PDFDocument } from "pdf-lib";
import { pdf } from "pdf-to-img";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

// --- argumentos CLI -------------------------------------------------------

const [, , pdfPathArg, idArg] = process.argv;
const pdfPath = path.resolve(ROOT, pdfPathArg ?? "content/pdf/portfolio.pdf");
const id = idArg ?? "portfolio";

// --- configuración ----------------------------------------------------

const WIDTHS = [640, 1280, 1920];
const FORMATS = ["avif", "webp"];
const MAX_WIDTH = Math.max(...WIDTHS);
// Margen de renderizado sobre el ancho máximo objetivo: renderizamos el PDF
// a una resolución ~30% superior al mayor ancho de salida (1920px) para que
// el downscale con sharp tenga margen real y no sea un simple 1:1 (mejor
// nitidez tras el reescalado). Para una página A4 apaisado (842pt de ancho)
// esto da un scale ≈ (1920 * 1.3) / 842 ≈ 2.96 ≈ 3.
const RENDER_HEADROOM = 1.3;
const AVIF_QUALITY = 55;
const WEBP_QUALITY = 72;
const BLUR_WIDTH = 16;
const CONCURRENCY = 4;

// --- utilidades ---------------------------------------------------------

/** Ejecuta `fn` sobre `items` con un máximo de `limit` tareas en paralelo. */
async function mapWithConcurrency(items, limit, fn) {
  const results = new Array(items.length);
  let cursor = 0;

  async function worker() {
    while (cursor < items.length) {
      const current = cursor++;
      results[current] = await fn(items[current], current);
    }
  }

  const workers = Array.from({ length: Math.min(limit, items.length) }, () => worker());
  await Promise.all(workers);
  return results;
}

function pageFileName(index, width, format) {
  const paddedIndex = String(index).padStart(3, "0");
  return `page-${paddedIndex}-${width}.${format}`;
}

async function toBlurDataURL(pngBuffer) {
  const buffer = await sharp(pngBuffer)
    .resize({ width: BLUR_WIDTH, withoutEnlargement: true })
    .webp({ quality: 40 })
    .toBuffer();
  return `data:image/webp;base64,${buffer.toString("base64")}`;
}

// --- main -----------------------------------------------------------------

async function main() {
  if (!existsSync(pdfPath)) {
    throw new Error(
      `No se encuentra el PDF de entrada: ${pdfPath}\n` +
        "Genera un placeholder con `npm run pdf:sample` o pásale una ruta válida.",
    );
  }

  console.log(`PDF de entrada: ${path.relative(ROOT, pdfPath)}`);
  console.log(`Identificador: ${id}`);

  // Dimensiones de la primera página (en puntos) para calcular el scale de
  // renderizado. Se asume que todas las páginas comparten tamaño (caso
  // habitual de un dossier de arquitectura); si no fuera así, se usa la
  // primera página como referencia.
  const sourceBytes = await import("node:fs/promises").then((fs) => fs.readFile(pdfPath));
  const referenceDoc = await PDFDocument.load(sourceBytes, { updateMetadata: false });
  const firstPage = referenceDoc.getPage(0);
  const pageWidthPt = firstPage.getWidth();
  const pageHeightPt = firstPage.getHeight();

  const scale = Math.round(((MAX_WIDTH * RENDER_HEADROOM) / pageWidthPt) * 100) / 100;
  console.log(
    `Tamaño de página de referencia: ${pageWidthPt}×${pageHeightPt}pt → scale de renderizado: ${scale}`,
  );

  const outDir = path.join(ROOT, "public", "pdf", id);
  console.log(`Limpiando directorio de salida: ${path.relative(ROOT, outDir)}`);
  await rm(outDir, { recursive: true, force: true });
  await mkdir(outDir, { recursive: true });

  console.log("Renderizando páginas del PDF…");
  const doc = await pdf(pdfPath, { scale });
  const pageCount = doc.length;

  if (pageCount < 1) {
    throw new Error("El PDF no tiene páginas.");
  }

  console.log(`Páginas detectadas: ${pageCount}. Procesando con concurrencia ${CONCURRENCY}…`);

  const pageIndexes = Array.from({ length: pageCount }, (_, i) => i + 1);

  const pages = await mapWithConcurrency(pageIndexes, CONCURRENCY, async (index) => {
    const pngBuffer = await doc.getPage(index);
    const metadata = await sharp(pngBuffer).metadata();
    const renderedWidth = metadata.width ?? Math.round(pageWidthPt * scale);
    const renderedHeight = metadata.height ?? Math.round(pageHeightPt * scale);
    const aspectRatio = renderedWidth / renderedHeight;

    const pipeline = sharp(pngBuffer);

    for (const width of WIDTHS) {
      for (const format of FORMATS) {
        const outputPath = path.join(outDir, pageFileName(index, width, format));
        const resized = pipeline.clone().resize({ width, withoutEnlargement: true });
        const encoded =
          format === "avif"
            ? resized.avif({ quality: AVIF_QUALITY })
            : resized.webp({ quality: WEBP_QUALITY });
        await encoded.toFile(outputPath);
      }
    }

    const blurDataURL = await toBlurDataURL(pngBuffer);

    console.log(`  Página ${String(index).padStart(3, "0")}/${pageCount} procesada`);

    return { index, aspectRatio, blurDataURL };
  });

  await doc.destroy();

  // Orden garantizado por índice (mapWithConcurrency preserva la posición).
  pages.sort((a, b) => a.index - b.index);

  const sourceOutPath = path.join(outDir, "source.pdf");
  await copyFile(pdfPath, sourceOutPath);
  console.log(`PDF original copiado a ${path.relative(ROOT, sourceOutPath)}`);

  const manifest = {
    id,
    sourcePdf: `/pdf/${id}/source.pdf`,
    generatedAt: new Date().toISOString(),
    pageCount,
    widths: [...WIDTHS].sort((a, b) => a - b),
    formats: FORMATS,
    pages,
  };

  const manifestPath = path.join(outDir, "manifest.json");
  await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`Manifest escrito en ${path.relative(ROOT, manifestPath)}`);

  console.log("Listo.");
}

main().catch((error) => {
  console.error("Error procesando el PDF:");
  console.error(error);
  process.exit(1);
});
