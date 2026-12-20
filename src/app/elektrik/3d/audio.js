import { useSettings } from './settings';

/** Web Audio ile üretilen sesler: dosya gerektirmez. Tarayıcı, ilk kullanıcı etkileşiminden sonra çalar. */
let ctx = null, hum = null, wind = null;
const on = () => useSettings.getState().sound;
function ac() {
  if (typeof window === 'undefined') return null;
  if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ctx = new A(); }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function noise(c, dur) {
  const b = c.createBuffer(1, Math.max(1, Math.floor(c.sampleRate * dur)), c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource(); s.buffer = b; return s;
}
function burst({ freq = 1800, q = 1, dur = 0.06, gain = 0.4, type = 'bandpass' }) {
  const c = ac(); if (!c || !on()) return;
  const n = noise(c, dur), f = c.createBiquadFilter(), g = c.createGain();
  f.type = type; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(gain, c.currentTime); g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
  n.connect(f); f.connect(g); g.connect(c.destination); n.start();
}
function tone(freq, dur, gain = 0.15, type = 'sine', slide = 0) {
  const c = ac(); if (!c || !on()) return;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, c.currentTime);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq + slide), c.currentTime + dur);
  g.gain.setValueAtTime(gain, c.currentTime); g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
  o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + dur);
}

export const sfx = {
  /** Sigorta/şalter kolu: keskin "tık" + kısa gövde sesi. */
  click() { burst({ freq: 2600, q: 2, dur: 0.035, gain: 0.5 }); tone(160, 0.07, 0.18, 'triangle', -60); },
  /** KAR/sigorta atması: daha sert "tak". */
  trip() { burst({ freq: 900, q: 0.8, dur: 0.12, gain: 0.7 }); tone(90, 0.18, 0.3, 'square', -40); },
  /** Röle/uyarı. */
  warn() { tone(880, 0.12, 0.12, 'sine'); setTimeout(() => tone(660, 0.14, 0.12, 'sine'), 130); },
  step() { burst({ freq: 220, q: 0.7, dur: 0.07, gain: 0.18, type: 'lowpass' }); },
  jump() { tone(260, 0.16, 0.1, 'sine', 180); },
  land() { burst({ freq: 180, q: 0.7, dur: 0.1, gain: 0.25, type: 'lowpass' }); },
  /**
   * Trafo uğultusu: manyetik büzülme nedeniyle şebeke frekansının iki katında (100 Hz) ve harmoniklerinde duyulur.
   * level 0 ile 1 arasındadır: yük arttıkça uğultu hem güçlenir hem de üst harmonikler belirginleşir.
   */
  hum(level) {
    const c = ac(); if (!c) return;
    const lv = on() ? Math.max(0, Math.min(1, level || 0)) : 0;
    if (lv <= 0.001) {
      if (hum) { const h = hum; hum = null; h.g.gain.setTargetAtTime(0, c.currentTime, 0.2); setTimeout(() => { try { h.osc.forEach((o) => o.stop()); } catch { /* zaten durdu */ } h.g.disconnect(); }, 900); }
      return;
    }
    if (!hum) {
      const g = c.createGain(); g.gain.value = 0; g.connect(c.destination);
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 600; lp.connect(g);
      const mk = (f, amp) => { const o = c.createOscillator(), a = c.createGain(); o.frequency.value = f; a.gain.value = amp; o.connect(a); a.connect(lp); o.start(); return { o, a }; };
      const parts = [mk(100, 1), mk(200, 0.45), mk(300, 0.3), mk(400, 0.15)];
      hum = { g, lp, osc: parts.map((q) => q.o), amps: parts.map((q) => q.a) };
    }
    const t = c.currentTime;
    hum.g.gain.setTargetAtTime(0.01 + 0.05 * lv, t, 0.25);
    hum.lp.frequency.setTargetAtTime(350 + 900 * lv, t, 0.25);
    hum.amps.forEach((a, i) => a.gain.setTargetAtTime([1, 0.35, 0.2, 0.1][i] * (0.4 + 0.6 * lv) * (i ? 0.5 + lv : 1), t, 0.25));
  },
  /** Hafif rüzgâr/mahalle ortam sesi. */
  ambient(active) {
    const c = ac(); if (!c) return;
    if (active && on()) {
      if (wind) return;
      const n = noise(c, 4); n.loop = true;
      const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500;
      const g = c.createGain(); g.gain.value = 0.02;
      n.connect(f); f.connect(g); g.connect(c.destination); n.start();
      wind = { n, g };
    } else if (wind) { try { wind.n.stop(); } catch { /* zaten durdu */ } wind.g.disconnect(); wind = null; }
  },
};
