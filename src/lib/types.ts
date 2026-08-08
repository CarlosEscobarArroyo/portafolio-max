/**
 * Contrato de datos compartido entre el pipeline de PDF (scripts/) y el
 * frontend (src/). Si algo necesita cambiar aquí, se cambia primero aquí
 * y luego se adaptan ambos lados.
 */

/** Una página del PDF renderizada a imágenes. */
export interface PdfPage {
  /** Número de página, empezando en 1. */
  index: number;
  /** ancho / alto de la página renderizada. */
  aspectRatio: number;
  /** Placeholder diminuto inline (webp base64) mostrado mientras carga la imagen real. */
  blurDataURL: string;
}

/**
 * Manifest generado por `npm run pdf:process` en `public/pdf/{id}/manifest.json`.
 *
 * Convención de rutas de las imágenes generadas (URL pública):
 *   /pdf/{id}/page-{index}-{width}.{format}
 * donde {index} va con 3 dígitos y cero a la izquierda (p. ej. page-001-1280.webp).
 * El PDF original se copia a /pdf/{id}/source.pdf para el botón de descarga.
 *
 * NO MODIFICAR: el pipeline (scripts/) depende de esta forma.
 */
export interface PdfManifest {
  /** Identificador del documento (p. ej. "sync-urb"). */
  id: string;
  /** URL pública del PDF original. */
  sourcePdf: string;
  /** ISO timestamp de la generación. */
  generatedAt: string;
  pageCount: number;
  /** Anchos (px) en los que se renderizó cada página, ascendente. */
  widths: number[];
  /** Formatos generados en orden de preferencia (p. ej. ["avif", "webp"]). */
  formats: string[];
  pages: PdfPage[];
}

/**
 * Proyecto del portafolio. Contenido editable en content/projects.json.
 * Cada proyecto se presenta como un catálogo de láminas navegable en /proyectos.
 */
export interface Project {
  /** Ancla en /proyectos (p. ej. "p01"). */
  anchor: string;
  /** Número mostrado (p. ej. "01"). */
  number: string;

  /* --- Card en la home (Proyectos destacados) --------------------------- */
  /** Nombre corto de la card (p. ej. "SYNC-URB"). */
  cardTitle: string;
  /** Tipo/subtítulo de la card (p. ej. "Puente orgánico — Estación La Cultura…"). */
  cardType: string;
  /** Año mostrado (string para respetar el formato del diseño). */
  year: string;
  /** Imagen de portada: card en la home Y lámina 0 del visor. Ruta pública. */
  cover: string;
  /** Relación ancho/alto de la portada (evita layout shift en la lámina 0). */
  coverAspectRatio: number;

  /* --- Fila del índice en la cabecera de /proyectos --------------------- */
  /** Título en el índice (p. ej. "SYNC-URB — Puente Orgánico"). */
  indexTitle: string;

  /* --- Ficha de proyecto ------------------------------------------------ */
  /** Kicker de la ficha (p. ej. "Proyecto_01"). */
  kicker: string;
  /** Líneas del titular de la ficha (se les añade un punto de acento al final). */
  titleLines: string[];
  /** Descripción de la ficha (texto plano). */
  description: string;
  /** Lista "Detalles :" con viñetas cuadradas. */
  details: string[];

  /* --- Visor de láminas ------------------------------------------------- */
  /** Id del manifest en public/pdf/{pdfId}/manifest.json. */
  pdfId: string;
  /** Nombre amigable para el atributo `download` del botón "DESCARGAR PDF". */
  downloadName: string;
  /** Etiquetas de cada lámina, incluida la portada (longitud = pageCount + 1). */
  laminaLabels: string[];
}

/** Contenido global del sitio. Editable en content/site.json. */
export interface SiteContent {
  /** Marca (p. ej. "ARVORCO"). */
  name: string;
  /** Persona detrás de la marca. */
  person: string;
  /** Tagline del header (dos líneas separadas por \n). */
  tagline: string;

  /** Hero de la home. */
  hero: {
    subtitle: string;
    /** Líneas del titular (se les añade el punto de acento final). */
    titleLines: string[];
    year: string;
    body: string;
  };

  /** Sección "Sobre mí". */
  about: {
    kicker: string;
    heading: string;
    body: string;
    stats: { value: string; label: string }[];
  };

  /** Sección "Habilidades". */
  skills: {
    kicker: string;
    note: string;
    items: { title: string; body: string }[];
  };

  /** Sección "Proceso". */
  process: {
    kicker: string;
    note: string;
    steps: { title: string; body: string }[];
  };

  /** Página de contacto. */
  contact: {
    kicker: string;
    heading: string;
    intro: string;
    availability: string;
    cvLabel: string;
    /** Nombre amigable para el atributo `download` del CV. */
    cvDownloadName: string;
  };

  email: string;
  phone: string;
  location: string;
  socials: { label: string; url: string }[];

  /** Fotos del sitio (rutas públicas). */
  photos: {
    hero: string;
    portrait: string;
  };

  seo: {
    title: string;
    description: string;
  };
}
