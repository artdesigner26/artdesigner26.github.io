/* SAWN case page: every screen plays its key action. Boxes come from the Figma file (design px). */
(function () {
  'use strict';
  var G = {"home":{"w":1440.0,"h":3520.0,"pw":2160,"ph":5280,"field":[128.0,3142.667,260.0,56.0],"valRuns":[[327.33,335.33],[337.33,344.67],[351.33,352.67],[355.33,362.67]],"val":[324.667,3160.667,22.0,20.0],"valStops":[336.0,346.0],"check":[404.0,3142.667,160.0,56.0],"terracotta":[168,72,31],"bar":[752.0,3096.667,488.0,55.333],"spare":[1246.0,3094.667,68.0,59.333],"result":[117.333,3222.0,400.0,37.333],"card":[64.0,2787.333,1312.0,530.0],"shop":[64,616,175,56],"link":[271,633,172,23],"search":[1176,62,44,44],"cartBtn":[1320,62,56,44],"tiles":[[64,1158,230,300],[334,1158,230,300],[605,1158,230,300],[875,1158,230,300],[1146,1158,230,300]],"colors":{"card":[43,33,26],"field":[61,48,39],"page":[244,238,227]}},"cat":{"w":1440.0,"h":1720.0,"pw":2160,"ph":2580,"fab":[326,468,94.667,40.0],"panelR":19.33,"panelSrc":[60,36,540,433],"panel":[326,516,320.0,264.667],"ck":[[348.667,578.667,26.667,26.667],[348.667,618.667,26.667,26.667]],"rows":[[350,540,272,24],[350,580,272,24],[350,620,272,24],[350,660,272,24]],"show":[491,717,131,40],"hover":[64.0,600.0,421.333,502.667],"card1":[64,600,421,502],"card2":[509,600,421,502],"toggle":[1111,378,241,28],"quick":[80.0,944.0,389,39.5]},"pdp":{"w":1440.0,"h":1520.0,"pw":2160,"ph":2280,"fit":[888.0,762.667,488.0,254.0],"no":[888.0,762.667,488.0,296.0],"shift":42.0,"below":[880.0,1016.667,504.0,328.667],"add":[1030.0,1125.333,346.0,56.0],"badge":[1352.0,70.667,24.0,25.333],"change":[1297,799,55,21],"cartBtn":[1320,62,56,44],"swatches":[[888,578,44,44],[940,578,44,44],[992,578,44,44],[1044,578,44,44],[1096,578,44,44],[1148,578,44,44]],"changeNo":[1297,799,55,21]},"cart":{"w":1440.0,"h":1000.0,"pw":2160,"ph":1500,"checkout":[968,632,376,56]},"chk1":{"w":1440.0,"h":1430.6666666666667,"pw":2160,"ph":2146,"btn":[64,1000,273,56]},"chk2":{"w":1440.0,"h":1375.3333333333333,"pw":2160,"ph":2063,"btn":[64,1025,247,56],"radios":[[64,432,808,89],[64,533,808,88],[64,633,808,88],[64,733,808,88]]},"chk3":{"w":1440.0,"h":1399.3333333333333,"pw":2160,"ph":2099,"btn":[64,1127,808,56]},"conf":{"w":1440.0,"h":1000.0,"pw":2160,"ph":1500},"search":{"panel":[0,128,1440,712.0],"queryRuns":5,"fieldColor":[235,226,211],"query":[129.33,189.33,58.0,20.67],"queryStops":[141.0,151.0,161.0,170.33,178.33,185.0],"field":[64,168,1247,64],"clear":[1257,181,40,38],"close":[1355,198],"body":[0,244,1440,596.0],"panelColor":[244,238,227],"icon":[1176,62,44,44],"results":[64,272,1312,503]},"mhome":{"w":390.0,"h":1800.0,"pw":780,"ph":3600,"menuBtn":[338,46,44,44],"items":[[0,64,390,68],[0,132,390,68],[0,200,390,68],[0,268,390,68],[0,336,390,68],[0,404,390,68]],"close":[338,10,44,44],"shop":[20,770,350,56]},"mcat":{"w":390.0,"h":1900.0,"pw":780,"ph":3800,"filterBtn":[20,508,116,40],"card1":[20,656,167,322]},"mpdp":{"w":390.0,"h":3000.0,"pw":780,"ph":6000,"add":[162,1341,208,56],"actions":[20,1341,350,56],"fit":[20,971,350,247],"bar":[390,81],"barBtn":[192,784,178,56]},"msheet":{"sheet":[0,177,390,667],"r":22.0,"ck":[[18.5,279.5,27.0,27.0],[18.5,319.5,27.0,27.0]],"rows":[[20,241,350,24],[20,281,350,24],[20,321,350,24],[20,361,350,24]],"show":[139,587,231,56]}};
  var doc = document, html = doc.documentElement;
  var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var STOP = {stop: 1}, MINS = 0.56, ZMAX = 2.4, paused = RM;
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function mid(b, fx, fy) { return [b[0] + b[2] * (fx == null ? 0.5 : fx), b[1] + b[3] * (fy == null ? 0.5 : fy)]; }
  function pc(v) { return (v * 100).toFixed(4) + '%'; }

  function Demo(el, def) {
    var d = this; d.el = el; d.def = def;
    d.vp = el.querySelector('.vp'); d.stage = el.querySelector('.stage'); d.curw = el.querySelector('.curw'); d.veil = el.querySelector('.veil');
    d.PW = +d.stage.getAttribute('data-w'); d.PH = +d.stage.getAttribute('data-h'); d.VH = +d.stage.getAttribute('data-vh');
    d.phone = el.classList.contains('pd');
    d.layers = {}; d.init = {};
    [].forEach.call(el.querySelectorAll('[data-l]'), function (n) { var k = n.getAttribute('data-l'); d.layers[k] = n; d.init[k] = n.getAttribute('style') || ''; });
    d.btns = [].slice.call(el.querySelectorAll('.steps button')); d.cap = el.querySelector('.cap');
    d.token = 0; d.running = false; d.inView = false; d.forced = false; d.scene = 0;
    d.vx = 0; d.vy = 0; d.cx = d.PW / 2; d.cy = d.VH / 2; d.z = 1; d.visW = d.PW;
    d.btns.forEach(function (b, i) { b.addEventListener('click', function () { d.forced = true; d.stop(); d.play(i); }); });
    d.metrics();
  }
  Demo.prototype.set = function (k, on) { var n = this.layers[k]; if (n) n.classList[on ? 'add' : 'remove']('on'); };
  Demo.prototype.metrics = function () {
    var d = this, w = d.vp.clientWidth; if (!w) return;
    var s = w / d.PW, z = d.phone ? 1 : MINS / s;
    z = z < 1.35 ? 1 : clamp(z, 1.6, ZMAX);   // either the whole page or a clear close-up: a slight zoom would only cut the page edge
    if (paused && !d.started) z = 1;         // motion is off and nothing was played yet: show the whole page
    d.z = z; d.visW = d.PW / z;
    d.vp.style.aspectRatio = (Math.round(d.visW * 100) / 100) + ' / ' + d.VH;
    d.el.style.setProperty('--u', (s * z).toFixed(4));
    d.vx = clamp(d.vx, 0, d.PW - d.visW); d.applyView(0); d.applyCur(0);
  };
  Demo.prototype.applyView = function (ms) {
    var d = this, st = d.stage.style; st.transitionDuration = (ms || 0) + 'ms';
    st.transform = 'translate3d(' + pc(-d.z * d.vx / d.PW) + ',' + pc(-d.z * d.vy / d.PH) + ',0) scale(' + d.z.toFixed(4) + ')';
  };
  Demo.prototype.applyCur = function (ms) {
    var d = this, st = d.curw.style; st.transitionDuration = (ms || 0) + 'ms';
    st.transform = 'translate3d(' + pc(d.cx / d.PW) + ',' + pc(d.cy / (d.phone ? d.VH : d.PH)) + ',0)';
  };
  Demo.prototype.hard = function (fn) { var e = this.el; e.classList.add('nt'); fn(); void e.offsetWidth; e.classList.remove('nt'); };
  Demo.prototype.state = function (at) {
    var d = this, on = at.on || [], k;
    for (k in d.layers) { d.layers[k].setAttribute('style', d.init[k]); d.set(k, on.indexOf(k) >= 0); }
    d.curw.classList.remove('show', 'dn', 'rip');
    d.vy = clamp(at.y || 0, 0, d.PH - d.VH);
    d.vx = d.z > 1 ? clamp((at.x != null ? at.x : (at.cur ? at.cur[0] : d.PW / 2)) - d.visW / 2, 0, d.PW - d.visW) : 0;
    if (at.cur) { d.cx = at.cur[0]; d.cy = at.cur[1]; }
    d.applyView(0); d.applyCur(0);
  };
  Demo.prototype.step = function (i) {
    var d = this; d.scene = i;
    d.btns.forEach(function (b, k) { if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    if (d.cap && d.btns[i]) d.cap.textContent = d.btns[i].getAttribute('data-cap');
  };
  Demo.prototype.api = function (tk) {
    var d = this, a = {};
    function alive() { if (tk !== d.token) throw STOP; }
    a.wait = function (ms) { return new Promise(function (res, rej) { setTimeout(function () { if (tk === d.token) res(); else rej(STOP); }, ms); }); };
    a.after = function (ms, fn) { setTimeout(function () { if (tk === d.token) fn(); }, ms); };
    a.on = function () { alive(); for (var i = 0; i < arguments.length; i++) d.set(arguments[i], true); };
    a.off = function () { alive(); for (var i = 0; i < arguments.length; i++) d.set(arguments[i], false); };
    a.place = function (k, b) { alive(); var n = d.layers[k]; if (!n) return; n.style.left = pc(b[0] / d.PW); n.style.top = pc(b[1] / d.PH); n.style.width = pc(b[2] / d.PW); n.style.height = pc(b[3] / d.PH); };
    a.pan = function (x, ms) { alive(); if (d.z === 1) return; d.vx = clamp(x - d.visW / 2, 0, d.PW - d.visW); d.applyView(ms == null ? 700 : ms); };
    a.look = function (x, ms) { if (d.z === 1) { alive(); return Promise.resolve(); } if (ms == null) ms = 700; a.pan(x, ms); return a.wait(ms + 40); };
    a.move = function (x, y, ms) {
      alive(); var dist = Math.sqrt((x - d.cx) * (x - d.cx) + (y - d.cy) * (y - d.cy));
      if (ms == null) ms = clamp(dist * 0.9 + 260, 380, 1150);
      if (d.z > 1) { var m = d.visW * 0.12; if (x < d.vx + m || x > d.vx + d.visW - m) { d.vx = clamp(x - d.visW / 2, 0, d.PW - d.visW); d.applyView(ms); } }
      d.cx = x; d.cy = y; d.applyCur(ms); return a.wait(ms + 60);
    };
    a.scroll = function (y, ms) {
      alive(); y = clamp(y, 0, d.PH - d.VH); var dy = y - d.vy; if (ms == null) ms = clamp(Math.abs(dy) * 0.9 + 400, 500, 1900);
      d.vy = y; d.applyView(ms); if (!d.phone) { d.cy += dy; d.applyCur(ms); } return a.wait(ms + 80);
    };
    a.click = function (press) {
      alive(); var c = d.curw; c.classList.remove('rip'); void c.offsetWidth; c.classList.add('rip'); c.classList.add('dn');
      setTimeout(function () { c.classList.remove('dn'); }, 130);
      if (press) { d.set(press, true); setTimeout(function () { d.set(press, false); }, 190); }
      return a.wait(320);
    };
    a.type = async function (cover, caret, stops, per, hook) {
      var cv = d.layers[cover], ct = caret && d.layers[caret], end = parseFloat(cv.getAttribute('data-end'));
      for (var i = 0; i < stops.length; i++) {
        await a.wait(per * (0.7 + Math.random() * 0.6));
        var x = stops[i]; cv.style.left = pc(x / d.PW); cv.style.width = pc(Math.max(0, end - x) / d.PW);
        if (ct) ct.style.left = pc(x / d.PW);
        if (hook) hook(i);
      }
      d.set(cover, false);
    };
    a.nav = async function (next, prev, x) {
      alive(); d.veil.classList.add('on'); await a.wait(220);
      d.hard(function () {
        if (next) d.set(next, true); if (prev) d.set(prev, false);
        d.cy -= d.vy; d.vy = 0; if (d.z > 1 && x != null) d.vx = clamp(x - d.visW / 2, 0, d.PW - d.visW);
        d.applyView(0); d.applyCur(0);
      });
      d.veil.classList.remove('on'); await a.wait(400);
    };
    /* phone: a touch dot in viewport coordinates */
    a.tap = async function (x, y, press, fixed) {
      alive(); d.cx = x; d.cy = fixed ? y : y - d.vy; d.applyCur(0); d.curw.classList.add('show'); await a.wait(260);
      d.curw.classList.add('dn'); if (press) { d.set(press, true); setTimeout(function () { d.set(press, false); }, 200); }
      await a.wait(170); d.curw.classList.remove('dn'); await a.wait(110); d.curw.classList.remove('show'); await a.wait(120);
    };
    a.swipe = async function (y, ms) {
      alive(); y = clamp(y, 0, d.PH - d.VH); var dy = y - d.vy; if (ms == null) ms = clamp(Math.abs(dy) * 1.1 + 520, 750, 1800);
      var sy = d.VH * (dy > 0 ? 0.72 : 0.36); d.cx = d.PW * 0.64; d.cy = sy; d.applyCur(0); d.curw.classList.add('show'); await a.wait(210);
      d.cy = clamp(sy - dy * 0.5, d.VH * 0.14, d.VH * 0.86); d.applyCur(ms * 0.5); d.vy = y; d.applyView(ms);
      await a.wait(ms * 0.45); d.curw.classList.remove('show'); await a.wait(ms * 0.55 + 80);
    };
    return a;
  };
  Demo.prototype.play = async function (from) {
    var d = this; if (d.running) return;
    var tk = ++d.token, sc = d.def.scenes, a = d.api(tk), i = from || 0; if (i >= sc.length) i = 0;
    d.running = true; d.el.classList.add('live'); if (!d.started) { d.started = true; d.metrics(); }
    try {
      d.hard(function () { d.veil.classList.add('on'); d.state(sc[i].at); d.step(i); });
      d.veil.classList.remove('on'); await a.wait(340);
      for (;;) {
        for (; i < sc.length; i++) { d.step(i); await sc[i].run(a); }
        await a.wait(600); d.veil.classList.add('on'); await a.wait(240);
        i = 0; d.hard(function () { d.state(sc[0].at); d.step(0); });
        d.veil.classList.remove('on'); await a.wait(460);
      }
    } catch (e) { if (e !== STOP) { d.running = false; throw e; } }
  };
  Demo.prototype.stop = function () { this.token++; this.running = false; };
  Demo.prototype.update = function () {
    var d = this, want = d.inView && (!paused || d.forced) && !doc.hidden;
    if (want && !d.running) d.play(0); else if (!want && d.running) d.stop();
  };

  /* ------------------------------------------------------------ what each screen does */
  var DEF = {};
  var H = G.home, HON = ['cvVal', 'cvRes', 'cvBar', 'cvSpare'], T = H.tiles, TY = T[0][1] - 330;
  function ringBox(t) { return [t[0] - 7, t[1] - 7, t[2] + 14, t[3] + 14]; }
  DEF.home = {scenes: [
    {at: {y: 0, cur: [900, 560], on: HON, x: 300}, run: async function (a) {
      await a.wait(800); var p = mid(H.shop); await a.move(p[0], p[1]); await a.wait(650);
      p = mid(H.link); await a.move(p[0], p[1] + 3); await a.wait(850);
    }},
    {at: {y: 0, cur: mid(H.link), on: HON, x: 300}, run: async function (a) {
      await a.scroll(TY, 1300);
      for (var i = 0; i < 3; i++) {
        a.place('ring', ringBox(T[i])); a.after(240, function () { a.on('ring'); });
        var p = mid(T[i], 0.5, 0.45); await a.move(p[0], p[1], i ? 520 : null); await a.wait(520); a.off('ring'); await a.wait(140);
      }
      await a.wait(260);
    }},
    {at: {y: TY, cur: mid(T[2], 0.5, 0.45), on: HON}, run: async function (a) {
      var f = H.field;
      a.pan(f[0] + 210, 2000); await a.scroll(H.card[1] - 185, 2300); await a.wait(450);
      await a.move(f[0] + f[2] * 0.7, f[1] + f[3] / 2); await a.click(); a.on('caret'); await a.wait(520);
      await a.type('cvVal', 'caret', H.valStops, 300); await a.wait(260); a.off('caret');
      var c = mid(H.check, 0.42); await a.move(c[0], c[1]); await a.wait(260); await a.click('pCheck');
      await a.look(H.bar[0] + H.bar[2] / 2 + 36, 650); a.off('cvBar'); await a.wait(900); a.on('spare'); await a.wait(650);
      await a.look(f[0] + 210, 700); a.off('cvRes'); await a.wait(2800);
    }}
  ]};

  var C = G.cat;
  DEF.catalogue = {scenes: [
    {at: {y: 0, cur: [1010, 430], on: [], x: 350}, run: async function (a) {
      await a.wait(700); var p = mid(C.fab); await a.move(p[0], p[1]); await a.wait(220); await a.click(); a.on('fab', 'panel'); await a.wait(1000);
    }},
    {at: {y: 0, cur: mid(C.fab), on: ['fab', 'panel'], x: 350}, run: async function (a) {
      var r = C.rows; await a.move(r[1][0] + 12, r[1][1] + 12); await a.click(); a.on('ck1'); await a.wait(380);
      await a.move(r[2][0] + 12, r[2][1] + 12, 420); await a.click(); a.on('ck2'); await a.wait(650);
      var p = mid(C.show); await a.move(p[0], p[1]); await a.wait(320); await a.click('pShow'); a.off('panel', 'fab'); await a.wait(900);
    }},
    {at: {y: 0, cur: mid(C.show), on: ['ck1', 'ck2'], x: 350}, run: async function (a) {
      var h = C.hover, c2 = C.card2; await a.scroll(300, 1000);
      a.after(360, function () { a.on('hover'); }); await a.move(h[0] + h[2] * 0.5, h[1] + h[3] * 0.4); await a.wait(1000);
      await a.move(h[0] + h[2] * 0.5, h[1] + h[3] * 0.775, 520); await a.wait(520); await a.click('pQuick'); await a.wait(900);
      a.after(300, function () { a.off('hover'); }); await a.move(c2[0] + c2[2] * 0.5, c2[1] + c2[3] * 0.4); await a.wait(1200);
    }}
  ]};

  var P = G.pdp, PF = [P.fit[0] + 170, P.fit[1] + 46], PN = [P.no[0] + 96, P.no[1] + P.no[3] - 46];
  DEF.product = {scenes: [
    {at: {y: 0, cur: [700, 470], on: [], x: 1130}, run: async function (a) {
      await a.wait(650); await a.scroll(300, 1100); await a.move(PF[0], PF[1]); await a.wait(1400);
    }},
    {at: {y: 300, cur: PF, on: [], x: 1130}, run: async function (a) {
      var c = mid(P.change); await a.move(c[0], c[1]); await a.wait(260); await a.click(); a.on('no', 'below'); await a.wait(1500);
      await a.move(PN[0], PN[1], 700); await a.wait(1500);
    }},
    {at: {y: 300, cur: PN, on: ['no', 'below'], x: 1130}, run: async function (a) {
      var c = mid(P.change); await a.move(c[0], c[1]); await a.wait(240); await a.click(); a.off('no', 'below'); await a.wait(1300);
    }},
    {at: {y: 300, cur: mid(P.change), on: [], x: 1130}, run: async function (a) {
      var b = P.add, k = mid(P.cartBtn); await a.move(b[0] + b[2] * 0.42, b[1] + b[3] / 2); await a.wait(320); await a.click(); a.on('load'); await a.wait(1000); a.off('load');
      a.after(650, function () { a.on('badge'); }); await a.scroll(0, 850); await a.move(k[0] - 6, k[1] + 36, 650); await a.wait(1900);
    }}
  ]};

  DEF.checkout = {scenes: [
    {at: {y: 0, cur: [720, 480], on: [], x: 1150}, run: async function (a) {
      await a.wait(1000); var p = mid(G.cart.checkout); await a.move(p[0], p[1]); await a.wait(450); await a.click('pCart'); await a.nav('chk1', null, 370);
    }},
    {at: {y: 0, cur: mid(G.cart.checkout), on: ['chk1'], x: 370}, run: async function (a) {
      await a.wait(800); await a.scroll(310, 1100); var p = mid(G.chk1.btn); await a.move(p[0], p[1]); await a.wait(380); await a.click('p1'); await a.nav('chk2', 'chk1', 370);
    }},
    {at: {y: 0, cur: [200, 700], on: ['chk2'], x: 370}, run: async function (a) {
      var r = G.chk2.radios[0], p = mid(G.chk2.btn); await a.wait(700); await a.move(r[0] + 30, r[1] + r[3] / 2); await a.wait(650);
      await a.scroll(280, 1000); await a.move(p[0], p[1]); await a.wait(380); await a.click('p2'); await a.nav('chk3', 'chk2', 370);
    }},
    {at: {y: 0, cur: [190, 760], on: ['chk3'], x: 370}, run: async function (a) {
      var p = mid(G.chk3.btn, 0.3); await a.wait(800); await a.scroll(400, 1100); await a.move(p[0], p[1]); await a.wait(420); await a.click('p3'); await a.nav('conf', 'chk3', 420);
    }},
    {at: {y: 0, cur: [300, 720], on: ['conf'], x: 420}, run: async function (a) {
      await a.wait(1100); await a.move(250, 395, 900); await a.wait(2400);
    }}
  ]};

  var S = G.search, SON = ['cvBody', 'cvQuery', 'cvClear'];
  DEF.search = {scenes: [
    {at: {y: 0, cur: [860, 480], on: SON, x: 1200}, run: async function (a) {
      await a.wait(700); var p = mid(S.icon); await a.move(p[0], p[1]); await a.wait(280); await a.click(); a.on('scrim', 'panel', 'caret'); await a.wait(350); await a.look(330, 700); await a.wait(350);
    }},
    {at: {y: 0, cur: mid(S.icon), on: SON.concat(['scrim', 'panel', 'caret']), x: 330}, run: async function (a) {
      await a.type('cvQuery', 'caret', S.queryStops, 170, function (i) { if (i === 2) a.off('cvBody', 'cvClear'); }); await a.wait(1100); a.off('caret');
    }},
    {at: {y: 0, cur: mid(S.icon), on: ['scrim', 'panel'], x: 330}, run: async function (a) {
      await a.move(566, 560, 900); await a.wait(900); await a.look(700, 800); await a.move(892, 560, 700); await a.wait(1100);
      await a.move(S.close[0], S.close[1], 900); await a.wait(300); await a.click(); a.off('panel', 'scrim'); await a.wait(1100);
    }}
  ]};

  var MH = G.mhome, MS = G.msheet, ST = MS.sheet[1];
  DEF.m1 = {scenes: [{at: {y: 0, on: []}, run: async function (a) {
    var b = mid(MH.menuBtn), it = MH.items[0]; await a.wait(900); await a.tap(b[0], b[1]); a.on('menu'); await a.wait(1400);
    await a.tap(118, it[1] + it[3] / 2, 'pItem', true); a.on('cat'); await a.wait(300); a.off('menu'); await a.wait(2000); a.off('cat'); await a.wait(800);
  }}]};
  DEF.m2 = {scenes: [{at: {y: 0, on: []}, run: async function (a) {
    var f = mid(G.mcat.filterBtn), r = MS.rows, s = MS.show; await a.wait(800); await a.tap(f[0], f[1]); a.on('scrim', 'sheet'); await a.wait(1050);
    await a.tap(r[1][0] + 12, ST + r[1][1] + 12, null, true); a.on('ck1'); await a.wait(320);
    await a.tap(r[2][0] + 12, ST + r[2][1] + 12, null, true); a.on('ck2'); await a.wait(650);
    await a.tap(s[0] + s[2] / 2, ST + s[1] + s[3] / 2, 'pShow', true); a.off('sheet', 'scrim'); await a.wait(750);
    await a.swipe(430); await a.wait(1500); await a.swipe(0, 950); await a.wait(300);
  }}]};
  DEF.m3 = {scenes: [{at: {y: 0, on: []}, run: async function (a) {
    var bar = G.mpdp.barBtn; await a.wait(700); await a.swipe(470); await a.wait(750); await a.swipe(1010); await a.wait(1150);
    a.after(560, function () { a.on('bar'); }); await a.swipe(1650); await a.wait(950); await a.swipe(2160); await a.wait(700);
    await a.tap(bar[0] + bar[2] / 2, bar[1] + bar[3] / 2, 'pBar', true); await a.wait(1400);
    a.after(700, function () { a.off('bar'); }); await a.swipe(0, 1500); await a.wait(400);
  }}]};

  function boot() {
    html.classList.add('js');
    var demos = [];
    [].forEach.call(doc.querySelectorAll('[data-demo]'), function (el) { var def = DEF[el.getAttribute('data-demo')]; if (def) { var d = new Demo(el, def); d.vp.__d = d; demos.push(d); } });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          var d = e.target.__d; if (!d) return; var r = e.intersectionRatio, tall = e.intersectionRect.height >= window.innerHeight * 0.6;
          if (r >= 0.5 || tall) d.inView = true; else if (r < 0.22) d.inView = false; d.update();
        });
      }, {threshold: [0, 0.1, 0.22, 0.35, 0.5, 0.65, 0.8, 1]});
      demos.forEach(function (d) { io.observe(d.vp); });
    } else demos.forEach(function (d) { d.inView = true; d.update(); });
    doc.addEventListener('visibilitychange', function () { demos.forEach(function (d) { d.update(); }); });
    if ('ResizeObserver' in window) {
      var ro = new ResizeObserver(function (es) { es.forEach(function (e) { var d = e.target.__d; if (d) d.metrics(); }); });
      demos.forEach(function (d) { ro.observe(d.vp); });
    } else window.addEventListener('resize', function () { demos.forEach(function (d) { d.metrics(); }); });
    var pps = [].slice.call(doc.querySelectorAll('.pp'));
    function msync() { html.classList[paused ? 'add' : 'remove']('still'); pps.forEach(function (b) { b.setAttribute('data-p', paused ? '1' : '0'); b.setAttribute('aria-label', paused ? 'Play motion' : 'Pause motion'); }); }
    pps.forEach(function (b) { b.addEventListener('click', function () { paused = !paused; demos.forEach(function (d) { d.forced = false; if (paused) d.stop(); d.update(); }); msync(); }); });
    msync();
    // hero: the screens lean a little after a fine pointer
    var sc3 = doc.querySelector('.sc3'), intro = doc.querySelector('.intro');
    if (sc3 && intro && !RM && window.matchMedia && window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
      var raf = 0, mx = 0, my = 0;
      intro.addEventListener('pointermove', function (e) {
        var r = intro.getBoundingClientRect();
        mx = clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1); my = clamp((e.clientY - r.top) / r.height * 2 - 1, -1, 1);
        if (!raf) raf = requestAnimationFrame(function () { raf = 0; sc3.style.setProperty('--mx', mx.toFixed(3)); sc3.style.setProperty('--my', my.toFixed(3)); });
      });
      intro.addEventListener('pointerleave', function () { sc3.style.setProperty('--mx', '0'); sc3.style.setProperty('--my', '0'); });
    }
    window.__sawn = demos;
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot); else boot();
})();
