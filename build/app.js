(function () {
  var KEY = 'ccl-done-v1';
  var done = {};
  var canSave = true;
  try {
    localStorage.setItem(KEY + '-test', '1'); localStorage.removeItem(KEY + '-test');
    done = JSON.parse(localStorage.getItem(KEY)) || {};
  } catch (e) { canSave = false; }
  function save() { if (canSave) { try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (e) {} } }
  if (!canSave) {
    var hs = document.querySelector('.howto .save');
    if (hs) hs.textContent = '（このブラウザでは保存できないため、閉じると消えます）';
  }

  document.documentElement.classList.add('js');
  var panels = Array.prototype.slice.call(document.querySelectorAll('.panel'));
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));
  var order = panels.map(function (p) { return p.dataset.panel; });
  var names = {};
  tabs.forEach(function (t) { names[t.dataset.tab] = t.childNodes[1].textContent; });

  // Checkboxes on every link item
  var items = Array.prototype.slice.call(document.querySelectorAll('.panel li')).filter(function (li) {
    return li.querySelector(':scope > a');
  });
  items.forEach(function (li) {
    var a = li.querySelector(':scope > a');
    var id = a.getAttribute('href');
    li.dataset.id = id;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'ck';
    b.textContent = '✓';
    li.appendChild(b);
    b.addEventListener('click', function () {
      if (done[id]) { delete done[id]; } else { done[id] = 1; }
      save(); render();
    });
  });

  function render() {
    var total = 0, fin = 0, per = {}, seen = {};
    items.forEach(function (li) {
      var on = !!done[li.dataset.id];
      li.classList.toggle('done', on);
      li.querySelector('.ck').setAttribute('aria-label', on ? '見た印を外す' : '見た印をつける');
      li.querySelector('.ck').setAttribute('aria-pressed', on ? 'true' : 'false');
      var k = li.closest('.panel').dataset.panel;
      per[k] = per[k] || [0, 0];
      per[k][1]++;
      if (on) per[k][0]++;
      if (!seen[li.dataset.id]) { seen[li.dataset.id] = 1; total++; if (on) fin++; }
    });
    document.querySelectorAll('[data-count]').forEach(function (el) {
      var c = per[el.dataset.count];
      if (!c) { el.textContent = ''; return; }
      el.textContent = el.classList.contains('tc') ? c[0] + '/' + c[1] : (c[0] === c[1] ? '✓ 完了' : c[0] + ' / ' + c[1] + ' 件');
      el.classList.toggle('done', c[0] === c[1]);
    });
    var pct = total ? Math.round(fin / total * 100) : 0;
    document.querySelector('.pfill').style.width = pct + '%';
    document.querySelector('.ptext').textContent = '進み具合 ' + fin + ' / ' + total + '（' + pct + '%）';
  }

  // Prev / next buttons
  panels.forEach(function (p, i) {
    var nav = p.querySelector('.pager');
    if (!nav) return;
    var prev = order[i - 1], next = order[i + 1];
    if (prev) nav.insertAdjacentHTML('beforeend', '<a class="prev" href="#' + prev + '"><small>← 前へ</small>' + names[prev] + '</a>');
    if (next) nav.insertAdjacentHTML('beforeend', '<a class="next" href="#' + next + '"><small>次へ →</small>' + names[next] + '</a>');
  });

  var current = null;
  function show(key, target) {
    if (order.indexOf(key) < 0) key = 'home';
    panels.forEach(function (p) { p.classList.toggle('active', p.dataset.panel === key); });
    tabs.forEach(function (t) {
      var on = t.dataset.tab === key;
      if (on) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current');
      if (on) t.scrollIntoView({ block: 'nearest', inline: 'center' });
    });
    if (target) { target.scrollIntoView(); }
    else if (current !== null && current !== key) { window.scrollTo(0, 0); }
    current = key;
  }

  function route() {
    var h = location.hash.slice(1);
    try { h = decodeURIComponent(h); } catch (e) { h = ''; }
    if (!h || h === 'route') return show('home');
    if (order.indexOf(h) >= 0) return show(h);
    // Old anchors (e.g. #easy-videos) open the tab that contains them
    var el = document.getElementById(h);
    var p = el && el.closest('.panel');
    show(p ? p.dataset.panel : 'home', el);
  }
  window.addEventListener('hashchange', function () { clearSearch(); route(); });

  document.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
    if (/^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(e.target.tagName) || document.body.classList.contains('searching')) return;
    var i = order.indexOf(current);
    if (e.key === 'ArrowRight' && i < order.length - 1) location.hash = order[i + 1];
    if (e.key === 'ArrowLeft' && i > 0) location.hash = order[i - 1];
  });

  // Search across all tabs
  var q = document.getElementById('q');
  var searchables = items.concat(Array.prototype.slice.call(document.querySelectorAll('.glossary > div')));
  searchables.forEach(function (el) { el.dataset.text = el.textContent.toLowerCase(); });
  function clearSearch() {
    if (!q.value) return;
    q.value = '';
    applySearch();
  }
  function applySearch() {
    var term = q.value.trim().toLowerCase();
    document.body.classList.toggle('searching', !!term);
    searchables.forEach(function (el) { el.classList.toggle('hide', !!term && el.dataset.text.indexOf(term) < 0); });
    var any = false;
    document.querySelectorAll('.panel ul, .panel dl').forEach(function (list) {
      var vis = !term || list.querySelector(':scope > li:not(.hide), :scope > div:not(.hide)');
      list.classList.toggle('hide', !vis);
      if (term && vis) any = true;
      // hide the heading/note right before an emptied list
      var prev = list.previousElementSibling;
      while (prev && (prev.tagName === 'P' || prev.tagName === 'H3')) {
        prev.classList.toggle('hide', !vis);
        if (prev.tagName === 'H3') break;
        prev = prev.previousElementSibling;
      }
    });
    panels.forEach(function (p) {
      if (p.dataset.panel === 'home') return;
      p.classList.toggle('hide', !!term && !p.querySelector('li:not(.hide), .glossary > div:not(.hide)'));
      p.querySelectorAll('.block').forEach(function (b) {
        b.classList.toggle('hide', !!term && !b.querySelector('li:not(.hide), .glossary > div:not(.hide)'));
      });
    });
    document.getElementById('noresult').hidden = !term || any;
    if (!term) route();
  }
  q.addEventListener('input', applySearch);
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || !q.value) return;
    var same = a.getAttribute('href') === location.hash || (a.getAttribute('href') === '#home' && !location.hash);
    clearSearch();
    if (same) { e.preventDefault(); route(); }
  });

  render();
  route();
})();
