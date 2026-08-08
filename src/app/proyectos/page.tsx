import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Fragment } from "react";
import { getProjects, getPdfManifest, getSiteContent } from "@/lib/content";
import type { PdfManifest, Project } from "@/lib/types";
import PdfLightbox from "@/components/PdfLightbox";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Proyectos",
  description:
    "Dos proyectos académicos presentados como catálogo de láminas: SYNC-URB (puente orgánico) y una vivienda familiar mixta. Del emplazamiento al detalle constructivo.",
};

export default function ProyectosPage() {
  const site = getSiteContent();
  const projects = getProjects();
  const items = projects.map((project) => ({
    project,
    manifest: getPdfManifest(project.pdfId),
  }));

  const laminas = (project: Project, manifest: PdfManifest | null) =>
    manifest ? manifest.pageCount : Math.max(project.laminaLabels.length - 1, 0);

  return (
    <>
      {/* ============================ CABECERA / ÍNDICE (above the fold) ====== */}
      <section className="section-x grid grid-cols-1 items-end gap-16 border-b border-line bg-navy py-16 text-on-dark lg:grid-cols-[1fr_380px]">
        <div className="flex flex-col gap-5">
          <span
            className="enter text-[11px] font-bold uppercase tracking-[0.24em] text-white"
            style={{ "--enter-delay": "0.04s" } as CSSProperties}
          >
            Índice / Contenido
          </span>
          <h1
            className="enter m-0 text-[clamp(40px,7vw,96px)] font-black uppercase leading-[0.92] tracking-[-0.02em]"
            style={{ "--enter-delay": "0.1s", "--enter-dur": "var(--dur-slow)" } as CSSProperties}
          >
            Proyectos<span className="text-white">.</span>
          </h1>
          <p
            className="enter m-0 max-w-[440px] text-[13px] leading-[1.75] text-on-dark-body"
            style={{ "--enter-delay": "0.18s" } as CSSProperties}
          >
            Dos proyectos académicos presentados como catálogo: pasa las láminas
            una a una con las flechas.
          </p>
        </div>

        <div
          className="enter flex flex-col"
          style={{ "--enter-delay": "0.24s" } as CSSProperties}
        >
          {items.map(({ project, manifest }) => (
            <a
              key={project.anchor}
              href={`#${project.anchor}`}
              className="flex items-baseline justify-between gap-4 border-t border-line-index py-3"
            >
              <span className="text-[12px] font-black text-white">
                {project.number}
              </span>
              <span className="flex-1 text-[13px] font-bold text-on-dark">
                {project.indexTitle}
              </span>
              <span className="text-[11px] text-on-dark-kicker">
                {laminas(project, manifest)} láminas
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* ============================ FICHAS DE PROYECTO ===================== */}
      {items.map(({ project, manifest }, i) => (
        <section
          key={project.anchor}
          id={project.anchor}
          className={`section-x grid scroll-mt-24 grid-cols-1 items-start gap-14 border-b border-line py-16 lg:grid-cols-[340px_1fr] ${
            i % 2 === 1 ? "bg-tint" : ""
          }`}
        >
          {/* Columna izquierda (sticky en desktop) */}
          <div className="flex flex-col gap-5 lg:sticky lg:top-24 lg:self-start">
            <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-accent-text">
              {project.kicker}
            </span>
            <h2 className="m-0 text-[38px] font-black uppercase leading-[1.02] tracking-[-0.015em]">
              {project.titleLines.map((line, k) => (
                <Fragment key={k}>
                  {k > 0 && <br />}
                  {line}
                </Fragment>
              ))}
              <span className="text-accent-text">.</span>
            </h2>
            <p className="m-0 text-[12px] leading-[1.75] text-ink-soft">
              {project.description}
            </p>

            <div className="flex flex-col gap-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.18em]">
                Detalles :
              </span>
              {project.details.map((detail) => (
                <div key={detail} className="flex items-baseline gap-[10px]">
                  <span className="h-2 w-2 shrink-0 bg-accent" aria-hidden />
                  <span className="text-[12px] leading-[1.6] text-ink-soft">
                    {detail}
                  </span>
                </div>
              ))}
            </div>

            {manifest && (
              <a
                href={manifest.sourcePdf}
                download={project.downloadName}
                className="btn-dark self-start px-5 py-3 text-[11px] tracking-[0.16em]"
              >
                Descargar PDF ↓
              </a>
            )}
          </div>

          {/* Columna derecha: visor de láminas */}
          <div>
            {manifest ? (
              <PdfLightbox
                manifest={manifest}
                cover={project.cover}
                coverAspectRatio={project.coverAspectRatio}
                labels={project.laminaLabels}
              />
            ) : (
              <div className="flex min-h-[320px] items-center justify-center border border-line bg-white">
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted">
                  Catálogo en preparación
                </span>
              </div>
            )}
          </div>
        </section>
      ))}

      {/* ============================ CTA + PIE ============================== */}
      <Footer
        name={site.name}
        person={site.person}
        email={site.email}
        variant="sm"
      />
    </>
  );
}
