(function () {
  var root = document.documentElement;

  /* ---------- Language switch ---------- */
  var titles = {
    en: "Guilherme Yuiti de Queiroz Barbosa | Control engineering portfolio",
    fr: "Guilherme Yuiti de Queiroz Barbosa | Portfolio en automatique"
  };
  var langButtons = document.querySelectorAll("[data-set-lang]");
  function applyLang(lang) {
    root.classList.toggle("fr", lang === "fr");
    root.lang = lang;
    document.title = titles[lang];
    langButtons.forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-set-lang") === lang));
    });
  }
  applyLang(root.classList.contains("fr") ? "fr" : "en");
  langButtons.forEach(function (b) {
    b.addEventListener("click", function () {
      var lang = b.getAttribute("data-set-lang");
      applyLang(lang);
      try { localStorage.setItem("lang", lang); } catch (e) {}
    });
  });

  /* ---------- Phone menu ---------- */
  var menuBtn = document.querySelector(".menu-btn");
  var index = document.getElementById("index");
  menuBtn.addEventListener("click", function () {
    var open = index.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  index.addEventListener("click", function (e) {
    if (e.target.closest("a")) {
      index.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
    }
  });

  /* ---------- Projects carousel ---------- */
  var car = document.querySelector(".carousel");
  if (car) {
    var tabs = Array.prototype.slice.call(car.querySelectorAll('[role="tab"]'));
    var slides = tabs.map(function (t) { return document.getElementById(t.getAttribute("aria-controls")); });
    var count = car.querySelector(".car-count");
    var cur = 0;
    function titleOf(i) {
      var t = tabs[i];
      var en = t.querySelectorAll(":scope > .l-en")[0], fr = t.querySelectorAll(":scope > .l-fr")[0];
      return { en: en ? en.textContent : "", fr: fr ? fr.textContent : "" };
    }
    function show(i, opts) {
      opts = opts || {};
      var n = slides.length, back = opts.back;
      i = (i + n) % n;
      slides.forEach(function (s, k) { s.hidden = k !== i; s.classList.remove("enter", "back"); });
      tabs.forEach(function (t, k) {
        t.setAttribute("aria-selected", String(k === i));
        t.tabIndex = k === i ? 0 : -1;
      });
      if (opts.animate) {
        void slides[i].offsetWidth;
        slides[i].classList.add("enter");
        if (back) slides[i].classList.add("back");
      }
      cur = i;
      count.textContent = (i + 1) + " / " + n;
      var p = titleOf((i - 1 + n) % n), q = titleOf((i + 1) % n);
      car.querySelectorAll(".car-foot .car-prev .car-label").forEach(function (el) {
        el.innerHTML = '<span class="l-en">' + p.en + '</span><span class="l-fr">' + p.fr + "</span>";
      });
      car.querySelectorAll(".car-foot .car-next .car-label").forEach(function (el) {
        el.innerHTML = '<span class="l-en">Next: ' + q.en + '</span><span class="l-fr">Suivant : ' + q.fr + "</span>";
      });
      if (opts.scroll) {
        var top = car.getBoundingClientRect().top;
        if (top < 0) car.scrollIntoView({ block: "start" });
      }
      if (opts.focusTab) tabs[i].focus();
    }
    tabs.forEach(function (t, k) {
      t.addEventListener("click", function () { if (k !== cur) show(k, { animate: true, back: k < cur }); });
      t.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight") { e.preventDefault(); show(cur + 1, { animate: true, focusTab: true }); }
        if (e.key === "ArrowLeft") { e.preventDefault(); show(cur - 1, { animate: true, back: true, focusTab: true }); }
      });
    });
    car.querySelectorAll(".car-prev").forEach(function (b) {
      b.addEventListener("click", function () { show(cur - 1, { animate: true, back: true, scroll: b.classList.contains("car-wide") }); });
    });
    car.querySelectorAll(".car-next").forEach(function (b) {
      b.addEventListener("click", function () { show(cur + 1, { animate: true, scroll: b.classList.contains("car-wide") }); });
    });
    // links to another project, e.g. <a href="#ta" data-slide="ta">
    car.querySelectorAll("a[data-slide]").forEach(function (a) {
      a.addEventListener("click", function (e) {
        var k = slides.map(function (s) { return s.id; }).indexOf(a.getAttribute("data-slide"));
        if (k < 0) return;
        e.preventDefault();
        show(k, { animate: true, back: k < cur, scroll: true });
      });
    });
    // swipe on touch screens
    var sx = null, sy = null;
    car.addEventListener("touchstart", function (e) { var t = e.touches[0]; sx = t.clientX; sy = t.clientY; }, { passive: true });
    car.addEventListener("touchend", function (e) {
      if (sx === null) return;
      var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      sx = null;
      if (Math.abs(dx) > 70 && Math.abs(dx) > 2 * Math.abs(dy) && !e.target.closest(".diagram")) {
        show(cur + (dx < 0 ? 1 : -1), { animate: true, back: dx > 0 });
      }
    }, { passive: true });
    show(0);
  }

  /* ---------- Highlight the current section in the sidebar ---------- */
  var links = Array.prototype.slice.call(index.querySelectorAll("a"));
  var byId = {};
  links.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
  var sections = Array.prototype.slice.call(document.querySelectorAll("main .sec"));
  function mark() {
    var y = window.scrollY + window.innerHeight * 0.3, current = sections[0];
    sections.forEach(function (s) { if (s.offsetTop <= y) current = s; });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = sections[sections.length - 1];
    links.forEach(function (a) { a.classList.remove("on"); a.removeAttribute("aria-current"); });
    // sections shown side by side share the same top: highlight all of them
    sections.forEach(function (s) {
      var a = byId[s.id];
      if (a && Math.abs(s.offsetTop - current.offsetTop) < 4) { a.classList.add("on"); a.setAttribute("aria-current", "true"); }
    });
  }
  var ticking = false;
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(function () { mark(); ticking = false; }); }
  }, { passive: true });
  window.addEventListener("resize", mark);
  mark();
})();
