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
};
const sprite = () => `<svg xmlns="http://www.w3.org/2000/svg" style="display:none" aria-hidden="true">${Object.entries(ICONS).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`).join('')}</svg>`;
const ic = (n, cls = '') => `<svg class="ic ${cls}" aria-hidden="true" focusable="false"><use href="#i-${n}"/></svg>`;

// ---------- Utilidades ----------
const waLink = () => `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(S.whatsappTexto)}`;
const WA = (cls = 'btn btn--primary') => `<a class="${cls}" href="${waLink()}" target="_blank" rel="noopener" title="Se abre WhatsApp">${ic('wa')}<span>Cuéntenos cómo ayudarlo</span></a>`;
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
function header(p, opts) {
  const nav = [
    ['Inicio', p || './'],
    ['Trabaja con nosotros', `${p}trabaja-con-nosotros/`],
    ['Contacto', `${p}contacto/`],
    ['Nosotros', `${p}nosotros/`],
  ];
  return `
<a class="skip" href="#main">Saltar al contenido</a>
<header class="hd ${opts.solid ? 'is-solid' : ''}" id="hd">
  <div class="wrap hd__in">
    <a class="hd__logo" href="${p || './'}" aria-label="GSC Chile, inicio"><img src="${p}img/logo-gsc-96.webp" srcset="${p}img/logo-gsc-96.webp 96w, ${p}img/logo-gsc-192.webp 192w" sizes="76px" width="76" height="76" alt="GSC Chile Seguridad Privada"></a>
    <nav class="nav" id="nav" aria-label="Principal">
      <ul class="nav__list">
        <li><a href="${nav[0][1]}">${nav[0][0]}</a></li>
        <li><a href="${nav[3][1]}">${nav[3][0]}</a></li>
        <li class="has-sub"><a href="${p}servicios/" aria-haspopup="true">Servicios ${ic('chev', 'ic--s')}</a>
          <ul class="sub">${SV.map((s) => `<li><a href="${svUrl(p, s)}">${s.nombre}</a></li>`).join('')}</ul></li>
        <li><a href="${nav[1][1]}">${nav[1][0]}</a></li>
        <li><a href="${nav[2][1]}">${nav[2][0]}</a></li>
      </ul>
      <div class="nav__tabs">
        <a class="tab tab--aula" href="${S.aula}" target="_blank" rel="noopener" title="Se abre el Aula Virtual en una pestaña nueva">${ic('cap')}<span>Aula Virtual</span></a>
        <a class="tab tab--plat" href="${S.plataforma}" target="_blank" rel="noopener" title="Se abre la plataforma en una pestaña nueva" data-pendiente="url-plataforma">${ic('grid')}<span>Plataforma GSC</span></a>
      </div>
    </nav>
    <a class="hd__aula" href="${S.aula}" target="_blank" rel="noopener" aria-label="Aula Virtual">${ic('cap')}</a>
    <button class="hd__burger" id="burger" aria-label="Abrir menú" aria-expanded="false" aria-controls="nav">${ic('menu')}</button>
  </div>
  <i class="hd__bar" id="hbar" aria-hidden="true"></i>
</header>`;
}

function estilos() {
  const pal = [
    ['1', 'Azul profundo y amarillo', ['#08161f', '#17405f', '#78b7c9', '#ffe600']],
    ['2', 'Grafito y oro', ['#111315', '#363d44', '#c9b48a', '#c9a24b']],
    ['3', 'Verde profundo y lima', ['#061c18', '#14584a', '#8fcdb8', '#d4f25c']],
    ['4', 'Marino, azul y oro (rebranding)', ['#0f2743', '#2f6fb6', '#1ba4b7', '#e2a628']],
  ];
  const tip = [
    ['1', 'Jost', 'Jost'],
    ['2', 'Outfit', 'Outfit'],
    ['3', 'Red Hat Display', '"Red Hat Display"'],
  ];
  return `<div class="est" id="est">
<div class="est__panel" id="est-panel" role="group" aria-label="Estilos del prototipo"><p class="est__t">Estilo del prototipo</p>
<p class="est__g">Paleta de colores</p>
${pal.map(([n, t, c]) => `<button type="button" class="est__o" data-paleta-op="${n}" aria-pressed="${n === '1'}"><span class="est__sw">${c.map((x) => `<b style="background:${x}"></b>`).join('')}</span><span><strong>Opción ${n}</strong><span>${t}</span></span></button>`).join('\n')}
<p class="est__g">Tipografía</p>
${tip.map(([n, t, f]) => `<button type="button" class="est__o" data-tipo-op="${n}" aria-pressed="${n === '1'}"><span class="est__aa" style="font-family:${f},sans-serif;font-weight:300">Aa</span><span><strong>Opción ${n}</strong><span>${t}</span></span></button>`).join('\n')}
</div>
<button type="button" class="est__btn" id="est-btn" aria-expanded="false" aria-controls="est-panel"><i><b style="background:#ffe600"></b><b style="background:#78b7c9"></b></i>Estilo</button>
</div>`;
}

function footer(p) {
  return `
