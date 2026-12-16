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

  // Selector de estilo (solo prototipo)
  var est = d.getElementById('est');
  if (est) {
    var eb = d.getElementById('est-btn');
    function setEstilo(n) {
      if (n === '1') root.removeAttribute('data-estilo'); else root.setAttribute('data-estilo', n);
      try { localStorage.setItem('gsc-estilo', n); } catch (_) {}
      est.querySelectorAll('[data-estilo-op]').forEach(function (o) { o.setAttribute('aria-pressed', o.getAttribute('data-estilo-op') === n); });
    }
    var cur = root.getAttribute('data-estilo') || '1'; setEstilo(cur);
    eb.addEventListener('click', function () { var o = est.classList.toggle('is-open'); eb.setAttribute('aria-expanded', o); });
    est.addEventListener('click', function (e) { var o = e.target.closest('[data-estilo-op]'); if (o) setEstilo(o.getAttribute('data-estilo-op')); });
    d.addEventListener('click', function (e) { if (!est.contains(e.target)) { est.classList.remove('is-open'); eb.setAttribute('aria-expanded', 'false'); } });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') { est.classList.remove('is-open'); eb.focus(); } });
  }
})();
