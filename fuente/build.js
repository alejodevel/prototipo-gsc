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
const svUrl = (p, s) => `${p}servicios/${s.slug}/`;

// ---------- Cabecera / pie ----------
function header(p, opts) {
  const nav = [
    ['Inicio', p || './'],
    ['Trabaja con nosotros', `${p}trabaja-con-nosotros/`],
    ['Contacto', `${p}contacto/`],
  ];
  return `
<a class="skip" href="#main">Saltar al contenido</a>
<header class="hd ${opts.solid ? 'is-solid' : ''}" id="hd">
  <div class="wrap hd__in">
    <a class="hd__logo" href="${p || './'}" aria-label="GSC Chile, inicio"><img src="${p}img/logo-gsc-96.webp" srcset="${p}img/logo-gsc-96.webp 96w, ${p}img/logo-gsc-192.webp 192w" sizes="56px" width="56" height="56" alt="GSC Chile Seguridad Privada"></a>
    <nav class="nav" id="nav" aria-label="Principal">
      <ul class="nav__list">
        <li><a href="${nav[0][1]}">${nav[0][0]}</a></li>
        <li class="has-sub"><a href="${p}#servicios" aria-haspopup="true">Servicios ${ic('chev', 'ic--s')}</a>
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
</header>`;
}

function estilos() {
  const op = [
    ['1', 'Opción 1', 'Azul profundo y amarillo · Jost', ['#08161f', '#17405f', '#78b7c9', '#ffe600']],
    ['2', 'Opción 2', 'Grafito y oro · Outfit', ['#111315', '#363d44', '#c9b48a', '#c9a24b']],
    ['3', 'Opción 3', 'Verde profundo y lima · Red Hat Display', ['#061c18', '#14584a', '#8fcdb8', '#d4f25c']],
  ];
  return `<div class="est" id="est">
<div class="est__panel" id="est-panel" role="group" aria-label="Estilos del prototipo"><p class="est__t">Estilo del prototipo</p>
${op.map(([n, t, d, c]) => `<button type="button" class="est__o" data-estilo-op="${n}" aria-pressed="${n === '1'}"><span class="est__sw">${c.map((x) => `<b style="background:${x}"></b>`).join('')}</span><span><strong>${t}</strong><span>${d}</span></span></button>`).join('\n')}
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
    </div>
    <div><h3>Servicios</h3><ul>${SV.map((s) => `<li><a href="${svUrl(p, s)}">${s.nombre}</a></li>`).join('')}</ul></div>
    <div><h3>Navegación</h3><ul>
      <li><a href="${p || './'}">Inicio</a></li>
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
function page({ depth, ruta, titulo, descripcion, h, body, solid, jsonld = [], preload = '', og = 'img/og.jpg' }) {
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
${PROTO ? '<meta name="robots" content="noindex, nofollow">' : '<meta name="robots" content="index, follow, max-image-preview:large">'}
<meta name="theme-color" content="#0a1a28">
<meta property="og:type" content="website"><meta property="og:locale" content="es_CL"><meta property="og:site_name" content="GSC Chile">
<meta property="og:title" content="${esc(titulo)}"><meta property="og:description" content="${esc(descripcion)}">
<meta property="og:url" content="${canon}"><meta property="og:image" content="${S.base}/${og}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" sizes="32x32" href="${p}img/icono-32.png">
<link rel="apple-touch-icon" href="${p}img/icono-180.png">
<link rel="preload" href="${p}fonts/jost-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${p}fonts/jost-latin-300-normal.woff2" as="font" type="font/woff2" crossorigin>
${preload}
<link rel="stylesheet" href="${p}css/estilos.css">
${PROTO ? `<script>try{var e=localStorage.getItem('gsc-estilo');if(e&&e!=='1')document.documentElement.setAttribute('data-estilo',e)}catch(_){}</script>` : ''}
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
const orgLD = () => ({
  '@context': 'https://schema.org', '@type': 'Organization', '@id': `${S.base}/#org`, name: 'GSC Chile Seguridad Privada', url: S.base + '/',
  logo: `${S.base}/img/logo-gsc-480.webp`, email: S.email, telephone: S.telefonos, sameAs: [S.facebook, S.instagram],
  areaServed: ['Región de Arica y Parinacota', 'Región de Los Lagos'],
});

