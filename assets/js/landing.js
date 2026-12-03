(function () {
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
  if (!tabs.length || panels.some(function (p) { return !p; })) return;
  var ids = panels.map(function (p) { return p.id; });
  document.documentElement.classList.add('js-tabs');

  function show(id, focus) {
    var i = ids.indexOf(id);
    if (i < 0) i = 0;
    tabs.forEach(function (t, n) {
      var on = n === i;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      panels[n].hidden = !on;
    });
    if (focus) tabs[i].focus();
    return ids[i];
  }

  function fromHash() {
    var h = (location.hash || '').replace('#', '');
    return ids.indexOf(h) >= 0 ? h : ids[0];
  }

  tabs.forEach(function (t, n) {
    t.addEventListener('click', function (e) {
      e.preventDefault();
      var id = show(ids[n]);
      if (history.pushState) history.pushState(null, '', '#' + id);
      else location.hash = id;
    });
    t.addEventListener('keydown', function (e) {
      var k = e.key, to = -1;
      if (k === 'ArrowRight') to = (n + 1) % tabs.length;
      else if (k === 'ArrowLeft') to = (n - 1 + tabs.length) % tabs.length;
      else if (k === 'Home') to = 0;
      else if (k === 'End') to = tabs.length - 1;
      if (to < 0) return;
      e.preventDefault();
      var id = show(ids[to], true);
      if (history.replaceState) history.replaceState(null, '', '#' + id);
    });
  });

  // In-page links to a tab (for example the hero buttons) switch tabs too.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-tab]');
    if (!a) return;
    e.preventDefault();
    var id = show(a.getAttribute('data-tab'));
    if (history.pushState) history.pushState(null, '', '#' + id);
    var bar = document.getElementById('biz-tabs');
    if (bar && bar.scrollIntoView) bar.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  window.addEventListener('hashchange', function () { show(fromHash()); });
  show(fromHash());
})();