<footer class="ft">
  <div class="wrap ft__grid">
    <div class="ft__brand">
      <img src="${p}img/logo-gsc-192.webp" width="96" height="96" alt="GSC Chile Seguridad Privada" loading="lazy">
      <p>Recursos para la seguridad privada. Innovamos y mejoramos el servicio con honestidad, profesionalismo y transparencia.</p>
      <p class="ft__geo">${ic('pin')}Cobertura en todo Chile</p>
    </div>
    <div><h3>Servicios</h3><ul>${SV.map((s) => `<li><a href="${svUrl(p, s)}">${s.nombre}</a></li>`).join('')}</ul></div>
    <div><h3>Navegación</h3><ul>
      <li><a href="${p || './'}">Inicio</a></li>
      <li><a href="${p}nosotros/">Nosotros</a></li>
      <li><a href="${p}trabaja-con-nosotros/">Trabaja con nosotros</a></li>
      <li><a href="${p}contacto/">Contacto</a></li>
      <li><a href="${S.aula}" target="_blank" rel="noopener">Aula Virtual</a></li>
      <li><a href="${S.plataforma}" target="_blank" rel="noopener">Plataforma GSC</a></li></ul></div>
    <div><h3>Contacto</h3><ul class="ft__c">
      ${S.telefonos.map((t) => `<li>${ic('phone')}<a href="tel:${t.replace(/\s/g, '')}">${t}</a></li>`).join('')}
      <li>${ic('mail')}<a href="mailto:${S.email}">${S.email}</a></li>
      <li>${ic('clock')}<span>${S.horario}</span></li></ul>
      <div class="ft__soc"><a href="${S.facebook}" target="_blank" rel="noopener" aria-label="Facebook">${ic('fb')}</a><a href="${S.instagram}" target="_blank" rel="noopener" aria-label="Instagram">${ic('ig')}</a><a href="${waLink()}" target="_blank" rel="noopener" aria-label="WhatsApp" title="Se abre WhatsApp">${ic('wa')}</a></div>
    </div>
  </div>
  <div class="ft__base"><div class="wrap"><span>© ${new Date().getFullYear()} GSC Chile. Todos los derechos reservados.</span><a href="${S.estudio}" target="_blank" rel="noopener">Diseñado por Volantín Creativo</a></div></div>
</footer>
<a class="wafab" href="${waLink()}" target="_blank" rel="noopener" title="Se abre WhatsApp" aria-label="Escríbenos por WhatsApp">${ic('wa')}<span>Cuéntenos cómo ayudarlo</span></a>`;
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
<meta name="theme-color" content="#0a1a28">
<meta property="og:type" content="website"><meta property="og:locale" content="es_CL"><meta property="og:site_name" content="GSC Chile">
<meta property="og:title" content="${esc(ogT)}"><meta property="og:description" content="${esc(ogD)}">
<meta property="og:url" content="${canon}"><meta property="og:image" content="${S.base}/${og}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="GSC Chile: seguridad e innovación en todo Chile">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(ogT)}"><meta name="twitter:description" content="${esc(ogD)}"><meta name="twitter:image" content="${S.base}/${og}">
<link rel="icon" type="image/png" sizes="32x32" href="${p}img/icono-32.png">
<link rel="apple-touch-icon" href="${p}img/icono-180.png">
<link rel="preload" href="${p}fonts/jost-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${p}fonts/jost-latin-300-normal.woff2" as="font" type="font/woff2" crossorigin>
${preload}
<link rel="stylesheet" href="${p}css/estilos.css">
${PROTO ? `<script>try{var r=document.documentElement,a=localStorage.getItem('gsc-paleta'),t=localStorage.getItem('gsc-tipo');if(a&&a!=='1')r.setAttribute('data-paleta',a);if(t&&t!=='1')r.setAttribute('data-tipo',t)}catch(_){}</script>` : ''}
${ld}
</head>
<body class="${h}">
${sprite()}
${header(p, { solid })}
<main id="main">
${body(p)}
</main>
${footer(p)}
${PROTO ? estilos() : ''}
<script src="${p}js/main.js" defer></script>
</body>
</html>`;
}

const kick = (t) => `<p class="kick"><span></span>${t}</p>`;
const crumbs = (p, items) => `<nav class="crumbs" aria-label="Ruta"><ol>${items.map((i, k) => (k < items.length - 1 ? `<li><a href="${i[1]}">${i[0]}</a></li>` : `<li aria-current="page">${i[0]}</li>`)).join('')}</ol></nav>`;
const crumbLD = (items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map((i, k) => ({ '@type': 'ListItem', position: k + 1, name: i[0], item: i[1] })) });
const videoLD = (s) => ({ '@context': 'https://schema.org', '@type': 'VideoObject', name: 'DJI Matrice 4T: el dron de aerovigilancia de GSC Chile', description: 'Presentación del dron DJI Matrice 4T de M12 Drone Security: inteligencia artificial, cámara térmica de alta resolución y operación nocturna.', thumbnailUrl: `${S.base}/img/${s.video.poster}-848.webp`, uploadDate: '2026-12-16', duration: s.video.dur, contentUrl: `${S.base}/${s.video.src}`, embedUrl: `${S.base}/servicios/${s.slug}/#video`, inLanguage: 'es' });
const orgLD = () => ({
  '@context': 'https://schema.org', '@type': 'Organization', '@id': `${S.base}/#org`, name: 'GSC Chile Seguridad Privada', url: S.base + '/',
  logo: `${S.base}/img/logo-gsc-480.webp`, email: S.email, telephone: S.telefonos, sameAs: [S.facebook, S.instagram],
  description: 'Seguridad privada, aerovigilancia con drones, capacitación OTEC y servicios generales en todo Chile.',
  slogan: 'Seguridad e innovación en todo Chile',
  areaServed: { '@type': 'Country', name: 'Chile' },
  knowsAbout: ['Seguridad privada', 'Guardias de seguridad', 'Capacitación OTEC', 'Aerovigilancia con drones', 'Anfitriones en recintos de salud'],
  contactPoint: [{ '@type': 'ContactPoint', contactType: 'atención a clientes', telephone: S.telefonos[0], email: S.email, areaServed: 'CL', availableLanguage: 'es' }],
});