// ---------- Secciones reutilizables ----------
function serviceCards(p, excluir) {
  const lista = SV.filter((s) => s.slug !== excluir);
  return `<ul class="rail rail--cards">${lista.map((s) => `
    <li class="card">
      <a class="card__media" href="${svUrl(p, s)}" tabindex="-1" aria-hidden="true"><img src="${p}img/${s.logo}-${s.logo === 'logo-drone' ? 445 : 480}.webp" alt="" width="220" height="220" loading="lazy" decoding="async"></a>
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
    <p class="kick kick--l"><span></span>GSC Chile · Seguridad privada</p>
    <h1>Somos líderes en recursos para la seguridad privada</h1>
    <p class="hero__sub">Empresa enfocada en innovar y mejorar la seguridad privada, con buenas condiciones laborales para sus trabajadores y un servicio personalizado.</p>
    <div class="btns">${WA()}<a class="btn btn--ghost" href="#servicios"><span>Ver servicios</span>${ic('arrow')}</a></div>
  </div>
  <div class="hero__dots wrap" role="group" aria-label="Seleccionar imagen">${D.hero.map((_, i) => `<button type="button" aria-label="Imagen ${i + 1}" aria-current="${i === 0}"></button>`).join('')}</div>
</section>

<section class="trust" aria-label="GSC Chile en cifras">
  <ul class="wrap trust__list">${D.confianza.map((c) => `<li><strong>${c.n}</strong><span>${c.t}</span></li>`).join('')}</ul>
</section>

<section class="sec" id="nosotros" aria-labelledby="t-nos">
  <div class="wrap split">
    <div class="split__media rv"><div class="frame">${pic(p, 'equipo', [1536, 1024, 640], '(max-width:900px) 92vw, 560px', 'Equipo de anfitriones de GSC Chile en el acceso de un recinto de salud', { w: 1536, h: 1024 })}</div></div>
    <div class="split__txt rv">
      ${kick('Quiénes somos')}
      <h2 id="t-nos">Innovamos y mejoramos la seguridad privada</h2>
      <p>GSC Chile, Gestión Segura Consultores y Compañía SpA, presta servicios desde el año 2010 en las regiones de Arica y Parinacota y de Los Lagos. Su equipo administrativo está compuesto en un 60% por profesionales de las áreas de administración, finanzas, prevención de riesgos y operaciones.</p>
      <p>Atendemos a clientes del ámbito público y privado, en las áreas de la construcción, salud, logística, transporte, educación y gobierno, con un servicio personalizado basado en la honestidad, el profesionalismo y la transparencia.</p>
      <a class="btn btn--line btn--dk" href="contacto/"><span>Conversemos</span>${ic('arrow')}</a>
    </div>
  </div>
</section>

<section class="sec sec--paper" id="servicios" aria-labelledby="t-serv">
  <div class="wrap">
    <div class="sec__head rv">${kick('Servicios')}<h2 id="t-serv">Soluciones para cada instalación</h2></div>
    <div class="rv">${serviceCards(p)}</div>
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

<section class="sec" id="certificaciones" aria-labelledby="t-cert">
  <div class="wrap">
    <div class="sec__head sec__head--c rv">${kick('Respaldo')}<h2 id="t-cert">Nuestras certificaciones</h2><p>En la búsqueda constante de la mejora continua, mantenemos nuestras certificaciones, apegados siempre a la normativa legal vigente.</p></div>
    <ul class="certs rv">${D.certificaciones.map((c) => `<li><img src="img/${c.img}-240.webp" alt="" width="120" height="120" loading="lazy" decoding="async"><span>${c.t}</span></li>`).join('')}</ul>
  </div>
</section>

<section class="sec sec--paper clients" aria-labelledby="t-cli">
  <div class="wrap">
    <div class="sec__head sec__head--c rv">${kick('Clientes')}<h2 id="t-cli">Quienes han confiado en nosotros</h2></div>
    <ul class="clients__list rv">${D.clientes.map((c) => `<li>${c}</li>`).join('')}</ul>
  </div>
</section>

${platTiles()}
${ctaTrabaja(p)}
${contactBlock(p)}`;
  return page({
    depth: 0, ruta: '', titulo: 'GSC Chile | Seguridad privada y capacitación OTEC en Arica', descripcion: 'Guardias de seguridad, capacitación OTEC, anfitriones en recintos de salud y aerovigilancia con drones en Arica y Parinacota y Los Lagos.',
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
function landing(s) {
  const p = '../../';
  const ruta = `servicios/${s.slug}/`;
  const items = [['Inicio', S.base + '/'], ['Servicios', S.base + '/#servicios'], [s.nombre, `${S.base}/${ruta}`]];
  const rel = [['Inicio', '../../'], ['Servicios', '../../#servicios'], [s.nombre, '']];
  const logoW = s.logo === 'logo-drone' ? 445 : 480;
  const hero = s.foto
    ? `<section class="phero phero--foto"><picture>
        <source media="(max-width:760px)" srcset="${p}img/orientacion-m-680.webp 680w, ${p}img/orientacion-m-480.webp 480w" sizes="100vw">
        <img src="${p}img/orientacion-1536.webp" srcset="${p}img/orientacion-1536.webp 1536w, ${p}img/orientacion-1024.webp 1024w, ${p}img/orientacion-640.webp 640w" sizes="100vw" alt="Anfitrión de GSC Chile orientando a una persona en el acceso de un hospital" width="1536" height="1024" style="--pos:75% 40%;--posm:50% 40%" fetchpriority="high"></picture><div class="hero__shade"></div>`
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
  <div class="wrap split split--top ${s.foto ? "" : "split--one"}">
    <div class="split__txt rv">
      ${kick('Descripción')}
      <h2 id="t-det">Sobre este servicio</h2>
      ${s.parrafos.map((t) => `<p>${t}</p>`).join('')}
    </div>
    ${s.foto ? `<div class="split__media rv"><div class="frame">${pic(p, 'equipo', [1536, 1024, 640], '(max-width:900px) 92vw, 560px', 'Equipo de anfitriones de GSC Chile', { w: 1536, h: 1024 })}</div></div>` : ''}
  </div>
</section>

${s.puestos ? `
<section class="sec sec--paper" aria-labelledby="t-pue">
  <div class="wrap">
    <div class="sec__head rv">${kick('Dónde estamos')}<h2 id="t-pue">Puestos del servicio</h2><p>Distribuidos en los puntos de mayor flujo del recinto.</p></div>
    <ul class="chips rv">${s.puestos.map((x) => `<li>${ic('check')}${x}</li>`).join('')}</ul>
  </div>
</section>` : ''}

<section class="sec ${s.puestos ? '' : 'sec--paper'}" aria-labelledby="t-pts">
  <div class="wrap">
    <div class="sec__head rv">${kick(s.gestion ? 'Cómo gestionamos' : 'Qué ofrecemos')}<h2 id="t-pts">${s.gestion ? 'Gestión y calidad del servicio' : 'Puntos clave'}</h2></div>
    <ul class="pts rv">${(s.gestion || s.puntos).map((x, i) => `<li><span class="pts__n">0${i + 1}</span><h3>${x.t}</h3><p>${x.d}</p></li>`).join('')}</ul>
  </div>
</section>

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
    jsonld: [orgLD(), crumbLD(items), { '@context': 'https://schema.org', '@type': 'Service', name: s.nombre, description: s.descripcion, url: `${S.base}/${ruta}`, provider: { '@id': `${S.base}/#org` }, areaServed: ['Región de Arica y Parinacota', 'Región de Los Lagos'] }],
  });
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
    <p class="hero__sub">¿Quieres ser parte de GSC Chile – Seguridad Privada? Escríbenos y te contactaremos.</p>
    <div class="btns"><a class="btn btn--primary" href="mailto:${S.email}?subject=Trabaja%20con%20nosotros" data-pendiente="enlace-postulacion">${ic('mail')}<span>Escribir a ${S.email}</span></a>${WA('btn btn--ghost')}</div>
  </div>
