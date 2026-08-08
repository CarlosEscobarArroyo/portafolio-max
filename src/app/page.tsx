import type { CSSProperties } from "react";
import { Fragment } from "react";
import Link from "next/link";
import { getProjects, getSiteContent } from "@/lib/content";
import Reveal from "@/components/Reveal";
import Footer from "@/components/Footer";

export default function Home() {
  const site = getSiteContent();
  const projects = getProjects();
  const { hero, about, skills, process: proc } = site;

  return (
    <>
      {/* ============================ HERO (above the fold) ==================== */}
      <section className="section-x grid grid-cols-1 items-center gap-14 bg-navy pb-[88px] pt-[72px] text-on-dark lg:grid-cols-[1.05fr_1fr]">
        <div className="flex flex-col gap-7">
          <div
            className="enter flex flex-col gap-1"
            style={{ "--enter-delay": "0.04s" } as CSSProperties}
          >
            <span className="text-[13px] font-black tracking-[0.06em]">
              {site.person}
            </span>
            <span className="text-[11px] uppercase tracking-[0.24em] text-on-dark-kicker">
              {hero.subtitle}
            </span>
          </div>

          <h1
            className="enter m-0 text-[clamp(44px,8.5vw,108px)] font-black uppercase leading-[0.9] tracking-[-0.025em]"
            style={{ "--enter-delay": "0.12s", "--enter-dur": "var(--dur-slow)" } as CSSProperties}
          >
            {hero.titleLines.map((line, i) => (
              <Fragment key={i}>
                {i > 0 && <br />}
                {line}
              </Fragment>
            ))}
            <span className="text-white">.</span>
          </h1>

          <div
            className="enter flex items-center gap-[14px]"
            style={{ "--enter-delay": "0.2s" } as CSSProperties}
          >
            <span className="inline-flex h-[34px] w-[34px] items-center justify-center border border-on-dark text-[12px]">
              ←
            </span>
            <span className="inline-flex h-[34px] w-[34px] items-center justify-center border border-on-dark text-[12px]">
              →
            </span>
            <span className="inline-flex h-[34px] items-center bg-white px-[14px] text-[11px] font-bold tracking-[0.14em] text-ink">
              {hero.year}
            </span>
          </div>

          <p
            className="enter m-0 max-w-[420px] text-[13px] leading-[1.75] text-on-dark-body"
            style={{ "--enter-delay": "0.28s" } as CSSProperties}
          >
            {hero.body}
          </p>

          <div
            className="enter flex gap-2"
            style={{ "--enter-delay": "0.36s" } as CSSProperties}
          >
            <span className="h-3 w-3 bg-white" />
            <span className="h-3 w-3 bg-swatch-mid" />
            <span className="h-3 w-3 bg-white" />
          </div>
        </div>

        <div
          className="enter relative"
          style={{ "--enter-delay": "0.2s", "--enter-dur": "var(--dur-slow)" } as CSSProperties}
        >
          <div className="absolute bottom-[-24px] left-[-24px] right-6 top-6 bg-white" />
          <div className="relative h-[480px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={site.photos.hero}
              alt="Proyecto insignia de Máximo Vasco Aguilar Arvorco"
              className="h-full w-full object-cover"
              decoding="async"
            />
          </div>
        </div>
      </section>

      {/* ============================ SOBRE MÍ ================================ */}
      <section className="section-x grid grid-cols-1 gap-14 border-t border-line py-16 lg:grid-cols-[220px_1fr_320px]">
        <Reveal className="flex flex-col gap-3">
          <span className="text-[11px] font-bold uppercase tracking-[0.24em]">
            {about.kicker}
          </span>
          <span className="h-[3px] w-12 bg-accent" />
        </Reveal>

        <Reveal delay={0.05} className="flex flex-col gap-5">
          <h2 className="m-0 max-w-[520px] text-[32px] font-black leading-[1.15] tracking-[-0.01em]">
            {about.heading}
          </h2>
          <p className="m-0 max-w-[520px] text-[13px] leading-[1.8] text-ink-soft">
            {about.body}
          </p>
          <div className="flex flex-wrap gap-10">
            {about.stats.map((stat) => (
              <div key={stat.label} className="flex flex-col gap-[2px]">
                <span className="text-[26px] font-black">{stat.value}</span>
                <span className="text-[10px] uppercase tracking-[0.18em] text-muted">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal delay={0.1} className="h-[340px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={site.photos.portrait}
            alt="Retrato de Máximo Vasco Aguilar Arvorco"
            className="h-full w-full object-cover"
            loading="lazy"
            decoding="async"
          />
        </Reveal>
      </section>

      {/* ============================ HABILIDADES ============================= */}
      <section className="section-x border-t border-line py-16">
        <Reveal className="mb-10 flex items-baseline justify-between gap-4">
          <span className="text-[11px] font-bold uppercase tracking-[0.24em]">
            {skills.kicker}
          </span>
          <span className="text-[10px] uppercase tracking-[0.14em] text-muted">
            {skills.note}
          </span>
        </Reveal>

        <div className="grid grid-cols-1 gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {skills.items.map((item, i) => (
            <div
              key={item.title}
              className="flex flex-col gap-[14px] bg-bg px-6 pb-9 pt-7"
            >
              <span className="text-[12px] font-black text-accent-text">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="m-0 text-[17px] font-black uppercase tracking-[0.02em]">
                {item.title}
              </h3>
              <p className="m-0 text-[12px] leading-[1.7] text-ink-soft">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ============================ PROCESO (navy) ========================= */}
      <section className="section-x bg-navy py-[72px] text-on-dark">
        <Reveal className="mb-12 flex items-baseline justify-between gap-4">
          <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-white">
            {proc.kicker}
          </span>
          <span className="text-[10px] uppercase tracking-[0.14em] text-on-dark-muted">
            {proc.note}
          </span>
        </Reveal>

        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {proc.steps.map((step, i) => (
            <Reveal
              key={step.title}
              delay={Math.min(i, 3) * 0.06}
              className="flex flex-col gap-4 border-t border-line-navy pt-5"
            >
              <span className="text-[40px] font-black leading-none text-white">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="m-0 text-[15px] font-black uppercase tracking-[0.06em]">
                {step.title}
              </h3>
              <p className="m-0 text-[12px] leading-[1.7] text-on-dark-body">
                {step.body}
              </p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ============================ PROYECTOS DESTACADOS =================== */}
      <section className="section-x border-t border-line pb-20 pt-16">
        <Reveal className="mb-10 flex items-baseline justify-between gap-4">
          <span className="text-[11px] font-bold uppercase tracking-[0.24em]">
            04 — Proyectos destacados
          </span>
          <Link
            href="/proyectos"
            className="border-b-2 border-accent pb-[2px] text-[11px] font-bold uppercase tracking-[0.18em]"
          >
            Ver todos →
          </Link>
        </Reveal>

        <div className="grid gap-x-8 gap-y-10 [grid-template-columns:repeat(auto-fill,minmax(min(320px,100%),1fr))]">
          {projects.map((project) => (
            <Reveal key={project.anchor}>
              <Link
                href={`/proyectos#${project.anchor}`}
                className="flex flex-col gap-[14px]"
              >
                <div className="h-[280px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={project.cover}
                    alt={`Portada — ${project.cardTitle}`}
                    className="h-full w-full object-cover"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div className="flex items-baseline justify-between gap-3 border-t border-line pt-3">
                  <span className="text-[16px] font-black tracking-[0.01em]">
                    Proyecto_{project.number} — {project.cardTitle}
                  </span>
                  <span className="text-[11px] font-bold text-accent-text">
                    {project.year}
                  </span>
                </div>
                <span className="text-[11px] uppercase tracking-[0.16em] text-muted">
                  {project.cardType}
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ============================ CTA + PIE ============================== */}
      <Footer
        name={site.name}
        person={site.person}
        email={site.email}
        variant="lg"
      />
    </>
  );
}
