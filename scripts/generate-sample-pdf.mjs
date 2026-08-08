#!/usr/bin/env node
/**
 * Genera un PDF de muestra (placeholder) en content/pdf/portfolio.pdf usando
 * pdf-lib. Sirve para poder desarrollar y probar el pipeline de
 * `scripts/process-pdf.mjs` antes de que llegue el PDF real del arquitecto.
 *
 * No usa red ni assets externos: solo fuentes estándar de pdf-lib y formas
 * vectoriales (rectángulos/líneas) para simular fotografías y planos.
 *
 * Uso: node scripts/generate-sample-pdf.mjs
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUTPUT_PATH = path.join(ROOT, "content", "pdf", "portfolio.pdf");

// A4 apaisado en puntos (1pt = 1/72in).
const PAGE_WIDTH = 842;
const PAGE_HEIGHT = 595;
const MARGIN = 56;

const STUDIO_NAME = "MERIDIANO ARQUITECTOS";
const STUDIO_TAGLINE = "Estudio de arquitectura y paisaje";
const PORTFOLIO_TITLE = "Portafolio de proyectos";
const PORTFOLIO_YEAR = "2024";

const PROJECT_TITLES = [
  "Casa entre Medianeras",
  "Pabellón de Luz Norte",
  "Refugio de Piedra Seca",
  "Biblioteca del Cauce",
  "Vivienda Patio Interior",
  "Nave Cultural Sur",
  "Casa Mirador",
  "Centro Cívico Llano",
  "Estudio de Artista",
];

const PROJECT_LOCATIONS = [
  "Cáceres, España",
  "Oporto, Portugal",
  "Almería, España",
  "Mendoza, Argentina",
  "Valdivia, Chile",
  "Girona, España",
  "Setúbal, Portugal",
  "Cuenca, España",
  "Montevideo, Uruguay",
];

// Textos breves de relleno en español (estilo lorem ipsum, tono de memoria
// descriptiva de arquitectura). Se combinan de forma pseudoaleatoria por
// página para dar variedad sin depender de red.
const LOREM_POOL = [
  "El proyecto surge de la lectura atenta del lugar: la topografía, la luz y los materiales disponibles marcan las decisiones iniciales del trazado.",
  "Se propone una secuencia de espacios que gradúa la transición entre lo público y lo íntimo, evitando umbrales bruscos entre el exterior y el interior.",
  "La estructura queda expuesta como parte del lenguaje arquitectónico, sin revestimientos que oculten su lógica constructiva.",
  "Un patio central organiza la planta y actúa como pulmón térmico, favoreciendo la ventilación cruzada durante los meses cálidos.",
  "Los materiales locales —piedra, madera y cal— se combinan con soluciones contemporáneas de aislamiento y hermeticidad.",
  "La orientación se estudió cuidadosamente para maximizar la luz natural en los espacios de trabajo y minimizar la carga térmica en verano.",
  "El programa se resuelve en volúmenes escalonados que dialogan con la pendiente natural del terreno.",
  "Una piel perforada filtra la radiación solar directa y proyecta un juego cambiante de sombras a lo largo del día.",
  "El proyecto entiende la sostenibilidad como una cuestión de durabilidad: menos elementos, mejor resueltos, pensados para envejecer con dignidad.",
  "La relación entre llenos y vacíos se ensaya en maqueta y se verifica en obra, ajustando proporciones hasta el último detalle.",
];

// --- utilidades ---------------------------------------------------------

/** PRNG determinista (mulberry32) para que las composiciones abstractas sean
 * reproducibles entre ejecuciones sin depender de Math.random. */
function makePrng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}

