/* KVIT case page: blocks come in when they reach the view, the pause button stops the floating pieces,
   the rows of screens can be dragged with a mouse and stepped with two buttons. Without this script everything is visible and the rows scroll natively. */
(function () {
  'use strict';
  var d = document, h = d.documentElement;
  window.__kv = 1;
  var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  // ---- reveal. A row of screens comes in as one when the row reaches the view, so a swipe never meets an empty place.
  var rv = [].slice.call(d.querySelectorAll('.rv'));
  function show(e) { e.classList.add('in'); }
  function showAll(box) { [].forEach.call(box.querySelectorAll('.rv'), show); }
  var rows = [].slice.call(d.querySelectorAll('.row'));
  var single = rv.filter(function (e) { return !e.closest('.row'); });
  if (RM || !('IntersectionObserver' in window)) { rv.forEach(show); }
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        if (e.target.classList.contains('row')) showAll(e.target); else show(e.target);
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    single.forEach(function (e) { io.observe(e); });
    rows.forEach(function (e) { io.observe(e); });
    // a block that never meets the observer (a hidden tab, an odd browser) still appears
    setTimeout(function () {
      single.concat(rows).forEach(function (e) {
        var r = e.getBoundingClientRect();
        if (r.top < innerHeight && r.bottom > 0) { if (e.classList.contains('row')) showAll(e); else show(e); }
      });
    }, 2500);
  }

  // ---- pause button for the floating coins and sparkles
  var pp = d.querySelector('.pp');
  if (pp) {
    if (RM) { pp.style.display = 'none'; }
    else pp.addEventListener('click', function () {
      var p = h.classList.toggle('still');
      pp.setAttribute('data-p', p ? '1' : '0'); pp.setAttribute('aria-label', p ? 'Play motion' : 'Pause motion');
    });
  }

  // ---- a strip that scrolls sideways can be dragged with a mouse
  function draggable(box) {
    var down = false, sx = 0, sl = 0, moved = 0;
    box.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0 || box.scrollWidth - box.clientWidth < 5) return;
      down = true; sx = e.clientX; sl = box.scrollLeft; moved = 0;
    });
    window.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx));
      if (moved > 4) { box.classList.add('drag'); box.scrollLeft = sl - dx; e.preventDefault(); }
    });
    function up() { if (!down) return; down = false; box.classList.remove('drag'); }
    window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    box.addEventListener('dragstart', function (e) { e.preventDefault(); });
  }
  [].forEach.call(d.querySelectorAll('.libwrap'), draggable);

  // ---- rows of screens: two buttons, a counter, the drag
  [].forEach.call(d.querySelectorAll('.rowwrap'), function (w) {
    var row = w.querySelector('.row'), pv = w.querySelector('.pv'), nx = w.querySelector('.nx'), cnt = w.querySelector('.cnt');
    var items = row.children, n = items.length;
    function step() { return n > 1 ? items[1].getBoundingClientRect().left - items[0].getBoundingClientRect().left : row.clientWidth; }
    function sync() {
      var max = row.scrollWidth - row.clientWidth, x = row.scrollLeft, of = max > 4;
      w.classList.toggle('of', of);
      if (pv) pv.disabled = x < 4;
      if (nx) nx.disabled = x > max - 4;
      if (cnt) {
        var s = step(), i = Math.min(n, Math.max(1, Math.round(x / s) + 1));
        if (x > max - 4) { i = Math.max(1, n - Math.max(1, Math.floor((row.clientWidth + 8) / s)) + 1); }
        cnt.textContent = i + ' / ' + n;
      }
    }
    function go(dir) { row.scrollBy({ left: dir * step(), behavior: RM ? 'auto' : 'smooth' }); }
    if (pv) pv.addEventListener('click', function () { go(-1); });
    if (nx) nx.addEventListener('click', function () { go(1); });
    var tick = 0;
    row.addEventListener('scroll', function () { if (!tick) tick = requestAnimationFrame(function () { tick = 0; sync(); }); }, { passive: true });
    window.addEventListener('resize', function () { clearTimeout(row.__t); row.__t = setTimeout(sync, 120); });
    draggable(row);
    sync();
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(sync);
    window.addEventListener('load', sync);
  });
})();
