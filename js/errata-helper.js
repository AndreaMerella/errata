// MERELLA, the page helper. Needs errata-lang.js loaded first.
// Mount: <div id="errata-helper" data-page="home|beckham-8" data-root="./"></div>
(function () {
  var mount = document.getElementById("errata-helper");
  if (!mount || !window.ErrataLang) return;
  var root = mount.dataset.root || "./";
  var page = mount.dataset.page;
  var SPRITES = root + "assets/merella/";

  var SHORT = {
    en: "Genova, 1996. A kid sees Beckham on TV and wants his name on a grey United shirt. The shop hears \"Bergkamp\" and prints #8. Thirty years later his son won't wear the wrong number, unless Beckham signs it.",
    it: "Genova, 1996. Un bambino vede Beckham in TV e vuole il suo nome su una maglia grigia dello United. In negozio capiscono \"Bergkamp\" e stampano l'8. Trent'anni dopo suo figlio non vuole mettersi il numero sbagliato, a meno che Beckham non la firmi."
  };

  var ACTIONS = {
    read: { en: "Read the Beckham #8 story", it: "Leggi la storia di Beckham #8", run: function () { location.href = root + "beckham-8/"; } },
    about: { en: "What is errata?", it: "Cos'è errata?", run: function () {
      say({ en: "It's Andrea's ledger. There's one entry so far: a Beckham shirt with the wrong number on it.",
            it: "È il registro di Andrea. Per ora c'è una sola voce: una maglia di Beckham con il numero sbagliato." });
    } },
    short: { en: "Give me the short version", it: "Fammi un riassunto", run: function () { say(SHORT); } },
    shirt: { en: "Show me the shirt", it: "Fammi vedere la maglia", run: function () { go("shirt-back"); } },
    why: { en: "Why is it #8?", it: "Perché il numero 8?", run: function () { go("why-8"); } },
    sign: { en: "Help get it signed", it: "Aiutaci a farla firmare", run: function () {
      go("pitch", true);
      say({ en: "Use the button to copy the message, then post it and tag @davidbeckham. Thanks!",
            it: "Copia il messaggio con il pulsante, poi pubblicalo e tagga @davidbeckham. Grazie!" });
    } },
    home: { en: "Back to the ledger", it: "Torna al registro", run: function () { location.href = root; } },
    lang: { en: "Leggi in italiano", it: "Read in English", run: function () {
      window.ErrataLang.set(lang() === "it" ? "en" : "it");
      say({ en: "Done, we're in English.", it: "Fatto, ora è in italiano." });
    } }
  };
  var MENU = page === "home" ? ["read", "short", "about", "lang"] : ["lang", "short", "shirt", "why", "sign", "home"];
  var HELLO = { en: "Hey, I'm Merella. What do you need?", it: "Ciao, sono Merella. Cosa ti serve?" };
  var LABEL = { en: "Open the helper", it: "Apri l'assistente" };
  var CLOSE = { en: "Close", it: "Chiudi" };

  function lang() { return window.ErrataLang.get(); }

  mount.className = "helper helper-" + (page === "home" ? "inline" : "fixed");
  mount.innerHTML =
    '<div class="helper-panel" id="helper-panel" hidden>' +
      '<button type="button" class="helper-close">×</button>' +
      '<p class="helper-msg" role="status" aria-live="polite"></p>' +
      '<div class="helper-actions"></div>' +
    '</div>' +
    '<button type="button" class="helper-char" aria-expanded="false" aria-controls="helper-panel">' +
      '<img src="' + SPRITES + 'idle.png" alt="" width="236" height="316" />' +
    '</button>';

  var panel = mount.querySelector(".helper-panel");
  var msg = mount.querySelector(".helper-msg");
  var list = mount.querySelector(".helper-actions");
  var charBtn = mount.querySelector(".helper-char");
  var closeBtn = mount.querySelector(".helper-close");
  var sprite = charBtn.querySelector("img");
  var message = HELLO;
  var timer;

  ["wave", "coding"].forEach(function (n) { new Image().src = SPRITES + n + ".png"; });

  function pose(name, ms) {
    clearTimeout(timer);
    sprite.src = SPRITES + name + ".png";
    if (ms) timer = setTimeout(function () { pose("idle"); }, ms);
  }

  function say(text) {
    message = text;
    msg.textContent = text[lang()];
    pose("coding", 2200);
  }

  function go(id, keepOpen) {
    var el = document.getElementById(id);
    if (!el) return;
    if (!keepOpen) toggle(false);
    var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" });
  }

  function toggle(open) {
    panel.hidden = !open;
    charBtn.setAttribute("aria-expanded", String(open));
    if (open) { message = HELLO; msg.textContent = HELLO[lang()]; pose("wave", 1800); }
    else pose("idle");
  }

  var buttons = MENU.map(function (key) {
    var b = document.createElement("button");
    b.type = "button";
    b.addEventListener("click", ACTIONS[key].run);
    list.appendChild(b);
    return { el: b, text: ACTIONS[key] };
  });

  function relabel() {
    var l = lang();
    msg.textContent = message[l];
    charBtn.setAttribute("aria-label", LABEL[l]);
    closeBtn.setAttribute("aria-label", CLOSE[l]);
    buttons.forEach(function (b) { b.el.textContent = b.text[l]; });
  }

  charBtn.addEventListener("click", function () { toggle(panel.hidden); });
  closeBtn.addEventListener("click", function () { toggle(false); charBtn.focus(); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !panel.hidden) { toggle(false); charBtn.focus(); }
  });
  document.addEventListener("click", function (e) {
    if (!panel.hidden && !mount.contains(e.target) && !e.target.closest("[data-set-lang]")) toggle(false);
  });
  document.addEventListener("errata:lang", relabel);
  relabel();
})();
