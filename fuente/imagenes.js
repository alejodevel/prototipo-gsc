// Genera las variantes WebP en docs/img desde fuente/origen (nunca amplía sobre la resolución nativa)
// Fotos «ap-*»: material aprobado por el cliente (carpeta CORRECCIONES WEB DIC2026).
// Fotos «ap2-*»: material de la pauta V2 (carpeta CORRECCION WEB V2). Los recortes laterales
// de las fotos de estudio quitan los bordes negros del telón (x < 110 y x > 1250).
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');
const O = path.join(__dirname, 'origen');
const D = path.join(__dirname, '..', 'docs', 'img');
fs.rmSync(D, { recursive: true, force: true });
fs.mkdirSync(D, { recursive: true });

// nombre, archivo, recorte opcional {left,top,width,height}, anchos, calidad
const lista = [
  // Carrusel del inicio
  ['eq-dos', 'ap-eq-dos.png', null, [2048, 1280, 800], 72],
  ['eq-dos-m', 'ap-eq-dos.png', { left: 1550, top: 0, width: 1650, height: 2420 }, [900, 600], 72],
  ['ascensor', 'foto-ascensor.jpg', null, [2048, 1280, 800], 74],
  ['ascensor-m', 'foto-ascensor.jpg', { left: 640, top: 0, width: 920, height: 1365 }, [920, 600], 74],
  ['orientacion', 'foto-orientacion.png', null, [1536, 1024, 640], 76],
  ['orientacion-m', 'foto-orientacion.png', { left: 560, top: 0, width: 680, height: 1024 }, [680, 480], 76],
  // Banners de las páginas de servicio y contacto
  ['terreno-estadio', 'ap-terreno-estadio.png', null, [2048, 1280, 800], 74],
  ['terreno-estadio-m', 'ap-terreno-estadio.png', { left: 760, top: 0, width: 910, height: 1365 }, [910, 600], 74],
  ['cap-banner', 'ap-banner-capacitacion.png', null, [1918, 1280, 800], 76],
  ['cap-banner-m', 'ap-banner-capacitacion.png', { left: 1260, top: 0, width: 600, height: 820 }, [600], 78],
  ['dron-noche', 'ap-dron-noche.png', null, [2048, 1280, 800], 72],
  ['dron-noche-m', 'ap-dron-noche.png', { left: 900, top: 0, width: 2016, height: 3024 }, [900, 600], 72],
  ['terreno-carpa', 'ap-terreno-carpa.png', null, [2048, 1280, 800], 74],
  ['terreno-carpa-m', 'ap-terreno-carpa.png', { left: 560, top: 0, width: 1060, height: 1365 }, [900, 600], 74],
  ['terreno-stand', 'ap-terreno-stand.png', null, [2048, 1280, 800], 74],
  ['terreno-stand-m', 'ap-terreno-stand.png', { left: 900, top: 0, width: 910, height: 1365 }, [910, 600], 74],
  // Banner de Contacto: versión retocada de la carpa (V2)
  ['contacto-carpa', 'ap2-carpa-contacto.png', null, [1536, 1024, 640], 78],
  ['contacto-carpa-m', 'ap2-carpa-contacto.png', { left: 700, top: 0, width: 700, height: 1024 }, [700, 480], 78],
  // Fotos de contenido
  // Quiénes somos (V2): guardia con radio sobre fondo blanco, sin los bordes del telón
  ['guardia-radio-p', 'ap2-guardia-radio.jpg', { left: 110, top: 0, width: 1140, height: 2048 }, [800, 480], 78],
  // Recuadro de contacto: mismo guardia, encuadre 5:3 desde la gorra, sin los bordes del telón
  ['guardia-radio', 'ap2-guardia-radio.jpg', { left: 110, top: 90, width: 1140, height: 684 }, [800, 480], 78],
  // Guardias de seguridad, «Sobre este servicio» (V2): control de bolsos en un evento
  ['guardia-control', 'ap2-control-bolsos.png', null, [1024, 640], 78],
  // Aerovigilancia, mosaico (V2): feria nocturna en lugar del barrio con avenida
  ['dron-feria', 'ap-dron-noche.png', null, [1536, 1024, 640], 74],
  ['eq-vuelo-solar', 'ap-eq-vuelo-solar.jpg', null, [1280, 1024, 640], 78],
  ['equipo', 'foto-equipo.png', null, [1536, 1024, 640], 76],
  ['totem', 'foto-totem.png', null, [1535, 1024, 640], 76],
  ['terreno-control', 'ap-terreno-control.png', null, [1024, 640], 76],
  ['cap-banner-32', 'ap-banner-capacitacion.png', { left: 280, top: 0, width: 1230, height: 820 }, [1024, 640], 76],
  ['trabaja', 'ap-trabaja.png', null, [800, 480], 78],
  ['dron-acceso', 'ap-dron-acceso.jpg', null, [1536, 1024, 640], 74],
  ['dron-obra', 'ap-dron-obra.jpg', null, [1536, 1024, 640], 74],
  ['dron-ciudad', 'ap-dron-ciudad.jpg', null, [1536, 1024, 640], 74],
  ['dron-edificios', 'ap-dron-edificios.jpg', null, [2048, 1536, 1280, 1024, 800, 640], 72],
  ['dron-recinto', 'ap-dron-recinto.jpg', null, [1536, 1024, 640], 74],
  // Drones de última generación y video
  ['eq-matrice', 'ap-eq-matrice4td.png', null, [1280, 800], 78],
  ['eq-frente', 'ap-eq-frente.jpg', null, [1024, 640], 78],
  ['eq-control', 'ap-eq-control.jpg', null, [1024, 640], 78],
  ['eq-vuelo', 'ap-eq-vuelo.webp', null, [1024, 640], 80],
  ['video-poster', 'video-poster.jpg', null, [848, 480], 80],
  // Tarjetas de servicio
  // Tarjeta de Guardias (V2): guardia de espalda; encuadre 16:10 del casco al texto del chaleco
  ['card-guardias', 'ap2-guardia-espalda.jpg', { left: 110, top: 300, width: 1140, height: 712 }, [800, 480], 76],
  ['card-capacitacion', 'ap-banner-capacitacion.png', { left: 300, top: 0, width: 1312, height: 820 }, [800, 480], 76],
  ['card-anfitriones', 'foto-orientacion.png', { left: 0, top: 0, width: 1536, height: 960 }, [800, 480], 76],
  ['card-drones', 'eq-m4-vuelo.jpg', { left: 0, top: 90, width: 1024, height: 640 }, [800, 480], 78],
  // Logos y certificaciones
  // Versión reducida para el menú: sin la línea de servicios, que no se lee a ese tamaño
  ['logo-menu', 'logo-grupo-oscuro.png', { left: 60, top: 60, width: 1170, height: 532 }, [480, 320], 90],
  ['logo-grupo', 'logo-grupo-oscuro.png', { left: 60, top: 60, width: 1938, height: 582 }, [480, 320], 90],
  ['cert-nch2728', 'cert-nch2728.png', null, [240], 90],
  ['cert-dgac', 'cert-dgac.jpg', null, [240], 90],
  ['cert-os10', 'cert-os10.png', null, [240], 90],
  ['cert-armada', 'cert-armada.png', null, [240], 90],
  ['cert-spd', 'cert-spd.jpg', null, [240], 90],
  ['cert-sence', 'cert-sence.png', null, [240], 90],
];

(async () => {
  for (const [nombre, archivo, crop, anchos, q] of lista) {
    const src = path.join(O, archivo);
    let base = sharp(src).rotate();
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
  // og.jpg (1200x630) se genera con fuente/og.py
  // Favicon: el símbolo circular del logo Grupo GSC
  const simbolo = await sharp(path.join(O, 'logo-grupo-claro.png')).extract({ left: 60, top: 60, width: 582, height: 582 }).toBuffer();
  await sharp(simbolo).resize(150, 150).extend({ top: 15, bottom: 15, left: 15, right: 15, background: '#ffffff' }).flatten({ background: '#ffffff' }).png().toFile(path.join(D, 'icono-180.png'));
  await sharp(simbolo).resize(32, 32).png().toFile(path.join(D, 'icono-32.png'));
  console.log('imágenes listas');
})();
