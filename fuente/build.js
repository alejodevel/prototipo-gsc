// Prototipo GSC Chile: genera docs/ desde datos.json  ->  node fuente/build.js
const fs = require('fs');
const path = require('path');
const D = JSON.parse(fs.readFileSync(path.join(__dirname, 'datos.json'), 'utf8'));
const OUT = path.join(__dirname, '..', 'docs');
const S = D.sitio;
const PROTO = process.env.PROTO !== '0'; // el prototipo no debe indexarse
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ---------- Íconos (sprite) ----------
const ICONS = {
  wa: '<path fill="currentColor" d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.46-2.39-1.48a8.9 8.9 0 0 1-1.65-2.06c-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.17-3.48-8.41z"/>',
  phone: '<path fill="none" stroke="currentColor" stroke-width="1.6" d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
  mail: '<path fill="none" stroke="currentColor" stroke-width="1.6" d="M3 5h18v14H3zM3 6l9 7 9-7"/>',
  clock: '<g fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></g>',
  check: '<path fill="none" stroke="currentColor" stroke-width="2" d="M4 12.5l5 5L20 6.5"/>',
  arrow: '<path fill="none" stroke="currentColor" stroke-width="1.8" d="M4 12h15M13 6l6 6-6 6"/>',
  menu: '<path fill="none" stroke="currentColor" stroke-width="1.8" d="M3 7h18M3 12h18M3 17h18"/>',
  close: '<path fill="none" stroke="currentColor" stroke-width="1.8" d="M5 5l14 14M19 5L5 19"/>',
  cap: '<g fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5M22 9v6"/></g>',
  grid: '<g fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></g>',
  fb: '<path fill="currentColor" d="M14 8h3V4h-3c-2.2 0-4 1.8-4 4v2H7v4h3v8h4v-8h3l1-4h-4V8z"/>',
  ig: '<g fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6" fill="currentColor"/></g>',
  chev: '<path fill="none" stroke="currentColor" stroke-width="1.8" d="M6 9l6 6 6-6"/>',
  pin: '<g fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.6"/></g>',
  play: '<path fill="currentColor" d="M8 5v14l11-7z"/>',
  shield: '<path fill="none" stroke="currentColor" stroke-width="1.6" d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
  // Políticas, contador y servicio de eventos (V2)
  calidad: '<g fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"><path d="M7 4h10l4 5-9 11L3 9z"/><path d="M3 9h18M10 4L8 9l4 11 4-11-2-5"/></g>',
  ambiente: '<g fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"><path d="M12 15V9"/><path d="M12 10c0-3.3 2.4-5.5 6.5-5.5 0 4-2.4 5.5-6.5 5.5zM12 12c0-2.6-2-4.4-5.5-4.4 0 3.2 2 4.4 5.5 4.4z"/><path d="M6.5 15h11l-1.4 6H7.9z"/></g>',
  prevencion: '<g fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9.6 8h4.8l-.5 4.4a1.9 1.9 0 0 1-3.8 0zM12 14.3v2.4M10.4 16.7h3.2"/><path d="M7.5 7.5l9 9"/></g>',
  privacidad: '<g fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"><rect x="5" y="10.5" width="14" height="10"/><path d="M8.2 10.5V7.8a3.8 3.8 0 0 1 7.6 0v2.7M12 14.3v2.6"/></g>',
  evento: '<g fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"><path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z"/><path d="M15 7v1.6M15 11.2v1.6M15 15.4V17"/><path d="M8.6 10l.8 1.6 1.7.2-1.3 1.2.4 1.7-1.6-.9-1.5.9.3-1.7-1.2-1.2 1.7-.2z"/></g>',
  eye: '<g fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></g>',
};
const sprite = () => `<svg xmlns="http://www.w3.org/2000/svg" style="display:none" aria-hidden="true">${Object.entries(ICONS).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`).join('')}</svg>`;
const ic = (n, cls = '') => `<svg class="ic ${cls}" aria-hidden="true" focusable="false"><use href="#i-${n}"/></svg>`;
// Ícono en línea con trazo fino constante (para íconos grandes de placeholder)
const icLine = (n) => `<svg class="ic ic--line" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[n]}</svg>`;

// ---------- Utilidades ----------
const waLink = () => `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(S.whatsappTexto)}`;
const WA = (cls = 'btn btn--primary') => `<a class="${cls}" href="${waLink()}" target="_blank" rel="noopener" title="Se abre WhatsApp">${ic('wa')}<span>Contáctenos</span></a>`;
// Enlaces externos: postulaciones y plataforma VITRAC
const POSTULAR = (cls, txt = 'Trabaja con nosotros') => `<a class="${cls}" href="${S.postular}" target="_blank" rel="noopener" title="Se abre el formulario de postulación en una pestaña nueva"><span>${txt}</span>${ic('arrow')}</a>`;
const pic = (p, name, widths, sizes, alt, o = {}) => {
  const ss = widths.map((w) => `${p}img/${name}-${w}.webp ${w}w`).join(', ');
  const big = widths[0];
  return `<img class="${o.cls || ''}" src="${p}img/${name}-${big}.webp" srcset="${ss}" sizes="${sizes}" alt="${esc(alt)}" width="${o.w || ''}" height="${o.h || ''}" ${o.eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}${o.style ? ` style="${o.style}"` : ''}>`;
};
const url = (p, ruta) => `${p}${ruta}`;
const SV = D.servicios;
const CM = JSON.parse(fs.readFileSync(path.join(__dirname, 'clientes-meta.json'), 'utf8'));
const svUrl = (p, s) => `${p}servicios/${s.slug}/`;

// ---------- Cabecera / pie ----------
const LOGO = (p, cls = '') => `<img class="${cls}" src="${p}img/logo-grupo-320.webp" srcset="${p}img/logo-grupo-320.webp 320w, ${p}img/logo-grupo-480.webp 480w" sizes="160px" width="160" height="48" alt="Grupo GSC Chile: seguridad, capacitación, drones y servicios">`;
function header(p, opts) {
  return `
