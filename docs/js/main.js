(function () {
  var d = document, root = d.documentElement;
  root.classList.add('js');

  // Cabecera: sólida al hacer scroll
  var hd = d.getElementById('hd');
  function onScroll() { hd.classList.toggle('is-scrolled', window.scrollY > 40); }
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });

  // Menú móvil
  var burger = d.getElementById('burger'), nav = d.getElementById('nav');
  if (burger) burger.addEventListener('click', function () {
    var open = nav.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    burger.innerHTML = '<svg class="ic" aria-hidden="true"><use href="#i-' + (open ? 'close' : 'menu') + '"/></svg>';
    hd.classList.add('is-solid');
    root.style.overflow = open ? 'hidden' : '';
  });
  nav.addEventListener('click', function (e) { if (e.target.closest('a[href^="#"], a[href$="/"], a[href="./"]') && nav.classList.contains('is-open')) { nav.classList.remove('is-open'); root.style.overflow = ''; } });

  // Carrusel del héroe
  var slides = [].slice.call(d.querySelectorAll('.hero__slides picture'));
  var dots = [].slice.call(d.querySelectorAll('.hero__dots button'));
  if (slides.length > 1) {
    var cur = 0, timer;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function go(i) {
      slides[cur].classList.remove('is-on'); dots[cur].setAttribute('aria-current', 'false');
      cur = (i + slides.length) % slides.length;
      var img = slides[cur].querySelector('img'); if (img) img.loading = 'eager';
      slides[cur].classList.add('is-on'); dots[cur].setAttribute('aria-current', 'true');
    }
    function play() { if (reduce) return; clearInterval(timer); timer = setInterval(function () { if (!d.hidden) go(cur + 1); }, 6500); }
    dots.forEach(function (b, i) { b.addEventListener('click', function () { go(i); play(); }); });
    play();
  }

  // Aparición al hacer scroll
  var rv = [].slice.call(d.querySelectorAll('.rv'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    rv.forEach(function (el) { io.observe(el); });
  } else { rv.forEach(function (el) { el.classList.add('in'); }); }

  // ---- Dinamismo (se apaga con prefers-reduced-motion) ----
  var reduceM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Barra de progreso de lectura
  var bar = d.getElementById('hbar');
  if (bar && !reduceM) {
    var tick = false;
    var prog = function () {
      var h = root.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, window.scrollY / h) : 0) + ')'; tick = false;
    };
    window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(prog); } }, { passive: true });
    prog();
  }

  // Titulares palabra por palabra (el texto sigue en el HTML)
  if (!reduceM) {
    [].forEach.call(d.querySelectorAll('.hero h1, .phero h1'), function (h) {
      var words = h.textContent.trim().split(/\s+/);
      h.setAttribute('aria-label', h.textContent.trim());
      h.innerHTML = words.map(function (w, i) { return '<span class="w" aria-hidden="true" style="--i:' + i + '">' + w + '</span>'; }).join(' ');
    });
  }

  // Cifras que cuentan hasta su valor
  if (!reduceM && 'IntersectionObserver' in window) {
    var nums = [].slice.call(d.querySelectorAll('.trust__list strong, .feat__stats strong')).filter(function (el) { return /^\D*\d+\D*$/.test(el.textContent.trim()); });
    var co = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return; co.unobserve(e.target);
        var el = e.target, m = el.getAttribute('data-f').match(/^(\D*)(\d+)(\D*)$/), to = +m[2], t0 = null;
        (function step(t) {
          if (t0 === null) t0 = t; var k = Math.min(1, (t - t0) / 1300), v = Math.round(to * (1 - Math.pow(1 - k, 3)));
          el.textContent = m[1] + v + m[3]; if (k < 1) requestAnimationFrame(step);
        })(performance.now());
      });
    }, { threshold: 0.6 });
    nums.forEach(function (el) { var f = el.textContent.trim(), m = f.match(/^(\D*)(\d+)(\D*)$/); el.setAttribute('data-f', f); el.textContent = m[1] + '0' + m[3]; co.observe(el); });
  }

  // Paralaje suave en portadas (solo escritorio con puntero fino)
  var pars = [];
  if (!reduceM && window.matchMedia('(min-width:901px) and (hover:hover)').matches) {
    [['.hero__slides', 0.05], ['.phero--foto picture', 0.05], ['.dband__bg', 0.06]].forEach(function (x) {
      [].forEach.call(d.querySelectorAll(x[0]), function (el) { el.setAttribute('data-par', ''); pars.push({ el: el, f: x[1], p: el.parentNode }); });
    });
    if (pars.length) {
      var pt = false;
      var par = function () {
        var vh = window.innerHeight;
        pars.forEach(function (o) {
          var r = o.p.getBoundingClientRect(); if (r.bottom < -50 || r.top > vh + 50) return;
          o.el.style.setProperty('--py', (-(r.top + r.height / 2 - vh / 2) * o.f).toFixed(1) + 'px');
        });
        pt = false;
      };
      window.addEventListener('scroll', function () { if (!pt) { pt = true; requestAnimationFrame(par); } }, { passive: true });
      par();
    }
  }

  // Resplandor que sigue al cursor en tarjetas
  if (window.matchMedia('(hover:hover)').matches && !reduceM) {
    d.addEventListener('pointermove', function (e) {
      var c = e.target.closest && e.target.closest('.card, .tile, .pts li'); if (!c) return;
      var r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });
  }

  // Selector de estilo (solo prototipo): paleta y tipografía por separado
  var est = d.getElementById('est');
  if (est) {
    var eb = d.getElementById('est-btn');
    function setOpt(kind, n) {
      if (n === '1') root.removeAttribute('data-' + kind); else root.setAttribute('data-' + kind, n);
      try { localStorage.setItem('gsc-' + kind, n); } catch (_) {}
      est.querySelectorAll('[data-' + kind + '-op]').forEach(function (o) { o.setAttribute('aria-pressed', o.getAttribute('data-' + kind + '-op') === n); });
    }
    setOpt('paleta', root.getAttribute('data-paleta') || '1');
    setOpt('tipo', root.getAttribute('data-tipo') || '1');
    eb.addEventListener('click', function () { var o = est.classList.toggle('is-open'); eb.setAttribute('aria-expanded', o); });
    est.addEventListener('click', function (e) {
      var p = e.target.closest('[data-paleta-op]'), t = e.target.closest('[data-tipo-op]');
      if (p) setOpt('paleta', p.getAttribute('data-paleta-op'));
      if (t) setOpt('tipo', t.getAttribute('data-tipo-op'));
    });
    d.addEventListener('click', function (e) { if (!est.contains(e.target)) { est.classList.remove('is-open'); eb.setAttribute('aria-expanded', 'false'); } });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') { est.classList.remove('is-open'); eb.focus(); } });
  }

  // Formulario de postulación (maqueta)
  var fp = d.getElementById('form-postula');
  if (fp) fp.addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = d.getElementById('form-ok');
    if (!fp.checkValidity()) { fp.reportValidity(); return; }
    ok.hidden = false;
  });

  // Video bajo demanda: nunca se reproduce solo
  [].slice.call(d.querySelectorAll('.vid__frame')).forEach(function (f) {
    var v = f.querySelector('video'), b = f.querySelector('.vid__play');
    if (!v || !b) return;
    b.addEventListener('click', function () { v.play(); v.focus(); });
    v.addEventListener('play', function () { f.classList.add('is-play'); });
  });
})();
