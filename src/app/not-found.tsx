import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Página no encontrada",
};

export default function NotFound() {
  return (
    <section className="section-x flex min-h-[70vh] flex-col justify-center py-24">
      <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-accent-text">
        Error 404
      </span>
      <h1 className="m-0 mt-6 text-[clamp(36px,6vw,76px)] font-black uppercase leading-[0.95] tracking-[-0.02em]">
        Página no
        <br />
        encontrada<span className="text-accent-text">.</span>
      </h1>
      <p className="mt-6 max-w-[440px] text-[13px] leading-[1.75] text-ink-soft">
        La página que buscas no existe o se ha movido. Puede que el enlace esté
        roto o que el contenido ya no esté disponible.
      </p>
      <div className="mt-10 flex flex-wrap gap-6">
        <Link
          href="/"
          className="border-b-2 border-accent pb-[2px] text-[11px] font-bold uppercase tracking-[0.18em]"
        >
          Volver al inicio →
        </Link>
        <Link
          href="/proyectos"
          className="border-b-2 border-accent pb-[2px] text-[11px] font-bold uppercase tracking-[0.18em]"
        >
          Ver los proyectos →
        </Link>
      </div>
    </section>
  );
}
