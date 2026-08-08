/**
 * Helpers PUROS para construir URLs/srcset de las páginas del PDF pre-renderizado.
 * Sin `fs` ni Node: utilizables desde componentes cliente.
 *
 * Convención (ver src/lib/types.ts):
 *   /pdf/{id}/page-{index 3 dígitos}-{width}.{format}
 */
import type { PdfManifest } from "@/lib/types";

/** "7" -> "007" */
export function pad3(n: number): string {
  return String(n).padStart(3, "0");
}

/** URL pública de una imagen concreta de página. */
export function pageImageUrl(
  id: string,
  index: number,
  width: number,
  format: string,
): string {
  return `/pdf/${id}/page-${pad3(index)}-${width}.${format}`;
}

/** srcset ("url 640w, url 1280w, …") para una página y un formato. */
export function pageSrcSet(
  id: string,
  index: number,
  format: string,
  widths: number[],
): string {
  return widths
    .map((width) => `${pageImageUrl(id, index, width, format)} ${width}w`)
    .join(", ");
}

/** Ancho de referencia para el `src` de fallback del `<img>` (el intermedio). */
export function fallbackWidth(widths: number[]): number {
  if (widths.length === 0) return 1280;
  // ancho intermedio: buen compromiso calidad/peso para el fallback
  return widths[Math.floor((widths.length - 1) / 2)];
}

/** MIME type para el atributo `type` de un `<source>`. */
export function formatMime(format: string): string {
  const map: Record<string, string> = {
    avif: "image/avif",
    webp: "image/webp",
    jpeg: "image/jpeg",
    jpg: "image/jpeg",
    png: "image/png",
  };
  return map[format.toLowerCase()] ?? `image/${format}`;
}

/**
 * Datos ya calculados para renderizar una página como <picture> responsivo.
 * `sources` va en orden de preferencia del manifest (p. ej. AVIF antes que WebP).
 */
export interface PageSources {
  index: number;
  aspectRatio: number;
  blurDataURL: string;
  sources: { type: string; srcSet: string }[];
  /** src de fallback para el <img> (último formato = el más compatible). */
  fallbackSrc: string;
  fallbackSrcSet: string;
}

export function buildPageSources(
  manifest: PdfManifest,
  index: number,
): PageSources {
  const page = manifest.pages[index - 1];
  const { id, widths, formats } = manifest;
  const compatFormat = formats[formats.length - 1] ?? "webp";
  return {
    index,
    aspectRatio: page?.aspectRatio ?? 1 / Math.SQRT2, // fallback A4 vertical
    blurDataURL: page?.blurDataURL ?? "",
    sources: formats.map((format) => ({
      type: formatMime(format),
      srcSet: pageSrcSet(id, index, format, widths),
    })),
    fallbackSrc: pageImageUrl(id, index, fallbackWidth(widths), compatFormat),
    fallbackSrcSet: pageSrcSet(id, index, compatFormat, widths),
  };
}