<a class="skip" href="#main">Saltar al contenido</a>
<header class="hd ${opts.solid ? 'is-solid' : ''}" id="hd">
  <div class="wrap hd__in">
    <a class="hd__logo" href="${p || './'}" aria-label="Grupo GSC Chile, inicio"><img src="${p}img/logo-menu-320.webp" srcset="${p}img/logo-menu-320.webp 320w, ${p}img/logo-menu-480.webp 480w" sizes="190px" width="186" height="84" alt="Grupo GSC Chile"></a>
    <nav class="nav" id="nav" aria-label="Principal">
      <ul class="nav__list">
        <li><a href="${p || './'}">Inicio</a></li>
        <li class="has-sub"><a href="${p}servicios/" aria-haspopup="true">Servicios ${ic('chev', 'ic--s')}</a>
          <ul class="sub">${SV.map((s) => `<li><a href="${svUrl(p, s)}">${s.nombre}</a></li>`).join('')}</ul></li>
        <li><a href="${S.postular}" target="_blank" rel="noopener" title="Se abre el formulario de postulación en una pestaña nueva">Trabaja con nosotros</a></li>
        <li><a href="${p}contacto/">Contacto</a></li>
      </ul>
      <div class="nav__tabs">
        <a class="tab tab--aula" href="${S.aula}" target="_blank" rel="noopener" title="Se abre el Aula Virtual en una pestaña nueva">${ic('cap')}<span>Aula Virtual</span></a>
        <a class="tab tab--plat" href="${S.plataforma}" target="_blank" rel="noopener" title="Se abre VITRAC en una pestaña nueva" data-pendiente="url-vitrac">${ic('grid')}<span>VITRAC</span></a>
      </div>
    </nav>
    <a class="hd__aula" href="${S.aula}" target="_blank" rel="noopener" aria-label="Aula Virtual">${ic('cap')}</a>
    <button class="hd__burger" id="burger" aria-label="Abrir menú" aria-expanded="false" aria-controls="nav">${ic('menu')}</button>
  </div>
  <i class="hd__bar" id="hbar" aria-hidden="true"></i>
</header>`;
}

function footer(p) {
  return `
<footer class="ft">
  <div class="wrap ft__grid">
    <div class="ft__brand">
      ${LOGO(p).replace('sizes="160px" width="160" height="48"', 'sizes="220px" width="220" height="66" loading="lazy"')}
      <p>Desarrollamos nuestras actividades bajo estándares de calidad, responsabilidad y cumplimiento normativo.</p>
    </div>
    <div><h3>Nuestros servicios</h3><ul>${SV.map((s) => `<li><a href="${svUrl(p, s)}">${s.nombre}</a></li>`).join('')}</ul></div>
    <div><h3>Navegación</h3><ul>
      <li><a href="${p || './'}">Inicio</a></li>
      <li><a href="${p}servicios/">Servicios</a></li>
      <li><a href="${S.postular}" target="_blank" rel="noopener">Trabaja con nosotros</a></li>
      <li><a href="${p}contacto/">Contacto</a></li>
      <li><a href="${S.aula}" target="_blank" rel="noopener">Aula Virtual</a></li>
      <li><a href="${S.plataforma}" target="_blank" rel="noopener">VITRAC</a></li></ul></div>
    <div><h3>Contacto</h3><ul class="ft__c">
      ${S.telefonos.map((t) => `<li>${ic('phone')}<a href="tel:${t.replace(/\s/g, '')}">${t}</a></li>`).join('')}
      <li>${ic('mail')}<a href="mailto:${S.email}">${S.email}</a></li>
      <li>${ic('clock')}<span>${S.horario}</span></li></ul>
      <div class="ft__soc"><a href="${S.facebook}" target="_blank" rel="noopener" aria-label="Facebook">${ic('fb')}</a><a href="${S.instagram}" target="_blank" rel="noopener" aria-label="Instagram">${ic('ig')}</a><a href="${waLink()}" target="_blank" rel="noopener" aria-label="WhatsApp" title="Se abre WhatsApp">${ic('wa')}</a></div>
    </div>
  </div>
  <div class="ft__base"><div class="wrap"><span>© ${new Date().getFullYear()} Grupo GSC Chile. Todos los derechos reservados.</span><a href="${S.estudio}" target="_blank" rel="noopener">Diseñado por Volantín Creativo</a></div></div>
</footer>
<a class="wafab" href="${waLink()}" target="_blank" rel="noopener" title="Se abre WhatsApp" aria-label="Escríbenos por WhatsApp">${ic('wa')}<span>Contáctenos</span></a>`;
}

// ---------- Estructura base ----------
function page({ depth, ruta, titulo, descripcion, h, body, solid, jsonld = [], preload = '', og = 'img/og.jpg', ogTitulo, ogDescripcion }) {
  const ogT = ogTitulo || titulo;
  const ogD = ogDescripcion || descripcion;
  const p = '../'.repeat(depth);
  const canon = `${S.base}/${ruta}`;
  const ld = jsonld.map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n');
  return `<!doctype html>
