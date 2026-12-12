
(function (global) {
  class MerellaAudio {
    constructor() {
      this.ctx = null;
      this.enabled = false;
      this.volume = 0.3;
      this.buzz = null;
    }
    setEnabled(v) {
      this.enabled = Boolean(v);
      if (!this.enabled) this.stopBuzz();
    }
    setVolume(v) {
      this.volume = Math.max(0, Math.min(1, Number(v) || 0));
    }
    ensure() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const Ctx = global.AudioContext || global.webkitAudioContext;
        if (!Ctx) return null;
        this.ctx = new Ctx();
      }
      if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
      return this.ctx;
    }
    tone(freq, endFreq, dur, type = "sine", peak = 0.2) {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + dur);
      gain.gain.setValueAtTime(this.volume * peak, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.01);
    }
    kick() { this.tone(165, 42, 0.16, "sine", 0.35); }
    pop()  { this.tone(540, 790, 0.08, "triangle", 0.18); }
    startBuzz() {
      const ctx = this.ensure();
      if (!ctx || this.buzz) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(110, ctx.currentTime);
      gain.gain.setValueAtTime(this.volume * 0.1, ctx.currentTime);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      this.buzz = { osc, gain };
    }
    stopBuzz() {
      if (!this.buzz) return;
      try { this.buzz.osc.stop(); } catch (_) {}
      this.buzz.osc.disconnect();
      this.buzz.gain.disconnect();
      this.buzz = null;
    }
  }
  global.MerellaAudio = MerellaAudio;
})(window);
