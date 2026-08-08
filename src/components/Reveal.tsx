"use client";

/**
 * Reveal on-scroll below-the-fold (fade + translate pequeño, once). Muy contenido.
 *
 * Implementación por CSS + IntersectionObserver (no Motion): el estado inicial
 * vive en la clase `.reveal` (globals.css), NO en estilos inline → sin desajuste
 * de hidratación. Solo pasa custom properties deterministas (--reveal-y/-delay),
 * idénticas en servidor y cliente. Al entrar en viewport se añade `.is-visible`.
 *
 * - prefers-reduced-motion: la clase `.reveal` se fuerza visible por CSS.
 * - Sin JS: el bloque <noscript> del layout fuerza `.reveal` visible.
 * Anima solo opacity/transform.
 */
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

export default function Reveal({
  children,
  delay = 0,
  y = 16,
  className = "",
}: {
  children: ReactNode;
  /** Retardo en segundos (para escalonar). */
  delay?: number;
  /** Desplazamiento vertical inicial en px. */
  y?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            io.disconnect();
            break;
          }
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const style = {
    "--reveal-y": `${y}px`,
    ...(delay ? { "--reveal-delay": `${delay}s` } : {}),
  } as CSSProperties;

  return (
    <div
      ref={ref}
      data-reveal
      className={`reveal ${visible ? "is-visible" : ""} ${className}`}
      style={style}
    >
      {children}
    </div>
  );
}
