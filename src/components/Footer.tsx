/**
 * Pie oscuro + CTA de contacto (diseño ARVORCO). Componente de servidor.
 *
 * Variantes (según la página):
 *  - "lg"  (Inicio): kicker + titular grande "¿Hablamos de tu proyecto?" + botón.
 *  - "sm"  (Proyectos): titular en línea "¿Te interesa mi trabajo?" + botón.
 *  - "none" (Contacto): solo la barra de pie.
 *
 * En todas las variantes cierra con la barra de pie (© + nota a la derecha).
 * Fondo --ink; divisor --line-ink; texto --on-dark-muted.
 */
import Link from "next/link";

type Variant = "lg" | "sm" | "none";

export default function Footer({
  name,
  person,
  email,
  variant = "none",
  note,
}: {
  name: string;
  person: string;
  email: string;
  variant?: Variant;
  note?: string;
}) {
  const footerNote = note ?? email;
  const paddingY =
    variant === "lg" ? "pt-[88px] pb-8" : variant === "sm" ? "py-16" : "py-8";
  const barMargin = variant === "lg" ? "mt-[72px]" : variant === "sm" ? "mt-14" : "";

  return (
    <footer className={`section-x bg-ink text-on-dark ${paddingY}`}>
      {variant === "lg" && (
        <div className="flex flex-col items-start gap-8">
          <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-white">
            05 — Contacto
          </span>
          <h2 className="m-0 text-[clamp(36px,6vw,76px)] font-black uppercase leading-[0.95] tracking-[-0.02em]">
            ¿Hablamos de
            <br />
            tu proyecto?
          </h2>
          <Link
            href="/contacto"
            className="btn-light px-7 py-4 text-[12px] tracking-[0.18em]"
          >
            Escríbeme →
          </Link>
        </div>
      )}

      {variant === "sm" && (
        <div className="flex flex-wrap items-center justify-between gap-6">
          <h2 className="m-0 text-[clamp(28px,3.5vw,44px)] font-black uppercase tracking-[-0.01em]">
            ¿Te interesa mi trabajo?
          </h2>
          <Link
            href="/contacto"
            className="btn-light px-7 py-4 text-[12px] tracking-[0.18em]"
          >
            Escríbeme →
          </Link>
        </div>
      )}

      <div
        className={`flex justify-between gap-6 border-t border-line-ink pt-5 text-[10px] uppercase tracking-[0.14em] text-on-dark-muted ${barMargin}`}
      >
        <span>© 2026 {name} — {person}</span>
        <span className="text-right">{footerNote}</span>
      </div>
    </footer>
  );
}