<html lang="es-CL">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(descripcion)}">
<link rel="canonical" href="${canon}">
<link rel="alternate" hreflang="es-CL" href="${canon}"><link rel="alternate" hreflang="x-default" href="${canon}">
${PROTO ? '<meta name="robots" content="noindex, nofollow">' : '<meta name="robots" content="index, follow, max-image-preview:large">'}
<meta name="theme-color" content="#0f2743">
<meta property="og:type" content="website"><meta property="og:locale" content="es_CL"><meta property="og:site_name" content="GSC Chile">
<meta property="og:title" content="${esc(ogT)}"><meta property="og:description" content="${esc(ogD)}">
<meta property="og:url" content="${canon}"><meta property="og:image" content="${S.base}/${og}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Grupo GSC Chile: seguridad, capacitación, drones y servicios">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(ogT)}"><meta name="twitter:description" content="${esc(ogD)}"><meta name="twitter:image" content="${S.base}/${og}">
<link rel="icon" type="image/png" sizes="32x32" href="${p}img/icono-32.png">
<link rel="apple-touch-icon" href="${p}img/icono-180.png">
<link rel="preload" href="${p}fonts/jost-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${p}fonts/jost-latin-300-normal.woff2" as="font" type="font/woff2" crossorigin>
${preload}
<link rel="stylesheet" href="${p}css/estilos.css">
${ld}
</head>
<body class="${h}">
${sprite()}
${header(p, { solid })}
<main id="main">
${body(p)}
</main>
${footer(p)}
<script src="${p}js/main.js" defer></script>
</body>
</html>`;
}

const kick = (t) => `<p class="kick"><span></span>${t}</p>`;
const crumbs = (p, items) => `<nav class="crumbs" aria-label="Ruta"><ol>${items.map((i, k) => (k < items.length - 1 ? `<li><a href="${i[1]}">${i[0]}</a></li>` : `<li aria-current="page">${i[0]}</li>`)).join('')}</ol></nav>`;
const crumbLD = (items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map((i, k) => ({ '@type': 'ListItem', position: k + 1, name: i[0], item: i[1] })) });
const videoLD = (s) => ({ '@context': 'https://schema.org', '@type': 'VideoObject', name: 'DJI Matrice 4T: el dron de aerovigilancia de GSC Chile', description: 'Presentación del dron DJI Matrice 4T de M12 Drone Security: inteligencia artificial, cámara térmica de alta resolución y operación nocturna.', thumbnailUrl: `${S.base}/img/${s.video.poster}-848.webp`, uploadDate: '2026-12-16', duration: s.video.dur, contentUrl: `${S.base}/${s.video.src}`, embedUrl: `${S.base}/servicios/${s.slug}/#video`, inLanguage: 'es' });
const orgLD = () => ({
  '@context': 'https://schema.org', '@type': 'Organization', '@id': `${S.base}/#org`, name: 'Grupo GSC Chile', url: S.base + '/',
  logo: `${S.base}/img/logo-grupo-480.webp`, email: S.email, telephone: S.telefonos, sameAs: [S.facebook, S.instagram],
  description: S.mision,
  slogan: 'Seguridad e innovación',
  areaServed: { '@type': 'Country', name: 'Chile' },
  knowsAbout: ['Seguridad privada', 'Guardias de seguridad', 'Capacitación en seguridad privada', 'Aerovigilancia con drones', 'Anfitriones hospitalarios'],
  contactPoint: [{ '@type': 'ContactPoint', contactType: 'atención a clientes', telephone: S.telefonos[0], email: S.email, areaServed: 'CL', availableLanguage: 'es' }],
});

// ---------- Secciones reutilizables ----------
function serviceCards(p, excluir) {
  const lista = SV.filter((s) => s.slug !== excluir);
  return `<ul class="rail rail--cards rail--${lista.length}">${lista.map((s) => `
    <li class="card">
      <a class="card__media" href="${svUrl(p, s)}" tabindex="-1" aria-hidden="true">${s.placeholder ? `<span class="card__ph">${icLine(s.icono)}</span>` : s.card ? `<img src="${p}img/${s.card}-800.webp" srcset="${p}img/${s.card}-480.webp 480w, ${p}img/${s.card}-800.webp 800w" sizes="(max-width:760px) 78vw, (max-width:1200px) 45vw, 380px" alt="" width="800" height="500" loading="lazy" decoding="async">` : `<img class="card__emb" src="${p}img/${s.logo}-${s.logo === 'logo-drone' ? 445 : 480}.webp" alt="" width="220" height="220" loading="lazy" decoding="async">`}</a>
      <div class="card__body">
        <p class="card__tag">${s.etiqueta}</p>
        <h3><a href="${svUrl(p, s)}">${s.nombre}</a></h3>
        <p>${s.resumen}</p>
        <a class="btn btn--line" href="${svUrl(p, s)}"><span>Conocer más</span>${ic('arrow')}</a>
      </div>
    </li>`).join('')}</ul>`;
}

