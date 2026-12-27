/* SUITED case page: moderate motion. Everything is readable without this file. */
(() => {
  const d = document, de = d.documentElement;
  const $ = (s, r = d) => r.querySelector(s), $$ = (s, r = d) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.__rv = 1;

  /* numbers count up once, when they come into view */
  const count = (el, delay) => {
    const raw = el.dataset.count, end = parseInt(raw, 10), node = el.firstChild;
    if (!end || !node || node.nodeType !== 3) return;
    const t0 = performance.now() + delay * 1000 + 120, dur = 800 + Math.min(600, end * 5);
    const tick = t => {
      const p = Math.min(1, Math.max(0, (t - t0) / dur));
      node.nodeValue = String(Math.round(end * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(tick); else node.nodeValue = raw;
    };
    node.nodeValue = '0';
    requestAnimationFrame(tick);
  };

  /* things come in when they are scrolled into view; each one keeps its own short delay */
  const start = () => {
    const all = $$('.rv'), secs = $$('.sec');
    if (reduce || !('IntersectionObserver' in window)) { all.forEach(e => e.classList.add('in')); secs.forEach(s => s.classList.add('live')); return; }
    const seen = (es, ob) => es.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target; ob.unobserve(el);
      const dl = +el.dataset.dl || 0;
      el.style.setProperty('--dl', dl + 's');
      el.classList.add('in');
      if (el.dataset.count) count(el, dl);
      setTimeout(() => { el.style.setProperty('--dl', '0s'); }, (dl + 1.5) * 1000);
    });
    const io = new IntersectionObserver(seen, { rootMargin: '0px 0px -7% 0px', threshold: .01 });
    all.forEach(e => io.observe(e));
    /* loops (floating characters, running bands) play only in sections that are on screen */
    const lio = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('live', e.isIntersecting)), { rootMargin: '12% 0px 12% 0px' });
    secs.forEach(s => lio.observe(s));
  };
  const fontsReady = d.fonts && d.fonts.ready ? d.fonts.ready : Promise.resolve();
  Promise.race([fontsReady, new Promise(r => setTimeout(r, 1500))]).then(start);

  /* soft parallax for chips, dice and background shapes */
  const active = new Set();
  let queued = false;
  const frame = () => {
    queued = false;
    const vh = innerHeight;
    active.forEach(p => {
      /* where the layer rests (its own shift left out) */
      const pr = p.parentNode.getBoundingClientRect(), own = !p.classList.contains('px');
      const top = own ? pr.top + p.offsetTop : pr.top, h = own ? p.offsetHeight : pr.height;
      const c = Math.max(-1, Math.min(1, (top + h / 2 - vh / 2) / vh));
      const k = p.closest('.mf') ? .42 : Math.min(1.2, innerWidth / 1920);
      p.style.setProperty('--py', (-c * (+p.dataset.pa) * k).toFixed(1) + 'px');
    });
  };
  const kick = () => { if (!queued && active.size) { queued = true; requestAnimationFrame(frame); } };
  if (!reduce && 'IntersectionObserver' in window) {
    const pio = new IntersectionObserver(es => {
      es.forEach(e => { e.isIntersecting ? active.add(e.target) : active.delete(e.target); });
      kick();
    }, { rootMargin: '25% 0px 25% 0px' });
    $$('[data-pa]').forEach(el => pio.observe(el));
  }

  /* progress line and the small top bar */
  const bar = $('#bar'), prog = $('.prog i'), cover = $('#cover');
  const onScroll = () => {
    const h = de.scrollHeight - innerHeight;
    if (prog) prog.style.setProperty('--p', h > 0 ? (scrollY / h).toFixed(4) : 0);
    if (bar && cover) bar.classList.toggle('on', scrollY > cover.offsetHeight * .7);
    kick();
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll, { passive: true });
  onScroll();

  /* screens open at full size */
  const dlg = $('#zoom');
  if (dlg) {
    const zi = $('.zoom-in', dlg), zimg = $('img', dlg);
    const show = el => {
      const im = $('img', el); if (!im) return;
      const cur = im.currentSrc || im.src;
      /* the sharp copy exists as AVIF; a browser without AVIF keeps the picture it already shows */
      const src = /\.avif(\?|$)/.test(cur) ? cur.replace(/[^/]+$/, '') + el.dataset.zoom + '-2x.avif' : cur;
      if (!dlg.showModal) { window.open(src, '_blank'); return; }
      zimg.alt = im.alt || ''; zimg.src = src; zi.classList.remove('big'); dlg.showModal(); zi.scrollTop = 0;
    };
    $$('[data-zoom]').forEach(el => {
      const im = $('img', el);
      el.tabIndex = 0; el.setAttribute('role', 'button');
      el.setAttribute('aria-label', 'Open at full size' + (im && im.alt ? ': ' + im.alt : ''));
      el.addEventListener('click', () => show(el));
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(el); } });
    });
    zi.addEventListener('click', e => { if (e.target === zimg) zi.classList.toggle('big'); else dlg.close(); });
    $('.zoom-x', dlg).addEventListener('click', () => dlg.close());
  }
})();