// ---------- Secciones reutilizables ----------
function serviceCards(p, excluir) {
  const lista = SV.filter((s) => s.slug !== excluir);
  return `<ul class="rail rail--cards">${lista.map((s) => `
    <li class="card">
      <a class="card__media" href="${svUrl(p, s)}" tabindex="-1" aria-hidden="true">${s.cardUnsp ? `<img src="${unsp(s.cardUnsp, 800, 500)}" srcset="${unsp(s.cardUnsp, 480, 300)} 480w, ${unsp(s.cardUnsp, 800, 500)} 800w" sizes="(max-width:760px) 78vw, (max-width:1200px) 45vw, 380px" alt="" width="800" height="500" loading="lazy" decoding="async" data-temporal="unsplash">` : s.card ? `<img src="${p}img/${s.card}-800.webp" srcset="${p}img/${s.card}-480.webp 480w, ${p}img/${s.card}-800.webp 800w" sizes="(max-width:760px) 78vw, (max-width:1200px) 45vw, 380px" alt="" width="800" height="500" loading="lazy" decoding="async">` : `<img class="card__emb" src="${p}img/${s.logo}-${s.logo === 'logo-drone' ? 445 : 480}.webp" alt="" width="220" height="220" loading="lazy" decoding="async">`}</a>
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
        <p>Plataforma de capacitación de GSC Chile para formar y perfeccionar de manera permanente a los equipos.</p>
        <a class="btn btn--primary" href="${S.aula}" target="_blank" rel="noopener" title="Se abre en una pestaña nueva">${ic('cap')}<span>Ingresar al Aula Virtual</span></a>
      </article>
      <article class="tile rv">
        ${ic('grid', 'tile__ic')}
        <h3>Plataforma GSC</h3>
        <p>Acceso al sistema de gestión de GSC Chile para clientes y colaboradores.</p>
        <a class="btn btn--primary" href="${S.plataforma}" target="_blank" rel="noopener" title="Se abre en una pestaña nueva" data-pendiente="url-plataforma">${ic('grid')}<span>Ingresar a la plataforma</span></a>
      </article>
    </div>
  </div>
</section>`;
}

function ctaTrabaja(p) {
  return `
<section class="band" aria-labelledby="t-band">
  <div class="wrap band__in">
    <div><h2 id="t-band">¿Quieres ser parte de GSC Chile – Seguridad Privada?</h2><p>Haz clic en el enlace para contactarte con nosotros.</p></div>
    <a class="btn btn--ink" href="${p}trabaja-con-nosotros/"><span>Trabaja con nosotros</span>${ic('arrow')}</a>
  </div>
</section>`;
}

// ---------- Mapa de Chile (cobertura nacional) ----------
const CL = JSON.parse(fs.readFileSync(path.join(__dirname, 'chile.json'), 'utf8'));
function cobertura() {
  const pins = Object.values(CL.pins);
  const W = CL.W;
  const hp = pins.map(([x, y], i) => `<g class="pin" style="--i:${i}"><circle class="pin__r" cx="${y}" cy="${(W - x).toFixed(1)}" r="4"/><circle class="pin__d" cx="${y}" cy="${(W - x).toFixed(1)}" r="3.4"/></g>`).join('');
  const vp = pins.map(([x, y], i) => `<g class="pin" style="--i:${i}"><circle class="pin__r" cx="${x}" cy="${y}" r="7"/><circle class="pin__d" cx="${x}" cy="${y}" r="6"/></g>`).join('');
  return `
<section class="sec cov" id="cobertura" aria-labelledby="t-cov">
  <svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs><path id="cl-shape" d="${CL.d}"/></defs></svg>
  <div class="wrap">
    <div class="sec__head sec__head--c rv">${kick('Cobertura nacional')}<h2 id="t-cov">Presentes en todo Chile</h2><p>Seguridad privada, capacitación, aerovigilancia con drones y servicios generales para empresas e instituciones de todo el país.</p></div>
    <figure class="cov__map rv" role="img" aria-label="Mapa esquemático de Chile, de norte a sur, con puntos de referencia en todo el territorio">
      <svg class="cov__h" viewBox="0 0 1000 ${W}" focusable="false" aria-hidden="true"><use href="#cl-shape" transform="translate(0 ${W}) rotate(-90)"/>${hp}</svg>
      <svg class="cov__v" viewBox="0 0 ${W} 1000" focusable="false" aria-hidden="true"><use href="#cl-shape"/>${vp}</svg>
      <figcaption class="cov__ax" aria-hidden="true"><span>Norte</span><i></i><span>Sur</span></figcaption>
    </figure>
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
  <div class="wrap hero__body">
    <p class="kick kick--l"><span></span>Seguridad e innovación en todo Chile</p>
    <h1>Somos líderes en recursos para la seguridad privada</h1>
    <p class="hero__sub">Empresa enfocada en innovar y mejorar la seguridad privada, con buenas condiciones laborales para sus trabajadores y un servicio personalizado.</p>
    <p class="hero__geo">${ic('pin')}Cobertura en todo Chile</p>
    <div class="btns">${WA()}<a class="btn btn--ghost" href="#servicios"><span>Ver servicios</span>${ic('arrow')}</a></div>
  </div>
  <div class="hero__dots wrap" role="group" aria-label="Seleccionar imagen">${D.hero.map((_, i) => `<button type="button" aria-label="Imagen ${i + 1}" aria-current="${i === 0}"></button>`).join('')}</div>
</section>

<section class="trust" aria-label="GSC Chile en cifras">
  <ul class="wrap trust__list">${D.confianza.map((c) => `<li><strong>${c.n}</strong><span>${c.t}</span></li>`).join('')}</ul>
</section>

<section class="sec" id="nosotros" aria-labelledby="t-nos">
  <div class="wrap split">
    <div class="split__media rv"><div class="frame">${pic(p, 'guardia-par', [1024, 640], '(max-width:900px) 92vw, 560px', 'Guardias de seguridad de GSC Chile con casco, chaleco y equipo de comunicación', { w: 1024, h: 683 })}</div></div>
    <div class="split__txt rv">
      ${kick('Quiénes somos')}
      <h2 id="t-nos">Experiencia que respalda. Profesionalismo que genera confianza</h2>
      <p>Somos un grupo empresarial chileno con más de 17 años de experiencia, especializado en Seguridad Privada, Capacitación, Aerovigilancia mediante Drones y Servicios Generales.</p>
      <p>Contamos con un equipo directivo, administrativo, técnico y operacional profesional, comprometido con la honestidad, la transparencia, la innovación y la mejora continua. Integramos capital humano, tecnología y capacidad de gestión para entregar soluciones confiables y adaptadas a cada cliente.</p>
      <a class="btn btn--line btn--dk" href="nosotros/"><span>Conocer más</span>${ic('arrow')}</a>
    </div>
  </div>
</section>

<div class="tmarq" aria-hidden="true"><div class="tmarq__track">${[0, 1].map(() => ['Seguridad privada', 'Capacitación', 'Aerovigilancia', 'Servicios generales'].map((t) => `<span>${t}</span>`).join('')).join('')}${[0, 1].map(() => ['Seguridad privada', 'Capacitación', 'Aerovigilancia', 'Servicios generales'].map((t) => `<span>${t}</span>`).join('')).join('')}</div></div>

<section class="sec sec--paper" id="servicios" aria-labelledby="t-serv">
  <div class="wrap">
    <div class="sec__head rv">${kick('Servicios')}<h2 id="t-serv">Soluciones para cada instalación</h2></div>
    <div class="rv">${serviceCards(p)}</div>
    <div class="btns rv"><a class="btn btn--line btn--dk" href="servicios/"><span>Ver todos los servicios</span>${ic('arrow')}</a></div>
  </div>
</section>

<section class="sec sec--dark feat" aria-labelledby="t-feat">
  <div class="wrap feat__grid">
    <div class="feat__txt rv">
      ${kick('Servicios generales')}
      <h2 id="t-feat">Anfitriones en el Hospital de Puerto Montt</h2>
      <p>Un servicio con identidad propia, reconocido por el hospital y por sus usuarios: orientación, apoyo a ventanillas y atención preferente cada día.</p>
      <ul class="feat__stats">${SV[2].resultados.map((r) => `<li>${/^\d+$/.test(r.n) ? `<strong>${r.n}</strong>` : ic('check', 'feat__ck')}<span>${r.t}</span></li>`).join('')}</ul>
      <a class="btn btn--primary" href="${svUrl(p, SV[2])}"><span>Conocer el servicio</span>${ic('arrow')}</a>
    </div>
    <div class="feat__media rv">${pic(p, 'totem', [1535, 1024, 640], '(max-width:900px) 92vw, 560px', 'Anfitriona de GSC Chile operando un tótem de atención', { w: 1535, h: 1024 })}</div>
  </div>
</section>

<section class="dband" aria-labelledby="t-dband">
  <div class="dband__top">
    <div class="dband__bg">${pic(p, 'eq-dos', [2048, 1280, 800], '100vw', 'Drones profesionales con cámara de sensores múltiples', { w: 2048, h: 1370 })}</div>
    <div class="dband__shade"></div>
    <div class="wrap dband__in rv">
      ${kick('M12 Drone Security')}
      <h2 id="t-dband">Tecnología avanzada al servicio de la seguridad</h2>
      <p>Aerovigilancia con drones de última generación: operación diurna y nocturna, visión térmica e inteligencia artificial.</p>
      <div class="btns"><a class="btn btn--primary" href="${svUrl(p, SV[3])}"><span>Conocer aerovigilancia</span>${ic('arrow')}</a><a class="btn btn--ghost" href="${svUrl(p, SV[3])}#video"><span>Ver el video</span>${ic('play')}</a></div>
    </div>
  </div>
  <ul class="wrap dstrip rv">${[['dron-acceso', 'Vista aérea del acceso a un recinto de eventos captada con dron'], ['dron-obra', 'Vista aérea cenital de una obra captada con dron'], ['dron-via', 'Vista aérea de una vía y un recinto captada con dron']].map(([n, a]) => `<li class="hud">${pic(p, n, [640], '(max-width:760px) 70vw, 380px', a, { w: 640, h: 480 })}</li>`).join('')}</ul>
</section>

${cobertura()}

<section class="sec" id="certificaciones" aria-labelledby="t-cert">
  <div class="wrap">
    <div class="sec__head sec__head--c rv">${kick('Respaldo')}<h2 id="t-cert">Nuestras certificaciones</h2><p>En la búsqueda constante de la mejora continua, mantenemos nuestras certificaciones, apegados siempre a la normativa legal vigente.</p></div>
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
    depth: 0, ruta: '', titulo: 'GSC Chile | Seguridad privada, drones y capacitación en todo Chile', descripcion: 'Seguridad privada, aerovigilancia con drones, capacitación OTEC y servicios generales en todo Chile. Más de 17 años de experiencia, con tecnología e innovación.',
    ogTitulo: 'GSC Chile · Seguridad e innovación en todo Chile', ogDescripcion: 'Guardias de seguridad, aerovigilancia con drones, capacitación OTEC y servicios generales. Cobertura nacional y más de 17 años de experiencia.',
    h: 'home', body, preload,
    jsonld: [orgLD(), { '@context': 'https://schema.org', '@type': 'WebSite', name: 'GSC Chile', url: S.base + '/', inLanguage: 'es-CL', publisher: { '@id': `${S.base}/#org` } }],
  });
}

