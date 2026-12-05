import sys; D=sys.argv[1]; OUT=sys.argv[2]
css=open(D+'/style.css',encoding='utf-8').read()
css=css.replace('"Hiragino Sans", sans-serif','"Segoe UI", Roboto, sans-serif')
css+='''.prompt { position:relative; white-space:pre-wrap; background:var(--card); border:1px dashed var(--accent); border-radius:10px; padding:12px 84px 12px 14px; margin:0 0 10px; font-size:15px; line-height:1.55; }
.copy { position:absolute; top:10px; right:10px; font:inherit; font-size:13px; font-weight:700; padding:5px 12px; border-radius:999px; border:none; background:var(--accent); color:#fff; cursor:pointer; }
.copy.ok { background:var(--ok); }
code { font-size:13px; background:var(--line); padding:1px 5px; border-radius:4px; overflow-wrap:anywhere; user-select:all; -webkit-user-select:all; }\n.copy.demo { position:static; display:inline-block; padding:1px 8px; font-size:12px; cursor:default; }
.warn { background:#fdf0d5; color:#5a4210; border:1px solid #e9c46a; border-radius:10px; padding:12px 14px; font-size:15px; margin:0 0 16px; }\n.warn a { color:#8a5a00; font-weight:600; }\n@media (prefers-color-scheme: dark) { .warn { background:#3d3218; color:#f3e2b3; border-color:#7a6224; } .warn a { color:#f3c766; } }\n.tip { background:var(--accent-soft); border-radius:10px; padding:10px 14px; font-size:15px; margin:16px 0 0; }
ul.plain li { padding-right:14px; }
ol.rules { padding-left:22px; margin:0 0 20px; display:grid; gap:10px; }
ol.rules li { padding-right:14px; }
li > span a { color:var(--accent); }
'''
js=open(D+'/app.js',encoding='utf-8').read()
def rep(a,b):
    global js
    assert a in js, a[:70]
    js=js.replace(a,b,1)
rep("var KEY = 'ccl-done-v1';","var KEY = 'cce-done-v1';")
rep("if (hs) hs.textContent = '（このブラウザでは保存できないため、閉じると消えます）';","if (hs) hs.textContent = ' (this browser can\\'t save it, so ticks disappear when you close the page)';")
rep("""    var id = a.getAttribute('href');""","""    var id = li.dataset.key || (a.getAttribute('href') + '|' + a.textContent.trim());""")
rep("""on ? '見た印を外す' : '見た印をつける'""","""on ? 'Mark as not done' : 'Mark as done'""")
rep("""(c[0] === c[1] ? '✓ 完了' : c[0] + ' / ' + c[1] + ' 件')""","""(c[0] === c[1] ? '✓ Done' : c[0] + ' of ' + c[1] + ' done')""")
rep("""'進み具合 ' + fin + ' / ' + total + '（' + pct + '%）'""","""'Progress ' + fin + ' / ' + total + ' (' + pct + '%)'""")
rep("<small>← 前へ</small>","<small>← Back</small>")
rep("<small>次へ →</small>","<small>Next →</small>")
rep("""document.querySelectorAll('.panel li')).filter(""","""document.querySelectorAll('.panel ul:not(.plain) > li')).filter(""")
rep("""  // Prev / next buttons""","""  // Copy buttons on prompt boxes
  document.querySelectorAll('.prompt').forEach(function (box) {
    var text = box.textContent;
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
        if (good) ok(); else b.textContent = 'Select & copy';
      }
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(ok, fallback); else fallback();
    });
  });

  // Prev / next buttons""")
rep("""items.concat(Array.prototype.slice.call(document.querySelectorAll('.glossary > div')))""","""items.concat(Array.prototype.slice.call(document.querySelectorAll('.prompt')))""")
rep("""    document.querySelectorAll('.panel ul, .panel dl').forEach(function (list) {
      var vis = !term || list.querySelector(':scope > li:not(.hide), :scope > div:not(.hide)');""","""    document.querySelectorAll('.prompt').forEach(function (p) { if (term && !p.classList.contains('hide')) any = true; });
    document.querySelectorAll('.panel ul:not(.plain)').forEach(function (list) {
      var vis = !term || list.querySelector(':scope > li:not(.hide)');""")
rep("""      p.classList.toggle('hide', !!term && !p.querySelector('li:not(.hide), .glossary > div:not(.hide)'));
      p.querySelectorAll('.block').forEach(function (b) {
        b.classList.toggle('hide', !!term && !b.querySelector('li:not(.hide), .glossary > div:not(.hide)'));
      });""","""      p.classList.toggle('hide', !!term && !p.querySelector('ul:not(.plain) > li:not(.hide), .prompt:not(.hide)'));""")
rep("""      if (done[id]) { delete done[id]; } else { done[id] = 1; }""","""      if (canSave) { try { done = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {} }
      if (done[id]) { delete done[id]; } else { done[id] = 1; }""")