function platTiles() {
  return `
<section class="sec sec--dark plat" id="plataformas" aria-labelledby="t-plat">
  <div class="wrap">
    <div class="sec__head rv">${kick('Acceso directo')}<h2 id="t-plat">Nuestras plataformas</h2></div>
    <div class="plat__grid">
      <article class="tile rv">
        ${ic('cap', 'tile__ic')}
        <h3>Aula Virtual Corporativa</h3>
        <p>Plataforma de gestión para la capacitación de los componentes del sistema de Seguridad Privada.</p>
        <a class="btn btn--primary" href="${S.aula}" target="_blank" rel="noopener" title="Se abre en una pestaña nueva">${ic('cap')}<span>Ingresar al Aula Virtual</span></a>
      </article>
      <article class="tile rv">
        ${ic('grid', 'tile__ic')}
        <h3>VITRAC</h3>
        <p>Plataforma para la Vigilancia, Trazabilidad y Control de las operaciones de Seguridad Privada.</p>
        <a class="btn btn--primary" href="${S.plataforma}" target="_blank" rel="noopener" title="Se abre en una pestaña nueva" data-pendiente="url-vitrac">${ic('grid')}<span>Ingresar a VITRAC</span></a>
      </article>
    </div>
  </div>
</section>`;
}

// Franja «Trabaja con nosotros»: lleva al formulario de postulación de VITRAC
function ctaTrabaja(p) {
  return `
<section class="band band--img" aria-labelledby="t-band">
  <div class="wrap band__in">
    <div class="band__media">${pic(p, 'trabaja', [800, 480], '(max-width:760px) 60vw, 220px', 'Equipo de GSC Chile en guardias, drones, anfitriones y capacitación', { w: 800, h: 800 })}</div>
    <div class="band__txt"><h2 id="t-band">¿Quieres ser parte de <span class="nw">GSC&nbsp;Chile&nbsp;– Seguridad&nbsp;Privada?</span></h2><p>Haz clic en el enlace para contactarte con nosotros.</p></div>
    ${POSTULAR('btn btn--ink', 'Trabaja con nosotros')}
  </div>
</section>`;
}

// Franja de consulta en cada página de servicio
function ctaServicio(s) {
  return `
<section class="band" aria-labelledby="t-band">
  <div class="wrap band__in">
    <div><h2 id="t-band">${s.pregunta}</h2><p>Cuéntenos cómo ayudarlo y le responderemos a la brevedad.</p></div>
    ${WA('btn btn--ink')}
  </div>
</section>`;
}