function contactBlock(p) {
  return `
<section class="sec contact" id="contacto" aria-labelledby="t-con">
  <div class="wrap contact__grid">
    <div class="rv">
      ${kick('Contacto')}
      <h2 id="t-con">Cuéntenos cómo ayudarlo</h2>
      <ul class="clist">
        ${S.telefonos.map((t) => `<li>${ic('phone')}<div><small>Teléfono</small><a href="tel:${t.replace(/\s/g, '')}">${t}</a></div></li>`).join('')}
        <li>${ic('mail')}<div><small>Correo</small><a href="mailto:${S.email}">${S.email}</a></div></li>
        <li>${ic('clock')}<div><small>Horario de atención</small><span>${S.horario}</span></div></li>
      </ul>
    </div>
    <div class="cpanel rv">
      <h3>Escríbanos ahora</h3>
      <p>Respondemos sus consultas por WhatsApp en horario de atención.</p>
      ${WA()}
      <hr>
      <h3>¿Ya es cliente?</h3>
      <p>Acceda a la plataforma de GSC Chile.</p>
      <a class="btn btn--ghost" href="${S.plataforma}" target="_blank" rel="noopener" title="Se abre en una pestaña nueva" data-pendiente="url-plataforma">${ic('grid')}<span>Ingresar a la plataforma</span></a>
    </div>
  </div>
</section>`;
}