/** Envuelve un texto en líneas que caben en maxWidth, usando la fuente dada. */
function wrapText(text, font, size, maxWidth) {
  const words = text.split(" ");
  const lines = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawParagraph(page, text, { x, y, font, size, lineHeight, maxWidth, color }) {
  const lines = wrapText(text, font, size, maxWidth);
  let cursorY = y;
  for (const line of lines) {
    page.drawText(line, { x, y: cursorY, size, font, color });
    cursorY -= lineHeight;
  }
  return cursorY;
}

/** Composición abstracta de rectángulos/líneas en grises simulando una
 * fotografía o un plano, contenida en el rectángulo [x, y, w, h]. */
function drawAbstractComposition(page, rng, { x, y, w, h }) {
  const gray = () => {
    const g = 0.15 + rng() * 0.65;
    return rgb(g, g, g);
  };

  // Fondo base.
  page.drawRectangle({
    x,
    y,
    width: w,
    height: h,
    color: rgb(0.92, 0.92, 0.92),
  });
  page.drawRectangle({
    x,
    y,
    width: w,
    height: h,
    borderColor: rgb(0, 0, 0),
    borderWidth: 1,
  });

  // Bloques rectangulares tipo "fotografía"/"plano".
  const blockCount = 3 + Math.floor(rng() * 3);
  for (let i = 0; i < blockCount; i++) {
    const bw = w * (0.2 + rng() * 0.4);
    const bh = h * (0.2 + rng() * 0.4);
    const bx = x + rng() * Math.max(0, w - bw);
    const by = y + rng() * Math.max(0, h - bh);
    page.drawRectangle({
      x: bx,
      y: by,
      width: bw,
      height: bh,
      color: gray(),
    });
  }

  // Líneas finas tipo "plano técnico".
  const lineCount = 4 + Math.floor(rng() * 5);
  for (let i = 0; i < lineCount; i++) {
    const horizontal = rng() > 0.5;
    if (horizontal) {
      const ly = y + rng() * h;
      page.drawLine({
        start: { x, y: ly },
        end: { x: x + w, y: ly },
        thickness: 0.75,
        color: rgb(0, 0, 0),
        opacity: 0.5,
      });
    } else {
      const lx = x + rng() * w;
      page.drawLine({
        start: { x: lx, y },
        end: { x: lx, y: y + h },
        thickness: 0.75,
        color: rgb(0, 0, 0),
        opacity: 0.5,
      });
    }
  }

  // Marco exterior.
  page.drawRectangle({
    x,
    y,
    width: w,
    height: h,
    borderColor: rgb(0, 0, 0),
    borderWidth: 1.5,
  });
}

function drawFooter(page, { font, pageNumber, totalPages }) {
  const size = 8;
  page.drawText(STUDIO_NAME, {
    x: MARGIN,
    y: MARGIN / 2,
    size,
    font,
    color: rgb(0.4, 0.4, 0.4),
  });
  const label = `${String(pageNumber).padStart(2, "0")} / ${String(totalPages).padStart(2, "0")}`;
  const labelWidth = font.widthOfTextAtSize(label, size);
  page.drawText(label, {
    x: PAGE_WIDTH - MARGIN - labelWidth,
    y: MARGIN / 2,
    size,
    font,
    color: rgb(0.4, 0.4, 0.4),
  });
}

// --- construcción del PDF -----------------------------------------------

async function main() {
  console.log("Generando PDF de muestra…");

  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(`${STUDIO_NAME} — ${PORTFOLIO_TITLE}`);
  pdfDoc.setAuthor(STUDIO_NAME);
  pdfDoc.setSubject("PDF de muestra (placeholder) para el pipeline de portafolio");
  pdfDoc.setCreator("scripts/generate-sample-pdf.mjs");

  const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const totalPages = 2 + PROJECT_TITLES.length + 1; // portada + índice + proyectos + cierre
  let pageNumber = 0;

  // 1. Portada -------------------------------------------------------
  {
    pageNumber++;
    const page = pdfDoc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    const rng = makePrng(1);

    // Línea decorativa superior e inferior.
    page.drawLine({
      start: { x: MARGIN, y: PAGE_HEIGHT - MARGIN },
      end: { x: PAGE_WIDTH - MARGIN, y: PAGE_HEIGHT - MARGIN },
      thickness: 1,
      color: rgb(0, 0, 0),
    });
    page.drawLine({
      start: { x: MARGIN, y: MARGIN },
      end: { x: PAGE_WIDTH - MARGIN, y: MARGIN },
      thickness: 1,
      color: rgb(0, 0, 0),
    });

    // Pequeña composición abstracta a modo de "imagen" de portada.
    drawAbstractComposition(page, rng, {
      x: PAGE_WIDTH - MARGIN - 260,
      y: MARGIN + 40,
      w: 260,
      h: 170,
    });

    const nameSize = 34;
    page.drawText(STUDIO_NAME, {
      x: MARGIN,
      y: PAGE_HEIGHT / 2 + 40,
      size: nameSize,
      font: helveticaBold,
      color: rgb(0, 0, 0),
    });
    page.drawText(STUDIO_TAGLINE, {
      x: MARGIN,
      y: PAGE_HEIGHT / 2 + 10,
      size: 13,
      font: helvetica,
      color: rgb(0.25, 0.25, 0.25),
    });

    page.drawText(PORTFOLIO_TITLE, {
      x: MARGIN,
      y: MARGIN + 40,
      size: 16,
      font: helvetica,
      color: rgb(0, 0, 0),
    });
    page.drawText(PORTFOLIO_YEAR, {
      x: MARGIN,
      y: MARGIN + 20,
      size: 11,
      font: helvetica,
      color: rgb(0.4, 0.4, 0.4),
    });
  }

  // 2. Índice ----------------------------------------------------------
  {
    pageNumber++;
    const page = pdfDoc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);

    page.drawText("Índice", {
      x: MARGIN,
      y: PAGE_HEIGHT - MARGIN - 30,
      size: 26,
      font: helveticaBold,
      color: rgb(0, 0, 0),
    });
    page.drawLine({
      start: { x: MARGIN, y: PAGE_HEIGHT - MARGIN - 46 },
      end: { x: PAGE_WIDTH - MARGIN, y: PAGE_HEIGHT - MARGIN - 46 },
      thickness: 0.75,
      color: rgb(0, 0, 0),
    });

    const startY = PAGE_HEIGHT - MARGIN - 90;
    const rowHeight = 30;
    const colWidth = (PAGE_WIDTH - MARGIN * 2) / 2;

    PROJECT_TITLES.forEach((title, i) => {
      const col = Math.floor(i / 5);
      const row = i % 5;
      const x = MARGIN + col * colWidth;
      const y = startY - row * rowHeight;
      const number = String(i + 1).padStart(2, "0");
      const pageRef = String(3 + i).padStart(2, "0");

      page.drawText(number, {
        x,
        y,
        size: 12,
        font: helveticaBold,
        color: rgb(0, 0, 0),
      });
      page.drawText(title, {
        x: x + 34,
        y,
        size: 12,
        font: helvetica,
        color: rgb(0, 0, 0),
      });
      const pageRefWidth = helvetica.widthOfTextAtSize(pageRef, 10);
      page.drawText(pageRef, {
        x: x + colWidth - 40 - pageRefWidth,
        y,
        size: 10,
        font: helvetica,
        color: rgb(0.45, 0.45, 0.45),
      });
    });
  }

  // 3. Páginas de proyecto ----------------------------------------------
  for (let i = 0; i < PROJECT_TITLES.length; i++) {
    pageNumber++;
    const page = pdfDoc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    const rng = makePrng(100 + i);
    const number = String(i + 1).padStart(2, "0");
    const title = `Proyecto ${number}`;

    // Cabecera.
    page.drawText(title, {
      x: MARGIN,
      y: PAGE_HEIGHT - MARGIN - 8,
      size: 24,
      font: helveticaBold,
      color: rgb(0, 0, 0),
    });
    page.drawText(PROJECT_TITLES[i], {
      x: MARGIN,
      y: PAGE_HEIGHT - MARGIN - 30,
      size: 13,
      font: helvetica,
      color: rgb(0.25, 0.25, 0.25),
    });
    const locationWidth = helvetica.widthOfTextAtSize(PROJECT_LOCATIONS[i], 10);
    page.drawText(PROJECT_LOCATIONS[i], {
      x: PAGE_WIDTH - MARGIN - locationWidth,
      y: PAGE_HEIGHT - MARGIN - 8,
      size: 10,
      font: helvetica,
      color: rgb(0.45, 0.45, 0.45),
    });
    page.drawLine({
      start: { x: MARGIN, y: PAGE_HEIGHT - MARGIN - 44 },
      end: { x: PAGE_WIDTH - MARGIN, y: PAGE_HEIGHT - MARGIN - 44 },
      thickness: 0.75,
      color: rgb(0, 0, 0),
    });

    // Composición abstracta (mitad derecha).
    const imageX = PAGE_WIDTH / 2 + 16;
    const imageY = MARGIN + 20;
    const imageW = PAGE_WIDTH - MARGIN - imageX;
    const imageH = PAGE_HEIGHT - MARGIN - 60 - imageY;
    drawAbstractComposition(page, rng, { x: imageX, y: imageY, w: imageW, h: imageH });

    // Texto (mitad izquierda): dos párrafos cortos combinados de forma
    // pseudoaleatoria a partir del pool de frases.
    const textX = MARGIN;
    const textMaxWidth = PAGE_WIDTH / 2 - MARGIN - 24;
    let cursorY = PAGE_HEIGHT - MARGIN - 76;

    const paragraph1 = `${pick(rng, LOREM_POOL)} ${pick(rng, LOREM_POOL)}`;
    cursorY = drawParagraph(page, paragraph1, {
      x: textX,
      y: cursorY,
      font: helvetica,
      size: 11,
      lineHeight: 16,
      maxWidth: textMaxWidth,
      color: rgb(0.15, 0.15, 0.15),
    });

    cursorY -= 14;
    const paragraph2 = pick(rng, LOREM_POOL);
    drawParagraph(page, paragraph2, {
      x: textX,
      y: cursorY,
      font: helvetica,
      size: 11,
      lineHeight: 16,
      maxWidth: textMaxWidth,
      color: rgb(0.15, 0.15, 0.15),
    });

    // Ficha técnica breve.
    const details = [
      `Ubicación — ${PROJECT_LOCATIONS[i]}`,
      `Año — ${2014 + i}`,
      `Superficie — ${80 + i * 35} m²`,
    ];
    let detailY = MARGIN + 60;
    for (const line of details) {
      page.drawText(line, {
        x: textX,
        y: detailY,
        size: 9,
        font: helvetica,
        color: rgb(0.4, 0.4, 0.4),
      });
      detailY -= 13;
    }

    drawFooter(page, { font: helvetica, pageNumber, totalPages });
  }

  // 4. Página de cierre ---------------------------------------------------
  {
    pageNumber++;
    const page = pdfDoc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    const rng = makePrng(999);

    drawAbstractComposition(page, rng, {
      x: MARGIN,
      y: PAGE_HEIGHT / 2 - 60,
      w: PAGE_WIDTH - MARGIN * 2,
      h: 90,
    });

    page.drawText("Gracias", {
      x: MARGIN,
      y: PAGE_HEIGHT / 2 + 60,
      size: 28,
      font: helveticaBold,
      color: rgb(0, 0, 0),
    });
    page.drawText(STUDIO_NAME, {
      x: MARGIN,
      y: MARGIN + 50,
      size: 13,
      font: helveticaBold,
      color: rgb(0, 0, 0),
    });
    page.drawText("contacto@estudioplaceholder.example", {
      x: MARGIN,
      y: MARGIN + 32,
      size: 10,
      font: helvetica,
      color: rgb(0.4, 0.4, 0.4),
    });

    drawFooter(page, { font: helvetica, pageNumber, totalPages });
  }

  const pdfBytes = await pdfDoc.save();

  await mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
  await writeFile(OUTPUT_PATH, pdfBytes);

  console.log(`PDF de muestra generado: ${path.relative(ROOT, OUTPUT_PATH)}`);
  console.log(`Páginas: ${totalPages} · Tamaño: ${(pdfBytes.length / 1024).toFixed(1)} KB`);
}

main().catch((error) => {
  console.error("Error generando el PDF de muestra:");
  console.error(error);
  process.exit(1);
});
