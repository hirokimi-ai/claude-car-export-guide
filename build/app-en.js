(function () {
  var KEY = 'cce-done-v1';
  var done = {};
  var canSave = true;
  try {
    localStorage.setItem(KEY + '-test', '1'); localStorage.removeItem(KEY + '-test');
    done = JSON.parse(localStorage.getItem(KEY)) || {};
  } catch (e) { canSave = false; }
  function save() {
    if (!canSave) return;
    try { localStorage.setItem(KEY, JSON.stringify(done)); }
    catch (e) { var hs = document.querySelector('.howto .save'); if (hs) hs.textContent = ' (saving failed on this device, so ticks may disappear)'; }
  }
  if (!canSave) {
    var hs = document.querySelector('.howto .save');
    if (hs) hs.textContent = ' (this browser can\'t save it, so ticks disappear when you close the page)';
  }

  document.documentElement.classList.add('js');
  var panels = Array.prototype.slice.call(document.querySelectorAll('.panel'));
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));
  var order = panels.map(function (p) { return p.dataset.panel; });
  var names = {};
  tabs.forEach(function (t) { names[t.dataset.tab] = t.childNodes[1].textContent; });

  // Checkboxes on every link item
  var items = Array.prototype.slice.call(document.querySelectorAll('.panel ul:not(.plain) > li')).filter(function (li) {
    return li.querySelector(':scope > a');
  });
  items.forEach(function (li) {
    var a = li.querySelector(':scope > a');
    var id = li.dataset.key || (a.getAttribute('href') + '|' + a.textContent.trim());
    li.dataset.id = id;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'ck';
    b.textContent = '✓';
    li.appendChild(b);
    b.addEventListener('click', function () {
      if (canSave) { try { done = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {} }
      if (done[id]) { delete done[id]; } else { done[id] = 1; }
      save(); render();
    });
  });

  function render() {
    var total = 0, fin = 0, per = {}, seen = {};
    items.forEach(function (li) {
      var on = !!done[li.dataset.id];
      li.classList.toggle('done', on);
      li.querySelector('.ck').setAttribute('aria-label', on ? 'Mark as not done' : 'Mark as done');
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
      el.textContent = el.classList.contains('tc') ? c[0] + '/' + c[1] : (c[0] === c[1] ? '✓ Done' : c[0] + ' of ' + c[1] + ' done');
      el.classList.toggle('done', c[0] === c[1]);
    });
    var pct = total ? Math.round(fin / total * 100) : 0;
    document.querySelector('.pfill').style.width = pct + '%';
    document.querySelector('.ptext').textContent = 'Progress ' + fin + ' / ' + total + ' (' + pct + '%)';
  }

  // Copy buttons on prompt boxes
  document.querySelectorAll('.prompt').forEach(function (box) {
    var text = box.textContent.trim();
    box.dataset.text = text.toLowerCase();
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'copy'; b.textContent = 'Copy';
    b.setAttribute('aria-label', 'Copy this instruction');
    box.appendChild(b);
    b.addEventListener('click', function () {
      function ok() { b.textContent = 'Copied ✓'; b.classList.add('ok'); setTimeout(function () { b.textContent = 'Copy'; b.classList.remove('ok'); }, 1800); }
      function fallback() {
        var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', '');
        ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta);
        ta.select(); ta.setSelectionRange(0, text.length);
        var good = false;
        try { good = document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(ta);
        if (good) { ok(); return; }
        var r = document.createRange(); r.selectNodeContents(box.firstChild);
        var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
        b.textContent = 'Selected — now copy';
        b.setAttribute('aria-label', 'Text selected. Use Copy from your device menu, or Command+C / Ctrl+C');
      }
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(ok, fallback); else fallback();
    });
  });

  // Prev / next buttons
  panels.forEach(function (p, i) {
    var nav = p.querySelector('.pager');
    if (!nav) return;
    var prev = order[i - 1], next = order[i + 1];
    if (prev) nav.insertAdjacentHTML('beforeend', '<a class="prev" href="#' + prev + '"><small>← Back</small>' + names[prev] + '</a>');
    if (next) nav.insertAdjacentHTML('beforeend', '<a class="next" href="#' + next + '"><small>Next →</small>' + names[next] + '</a>');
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
    // Other anchors open the tab that contains them
    var el = document.getElementById(h);
    var p = el && el.closest('.panel');
    show(p ? p.dataset.panel : 'home', el);
  }
  window.addEventListener('hashchange', function () { clearSearch(); route(); });

  document.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
    var onTab = e.target.classList && e.target.classList.contains('tab');
    if ((!onTab && /^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(e.target.tagName)) || document.body.classList.contains('searching')) return;
    var i = order.indexOf(current), to = null;
    if (e.key === 'ArrowRight' && i < order.length - 1) to = order[i + 1];
    if (e.key === 'ArrowLeft' && i > 0) to = order[i - 1];
    if (!to) return;
    location.hash = to;
    if (onTab) { var t = document.querySelector('.tab[data-tab="' + to + '"]'); if (t) t.focus(); }
  });

  // Search across all tabs
  var q = document.getElementById('q');
  var searchables = items.concat(Array.prototype.slice.call(document.querySelectorAll('.prompt')));
  searchables.forEach(function (el) { if (!el.dataset.text) el.dataset.text = el.textContent.toLowerCase(); });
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
    document.querySelectorAll('.prompt').forEach(function (p) { if (term && !p.classList.contains('hide')) any = true; });
    document.querySelectorAll('.panel ul:not(.plain)').forEach(function (list) {
      var vis = !term || list.querySelector(':scope > li:not(.hide)');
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
      p.classList.toggle('hide', !!term && !p.querySelector('ul:not(.plain) > li:not(.hide), .prompt:not(.hide)'));
    });
    // hide headings and notes whose group has nothing left
    document.querySelectorAll('.panel h3').forEach(function (h) {
      var group = [], el = h.nextElementSibling;
      while (el && !/^(H2|H3|NAV)$/.test(el.tagName)) { group.push(el); el = el.nextElementSibling; }
      var content = group.filter(function (g) { return g.classList.contains('prompt') || g.tagName === 'UL' || g.tagName === 'OL'; });
      var vis = !term || !content.length || content.some(function (g) { return !g.classList.contains('hide'); });
      h.classList.toggle('hide', !vis);
      group.forEach(function (g) { if (/^(P|DIV)$/.test(g.tagName) && !g.classList.contains('prompt')) g.classList.toggle('hide', !vis); });
    });
    document.querySelectorAll('.panel ol.rules').forEach(function (o) { o.classList.toggle('hide', !!term); });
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
