/* Shared header, contents sheet, theme and teacher mode.
   To add a week: add one line to WEEKS (k is the short label on the route) and one hue in book.css. */
(function () {
  'use strict';
  var WEEKS = [
    { id: 'week1', n: 1, k: '1', title: 'Pandas Visualizer', url: 'https://pandas-vision.vercel.app/' },
    { id: 'week2', n: 2, k: '2', title: 'Getting data ready for models' },
    { id: 'week3', n: 3, k: '3', title: 'Chaining transformers' },
    { id: 'week4', n: 4, k: '4', title: 'Thirteen ways to learn' },
    { id: 'week5', n: 5, k: '5', title: 'Regression on California Housing' },
    { id: 'week6', n: 6, k: '6', title: 'Classification with scikit-learn' },
    { id: 'week7', n: 7, k: '7', title: 'Model evaluation' },
    { id: 'week8', n: 8, k: '8a', title: 'Text classification' },
    { id: 'week8-images', n: 8, k: '8b', title: 'Image classification' },
    { id: 'week9', n: 9, k: '9', title: 'Clustering' },
    { id: 'week10', n: 10, k: '10', title: 'Recommender systems' },
    { id: 'week11', n: 11, k: '11', title: 'Time series' }
  ];
  var root = document.documentElement, body = document.body;
  var page = body.dataset.week || '';                      // folder name, empty on the cover
  var base = page ? '../' : '';
  var href = function (w) { return w.url || base + w.id + '/index.html'; };   // url = hosted elsewhere
  var i = WEEKS.findIndex(function (w) { return w.id === page; });
  var prev = WEEKS[i - 1], next = page ? WEEKS[i + 1] : WEEKS[0];
  if (!page) prev = null;
  function save(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } }
  function load(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  if (i >= 0) save('mlp-last', page);                     // the cover offers to continue from here

  var paths = {
    find: '<circle cx="11" cy="11" r="7"/><path d="m20.5 20.5-4.5-4.5"/>', down: '<path d="m6 9.5 6 6 6-6"/>', close: '<path d="M5 5l14 14M19 5 5 19"/>',
    sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.3M12 19.2v2.3M2.5 12h2.3M19.2 12h2.3M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6"/>',
    moon: '<path d="M20.5 14.2A8.6 8.6 0 0 1 9.8 3.5a8.6 8.6 0 1 0 10.7 10.7Z"/>', pen: '<path d="M4 20l1-4.5L16.5 4 20 7.5 8.5 19Z"/>'
  };
  function icon(n) { return '<svg class="bk-ic" viewBox="0 0 24 24" aria-hidden="true">' + paths[n] + '</svg>'; }

  var bar = document.getElementById('bk-bar'), here = WEEKS[i];
  if (page) bar.dataset.in = '';
  bar.innerHTML =
    '<a class="bk-brand" href="' + base + 'index.html" aria-label="MLP book, cover">MLP<span class="bk-long"> book</span></a>' +
    (here ? '<nav class="bk-route" aria-label="Weeks"><ol>' + WEEKS.map(function (w) {
      return w === here
        ? '<li class="bk-here"><button type="button" class="bk-now" aria-haspopup="dialog" title="Open the contents"><b>' + w.k + '</b><span id="bk-where">' + w.title + '</span>' + icon('down') + '</button></li>'
        : '<li><a class="bk-stop" href="' + href(w) + '" aria-label="Week ' + w.n + ', ' + w.title + '">' + w.k + '</a><span class="bk-tip" aria-hidden="true">' + w.title + '</span></li>';
    }).join('') + '</ol></nav>' : '') +
    '<div class="bk-tools"><button type="button" class="bk-btn bk-find" aria-haspopup="dialog" aria-label="Find a topic">' + icon('find') + '<span class="bk-word">Find a topic</span></button>' +
    (body.hasAttribute('data-teacher') ? '<button type="button" class="bk-btn" id="bk-teach" title="Show teacher notes and prompts" aria-label="Teacher notes">' + icon('pen') + '<span class="bk-word">Teacher</span></button>' : '') +
    '<button type="button" class="bk-btn" id="bk-theme"></button></div>';

  /* ---------- contents sheet: every week, its topics, and a search across all of them ---------- */
  var sheet, topics = null;
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // the cover already lists every section, so read them from there instead of keeping a second list
  function readTopics() {
    if (topics) return Promise.resolve(topics);
    var from = function (doc) {
      topics = {};
      doc.querySelectorAll('.wk').forEach(function (c) {
        topics[c.id] = Array.prototype.map.call(c.querySelectorAll('.wk-secs a'), function (a) { return { t: a.textContent, u: base + a.getAttribute('href') }; });
      });
      return topics;
    };
    if (!page) return Promise.resolve(from(document));
    return fetch(base + 'index.html').then(function (r) { return r.text(); })
      .then(function (t) { return from(new DOMParser().parseFromString(t, 'text/html')); })
      .catch(function () { topics = {}; topics[page] = window.Book.sections || []; return topics; });   // opened as a local file
  }
  function buildSheet() {
    sheet = document.createElement('dialog');
    sheet.className = 'bk-sheet'; sheet.setAttribute('aria-label', 'Contents');
    sheet.innerHTML = '<div class="bk-sh"><div class="bk-sh-top"><label class="bk-q">' + icon('find') +
      '<input type="search" placeholder="Find a topic, like PCA or F1" aria-label="Find a topic" autocomplete="off" spellcheck="false"></label>' +
      '<button type="button" class="bk-x" aria-label="Close the contents">' + icon('close') + '</button></div>' +
      '<div class="bk-cols"><ol class="bk-weeks">' + WEEKS.map(function (w) {
        return '<li><a href="' + href(w) + '" data-w="' + w.id + '"><b>' + w.k + '</b><span>' + w.title + '</span></a></li>';
      }).join('') + '</ol><div class="bk-topics"></div></div><ol class="bk-hits" hidden></ol><p class="bk-none" role="status" hidden></p></div>';
    body.appendChild(sheet);
    var q = sheet.querySelector('input'), cols = sheet.querySelector('.bk-cols'), hits = sheet.querySelector('.bk-hits'), none = sheet.querySelector('.bk-none');
    function show(id) {
      var w = WEEKS.find(function (x) { return x.id === id; }), list = (topics && topics[id]) || [];
      sheet.dataset.ch = id;
      sheet.querySelectorAll('.bk-weeks a').forEach(function (a) { a.classList.toggle('on', a.dataset.w === id); });
      sheet.querySelector('.bk-topics').innerHTML = list.length
        ? '<p>In ' + w.title + '</p><ol>' + list.map(function (s) { return '<li><a href="' + s.u + '">' + esc(s.t) + '</a></li>'; }).join('') + '</ol>'
        : '<p>' + (w.url ? 'Opens the Pandas Visualizer, a separate site.' : '') + '</p>';
    }
    sheet.show_ = show;
    ['pointerover', 'focusin'].forEach(function (ev) {
      sheet.querySelector('.bk-weeks').addEventListener(ev, function (e) { var a = e.target.closest('a'); if (a && a.dataset.w !== sheet.dataset.ch) show(a.dataset.w); });
    });
    q.addEventListener('input', function () {
      var s = q.value.trim().toLowerCase(), out = [];
      if (s) WEEKS.forEach(function (w) {
        ((topics && topics[w.id]) || []).forEach(function (t) { if (t.t.toLowerCase().indexOf(s) >= 0) out.push([w, t.t, t.u]); });
        if (w.title.toLowerCase().indexOf(s) >= 0) out.push([w, w.title, href(w)]);
      });
      cols.hidden = !!s; cols.style.display = s ? 'none' : '';
      hits.hidden = !out.length; none.hidden = !s || !!out.length;
      none.textContent = s && !out.length ? 'No topic is called that. Try a shorter word, or clear the search to see every week.' : '';
      hits.innerHTML = out.map(function (h) { return '<li><a href="' + h[2] + '"><b>' + h[0].k + '</b><span>' + esc(h[1]) + '</span><small>' + h[0].title + '</small></a></li>'; }).join('');
    });
    q.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var a = hits.querySelector('a'); if (a && !hits.hidden) a.click(); } });
    sheet.querySelector('.bk-x').addEventListener('click', function () { sheet.close(); });
    sheet.addEventListener('click', function (e) { if (e.target.closest('a')) sheet.close(); });   // a link inside this page only scrolls
    sheet.addEventListener('close', function () { root.style.overflow = ''; });
  }
  function openSheet(find) {
    if (!sheet) buildSheet();
    var q = sheet.querySelector('input');
    q.value = ''; q.dispatchEvent(new Event('input'));
    sheet.showModal(); root.style.overflow = 'hidden'; sheet.scrollTop = 0;
    sheet.show_(page || load('mlp-last') || 'week1');
    (find ? q : sheet.querySelector('.bk-weeks a.on') || q).focus({ preventScroll: true });
    readTopics().then(function () { sheet.show_(sheet.dataset.ch); });
  }
  bar.addEventListener('click', function (e) {
    if (e.target.closest('.bk-now')) openSheet(false);
    else if (e.target.closest('.bk-find')) openSheet(true);
  });
  addEventListener('keydown', function (e) {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || (sheet && sheet.open)) return;
    e.preventDefault(); openSheet(true);
  });

  var themeBtn = document.getElementById('bk-theme');
  function theme(t) {
    root.dataset.theme = t;
    themeBtn.innerHTML = icon(t === 'dark' ? 'sun' : 'moon');
    themeBtn.setAttribute('aria-label', 'Switch to ' + (t === 'dark' ? 'light' : 'dark') + ' theme');
    document.dispatchEvent(new CustomEvent('bk:theme'));   // for pages that draw on canvas
  }
  theme(root.dataset.theme === 'dark' ? 'dark' : 'light');
  themeBtn.addEventListener('click', function () {
    var t = root.dataset.theme === 'dark' ? 'light' : 'dark';
    theme(t); save('mlp-theme', t);
  });
  // the browser can restore a page from cache after the theme was changed elsewhere
  addEventListener('pageshow', function () { theme(load('mlp-theme') === 'dark' ? 'dark' : 'light'); });

  var teachBtn = document.getElementById('bk-teach');
  function teach(on) {
    body.classList.toggle('teach', on);
    teachBtn.setAttribute('aria-pressed', on);
    save('mlp-teach', on ? '1' : '0');
    document.dispatchEvent(new CustomEvent('bk:teach'));
  }
  if (teachBtn) {
    teachBtn.addEventListener('click', function () { teach(!body.classList.contains('teach')); });
    teach(load('mlp-teach') === '1');
  }
  window.Book = {
    toggleTeach: function () { if (teachBtn) teachBtn.click(); },
    week: here, prev: prev, next: next, href: href, sections: [],
    where: function (label, read) {                       // the bar names the section on screen and fills as you read
      var el = document.getElementById('bk-where');
      if (!el) return;
      el.textContent = label || here.title;
      el.parentNode.style.setProperty('--read', read);
    }
  };
})();