// ---------- Home ----------
function home() {
  const p = '';
  const ss = (n, ws) => ws.map((w) => `img/${n}-${w}.webp ${w}w`).join(', ');
  const h0 = D.hero[0];
  const preload = `<link rel="preload" as="image" href="img/${h0.mov}-${h0.wm[0]}.webp" imagesrcset="${ss(h0.mov, h0.wm)}" imagesizes="100vw" media="(max-width:760px)" fetchpriority="high">
<link rel="preload" as="image" href="img/${h0.img}-${h0.w[0]}.webp" imagesrcset="${ss(h0.img, h0.w)}" imagesizes="100vw" media="(min-width:761px)" fetchpriority="high">`;
  const slides = D.hero.map((h, i) => `
      <picture class="slide ${i === 0 ? 'is-on' : ''}">
        <source media="(max-width:760px)" srcset="${ss(h.mov, h.wm)}" sizes="100vw">
        <img src="img/${h.img}-${h.w[0]}.webp" srcset="${ss(h.img, h.w)}" sizes="100vw" alt="${esc(h.alt)}" width="2048" height="1365" style="--pos:${h.pos};--posm:${h.posM}" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}>
      </picture>`).join('');
  const body = () => `
<section class="hero" aria-roledescription="carrusel" aria-label="Presentación">
  <div class="hero__slides">${slides}</div>
  <div class="hero__shade"></div>
  <div class="wrap hero__body hero__body--c">
    <h1 class="hero__brand"><span>GSC Chile</span> <span class="hero__dash">–</span> <span>Seguridad Privada</span></h1>
    <p class="kick kick--l"><span></span>Seguridad e innovación<span></span></p>
    <p class="hero__lead">Somos líderes en recursos para la seguridad privada</p>
    <p class="hero__sub">${S.mision}</p>
    <div class="btns">${WA()}<a class="btn btn--ghost" href="#servicios"><span>Ver servicios</span>${ic('arrow')}</a></div>
  </div>
  <div class="hero__dots wrap" role="group" aria-label="Seleccionar imagen">${D.hero.map((_, i) => `<button type="button" aria-label="Imagen ${i + 1}" aria-current="${i === 0}"></button>`).join('')}</div>
</section>

<section class="pol" id="politicas" aria-labelledby="t-pol">
  <div class="pol__bg">${pic(p, 'terreno-stand', [1280, 800], '100vw', '', { w: 2048, h: 1365 })}</div>
  <div class="wrap pol__in">
    <div class="sec__head sec__head--c rv">${kick('Compromiso')}<h2 id="t-pol">Nuestras políticas fundamentales</h2></div>
    <ul class="pol__list rv">${D.politicas.map((x) => `
      <li><a class="pol__i" href="#" data-pendiente="${x.slug}" title="Documento pendiente">
        <span class="pol__ic">${ic(x.ic)}</span>
        <div class="pol__txt"><h3>${x.t}</h3>
        <span class="pol__more">Ver política ${ic('arrow')}</span></div>
      </a></li>`).join('')}</ul>
  </div>
</section>

<section class="sec" id="nosotros" aria-labelledby="t-nos">
  <div class="wrap split">
    <div class="split__media rv"><div class="frame frame--p">${pic(p, 'guardia-radio-p', [800, 480], '(max-width:900px) 92vw, 440px', 'Guardia de seguridad de GSC Chile comunicándose por radio', { w: 1140, h: 2048 })}</div></div>
    <div class="split__txt rv">
      ${kick('Grupo GSC Chile')}
      <h2 id="t-nos">Quiénes somos</h2>
      <p>Somos un grupo empresarial chileno con más de 17 años de experiencia, especializado en Seguridad Privada, Capacitación, Aerovigilancia con Drones y Servicios Generales.</p>
      <p>Contamos con un equipo multidisciplinario de profesionales, comprometido con la honestidad, la transparencia, la innovación y la mejora continua. Integramos talento humano, tecnología y excelencia en la gestión para ofrecer soluciones integrales, confiables y adaptadas a las necesidades de cada cliente.</p>
    </div>
  </div>
</section>

<div class="tmarq" aria-hidden="true"><div class="tmarq__track">${[0, 1].map(() => ['Seguridad privada', 'Capacitación', 'Aerovigilancia', 'Servicios generales', 'Eventos'].map((t) => `<span>${t}</span>`).join('')).join('')}${[0, 1].map(() => ['Seguridad privada', 'Capacitación', 'Aerovigilancia', 'Servicios generales', 'Eventos'].map((t) => `<span>${t}</span>`).join('')).join('')}</div></div>

<section class="sec sec--paper" id="servicios" aria-labelledby="t-serv">
  <div class="wrap">
    <div class="sec__head rv">${kick('Servicios')}<h2 id="t-serv">Soluciones integrales para cada necesidad</h2></div>
    <div class="rv">${serviceCards(p)}</div>
    <div class="btns rv"><a class="btn btn--line btn--dk" href="servicios/"><span>Ver todos los servicios</span>${ic('arrow')}</a></div>
  </div>
</section>

<section class="sec sec--dark feat" aria-labelledby="t-feat">
  <div class="wrap feat__grid">
    <div class="feat__txt rv">
      ${kick('Servicios generales')}
      <h2 id="t-feat">Anfitriones hospitalarios</h2>
      <p>Un servicio con identidad propia, reconocido por el hospital y por sus usuarios: orientación, apoyo a ventanillas y atención preferente cada día.</p>
      <h3 class="feat__case">Caso de éxito, Hospital Puerto Montt</h3>
      <ul class="feat__stats">${SV[2].resultados.map((r) => `<li>${/^\d+$/.test(r.n) ? `<strong>${r.n}</strong>` : ic('check', 'feat__ck')}<span>${r.t}</span></li>`).join('')}</ul>
      <a class="btn btn--primary" href="${svUrl(p, SV[2])}"><span>Conocer el servicio</span>${ic('arrow')}</a>
    </div>
    <div class="feat__media rv">${pic(p, 'totem', [1535, 1024, 640], '(max-width:900px) 92vw, 560px', 'Anfitriona de GSC Chile operando un tótem de atención', { w: 1535, h: 1024 })}</div>
  </div>
</section>

<section class="dband" aria-labelledby="t-dband">
  <div class="dband__top">
    <div class="dband__bg">${pic(p, 'eq-vuelo-solar', [1280, 1024, 640], '(max-width:760px) 100vw, 82vw', 'Dron DJI Matrice 4TD de M12 Drone Security en vuelo', { w: 1280, h: 1280 })}</div>
    <div class="dband__shade"></div>
    <div class="wrap dband__in rv">
      ${kick('M12 Drone Security')}
      <h2 id="t-dband">Tecnología avanzada al servicio de la seguridad</h2>
      <p>Aerovigilancia con drones de última generación: operación diurna y nocturna, visión térmica e inteligencia artificial.</p>
      <div class="btns"><a class="btn btn--primary" href="${svUrl(p, SV[3])}"><span>Conocer aerovigilancia</span>${ic('arrow')}</a><a class="btn btn--ghost" href="${svUrl(p, SV[3])}#video"><span>Ver el video</span>${ic('play')}</a></div>
    </div>
  </div>
  <ul class="wrap dstrip rv">${[['dron-acceso', 'Vista aérea del acceso a un recinto de eventos captada con dron'], ['dron-obra', 'Vista aérea cenital de una obra captada con dron'], ['dron-ciudad', 'Vista aérea de un barrio residencial y una avenida captada con dron']].map(([n, a]) => `<li class="hud">${pic(p, n, [640], '(max-width:760px) 70vw, 380px', a, { w: 640, h: 480 })}</li>`).join('')}</ul>
</section>

<section class="sec" id="certificaciones" aria-labelledby="t-cert">
  <div class="wrap">
    <div class="sec__head sec__head--c rv">${kick('Respaldo')}<h2 id="t-cert">Nuestras certificaciones</h2><p>Como parte de nuestro compromiso con la excelencia y la mejora continua, mantenemos vigentes nuestras certificaciones y acreditaciones, garantizando el cumplimiento de la normativa legal y los estándares exigidos por los organismos que regulan nuestras actividades.</p></div>
    <ul class="certs rv">${D.certificaciones.map((c) => `<li><img src="img/${c.img}-240.webp" alt="" width="120" height="120" loading="lazy" decoding="async"><span>${c.t}</span></li>`).join('')}</ul>
  </div>
</section>

<section class="sec sec--paper clients" aria-labelledby="t-cli">
  <div class="wrap">
    <div class="sec__head sec__head--c rv">${kick('Clientes')}<h2 id="t-cli">Quienes han confiado en nosotros</h2></div>
  </div>
  <div class="marq rv">${[0, 1].map((r) => {
    const lista = r ? [...D.clientes].reverse() : D.clientes;
    const li = (c, dup) => { const m = CM[c.img]; return `<li${dup ? ' class="marq__dup" aria-hidden="true"' : ''}><img src="img/${c.img}.webp" alt="${r || dup ? '' : esc(c.n)}" width="${m.w}" height="${m.h}" decoding="async"></li>`; };
    return `<div class="marq__row${r ? ' marq__row--rev' : ''}"${r ? ' aria-hidden="true"' : ''}><ul class="marq__track">${lista.map((c) => li(c, false)).join('')}${lista.map((c) => li(c, true)).join('')}</ul></div>`;
  }).join('')}</div>
</section>

${platTiles()}
${ctaTrabaja(p)}
${contactBlock(p)}`;
  return page({
    depth: 0, ruta: '', titulo: 'Grupo GSC Chile | Seguridad privada, capacitación, drones y servicios', descripcion: 'Grupo empresarial chileno con más de 17 años de experiencia en seguridad privada, capacitación, aerovigilancia con drones y anfitriones hospitalarios.',
    ogTitulo: 'Grupo GSC Chile · Seguridad e innovación', ogDescripcion: 'Guardias de seguridad, capacitación, aerovigilancia con drones y anfitriones hospitalarios. Más de 17 años de experiencia.',
    h: 'home', body, preload,
    jsonld: [orgLD(), { '@context': 'https://schema.org', '@type': 'WebSite', name: 'GSC Chile', url: S.base + '/', inLanguage: 'es-CL', publisher: { '@id': `${S.base}/#org` } }],
  });
}

