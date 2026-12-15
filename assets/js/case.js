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

  /* Moving layers. The free ends of the lightning at the hero's eyes and the free hair of the two girls are their own
     pictures lying exactly where they were drawn; here they are redrawn on a canvas.
       lightning: it strikes. Every strike bends the drawn line into a new jagged shape, flashes up and dies away;
                  strikes come in short bursts with rests between them, some throw a small fork. The glow at the eyes
                  follows the flashes.
       hair:      it swings softly around the head, more towards the ends and a little later there, with slow gusts;
                  on scrolling it lags behind for a moment and swings back. No ripples.
     Only layers on screen are drawn. Without this script, or with reduced motion, the layers lie still as drawn. */
  const wvs = $$('.wv');
  if (wvs.length && !reduce && 'IntersectionObserver' in window) {
    const items = new Map(), live = new Set(), TAU = 6.28318;
    let raf = 0, lastT = 0, sv = 0, sy = 0; /* sv: scroll speed in px per ms, smoothed */
    const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    wvs.forEach((el, i) => {
      let p = null;
      try { p = JSON.parse(el.dataset.w); } catch (e) { /* no data: the layer stays still */ }
      const img = $('img', el);
      if (!p || !img) return;
      const cv = d.createElement('canvas'), ctx = cv.getContext && cv.getContext('2d');
      if (!ctx) return;
      cv.setAttribute('aria-hidden', 'true');
      el.appendChild(cv);
      const o = { el, img, cv, ctx, p, W: 0, i, ph: i * 1.7, clock: -1, zg: p.k === 'bolt' ? $('.zg', el.parentNode) : null };
      items.set(el, o);
      img.addEventListener('load', () => { o.W = 0; });
    });

    /* ---- lightning ---- */
    const boltFit = o => {
      o.S = o.dpr >= 1.5 ? 2 : 1;
      o.pool = [0, 1, 2, 3, 4].map(k => { const c = (o.pool && o.pool[k]) || d.createElement('canvas'); c.width = o.CW; c.height = o.CH; return c; });
      o.rnd = rng(4099 + o.i * 977);
      o.st = []; o.clock = -1; o.shim = 0;
    };
    const core = (o, u) => { /* height of the drawn core at u (0..1 across the layer), from the points given in the page */
      const cl = o.p.cl;
      let a = cl[0], b = cl[cl.length - 1];
      for (let k = 1; k < cl.length; k++) if (cl[k][0] >= u) { a = cl[k - 1]; b = cl[k]; break; }
      const t = b[0] > a[0] ? Math.max(0, Math.min(1, (u - a[0]) / (b[0] - a[0]))) : 0;
      return (a[1] + (b[1] - a[1]) * t) * o.H;
    };
    const jag = (o, gain) => { /* offsets of one strike, column by column: sharp kinks, nothing where the bolt leaves the head */
      const p = o.p, W = o.W, S = o.S, n = Math.ceil(W / S), out = new Float32Array(n), r = o.rnd, amp = p.amp * W * gain;
      const side = (from, to) => {
        const len = Math.abs(to - from), dir = to > from ? 1 : -1;
        if (len < 4 || !amp) return;
        const k1 = Math.max(3, len * (.15 + .1 * r())), k2 = Math.max(2, len * (.085 + .05 * r())), tilt = (r() * 2 - 1) * .9, K1 = [0], K2 = [0];
        for (let j = Math.ceil(len / k1) + 2; j > 0; j--) K1.push(r() * 2 - 1);
        for (let j = Math.ceil(len / k2) + 2; j > 0; j--) K2.push(r() * 2 - 1);
        for (let dd = 0; dd <= len; dd++) {
          const j1 = dd / k1 | 0, j2 = dd / k2 | 0, u = dd / len, e = Math.min(1, u / .2);
          const v = K1[j1] + (K1[j1 + 1] - K1[j1]) * (dd / k1 - j1) + .24 * (K2[j2] + (K2[j2 + 1] - K2[j2]) * (dd / k2 - j2)) + tilt * u;
          const i = from + dir * dd;
          if (i >= 0 && i < n) out[i] = v * e * e * (3 - 2 * e) * amp;
        }
      };
      side(Math.floor(p.pl * W / S), 0);
      side(Math.ceil(p.pr * W / S), n - 1);
      return out;
    };
    const strike = (o, t, held, gain) => {
      const p = o.p, W = o.W, H = o.H, S = o.S, pad = o.pad, r = o.rnd;
      let c = o.pool.find(c => !o.st.some(s => s.c === c));
      if (!c) c = o.st.shift().c; /* all in use: the oldest gives way */
      const g = c.getContext('2d'), off = jag(o, gain), n = off.length, iL = Math.floor(p.pl * W / S), iR = Math.ceil(p.pr * W / S);
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.shadowBlur = 0; g.clearRect(0, 0, o.CW, o.CH);
      for (let i = 0; i < n; i++) {
        if (i > iL && i < iR) { i = iR - 1; continue; } /* between the ends the bolt lies on the face and belongs to the picture */
        g.drawImage(o.buf, i * S, 0, S, H, pad + i * S, pad + off[i], S, H);
      }
      if (gain && !held && r() < p.fk) { /* a small fork from the core, pointing away from the head */
        const k = r() < .5 ? -1 : 1, pin = (k < 0 ? p.pl : p.pr) * W, far = (k < 0 ? p.cl[0][0] : p.cl[p.cl.length - 1][0]) * W; /* the drawn core ends at 'far' */
        const x0 = pin + (far - pin) * (.25 + .5 * r());
        const y0 = core(o, x0 / W) + off[Math.max(0, Math.min(n - 1, x0 / S | 0))];
        const ang = (k < 0 ? Math.PI : 0) + (r() < .5 ? -1 : 1) * (.4 + .6 * r()), L = W * (.05 + .08 * r());
        let pts = [[x0, y0], [x0 + Math.cos(ang) * L, y0 + Math.sin(ang) * L]];
        for (let it = 0; it < 3; it++) {
          const q = [pts[0]];
          for (let j = 1; j < pts.length; j++) { const a = pts[j - 1], b = pts[j], w = (r() - .5) * .78; q.push([(a[0] + b[0]) / 2 - (b[1] - a[1]) * w, (a[1] + b[1]) / 2 + (b[0] - a[0]) * w], b); }
          pts = q;
        }
        const q = W / 260, line = (w, col, blur, upto) => {
          g.beginPath(); g.moveTo(pad + pts[0][0], pad + pts[0][1]);
          for (let j = 1; j <= upto; j++) g.lineTo(pad + pts[j][0], pad + pts[j][1]);
          g.lineWidth = Math.max(.6, w * q); g.strokeStyle = col; g.shadowBlur = blur * q; g.stroke();
        };
        g.lineCap = g.lineJoin = 'round'; g.globalCompositeOperation = 'lighter'; g.shadowColor = p.gc;
        line(2.2, p.gl, 8, pts.length - 1); line(3.2, p.gl, 7, pts.length >> 1); line(.9, p.gw, 3, (pts.length * .5) | 0); /* glow to the end, bright core only at the root */
        g.shadowBlur = 0; g.globalCompositeOperation = 'source-over';
      }
      o.st.push({ c, t0: t, peak: held ? 1 : .8 + .2 * r(), held, rel: -1 });
    };
    const glow = (s, t) => { /* how bright a strike is at time t: up fast, away slower; a held one stays until the next burst */
      const a = t - s.t0;
      if (a < 0) return 0;
      let e = a < .035 ? s.peak * a / .035 : s.held ? .9 + (s.peak - .9) * Math.exp(-(a - .035) / .09) : s.peak * Math.exp(-(a - .035) / .1);
      if (s.rel >= 0 && t > s.rel) e *= Math.exp(-(t - s.rel) / .12);
      return e;
    };
    const boltDraw = (o, dt) => {
      const r = o.rnd, ctx = o.ctx;
      if (o.clock < 0) { o.clock = 0; strike(o, -1, true, 0); o.next = .25 + .5 * r(); } /* it starts as drawn */
      const t = o.clock += dt;
      while (t >= o.next) {
        const more = r() < .55; /* another strike right after this one, or a rest */
        o.st.forEach(s => { if (s.held && s.rel < 0) s.rel = o.next; });
        strike(o, o.next, !more, 1);
        o.next += more ? .06 + .07 * r() : .45 + .8 * r();
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, o.CW, o.CH);
      o.st = o.st.filter(s => (s.e = glow(s, t)) > .015 || t - s.t0 < .05);
      o.shim = o.shim * .8 + (r() - .5) * .05; /* a faint shimmer while it rests */
      let sum = 0, first = true;
      for (const s of o.st) {
        const a = Math.max(0, Math.min(1, s.e + (s.held && s.rel < 0 ? o.shim : 0)));
        ctx.globalAlpha = a; ctx.globalCompositeOperation = first ? 'source-over' : 'lighter';
        ctx.drawImage(s.c, 0, 0);
        first = false; sum += a;
      }
      ctx.globalAlpha = 1;
      if (o.zg) { const z = Math.max(.04, Math.min(.5, .08 + (sum - .9) * .5)); if (Math.abs(z - (o.zo || 0)) > .012) { o.zo = z; o.zg.style.opacity = z.toFixed(3); } }
    };

    /* ---- hair ---- */
    const swayFit = o => {
      const p = o.p, W = o.W, S = o.dpr >= 1.5 ? 2 : 1, n = Math.ceil(W / S), F = new Float32Array(n), U = new Float32Array(n);
      for (let i = 0; i < n; i++) { const u = Math.max(0, ((i * S + S / 2) / W - p.pr) / (1 - p.pr)); U[i] = u; F[i] = Math.pow(u, p.e); }
      o.S = S; o.F = F; o.U = U; o.sw = 0; o.va = 0;
      if (o.clock < 0) o.clock = 0;
    };
    const swayDraw = (o, dt) => {
      const p = o.p, ctx = o.ctx, W = o.W, H = o.H, pad = o.pad, S = o.S, F = o.F, U = o.U, n = F.length, t = o.clock += dt, R = Math.PI / 180;
      const want = Math.max(-1, Math.min(1, sv * p.sk)) * p.sa, h = Math.min(.05, dt);
      o.va += ((want - o.sw) * 60 - o.va * 11) * h; o.sw += o.va * h; /* a damped spring: it lags, swings back and settles */
      const gust = .68 + .32 * Math.sin(t * TAU / 9.7 + o.ph), cx = p.cx * W;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, o.CW, o.CH);
      ctx.save();
      ctx.beginPath();
      for (let k = 0; k < p.clip.length; k++) { const x = pad + p.clip[k][0] * W, y = pad + p.clip[k][1] * H; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.closePath(); ctx.clip(); /* the hair never draws over the body */
      for (let i = 0; i < n; i++) {
        const f = F[i], sx = i * S;
        if (!f) { /* next to the head nothing moves: one piece */
          let j = i;
          while (j < n && !F[j]) j++;
          ctx.drawImage(o.buf, sx, 0, Math.min(W, j * S) - sx, H, pad + sx, pad, Math.min(W, j * S) - sx, H);
          i = j - 1;
          continue;
        }
        /* the hair turns a little around the point where it leaves the head: every column rises or falls by its share of that
           turn, more towards the ends and a moment later there, so the whole mass bends like a soft rod and never ripples */
        const u = U[i], a = (p.a[0] * Math.sin(TAU * (t / p.T[0] - p.lag * u) + o.ph) + p.a[1] * Math.sin(TAU * (t / p.T[1] - p.lag * 1.5 * u) + o.ph * 2.3)) * gust * f
          + p.a[2] * Math.sin(TAU * (t / p.T[2] - .8 * u) + o.ph * .7) * f * f * f + o.sw * f, sw = Math.min(S, W - sx);
        ctx.drawImage(o.buf, sx, 0, sw, H, pad + sx, pad + a * R * (sx + sw / 2 - cx), sw, H);
      }
      ctx.restore();
    };

    const fit = o => { /* a copy of the layer at the size it has on screen, and a canvas with room around it */
      const r = o.el.getBoundingClientRect();
      if (r.width < 2 || !o.img.complete || !o.img.naturalWidth) return false;
      const dpr = Math.min(2, window.devicePixelRatio || 1), W = Math.round(r.width * dpr), H = Math.round(r.height * dpr), pad = Math.ceil(W * o.p.pad) + 2;
      o.W = W; o.H = H; o.pad = pad; o.dpr = dpr; o.CW = W + 2 * pad; o.CH = H + 2 * pad;
      o.cv.width = o.CW; o.cv.height = o.CH;
      const cs = o.cv.style;
      cs.left = (-pad / W * 100) + '%'; cs.top = (-pad / H * 100) + '%'; cs.width = (o.CW / W * 100) + '%'; cs.height = (o.CH / H * 100) + '%';
      const buf = o.buf || (o.buf = d.createElement('canvas'));
      buf.width = W; buf.height = H;
      const bx = buf.getContext('2d');
      bx.imageSmoothingQuality = 'high';
      bx.drawImage(o.img, 0, 0, W, H);
      (o.p.k === 'bolt' ? boltFit : swayFit)(o);
      return true;
    };
    const paint = (o, dt) => {
      if (!o.W && !fit(o)) return;
      (o.p.k === 'bolt' ? boltDraw : swayDraw)(o, dt);
      if (!o.on) { o.on = 1; o.el.classList.add('on'); } /* from now on the canvas shows the layer, the picture under it is hidden */
    };
    const step = ts => {
      raf = 0;
      if (!live.size) { lastT = 0; return; }
      if (!lastT) { lastT = ts - 16; sy = scrollY; }
      const dt = Math.min(.05, (ts - lastT) / 1000);
      lastT = ts;
      if (dt > 0) {
        const y = scrollY;
        sv += ((y - sy) / (dt * 1000) - sv) * Math.min(1, dt / .09); sy = y;
        live.forEach(o => paint(o, dt));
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
    /* for checks: the state a layer has after T seconds, always the same for the same T */
    window.__wv = { items, live, sim: (o, T, speed) => { o.W = 0; o.clock = -1; sv = speed || 0; if (!fit(o)) return false; for (let t = 0; t < T; t += 1 / 60) paint(o, 1 / 60); return true; } };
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