// ---------- Landing de servicio ----------
// FOTOS TEMPORALES (Unsplash, enlazadas): reemplazar por fotos reales del cliente
const unsp = (id, w, h) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=72&w=${w}${h ? `&h=${h}` : ''}`;
function heroFoto(p, h) {
  if (h.unsp) return `<section class="phero phero--foto"><picture>
        <img src="${unsp(h.unsp, 2000)}" srcset="${unsp(h.unsp, 800)} 800w, ${unsp(h.unsp, 1280)} 1280w, ${unsp(h.unsp, 2000)} 2000w" sizes="100vw" alt="${esc(h.alt)}" width="2000" height="1125" data-temporal="unsplash" style="--pos:${h.pos};--posm:${h.posm}" fetchpriority="high"></picture><div class="hero__shade"></div>`;
  const ss = (n, ws) => ws.map((w) => `${p}img/${n}-${w}.webp ${w}w`).join(', ');
  return `<section class="phero phero--foto"><picture>
        ${h.mov ? `<source media="(max-width:760px)" srcset="${ss(h.mov, h.wm)}" sizes="100vw">` : ''}
        <img src="${p}img/${h.img}-${h.w[0]}.webp" srcset="${ss(h.img, h.w)}" sizes="100vw" alt="${esc(h.alt)}" width="${h.w[0]}" height="${Math.round(h.w[0] * (h.ratio || 2 / 3))}" style="--pos:${h.pos};--posm:${h.posm}" fetchpriority="high"></picture><div class="hero__shade"></div>`;
}

function landing(s) {
  const p = '../../';
  const ruta = `servicios/${s.slug}/`;
  const items = [['Inicio', S.base + '/'], ['Servicios', S.base + '/servicios/'], [s.nombre, `${S.base}/${ruta}`]];
  const rel = [['Inicio', '../../'], ['Servicios', '../'], [s.nombre, '']];
  const logoW = s.logo === 'logo-drone' ? 445 : 480;
  const hero = s.heroFoto
    ? heroFoto(p, s.heroFoto)
    : `<section class="phero phero--emb"><div class="phero__emb"><img src="${p}img/${s.logo}-${logoW}.webp" alt="" width="360" height="360" fetchpriority="high"></div>`;
  const body = () => `
${hero}
  <div class="wrap phero__body">
    ${crumbs(p, rel)}
    <p class="kick kick--l"><span></span>${s.etiqueta}</p>
    <h1>${s.nombre}</h1>
    <p class="hero__sub">${s.bajada}</p>
    <div class="btns">${WA()}<a class="btn btn--ghost" href="#detalle"><span>Conocer más</span>${ic('arrow')}</a></div>
  </div>
</section>

<section class="sec" id="detalle" aria-labelledby="t-det">
  <div class="wrap split split--top ${s.foto ? '' : 'split--one'}">
    <div class="split__txt rv">
      ${kick('Descripción')}
      <h2 id="t-det">Sobre este servicio</h2>
      ${s.parrafos.map((t) => `<p>${t}</p>`).join('')}
    </div>
    ${s.foto ? (s.foto === true ? `<div class="split__media rv"><div class="frame">${pic(p, 'equipo', [1536, 1024, 640], '(max-width:900px) 92vw, 560px', 'Equipo de anfitriones de GSC Chile', { w: 1536, h: 1024 })}</div></div>` : `<div class="split__media rv"><div class="frame${s.foto.portrait ? ' frame--p' : ''}">${pic(p, s.foto.img, s.foto.w, '(max-width:900px) 92vw, 460px', s.foto.alt, { w: s.foto.dim[0], h: s.foto.dim[1] })}</div></div>`) : ''}
  </div>
</section>

${s.mosaico ? `
<section class="sec sec--paper" aria-labelledby="t-aire">
  <div class="wrap">
    <div class="sec__head rv">${kick('Desde el aire')}<h2 id="t-aire">Operaciones en terreno</h2><p>Monitoreo de grandes superficies, accesos y recintos con visión aérea.</p></div>
    <ul class="mos rv">${s.mosaico.map((g) => `<li class="mos__i mos__i--${g.k}"><div class="hud">${pic(p, g.img, [1536, 1024, 640], '(max-width:760px) 80vw, (max-width:1200px) 50vw, 600px', g.alt, { w: g.dim[0], h: g.dim[1] })}</div></li>`).join('')}</ul>
  </div>
</section>` : ''}

${s.crew ? `
<section class="sec sec--paper" aria-labelledby="t-crew">
  <div class="wrap">
    <div class="sec__head rv">${kick('Nuestro equipo')}<h2 id="t-crew">Profesionales en terreno</h2><p>Personal acreditado por OS.10 de Carabineros de Chile, con el respaldo de más de 17 años de experiencia.</p></div>
    <ul class="crew rv">${s.crew.map((g) => `<li>${pic(p, g.img, g.w, '(max-width:760px) 70vw, (max-width:1200px) 25vw, 285px', g.alt, { w: g.dim[0], h: g.dim[1] })}</li>`).join('')}</ul>
  </div>
</section>` : ''}

