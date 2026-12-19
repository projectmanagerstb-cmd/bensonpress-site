(function () {
  var pages = Array.prototype.slice.call(document.querySelectorAll(".c-page"));
  if (!pages.length) return;
  var ids = pages.map(function (p) { return p.id; });
  var links = Array.prototype.slice.call(document.querySelectorAll("#c-links a"));
  var menu = document.querySelector(".c-menu");
  var nav = document.getElementById("c-links");
  document.documentElement.classList.add("js-pages");

  function current() {
    var h = (location.hash || "").replace("#", "");
    if (h === "events") return "publishing"; // Events area lives inside the Publishing view
    return ids.indexOf(h) >= 0 ? h : "home";
  }

  function show(id) {
    pages.forEach(function (p) { p.hidden = p.id !== id; });
    links.forEach(function (a) {
      if (a.getAttribute("data-page") === id) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    var page = document.getElementById(id);
    var t = page && page.getAttribute("data-title");
    var tmp = document.createElement("textarea");
    tmp.innerHTML = t || "";
    document.title = (id === "home" ? "Benson Press | Knowledge into action" : tmp.value + " | Benson Press");
    if (nav) nav.classList.remove("open");
    if (menu) menu.setAttribute("aria-expanded", "false");
  }

  if (menu && nav) {
    menu.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      menu.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) {
        nav.classList.remove("open");
        menu.setAttribute("aria-expanded", "false");
        menu.focus();
      }
    });
  }

  // Links with data-page switch the visible page and update the hash.
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[data-page]");
    if (!a) return;
    var id = a.getAttribute("data-page");
    e.preventDefault();
    if (location.hash !== "#" + id) history.pushState(null, "", "#" + id);
    show(id);
    window.scrollTo(0, 0);
  });

  function scrollForHash() {
    var ev = document.getElementById("events");
    if (location.hash === "#events" && ev) ev.scrollIntoView({ block: "start" });
    else window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", function () { show(current()); scrollForHash(); });
  show(current());
  if (location.hash === "#events") {
    // images above may still be loading; settle, then jump to the Events area
    window.addEventListener("load", function () { scrollForHash(); });
    setTimeout(scrollForHash, 300);
  }

  /* RACI pilot request (?sent=pilot returns here from FormSubmit). In-page links like #pilot-request
     scroll without changing the hash, so the Technology & Innovation page stays visible. */
  var pilotThanks = document.getElementById("pilot-thanks");
  if (pilotThanks && new URLSearchParams(location.search).get("sent") === "pilot") pilotThanks.hidden = false;

  /* RACI Preview option on the pilot form: the choice sets the email subject so preview requests are
     labeled clearly in the inbox. Both choices still go to sean@bensonpress.com through FormSubmit. */
  var requestType = document.getElementById("pilot-request-type");
  if (requestType) {
    var pilotForm = requestType.form;
    var pilotSubject = pilotForm.querySelector('input[name="_subject"]');
    var pilotNext = pilotForm.querySelector('input[name="_next"]');
    var whyLabel = document.getElementById("pilot-why-label");
    var pilotSubmit = document.getElementById("pilot-submit");
    var syncRequestType = function () {
      var preview = requestType.value === "RACI Preview access";
      if (pilotSubject) pilotSubject.value = preview ? "RACI Preview access request" : "RACI Enterprise founding pilot request";
      if (pilotNext) pilotNext.value = preview ? "https://bensonpress.com/?sent=preview#technology" : "https://bensonpress.com/?sent=pilot#technology";
      if (whyLabel) whyLabel.textContent = preview ? "What would you like to see in RACI Preview?" : "Why do you want to join the pilot?";
      if (pilotSubmit) pilotSubmit.textContent = preview ? "Request RACI Preview access" : "Send pilot request";
    };
    if (new URLSearchParams(location.search).get("request") === "preview") requestType.value = "RACI Preview access";
    requestType.addEventListener("change", syncRequestType);
    syncRequestType();
  }
  if (pilotThanks && new URLSearchParams(location.search).get("sent") === "preview") {
    pilotThanks.textContent = "Thank you. Your RACI Preview access request is on its way to sean@bensonpress.com.";
    pilotThanks.hidden = false;
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]:not([data-page])');
    if (!a) return;
    var target = document.getElementById(a.getAttribute("href").slice(1));
    if (!target || ids.indexOf(target.id) >= 0) return;
    var host = target.closest(".c-page");
    if (host && host.hidden) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  /* DIY: "Select your state" opens an email to sean@bensonpress.com (nothing is stored) */
  var sf = document.getElementById("state-form");
  if (sf) {
    sf.addEventListener("submit", function (e) {
      e.preventDefault();
      var sel = document.getElementById("state-select");
      if (!sel || !sel.value) return;
      var st = sel.value;
      location.href = "mailto:sean@bensonpress.com?subject=" +
        encodeURIComponent("DIY kits: state interest - " + st) +
        "&body=" + encodeURIComponent("Please let me know when state-specific DIY kit editions for " + st + " are available.");
    });
  }
})();
