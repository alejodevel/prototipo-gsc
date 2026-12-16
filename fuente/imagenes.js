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
  ['dron-hero', 'foto-dron-planta.jpg', null, [2048, 1280, 800], 72],
  ['dron-hero-m', 'foto-dron-planta.jpg', { left: 930, top: 320, width: 900, height: 1350 }, [900, 600], 72],
  ['dron-obra', 'foto-dron-obra.jpg', null, [1536, 1024, 640], 74],
  ['dron-via', 'foto-dron-via.jpg', null, [1536, 1024, 640], 74],
  ['dron-acceso', 'foto-dron-acceso.jpg', null, [1536, 1024, 640], 74],
  ['dron-recinto', 'foto-dron-recinto.jpg', null, [1536, 1024, 640], 74],
  ['dron-ruta', 'foto-dron-ruta.jpg', null, [1536, 1024, 640], 74],
  ['eq-dos', 'eq-m4-dos.jpg', null, [2048, 1280, 800], 72],
  ['eq-plano', 'eq-m4-plano.jpg', null, [1280, 800], 76],
  ['eq-frente', 'eq-m4-frente.jpg', null, [1024, 640], 78],
  ['eq-vuelo', 'eq-m4-vuelo.jpg', null, [1024, 640], 78],
  ['dron-render', 'foto-dron-hero.jpg', null, [2048, 1280, 800], 74],
  ['dron-render-m', 'foto-dron-hero-m.jpg', null, [860, 600], 78],
  ['guardia-hero', 'foto-guardia-hero.jpg', null, [2048, 1280, 800], 74],
  ['guardia-hero-m', 'foto-guardia-par-v.jpg', null, [920, 600], 76],
  ['guardia-par', 'foto-guardia-par.jpg', null, [1024, 640], 78],
  ['guardia-par-v', 'foto-guardia-par-v.jpg', null, [800, 480], 78],
  ['guardia-espalda', 'foto-guardia-espalda.jpg', null, [800, 480], 78],
  ['guardia-negro', 'foto-guardia-negro.jpg', null, [800, 480], 78],
  ['guardia-mujer', 'foto-guardia-mujer.jpg', null, [800, 480], 78],
  ['guardia-brazos', 'foto-guardia-brazos.jpg', { left: 240, top: 0, width: 826, height: 1240 }, [800, 480], 78],
  ['card-guardias', 'foto-guardia-par.jpg', { left: 0, top: 40, width: 1600, height: 1000 }, [800, 480], 76],
  ['card-anfitriones', 'foto-orientacion.png', { left: 0, top: 0, width: 1536, height: 960 }, [800, 480], 76],
  ['card-drones', 'eq-m4-vuelo.jpg', { left: 0, top: 90, width: 1024, height: 640 }, [800, 480], 78],
  ['video-poster', 'video-poster.jpg', null, [848, 480], 80],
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
  // Logos de clientes: recorte de márgenes y escala a 260x112 como máximo (sin ampliar)
  const datos = JSON.parse(fs.readFileSync(path.join(__dirname, 'datos.json'), 'utf8'));
  const meta = {};
  for (const c of datos.clientes) {
    const src = path.join(O, c.f);
    const trimmed = await sharp(src).trim({ threshold: 18 }).toBuffer();
    const out = path.join(D, `${c.img}.webp`);
    await sharp(trimmed).resize({ width: 260, height: 112, fit: 'inside', withoutEnlargement: true }).webp({ quality: 92, alphaQuality: 95 }).toFile(out);
    const m = await sharp(out).metadata();
    meta[c.img] = { w: m.width, h: m.height };
  }
  fs.writeFileSync(path.join(__dirname, 'clientes-meta.json'), JSON.stringify(meta, null, 1));
  // Imagen para redes (Open Graph) 1200x630
  // og.jpg se genera con fuente/og.py (texto + foto de guardias)
  // Favicon desde el emblema
  await sharp(path.join(O, 'logo-gsc.png')).resize(180, 180).png().toFile(path.join(D, 'icono-180.png'));
  await sharp(path.join(O, 'logo-gsc.png')).resize(32, 32).png().toFile(path.join(D, 'icono-32.png'));
  console.log('imágenes listas');
})();