</section>
<section class="sec" aria-labelledby="t-tr"><div class="wrap split"><div class="split__txt rv">${kick('Postulaciones')}<h2 id="t-tr">Crece con nosotros</h2>
<p>En GSC Chile ponemos énfasis en las buenas condiciones laborales de nuestros trabajadores y en su capacitación permanente, a través de nuestra OTEC y del Aula Virtual Corporativa.</p>
<p>Si quieres ser parte del equipo, contáctanos y te indicaremos los pasos a seguir.</p></div>
<div class="split__media rv"><div class="frame">${pic(p, 'totem', [1535, 1024, 640], '(max-width:900px) 92vw, 560px', 'Anfitriona de GSC Chile operando un tótem de atención', { w: 1535, h: 1024 })}</div></div></div></section>`;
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
${contactBlock(p)}`;
  return page({ depth: 1, ruta: 'contacto/', titulo: 'Contacto | GSC Chile Seguridad Privada', descripcion: 'Contacte a GSC Chile: teléfonos, correo, WhatsApp y horario de atención. Lunes a viernes de 9:00 a 14:00 y de 15:00 a 18:00 h.', h: 'landing', body, jsonld: [orgLD(), crumbLD([['Inicio', S.base + '/'], ['Contacto', S.base + '/contacto/']])] });
}

// ---------- Escritura ----------
function write(rel, html) {
  const f = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, html);
}
write('index.html', home());
SV.forEach((s) => write(`servicios/${s.slug}/index.html`, landing(s)));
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
const urls = ['', ...SV.map((s) => `servicios/${s.slug}/`), 'trabaja-con-nosotros/', 'contacto/'];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${S.base}/${u}</loc></url>`).join('\n')}\n</urlset>\n`);
write('robots.txt', PROTO ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\nSitemap: ${S.base}/sitemap.xml\n`);
console.log('docs/ generado:', urls.length, 'páginas');