function contactBlock(p, foto) {
  return `
<section class="sec contact" id="contacto" aria-labelledby="t-con">
  <div class="wrap contact__grid">
    <div class="rv">
      ${kick('Contacto')}
      <h2 id="t-con">Contáctenos</h2>
      <ul class="clist">
        ${S.telefonos.map((t) => `<li>${ic('phone')}<div><small>Teléfono</small><a href="tel:${t.replace(/\s/g, '')}">${t}</a></div></li>`).join('')}
        <li>${ic('mail')}<div><small>Correo</small><a href="mailto:${S.email}">${S.email}</a></div></li>
        <li>${ic('clock')}<div><small>Horario de atención</small><span>${S.horario}</span></div></li>
        <li class="clist__vis">${ic('eye')}<div><small>Visitas al sitio</small><span class="visitas" data-base="${S.visitasBase}">${S.visitasBase.toLocaleString('es-CL')}</span></div></li>
      </ul>
    </div>
    <div class="cpanel rv">
      ${foto ? `<div class="cpanel__foto">${pic(p, 'guardia-radio', [800, 480], '(max-width:760px) 100vw, 540px', 'Guardia de seguridad de GSC Chile comunicándose por radio', { w: 800, h: 480 })}</div>` : ''}
      <h3>Contáctenos</h3>
      <p>Contáctenos, tenemos la solución que su empresa necesita.</p>
      ${WA()}
      <hr>
      <h3>¿Ya es cliente?</h3>
      <p>Acceda a VITRAC.</p>
      <a class="btn btn--ghost" href="${S.plataforma}" target="_blank" rel="noopener" title="Se abre en una pestaña nueva" data-pendiente="url-vitrac">${ic('grid')}<span>Ingresar a VITRAC</span></a>
    </div>
  </div>
</section>`;
}

// ---------- Landing de servicio ----------
// Las páginas de servicio comparten la misma estructura (pauta del cliente):
// banner, sobre este servicio, puntos clave, pregunta del servicio, otros servicios y pie.
function heroFoto(p, h) {
  const ss = (n, ws) => ws.map((w) => `${p}img/${n}-${w}.webp ${w}w`).join(', ');
  return `<section class="phero phero--foto${h.fuerte ? ' phero--fuerte' : ''}"><picture>
        ${h.mov ? `<source media="(max-width:760px)" srcset="${ss(h.mov, h.wm)}" sizes="100vw">` : ''}
        <img src="${p}img/${h.img}-${h.w[0]}.webp" srcset="${ss(h.img, h.w)}" sizes="100vw" alt="${esc(h.alt)}" width="${h.w[0]}" height="${Math.round(h.w[0] * (h.ratio || 2 / 3))}" style="--pos:${h.pos};--posm:${h.posm}" fetchpriority="high"></picture><div class="hero__shade"></div>`;
}

// Banner provisorio para un servicio sin fotos (se reemplaza cuando el cliente cargue el contenido)
const heroPh = (s) => `<section class="phero phero--foto phero--ph"><div class="phero__ph" aria-hidden="true">${icLine(s.icono)}</div><div class="hero__shade"></div>`;

