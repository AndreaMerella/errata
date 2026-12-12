
(function () {
  const BALD_KEY = "merella_bald_session";
  const BASE = "./assets/merella/";
  const PRIO = { idle: 0, scroll: 1, transition: 2, wave: 3, kick: 4, coding: 5, shave: 6 };

  class MerellaAgent {
    constructor(mountEl) {
      this.mountEl = mountEl;
      this.audio = new window.MerellaAudio();
      this.isBald = sessionStorage.getItem(BALD_KEY) === "1";
      this.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      this.hidden = document.hidden;
      this.coding = false;
      this.state = "idle";
      this.prio = PRIO.idle;
      this.timers = new Set();
      this.offs = [];
      this.lastY = window.scrollY;
      this.lastT = performance.now();
      this.stopScrollTimer = null;
      this.raf = null;

      this.preload(["idle", "walk", "run", "jump", "land", "coding", "wave", "bald_peace", "jump_kick"]);
      this.render();
      this.bind();
      this.enableLetterKicks();
      this.wave("Ciao! Welcome to errata.");
    }

    preload(names) {
      names.forEach((n) => { const i = new Image(); i.src = `${BASE}${n}.png`; });
    }

    after(ms, fn) {
      const id = setTimeout(() => { this.timers.delete(id); if (!this.hidden) fn(); }, ms);
      this.timers.add(id);
      return id;
    }

    clearTimers() {
      this.timers.forEach((id) => clearTimeout(id));
      this.timers.clear();
    }

    on(target, ev, fn, opts) {
      target.addEventListener(ev, fn, opts);
      this.offs.push(() => target.removeEventListener(ev, fn, opts));
    }

    restFrame() {
      return this.isBald ? "bald_peace" : "idle";
    }

    render() {
      this.mountEl.innerHTML = `
        <div class="masthead-companion" data-assistant-target="anam-ready">
          <button class="masthead-companion-btn" id="m-btn" type="button" aria-label="Poke character companion">
            <img class="merella-sprite anim-idle" id="m-sprite" src="${BASE}${this.restFrame()}.png" alt="MERELLA character" />
          </button>
          <div class="merella-note-box">
            <span class="tag">assistant // anam-ready</span>
            <span id="m-msg">ready</span>
            <div class="merella-mini-actions">
              <button type="button" id="m-sound" aria-pressed="false">🔇</button>
              <button type="button" id="m-shave" title="Shaving sequence">✂</button>
              <button type="button" id="m-reset" title="Reset look" ${this.isBald ? "" : "hidden"}>↺</button>
            </div>
          </div>
        </div>
      `;
      this.btn = this.mountEl.querySelector("#m-btn");
      this.sprite = this.mountEl.querySelector("#m-sprite");
      this.msg = this.mountEl.querySelector("#m-msg");
      this.soundBtn = this.mountEl.querySelector("#m-sound");
      this.shaveBtn = this.mountEl.querySelector("#m-shave");
      this.resetBtn = this.mountEl.querySelector("#m-reset");
    }

    setVisual(frame, animClass) {
      this.sprite.src = `${BASE}${frame}.png`;
      this.sprite.className = `merella-sprite anim-${animClass}`;
    }

    say(text) {
      if (this.msg && text) this.msg.textContent = text;
    }

    release() {
      this.prio = PRIO.idle;
      if (this.coding) {
        this.prio = PRIO.coding;
        this.state = "coding";
        this.setVisual("coding", "coding");
        this.say("coding...");
        return;
      }
      this.state = "idle";
      this.setVisual(this.restFrame(), "idle");
      this.say(this.isBald ? "fresh buzz" : "working on things...");
    }

    wave(text = "Hey!") {
      if (PRIO.wave < this.prio) return;
      this.prio = PRIO.wave;
      this.state = "wave";
      this.setVisual(this.isBald ? "bald_peace" : "wave", "idle");
      this.say(text);
      this.after(1700, () => this.release());
    }

    setCoding(active) {
      this.coding = Boolean(active);
      if (this.coding && PRIO.coding >= this.prio) {
        this.prio = PRIO.coding;
        this.state = "coding";
        this.setVisual("coding", "coding");
        this.say("thinking & coding...");
      } else if (!this.coding && this.state === "coding") {
        this.release();
      }
    }

    runShave() {
      if (this.state === "shave") return;
      this.clearTimers();
      this.prio = PRIO.shave;
      this.state = "shave";
      const seq = [
        [0,    "shave_grab",       "idle", "beanie off?",     () => this.audio.pop()],
        [850,  "shave_beanie_off", "idle", "hair spotted!",   null],
        [1700, "shave_buzz_1",     "buzz", "bzzzz...",        () => this.audio.startBuzz()],
        [2900, "shave_buzz_2",     "buzz", "almost done...",  null],
        [4000, "shave_proud",      "idle", "clean 0.5mm!",    () => { this.audio.stopBuzz(); this.audio.pop(); }],
        [5200, "bald_peace",       "idle", "saved for session", () => {
          this.isBald = true;
          sessionStorage.setItem(BALD_KEY, "1");
          this.resetBtn.hidden = false;
          this.release();
        }]
      ];
      seq.forEach(([t, frame, anim, text, fn]) => {
        this.after(t, () => {
          this.setVisual(frame, anim);
          this.say(text);
          if (fn) fn();
        });
      });
    }

    resetLook() {
      this.audio.stopBuzz();
      this.isBald = false;
      sessionStorage.removeItem(BALD_KEY);
      this.resetBtn.hidden = true;
      this.wave("beanie restored!");
    }

    kickChar(el) {
      if (PRIO.kick < this.prio) return;
      this.prio = PRIO.kick;
      this.state = "kick";
      this.setVisual("jump_kick", "jump");
      this.audio.kick();
      if (!this.reduced) {
        const start = performance.now();
        const dir = Math.random() > 0.5 ? 1 : -1;
        const dur = 680;
        const tick = (now) => {
          const p = Math.min(1, (now - start) / dur);
          const x = Math.sin(p * Math.PI) * dir * 48;
          const y = -Math.sin(p * Math.PI) * 28;
          const r = Math.sin(p * Math.PI) * dir * 24;
          el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${r.toFixed(1)}deg)`;
          if (p < 1) this.raf = requestAnimationFrame(tick);
          else el.style.transform = "";
        };
        this.raf = requestAnimationFrame(tick);
      }
      this.after(640, () => this.release());
    }

    enableLetterKicks() {
      document.querySelectorAll("h1, .title").forEach((node) => {
        if (node.dataset.kickedReady) return;
        node.dataset.kickedReady = "1";
        const orig = node.textContent;
        node.textContent = "";
        [...orig].forEach((ch) => {
          if (!ch.trim()) {
            node.appendChild(document.createTextNode(ch));
            return;
          }
          const span = document.createElement("span");
          span.className = "merella-kick-char";
          span.textContent = ch;
          this.on(span, "click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.kickChar(span);
          });
          node.appendChild(span);
        });
      });
    }

    bind() {
      this.on(this.btn, "click", () => {
        this.audio.pop();
        this.wave(this.isBald ? "peace!" : "ciao!");
      });
      this.on(this.soundBtn, "click", () => {
        const next = !this.audio.enabled;
        this.audio.setEnabled(next);
        this.soundBtn.setAttribute("aria-pressed", String(next));
        this.soundBtn.textContent = next ? "🔊" : "🔇";
        if (next) this.audio.pop();
      });
      this.on(this.shaveBtn, "click", () => this.runShave());
      this.on(this.resetBtn, "click", () => this.resetLook());

      this.on(window, "scroll", () => {
        if (this.hidden || this.reduced || PRIO.scroll < this.prio) return;
        const now = performance.now();
        const speed = Math.abs(window.scrollY - this.lastY) / Math.max(16, now - this.lastT);
        this.lastY = window.scrollY;
        this.lastT = now;
        const mode = speed > 1.15 ? "run" : "walk";
        this.prio = PRIO.scroll;
        this.state = mode;
        this.setVisual(mode, mode);
        clearTimeout(this.stopScrollTimer);
        this.stopScrollTimer = setTimeout(() => {
          if (this.state === "walk" || this.state === "run") this.release();
        }, 200);
      }, { passive: true });

      this.on(document, "visibilitychange", () => {
        this.hidden = document.hidden;
        if (this.hidden) {
          this.audio.stopBuzz();
          this.clearTimers();
        }
      });
    }

    destroy() {
      this.clearTimers();
      this.audio.stopBuzz();
      if (this.raf) cancelAnimationFrame(this.raf);
      this.offs.forEach((off) => off());
    }
  }

  window.addEventListener("DOMContentLoaded", () => {
    const mount = document.getElementById("merella-companion-mount");
    if (mount) window.merella = new MerellaAgent(mount);
  });
})();
