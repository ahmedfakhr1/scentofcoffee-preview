(function () {
  var d = document.documentElement, rm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // intro veil on the first visit, a plain sand cover on repeat visits; both lift once the first-screen images and fonts are ready
  var veil = document.getElementById('veil'), first = d.classList.contains('veil'), hold = d.classList.contains('hold');
  if (veil && (first || hold)) {
    var t0 = performance.now(), MIN = first ? 1200 : 0, CAP = first ? 2500 : 3000, line = veil.querySelector('.veil-line i'), lifted = false;
    var imgs = [].slice.call(document.querySelectorAll('img[data-first]')), total = imgs.length + 1, done = 0;
    var tick = function () { done++; if (line) line.style.width = Math.min(100, done / total * 100) + '%'; };
    var waits = imgs.map(function (i) {
      var p = i.complete && i.naturalWidth ? Promise.resolve() : new Promise(function (r) { i.addEventListener('load', r, { once: true }); i.addEventListener('error', r, { once: true }); });
      return p.then(function () { return i.decode ? i.decode().catch(function () {}) : 0; }).then(tick);
    });
    // every brand face is fetched before the lift, so nothing swaps in later (the script face sits further down the page)
    var faces = [];
    if (document.fonts) document.fonts.forEach(function (f) { faces.push(f.load().catch(function () {})); });
    waits.push(Promise.all(faces).then(function () { return document.fonts ? document.fonts.ready : 0; }).then(tick));
    var lift = function () {
      if (lifted) return; lifted = true;
      setTimeout(function () {
        if (line) line.style.width = '100%';
        try { localStorage.setItem('soc-seen', '1'); } catch (e) {}
        var end = function () { veil.style.display = 'none'; d.classList.remove('veil', 'hold'); };
        if (rm) { end(); return; }
        veil.classList.add('lift'); setTimeout(end, 820);
      }, Math.max(0, MIN - (performance.now() - t0)));
    };
    Promise.all(waits).then(lift); setTimeout(lift, CAP);
  }

  // lazy photos are warmed about a second after load, so nothing waits when it scrolls in
  addEventListener('load', function () { setTimeout(function () { [].forEach.call(document.querySelectorAll('img[loading="lazy"]'), function (i) { i.loading = 'eager'; }); }, 1000); });

  // home, desktop: the header lock-up appears once the hero lock-up has scrolled away
  var top = document.querySelector('.top--home'), hl = document.querySelector('.hero-lockup');
  if (top && hl && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { top.classList.toggle('top--brand', !es[0].isIntersecting); }, { rootMargin: '-72px 0px 0px 0px' }).observe(hl);
  }

  // phone tab bar: hides while scrolling down and over the footer, returns on the way up
  var bar = document.querySelector('.tabbar'), foot = document.querySelector('.foot');
  if (bar) {
    var lastY = scrollY, over = false, q = false;
    var upd = function () { q = false; var y = scrollY; if (Math.abs(y - lastY) > 6) { bar.classList.toggle('tabbar--off', over || (y > lastY && y > 160)); lastY = y; } else if (over) bar.classList.add('tabbar--off'); };
    addEventListener('scroll', function () { if (!q) { q = true; requestAnimationFrame(upd); } }, { passive: true });
    if (foot && 'IntersectionObserver' in window) new IntersectionObserver(function (es) { over = es[0].isIntersecting; bar.classList.toggle('tabbar--off', over); }).observe(foot);
  }

  // the one language control: an AR note
  var dlg = document.getElementById('ar-pop');
  if (dlg) {
    [].forEach.call(document.querySelectorAll('[data-ar]'), function (b) { b.addEventListener('click', function () { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); }); });
    dlg.querySelector('[data-close]').addEventListener('click', function () { dlg.close ? dlg.close() : dlg.removeAttribute('open'); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  }

  // pick your origin
  var card = document.getElementById('origin-card');
  if (card) {
    var nm = card.querySelector('[data-oc-name]'), sc = card.querySelector('[data-oc-score]'), nt = card.querySelector('[data-oc-notes]');
    var btns = [].slice.call(document.querySelectorAll('.origin'));
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        nm.textContent = b.dataset.name;
        sc.hidden = !b.dataset.score; sc.textContent = 'Score ' + b.dataset.score;
        nt.hidden = !b.dataset.notes; nt.textContent = b.dataset.notes;
      });
    });
  }

  // menu: the chip of the section in view is marked, and kept in view in its row
  var chips = [].slice.call(document.querySelectorAll('.chips a'));
  if (chips.length && 'IntersectionObserver' in window) {
    var row = document.querySelector('.chips-row'), byId = {};
    chips.forEach(function (c) { byId[c.getAttribute('href').slice(1)] = c; });
    var mark = function (id) {
      chips.forEach(function (c) { c.classList.toggle('on', c === byId[id]); });
      var c = byId[id]; if (c && row.scrollWidth > row.clientWidth) row.scrollTo({ left: c.offsetLeft - 20, behavior: rm ? 'auto' : 'smooth' });
    };
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) mark(e.target.id); }); }, { rootMargin: '-35% 0px -60% 0px' });
    [].forEach.call(document.querySelectorAll('.sec'), function (s) { io.observe(s); });
  }
})();