function landing(s) {
  const p = '../../';
  const ruta = `servicios/${s.slug}/`;
  const items = [['Inicio', S.base + '/'], ['Servicios', S.base + '/servicios/'], [s.nombre, `${S.base}/${ruta}`]];
  const rel = [['Inicio', '../../'], ['Servicios', '../'], [s.nombre, '']];
  const foto = s.foto === true
    ? `<div class="split__media rv"><div class="frame">${pic(p, 'equipo', [1536, 1024, 640], '(max-width:900px) 92vw, 560px', 'Equipo de anfitriones hospitalarios de GSC Chile', { w: 1536, h: 1024 })}</div></div>`
    : s.foto ? `<div class="split__media rv"><div class="frame${s.foto.portrait ? ' frame--p' : ''}">${pic(p, s.foto.img, s.foto.w, '(max-width:900px) 92vw, 460px', s.foto.alt, { w: s.foto.dim[0], h: s.foto.dim[1] })}</div></div>` : '';
  const body = () => `
${s.placeholder ? heroPh(s) : heroFoto(p, s.heroFoto)}
  <div class="wrap phero__body">
    ${crumbs(p, rel)}
    <p class="kick kick--l"><span></span>${s.etiqueta}</p>
    <h1>${s.nombre}</h1>
    <p class="hero__sub hero__sub--1">${s.bajada}</p>
    <div class="btns">${WA()}<a class="btn btn--ghost" href="#detalle"><span>Conocer más</span>${ic('arrow')}</a></div>
  </div>
</section>

<section class="sec" id="detalle" aria-labelledby="t-det">
  <div class="wrap split split--top ${foto ? '' : 'split--one'}">
    <div class="split__txt rv">
      ${kick('Descripción')}
      <h2 id="t-det">Sobre este servicio</h2>
      ${s.parrafos.map((t) => `<p>${t}</p>`).join('')}
    </div>
    ${foto}
  </div>
</section>

<section class="sec sec--paper" aria-labelledby="t-pts">
  <div class="wrap">
    <div class="sec__head rv">${kick('Qué ofrecemos')}<h2 id="t-pts">Puntos clave</h2></div>
    <ul class="pts rv">${s.puntos.map((x, i) => `<li><span class="pts__n">0${i + 1}</span><h3>${x.t}</h3><p>${x.d}</p></li>`).join('')}</ul>
  </div>
</section>





${ctaServicio(s)}

${s.mosaico ? `
<section class="sec" aria-labelledby="t-aire">
  <div class="wrap">
    <div class="sec__head rv">${kick('Desde el aire')}<h2 id="t-aire">Operaciones en terreno</h2><p>Monitoreo de grandes superficies, accesos y recintos con visión aérea.</p></div>
    <ul class="mos rv">${s.mosaico.map((g) => `<li class="mos__i mos__i--${g.k}"><div class="hud">${pic(p, g.img, [1536, 1024, 640], '(max-width:760px) 80vw, (max-width:1200px) 50vw, 600px', g.alt, { w: g.dim[0], h: g.dim[1] })}</div></li>`).join('')}</ul>
  </div>
</section>` : ''}

${s.equipos ? `
<section class="sec sec--dark eqp" aria-labelledby="t-eqp">
  <div class="wrap">
    <div class="sec__head rv">${kick('Equipamiento')}<h2 id="t-eqp">Drones de última generación</h2><p>Sistemas de visión térmica, inteligencia artificial y seguimiento inteligente de objetivos.</p></div>
    <ul class="eqrow eqrow--6 rv">${s.equipos.map((g) => `<li class="hud eqrow__${g.k}">${pic(p, g.img, g.w, '(max-width:760px) 80vw, 40vw', g.alt, { w: g.dim[0], h: g.dim[1] })}</li>`).join('')}</ul>
  </div>
</section>` : ''}

${s.video ? `
<section class="sec sec--paper vid" id="video" aria-labelledby="t-vid">
  <div class="wrap vid__grid">
    <div class="vid__txt rv">
      ${kick('M12 Drone Security')}
      <h2 id="t-vid">Conoce nuestro dron en detalle</h2>
      <p>Presentación del DJI Matrice 4T, el equipo con el que operamos: potentes funciones de inteligencia artificial, cámara térmica de alta resolución y capacidad de vuelo nocturno.</p>
      <ul class="chips">${['Inteligencia artificial', 'Cámara térmica de alta resolución', 'Operación diurna y nocturna'].map((x) => `<li>${ic('check')}${x}</li>`).join('')}</ul>
    </div>
    <div class="vid__box rv">
      <div class="hud vid__frame">
        <video controls preload="none" playsinline poster="${p}img/${s.video.poster}-848.webp" width="848" height="480" aria-label="Video: presentación del dron DJI Matrice 4T de GSC Chile"><source src="${p}${s.video.src}" type="video/mp4">Su navegador no puede reproducir este video. <a href="${p}${s.video.src}">Descargar el video</a>.</video>
        <button type="button" class="vid__play" aria-label="Reproducir video">${ic('play')}</button>
      </div>
    </div>
  </div>
</section>` : ''}


<section class="sec" aria-labelledby="t-otros">
  <div class="wrap">
    <div class="sec__head rv">${kick('Más servicios')}<h2 id="t-otros">Otros servicios de GSC Chile</h2></div>
    <div class="rv">${serviceCards(p, s.slug)}</div>
  </div>
</section>`;
  return page({
    depth: 2, ruta, titulo: s.titulo, descripcion: s.descripcion, h: 'landing', body,
    jsonld: [orgLD(), crumbLD(items), { '@context': 'https://schema.org', '@type': 'Service', name: s.nombre, description: s.descripcion, url: `${S.base}/${ruta}`, provider: { '@id': `${S.base}/#org` }, areaServed: { '@type': 'Country', name: 'Chile' }, serviceType: s.etiqueta }, ...(s.video ? [videoLD(s)] : [])],
  });
}

