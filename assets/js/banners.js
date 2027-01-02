/* Banner case page: light motion. Everything is readable without this file. */
(() => {
  const d = document, de = d.documentElement;
  const $ = (s, r = d) => r.querySelector(s), $$ = (s, r = d) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let paused = false;
  window.__rv = 1;

  /* numbers count up once, when they come into view */
  const count = (el, delay) => {
    const raw = el.dataset.count, end = parseInt(raw, 10), node = el.firstChild;
    if (!end || !node || node.nodeType !== 3) return;
    const t0 = performance.now() + delay * 1000 + 120, dur = 700 + Math.min(700, end * 6);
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
    const pending = new Set(all);
    const show = el => {
      if (!pending.delete(el)) return;
      io.unobserve(el);
      const dl = +el.dataset.dl || 0;
      el.style.setProperty('--dl', dl + 's');
      el.classList.add('in');
      (el.dataset.count ? [el] : $$('[data-count]', el)).forEach(n => count(n, dl));
      setTimeout(() => { el.style.setProperty('--dl', '0s'); }, (dl + 1.6) * 1000);
    };
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) show(e.target); }), { rootMargin: '0px 0px -7% 0px', threshold: .01 });
    /* what stands on the first screen comes in at once; the rest waits for the scroll */
    const vh = innerHeight;
    all.forEach(el => { const r = el.getBoundingClientRect(); if (r.width + r.height > 0 && r.top < vh && r.bottom > 0) show(el); else io.observe(el); });
    /* a jump past a block (the End key, a link) must not leave it hidden when the reader comes back up */
    let tq = 0;
    const sweep = () => {
      tq = 0;
      pending.forEach(el => { const r = el.getBoundingClientRect(); if (r.width + r.height > 0 && r.bottom < 0) show(el); });
    };
    addEventListener('scroll', () => { if (!tq && pending.size) tq = setTimeout(sweep, 160); }, { passive: true });
    /* loops (floating gems, the running band) play only in sections that are on screen */
    const lio = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('live', e.isIntersecting)), { rootMargin: '12% 0px 12% 0px' });
    secs.forEach(s => lio.observe(s));
  };
  const fontsReady = d.fonts && d.fonts.ready ? d.fonts.ready : Promise.resolve();
  Promise.race([fontsReady, new Promise(r => setTimeout(r, 1500))]).then(start);

  /* progress line and the small top bar */
  const bar = $('#bar'), prog = $('.prog i'), cover = $('#cover');
  const onScroll = () => {
    const h = de.scrollHeight - innerHeight;
    if (prog) prog.style.setProperty('--p', h > 0 ? (scrollY / h).toFixed(4) : 0);
    if (bar && cover) bar.classList.toggle('on', scrollY > cover.offsetHeight * .7);
  };
  addEventListener('scroll', onScroll, { passive: true });

  /* the running band never moves faster than about 27 px a second, whatever the width of the screen */
  const pace = () => $$('.band-tr, .m-band-tr').forEach(tr => {
    const w = tr.offsetWidth / 4;
    if (w > 0) tr.style.setProperty('--dur', Math.max(30, w / 27).toFixed(1) + 's');
  });
  let rz = 0;
  addEventListener('resize', () => { onScroll(); clearTimeout(rz); rz = setTimeout(pace, 250); }, { passive: true });
  onScroll();
  fontsReady.then(pace); pace();

  /* the slider in the browser mock turns its seven banners, slowly, while it is on screen */
  const sliders = $$('.sld').map(box => {
    const imgs = $$('img', box), dots = $$('i', $('.sdots', box.parentNode) || box);
    const s = { box, i: 0, on: false, t: 0 };
    s.go = k => {
      s.i = (k + imgs.length) % imgs.length;
      imgs.forEach((im, j) => im.classList.toggle('on', j === s.i));
      dots.forEach((dt, j) => dt.classList.toggle('on', j === s.i));
    };
    s.tick = () => {
      clearTimeout(s.t);
      if (!s.on || paused || reduce || d.hidden) return;
      s.t = setTimeout(() => { const nx = imgs[(s.i + 1) % imgs.length]; if (!nx.complete || !nx.naturalWidth) { s.tick(); return; } s.go(s.i + 1); s.tick(); }, 3600);
    };
    return s;
  });
  if (!reduce && 'IntersectionObserver' in window) {
    const sio = new IntersectionObserver(es => es.forEach(e => {
      const s = sliders.find(v => v.box === e.target);
      if (!s) return;
      s.on = e.isIntersecting; s.tick();
    }), { threshold: .35 });
    sliders.forEach(s => sio.observe(s.box));
    d.addEventListener('visibilitychange', () => sliders.forEach(s => s.tick()));
  }

  /* one button stops everything that moves by itself */
  const pp = $('#pp');
  if (pp) pp.addEventListener('click', () => {
    paused = !paused;
    de.classList.toggle('paused', paused);
    pp.setAttribute('aria-pressed', String(paused));
    pp.setAttribute('aria-label', paused ? 'Play motion' : 'Pause motion');
    sliders.forEach(s => s.tick());
  });
})();
