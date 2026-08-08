"use client";

/**
 * Visor de láminas (catálogo de proyecto) — diseño ARVORCO.
 *
 * A diferencia del prototipo (que usa pdf.js en runtime), aquí los PDFs ya están
 * PRE-RENDERIZADOS a imágenes (decisión de producto: carga instantánea). El
 * comportamiento y la UI son idénticos al prototipo:
 *
 *  - Lámina 0 = imagen de portada (jpeg); láminas 1..n = páginas del manifest
 *    como <picture> avif/webp con srcset de los 3 anchos.
 *  - Flechas ← → con navegación circular; contador "LÁMINA 01 / 09"
 *    (total = pageCount + 1); puntos (activo --accent, inactivo --bg con borde,
 *    hover #C9D8EE); etiqueta de lámina debajo.
 *  - Con imágenes pre-renderizadas el estado "CARGANDO LÁMINA…" casi no se ve:
 *    fallback mínimo (blur del manifest + fade corto, detectando img.complete al
 *    montar). Pre-carga las láminas adyacentes.
 *  - Sin layout shift: el lienzo fija su aspectRatio (portada con ratio propio).
 *  - Hover de flechas/puntos: instantáneo (clases .viewer-* en globals.css).
 */
import { useEffect, useMemo, useRef, useState } from "react";
import type { PdfManifest } from "@/lib/types";
import { buildPageSources, pageImageUrl, type PageSources } from "@/lib/pdf";

const SIZES = "(max-width: 1024px) calc(100vw - 48px), calc(100vw - 492px)";

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export default function PdfLightbox({
  manifest,
  cover,
  coverAspectRatio,
  labels,
}: {
  manifest: PdfManifest;
  cover: string;
  coverAspectRatio: number;
  labels: string[];
}) {
  const pageSources = useMemo<PageSources[]>(
    () =>
      Array.from({ length: manifest.pageCount }, (_, i) =>
        buildPageSources(manifest, i + 1),
      ),
    [manifest],
  );

  const total = manifest.pageCount + 1; // + portada
  const [page, setPage] = useState(0);

  const aspect = page === 0 ? coverAspectRatio : pageSources[page - 1].aspectRatio;
  const label = labels[page] ?? `Lámina ${page + 1}`;

  const go = (n: number) => setPage(((n % total) + total) % total);

  // Pre-carga de las láminas adyacentes (circular).
  useEffect(() => {
    const neighbors = [(page + 1) % total, (page - 1 + total) % total];
    const preferWidth = manifest.widths.includes(1280)
      ? 1280
      : manifest.widths[manifest.widths.length - 1];
    for (const p of neighbors) {
      const img = new Image();
      img.src =
        p === 0
          ? cover
          : pageImageUrl(manifest.id, p, preferWidth, manifest.formats[0]);
    }
  }, [page, total, cover, manifest]);

  return (
    <div className="flex flex-col">
      {/* Lienzo */}
      <div
        className="relative border border-line bg-white"
        style={{ aspectRatio: String(aspect) }}
      >
        <Slide
          key={page}
          isCover={page === 0}
          coverSrc={cover}
          sources={page === 0 ? null : pageSources[page - 1]}
          label={label}
        />
      </div>

      {/* Barra de control */}
      <div className="flex items-center justify-between gap-3 border border-t-0 border-line bg-bg px-4 py-3">
        <button
          type="button"
          className="viewer-arrow"
          aria-label="Lámina anterior"
          onClick={() => go(page - 1)}
        >
          ←
        </button>

        <div className="flex items-center gap-4">
          <span className="text-[11px] font-bold uppercase tracking-[0.2em]">
            Lámina {pad2(page + 1)} / {pad2(total)}
          </span>
          <div className="flex gap-[5px]">
            {Array.from({ length: total }, (_, n) => (
              <button
                key={n}
                type="button"
                className={n === page ? "viewer-dot viewer-dot--active" : "viewer-dot"}
                aria-label={`Ir a la lámina ${pad2(n + 1)}`}
                aria-current={n === page ? "true" : undefined}
                onClick={() => go(n)}
              />
            ))}
          </div>
        </div>

        <button
          type="button"
          className="viewer-arrow"
          aria-label="Lámina siguiente"
          onClick={() => go(page + 1)}
        >
          →
        </button>
      </div>

      {/* Etiqueta de la lámina */}
      <span className="mt-[10px] text-[10px] uppercase tracking-[0.14em] text-muted">
        {label}
      </span>
    </div>
  );
}

/**
 * Una lámina. Se remonta al cambiar de página (key=page) para reiniciar el
 * estado de carga y detectar img.complete al montar (imagen cacheada → instantáneo).
 */
function Slide({
  isCover,
  coverSrc,
  sources,
  label,
}: {
  isCover: boolean;
  coverSrc: string;
  sources: PageSources | null;
  label: string;
}) {
  const imgRef = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) setLoaded(true);
  }, []);

  const imgClass = `absolute inset-0 h-full w-full object-contain transition-opacity duration-[var(--dur-fast)] ease-[var(--ease-out)] ${
    loaded ? "opacity-100" : "opacity-0"
  }`;

  return (
    <>
      {/* Blur placeholder (solo láminas del manifest) */}
      {sources?.blurDataURL && (
        <div
          aria-hidden
          className="absolute inset-0 scale-105 bg-cover bg-center blur-xl"
          style={{ backgroundImage: `url(${sources.blurDataURL})` }}
        />
      )}

      {isCover ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={imgRef}
          data-pdf-img
          src={coverSrc}
          alt={label}
          className={imgClass}
          decoding="async"
          onLoad={() => setLoaded(true)}
        />
      ) : (
        <picture>
          {sources!.sources.map((source) => (
            <source
              key={source.type}
              type={source.type}
              srcSet={source.srcSet}
              sizes={SIZES}
            />
          ))}
          <img
            ref={imgRef}
            data-pdf-img
            src={sources!.fallbackSrc}
            srcSet={sources!.fallbackSrcSet}
            sizes={SIZES}
            alt={label}
            className={imgClass}
            decoding="async"
            onLoad={() => setLoaded(true)}
          />
        </picture>
      )}

      {/* Estado de carga (fallback mínimo) */}
      {!loaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-[rgba(245,245,241,0.85)]">
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted">
            Cargando lámina…
          </span>
        </div>
      )}
    </>
  );
}
