/* Home page: wordmark fit, reveals, grid / index switch, hover preview, work viewer, local time. No libraries. */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  window.__rv = 1; // tells the inline head script that this file runs (otherwise it shows everything after a moment)
  var reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var fine = !!(window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches);
  function $(s, p) { return (p || d).querySelector(s); }
  function $$(s, p) { return Array.prototype.slice.call((p || d).querySelectorAll(s)); }

  /* ---------- 1. the big lines always span the column ---------- */
  var PULL = 0.035; // .wm and .cta-a are pulled left by this share of the font size (optical edge)
  function fitOne(el, name) {
    if (!el) return;
    var inner = $('.wm-i', el), host = el.parentNode;
    if (!inner) return;
    var keep = el.style.fontSize;
    el.style.fontSize = '100px';
    var w = inner.getBoundingClientRect().width;
    el.style.fontSize = keep;
    if (!w) return;
    var cs = getComputedStyle(host);
    var avail = host.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    var fs = avail / (w / 100 - PULL);
    if (fs > 0 && isFinite(fs)) root.style.setProperty(name, (Math.floor(fs * 50) / 50) + 'px');
  }
  function fit() { fitOne($('.wm'), '--wm'); fitOne($('.cta-a'), '--wm2'); }
  var raf = 0;
  function fitSoon() { if (raf) return; raf = requestAnimationFrame(function () { raf = 0; fit(); }); }
  fit();
  window.addEventListener('resize', fitSoon);
  window.addEventListener('load', fit);
  if (d.fonts) {
    if (d.fonts.ready) d.fonts.ready.then(fit);
    if (d.fonts.addEventListener) d.fonts.addEventListener('loadingdone', fit);
  }

  /* ---------- 2. reveals ---------- */
  var io = null;
  function watch(list) {
    if (!('IntersectionObserver' in window) || reduce) { list.forEach(function (e) { e.classList.add('in'); }); return; }
    if (!io) {
      io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
      }, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 });
    }
    list.forEach(function (e) { if (!e.classList.contains('in')) io.observe(e); });
  }
  watch($$('.rv, .fd'));

  /* ---------- 3. grid / index ---------- */
  var grid = $('.grid'), index = $('.index'), work = $('#work');
  var viewBtns = $$('.top-view button');
  function setView(v, user) {
    if (!grid || !index) return;
    var ix = v === 'index';
    grid.hidden = ix; index.hidden = !ix;
    viewBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-view') === v)); });
    try { sessionStorage.setItem('am-view', v); } catch (e) { /* private mode */ }
    if (ix) watch($$('.fd', index));
    if (user && work) {
      var top = work.getBoundingClientRect().top; // deep in one view: the other one opens from its beginning
      if (top < 0) window.scrollTo({ top: window.pageYOffset + top - 70, behavior: 'auto' });
    }
  }
  viewBtns.forEach(function (b) { b.addEventListener('click', function () { setView(b.getAttribute('data-view'), true); }); });
  var saved = null;
  try { saved = sessionStorage.getItem('am-view'); } catch (e) { /* ignore */ }
  setView(saved === 'index' ? 'index' : 'grid', false);

  /* ---------- 4. index: a square preview follows the pointer ---------- */
  var peek = $('.peek'), peekImg = peek && $('img', peek);
  if (peek && index && fine) {
    var px = 0, py = 0, tx = 0, ty = 0, run = 0, shown = false;
    var step = function () {
      px += (tx - px) * 0.16; py += (ty - py) * 0.16;
      peek.style.transform = 'translate3d(' + px.toFixed(1) + 'px,' + py.toFixed(1) + 'px,0)';
      run = (shown || Math.abs(tx - px) > 0.5 || Math.abs(ty - py) > 0.5) ? requestAnimationFrame(step) : 0;
    };
    var aim = function (e) {
      var w = peek.offsetWidth, h = peek.offsetHeight;
      var x = e.clientX + 28, y = e.clientY - h * 0.5;
      if (x + w > window.innerWidth - 12) x = e.clientX - w - 28;
      tx = Math.max(12, x);
      ty = Math.max(68, Math.min(window.innerHeight - h - 56, y));
    };
    index.addEventListener('pointermove', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      var row = e.target.closest ? e.target.closest('.ix-a') : null;
      aim(e);
      if (!row) { shown = false; peek.classList.remove('on'); return; }
      var src = row.getAttribute('data-th');
      if (src && peekImg.getAttribute('src') !== src) peekImg.setAttribute('src', src);
      if (!shown) { shown = true; px = tx; py = ty; peek.classList.add('on'); }
      if (!run) run = requestAnimationFrame(step);
    });
    index.addEventListener('pointerleave', function () { shown = false; peek.classList.remove('on'); });
    window.addEventListener('scroll', function () { if (shown) { shown = false; peek.classList.remove('on'); } }, { passive: true });
  }

  /* ---------- 5. viewer ---------- */
  var dlg = $('#vw');
  var items = $$('.tile-a[data-full]').map(function (a, i) { // plain copies: a dataset would turn the index into a string
    var o = { i: i }, k;
    for (k in a.dataset) o[k] = a.dataset[k];
    return o;
  });
  var bySlug = {};
  items.forEach(function (it) { bySlug[it.slug] = it; });
  var cur = -1, direct = false, opener = null;
  var el = dlg ? {
    n: $('#vw-n'), t: $('#vw-t'), m: $('#vw-m'), line: $('#vw-line'), ext: $('#vw-ext'), ext2: $('#vw-ext2'),
    prev: $('#vw-prev'), next: $('#vw-next'), x: $('#vw-x'), pic: $('#vw-pic'), img: $('#vw-img'), state: $('#vw-state'), body: $('.vw-body', dlg)
  } : null;
  var canModal = !!(dlg && typeof dlg.showModal === 'function');

  function slugOfHash() { var h = decodeURIComponent((location.hash || '').slice(1)); return bySlug[h] ? h : ''; }
  function render(i) {
    var it = items[i]; if (!it) return;
    cur = i;
    el.n.textContent = it.n + ' / ' + it.total;
    el.t.textContent = it.name;
    el.m.textContent = it.type + ' · ' + it.kind;
    el.line.textContent = it.line;
    [el.ext, el.ext2].forEach(function (a) {
      if (it.ext) { a.hidden = false; a.href = it.ext; a.firstChild.nodeValue = it.extl + ' '; } else { a.hidden = true; a.removeAttribute('href'); }
    });
    el.prev.disabled = i === 0; el.next.disabled = i === items.length - 1;
    el.pic.classList.remove('ok');
    el.pic.style.aspectRatio = it.fw + ' / ' + it.fh;
    el.state.textContent = 'Loading…';
    el.img.alt = it.title;
    el.img.onload = function () { el.pic.classList.add('ok'); };
    el.img.onerror = function () {
      el.state.innerHTML = 'The picture did not load. <a class="lnk" href="' + it.full + '" target="_blank" rel="noopener">Open it in a new tab</a>';
    };
    el.img.src = it.full;
    if (el.img.complete && el.img.naturalWidth) el.pic.classList.add('ok');
    el.body.scrollTop = 0;
  }
  function openAt(i) {
    render(i);
    if (!dlg.open) { dlg.showModal(); root.classList.add('lock'); }
  }
  function go(delta) {
    var i = cur + delta;
    if (i < 0 || i >= items.length) return;
    render(i);
    try { history.replaceState(history.state, '', '#' + items[i].slug); } catch (e) { /* ignore */ }
  }
  function sync() { // the address decides what is open (back and forward buttons, shared links)
    var s = slugOfHash();
    if (s) openAt(bySlug[s].i);
    else if (dlg.open) dlg.close();
  }
  if (canModal && items.length) {
    d.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a[data-slug]') : null;
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var it = bySlug[a.getAttribute('data-slug')];
      if (!it) return;
      e.preventDefault();
      opener = a; direct = false;
      try { history.pushState({ w: it.slug }, '', '#' + it.slug); } catch (err) { /* ignore */ }
      openAt(it.i);
    });
    el.prev.addEventListener('click', function () { go(-1); });
    el.next.addEventListener('click', function () { go(1); });
    el.x.addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') go(-1); else if (e.key === 'ArrowRight') go(1);
    });
    dlg.addEventListener('close', function () {
      root.classList.remove('lock');
      el.img.removeAttribute('src');
      if (slugOfHash()) {
        if (!direct && history.state && history.state.w) history.back();
        else { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* ignore */ } }
      }
      if (opener && opener.focus) { try { opener.focus({ preventScroll: true }); } catch (e) { opener.focus(); } }
      opener = null;
    });
    window.addEventListener('popstate', sync);
    if (slugOfHash()) { direct = true; sync(); }
  }

  /* ---------- 6. local time in the bottom bar ---------- */
  var clock = $('#clock'), off = $('#gmt');
  if (clock && window.Intl && Intl.DateTimeFormat) {
    var zone = 'Europe/Kyiv', fmt = null, fmtOff = null;
    try { fmt = new Intl.DateTimeFormat('en-GB', { timeZone: zone, hour: '2-digit', minute: '2-digit', hour12: false }); }
    catch (e1) {
      try { zone = 'Europe/Kiev'; fmt = new Intl.DateTimeFormat('en-GB', { timeZone: zone, hour: '2-digit', minute: '2-digit', hour12: false }); } catch (e2) { fmt = null; }
    }
    try { fmtOff = new Intl.DateTimeFormat('en-GB', { timeZone: zone, timeZoneName: 'shortOffset' }); } catch (e3) { fmtOff = null; }
    var tick = function () {
      var now = new Date();
      clock.textContent = fmt.format(now);
      clock.setAttribute('datetime', now.toISOString());
      if (off && fmtOff && fmtOff.formatToParts) {
        var p = fmtOff.formatToParts(now).filter(function (x) { return x.type === 'timeZoneName'; })[0];
        if (p && /GMT/.test(p.value)) off.textContent = p.value;
      }
    };
    if (fmt) { tick(); setInterval(tick, 20000); }
  }
})();
