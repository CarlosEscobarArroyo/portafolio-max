import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { getSiteContent } from "@/lib/content";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Contacto",
  description:
    "Máximo Vasco Aguilar Arvorco busca prácticas preprofesionales y colaboraciones en estudios de arquitectura en Lima. Escríbeme o descarga mi currículum en PDF.",
};

export default function ContactoPage() {
  const site = getSiteContent();
  const { contact } = site;
  const phoneHref = `tel:${site.phone.replace(/\s+/g, "")}`;

  return (
    <>
      <section className="section-x grid grid-cols-1 items-start gap-16 pb-[88px] pt-[72px] lg:grid-cols-[1.1fr_1fr]">
        {/* Columna izquierda */}
        <div className="flex flex-col gap-9">
          <div
            className="enter flex flex-col gap-4"
            style={{ "--enter-delay": "0.04s" } as CSSProperties}
          >
            <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-accent-text">
              {contact.kicker}
            </span>
            <h1 className="m-0 text-[clamp(40px,7vw,96px)] font-black uppercase leading-[0.92] tracking-[-0.02em]">
              {contact.heading}
              <span className="text-accent-text">.</span>
            </h1>
            <p className="m-0 max-w-[440px] text-[13px] leading-[1.75] text-ink-soft">
              {contact.intro}
            </p>
          </div>

          <div
            className="enter flex flex-col"
            style={{ "--enter-delay": "0.12s" } as CSSProperties}
          >
            <a
              href={`mailto:${site.email}`}
              className="flex items-baseline justify-between gap-6 border-t border-line py-[18px]"
            >
              <span className="text-[10px] uppercase tracking-[0.2em] text-muted">
                Correo
              </span>
              <span className="text-[20px] font-black">{site.email}</span>
            </a>
            <a
              href={phoneHref}
              className="flex items-baseline justify-between gap-6 border-t border-line py-[18px]"
            >
              <span className="text-[10px] uppercase tracking-[0.2em] text-muted">
                Teléfono
              </span>
              <span className="text-[20px] font-black">{site.phone}</span>
            </a>
            <div className="flex items-baseline justify-between gap-6 border-t border-line py-[18px]">
              <span className="text-[10px] uppercase tracking-[0.2em] text-muted">
                Ciudad
              </span>
              <span className="text-[20px] font-black">{site.location}</span>
            </div>
            <div className="flex items-baseline justify-between gap-6 border-y border-line py-[18px]">
              <span className="text-[10px] uppercase tracking-[0.2em] text-muted">
                Redes
              </span>
              <span className="flex flex-wrap justify-end gap-6">
                {site.socials.map((social) => {
                  const external = social.url.startsWith("http");
                  return (
                    <a
                      key={social.label}
                      href={social.url}
                      target={external ? "_blank" : undefined}
                      rel={external ? "noopener noreferrer" : undefined}
                      className="border-b-2 border-accent pb-[2px] text-[12px] font-bold uppercase tracking-[0.14em]"
                    >
                      {social.label}
                    </a>
                  );
                })}
              </span>
            </div>
          </div>

          <div
            className="enter flex items-center gap-[14px]"
            style={{ "--enter-delay": "0.18s" } as CSSProperties}
          >
            <span className="h-[10px] w-[10px] rounded-full bg-accent-text" aria-hidden />
            <span className="text-[11px] font-bold uppercase tracking-[0.16em]">
              {contact.availability}
            </span>
          </div>
        </div>

        {/* Columna derecha */}
        <div className="flex flex-col gap-5">
          <div className="relative">
            <div className="absolute bottom-[-20px] left-[-20px] right-5 top-5 bg-accent" />
            <div className="relative h-[420px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={site.photos.portrait}
                alt="Retrato de Máximo Vasco Aguilar Arvorco"
                className="h-full w-full object-cover"
                decoding="async"
              />
            </div>
          </div>
          <div className="mt-5 flex items-center justify-between border border-line px-5 py-4">
            <span className="text-[11px] font-bold uppercase tracking-[0.16em]">
              {contact.cvLabel}
            </span>
            <a
              href="/cv.pdf"
              download={contact.cvDownloadName}
              className="btn-dark px-[18px] py-[10px] text-[11px] tracking-[0.16em]"
            >
              Descargar ↓
            </a>
          </div>
        </div>
      </section>

      <Footer
        name={site.name}
        person={site.person}
        email={site.email}
        note="Gracias por ver mi trabajo"
      />
    </>
  );
}