rep("""  function save() { if (canSave) { try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (e) {} } }""","""  function save() {
    if (!canSave) return;
    try { localStorage.setItem(KEY, JSON.stringify(done)); }
    catch (e) { var hs = document.querySelector('.howto .save'); if (hs) hs.textContent = ' (saving failed on this device, so ticks may disappear)'; }
  }""")
rep("""    var text = box.textContent;""","""    var text = box.textContent.trim();
    box.dataset.text = text.toLowerCase();""")
rep("""        if (good) ok(); else b.textContent = 'Select & copy';""","""        if (good) { ok(); return; }
        var r = document.createRange(); r.selectNodeContents(box.firstChild);
        var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
        b.textContent = 'Selected — now copy';
        b.setAttribute('aria-label', 'Text selected. Use Copy from your device menu, or Command+C / Ctrl+C');""")
rep("""  searchables.forEach(function (el) { el.dataset.text = el.textContent.toLowerCase(); });""","""  searchables.forEach(function (el) { if (!el.dataset.text) el.dataset.text = el.textContent.toLowerCase(); });""")
rep("""    document.getElementById('noresult').hidden = !term || any;""","""    // hide headings and notes whose group has nothing left
    document.querySelectorAll('.panel h3').forEach(function (h) {
      var group = [], el = h.nextElementSibling;
      while (el && !/^(H2|H3|NAV)$/.test(el.tagName)) { group.push(el); el = el.nextElementSibling; }
      var content = group.filter(function (g) { return g.classList.contains('prompt') || g.tagName === 'UL' || g.tagName === 'OL'; });
      var vis = !term || !content.length || content.some(function (g) { return !g.classList.contains('hide'); });
      h.classList.toggle('hide', !vis);
      group.forEach(function (g) { if (/^(P|DIV)$/.test(g.tagName) && !g.classList.contains('prompt')) g.classList.toggle('hide', !vis); });
    });
    document.querySelectorAll('.panel ol.rules').forEach(function (o) { o.classList.toggle('hide', !!term); });
    document.getElementById('noresult').hidden = !term || any;""")
rep("""    if (/^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(e.target.tagName) || document.body.classList.contains('searching')) return;
    var i = order.indexOf(current);
    if (e.key === 'ArrowRight' && i < order.length - 1) location.hash = order[i + 1];
    if (e.key === 'ArrowLeft' && i > 0) location.hash = order[i - 1];""","""    var onTab = e.target.classList && e.target.classList.contains('tab');
    if ((!onTab && /^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(e.target.tagName)) || document.body.classList.contains('searching')) return;
    var i = order.indexOf(current), to = null;
    if (e.key === 'ArrowRight' && i < order.length - 1) to = order[i + 1];
    if (e.key === 'ArrowLeft' && i > 0) to = order[i - 1];
    if (!to) return;
    location.hash = to;
    if (onTab) { var t = document.querySelector('.tab[data-tab="' + to + '"]'); if (t) t.focus(); }""")
rep("""    // Old anchors (e.g. #easy-videos) open the tab that contains them""","""    // Other anchors open the tab that contains them""")
open(D+'/app-en.js','w',encoding='utf-8').write(js)
body=open(D+'/en-body.html',encoding='utf-8').read()
steps=[('home','Start','0'),('setup','Get Claude','1'),('learn','Watch','2'),('connect','Connect','3'),('plugins','Plugins','4'),('agent','Your agent','5'),('playbook','Playbook','6'),('website','Website','7'),('safety','Stay safe','8'),('more','Later','9')]
tabs=''.join('<a class="tab" href="#%s" data-tab="%s"><span class="n">%s</span>%s<span class="tc" data-count="%s"></span></a>'%(k,k,n,t,k) for k,t,n in steps)
html='''<!DOCTYPE html>
<html lang="en-AU">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22%3E%3Ctext y=%22.9em%22 font-size=%2290%22%3E🚗%3C/text%3E%3C/svg%3E">
<title>Claude for Your Japan Car Export Business — The No-Fuss Guide</title>
<style>
'''+css+'''</style>
</head>
<body>
<header class="top">
  <div class="bar">
    <a class="brand" href="#home">Claude for Japan Car Exporters</a>
    <input id="q" type="search" placeholder="Search (e.g. auction, freee, website)" aria-label="Search this guide">
  </div>
  <div class="progress"><div class="ptrack"><div class="pfill"></div></div><span class="ptext"></span></div>
  <nav class="tabs" aria-label="Steps">'''+tabs+'''</nav>
</header>
<main>
<div id="noresult" hidden>Nothing found. Try another word.</div>
'''+body+'''
<footer>Links checked December 2026. Apps and plans change — if something looks different, ask Claude what's changed.<br>Not affiliated with Anthropic. Put together by a mate.</footer>
</main>
<script>
'''+js+'''</script>
</body>
</html>
'''
open(OUT,'w',encoding='utf-8').write(html)
print('ok', html.count('<li><a'), 'links', html.count('class="prompt"'), 'prompts')
