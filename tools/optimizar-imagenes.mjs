/**
 * Genera versiones .webp redimensionadas de las imágenes de /assets.
 *
 * NO modifica ni borra los originales: solo escribe archivos nuevos junto a ellos.
 * El HTML usa <picture> con el .webp en <source> y el original como <img> de respaldo,
 * así que si este script nunca se ejecuta el sitio sigue funcionando igual.
 *
 * Uso:
 *   npm install            (una sola vez)
 *   npm run optimizar-imagenes
 */

import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs/promises';
import sharp from 'sharp';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ASSETS = path.join(RAIZ, 'assets');

/**
 * Cada entrada define el archivo origen y los anchos que necesita el srcset del HTML.
 * Si cambias estos anchos, actualiza también los `srcset` de index.html.
 */
const TRABAJO = [
  { origen: 'hero-composition.png', anchos: [1600, 1000], calidad: 80 },
  { origen: 'logo-copy-grey.png', anchos: [400], calidad: 90 },
  /*
   * El PNG del logo trae mucho lienzo vacío alrededor: el arte real ocupa
   * 1305x530 de un lienzo de 1536x821, es decir solo el 65% del alto y con
   * 111px de margen izquierdo invisible. Eso hacía dos cosas molestas:
   *   1. `height: 62px` en CSS mostraba un logo de apenas 40px reales.
   *   2. El margen invisible lo desplazaba respecto al texto de debajo.
   * Esta variante recorta ese vacío, así el alto del CSS es el alto que se ve
   * y el borde izquierdo del arte cae justo donde empieza la columna.
   */
  /* 640px de ancho para que siga nítido en pantallas de densidad doble:
     el logo se muestra a ~285px, que en retina exige ~570px reales. */
  { origen: 'logo-copy-grey.png', salida: 'logo-trim', anchos: [640], calidad: 92, recortar: true },
  ...[1, 2, 3, 4, 5].map((n) => ({
    origen: `trabajo${n}.jpg`,
    anchos: [1200, 700],
    calidad: 78,
  })),
];

const kb = (bytes) => `${(bytes / 1024).toFixed(0)} KB`;

async function pesoDe(archivo) {
  try {
    return (await fs.stat(archivo)).size;
  } catch {
    return 0;
  }
}

async function procesar({ origen, salida: nombreSalida, anchos, calidad, recortar }) {
  const entrada = path.join(ASSETS, origen);

  if (!(await pesoDe(entrada))) {
    console.warn(`  ⚠  No encontrado, se omite: assets/${origen}`);
    return { antes: 0, despues: 0 };
  }

  const antes = await pesoDe(entrada);
  const base = nombreSalida ?? origen.replace(/\.(png|jpe?g)$/i, '');
  const meta = await sharp(entrada).metadata();
  let despues = 0;

  for (const ancho of anchos) {
    // No ampliamos: si el original es más pequeño que el ancho pedido, lo dejamos como está.
    const anchoFinal = Math.min(ancho, meta.width ?? ancho);

    // Los logos recortados se emiten también en PNG, porque son el respaldo
    // del <picture>: si el navegador no soportara WebP y cayera al original
    // sin recortar, volvería el problema de alineación.
    const formatos = recortar ? ['webp', 'png'] : ['webp'];

    for (const formato of formatos) {
      const destino = path.join(ASSETS, `${base}-${ancho}.${formato}`);
      let img = sharp(entrada);

      if (recortar) img = img.trim({ threshold: 1 });

      img = img.resize({ width: anchoFinal, withoutEnlargement: true });
      img = formato === 'webp'
        ? img.webp({ quality: calidad, effort: 6 })
        : img.png({ compressionLevel: 9, palette: true });

      await img.toFile(destino);

      const peso = await pesoDe(destino);
      despues += peso;
      console.log(`  ✓ ${base}-${ancho}.${formato}  ${kb(peso)}`);
    }
  }

  console.log(`    ${origen}: ${kb(antes)} → ${kb(despues)} (todas las variantes)\n`);
  return { antes, despues };
}

/**
 * Imagen para compartir (og:image): 1200x630 es la proporción que usan
 * Facebook y WhatsApp para la tarjeta grande. Se emite en JPEG porque no
 * todos los rastreadores aceptan WebP, y por debajo de ~300 KB porque
 * WhatsApp deja la vista previa sin imagen cuando el archivo pesa más.
 */
async function imagenParaCompartir() {
  const entrada = path.join(ASSETS, 'hero-composition.png');
  const destino = path.join(ASSETS, 'og-image-1200x630.jpg');

  if (!(await pesoDe(entrada))) return;

  await sharp(entrada)
    .resize({ width: 1200, height: 630, fit: 'cover', position: 'centre' })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(destino);

  console.log(`  ✓ og-image-1200x630.jpg  ${kb(await pesoDe(destino))}\n`);
}

async function main() {
  console.log(`\nOptimizando imágenes en ${ASSETS}\n`);

  await imagenParaCompartir();

  let totalAntes = 0;
  let totalDespues = 0;

  for (const tarea of TRABAJO) {
    const { antes, despues } = await procesar(tarea);
    totalAntes += antes;
    totalDespues += despues;
  }

  const ahorro = totalAntes ? (1 - totalDespues / totalAntes) * 100 : 0;
  console.log('─'.repeat(52));
  console.log(`Originales: ${kb(totalAntes)}  (intactos en disco)`);
  console.log(`WebP generados: ${kb(totalDespues)}  →  ${ahorro.toFixed(1)} % menos`);
  console.log('─'.repeat(52) + '\n');
}

main().catch((error) => {
  console.error('\nFalló la optimización de imágenes:\n', error);
  process.exitCode = 1;
});
