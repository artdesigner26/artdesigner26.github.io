/* REYVO case page: light motion only. Everything is readable without this file. */
(() => {
  const d = document, de = d.documentElement;
  const $ = (s, r = d) => r.querySelector(s), $$ = (s, r = d) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.__rv = 1;

  /* numbers count up once, when they come into view */
  const count = (el, delay) => {
    const raw = el.dataset.count, end = parseInt(raw, 10), node = el.firstChild;
    if (!end || !node || node.nodeType !== 3) return;
    const pad = /^0/.test(raw) ? raw.length : 1, t0 = performance.now() + delay * 1000 + 120, dur = 900 + Math.min(500, end * 4);
    const tick = t => {
      const p = Math.min(1, Math.max(0, (t - t0) / dur));
      node.nodeValue = String(Math.round(end * (1 - Math.pow(1 - p, 3)))).padStart(pad, '0');
      if (p < 1) requestAnimationFrame(tick); else node.nodeValue = raw;
    };
    node.nodeValue = '0'.padStart(pad, '0');
    requestAnimationFrame(tick);
  };

  /* reveal on scroll */
  const start = () => {
    const all = $$('.rv');
    if (reduce || !('IntersectionObserver' in window)) { all.forEach(e => e.classList.add('in')); return; }
    const cover = $('#cover');
    if (cover) {
      let i = 0;
      $$('.rv', cover).forEach(el => {
        const c = el.classList;
        el.dataset.dl = c.contains('char') ? .1 : c.contains('shot') ? (.28 + (i++) * .14) : c.contains('deco') ? (.5 + (i++) * .09) : (.12 + Math.min(.5, el.getBoundingClientRect().top / innerHeight * .5));
      });
    }
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target; io.unobserve(el);
      let dl = el.dataset.dl ? +el.dataset.dl : Math.max(0, Math.min(.3, e.boundingClientRect.left / innerWidth * .3));
      if (el.dataset.k && /pin-/.test(el.className)) dl = .3 + (+el.dataset.k) * .12;
      el.style.transitionDelay = dl + 's';
      el.classList.add('in');
      if (el.dataset.count) count(el, dl);
      setTimeout(() => { el.style.transitionDelay = ''; }, (dl + 1.3) * 1000);
    }), { rootMargin: '0px 0px -6% 0px', threshold: .01 });
    all.forEach(e => io.observe(e));
  };
  const fontsReady = d.fonts && d.fonts.ready ? d.fonts.ready : Promise.resolve();
  Promise.race([fontsReady, new Promise(r => setTimeout(r, 1400))]).then(start);

  /* soft parallax for characters and game covers */
  const active = new Set();
  let queued = false;
  const frame = () => {
    queued = false;
    const vh = innerHeight, k = Math.min(1.2, innerWidth / 1920);
    active.forEach(p => {
      const host = p.parentNode, r = host.getBoundingClientRect();
      const c = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / vh));
      p.style.setProperty('--py', (c * (host.classList.contains('char') ? -46 : -26) * k).toFixed(1) + 'px');
    });
  };
  const kick = () => { if (!queued && active.size) { queued = true; requestAnimationFrame(frame); } };
  if (!reduce && 'IntersectionObserver' in window) {
    const pio = new IntersectionObserver(es => {
      es.forEach(e => { e.isIntersecting ? active.add(e.target) : active.delete(e.target); });
      kick(); /* also after a jump (anchor link, restored scroll position): never leave a stale offset */
    }, { rootMargin: '25% 0px 25% 0px' });
    $$('.px').forEach(p => pio.observe(p));
  }

  /* lightning at the hero's eyes: its own small layer, bent a little by slow noise, only while it is on screen */
  const zaps = $$('.zap');
  if (zaps.length && !reduce && 'IntersectionObserver' in window) {
    const NS = 'http://www.w3.org/2000/svg', mk = (t, at) => { const e = d.createElementNS(NS, t); for (const k in at) e.setAttribute(k, at[k]); return e; };
    const svg = mk('svg', { width: 0, height: 0, 'aria-hidden': 'true' });
    svg.style.cssText = 'position:absolute;width:0;height:0';
    d.body.appendChild(svg);
    const items = zaps.map((el, i) => {
      const f = mk('filter', { id: 'zapf' + i, x: '-12%', y: '-80%', width: '124%', height: '260%', 'color-interpolation-filters': 'sRGB' });
      const t = mk('feTurbulence', { type: 'fractalNoise', numOctaves: 2, seed: i + 1, result: 'n' });
      const m = mk('feDisplacementMap', { in: 'SourceGraphic', in2: 'n', xChannelSelector: 'R', yChannelSelector: 'G' });
      f.appendChild(t); f.appendChild(m); svg.appendChild(f);
      el.style.filter = 'url(#zapf' + i + ')';
      return { el, t, m };
    });
    const size = () => items.forEach(o => {
      const w = o.el.offsetWidth || 300;
      o.t.setAttribute('baseFrequency', (4.5 / w).toFixed(4) + ' ' + (10 / w).toFixed(4));
      o.m.setAttribute('scale', (w * .055).toFixed(1));
    });
    const live = new Set();
    let timer = 0, n = 0;
    const tick = () => { n++; items.forEach(o => { if (live.has(o.el)) o.t.setAttribute('seed', (n * 7 + 3) % 89 + 1); }); };
    const zio = new IntersectionObserver(es => {
      es.forEach(e => { e.isIntersecting ? live.add(e.target) : live.delete(e.target); });
      size();
      if (live.size && !timer) timer = setInterval(tick, 150);
      else if (!live.size && timer) { clearInterval(timer); timer = 0; }
    });
    zaps.forEach(z => zio.observe(z));
    addEventListener('resize', size, { passive: true });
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

  /* numbered pins and their notes light up together */
  $$('.ab').forEach(ab => {
    const set = (k, on) => $$('[data-k="' + k + '"]', ab).forEach(e => e.classList.toggle('hl', on));
    $$('[data-k]', ab).forEach(el => {
      el.addEventListener('pointerenter', () => set(el.dataset.k, true));
      el.addEventListener('pointerleave', () => set(el.dataset.k, false));
    });
  });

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
    $$('a[data-full]').forEach(a => a.addEventListener('click', e => {
      if (!dlg.showModal || e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      const im = $('img', a);
      zimg.alt = im ? im.alt : ''; zimg.src = a.dataset.full; zi.classList.remove('big'); dlg.showModal(); zi.scrollTop = 0;
    }));
    zi.addEventListener('click', e => { if (e.target === zimg) zi.classList.toggle('big'); else dlg.close(); });
    $('.zoom-x', dlg).addEventListener('click', () => dlg.close());
  }
})();