// ---------- Servicios (visión general) ----------
function servicios() {
  const p = '../';
  const rows = SV.map((s, i) => {
    const m = s.media;
    const pts = s.puntos.slice(0, 4);
    return `
<section class="sec ${i % 2 ? 'sec--paper' : ''}" aria-labelledby="t-s${i}">
  <div class="wrap split ${i % 2 ? 'split--rev' : ''}">
    <div class="split__txt rv">
      ${kick(s.etiqueta)}
      <h2 id="t-s${i}">${s.nombre}</h2>
      <p class="lead">${s.bajada}</p>
      <p>${s.resumen}</p>
      <ul class="chips chips--2">${pts.map((x) => `<li>${ic('check')}${x.t}</li>`).join('')}</ul>
      <div class="btns"><a class="btn btn--line btn--dk" href="${svUrl('../', s)}"><span>Conocer el servicio</span>${ic('arrow')}</a></div>
    </div>
    <div class="split__media rv"><div class="frame">${s.placeholder ? `<div class="emb emb--ph">${icLine(s.icono)}</div>` : pic(p, m.img, m.w, '(max-width:900px) 92vw, 560px', m.alt, { w: m.w[0], h: Math.round(m.w[0] * 2 / 3) })}</div></div>
  </div>
</section>`;
  }).join('\n');
  const body = () => `
${heroFoto(p, { img: 'ascensor', w: [2048, 1280, 800], mov: 'ascensor-m', wm: [920, 600], alt: 'Anfitriona de GSC Chile orientando a una usuaria en un recinto de salud', pos: '70% 40%', posm: '50% 40%' })}
  <div class="wrap phero__body">
    ${crumbs(p, [['Inicio', '../'], ['Servicios', '']])}
    <p class="kick kick--l"><span></span>Nuestras líneas de negocio</p>
    <h1>Nuestros servicios</h1>
    <p class="hero__sub hero__sub--1">Un solo respaldo empresarial para la seguridad de su operación.</p>
    <div class="btns">${WA()}</div>
  </div>
</section>
${rows}

${ctaTrabaja(p)}
${contactBlock(p)}`;
  return page({ depth: 1, ruta: 'servicios/', titulo: 'Servicios de seguridad privada, capacitación, drones y anfitriones | GSC Chile', descripcion: 'Guardias de seguridad, capacitación, anfitriones hospitalarios y aerovigilancia con drones: los servicios del Grupo GSC Chile.', h: 'landing', body, jsonld: [orgLD(), crumbLD([['Inicio', S.base + '/'], ['Servicios', S.base + '/servicios/']])] });
}

// ---------- Contacto ----------
function contacto() {
  const p = '../';
  const body = () => `
${heroFoto(p, { img: 'contacto-carpa', mov: 'contacto-carpa-m', w: [1536, 1024, 640], wm: [700, 480], alt: 'Guardias de seguridad de GSC Chile frente al stand de la empresa en un evento', pos: '60% 45%', posm: '55% 45%' })}
  <div class="wrap phero__body">
    ${crumbs(p, [['Inicio', '../'], ['Contacto', '']])}
    <p class="kick kick--l"><span></span>Contacto</p>
    <h1>Contacto</h1>
  </div>
</section>
${contactBlock(p, true)}`;
  return page({ depth: 1, ruta: 'contacto/', titulo: 'Contacto | Grupo GSC Chile', descripcion: 'Contacte al Grupo GSC Chile: teléfonos, correo, WhatsApp y horario de atención de lunes a viernes.', h: 'landing', body, jsonld: [orgLD(), crumbLD([['Inicio', S.base + '/'], ['Contacto', S.base + '/contacto/']])] });
}

// ---------- Escritura ----------
function write(rel, html) {
  const f = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, html);
}
// Limpia lo generado antes (páginas, fuentes y video que ya no se usan)
for (const x of ['index.html', 'servicios', 'contacto', 'nosotros', 'trabaja-con-nosotros', 'fonts']) fs.rmSync(path.join(OUT, x), { recursive: true, force: true });
write('index.html', home());
SV.forEach((s) => write(`servicios/${s.slug}/index.html`, landing(s)));
write('servicios/index.html', servicios());
write('contacto/index.html', contacto());
fs.mkdirSync(path.join(OUT, 'css'), { recursive: true });
fs.mkdirSync(path.join(OUT, 'js'), { recursive: true });
fs.copyFileSync(path.join(__dirname, 'styles.css'), path.join(OUT, 'css', 'estilos.css'));
fs.copyFileSync(path.join(__dirname, 'main.js'), path.join(OUT, 'js', 'main.js'));
fs.mkdirSync(path.join(OUT, 'fonts'), { recursive: true });
for (const [pk, slug] of [['jost', 'jost']]) {
  for (const w of [300, 400, 500, 600]) {
    const f = `${slug}-latin-${w}-normal.woff2`;
    const src = path.join(__dirname, '..', 'node_modules', '@fontsource', pk, 'files', f);
    if (fs.existsSync(src)) fs.copyFileSync(src, path.join(OUT, 'fonts', f));
  }
}
const urls = ['', 'servicios/', ...SV.map((s) => `servicios/${s.slug}/`), 'contacto/'];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${S.base}/${u}</loc></url>`).join('\n')}\n</urlset>\n`);
write('robots.txt', PROTO ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\nSitemap: ${S.base}/sitemap.xml\n`);
console.log('docs/ generado:', urls.length, 'páginas');
