/* Events photo gallery lightbox: click/tap to enlarge, Esc to close, Left/Right to move,
   swipe on touch screens, focus trapped while open and returned to the photo on close. */
(function () {
  var galleries = Array.prototype.slice.call(document.querySelectorAll("[data-ev-gallery]"));
  if (!galleries.length) return;

  var lb = document.createElement("div");
  lb.className = "ev-lb";
  lb.hidden = true;
  lb.setAttribute("role", "dialog");
  lb.setAttribute("aria-modal", "true");
  lb.setAttribute("aria-label", "Photo viewer");
  lb.innerHTML =
    '<span class="ev-lb-count" aria-live="polite"></span>' +
    '<button type="button" class="ev-lb-btn ev-lb-close" aria-label="Close photo viewer">&times;</button>' +
    '<button type="button" class="ev-lb-btn ev-lb-prev" aria-label="Previous photo">&#8249;</button>' +
    '<figure class="ev-lb-fig"><img class="ev-lb-img" alt=""><figcaption class="ev-lb-cap"></figcaption></figure>' +
    '<button type="button" class="ev-lb-btn ev-lb-next" aria-label="Next photo">&#8250;</button>';
  document.body.appendChild(lb);

  var img = lb.querySelector(".ev-lb-img");
  var cap = lb.querySelector(".ev-lb-cap");
  var count = lb.querySelector(".ev-lb-count");
  var btnClose = lb.querySelector(".ev-lb-close");
  var btnPrev = lb.querySelector(".ev-lb-prev");
  var btnNext = lb.querySelector(".ev-lb-next");
  var items = [];
  var index = 0;
  var opener = null;

  function render() {
    var btn = items[index];
    var thumb = btn.querySelector("img");
    img.src = btn.getAttribute("data-full") || thumb.currentSrc || thumb.src;
    img.alt = thumb.alt;
    cap.textContent = thumb.alt;
    count.textContent = (index + 1) + " / " + items.length;
  }
  function open(list, i, from) {
    items = list; index = i; opener = from;
    render();
    lb.hidden = false;
    document.body.classList.add("ev-lb-open");
    btnClose.focus();
  }
  function close() {
    if (lb.hidden) return;
    lb.hidden = true;
    document.body.classList.remove("ev-lb-open");
    img.removeAttribute("src");
    if (opener) opener.focus({ preventScroll: true });
  }
  function step(d) {
    index = (index + d + items.length) % items.length;
    render();
  }

  galleries.forEach(function (g) {
    var list = Array.prototype.slice.call(g.querySelectorAll(".ev-open"));
    list.forEach(function (btn, i) {
      btn.addEventListener("click", function () { open(list, i, btn); });
    });
  });

  btnClose.addEventListener("click", close);
  btnPrev.addEventListener("click", function () { step(-1); });
  btnNext.addEventListener("click", function () { step(1); });
  lb.addEventListener("click", function (e) {
    if (e.target === lb || e.target.classList.contains("ev-lb-fig")) close();
  });

  document.addEventListener("keydown", function (e) {
    if (lb.hidden) return;
    if (e.key === "Escape") { e.preventDefault(); close(); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
    else if (e.key === "Tab") {
      var f = [btnClose, btnPrev, btnNext];
      var at = f.indexOf(document.activeElement);
      e.preventDefault();
      var next = e.shiftKey ? (at <= 0 ? f.length - 1 : at - 1) : (at === f.length - 1 || at < 0 ? 0 : at + 1);
      f[next].focus();
    }
  });

  var sx = null, sy = null;
  lb.addEventListener("touchstart", function (e) {
    if (e.touches.length !== 1) { sx = null; return; }
    sx = e.touches[0].clientX; sy = e.touches[0].clientY;
  }, { passive: true });
  lb.addEventListener("touchend", function (e) {
    if (sx === null) return;
    var t = e.changedTouches[0];
    var dx = t.clientX - sx, dy = t.clientY - sy;
    sx = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
  }, { passive: true });
})();
