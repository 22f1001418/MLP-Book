/* Shared header, theme, teacher mode and week-to-week navigation.
   To add a week: add one line to WEEKS. */
(function () {
  'use strict';
  var WEEKS = [
    { n: 2, title: 'Getting data ready for models' },
    { n: 3, title: 'Chaining transformers' },
    { n: 7, title: 'Model evaluation' },
    { n: 8, title: 'Text classification' }
  ];
  var root = document.documentElement, body = document.body;
  var week = +body.dataset.week || 0;                       // 0 = cover page
  var base = week ? '../' : '';
  var href = function (w) { return base + 'week' + w.n + '/index.html'; };
  var i = WEEKS.findIndex(function (w) { return w.n === week; });
  var prev = WEEKS[i - 1], next = week ? WEEKS[i + 1] : WEEKS[0];
  if (!week) prev = null;
  function save(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } }
  function load(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  function arrow(w, glyph, label) {
    return '<a class="bk-btn" ' + (w ? 'href="' + href(w) + '"' : 'aria-disabled="true"') +
      ' aria-label="' + label + ' week">' + glyph + '</a>';
  }
  var bar = document.getElementById('bk-bar');
  bar.innerHTML =
    '<a class="bk-brand" href="' + base + 'index.html">MLP <span><span class="bk-long">book</span></span></a>' +
    arrow(prev, '‹', 'Previous') +
    '<select class="bk-sel" aria-label="Choose a week"><option value="">Contents</option>' +
    WEEKS.map(function (w) { return '<option value="' + href(w) + '"' + (w.n === week ? ' selected' : '') + '>Week ' + w.n + ' · ' + w.title + '</option>'; }).join('') +
    '</select>' + arrow(next, '›', 'Next') +
    (body.hasAttribute('data-teacher') ? '<button type="button" class="bk-btn" id="bk-teach" title="Show teacher notes and prompts">✎<span class="bk-word">&nbsp;Teacher</span></button>' : '') +
    '<button type="button" class="bk-btn" id="bk-theme"></button>';

  bar.querySelector('select').addEventListener('change', function (e) {
    location.href = e.target.value || base + 'index.html';
  });

  var themeBtn = document.getElementById('bk-theme');
  function theme(t) {
    root.dataset.theme = t;
    themeBtn.textContent = t === 'dark' ? '☀' : '☾';
    themeBtn.setAttribute('aria-label', 'Switch to ' + (t === 'dark' ? 'light' : 'dark') + ' theme');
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
  window.Book = { toggleTeach: function () { if (teachBtn) teachBtn.click(); } };

  var pager = document.getElementById('bk-pager');
  if (pager) pager.innerHTML =
    (prev ? '<a href="' + href(prev) + '"><small>‹ Previous</small>Week ' + prev.n + ' · ' + prev.title + '</a>' : '') +
    (next ? '<a class="bk-next" href="' + href(next) + '"><small>Next ›</small>Week ' + next.n + ' · ' + next.title + '</a>' : '');
})();
