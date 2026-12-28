// EN/IT switch shared by every page.
// English lives in the HTML. Each translatable element has data-i18n="key"
// (or data-i18n-alt="key" for image alt text) and the page defines the Italian
// strings in window.ERRATA_IT before loading this file.
(function () {
  var STORE = "errata_lang";
  var it = window.ERRATA_IT || {};
  var texts = [], alts = [];
  var titleEn = document.title;
  var current = "en";

  document.querySelectorAll("[data-i18n]").forEach(function (el) {
    var key = el.getAttribute("data-i18n");
    if (!(key in it)) { console.warn("errata: missing Italian text for", key); return; }
    texts.push({ el: el, en: el.innerHTML, it: it[key] });
  });
  document.querySelectorAll("[data-i18n-alt]").forEach(function (el) {
    var key = el.getAttribute("data-i18n-alt");
    if (!(key in it)) { console.warn("errata: missing Italian alt for", key); return; }
    alts.push({ el: el, en: el.alt, it: it[key] });
  });

  function set(lang, remember) {
    current = lang === "it" ? "it" : "en";
    document.documentElement.lang = current;
    document.title = (current === "it" && it.title) || titleEn;
    texts.forEach(function (t) { t.el.innerHTML = t[current]; });
    alts.forEach(function (a) { a.el.alt = a[current]; });
    document.querySelectorAll("[data-set-lang]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-set-lang") === current));
    });
    if (remember) { try { localStorage.setItem(STORE, current); } catch (_) {} }
    document.dispatchEvent(new CustomEvent("errata:lang", { detail: current }));
  }

  document.querySelectorAll("[data-set-lang]").forEach(function (b) {
    b.addEventListener("click", function () { set(b.getAttribute("data-set-lang"), true); });
  });

  window.ErrataLang = { get: function () { return current; }, set: function (l) { set(l, true); } };

  // English by default; Italian only if the reader picked it before.
  var saved = null;
  try { saved = localStorage.getItem(STORE); } catch (_) {}
  set(saved === "it" ? "it" : "en", false);
})();