${s.puestos ? `
<section class="sec sec--paper" aria-labelledby="t-pue">
  <div class="wrap">
    <div class="sec__head rv">${kick('Dónde estamos')}<h2 id="t-pue">Puestos del servicio</h2><p>Distribuidos en los puntos de mayor flujo del recinto.</p></div>
    <ul class="chips rv">${s.puestos.map((x) => `<li>${ic('check')}${x}</li>`).join('')}</ul>
  </div>
</section>` : ''}

<section class="sec ${s.puestos || s.mosaico || s.crew ? '' : 'sec--paper'}" aria-labelledby="t-pts">
  <div class="wrap">
    <div class="sec__head rv">${kick(s.gestion ? 'Cómo gestionamos' : 'Qué ofrecemos')}<h2 id="t-pts">${s.gestion ? 'Gestión y calidad del servicio' : 'Puntos clave'}</h2></div>
    <ul class="pts rv">${(s.gestion || s.puntos).map((x, i) => `<li><span class="pts__n">0${i + 1}</span><h3>${x.t}</h3><p>${x.d}</p></li>`).join('')}</ul>
  </div>
</section>

${s.equipos ? `
<section class="sec sec--dark eqp" aria-labelledby="t-eqp">
  <div class="wrap">
    <div class="sec__head rv">${kick('Equipamiento')}<h2 id="t-eqp">Drones de última generación</h2><p>Sistemas de visión térmica, inteligencia artificial y seguimiento inteligente de objetivos.</p></div>
    <ul class="eqrow rv">${s.equipos.map((g) => `<li class="hud">${pic(p, g.img, g.w, '(max-width:760px) 80vw, 40vw', g.alt, { w: g.dim[0], h: g.dim[1] })}</li>`).join('')}</ul>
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

${s.resultados ? `
<section class="sec sec--dark feat feat--solo" aria-labelledby="t-res">
  <div class="wrap">
    <div class="sec__head rv">${kick('Resultados')}<h2 id="t-res">Una operación que se nota</h2></div>
    <ul class="feat__stats feat__stats--row rv">${s.resultados.map((r) => `<li>${/^\d+$/.test(r.n) ? `<strong>${r.n}</strong>` : ic('check', 'feat__ck')}<span>${r.t}</span></li>`).join('')}</ul>
  </div>
</section>` : ''}

${ctaTrabaja('../../').replace('¿Quieres ser parte de GSC Chile – Seguridad Privada?', `¿Necesita ${s.slug === 'capacitacion-otec' ? 'capacitar a su equipo' : 'este servicio'}?`).replace('Haz clic en el enlace para contactarte con nosotros.', 'Cuéntenos cómo ayudarlo y le responderemos a la brevedad.').replace(/<a class="btn btn--ink"[^>]*>.*?<\/a>/s, WA('btn btn--ink'))}

<section class="sec" aria-labelledby="t-otros">
  <div class="wrap">
    <div class="sec__head rv">${kick('Más servicios')}<h2 id="t-otros">Otros servicios de GSC Chile</h2></div>
    <div class="rv">${serviceCards(p, s.slug)}</div>
  </div>
</section>`;
  return page({
    depth: 2, ruta, titulo: s.titulo, descripcion: s.descripcion, h: 'landing', body, solid: !s.foto ? false : false,
    og: 'img/og.jpg',
    jsonld: [orgLD(), crumbLD(items), { '@context': 'https://schema.org', '@type': 'Service', name: s.nombre, description: s.descripcion, url: `${S.base}/${ruta}`, provider: { '@id': `${S.base}/#org` }, areaServed: { '@type': 'Country', name: 'Chile' }, serviceType: s.etiqueta }, ...(s.video ? [videoLD(s)] : [])],
  });
}

// ---------- Nosotros ----------
function nosotros() {
  const p = '../';
  const N = D.nosotros;
  const body = () => `
${heroFoto(p, { img: 'guardia-hero', mov: 'guardia-hero-m', w: [2048, 1280, 800], wm: [920, 600], ratio: 0.4517, alt: 'Guardias de seguridad de GSC Chile con casco, chaleco y equipo de comunicación', pos: '70% 22%', posm: '50% 30%' })}
  <div class="wrap phero__body">
    ${crumbs(p, [['Inicio', '../'], ['Nosotros', '']])}
    <p class="kick kick--l"><span></span>Grupo GSC Chile</p>
    <h1>Quiénes somos</h1>
    <p class="hero__sub">${N.lema}.</p>
  </div>
</section>

<section class="sec" aria-labelledby="t-exp">
  <div class="wrap split split--top">
    <div class="split__txt rv">
      ${kick('Experiencia')}
      <h2 id="t-exp">Experiencia, profesionalismo y compromiso con la excelencia</h2>
      ${N.intro.map((t) => `<p>${t}</p>`).join('')}
    </div>
    <div class="split__media rv"><div class="frame">${pic(p, 'guardia-par', [1024, 640], '(max-width:900px) 92vw, 560px', 'Guardias de seguridad de GSC Chile con casco, chaleco y equipo de comunicación', { w: 1024, h: 683 })}</div></div>
  </div>
</section>

<section class="sec sec--paper" aria-labelledby="t-org">
  <div class="wrap">
    <div class="sec__head rv">${kick('Cumplimiento normativo')}<h2 id="t-org">Organismos que regulan y fiscalizan nuestras actividades</h2></div>
    <ul class="chips chips--3 rv">${N.organismos.map((x) => `<li>${ic('check')}${x}</li>`).join('')}</ul>
  </div>
</section>

<section class="sec" aria-labelledby="t-pri">
  <div class="wrap split split--top">
    <div class="split__txt rv">
      ${kick('Nuestro equipo')}
      <h2 id="t-pri">Personas, tecnología y gestión</h2>
      ${N.equipo.map((t) => `<p>${t}</p>`).join('')}
    </div>
    <div class="rv">
      <p class="lead">${N.principios_txt}</p>
      <ul class="chips chips--2">${N.principios.map((x) => `<li>${ic('check')}${x}</li>`).join('')}</ul>
    </div>
  </div>
  <div class="wrap"><ul class="crew crew--sec rv">${SV[0].crew.map((g) => `<li>${pic(p, g.img, g.w, '(max-width:760px) 70vw, (max-width:1200px) 25vw, 285px', g.alt, { w: g.dim[0], h: g.dim[1] })}</li>`).join('')}</ul></div>
</section>

<section class="sec sec--paper" id="lineas" aria-labelledby="t-lin">
  <div class="wrap">
    <div class="sec__head rv">${kick('Nuestras líneas de negocio')}<h2 id="t-lin">Cuatro líneas de negocio. Un solo respaldo empresarial</h2></div>
    <div class="rv">${serviceCards(p)}</div>
  </div>
</section>

${cobertura()}
${ctaTrabaja(p)}
${contactBlock(p)}`;
  return page({ depth: 1, ruta: 'nosotros/', titulo: N.titulo, descripcion: N.descripcion, h: 'landing', body, jsonld: [orgLD(), crumbLD([['Inicio', S.base + '/'], ['Nosotros', S.base + '/nosotros/']])] });
}

