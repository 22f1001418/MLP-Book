/* The inside of a chapter: the opening scene, the spine and the ending.
   The opening starts as the week's number, drawn in dots. The dots then become that week's data and run its
   idea. Weeks 5, 6, 8b, 10 and 11 use the real data already on their page. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement, body = document.body, week = body.dataset.week, Book = window.Book;
  var calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var YEL = '#FCFA70', WHITE = '#ffffff', TAU = Math.PI * 2;
  var wh = function (a) { return 'rgba(255,255,255,' + a + ')'; };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  function rand(s) {                                       // small seeded generator, so a scene looks the same on every visit
    return function () { s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function normal(r) { return Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(TAU * r()); }
  function median(a) { a = a.slice().sort(function (p, q) { return p - q; }); var m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; }
  function quant(a, q) { a = a.slice().sort(function (p, s) { return p - s; }); return a[Math.round((a.length - 1) * q)]; }

  /* ---------- a field of dots that spring to wherever they are told ---------- */
  function Field(canvas, stage, n) {
    var F = this, r = rand(11);
    F.cv = canvas; F.g = canvas.getContext('2d'); F.stage = stage; F.n = n; F.R = { x: 0, y: 0, w: 1, h: 1 };
    ['x', 'y', 'vx', 'vy', 'tx', 'ty', 'r', 'tr', 'k'].forEach(function (p) { F[p] = new Float32Array(n); });
    F.c = new Array(n).fill(WHITE); F.o = new Uint8Array(n);   // o: drawn as an outline
    for (var i = 0; i < n; i++) F.k[i] = .028 + r() * .034;
    F.live = false; F.shown = true; F.raf = 0; F.last = 0; F.push = 0; F.mx = F.my = -1e4;
    F.under = F.over = F.tick = F.layout = null; F.ready = false;
    var ro = new ResizeObserver(function () { F.size(); }); ro.observe(canvas); ro.observe(stage);   // a longer caption shrinks the stage
    new IntersectionObserver(function (e) { F.shown = e[e.length - 1].isIntersecting; F.wake(); }).observe(canvas);
  }
  Field.prototype = {
    size: function () {
      var b = this.cv.getBoundingClientRect(), s = this.stage.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
      if (!b.width) return;
      this.w = b.width; this.h = b.height; this.cv.width = Math.round(b.width * d); this.cv.height = Math.round(b.height * d); this.d = d;
      this.R = { x: s.left - b.left, y: s.top - b.top, w: s.width, h: s.height };
      if (this.layout) { this.layout(); if (calm || !this.ready) this.jump(); }
      this.ready = true; this.draw(); this.wake();
    },
    to: function (i, x, y, r, c, o) { this.tx[i] = x; this.ty[i] = y; this.tr[i] = r; if (c) this.c[i] = c; this.o[i] = o ? 1 : 0; },
    jump: function () { this.x.set(this.tx); this.y.set(this.ty); this.r.set(this.tr); this.vx.fill(0); this.vy.fill(0); },
    go: function () { if (calm) this.jump(); this.draw(); this.wake(); },
    step: function () {
      var F = this, most = 0, near = F.push ? 58 : 0;
      for (var i = 0; i < F.n; i++) {
        var ax = (F.tx[i] - F.x[i]) * F.k[i], ay = (F.ty[i] - F.y[i]) * F.k[i];
        if (near) {
          var dx = F.x[i] - F.mx, dy = F.y[i] - F.my, q = dx * dx + dy * dy;
          if (q < near * near) { q = Math.sqrt(q) || 1; var f = (1 - q / near) * F.push; ax += dx / q * f; ay += dy / q * f; }
        }
        F.vx[i] = (F.vx[i] + ax) * .74; F.vy[i] = (F.vy[i] + ay) * .74;
        F.x[i] += F.vx[i]; F.y[i] += F.vy[i];
        var dr = F.tr[i] - F.r[i]; F.r[i] += dr * .12;
        most = Math.max(most, Math.abs(F.vx[i]) + Math.abs(F.vy[i]), Math.abs(dr));
      }
      return most > .03;
    },
    wake: function () {
      var F = this;
      if (F.raf || !F.shown || calm) return;
      F.raf = requestAnimationFrame(function run(t) {
        F.raf = 0;
        var steps = F.last ? clamp(Math.round((t - F.last) / 16.7), 1, 3) : 1, moving = false;
        F.last = t;
        while (steps--) { if (F.tick) F.tick(); moving = F.step(); }
        F.draw();
        if ((moving || F.live) && F.shown) F.raf = requestAnimationFrame(run); else F.last = 0;
      });
    },
    draw: function () {
      var F = this, g = F.g, sets = {}, i, key;
      g.setTransform(F.d, 0, 0, F.d, 0, 0); g.clearRect(0, 0, F.w, F.h);
      if (F.under) F.under(g);
      for (i = 0; i < F.n; i++) if (F.r[i] > .15) { key = (F.o[i] ? 'o' : 'f') + F.c[i]; (sets[key] = sets[key] || []).push(i); }
      for (key in sets) {
        g.beginPath();
        sets[key].forEach(function (j) { g.moveTo(F.x[j] + F.r[j], F.y[j]); g.arc(F.x[j], F.y[j], F.r[j], 0, TAU); });
        if (key[0] === 'o') { g.strokeStyle = key.slice(1); g.lineWidth = 1.8; g.stroke(); } else { g.fillStyle = key.slice(1); g.fill(); }
      }
      if (F.over) F.over(g);
    },
    /* spread the dots evenly over a word or number */
    glyph: function (text, dim) {
      var F = this, R = F.R, c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true });
      var W = c.width = Math.max(1, Math.round(R.w)), H = c.height = Math.max(1, Math.round(R.h));
      var size = Math.min(H * 1.12, 900);
      g.font = '600 ' + size + 'px Fraunces, Georgia, serif';
      size = Math.min(size, size * W * .92 / g.measureText(text).width);
      g.font = '600 ' + size + 'px Fraunces, Georgia, serif'; g.textAlign = 'center';
      var m = g.measureText(text);
      g.fillText(text, W / 2, H / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
      var px = g.getImageData(0, 0, W, H).data, area = 0, i, x, y;
      for (i = 3; i < px.length; i += 16) if (px[i] > 120) area += 4;
      var s = Math.max(2, Math.sqrt(area / F.n)), pts = [];
      for (var tries = 0; tries < 8; tries++) {
        pts = [];
        for (y = s / 2; y < H; y += s) for (x = s / 2; x < W; x += s) if (px[((y | 0) * W + (x | 0)) * 4 + 3] > 120) pts.push([x, y]);
        if (pts.length <= F.n) break;
        s *= 1.02;
      }
      var r = rand(5);
      for (i = pts.length - 1; i > 0; i--) { var j = r() * (i + 1) | 0, t = pts[i]; pts[i] = pts[j]; pts[j] = t; }
      for (i = 0; i < F.n; i++) { var p = pts[i % pts.length] || [W / 2, H / 2]; F.to(i, R.x + p[0], R.y + p[1], i < pts.length ? s * .36 : 0, dim || WHITE); }
    },
    label: function (text, x, y, o) {
      o = o || {}; var g = this.g;
      g.font = (o.w || 600) + ' ' + (o.s || 15) + 'px ' + (o.serif ? 'Fraunces, Georgia, serif' : 'Figtree, system-ui, sans-serif');
      g.textAlign = o.a || 'left'; g.textBaseline = o.b || 'alphabetic';
      if (o.halo) { g.strokeStyle = o.halo; g.lineWidth = 5; g.lineJoin = 'round'; g.strokeText(text, x, y); }
      g.fillStyle = o.c || WHITE; g.fillText(text, x, y);
    }
  };
  var fieldColour = function () { return getComputedStyle($('.op')).backgroundColor; };

  /* ---------- controls under the scene ---------- */
  function Panel(el, stage) {
    var cap = $('.op-cap', el), ctl = $('.op-ctl', el), P = { used: false, timers: [] };
    P.say = function (t) { if (cap.textContent !== t) cap.textContent = t; };
    P.touch = function () { if (P.used) return; P.used = true; cap.setAttribute('aria-live', 'polite'); P.timers.forEach(clearTimeout); };
    P.later = function (ms, fn) { P.timers.push(setTimeout(function () { if (!P.used) fn(); }, calm ? 0 : ms)); };
    P.button = function (label, fn, pressed) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = label;
      if (pressed != null) b.setAttribute('aria-pressed', pressed);
      b.addEventListener('click', function () { P.touch(); fn(b); });
      ctl.appendChild(b); return b;
    };
    P.choice = function (labels, fn) {
      var bs = labels.map(function (l, i) { return P.button(l, function () { fn(i); }, false); });
      return function (i) { bs.forEach(function (b, j) { b.setAttribute('aria-pressed', i === j); }); };
    };
    P.slider = function (label, min, max, step, value, fn) {
      var l = document.createElement('label'), s = document.createElement('input');
      s.type = 'range'; s.min = min; s.max = max; s.step = step; s.value = value;
      l.append(label, s); ctl.appendChild(l);
      s.addEventListener('input', function () { P.touch(); fn(+s.value); });
      return s;
    };
    P.ctl = ctl; P.stage = stage;
    return P;
  }

  var SCENES = {};

  /* Week 2: four steps that make a messy table usable. The numbers are made up; the arithmetic on them is real. */
  SCENES.week2 = { n: 440, make: function (F, P) {
    var r = rand(8), n = F.n, X = [], Y = [], miss = [], out = [], i, stepNo = 0;
    for (i = 0; i < n; i++) {
      var a = normal(r), b = .72 * a + .6 * normal(r);
      X.push(36 + 9 * a); Y.push(44 + 13 * b); miss.push(i % 14 === 3); out.push(i % 40 === 7 && !miss[i]);
      if (out[i]) Y[i] = 150 + r() * 110;
    }
    var seen = Y.filter(function (v, j) { return !miss[j]; }), mid = median(seen), q1 = quant(seen, .25), q3 = quant(seen, .75), top = q3 + 1.5 * (q3 - q1);
    var fixed = Y.map(function (v, j) { return miss[j] ? mid : Math.min(v, top); });
    var mean = function (v) { return v.reduce(function (p, q) { return p + q; }, 0) / v.length; };
    var sd = function (v) { var m = mean(v); return Math.sqrt(mean(v.map(function (q) { return (q - m) * (q - m); }))); };
    var mx = mean(X), sx = sd(X), my = mean(fixed), sy = sd(fixed);
    var nm = miss.filter(Boolean).length, no = out.filter(Boolean).length;
    var says = ['Raw data. ' + nm + ' values are missing, along the bottom, and ' + no + ' are so large that they squash everything else.',
      'Each gap is filled with the median of the values that are there.',
      'The ' + no + ' outliers are pulled in to the edge of the normal range.',
      'Scaled. Both columns now have mean 0 and standard deviation 1, so neither one dominates.'];
    var unit = function () { return Math.min(F.R.w / 7.2, F.R.h / 6.6); };
    F.under = function (g) {
      var R = F.R; g.strokeStyle = wh(.45); g.lineWidth = 1.5;
      if (stepNo < 3) {
        g.beginPath(); g.moveTo(R.x + 4, R.y + 6); g.lineTo(R.x + 4, R.y + R.h - 40); g.lineTo(R.x + R.w, R.y + R.h - 40); g.stroke();
        F.label('column 2', R.x + 14, R.y + 18, { w: 500 }); F.label('column 1', R.x + R.w, R.y + R.h - 50, { a: 'right', w: 500 });
        if (stepNo === 0) F.label('missing', R.x + R.w, R.y + R.h - 9, { a: 'right', w: 500 });
      } else {
        var cx = R.x + R.w / 2, cy = R.y + R.h / 2, u = unit();
        [1, 2].forEach(function (k) { g.beginPath(); g.arc(cx, cy, u * k, 0, TAU); g.stroke(); F.label(k + ' sd', cx + 7, cy - u * k - 6, { w: 500 }); });
        g.beginPath(); g.moveTo(cx - u * 3.3, cy); g.lineTo(cx + u * 3.3, cy); g.moveTo(cx, cy - u * 3.2); g.lineTo(cx, cy + u * 3.2); g.stroke();
      }
    };
    F.layout = function () {
      var R = F.R, u = unit(), rr = R.w < 420 ? 2.6 : 3.6;
      for (var j = 0; j < n; j++) {
        var px = R.x + 14 + (X[j] - 4) / 66 * (R.w - 20), base = R.y + R.h - 44, py = function (v) { return base - v / 265 * (R.h - 64); };
        if (stepNo === 3) F.to(j, R.x + R.w / 2 + (X[j] - mx) / sx * u, R.y + R.h / 2 - (fixed[j] - my) / sy * u, rr * 1.12, miss[j] || out[j] ? YEL : wh(.9));
        else F.to(j, px, miss[j] ? (stepNo ? py(mid) : R.y + R.h - 14) : py(out[j] && stepNo === 2 ? top : Y[j]), miss[j] || out[j] ? rr * 1.3 : rr, (miss[j] && stepNo < 2) || out[j] ? YEL : wh(.9), miss[j] && !stepNo);
      }
    };
    var mark = P.choice(['Raw', 'Fill gaps', 'Handle outliers', 'Scale'], function (k) { show(k); });
    function show(k) { stepNo = k; mark(k); P.say(says[k]); F.layout(); F.go(); }
    show(calm ? 3 : 0);
    [1, 2, 3].forEach(function (k) { P.later(k * 2600, function () { show(k); }); });
  } };

  /* Week 3: the diamonds table running through one ColumnTransformer. Column counts match the hands-on: 6 in, 19 out. */
  SCENES.week3 = { n: 780, make: function (F, P) {
    var r = rand(4), n = F.n, on = [true, true], run = !calm, T = 0;
    var names = ['carat', 'depth', 'table', 'cut', 'color', 'clarity'];
    var dot = [];
    for (var i = 0; i < n; i++) {
      var col = [0, 1, 2, 3, 4, 4, 4, 5, 5, 5][i % 10], lane = col < 4 ? col : col === 4 ? 4 + (r() * 7 | 0) : 11 + (r() * 8 | 0);
      dot.push({ col: col, lane: lane, p: (i / n + r() * .02) % 1, j: normal(r) });
    }
    var ease = function (t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
    function place(d, p) {
      var R = F.R, y6 = R.y + R.h * (.1 + .8 * (d.col + .5) / 6), y19 = R.y + R.h * (.06 + .88 * (d.lane + .5) / 19), mid = R.y + R.h / 2;
      var box = R.y + R.h * (d.col < 3 ? .3 : .7), y;
      if (p < .3) y = y6 + (box + (d.col % 3 - 1) * 16 - y6) * ease((p - .14) / .16);
      else if (p < .5) y = box + (d.col % 3 - 1) * 16 + (y19 - box - (d.col % 3 - 1) * 16) * ease((p - .38) / .12);
      else if (p < .66) y = y19;
      else y = y19 + (mid + (d.lane - 9) * .6 - y19) * ease((p - .66) / .13);
      if (p > .86) y = mid;
      var wob = d.col < 3 ? (p < .3 ? [14, 5, 9][d.col] : p < .5 ? 5 : 0) : 0;      // unscaled numbers wander, scaled ones do not
      return [R.x + p * R.w, y + d.j * wob * .5];
    }
    F.layout = function () {
      var small = F.R.w < 420;
      dot.forEach(function (d, i) {
        var q = place(d, d.p), dropped = !on[d.col < 3 ? 0 : 1] && d.p > .33;
        F.to(i, q[0], q[1], dropped || d.p > .985 || d.p < .012 ? 0 : small ? 2.1 : 3.1, d.p > .86 ? YEL : d.col < 3 ? WHITE : wh(.72));
      });
    };
    F.tick = function () {
      if (!run) return;
      T++;
      dot.forEach(function (d, i) { d.p += .0011; if (d.p >= 1) { d.p -= 1; var q = place(d, d.p); F.x[i] = q[0]; F.y[i] = q[1]; F.vx[i] = F.vy[i] = 0; F.r[i] = 0; } });
      F.layout();
    };
    for (i = 0; i < n; i++) F.k[i] = .12;
    F.under = function (g) {
      var R = F.R, small = R.w < 420, s = small ? 12 : 15;
      if (!small) names.forEach(function (t, c) { F.label(t, R.x + 2, R.y + R.h * (.1 + .8 * (c + .5) / 6) - 15, { s: 14, w: 500 }); });
      [['scale', .3], ['encode', .7]].forEach(function (b, k) {
        var x = R.x + R.w * .27, y = R.y + R.h * b[1], w = R.w * .15;
        g.fillStyle = wh(on[k] ? .2 : .06); g.beginPath(); g.roundRect(x, y - 38, w, 76, 14); g.fill();
        if (!on[k]) { g.strokeStyle = wh(.6); g.lineWidth = 1.5; g.setLineDash([5, 5]); g.stroke(); g.setLineDash([]); }
        F.label(on[k] ? b[0] : 'drop', x + w / 2, y - 48, { a: 'center', s: s });
      });
      var x0 = R.x + R.w * .79, w0 = R.w * .1;
      g.fillStyle = wh(.2); g.beginPath(); g.roundRect(x0, R.y + R.h / 2 - 46, w0, 92, 14); g.fill();
      F.label('model', x0 + w0 / 2, R.y + R.h / 2 - 56, { a: 'center', s: s });
      F.label('price', R.x + R.w, R.y + R.h / 2 - 18, { a: 'right', s: s, c: YEL });
    };
    function say() {
      var out = (on[0] ? 3 : 0) + (on[1] ? 16 : 0);
      P.say(on[0] && on[1] ? 'Six diamond columns go in. Three are scaled, three become 16 encoded columns, and the model receives 19, from one object.'
        : out ? 'Only ' + out + ' columns reach the model. A column that no step lists is dropped.' : 'No step lists any column, so nothing reaches the model.');
    }
    ['Scale the numbers', 'Encode the grades'].forEach(function (t, k) { P.button(t, function (b) { on[k] = !on[k]; b.setAttribute('aria-pressed', on[k]); say(); F.layout(); F.go(); }, true); });
    if (!calm) { P.button('Pause', function (b) { run = !run; F.live = run; b.textContent = run ? 'Pause' : 'Play'; F.wake(); }); F.live = true; }
    say(); F.layout(); F.go();
  } };

  /* Week 4: a polynomial fitted by least squares, live. Errors are root mean squared, on seen and new points. */
  SCENES.week4 = { n: 620, hit: true, make: function (F, P) {
    var r = rand(21), MAXP = 70, deg = 1, coef = [], all = [];
    var truth = function (x) { return .62 * Math.sin(2.5 * x + .5) + .16 * x; };
    var draw = function (m) { var a = []; while (m--) { var x = r() * 2 - 1; a.push([x, truth(x) + normal(r) * .15]); } return a; };
    var start = draw(18), pts = start.slice(), fresh = draw(300);
    var basis = function (x, d) { var t = [1, x]; for (var k = 2; k <= d; k++) t.push(2 * x * t[k - 1] - t[k - 2]); return t.slice(0, d + 1); };
    function fit(d) {
      var m = d + 1, A = [], i, j, k;
      for (i = 0; i < m; i++) A.push(new Array(m + 1).fill(0));
      pts.forEach(function (p) { var b = basis(p[0], d); for (i = 0; i < m; i++) { for (j = 0; j < m; j++) A[i][j] += b[i] * b[j]; A[i][m] += b[i] * p[1]; } });
      for (i = 0; i < m; i++) A[i][i] += 1e-7;
      for (i = 0; i < m; i++) {
        k = i; for (j = i + 1; j < m; j++) if (Math.abs(A[j][i]) > Math.abs(A[k][i])) k = j;
        var t = A[i]; A[i] = A[k]; A[k] = t;
        for (j = 0; j < m; j++) if (j !== i) { var f = A[j][i] / A[i][i]; for (k = i; k <= m; k++) A[j][k] -= f * A[i][k]; }
      }
      return A.map(function (row, q) { return row[m] / row[q]; });
    }
    var at = function (c, x) { return basis(x, c.length - 1).reduce(function (s, b, k) { return s + b * c[k]; }, 0); };
    var err = function (c, set) { return Math.sqrt(set.reduce(function (s, p) { var e = at(c, p[0]) - p[1]; return s + e * e; }, 0) / set.length); };
    var sx = function (x) { return F.R.x + (x + 1) / 2 * F.R.w; }, sy = function (y) { return F.R.y + F.R.h * (.5 - y * .42); };
    F.layout = function () {
      var small = F.R.w < 420, m = F.n - MAXP;
      for (var i = 0; i < F.n; i++) {
        if (i < MAXP) { if (pts[i]) F.to(i, sx(pts[i][0]), sy(pts[i][1]), small ? 5.5 : 7.5, WHITE); else F.to(i, F.tx[i], F.ty[i], 0); }
        else { var x = (i - MAXP) / (m - 1) * 2 - 1, y = sy(at(coef, x)), ok = y > F.R.y - 14 && y < F.R.y + F.R.h + 14; F.to(i, sx(x), clamp(y, F.R.y - 14, F.R.y + F.R.h + 14), ok ? 2.4 : 0, YEL); }
      }
    };
    var slide = P.slider('Degree', 1, 12, 1, 1, function (v) { show(v); });
    function show(d) {
      deg = d; slide.value = d; coef = fit(d);
      var news = []; for (var k = 1; k <= 12; k++) news.push(err(fit(k), fresh));
      var best = news.indexOf(Math.min.apply(null, news)) + 1, here = news[d - 1], far = here > news[best - 1] * 1.15;
      P.say('Degree ' + d + '. Error on the ' + pts.length + ' points it saw: ' + err(coef, pts).toFixed(2) + '. On new points: ' + (here > 9.99 ? 'over 10' : here.toFixed(2)) + '. ' +
        (!far ? 'A good fit.' : d < best ? 'Too stiff to follow the pattern.' : 'It is memorising the noise.'));
      F.layout(); F.go(); return best;
    }
    P.button('Start again', function () { pts = start.slice(); show(deg); });
    P.click = function (x, y) {
      P.added = true;
      if (pts.length >= MAXP) pts.splice(start.length, 1);
      pts.push([(x - F.R.x) / F.R.w * 2 - 1, (.5 - (y - F.R.y) / F.R.h) / .42]); show(deg);
    };
    F.over = function () { if (!P.added) F.label((matchMedia('(hover:none)').matches ? 'Tap' : 'Click') + ' to add a point', F.R.x + F.R.w, F.R.y + F.R.h - 6, { a: 'right', w: 500 }); };
    var best = show(1);
    if (calm) show(best); else { P.later(2000, function () { show(best); }); P.later(4400, function () { show(12); }); P.later(7200, function () { show(best); }); }
  } };

  /* Week 5: districts from this page's own sample of the California Housing data. */
  SCENES.week5 = { n: 1500, hit: true, make: function (F, P) {
    var S = D.sample.filter(function (_, i) { return i % 2 === 0; }).slice(0, F.n), view = 0, hot = -1;
    var price = S.map(function (d) { return d[8]; }), cuts = [.2, .4, .6, .8].map(function (q) { return quant(price, q); });
    var tint = [wh(.34), wh(.52), wh(.75), '#fbfabb', YEL];
    var band = function (v) { var k = 0; while (k < 4 && v > cuts[k]) k++; return k; };
    var mx = 0, my = 0, sxy = 0, sxx = 0;
    S.forEach(function (d) { mx += d[0] / S.length; my += d[8] / S.length; });
    S.forEach(function (d) { sxy += (d[0] - mx) * (d[8] - my); sxx += (d[0] - mx) * (d[0] - mx); });
    var slope = sxy / sxx, icpt = my - slope * mx;
    var ix = function (v) { return F.R.x + 34 + v / 11 * (F.R.w - 40); }, iy = function (v) { return F.R.y + F.R.h - 34 - v / 5.2 * (F.R.h - 50); };
    F.layout = function () {
      var R = F.R, lon = [-124.4, -114.2], lat = [32.4, 42.05], c = Math.cos(37 * Math.PI / 180);
      var s = Math.min(R.w / ((lon[1] - lon[0]) * c), R.h / (lat[1] - lat[0])), ox = R.x + (R.w - (lon[1] - lon[0]) * c * s) / 2, oy = R.y + (R.h - (lat[1] - lat[0]) * s) / 2;
      S.forEach(function (d, i) {
        var b = band(d[8]), r = (R.h < 330 ? 1.7 : 2.3) + b * .45;
        if (view) F.to(i, ix(Math.min(d[0], 11)), iy(d[8]), r, tint[b]);
        else F.to(i, ox + (d[7] - lon[0]) * c * s, oy + (lat[1] - d[6]) * s, r, tint[b]);
      });
    };
    F.under = function (g) {
      if (!view) return;
      g.strokeStyle = wh(.5); g.lineWidth = 1.5; g.beginPath(); g.moveTo(ix(0), F.R.y + 10); g.lineTo(ix(0), iy(0)); g.lineTo(ix(11), iy(0)); g.stroke();
      F.label('median house value', ix(0) + 10, F.R.y + 20, { w: 500 }); F.label('median income', ix(11), iy(0) + 24, { a: 'right', w: 500 });
    };
    F.over = function (g) {
      if (view) { g.strokeStyle = WHITE; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(ix(0), iy(icpt)); var e = Math.min(11, (5.2 - icpt) / slope); g.lineTo(ix(e), iy(icpt + slope * e)); g.stroke(); }
      if (hot >= 0) { g.strokeStyle = WHITE; g.lineWidth = 3; g.beginPath(); g.arc(F.x[hot], F.y[hot], 11, 0, TAU); g.stroke(); }
    };
    var mark = P.choice(['On the map', 'Income against value'], function (k) { show(k); });
    function rest() {
      P.say(view ? 'The same districts. Each extra $10,000 of median income goes with about $' + num(Math.round(slope * 100) * 1000) + ' more in median house value.'
        : num(S.length) + ' districts, placed by latitude and longitude. The yellow ones are the most expensive, and they hug the coast.');
    }
    function show(k) { view = k; hot = -1; mark(k); rest(); F.layout(); F.go(); }
    P.move = function (x, y) {
      var b = 16 * 16, was = hot; hot = -1;
      for (var i = 0; i < S.length; i++) { var q = (F.x[i] - x) * (F.x[i] - x) + (F.y[i] - y) * (F.y[i] - y); if (q < b) { b = q; hot = i; } }
      if (hot === was) return;
      if (hot >= 0) { var d = S[hot]; P.say('A district at ' + d[6].toFixed(1) + '° N, ' + (-d[7]).toFixed(1) + '° W. Median income $' + num(Math.round(d[0] * 10) * 1000) + ', median house value $' + num(Math.round(d[8] * 100) * 1000) + '.'); }
      else rest();
      F.draw();
    };
    show(0); P.later(5200, function () { show(1); }); P.later(10400, function () { show(0); });
  } };

  /* Week 6: 784 dots, one per pixel, rearranged into real MNIST test digits. */
  SCENES.week6 = { n: 784, make: function (F, P) {
    var at = [], cell = [], digit = -1, turn = {}, px, i;       // at: which dot sits in each cell
    for (i = 0; i < 784; i++) { at[i] = i; cell[i] = i; F.k[i] = .035 + F.k[i] * .6; }
    var read = function (s) {                               // the page packs two pixels into each byte
      var b = atob(s), out = new Uint8Array(784);
      for (var q = 0; q < b.length; q++) { var v = b.charCodeAt(q); out[2 * q] = (v >> 4) * 17; out[2 * q + 1] = (v & 15) * 17; }
      return out;
    };
    F.push = 5;
    F.layout = function () {
      if (!px) return;
      var R = F.R, u = Math.min(R.w, R.h) / 28, ox = R.x + (R.w - u * 28) / 2, oy = R.y + (R.h - u * 28) / 2;
      for (var c = 0; c < 784; c++) {
        var v = px[c] / 255;
        F.to(at[c], ox + (c % 28 + .5) * u, oy + ((c / 28 | 0) + .5) * u, v > .08 ? u * (.16 + .36 * v) : u * .09, v > .75 ? YEL : v > .08 ? WHITE : wh(.5));
      }
    };
    var mark = P.choice([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], function (d) { show(d); });
    $$('button', P.ctl).forEach(function (b, d) { b.className = 'op-dg'; b.setAttribute('aria-label', 'Show a handwritten ' + d); });
    function show(d) {
      var list = D.samples[d], old = px, k = turn[d] = d === digit || turn[d] == null ? ((turn[d] == null ? -1 : turn[d]) + 1) % list.length : turn[d];
      px = read(list[k]); digit = d; mark(d);
      if (old) {                                             // ink that is no longer needed here walks to where it is needed next
        var ang = function (c) { return Math.atan2((c / 28 | 0) - 13.5, c % 28 - 13.5); }, by = function (a, b) { return ang(a) - ang(b); };
        var give = [], want = [];
        for (var c = 0; c < 784; c++) { if (old[c] > 20 && px[c] <= 20) give.push(c); if (px[c] > 20 && old[c] <= 20) want.push(c); }
        give.sort(by); want.sort(by);
        for (var q = 0; q < Math.min(give.length, want.length); q++) { var a = give[q], b = want[q], t = at[a]; at[a] = at[b]; at[b] = t; }
      }
      var ink = px.reduce(function (s, v) { return s + (v > 0); }, 0);
      P.say('A real test image, labelled ' + d + '. To the model it is a row of 784 numbers, and only ' + ink + ' of them are not zero.');
      F.layout(); F.go();
    }
    show(6);
    [7, 8, 9, 6].forEach(function (d, k) { P.later((k + 1) * 2300, function () { show(d); }); });
  } };

  /* Week 7: 400 made-up orders with scores. The threshold is yours; every count is recomputed as it moves. */
  SCENES.week7 = { n: 400, hit: true, make: function (F, P) {
    var r = rand(15), late = 90, S = [], cut = .5, i;
    for (i = 0; i < F.n; i++) { var L = i < late; S.push({ late: L, s: clamp((L ? .66 : .33) + normal(r) * (L ? .165 : .15), .01, .985) }); }
    var X = function (s) { return F.R.x + s * F.R.w; };
    F.layout = function () {
      var bins = 40, up = new Array(bins).fill(0), down = new Array(bins).fill(0), R = F.R, u = Math.min(R.w / bins, R.h * .56 / 27), rr = u * .4, mid = R.y + R.h * .4;
      S.map(function (o, j) { return j; }).sort(function (a, b) { return S[a].s - S[b].s; }).forEach(function (j) {
        var o = S[j], b = Math.min(bins - 1, o.s * bins | 0), k = o.late ? up[b]++ : down[b]++, flag = (b + .5) / bins >= cut; o.flag = flag;
        F.to(j, X((b + .5) / bins), o.late ? mid - 14 - (k + .5) * u : mid + 14 + (k + .5) * u, rr, o.late === flag ? (flag ? YEL : wh(.62)) : o.late ? WHITE : YEL, o.late !== flag);
      });
    };
    F.under = function (g) {
      var R = F.R, mid = R.y + R.h * .4;
      g.fillStyle = wh(.1); g.fillRect(X(cut), R.y, R.x + R.w - X(cut), R.h);
      g.strokeStyle = wh(.5); g.lineWidth = 1.5; g.beginPath(); g.moveTo(R.x, mid); g.lineTo(R.x + R.w, mid); g.stroke();
      F.label('really late', R.x, mid - 14, { w: 500 }); F.label('really on time', R.x, R.y + R.h - 6, { w: 500 });
    };
    F.over = function (g) {
      var R = F.R, x = X(cut);
      g.strokeStyle = YEL; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, R.y); g.lineTo(x, R.y + R.h); g.stroke();
      g.fillStyle = YEL; g.beginPath(); g.arc(x, R.y + R.h, 9, 0, TAU); g.fill();
      F.label(cut < .8 ? 'flagged late' : 'flagged', cut < .8 ? x + 12 : x - 12, R.y + 14, { a: cut < .8 ? 'left' : 'right', c: YEL });
    };
    var slide = P.slider('Flag as late when the score is at least', 0, 1, .025, .5, function (v) { show(v); });
    function show(v) {
      cut = Math.round(v * 40) / 40; slide.value = cut; F.layout();
      var tp = 0, fp = 0; S.forEach(function (o) { if (o.flag) { if (o.late) tp++; else fp++; } });
      P.say('At ' + cut.toFixed(2) + ' the model catches ' + tp + ' of the ' + late + ' late orders, so recall is ' + (tp / late).toFixed(2) + '. ' +
        (tp + fp ? 'It raises ' + fp + ' false alarms, so precision is ' + (tp / (tp + fp)).toFixed(2) + '.' : 'It flags nothing, so precision is not defined.') + ' Outlined dots are its mistakes.');
      F.go();
    }
    P.move = function (x) { P.touch(); show(clamp((x - F.R.x) / F.R.w, 0, 1)); };
    show(calm ? .5 : .15);
    if (!calm) for (i = 1; i <= 14; i++) (function (k) { P.later(700 + k * 110, function () { show(.15 + .025 * k); }); })(i);
  } };

  /* Week 8, text: the dots spell your sentence, then fall into one column per word. */
  SCENES.week8 = { n: 1500, make: function (F, P) {
    var text = 'the good, the bad and the ugly', view = 0, words = [], vocab = [];
    function parse() {
      words = text.split(/\s+/).filter(Boolean).slice(0, 12).map(function (w) { return { show: w, t: ((w.toLowerCase().match(/[a-z0-9'’]{2,}/) || [''])[0]) }; });
      vocab = words.map(function (w) { return w.t; }).filter(function (t, i, a) { return t && a.indexOf(t) === i; }).sort();
    }
    function spell() {
      var R = F.R, W = Math.max(1, R.w | 0), H = Math.max(1, R.h | 0), c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }), size = 190, lines, x, y;
      c.width = W; c.height = H;
      for (; size > 14; size -= 4) {                        // the largest size at which the sentence fits
        g.font = '600 ' + size + 'px Fraunces, Georgia, serif'; lines = [[]]; x = 0; var sp = size * .26, fits = true;
        words.forEach(function (w) { var q = g.measureText(w.show).width; if (q > W) fits = false; if (x && x + q > W) { lines.push([]); x = 0; } lines[lines.length - 1].push([w, x, q]); x += q + sp; });
        if (fits && lines.length * size * 1.02 < H * .94) break;
      }
      y = (H - lines.length * size * 1.02) / 2 + size * .82;
      var total = 0;
      g.font = '600 ' + size + 'px Fraunces, Georgia, serif';
      lines.forEach(function (l) { l.forEach(function (o) { o[0].box = [o[1], y, o[2]]; total += o[2]; }); y += size * 1.02; });
      var used = 0;
      words.forEach(function (w, wi) {
        g.clearRect(0, 0, W, H); g.fillText(w.show, w.box[0], w.box[1]);
        var bx = Math.max(0, w.box[0] | 0), by = Math.max(0, w.box[1] - size | 0), bw = Math.min(W - bx, Math.ceil(w.box[2]) + 2), bh = Math.min(H - by, size * 1.35 | 0);
        if (bw < 1 || bh < 1) { w.dots = []; return; }
        var px = g.getImageData(bx, by, bw, bh).data, area = 0, i, pts, want = wi === words.length - 1 ? F.n - used : Math.floor(F.n * w.box[2] / total);
        for (i = 3; i < px.length; i += 4) if (px[i] > 120) area++;
        var s = Math.max(1.5, Math.sqrt(area / Math.max(1, want)));
        for (var t = 0; t < 12; t++) { pts = []; for (var yy = s / 2; yy < bh; yy += s) for (var xx = s / 2; xx < bw; xx += s) if (px[((yy | 0) * bw + (xx | 0)) * 4 + 3] > 120) pts.push([bx + xx, by + yy]); if (pts.length <= want) break; s *= 1.02; }
        w.dots = pts; w.s = s; w.from = used; used += want; w.to = used;
      });
    }
    F.layout = function () {
      var R = F.R, seen = {}, most = 1, i;
      spell();
      words.forEach(function (w) { if (w.t) { seen[w.t] = (seen[w.t] || 0) + 1; most = Math.max(most, seen[w.t]); } });
      for (i = 0; i < F.n; i++) F.to(i, F.tx[i] || R.x + R.w / 2, F.ty[i] || R.y + R.h / 2, 0);
      var lvl = {}, cw = R.w / Math.max(1, vocab.length), uh = Math.min((R.h - 70) / Math.max(3, most), 130), bw = Math.min(cw * .74, 110);
      words.forEach(function (w) {
        var col = vocab.indexOf(w.t), k = w.t ? (lvl[w.t] = (lvl[w.t] || 0) + 1) : 0, per = Math.max(1, Math.round(Math.sqrt((w.to - w.from) * bw / uh))), rows = Math.ceil(w.dots.length / per);
        w.dots.forEach(function (d, j) {
          if (!view) F.to(w.from + j, R.x + d[0], R.y + d[1], w.s * .4, WHITE);
          else if (col < 0) F.to(w.from + j, R.x + d[0], R.y + R.h + 60, 0);
          else F.to(w.from + j, R.x + (col + .5) * cw - bw / 2 + (j % per + .5) * bw / per, R.y + R.h - 40 - (k - 1) * uh - ((j / per | 0) + .5) * (uh - 8) / rows, Math.min(3.6, bw / per * .4), seen[w.t] > 1 ? YEL : WHITE);
        });
      });
      F.seen = seen; F.geo = [cw, uh];
    };
    F.under = function () {
      if (!view || !F.geo) return;
      var R = F.R, cw = F.geo[0], small = cw < 62;
      vocab.forEach(function (v, i) {
        var x = R.x + (i + .5) * cw, y = R.y + R.h - 34;
        F.label(small && v.length > 6 ? v.slice(0, 5) + '…' : v, x, R.y + R.h - 14, { a: 'center', s: small ? 12 : 16 });
        F.label(String(F.seen[v]), x, y - F.seen[v] * F.geo[1] - 14, { a: 'center', s: 26, serif: true, c: F.seen[v] > 1 ? YEL : WHITE });
      });
    };
    var mark = P.choice(['Read it', 'Count it'], function (k) { show(k); });
    var box = document.createElement('input'); box.type = 'text'; box.value = text; box.maxLength = 60; box.spellcheck = false; box.setAttribute('aria-label', 'Your own sentence');
    P.ctl.appendChild(box);
    box.addEventListener('input', function () { P.touch(); text = box.value; parse(); show(view); });
    function show(k) {
      view = k; mark(k);
      var top = vocab.slice(), n = {};
      words.forEach(function (w) { n[w.t] = (n[w.t] || 0) + 1; }); top.sort(function (a, b) { return n[b] - n[a]; });
      P.say(!words.length ? 'Type a sentence to see it in dots.' : !k ? 'A sentence, the way you read it.'
        : !vocab.length ? 'No word here has two letters or more, so there is nothing to count.'
          : 'The same sentence as ' + vocab.length + ' counts. The order is gone' + (n[top[0]] > 1 ? ', but “' + top[0] + '” still shows up ' + n[top[0]] + ' times.' : ', and every word counts once.'));
      F.layout(); F.go();
    }
    parse(); show(0); P.later(2600, function () { show(1); });
  } };

  /* Week 8, images: this page's photograph as brightness values, one dot per square. */
  SCENES['week8-images'] = { n: 1848, hit: true, make: function (F, P) {
    var sizes = [16, 32, 56], cols = 56, rows = 33, val = [], img = new Image(), lens = null, ok = false;
    function sample() {
      rows = Math.round(cols * img.naturalHeight / img.naturalWidth);
      var c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); c.width = cols; c.height = rows; g.imageSmoothingQuality = 'high';
      g.drawImage(img, 0, 0, cols, rows); var p = g.getImageData(0, 0, cols, rows).data; val = [];
      for (var i = 0; i < cols * rows; i++) val.push(Math.round(.299 * p[i * 4] + .587 * p[i * 4 + 1] + .114 * p[i * 4 + 2]));
    }
    var geo = function () { var R = F.R, u = Math.min(R.w / cols, R.h / rows); return [R.x + (R.w - u * cols) / 2, R.y + (R.h - u * rows) / 2, u]; };
    F.layout = function () {
      if (!ok) return;
      var q = geo(), N = cols * rows;
      for (var i = 0; i < F.n; i++) { var c = i % N, v = val[c] / 255; F.to(i, q[0] + (c % cols + .5) * q[2], q[1] + ((c / cols | 0) + .5) * q[2], i < N ? Math.max(.5, q[2] * .6 * Math.pow(v, .75)) : 0, WHITE); }
    };
    F.over = function (g) {
      if (!ok) return;
      var q = geo(), u = 34, rad = F.R.w < 420 ? 62 : 86, L = lens || [q[0] + q[2] * cols * .47, q[1] + q[2] * rows * .34];
      var cx = clamp(Math.floor((L[0] - q[0]) / q[2]), 0, cols - 1), cy = clamp(Math.floor((L[1] - q[1]) / q[2]), 0, rows - 1);
      g.save(); g.beginPath(); g.arc(L[0], L[1], rad, 0, TAU); g.fillStyle = '#0a0e24'; g.fill(); g.clip();
      for (var y = -3; y <= 3; y++) for (var x = -3; x <= 3; x++) {
        var a = cx + x, b = cy + y; if (a < 0 || b < 0 || a >= cols || b >= rows) continue;
        var v = val[b * cols + a];
        g.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')'; g.fillRect(L[0] + (x - .5) * u, L[1] + (y - .5) * u, u - 1, u - 1);
        F.label(String(v), L[0] + x * u, L[1] + y * u + .5, { a: 'center', b: 'middle', s: 13, c: v > 125 ? '#121731' : WHITE });
      }
      g.restore(); g.strokeStyle = YEL; g.lineWidth = 4; g.beginPath(); g.arc(L[0], L[1], rad, 0, TAU); g.stroke();
    };
    var mark = P.choice(sizes.map(function (s) { return s + ' across'; }), function (k) { show(k); });
    function show(k) {
      cols = sizes[k]; mark(k); sample();
      P.say(num(cols * rows) + ' squares, each one a number from 0 to 255. A brighter square makes a bigger dot. Move the lens to read the numbers.');
      F.layout(); F.go();
    }
    P.move = function (x, y) { P.touch(); lens = [x, y]; F.draw(); };
    img.onload = function () { ok = true; show(2); };
    img.src = window.__IMG.photo;
  } };

  /* Week 9: k-means itself, one assign-and-move at a time. */
  SCENES.week9 = { n: 620, hit: true, make: function (F, P) {
    var r = rand(33), pal = [YEL, '#7fd4ff', '#ff9fb4', '#93efb0', '#cdb4ff', '#ffbf85', '#ffffff', '#7ef0e4'];
    var hubs = [[.2, .28], [.5, .74], [.8, .3], [.83, .8], [.46, .2], [.16, .8]], pts = [], C = [], own = [], moves = 0, clock = null, i;
    for (i = 0; i < F.n; i++) { var h = hubs[i % 6]; pts.push([clamp(h[0] + normal(r) * .062, .01, .99), clamp(h[1] + normal(r) * .075, .02, .98)]); own.push(-1); }
    var X = function (v) { return F.R.x + v * F.R.w; }, Yy = function (v) { return F.R.y + v * F.R.h; };
    var d2 = function (p, c) { var a = (p[0] - c.x) * F.R.w / F.R.h, b = p[1] - c.y; return a * a + b * b; };
    F.layout = function () { pts.forEach(function (p, j) { F.to(j, X(p[0]), Yy(p[1]), F.R.w < 420 ? 2.6 : 3.8, own[j] < 0 ? wh(.7) : pal[own[j]]); }); };
    F.tick = function () { C.forEach(function (c) { c.dx += (c.x - c.dx) * .13; c.dy += (c.y - c.dy) * .13; }); };
    F.under = function (g) {
      if (!C.length) return;
      g.lineWidth = 1; g.globalAlpha = .26;
      C.forEach(function (c, k) { g.strokeStyle = pal[k]; g.beginPath(); for (var j = 0; j < F.n; j++) if (own[j] === k) { g.moveTo(X(c.dx), Yy(c.dy)); g.lineTo(F.x[j], F.y[j]); } g.stroke(); });
      g.globalAlpha = 1;
    };
    F.over = function (g) {
      var bg = fieldColour();
      C.forEach(function (c, k) { var x = X(calm ? c.x : c.dx), y = Yy(calm ? c.y : c.dy); g.fillStyle = bg; g.beginPath(); g.arc(x, y, 17, 0, TAU); g.fill(); g.strokeStyle = pal[k]; g.lineWidth = 4; g.stroke(); g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x + 6, y); g.moveTo(x, y - 6); g.lineTo(x, y + 6); g.stroke(); });
    };
    function assign() { var ch = 0; pts.forEach(function (p, j) { var b = 0; C.forEach(function (c, k) { if (d2(p, c) < d2(p, C[b])) b = k; }); if (own[j] !== b) { own[j] = b; ch++; } }); return ch; }
    function centre() { C.forEach(function (c, k) { var n = 0, a = 0, b = 0; pts.forEach(function (p, j) { if (own[j] === k) { n++; a += p[0]; b += p[1]; } }); if (n) { c.x = a / n; c.y = b / n; } }); }
    function round() {
      if (assign()) { centre(); moves++; P.say('k = ' + C.length + '. Move ' + moves + ': every point joins its nearest centre, then each centre moves to the middle of its points.'); F.layout(); F.go(); clock = setTimeout(round, 900); }
      else { P.say('k = ' + C.length + '. Settled after ' + moves + ' moves: no point wants to change group. Click in the plot to add a centre, and it starts again.'); F.live = false; }
    }
    function start() {
      clearTimeout(clock); moves = 0;
      if (calm) { while (assign()) { centre(); moves++; } F.layout(); round(); F.go(); return; }
      F.live = true; F.wake(); clock = setTimeout(round, 500);
    }
    function add(x, y) { if (C.length >= pal.length) { C.shift(); own.fill(-1); } C.push({ x: x, y: y, dx: x, dy: y }); }
    var pick = function () { return pts[r() * pts.length | 0]; };
    function fresh(k) { C = []; own.fill(-1); while (k--) { var p = pick(); add(p[0], p[1]); } F.layout(); start(); }
    P.button('New starting centres', function () { fresh(Math.max(1, C.length)); });
    P.button('One more', function () { var p = pick(); add(p[0], p[1]); start(); });
    P.button('One fewer', function () { if (C.length > 1) { C.pop(); own.fill(-1); start(); } });
    P.click = function (x, y) { add(clamp((x - F.R.x) / F.R.w, 0, 1), clamp((y - F.R.y) / F.R.h, 0, 1)); start(); };
    fresh(4);
  } };

  /* Week 10: one film in the middle and its nearest films, by the two similarities this page computes. */
  SCENES.week10 = { n: 1682, hit: true, make: function (F, P) {
    var films = D.ml, all = D.movies, cur = 0, kind = 'c', where = {}, near = [], sims = [];
    all.forEach(function (m, i) { where[m[0]] = i; });
    var tidy = function (t) { return t.replace(/ \(\d{4}\)$/, '').replace(/ \(.*\)$/, '').replace(/^(.*), (The|A|An|Le|La|Il|Das|Der|Die|L')$/, '$2 $1'); };
    var ang = [-.92, -.31, .31, .92, Math.PI - .92, Math.PI - .31, Math.PI + .31, Math.PI + .92];
    F.layout = function () {
      var R = F.R, cx = R.x + R.w / 2, cy = R.y + R.h / 2, small = R.w < 480, f = films[cur], list = f[kind].slice(0, 8), hi = list[0][1], lo = list[list.length - 1][1], spot = {};
      var r0 = small ? 52 : 92, r1 = Math.min(R.w * (small ? .3 : .34), R.h * .52);
      near = [{ i: where[f.t], x: cx, y: cy, t: tidy(f.t), mid: true }]; spot[where[f.t]] = near[0];
      list.forEach(function (m, k) {
        var a = ang[[1, 5, 2, 6, 0, 4, 3, 7][k]], rho = r0 + (r1 - r0) * (hi - lo < 1e-6 ? .3 : (hi - m[1]) / (hi - lo)), o = { i: where[m[0]], x: cx + Math.cos(a) * rho, y: cy + Math.sin(a) * Math.max(rho, small ? 100 : 130), t: tidy(m[0]), s: m[1], side: Math.cos(a) > 0 ? 1 : -1, full: m[0] };
        if (o.i != null) { near.push(o); spot[o.i] = o; }
      });
      var k = 0, wide = R.w * .5, tall = R.h * .5;
      for (var i = 0; i < F.n; i++) {
        var o = spot[i];
        if (o) { F.to(i, o.x, o.y, o.mid ? (small ? 13 : 19) : (small ? 6.5 : 9), o.mid ? YEL : WHITE); continue; }
        var q = Math.sqrt((k + .5) / F.n), t = k * 2.39996; k++;                       // everyone else, a quiet sky
        F.to(i, cx + Math.cos(t) * wide * 1.12 * (.5 + q * .5), cy + Math.sin(t) * tall * 1.02 * (.5 + q * .5), .7 + Math.log10(1 + all[i][1]) * .7, wh(.3));
      }
    };
    F.under = function (g) {
      var a = near[0]; if (!a) return;
      near.slice(1).forEach(function (o) { g.strokeStyle = wh(.55); g.lineWidth = 1 + 3 * o.s; g.beginPath(); g.moveTo(F.x[a.i], F.y[a.i]); g.lineTo(F.x[o.i], F.y[o.i]); g.stroke(); });
    };
    F.over = function (g) {
      var bg = fieldColour(), R = F.R, small = R.w < 480;
      near.forEach(function (o) {
        var x = F.x[o.i], y = F.y[o.i], s = small ? 12.5 : 16, t = o.t;
        if (o.mid) { F.label(t, x, y + (small ? 32 : 44), { a: 'center', s: small ? 17 : 25, serif: true, c: YEL, halo: bg }); return; }
        g.font = '600 ' + s + 'px Figtree, sans-serif';
        var room = (o.side > 0 ? F.w - x : x) - 24; while (t.length > 5 && g.measureText(t).width > room) t = t.replace(/…$/, '').slice(0, -1) + '…';
        F.label(t, x + o.side * 16, y + 1, { a: o.side > 0 ? 'left' : 'right', s: s, halo: bg });
        F.label(o.s.toFixed(2), x + o.side * 16, y + s + 2, { a: o.side > 0 ? 'left' : 'right', s: s - 2, w: 500, halo: bg });
      });
    };
    var mark = P.choice(['By ratings', 'By genre'], function (k) { kind = k ? 'g' : 'c'; show(cur); });
    P.button('Another film', function () { show((cur + 1) % films.length); });
    function show(i) {
      cur = i; mark(kind === 'g' ? 1 : 0); var t = tidy(films[i].t);
      P.say(kind === 'g' ? 'Closest to ' + t + ' by genre: films with the same tags. This works for a film nobody has rated yet.'
        : 'Closest to ' + t + ' by ratings: films that the same people score in the same way. The number is the similarity.');
      F.layout(); F.go();
    }
    P.click = function (x, y) {
      near.slice(1).some(function (o) {
        if (Math.abs(y - F.y[o.i]) > 24 || (x - F.x[o.i]) * o.side < -20 || (x - F.x[o.i]) * o.side > 190) return false;
        var k = films.findIndex(function (f) { return f.t === o.full; });
        if (k >= 0) show(k); else P.say(o.t + ' is not one of the ' + films.length + ' films this page keeps neighbours for. Try another one.');
        return true;
      });
    };
    show(0); P.later(5000, function () { kind = 'g'; show(0); }); P.later(10000, function () { kind = 'c'; show(0); });
  } };

  /* Week 11: one dot per month of airline passengers. Each dot is three dots stacked, and they part into trend, season and rest. */
  SCENES.week11 = { n: 432, hit: true, make: function (F, P) {
    var y = D.air, n = y.length, view = 0, hot = -1, i;
    var names = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    var trend = [], season = [], rest = [], ready = [], sums = new Array(12).fill(0), cnt = new Array(12).fill(0), logs = y.map(Math.log);
    for (i = 0; i < n; i++) {                                // classical decomposition, multiplicative, period 12
      var t = null; if (i >= 6 && i + 6 < n) { t = (y[i - 6] + y[i + 6]) / 2; for (var j = i - 5; j < i + 6; j++) t += y[j]; t /= 12; sums[i % 12] += y[i] / t; cnt[i % 12]++; }
      trend.push(t); ready.push(i > 12 ? logs[i] - logs[i - 1] - logs[i - 12] + logs[i - 13] : null);
    }
    var av = sums.map(function (s, k) { return s / cnt[k]; }), m = av.reduce(function (a, b) { return a + b; }, 0) / 12;
    for (i = 0; i < n; i++) { season.push(av[i % 12] / m); rest.push(trend[i] == null ? null : y[i] / trend[i] / season[i]); }
    var X = function (k) { return F.R.x + 8 + k / (n - 1) * (F.R.w - 16); };
    var lane = function (v, lo, hi, a, b) { return F.R.y + F.R.h * (b - (v - lo) / (hi - lo) * (b - a)); };
    var spot = function (part, k) {                          // where dot number k of a part sits, or null when it has no value
      if (view === 0) return lane(y[k], 90, 640, .04, .92);
      if (view === 2) return ready[k] == null ? null : lane(ready[k], -.16, .16, .08, .9);
      return part === 0 ? (trend[k] == null ? null : lane(trend[k], 110, 500, .07, .38)) : part === 1 ? lane(season[k], .78, 1.24, .47, .7) : rest[k] == null ? null : lane(rest[k], .88, 1.12, .8, .93);
    };
    F.layout = function () {
      var big = F.R.w < 420 ? 2.7 : 4;
      for (var k = 0; k < F.n; k++) {
        var part = k / n | 0, q = k % n, v = spot(part, q), top = part === 2;
        F.to(k, X(q), v == null ? F.ty[k] || F.R.y + F.R.h / 2 : v, v == null ? 0 : view === 1 ? (part === 2 ? big * .62 : big * .8) : top ? big : big * .6, view === 1 ? [YEL, WHITE, wh(.75)][part] : hot === q ? YEL : WHITE);
      }
    };
    F.under = function (g) {
      var R = F.R; g.lineJoin = 'round'; g.lineWidth = 1.5; g.strokeStyle = wh(.42);
      (view === 1 ? [0, 1, 2] : [2]).forEach(function (part) {
        g.beginPath(); var on = false;
        for (var k = 0; k < n; k++) { var d = part * n + k; if (spot(part, k) == null) { on = false; continue; } g[on ? 'lineTo' : 'moveTo'](F.x[d], F.y[d]); on = true; }
        g.stroke();
      });
      if (view === 1) [['trend', .05], ['season', .45], ['what is left', .78]].forEach(function (l) { F.label(l[0], R.x + 8, R.y + R.h * l[1], { w: 600 }); });
      [0, 48, 96, 143].forEach(function (k, q) { F.label(String(q < 3 ? 1949 + k / 12 : 1960), X(k), R.y + R.h - 2, { a: q === 3 ? 'right' : q ? 'center' : 'left', w: 500, s: 14 }); });
    };
    F.over = function (g) {
      if (hot < 0 || view) return;
      g.strokeStyle = YEL; g.lineWidth = 3; g.beginPath(); g.arc(X(hot), spot(2, hot), 10, 0, TAU); g.stroke();
    };
    var says = ['Airline passengers, one dot per month. It climbs, it peaks every summer, and the peaks get taller.',
      'The same dots, taken apart: trend × season × what is left. Multiply them and you get the series back.',
      'Take the log, subtract last year, then subtract last month. No climb and no summer peak, and both tests now call it stationary.'];
    var mark = P.choice(['The series', 'Taken apart', 'Made stationary'], function (k) { show(k); });
    function show(k) { view = k; hot = -1; mark(k); P.say(says[k]); F.layout(); F.go(); }
    P.move = function (x) {
      if (view) return;
      var k = clamp(Math.round((x - F.R.x - 8) / (F.R.w - 16) * (n - 1)), 0, n - 1); if (k === hot) return;
      P.touch(); hot = k; F.layout(); P.say(names[k % 12] + ' ' + (1949 + (k / 12 | 0)) + ': ' + num(y[k] * 1000) + ' passengers' + (k > 11 ? ', against ' + num(y[k - 12] * 1000) + ' a year earlier.' : '.')); F.go();
    };
    show(0); P.later(3200, function () { show(1); }); P.later(8200, function () { show(2); }); P.later(12600, function () { show(0); });
  } };

  /* ---------- open the chapter ---------- */
  function opening() {
    var op = $('.op'), S = SCENES[week]; if (!op || !S) return;
    var stage = $('.op-stage', op), F = new Field($('.op-c', op), stage, S.n), P = Panel($('.op-play', op), stage);
    var fonts = document.fonts && document.fonts.load ? Promise.race([document.fonts.load('600 100px Fraunces', '0123456789'), new Promise(function (r) { setTimeout(r, 1200); })]) : Promise.resolve();
    fonts.catch(function () {}).then(function () {
      if (!calm) { F.layout = function () { F.glyph(String(Book.week.n)); }; F.size(); F.r.fill(0); F.go(); }
      setTimeout(function () { F.layout = null; F.size(); S.make(F, P); }, calm ? 0 : 1150);
    });
    var spot = function (e) { var b = F.cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    if (S.hit) stage.dataset.hit = '';
    stage.addEventListener('pointermove', function (e) { var p = spot(e); if (F.push) { F.mx = p[0]; F.my = p[1]; F.wake(); } if (P.move) P.move(p[0], p[1]); });
    stage.addEventListener('pointerleave', function () { F.mx = F.my = -1e4; F.wake(); });
    stage.addEventListener('click', function (e) { var p = spot(e); if (P.click) { P.touch(); P.click(p[0], p[1]); } else if (P.move) P.move(p[0], p[1]); });
  }

  /* ---------- the spine: one list of sections, whatever markup the week uses ---------- */
  function spine() {
    var old = $('nav.index, nav.rail, nav.side, .shell>.toc, nav.rail9'), main = $('main'), items = [], ol = document.createElement('ol'), nav = document.createElement('nav');
    var push = function (id, t) { var el = document.getElementById(id); if (el) items.push({ id: id, t: t, el: el }); return el; };
    var line = function (id, t) { var li = document.createElement('li'), a = document.createElement('a'); a.href = '#' + id; a.textContent = t; li.appendChild(a); ol.appendChild(li); items[items.length - 1].a = a; };
    nav.className = 'spine'; nav.setAttribute('aria-label', 'Sections in this week');
    if (old) {
      $$('a[href^="#"], h4', old).forEach(function (n) {
        if (n.tagName === 'H4') { var li = document.createElement('li'); li.innerHTML = '<h4></h4>'; li.firstChild.textContent = n.textContent; ol.appendChild(li); return; }
        var c = n.cloneNode(true); $$('i,.dot,.s,.n', c).forEach(function (x) { x.remove(); });
        if (old.classList.contains('side')) c.firstElementChild.remove();
        var id = n.getAttribute('href').slice(1); if (push(id, c.textContent.trim())) line(id, c.textContent.trim());
      });
      old.classList.add('ch-old'); old.before(nav);
    } else {                                                // week 7 builds its own route, which teacher mode still needs
      $$('[data-short]', main).forEach(function (s) { if (push(s.id, s.dataset.short)) line(s.id, s.dataset.short); });
      main.before(nav);
      var top = $('.lab>.top'), sync = function () { var t = body.classList.contains('teach'); nav.style.display = t ? 'none' : ''; if (top) top.classList.toggle('ch-old', !t); };
      document.addEventListener('bk:teach', sync); sync();
    }
    nav.appendChild(ol);
    var state = old && $('.state', old); if (state) nav.appendChild(state);
    Book.sections = items.map(function (s) { return { t: s.t, u: '#' + s.id }; });
    var cur = -2, due = false;
    function look() {
      due = false;
      var line_ = innerHeight * .34, now = -1, box = main.getBoundingClientRect();
      items.forEach(function (s, i) { if (s.el.getClientRects().length && s.el.getBoundingClientRect().top < line_) now = i; });
      Book.where(now < 0 ? '' : items[now].t, clamp((innerHeight * .5 - box.top) / box.height, 0, 1).toFixed(3));
      if (now === cur) return;
      cur = now;
      items.forEach(function (s, i) { s.a.classList.toggle('past', i < now); if (i === now) s.a.setAttribute('aria-current', 'location'); else s.a.removeAttribute('aria-current'); });
      var a = items[now] && items[now].a;
      var top_ = items[0] ? items[0].a.offsetTop + 15 : 18, low = items[0] ? items[items.length - 1].a.offsetTop + 15 : 18;
      ol.style.setProperty('--t', top_ + 'px'); ol.style.setProperty('--b', ol.offsetHeight - low + 'px');
      ol.style.setProperty('--done', a ? clamp((a.offsetTop + 15 - top_) / Math.max(1, low - top_), 0, 1) : 0);
      if (a && nav.scrollHeight > nav.clientHeight) nav.scrollTop = a.offsetTop - nav.clientHeight / 2;
    }
    var ask = function () { if (!due) { due = true; requestAnimationFrame(look); } };
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); look();
  }

  /* ---------- the ending ---------- */
  function ending() {
    var box = $('#bk-pager'); if (!box) return;
    var nx = Book.next, pv = Book.prev, end = document.createElement('nav');
    end.className = 'ch-end'; end.setAttribute('aria-label', 'Previous and next week');
    end.innerHTML = (pv ? '<p class="ch-prev"><a href="' + Book.href(pv) + '">Back to week ' + pv.n + ', ' + pv.title + '</a></p>' : '') +
      '<a class="ch-next" data-ch="' + (nx ? nx.id : 'week1') + '" href="' + (nx ? Book.href(nx) : '../index.html') + '"><canvas aria-hidden="true"></canvas><span class="ch-next-in"><span class="ch-next-t"><span>' +
      (nx ? 'Next, week ' + nx.n : 'That was the last week') + '</span><strong>' + (nx ? nx.title : 'Back to the cover') +
      '</strong><svg class="bk-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h18M14 5l7 7-7 7"/></svg></span><span class="ch-next-s"></span></span></a>';
    box.replaceWith(end);
    var a = $('.ch-next', end), F = new Field($('canvas', a), $('.ch-next-s', a), 640), r = rand(3), gathered = calm;
    var spots = Array.from({ length: F.n }, function () { return [r(), r(), .8 + r() * 1.8]; });
    F.layout = function () {
      if (gathered) F.glyph(nx ? String(nx.n) : 'MLP'); else spots.forEach(function (s, i) { F.to(i, s[0] * F.w, s[1] * F.h, s[2], wh(.6)); });
    };
    F.size();
    new IntersectionObserver(function (e, io) { if (e[0].isIntersecting) { io.disconnect(); document.fonts.ready.then(function () { gathered = true; F.layout(); F.go(); }); } }, { threshold: .45 }).observe(a);
    a.addEventListener('click', function (e) {              // hand the coloured field to the next page
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      var op = $('.op'); if (op) op.style.viewTransitionName = 'none';
      a.style.viewTransitionName = 'ch-field';
    });
    addEventListener('pageshow', function (e) { if (e.persisted) { a.style.viewTransitionName = ''; var op = $('.op'); if (op) op.style.viewTransitionName = ''; } });
  }

  [spine, ending, opening].forEach(function (f) { try { f(); } catch (e) { console.error(e); } });
})();
