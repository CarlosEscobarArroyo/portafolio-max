import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import "./globals.css";
import { getSiteContent } from "@/lib/content";
import SmoothScroll from "@/components/SmoothScroll";
import Header from "@/components/Header";

// Archivo (Google Fonts), pesos 400/700/900 → variable CSS --font-archivo,
// cableada al token --font en globals.css.
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  weight: ["400", "700", "900"],
  display: "swap",
});

const site = getSiteContent();

// URL base para metadatos absolutos (OpenGraph). Configurable por entorno.
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: site.seo.title,
    template: `%s — ${site.name}`,
  },
  description: site.seo.description,
  applicationName: site.name,
  authors: [{ name: site.person }],
  openGraph: {
    type: "website",
    locale: "es_PE",
    siteName: site.name,
    title: site.seo.title,
    description: site.seo.description,
    url: "/",
    images: [{ url: site.photos.hero, alt: site.seo.title }],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${archivo.variable} antialiased`}>
      <body className="min-h-full">
        {/* Fallback sin JS: los reveals below-the-fold (Motion, opacity:0 inline)
            y la lámina activa del visor (fade por estado) se fuerzan visibles
            cuando no hay JavaScript. El above-the-fold llega visible por CSS. */}
        <noscript>
          <style
            dangerouslySetInnerHTML={{
              __html:
                "[data-reveal]{opacity:1!important;transform:none!important}[data-pdf-img]{opacity:1!important}",
            }}
          />
        </noscript>
        <SmoothScroll>
          <Header name={site.name} tagline={site.tagline} />
          <main>{children}</main>
        </SmoothScroll>
      </body>
    </html>
  );
}
