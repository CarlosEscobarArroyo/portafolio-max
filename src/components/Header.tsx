"use client";

/**
 * Cabecera sticky en todas las páginas (diseño ARVORCO).
 * - Logo: cuadrado 14px --accent + marca en 12px/900/ls 0.22em.
 * - Nav: 3 links 11px/700/uppercase/ls 0.2em; activo con border-bottom 2px --accent.
 * - Tagline derecha 9px --muted (dos líneas; se oculta en móvil estrecho).
 * - Fondo --bg, borde inferior 1px --ink. Hover de links: instantáneo (--accent-text).
 */
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/", label: "Inicio" },
  { href: "/proyectos", label: "Proyectos" },
  { href: "/contacto", label: "Contacto" },
];

export default function Header({
  name,
  tagline,
}: {
  name: string;
  tagline: string;
}) {
  const pathname = usePathname();
  const taglineLines = tagline.split("\n");

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="section-x sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-line bg-bg py-[18px]">
      <Link href="/" className="flex items-center gap-[10px]" aria-label={name}>
        <span className="block h-[14px] w-[14px] shrink-0 bg-accent" aria-hidden />
        <span className="text-[12px] font-black uppercase tracking-[0.14em] md:tracking-[0.22em]">
          {name}
        </span>
      </Link>

      <nav aria-label="Principal">
        <ul className="flex items-center gap-3 md:gap-11">
          {NAV.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={`inline-block pb-[2px] text-[11px] font-bold uppercase tracking-[0.12em] md:tracking-[0.2em] ${
                  isActive(item.href) ? "border-b-2 border-accent" : ""
                }`}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="hidden text-right text-[9px] uppercase leading-[1.5] tracking-[0.08em] text-muted md:block">
        {taglineLines.map((line, i) => (
          <span key={i} className="block">
            {line}
          </span>
        ))}
      </div>
    </header>
  );
}