// ---------- Servicios (visión general) ----------
function servicios() {
  const p = '../';
  const med = {
    'guardias-de-seguridad': { img: 'guardia-par', w: [1024, 640], alt: 'Guardias de seguridad de GSC Chile con casco, chaleco y equipo de comunicación' },
    'anfitriones-en-recintos-de-salud': { img: 'orientacion', w: [1024, 640], alt: 'Anfitrión de GSC Chile orientando a una usuaria en un recinto de salud' },
    'aerovigilancia-con-drones': { img: 'dron-acceso', w: [1024, 640], alt: 'Vista aérea del acceso a un recinto captada con dron' },
  };
  const rows = SV.map((s, i) => {
    const m = med[s.slug];
    const media = s.cardUnsp ? `<div class="frame"><img src="${unsp(s.cardUnsp, 1024, 640)}" srcset="${unsp(s.cardUnsp, 640, 400)} 640w, ${unsp(s.cardUnsp, 1024, 640)} 1024w" sizes="(max-width:900px) 92vw, 560px" alt="Sala de capacitación con instructora y participantes" width="1024" height="640" loading="lazy" decoding="async" data-temporal="unsplash"></div>` : m ? `<div class="frame">${pic(p, m.img, m.w, '(max-width:900px) 92vw, 560px', m.alt, { w: m.w[0], h: Math.round(m.w[0] * 2 / 3) })}</div>` : `<div class="emb"><img src="${p}img/${s.logo}-${s.logo === 'logo-drone' ? 445 : 480}.webp" alt="" width="320" height="320" loading="lazy" decoding="async"></div>`;
    const pts = (s.gestion || s.puntos || []).slice(0, 4);
    return `
<section class="sec ${i % 2 ? 'sec--paper' : ''}" aria-labelledby="t-s${i}">
  <div class="wrap split ${i % 2 ? 'split--rev' : ''}">
    <div class="split__txt rv">
      ${kick(s.etiqueta)}
      <h2 id="t-s${i}">${s.nombre}</h2>
      <p class="lead">${s.bajada}</p>
      <p>${s.resumen}</p>
      ${pts.length ? `<ul class="chips chips--2">${pts.map((x) => `<li>${ic('check')}${x.t}</li>`).join('')}</ul>` : ''}
      <div class="btns"><a class="btn btn--line btn--dk" href="${svUrl('../', s)}"><span>Conocer el servicio</span>${ic('arrow')}</a></div>
    </div>
    <div class="split__media rv">${media}</div>
  </div>
</section>`;
  }).join('\n');
  const body = () => `
${heroFoto(p, { img: 'ascensor', w: [2048, 1280, 800], mov: 'ascensor-m', wm: [920, 600], alt: 'Personal de GSC Chile orientando a una usuaria', pos: '70% 40%', posm: '50% 40%' })}
  <div class="wrap phero__body">
    ${crumbs(p, [['Inicio', '../'], ['Servicios', '']])}
    <p class="kick kick--l"><span></span>Cuatro líneas de negocio</p>
    <h1>Nuestros servicios</h1>
    <p class="hero__sub">Un solo respaldo empresarial para la seguridad de su operación.</p>
    <div class="btns">${WA()}</div>
  </div>
</section>
${rows}

${ctaTrabaja(p)}
${contactBlock(p)}`;
  return page({ depth: 1, ruta: 'servicios/', titulo: 'Servicios de seguridad privada, drones y capacitación en todo Chile | GSC Chile', descripcion: 'Guardias de seguridad, capacitación OTEC, anfitriones en recintos de salud y aerovigilancia con drones: los servicios de GSC Chile en todo el país.', h: 'landing', body, jsonld: [orgLD(), crumbLD([['Inicio', S.base + '/'], ['Servicios', S.base + '/servicios/']])] });
}

