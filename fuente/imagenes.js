// Genera las variantes WebP en docs/img desde fuente/origen (nunca amplía sobre la resolución nativa)
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');
const O = path.join(__dirname, 'origen');
const D = path.join(__dirname, '..', 'docs', 'img');
fs.mkdirSync(D, { recursive: true });

// nombre, archivo, recorte opcional {left,top,width,height}, anchos, calidad
const lista = [
  ['ascensor', 'foto-ascensor.jpg', null, [2048, 1280, 800], 74],
  ['ascensor-m', 'foto-ascensor.jpg', { left: 640, top: 0, width: 920, height: 1365 }, [920, 600], 74],
  ['orientacion', 'foto-orientacion.png', null, [1536, 1024, 640], 76],
  ['orientacion-m', 'foto-orientacion.png', { left: 560, top: 0, width: 680, height: 1024 }, [680, 480], 76],
  ['espalda', 'foto-espalda.jpg', null, [2048, 1280, 800], 74],
  ['espalda-m', 'foto-espalda.jpg', { left: 880, top: 0, width: 920, height: 1365 }, [920, 600], 74],
  ['equipo', 'foto-equipo.png', null, [1536, 1024, 640], 76],
  ['totem', 'foto-totem.png', null, [1535, 1024, 640], 76],
  ['logo-gsc', 'logo-gsc.png', null, [480, 192, 96], 88],
  ['logo-capacitacion', 'logo-capacitacion.png', null, [480, 240], 88],
  ['logo-servicios', 'logo-servicios.png', null, [480, 240], 88],
  ['logo-drone', 'logo-drone.png', null, [445, 240], 88],
  ['cert-nch2728', 'cert-nch2728.png', null, [240], 90],
  ['cert-dgac', 'cert-dgac.jpg', null, [240], 90],
  ['cert-os10', 'cert-os10.png', null, [240], 90],
  ['cert-armada', 'cert-armada.png', null, [240], 90],
  ['cert-spd', 'cert-spd.jpg', null, [240], 90],
];

(async () => {
  for (const [nombre, archivo, crop, anchos, q] of lista) {
    const src = path.join(O, archivo);
    let base = sharp(src);
    if (crop) base = base.extract(crop);
    const buf = await base.toBuffer();
    const meta = await sharp(buf).metadata();
    for (const w of anchos) {
      const ancho = Math.min(w, meta.width);
      await sharp(buf).resize({ width: ancho }).webp({ quality: q, alphaQuality: 90 }).toFile(path.join(D, `${nombre}-${w}.webp`));
    }
  }
  // Imagen para redes (Open Graph) 1200x630
  await sharp(path.join(O, 'foto-ascensor.jpg')).extract({ left: 0, top: 120, width: 2048, height: 1075 }).resize(1200, 630).jpeg({ quality: 80 }).toFile(path.join(D, 'og.jpg'));
  // Favicon desde el emblema
  await sharp(path.join(O, 'logo-gsc.png')).resize(180, 180).png().toFile(path.join(D, 'icono-180.png'));
  await sharp(path.join(O, 'logo-gsc.png')).resize(32, 32).png().toFile(path.join(D, 'icono-32.png'));
  console.log('imágenes listas');
})();
