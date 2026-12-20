/* Elektrik portföyü 3B sayfaları: tema, üst çubuk, özel açılır liste ve kaydırıcı dolgusu.
   Sayfanın kendi betiğine dokunmaz; yalnızca DOM'u sarar ve select değişikliklerini olay olarak iletir. */
(function () {
  'use strict';

  var THEME_KEY = 'bergaman-theme';
  var root = document.documentElement;

  function savedTheme() {
    try { return localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark'; } catch (e) { return 'dark'; }
  }
  function applyTheme(t) {
    root.dataset.theme = t;
    root.style.colorScheme = t;
  }
  applyTheme(savedTheme());

  var SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  var CHEVRON = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6l5 5 5-5"/></svg>';

  function buildBar() {
    var bar = document.createElement('div');
    bar.className = 'ek-bar';
    bar.innerHTML =
      '<a class="ek-brand" href="/" aria-label="Bergaman ana sayfa"><b>Bergaman</b><small>Ejderhanın Dünyası</small></a>' +
      '<nav class="ek-nav" aria-label="Site">' +
      '<a href="/portfolio" class="ek-hide-sm">Work</a>' +
      '<a href="/elektrik">Elektrik portföyü</a>' +
      '<button type="button" class="ek-theme"></button>' +
      '</nav>';
    var btn = bar.querySelector('.ek-theme');
    function paint() {
      var light = root.dataset.theme === 'light';
      btn.innerHTML = light ? MOON : SUN;
      btn.setAttribute('aria-label', light ? 'Koyu temayı kullan' : 'Açık temayı kullan');
      btn.title = btn.getAttribute('aria-label');
    }
    btn.addEventListener('click', function () {
      var next = root.dataset.theme === 'light' ? 'dark' : 'light';
      applyTheme(next);
      try { localStorage.setItem(THEME_KEY, next); } catch (e) { /* özel mod */ }
      paint();
    });
    paint();
    document.body.insertBefore(bar, document.body.firstChild);
  }

  /* ---------- Özel açılır liste ---------- */
  var openList = null;

  function closeList() {
    if (!openList) return;
    openList.list.remove();
    openList.btn.setAttribute('aria-expanded', 'false');
    openList = null;
  }

  function enhanceSelect(sel) {
    if (sel.dataset.ekDone) return;
    sel.dataset.ekDone = '1';

    var wrap = document.createElement('div');
    wrap.className = 'ek-select';
    sel.parentNode.insertBefore(wrap, sel);
    wrap.appendChild(sel);
    sel.tabIndex = -1;
    sel.setAttribute('aria-hidden', 'true');

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ek-sel-btn';
    btn.setAttribute('aria-haspopup', 'listbox');
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<span></span>' + CHEVRON;
    wrap.appendChild(btn);

    var label = sel.closest('.row') && sel.closest('.row').querySelector('label span');
    if (label) btn.setAttribute('aria-label', label.textContent);

    function text() {
      var o = sel.options[sel.selectedIndex];
      return o ? o.text : '';
    }
    function sync() {
      var t = text();
      var span = btn.firstChild;
      if (span.textContent !== t) span.textContent = t;
    }
    sel._ekSync = sync;
    sync();

    function choose(i) {
      if (i < 0 || i >= sel.options.length) return;
      if (sel.selectedIndex !== i) {
        sel.selectedIndex = i;
        sel.dispatchEvent(new Event('input', { bubbles: true }));
        sel.dispatchEvent(new Event('change', { bubbles: true }));
      }
      sync();
      closeList();
      btn.focus();
    }

    function open() {
      closeList();
      var list = document.createElement('ul');
      list.className = 'ek-sel-list';
      list.setAttribute('role', 'listbox');
      var active = sel.selectedIndex;
      Array.prototype.forEach.call(sel.options, function (o, i) {
        var li = document.createElement('li');
        li.setAttribute('role', 'option');
        li.textContent = o.text;
        if (i === sel.selectedIndex) li.setAttribute('aria-selected', 'true');
        li.addEventListener('mousedown', function (e) { e.preventDefault(); choose(i); });
        list.appendChild(li);
      });
      document.body.appendChild(list);

      var r = btn.getBoundingClientRect();
      var below = window.innerHeight - r.bottom - 12;
      var above = r.top - 12;
      var h = Math.min(list.scrollHeight + 10, 280);
      var up = h > below && above > below;
      list.style.left = r.left + 'px';
      list.style.width = r.width + 'px';
      list.style.maxHeight = Math.max(120, up ? above : below) + 'px';
      if (up) list.style.bottom = (window.innerHeight - r.top + 4) + 'px';
      else list.style.top = (r.bottom + 4) + 'px';

      btn.setAttribute('aria-expanded', 'true');
      openList = { list: list, btn: btn, sel: sel, active: active, choose: choose };
      markActive(active);
    }

    function markActive(i) {
      if (!openList) return;
      var items = openList.list.children;
      for (var k = 0; k < items.length; k++) items[k].removeAttribute('data-active');
      var el = items[i];
      if (el) {
        el.setAttribute('data-active', 'true');
        el.scrollIntoView({ block: 'nearest' });
      }
      openList.active = i;
    }

    btn.addEventListener('click', function () {
      if (openList && openList.btn === btn) closeList(); else open();
    });
    btn.addEventListener('keydown', function (e) {
      var isOpen = openList && openList.btn === btn;
      var n = sel.options.length;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (!isOpen) { open(); return; }
        markActive(Math.max(0, Math.min(n - 1, openList.active + (e.key === 'ArrowDown' ? 1 : -1))));
      } else if ((e.key === 'Enter' || e.key === ' ') && isOpen) {
        e.preventDefault();
        choose(openList.active);
      } else if (e.key === 'Escape' && isOpen) {
        e.preventDefault();
        closeList();
      } else if (e.key === 'Home' && isOpen) {
        e.preventDefault(); markActive(0);
      } else if (e.key === 'End' && isOpen) {
        e.preventDefault(); markActive(n - 1);
      } else if (e.key === 'Tab') {
        closeList();
      }
    });
  }

  document.addEventListener('mousedown', function (e) {
    if (openList && !openList.list.contains(e.target) && !openList.btn.contains(e.target)) closeList();
  });
  window.addEventListener('resize', closeList);
  document.addEventListener('scroll', function (e) {
    if (openList && !openList.list.contains(e.target)) closeList();
  }, true);

  /* ---------- Kaydırıcı dolgusu ---------- */
  function paintRange(r) {
    var min = +r.min || 0;
    var max = +r.max || 100;
    var p = max > min ? ((+r.value - min) / (max - min)) * 100 : 0;
    var s = p.toFixed(1) + '%';
    if (r.style.getPropertyValue('--p') !== s) r.style.setProperty('--p', s);
  }

  /* Sayfa betiği değerleri programatik de değiştirir (hazır ayarlar); bu yüzden düzenli eşitlenir. */
  function tick() {
    var selects = document.querySelectorAll('#panel select, .ek-enh select');
    for (var i = 0; i < selects.length; i++) {
      enhanceSelect(selects[i]);
      if (selects[i]._ekSync) selects[i]._ekSync();
    }
    var ranges = document.querySelectorAll('#panel input[type=range], .ek-enh input[type=range]');
    for (var j = 0; j < ranges.length; j++) paintRange(ranges[j]);
  }

  function init() {
    buildBar();
    tick();
    setInterval(tick, 200);
    document.addEventListener('input', function (e) {
      if (e.target && e.target.type === 'range') paintRange(e.target);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