// ---------- Trabaja con nosotros / Contacto ----------
function trabaja() {
  const p = '../';
  const body = () => `
<section class="phero phero--emb phero--short"><div class="phero__emb"><img src="${p}img/logo-gsc-480.webp" alt="" width="300" height="300" fetchpriority="high"></div>
  <div class="wrap phero__body">
    ${crumbs(p, [['Inicio', '../'], ['Trabaja con nosotros', '']])}
    <p class="kick kick--l"><span></span>Únete al equipo</p>
    <h1>Trabaja con nosotros</h1>
    <p class="hero__sub">¿Quieres ser parte de GSC Chile – Seguridad Privada? Déjanos tus datos y te contactaremos.</p>
    <div class="btns"><a class="btn btn--primary" href="#postular"><span>Postular ahora</span>${ic('arrow')}</a>${WA('btn btn--ghost')}</div>
  </div>
</section>
<section class="sec" aria-labelledby="t-tr"><div class="wrap split"><div class="split__txt rv">${kick('Postulaciones')}<h2 id="t-tr">Crece con nosotros</h2>
<p>En GSC Chile ponemos énfasis en las buenas condiciones laborales de nuestros trabajadores y en su capacitación permanente, a través de nuestra OTEC y del Aula Virtual Corporativa.</p>
<p>Si quieres ser parte del equipo, completa el formulario y te indicaremos los pasos a seguir.</p></div>
<div class="split__media rv"><div class="frame">${pic(p, 'totem', [1535, 1024, 640], '(max-width:900px) 92vw, 560px', 'Anfitriona de GSC Chile operando un tótem de atención', { w: 1535, h: 1024 })}</div></div></div></section>
<section class="sec sec--paper" id="postular" aria-labelledby="t-post"><div class="wrap wrap--form">
  <div class="sec__head rv">${kick('Postulación')}<h2 id="t-post">Déjanos tus datos</h2></div>
  <form class="form rv" id="form-postula" novalidate data-maqueta>
    <div class="form__g">
      <label class="fld"><span>Nombre completo</span><input type="text" name="nombre" autocomplete="name" required></label>
      <label class="fld"><span>Correo electrónico</span><input type="email" name="correo" autocomplete="email" required></label>
      <label class="fld"><span>Teléfono</span><input type="tel" name="telefono" autocomplete="tel" required></label>
      <label class="fld"><span>Área de interés</span><select name="area" required><option value="">Selecciona una opción</option><option>Guardia de seguridad</option><option>Anfitrión o auxiliar de servicio</option><option>Capacitación</option><option>Otra</option></select></label>
      <label class="fld fld--full"><span>Mensaje</span><textarea name="mensaje" rows="4"></textarea></label>
      <label class="fld fld--full fld--file"><span>Adjuntar currículum</span><input type="file" name="cv" accept=".pdf,.doc,.docx"></label>
    </div>
    <label class="chk"><input type="checkbox" name="acepto" required><span>Acepto que GSC Chile use mis datos para procesos de selección.</span></label>
    <div class="form__f"><button class="btn btn--primary" type="submit"><span>Enviar postulación</span>${ic('arrow')}</button><p class="form__ok" id="form-ok" role="status" hidden>Vista previa del formulario: el envío se habilita en el sitio final.</p></div>
  </form>
</div></section>`;
  return page({ depth: 1, ruta: 'trabaja-con-nosotros/', titulo: 'Trabaja con nosotros | GSC Chile', descripcion: 'Súmate al equipo de GSC Chile – Seguridad Privada. Escríbenos y te contactaremos.', h: 'landing', body, jsonld: [orgLD(), crumbLD([['Inicio', S.base + '/'], ['Trabaja con nosotros', S.base + '/trabaja-con-nosotros/']])] });
}
function contacto() {
  const p = '../';
  const body = () => `
<section class="phero phero--emb phero--short"><div class="phero__emb"><img src="${p}img/logo-gsc-480.webp" alt="" width="300" height="300" fetchpriority="high"></div>
  <div class="wrap phero__body">
    ${crumbs(p, [['Inicio', '../'], ['Contacto', '']])}
    <p class="kick kick--l"><span></span>Contacto</p>
    <h1>Contacto</h1>
    <p class="hero__sub">Cuéntenos cómo ayudarlo. Atendemos de lunes a viernes.</p>
  </div>
</section>
${contactBlock(p)}
${cobertura()}`;
  return page({ depth: 1, ruta: 'contacto/', titulo: 'Contacto | GSC Chile Seguridad Privada', descripcion: 'Contacte a GSC Chile, empresa de seguridad privada con cobertura en todo Chile. Teléfonos, correo, WhatsApp y horario de atención de lunes a viernes.', h: 'landing', body, jsonld: [orgLD(), crumbLD([['Inicio', S.base + '/'], ['Contacto', S.base + '/contacto/']])] });
}

// ---------- Escritura ----------
function write(rel, html) {
  const f = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, html);
}
write('index.html', home());
SV.forEach((s) => write(`servicios/${s.slug}/index.html`, landing(s)));
write('servicios/index.html', servicios());
write('nosotros/index.html', nosotros());
write('trabaja-con-nosotros/index.html', trabaja());
write('contacto/index.html', contacto());
fs.mkdirSync(path.join(OUT, 'css'), { recursive: true });
fs.mkdirSync(path.join(OUT, 'js'), { recursive: true });
fs.copyFileSync(path.join(__dirname, 'styles.css'), path.join(OUT, 'css', 'estilos.css'));
fs.copyFileSync(path.join(__dirname, 'main.js'), path.join(OUT, 'js', 'main.js'));
fs.mkdirSync(path.join(OUT, 'fonts'), { recursive: true });
for (const [pk, slug] of [['jost', 'jost'], ['outfit', 'outfit'], ['red-hat-display', 'red-hat-display']]) {
  for (const w of [300, 400, 500, 600]) {
    const f = `${slug}-latin-${w}-normal.woff2`;
    const src = path.join(__dirname, '..', 'node_modules', '@fontsource', pk, 'files', f);
    if (fs.existsSync(src)) fs.copyFileSync(src, path.join(OUT, 'fonts', f));
  }
}
const urls = ['', 'nosotros/', 'servicios/', ...SV.map((s) => `servicios/${s.slug}/`), 'trabaja-con-nosotros/', 'contacto/'];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${S.base}/${u}</loc></url>`).join('\n')}\n</urlset>\n`);
write('robots.txt', PROTO ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\nSitemap: ${S.base}/sitemap.xml\n`);
console.log('docs/ generado:', urls.length, 'páginas');
