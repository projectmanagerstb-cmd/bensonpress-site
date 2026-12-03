(function () {
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
  if (!tabs.length || panels.some(function (p) { return !p; })) return;
  var ids = panels.map(function (p) { return p.id; });
  var homeId = ids.indexOf("home") >= 0 ? "home" : ids[0];
  document.documentElement.classList.add("js-tabs");

  function show(id, focus) {
    var i = ids.indexOf(id);
    if (i < 0) i = ids.indexOf(homeId);
    if (i < 0) i = 0;
    tabs.forEach(function (t, n) {
      var on = n === i;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      panels[n].hidden = !on;
    });
    if (focus) tabs[i].focus();
    return ids[i];
  }

  function fromHash() {
    var h = (location.hash || "").replace("#", "");
    if (ids.indexOf(h) >= 0) return h;
    if (h) {
      var el = document.getElementById(h);
      var home = document.getElementById(homeId);
      if (el && home && home.contains(el)) return homeId;
    }
    return homeId;
  }

  function setHash(id) {
    var next = "#" + id;
    if (location.hash === next) return;
    if (history.pushState) history.pushState(null, "", next);
    else location.hash = id;
  }

  tabs.forEach(function (t, n) {
    t.addEventListener("click", function (e) {
      e.preventDefault();
      setHash(show(ids[n]));
      var bar = document.getElementById("biz-tabs");
      if (bar && bar.scrollIntoView) bar.scrollIntoView({ block: "start" });
    });
    t.addEventListener("keydown", function (e) {
      var k = e.key, to = -1;
      if (k === "ArrowRight") to = (n + 1) % tabs.length;
      else if (k === "ArrowLeft") to = (n - 1 + tabs.length) % tabs.length;
      else if (k === "Home") to = 0;
      else if (k === "End") to = tabs.length - 1;
      if (to < 0) return;
      e.preventDefault();
      var id = show(ids[to], true);
      if (history.replaceState) history.replaceState(null, "", "#" + id);
    });
  });

  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[data-tab]");
    if (!a) return;
    e.preventDefault();
    var id = show(a.getAttribute("data-tab"));
    setHash(id);
    var bar = document.getElementById("biz-tabs");
    if (bar && bar.scrollIntoView) bar.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  window.addEventListener("hashchange", function () { show(fromHash()); });
  show(fromHash());
})();
