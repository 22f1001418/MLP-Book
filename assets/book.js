/* Shared header, theme, teacher mode and week-to-week navigation.
   To add a week: add one line to WEEKS. */
(function () {
  'use strict';
  var WEEKS = [
    { id: 'week1', n: 1, title: 'Pandas Visualizer ↗', url: 'https://pandas-vision.vercel.app/' },
    { id: 'week2', n: 2, title: 'Getting data ready for models' },
    { id: 'week3', n: 3, title: 'Chaining transformers' },
    { id: 'week4', n: 4, title: 'Thirteen ways to learn' },
    { id: 'week5', n: 5, title: 'Regression on California Housing' },
    { id: 'week6', n: 6, title: 'Classification with scikit-learn' },
    { id: 'week7', n: 7, title: 'Model evaluation' },
    { id: 'week8', n: 8, title: 'Text classification' },
    { id: 'week8-images', n: 8, title: 'Image classification' },
    { id: 'week9', n: 9, title: 'Clustering' },
    { id: 'week10', n: 10, title: 'Recommender systems' }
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

  function arrow(w, glyph, label) {
    return '<a class="bk-btn" ' + (w ? 'href="' + href(w) + '"' : 'aria-disabled="true"') +
      ' aria-label="' + label + ' week">' + glyph + '</a>';
  }
  var bar = document.getElementById('bk-bar');
  bar.innerHTML =
    '<a class="bk-brand" href="' + base + 'index.html">MLP <span><span class="bk-long">book</span></span></a>' +
    arrow(prev, '‹', 'Previous') +
    '<select class="bk-sel" aria-label="Choose a week"><option value="">Contents</option>' +
    WEEKS.map(function (w) { return '<option value="' + href(w) + '"' + (w.id === page ? ' selected' : '') + '>Week ' + w.n + ' · ' + w.title + '</option>'; }).join('') +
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
  window.Book = { toggleTeach: function () { if (teachBtn) teachBtn.click(); } };

  // the pager sits below this script in the week pages, so wait for the whole document
  function fillPager() {
    var pager = document.getElementById('bk-pager');
    if (pager) pager.innerHTML =
      (prev ? '<a href="' + href(prev) + '"><small>‹ Previous</small>Week ' + prev.n + ' · ' + prev.title + '</a>' : '') +
      (next ? '<a class="bk-next" href="' + href(next) + '"><small>Next ›</small>Week ' + next.n + ' · ' + next.title + '</a>' : '');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fillPager);
  else fillPager();
})();
