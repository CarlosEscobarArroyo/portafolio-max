import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cloud Run: la imagen Docker copia solo .next/standalone
  output: "standalone",
  // Todas las imágenes del sitio se pre-generan (pipeline de PDF y assets
  // estáticos), así que no se necesita el optimizador de imágenes en runtime.
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
