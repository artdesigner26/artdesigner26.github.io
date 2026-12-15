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
    const seen = (es, ob) => es.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target; ob.unobserve(el);
      let dl = el.dataset.dl ? +el.dataset.dl : Math.max(0, Math.min(.3, e.boundingClientRect.left / innerWidth * .3));
      if (el.dataset.k && /pin-/.test(el.className)) dl = .3 + (+el.dataset.k) * .12;
      el.style.transitionDelay = dl + 's';
      el.classList.add('in');
      if (el.dataset.count) count(el, dl);
      setTimeout(() => { el.style.transitionDelay = ''; }, (dl + 1.3) * 1000);
    });
    const io = new IntersectionObserver(seen, { rootMargin: '0px 0px -6% 0px', threshold: .01 });
    /* a screen that a character stands on appears before its top edge scrolls into view: the character is never seen without it */
    const early = new IntersectionObserver(seen, { rootMargin: '0px 0px 40% 0px', threshold: 0 });
    all.forEach(e => (e.classList.contains('pre') ? early : io).observe(e));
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
      const amp = +p.dataset.pd || (host.classList.contains('char') ? 46 : 26);
      p.__c = c; /* the hair layer reads it: its free end drifts a little more than the body */
      let v = -c * amp * k;
      const edge = p.dataset.pe; /* a picture cut by the edge of its section moves only towards that edge */
      if ((edge === 'b' && v < 0) || (edge === 't' && v > 0)) v = 0;
      p.style.setProperty('--py', v.toFixed(1) + 'px');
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

  /* Moving layers: the free ends of the lightning at the hero's eyes and the hair of the two girls. Each is its own
     picture lying exactly where it was drawn. Here it is redrawn on a canvas in thin columns, and every column is
     shifted a little up or down by slow waves that travel away from the pinned end, where nothing moves at all.
     Only layers on screen are drawn. Without this script the layers lie still and the art is as drawn. */
  const wvs = $$('.wv');
  if (wvs.length && !reduce && 'IntersectionObserver' in window) {
    const items = new Map(), live = new Set();
    let raf = 0, last = 0;
    wvs.forEach((el, i) => {
      let p = null;
      try { p = JSON.parse(el.dataset.w); } catch (e) { /* no data: the layer stays still */ }
      const img = $('img', el);
      if (!p || !img) return;
      const cv = d.createElement('canvas');
      const ctx = cv.getContext && cv.getContext('2d');
      if (!ctx) return;
      cv.setAttribute('aria-hidden', 'true');
      el.appendChild(cv);
      const o = { el, img, cv, ctx, p, W: 0, H: 0, ph: i * 1.7, px: el.closest('.px'), tot: p.w.reduce((n, w) => n + w[2], 0) };
      items.set(el, o);
      img.addEventListener('load', () => { o.W = 0; });
    });
    const fit = o => { /* a copy of the layer at the size it has on screen, and each column's share of the wave */
      const r = o.el.getBoundingClientRect();
      if (r.width < 2 || !o.img.complete || !o.img.naturalWidth) return false;
      const dpr = Math.min(2, window.devicePixelRatio || 1), W = Math.round(r.width * dpr), H = Math.round(r.height * dpr), p = o.p;
      const pad = Math.ceil((p.amp * o.tot + (p.par || 0)) * W) + 2, S = dpr >= 1.5 ? 2 : 1;
      o.W = W; o.H = H; o.pad = pad; o.S = S;
      o.cv.width = W; o.cv.height = H + 2 * pad;
      o.cv.style.top = (-pad / H * 100) + '%'; o.cv.style.height = ((H + 2 * pad) / H * 100) + '%';
      const buf = o.buf || (o.buf = d.createElement('canvas'));
      buf.width = W; buf.height = H;
      const bx = buf.getContext('2d');
      bx.imageSmoothingQuality = 'high';
      bx.drawImage(o.img, 0, 0, W, H);
      const n = Math.ceil(W / S), A = new Float32Array(n), D = new Float32Array(n), e = p.e || 1;
      for (let i = 0; i < n; i++) {
        const u = (i * S + S / 2) / W;
        let t = 0, dist = 0;
        if (u < p.pl) { dist = p.pl - u; t = dist / p.pl; } else if (u > p.pr) { dist = u - p.pr; t = dist / (1 - p.pr); }
        t = Math.pow(Math.min(1, t), e);
        A[i] = t * t * (3 - 2 * t); D[i] = dist;
      }
      o.A = A; o.D = D;
      return true;
    };
    const draw = (o, t) => {
      const ctx = o.ctx, W = o.W, H = o.H, pad = o.pad, S = o.S, A = o.A, D = o.D, buf = o.buf, w = o.p.w, n = A.length;
      const amp = o.p.amp * W, drift = o.p.par ? -o.p.par * W * ((o.px && o.px.__c) || 0) : 0;
      ctx.clearRect(0, 0, W, H + 2 * pad);
      let i = 0;
      while (i < n) {
        if (A[i] === 0) { /* the still part in one piece */
          let j = i;
          while (j < n && A[j] === 0) j++;
          ctx.drawImage(buf, i * S, 0, (j - i) * S, H, i * S, pad, (j - i) * S, H);
          i = j;
          continue;
        }
        let dy = 0;
        for (let k = 0; k < w.length; k++) dy += w[k][2] * Math.sin(6.28318 * (D[i] / w[k][0] - t / w[k][1]) + w[k][3]);
        ctx.drawImage(buf, i * S, 0, S, H, i * S, pad + (dy * amp + drift) * A[i], S, H);
        i++;
      }
      if (!o.on) { o.on = 1; o.el.classList.add('on'); } /* from now on the canvas shows the layer, the picture under it is hidden */
    };
    const step = ts => {
      raf = 0;
      if (!live.size) return;
      if (ts - last >= 15) { /* at most about 60 frames a second */
        last = ts;
        live.forEach(o => { if (o.W || fit(o)) draw(o, ts / 1000 + o.ph); });
      }
      raf = requestAnimationFrame(step);
    };
    const wio = new IntersectionObserver(es => {
      es.forEach(e => { const o = items.get(e.target); if (o) { e.isIntersecting ? live.add(o) : live.delete(o); } });
      if (live.size && !raf) raf = requestAnimationFrame(step);
    }, { rootMargin: '8% 0px 8% 0px' });
    items.forEach(o => wio.observe(o.el));
    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(es => es.forEach(e => { const o = items.get(e.target); if (o) o.W = 0; }));
      items.forEach(o => ro.observe(o.el));
    } else addEventListener('resize', () => items.forEach(o => { o.W = 0; }), { passive: true });
    window.__wv = { items, live, fit, draw }; /* for checks */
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
