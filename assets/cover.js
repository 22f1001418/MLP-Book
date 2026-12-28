/* Cover page: a small drawing for each week that acts out the week's idea on hover, focus,
   or (on touch screens) when the card scrolls into view, plus "continue where you left off". */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var C = { sky: '#9fd0ff', yel: '#FCFA70', grn: '#6fcfa6', cor: '#ff9f80', ink: '#e6eaff', dim: 'rgba(230,234,255,.22)', line: 'rgba(230,234,255,.32)' };
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) {
      if (k === 'style') for (var s in attrs.style) e.style.setProperty(s, attrs.style[s]);
      else if (k === 'text') e.textContent = attrs.text;
      else e.setAttribute(k, attrs[k]);
    }
    if (parent) parent.appendChild(e);
    return e;
  }
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  function gauss(r) { return Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r()); }
  function label(svg, x, y, text, cls, anchor) {
    return el('text', { x: x, y: y, text: text, 'class': 'lbl ' + (cls || ''), 'text-anchor': anchor || 'start' }, svg);
  }
  // CSS transforms inside SVG use viewBox units, so origins and delays are set per shape
  function css(e, props) { for (var k in props) e.style.setProperty(k, props[k]); return e; }

  var VIZ = {
    // a table of numbers becomes a chart
    week1: function (svg) {
      var r = rng(3), vals = [];
      for (var row = 0; row < 6; row++) {
        for (var col = 0; col < 4; col++) {
          var x = 18 + col * 31, y = 22 + row * 18;
          el('rect', { x: x, y: y, width: 28, height: 15, rx: 2, fill: row ? 'rgba(230,234,255,.07)' : 'rgba(230,234,255,.16)' }, svg);
          if (row) el('rect', { x: x + 4, y: y + 6, width: 8 + r() * 14, height: 3, rx: 1.5, fill: C.dim }, svg);
        }
        if (row) vals.push(0.25 + r() * 0.75);
      }
      css(el('rect', { x: 47, y: 19, width: 34, height: 114, rx: 4, fill: 'none', stroke: C.yel, 'stroke-width': 1.5, 'class': 'fade' }, svg), {});
      el('line', { x1: 168, y1: 132, x2: 304, y2: 132, stroke: C.line }, svg);
      vals.forEach(function (v, i) {
        var x = 176 + i * 22, h = v * 96;
        css(el('rect', { x: x, y: 132 - h, width: 14, height: h, rx: 2, fill: i === 2 ? C.yel : C.sky, 'class': 'grow' }, svg),
            { 'transform-origin': x + 'px 132px', 'transition-delay': (120 + i * 60) + 'ms' });
      });
      label(svg, 168, 22, 'one column, plotted', 'fade');
    },

    // the first principal axis turns to follow the spread of the data
    week2: function (svg) {
      var r = rng(11), a = -24 * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), cx = 160, cy = 76;
      var pts = [];
      for (var i = 0; i < 46; i++) {
        var t = gauss(r) * 52, s = gauss(r) * 11;
        pts.push([cx + t * ca - s * sa, cy + t * sa + s * ca, t]);
      }
      pts.forEach(function (p, i) {
        var px = cx + p[2] * ca, py = cy + p[2] * sa;
        css(el('line', { x1: p[0], y1: p[1], x2: px, y2: py, stroke: C.yel, 'stroke-width': 1, 'class': 'stem' }, svg), { 'transition-delay': (380 + i * 6) + 'ms' });
      });
      pts.forEach(function (p) { el('circle', { cx: p[0], cy: p[1], r: 2.6, fill: C.sky }, svg); });
      css(el('line', { x1: cx, y1: cy - 34, x2: cx, y2: cy + 34, stroke: C.line, 'stroke-width': 1.5, 'class': 'turn' }, svg), { 'transform-origin': cx + 'px ' + cy + 'px', '--deg': '-24deg' });
      css(el('line', { x1: 34, y1: cy, x2: 286, y2: cy, stroke: C.yel, 'stroke-width': 2, 'stroke-linecap': 'round', 'class': 'turn' }, svg), { 'transform-origin': cx + 'px ' + cy + 'px', '--deg': '-24deg' });
      label(svg, 300, 140, 'PC1', 'fade', 'end');
    },

    // two kinds of column take different routes, then meet in one model
    week3: function (svg) {
      var routes = ['M62 46 H150 C174 46 174 76 196 76 H258', 'M62 106 H150 C174 106 174 76 196 76 H258'];
      routes.forEach(function (d) { el('path', { d: d, fill: 'none', stroke: C.line, 'stroke-width': 1.5 }, svg); });
      var dots = [];
      routes.forEach(function (d, k) {
        var path = el('path', { d: d, fill: 'none', stroke: 'none' }, svg);
        for (var j = 0; j < 3; j++) dots.push({ path: path, len: path.getTotalLength(), off: j / 3, e: el('circle', { r: 3.4, fill: k ? C.grn : C.sky, 'class': 'flow' }, svg) });
      });
      [[92, 34, 'scale'], [92, 94, 'one-hot'], [196, 64, 'model']].forEach(function (b) {
        el('rect', { x: b[0], y: b[1], width: b[2] === 'model' ? 62 : 58, height: 24, rx: 6, fill: '#1b2554', stroke: C.ink, 'stroke-opacity': .45, 'class': 'box' }, svg);
        label(svg, b[0] + (b[2] === 'model' ? 31 : 29), b[1] + 15.5, b[2], 'in', 'middle');
      });
      label(svg, 14, 49.5, 'size');
      label(svg, 14, 109.5, 'grade');
      label(svg, 266, 79.5, 'price', 'out');
      var raf = 0, t0 = 0;
      function place(t) {
        dots.forEach(function (d) {
          var p = d.path.getPointAtLength(((d.off + t) % 1) * d.len);
          d.e.setAttribute('cx', p.x); d.e.setAttribute('cy', p.y);
        });
      }
      function tick(now) { if (!t0) t0 = now; place((now - t0) / 2400); raf = requestAnimationFrame(tick); }
      place(0.15);
      return {
        play: function () { if (!still && !raf) { t0 = 0; raf = requestAnimationFrame(tick); } },
        stop: function () { cancelAnimationFrame(raf); raf = 0; }
      };
    },

    // thirteen ways to draw the line between two groups
    week4: function (svg) {
      var shapes = [
        'M4 32 L32 4', 'M18 2 V34', 'M2 30 Q18 -8 34 30', 'M2 24 Q18 8 34 24', 'M2 30 C12 2 24 34 34 6',
        'M2 10 L34 16 M2 24 L34 30', 'M8 18 A10 8 0 1 0 28 18 A10 8 0 1 0 8 18', 'M4 34 L10 26 L8 20 L16 16 L14 10 L22 6 L26 2',
        'M4 32 L32 4 M2 22 L22 2 M14 34 L34 14', 'M18 2 V18 H34 M18 18 V34', 'M14 2 V14 H22 V24 H34', 'M10 2 V8 H16 V14 H22 V20 H28 V28 H34',
        'M2 30 C14 30 16 6 34 6'
      ];
      shapes.forEach(function (d, i) {
        var row = i < 7 ? 0 : 1, col = row ? i - 7 : i;
        var x = (row ? 37 : 16) + col * 42, y = row ? 82 : 28;
        var g = el('g', { transform: 'translate(' + x + ' ' + y + ')' }, svg);
        css(el('rect', { width: 36, height: 36, rx: 6, fill: 'rgba(230,234,255,.06)', stroke: C.dim, 'class': 'tile' }, g), { 'transition-delay': (i * 45) + 'ms' });
        el('path', { d: d, fill: 'none', stroke: C.ink, 'stroke-opacity': .22, 'stroke-width': 1.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
        css(el('path', { d: d, pathLength: 1, fill: 'none', stroke: C.yel, 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'class': 'draw' }, g), { 'transition-delay': (i * 45) + 'ms' });
      });
    },

    // the mean guess swings into the least-squares line; both pass through the mean point
    week5: function (svg) {
      var r = rng(29), pts = [], sx = 0, sy = 0;
      for (var i = 0; i < 34; i++) {
        var x = 26 + r() * 268, y = 122 - 0.3 * (x - 26) + gauss(r) * 13;
        pts.push([x, y]); sx += x; sy += y;
      }
      var mx = sx / pts.length, my = sy / pts.length, num = 0, den = 0;
      pts.forEach(function (p) { num += (p[0] - mx) * (p[1] - my); den += (p[0] - mx) * (p[0] - mx); });
      var b = num / den, deg = Math.atan(b) * 180 / Math.PI;
      pts.forEach(function (p, i) {
        css(el('line', { x1: p[0], y1: p[1], x2: p[0], y2: my + b * (p[0] - mx), stroke: C.cor, 'stroke-width': 1, 'class': 'stem' }, svg), { 'transition-delay': (520 + i * 8) + 'ms' });
      });
      pts.forEach(function (p) { el('circle', { cx: p[0], cy: p[1], r: 2.7, fill: C.sky }, svg); });
      var half = 150 / Math.cos(Math.atan(b));
      css(el('line', { x1: mx - half, y1: my, x2: mx + half, y2: my, stroke: C.yel, 'stroke-width': 2, 'stroke-linecap': 'round', 'class': 'turn', 'data-deg': deg }, svg),
          { 'transform-origin': mx + 'px ' + my + 'px', '--deg': deg + 'deg' });
      label(svg, 20, 18, 'mean guess', 'out-first');
      label(svg, 20, 18, 'fitted line', 'fade');
    },

    // a handwritten digit lights up, then the model's ten scores rise and the 7 wins
    week6: function (svg) {
      var seven = ['..........', '.########.', '........#.', '.......#..', '......#...', '.....#....', '....#.....', '....#.....', '...#......', '..........'];
      var cell = 11, gx = 24, gy = 18, n = 0;
      seven.forEach(function (row, y) {
        row.split('').forEach(function (ch, x) {
          var r = el('rect', { x: gx + x * cell, y: gy + y * cell, width: cell - 1.5, height: cell - 1.5, rx: 1.5, fill: 'rgba(230,234,255,.07)' }, svg);
          if (ch === '#') css(el('rect', { x: gx + x * cell, y: gy + y * cell, width: cell - 1.5, height: cell - 1.5, rx: 1.5, fill: C.ink, 'class': 'ink' }, svg), { 'transition-delay': (n++ * 35) + 'ms' });
        });
      });
      // illustrative scores, not a model's output
      var score = [0.04, 0.10, 0.12, 0.08, 0.15, 0.05, 0.03, 0.92, 0.09, 0.22];
      el('line', { x1: 160, y1: 124, x2: 304, y2: 124, stroke: C.line }, svg);
      score.forEach(function (v, i) {
        var x = 162 + i * 14.4, h = v * 96;
        css(el('rect', { x: x, y: 124 - h, width: 10, height: h, rx: 2, fill: i === 7 ? C.yel : C.sky, 'class': 'grow' }, svg),
            { 'transform-origin': x + 'px 124px', 'transition-delay': (480 + i * 40) + 'ms' });
        label(svg, x + 5, 138, String(i), i === 7 ? 'in' : 'small', 'middle');
      });
      label(svg, 160, 22, 'predicted: 7', 'fade');
    },

    // the confusion matrix fills in and the ROC curve draws
    week7: function (svg) {
      [['TP', 0, 0, C.grn], ['FN', 1, 0, C.cor], ['FP', 0, 1, C.cor], ['TN', 1, 1, C.grn]].forEach(function (c, i) {
        var x = 22 + c[1] * 52, y = 26 + c[2] * 52;
        css(el('rect', { x: x, y: y, width: 48, height: 48, rx: 6, fill: c[3], 'class': 'cell' }, svg), { 'transition-delay': (i * 90) + 'ms' });
        label(svg, x + 24, y + 28, c[0], 'in', 'middle');
      });
      el('path', { d: 'M152 128 H300 M152 128 V20', stroke: C.line, fill: 'none' }, svg);
      el('path', { d: 'M152 128 L300 20', stroke: C.dim, 'stroke-dasharray': '3 4', fill: 'none' }, svg);
      var curve = 'M152 128 C158 58 196 30 300 20';
      el('path', { d: curve + ' V128 Z', fill: C.sky, 'class': 'area' }, svg);
      el('path', { d: curve, fill: 'none', stroke: C.ink, 'stroke-opacity': .22, 'stroke-width': 1.8 }, svg);
      el('path', { d: curve, pathLength: 1, fill: 'none', stroke: C.yel, 'stroke-width': 2.2, 'stroke-linecap': 'round', 'class': 'draw slow' }, svg);
      label(svg, 296, 120, 'ROC', 'fade', 'end');
    },

    // a message is cleaned, then counted into a vector
    week8: function (svg) {
      var vocab = ['call', 'free', 'lunch', 'meet', 'now', 'prize', 'win', 'you'];
      var words = [['WIN', 'win'], ['a', null], ['FREE', 'free'], ['prize', 'prize'], ['now', 'now'], ['!', null]];
      var widths = words.map(function (w) { return w[0].length * 7 + 16; }), gap = 6;
      var x = (320 - widths.reduce(function (a, b) { return a + b + gap; }, -gap)) / 2;
      vocab.forEach(function (v, i) {
        var cx = 12 + i * 37;
        el('rect', { x: cx, y: 94, width: 33, height: 28, rx: 5, fill: 'rgba(230,234,255,.07)', stroke: C.dim }, svg);
        var on = words.some(function (w) { return w[1] === v; });
        var hit = css(el('rect', { x: cx, y: 94, width: 33, height: 28, rx: 5, fill: C.yel, 'class': on ? 'hit' : 'none' }, svg), { 'transition-delay': '760ms' });
        if (!on) hit.remove();
        label(svg, cx + 16.5, 112, '0', on ? 'zero' : 'in dimmer', 'middle');
        if (on) css(label(svg, cx + 16.5, 112, '1', 'one', 'middle'), { 'transition-delay': '760ms' });
        label(svg, cx + 16.5, 138, v, 'small', 'middle');
      });
      var k = 0;
      words.forEach(function (w, i) {
        var g = el('g', { 'class': w[1] ? 'tok' : 'tok drop' }, svg);
        el('rect', { x: x, y: 16, width: widths[i], height: 22, rx: 11, fill: '#24306a', stroke: C.ink, 'stroke-opacity': .35 }, g);
        label(g, x + widths[i] / 2, 31, w[0], 'in', 'middle');
        if (w[1]) {
          var tx = 12 + vocab.indexOf(w[1]) * 37 + 16.5 - (x + widths[i] / 2);
          css(g, { '--tx': tx + 'px', '--d': (200 + k++ * 70) + 'ms' });
        }
        x += widths[i] + gap;
      });
    },

    // a photo is a grid of numbers; flatten it into one row of the table
    'week8-images': function (svg) {
      var img = [
        '..####..', '.#....#.', '#.#..#.#', '#......#', '#.#..#.#', '#..##..#', '.#....#.', '..####..'
      ];
      var r = rng(5), cell = 9, gx = 22, gy = 14, w = 282 / 64, n = 0;
      for (var y = 0; y < 8; y++) for (var x = 0; x < 8; x++) {
        var on = img[y][x] === '#', v = on ? 0.78 + r() * 0.22 : 0.08 + r() * 0.2;
        var px = gx + x * cell, py = gy + y * cell, tx = 19 + n * w;
        var fill = 'rgba(' + Math.round(110 + 145 * v) + ',' + Math.round(150 + 105 * v) + ',255,' + (0.25 + 0.75 * v).toFixed(2) + ')';
        css(el('rect', { x: px, y: py, width: cell - 1, height: cell - 1, fill: fill, 'class': 'px' }, svg), {
          'transform-origin': px + 'px ' + py + 'px',
          '--to': 'translate(' + (tx - px).toFixed(1) + 'px,' + (118 - py) + 'px) scale(' + (w / (cell - 1)).toFixed(3) + ',' + (14 / (cell - 1)).toFixed(3) + ')',
          'transition-delay': (n * 7) + 'ms'
        });
        n++;
      }
      label(svg, 110, 36, '8 × 8 photo', 'out-first');
      label(svg, 110, 52, '64 numbers', 'out-first dimmer');
      label(svg, 19, 108, 'one row of the table: 64 columns', 'fade');
    },

    // centroids move to the middle of their groups and the points take their colour
    week9: function (svg) {
      var r = rng(17), centres = [[78, 52], [236, 48], [160, 112]], cols = [C.sky, C.yel, C.grn], pts = [];
      centres.forEach(function (c, k) {
        for (var i = 0; i < 17; i++) pts.push([c[0] + gauss(r) * 17, c[1] + gauss(r) * 12, k]);
      });
      var mean = centres.map(function (_, k) {
        var m = pts.filter(function (p) { return p[2] === k; });
        return [m.reduce(function (a, p) { return a + p[0]; }, 0) / m.length, m.reduce(function (a, p) { return a + p[1]; }, 0) / m.length];
      });
      pts.forEach(function (p, i) {
        css(el('circle', { cx: p[0], cy: p[1], r: 3, fill: '#aab4dc', 'class': 'pt' }, svg), { '--c': cols[p[2]], 'transition-delay': (360 + (i % 17) * 14) + 'ms' });
      });
      var start = [[146, 66], [176, 74], [158, 88]];
      mean.forEach(function (m, k) {
        var g = css(el('g', { 'class': 'cen' }, svg), { '--tx': (m[0] - start[k][0]).toFixed(1) + 'px', '--ty': (m[1] - start[k][1]).toFixed(1) + 'px' });
        el('path', { d: 'M' + start[k][0] + ' ' + (start[k][1] - 7) + ' l7 7 -7 7 -7 -7z', fill: cols[k], stroke: '#10173a', 'stroke-width': 2 }, g);
      });
    },
    // a ratings table with gaps; matrix factorisation fills every gap with a guess
    week10: function (svg) {
      var R = [[5, 0, 4, 0, 1, 0], [0, 4, 0, 5, 0, 2], [4, 0, 0, 0, 2, 0], [0, 5, 4, 0, 0, 1], [1, 0, 0, 2, 0, 5]];
      var guess = ['3.1', '4.6', '2.0', '4.4', '3.7', '1.6', '2.9', '4.2', '3.3', '3.0', '1.9', '2.4', '4.8', '3.5', '2.2', '3.9', '4.1'];
      var x0 = 132, y0 = 46, w = 28, h = 19, r = rng(29), n = 0;
      for (var j = 0; j < 6; j++) for (var f = 0; f < 2; f++) {
        el('rect', { x: x0 + j * w + 3, y: 12 + f * 13, width: w - 6, height: 10, rx: 2, fill: C.sky, 'fill-opacity': (0.25 + r() * 0.6).toFixed(2), stroke: C.sky, 'class': 'tile' }, svg);
      }
      for (var i = 0; i < 5; i++) {
        for (var f2 = 0; f2 < 2; f2++) {
          el('rect', { x: 94 + f2 * 14, y: y0 + i * h + 3, width: 11, height: h - 6, rx: 2, fill: C.grn, 'fill-opacity': (0.25 + r() * 0.6).toFixed(2), stroke: C.grn, 'class': 'tile' }, svg);
        }
        for (var j2 = 0; j2 < 6; j2++) {
          var x = x0 + j2 * w, y = y0 + i * h, v = R[i][j2];
          el('rect', { x: x + 1, y: y + 1, width: w - 2, height: h - 2, rx: 3, fill: 'rgba(230,234,255,.07)', stroke: C.dim }, svg);
          if (v) { label(svg, x + w / 2, y + 13.5, String(v), 'in', 'middle'); continue; }
          var d = (300 + n * 45) + 'ms';
          css(el('rect', { x: x + 1, y: y + 1, width: w - 2, height: h - 2, rx: 3, fill: C.yel, 'class': 'hit' }, svg), { 'transition-delay': d });
          label(svg, x + w / 2, y + 13.5, '·', 'zero dimmer', 'middle');
          css(label(svg, x + w / 2, y + 13.5, guess[n], 'one', 'middle'), { 'transition-delay': d });
          n++;
        }
      }
      label(svg, 101, 38, 'users', 'small', 'middle');
      label(svg, 126, 22, 'films', 'small', 'end');
      label(svg, 16, 82, 'ratings ≈', 'fade');
      label(svg, 16, 97, 'users · films', 'fade');
    },
    // a rising, waving series separates into its trend and its season
    week11: function (svg) {
      var n = 72, x = function (i) { return 20 + i * 280 / (n - 1); };
      var trend = function (i) { return 1 + i / n * 1.5; }, wave = function (i) { return Math.sin(i / 12 * 2 * Math.PI - 1.2); };
      var path = function (f) { var d = ''; for (var i = 0; i < n; i++) d += (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + f(i).toFixed(1); return d; };
      el('path', { d: path(function (i) { return 138 - trend(i) * (1 + wave(i) * .2) * 38; }), fill: 'none', stroke: C.sky, 'stroke-width': 1.8, 'stroke-linejoin': 'round', 'class': 'out-first' }, svg);
      el('path', { d: path(function (i) { return 104 - trend(i) * 26; }), pathLength: 1, fill: 'none', stroke: C.yel, 'stroke-width': 2.4, 'stroke-linecap': 'round', 'class': 'draw' }, svg);
      css(el('path', { d: path(function (i) { return 118 - wave(i) * 13; }), pathLength: 1, fill: 'none', stroke: C.grn, 'stroke-width': 2, 'stroke-linecap': 'round', 'class': 'draw' }, svg), { 'transition-delay': '220ms' });
      label(svg, 20, 18, 'passengers', 'out-first');
      label(svg, 20, 64, 'trend', 'fade');
      label(svg, 20, 98, 'season', 'fade');
    }
  };

  var cards = [].slice.call(document.querySelectorAll('.wk'));
  var stops = {};
  [].forEach.call(document.querySelectorAll('.stop[data-week]'), function (s) { stops[s.dataset.week] = s; });

  cards.forEach(function (card) {
    var plate = card.querySelector('.plate'), draw = VIZ[plate && plate.dataset.viz];
    if (!draw) return;
    var svg = el('svg', { viewBox: '0 0 320 150', preserveAspectRatio: 'xMidYMid meet', focusable: 'false' }, plate);
    var hooks = draw(svg) || {};
    var on = false;
    card.play = function () { if (on) return; on = true; plate.classList.add('play'); if (hooks.play) hooks.play(); };
    card.stop = function () { if (!on || still) return; on = false; plate.classList.remove('play'); if (hooks.stop) hooks.stop(); };
    if (still) { card.play(); return; }
    card.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') card.play(); });
    card.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') card.stop(); });
    card.addEventListener('focusin', card.play);
    card.addEventListener('focusout', function (e) { if (!card.contains(e.relatedTarget)) card.stop(); });
  });

  // touch screens have no hover, so a card plays while most of it is on screen
  if (!still && 'IntersectionObserver' in window && matchMedia('(hover: none)').matches) {
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (en) { var c = en.target; if (!c.play) return; en.intersectionRatio > 0.6 ? c.play() : c.stop(); });
    }, { threshold: [0, 0.6] });
    cards.forEach(function (c) { io.observe(c); });
  }

  // the route and the cards point at each other
  function pair(card, stop) {
    if (!card || !stop) return;
    [[card, stop], [stop, card]].forEach(function (p) {
      p[0].addEventListener('pointerenter', function () { p[1].classList.add('hl'); });
      p[0].addEventListener('pointerleave', function () { p[1].classList.remove('hl'); });
    });
  }
  cards.forEach(function (c) { pair(c, stops[c.dataset.week]); });
  var w8 = document.getElementById('week8-images');
  if (w8 && stops.week8) pair(w8, stops.week8);

  // the credit: dots start anywhere and settle into the name; the pointer pushes them, a click scatters them again
  function credit() {
    var box = document.getElementById('made'); if (!box) return;
    var name = box.querySelector('.made-name'), cv = box.querySelector('canvas'), g = cv.getContext('2d');
    var pts = [], W = 0, H = 0, rad = 3, raf = 0, met = still, seen = false, mx = -1e4, my = -1e4;
    function scatter(p) { p.x = Math.random() * W; p.y = Math.random() * H; p.vx = p.vy = 0; }
    function build() {
      var b = box.getBoundingClientRect(), n = name.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), font = getComputedStyle(name);
      if (!b.width) return;
      W = b.width; H = b.height; cv.width = Math.round(W * d); cv.height = Math.round(H * d); g.setTransform(d, 0, 0, d, 0, 0);
      var size = parseFloat(font.fontSize), text = name.textContent, c = document.createElement('canvas'), t = c.getContext('2d', { willReadFrequently: true });
      var face = function () { t.font = '600 ' + size + 'px Fraunces, Georgia, serif'; t.fontKerning = 'none'; };
      face(); var ink = t.measureText(text), left = ink.actualBoundingBoxLeft + size * .02;   // the canvas can set the name wider than the page does, so measure it here
      c.width = Math.ceil(left + ink.actualBoundingBoxRight + size * .03); c.height = Math.ceil(n.height); face();
      var base = n.height / 2 + size * .3, px, x, y, s = Math.max(3.4, size / 34), old = pts;
      t.lineWidth = size * .022; t.lineJoin = 'round'; t.fillText(text, left, base); t.strokeText(text, left, base); px = t.getImageData(0, 0, c.width, c.height).data;
      var high = base - t.measureText('x').actualBoundingBoxAscent * 1.12;
      var dotted = text.split('').map(function (ch, i) { return /[ij]/.test(ch) ? [t.measureText(text.slice(0, i)).width, t.measureText(text.slice(0, i + 1)).width] : null; }).filter(Boolean);
      pts = []; rad = s * .37;
      for (y = s / 2; y < c.height; y += s) for (x = s / 2; x < c.width; x += s) {
        if (px[((y | 0) * c.width + (x | 0)) * 4 + 3] < 120) continue;
        var o = old[pts.length], p = { tx: n.left - b.left + x, ty: n.top - b.top + y, k: .02 + Math.random() * .035, hot: y < high && dotted.some(function (r) { return x - left >= r[0] && x - left <= r[1]; }) };
        if (o) { p.x = o.x; p.y = o.y; p.vx = p.vy = 0; } else scatter(p);
        pts.push(p);
      }
      if (still) pts.forEach(function (p) { p.x = p.tx; p.y = p.ty; });
      draw(); wake();
    }
    function draw() {
      g.clearRect(0, 0, W, H);
      [false, true].forEach(function (hot) {                 // the dots of i, i and j carry the book's yellow
        g.fillStyle = hot ? C.yel : '#fff'; g.beginPath();
        pts.forEach(function (p) { if (p.hot === hot) { g.moveTo(p.x + rad, p.y); g.arc(p.x, p.y, rad, 0, 7); } });
        g.fill();
      });
    }
    function step() {
      raf = 0; var most = 0;
      pts.forEach(function (p) {
        var ax = (p.tx - p.x) * p.k, ay = (p.ty - p.y) * p.k, dx = p.x - mx, dy = p.y - my, q = Math.sqrt(dx * dx + dy * dy) || 1;
        if (q < 70) { ax += dx / q * (1 - q / 70) * 5; ay += dy / q * (1 - q / 70) * 5; }
        p.vx = (p.vx + ax) * .78; p.vy = (p.vy + ay) * .78; p.x += p.vx; p.y += p.vy;
        most = Math.max(most, Math.abs(p.vx) + Math.abs(p.vy));
      });
      draw(); if (most > .04) wake();
    }
    function wake() { if (!raf && met && seen && !still) raf = requestAnimationFrame(step); }
    var ready = document.fonts && document.fonts.load ? document.fonts.load('600 100px Fraunces', 'Kshitij') : Promise.resolve();
    ready.catch(function () {}).then(function () {
      box.classList.add('dots'); build();
      new ResizeObserver(build).observe(box);
      new IntersectionObserver(function (e) { var r = e[e.length - 1]; seen = r.isIntersecting; if (r.intersectionRatio > .45) met = true; wake(); }, { threshold: [0, .5] }).observe(box);
    });
    if (still) return;
    box.addEventListener('pointermove', function (e) { var b = box.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; wake(); });
    ['pointerleave', 'pointercancel'].forEach(function (ev) { box.addEventListener(ev, function () { mx = my = -1e4; wake(); }); });
    name.addEventListener('click', function () { mx = my = -1e4; pts.forEach(scatter); wake(); });
  }
  credit();

  // continue where you left off
  var last = null;
  try { last = localStorage.getItem('mlp-last'); } catch (e) { /* storage blocked */ }
  var card = last && document.getElementById(last), go = document.getElementById('cv-go');
  if (card && go) {
    var link = card.querySelector('.wk-go');
    go.href = link.getAttribute('href');
    go.firstChild.textContent = 'Continue with Week ' + card.querySelector('.wk-n').textContent + ': ' + card.querySelector('.wk-t').textContent;
    var stop = stops[last] || (last === 'week8-images' && stops.week8);
    if (stop) { stop.classList.add('last'); stop.querySelector('a').setAttribute('aria-description', 'Last opened'); }
  }
})();
