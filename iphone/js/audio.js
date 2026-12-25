/* AtharShoot — every sound is synthesised here, so there is nothing to download. */
(function () {
  'use strict';
  let ctx = null, master, sfx, mus, noiseBuf, muted = false, musicOn = false, timer = 0;
  const store = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
  muted = store.get('as.mute', '0') === '1'; musicOn = store.get('as.music', '0') === '1';

  function boot() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    try { ctx = new C({ latencyHint: 'interactive' }); } catch (e) { ctx = null; return; }
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; comp.attack.value = .004; comp.release.value = .16;
    master = ctx.createGain(); master.gain.value = .9; master.connect(comp); comp.connect(ctx.destination);
    sfx = ctx.createGain(); sfx.gain.value = muted ? 0 : 1; sfx.connect(master); mus = ctx.createGain(); mus.gain.value = musicOn ? .5 : 0; mus.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {}); startMusic();
  }
  const live = () => ctx && !muted && ctx.state === 'running';

  function tone(f, f2, dur, g, o = {}) {
    const t = ctx.currentTime + (o.at || 0), os = ctx.createOscillator(), a = ctx.createGain(); os.type = o.type || 'sine'; os.frequency.setValueAtTime(f, t); if (f2 && f2 !== f) os.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur * (o.bend || 1)); if (o.det) os.detune.value = o.det;
    a.gain.value = 0; a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(g, t + (o.a || .004)); if (o.hold) a.gain.setValueAtTime(g, t + (o.a || .004) + o.hold); a.gain.exponentialRampToValueAtTime(.0001, t + dur);
    let out = a; if (o.lp) { const q = ctx.createBiquadFilter(); q.type = 'lowpass'; q.frequency.setValueAtTime(o.lp, t); if (o.lp2) q.frequency.exponentialRampToValueAtTime(o.lp2, t + dur); q.Q.value = o.q || .8; a.connect(q); out = q; }
    os.connect(a); out.connect(o.bus || sfx); os.start(t); os.stop(t + dur + .03); return os;
  }
  function noise(dur, g, f, f2, o = {}) {
    const t = ctx.currentTime + (o.at || 0), s = ctx.createBufferSource(), q = ctx.createBiquadFilter(), a = ctx.createGain(); s.buffer = noiseBuf; s.loop = true;
    q.type = o.type || 'bandpass'; q.Q.value = o.q || 1; q.frequency.setValueAtTime(f, t); if (f2) q.frequency.exponentialRampToValueAtTime(f2, t + dur);
    a.gain.value = 0; a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(g, t + (o.a || .003)); a.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(q); q.connect(a); a.connect(o.bus || sfx); s.start(t, Math.random() * .8); s.stop(t + dur + .03);
  }
  const bell = (f, dur, g, at) => { tone(f, f, dur, g, { at, a: .003 }); tone(f * 2.76, f * 2.74, dur * .45, g * .22, { at, a: .002 }); tone(f * 2, f * 2, dur * .7, g * .3, { at }); };
  function quackAt(at, f, g) {   // a buzzy source through two formants
    const t = ctx.currentTime + at, os = ctx.createOscillator(), a = ctx.createGain(); os.type = 'sawtooth'; os.frequency.setValueAtTime(f * 1.12, t); os.frequency.exponentialRampToValueAtTime(f * .72, t + .13);
    a.gain.value = 0; a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(g, t + .012); a.gain.exponentialRampToValueAtTime(.0001, t + .15); os.connect(a);
    for (const [ff, qq, gg] of [[880, 5, 1], [1480, 7, .8], [2600, 6, .3]]) { const q = ctx.createBiquadFilter(), z = ctx.createGain(); q.type = 'bandpass'; q.frequency.setValueAtTime(ff * 1.1, t); q.frequency.exponentialRampToValueAtTime(ff * .8, t + .14); q.Q.value = qq; z.gain.value = gg * 2.2; a.connect(q); q.connect(z); z.connect(sfx); }
    os.start(t); os.stop(t + .18);
  }
  const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24], hz = n => 440 * Math.pow(2, n / 12);

  const S = {
    fire(f) { const p = .94 + Math.random() * .12; tone(1180 * p, 430 * p, .07, .055, { type: 'triangle' }); noise(.05, .05, 3600, 1300, { q: .8 }); if (f) tone(2300 * p, 900, .06, .03, { type: 'square', lp: 5200 }); },
    empty() { tone(190, 150, .06, .09, { type: 'square', lp: 900 }); },
    hit(k) { const f = 250 * Math.pow(2, k * 1.55); tone(f, f * 1.5, .085, .13, { type: 'triangle' }); tone(f * 2.02, f * 2.9, .05, .04); },
    pop() { noise(.2, .5, 5200, 380, { type: 'lowpass', q: .7 }); tone(210, 46, .2, .5); tone(900, 180, .06, .18, { type: 'square', lp: 2600 }); },
    right(c) { const b = 3 + PENTA[Math.min(5, c)]; [0, 4, 7, 12].forEach((n, i) => bell(hz(b + n), .55, .15, i * .062)); bell(hz(b + 16), .9, .1, .27); noise(.6, .035, 7000, 11000, { type: 'highpass', at: .05 }); },
    wrong() {                                      // two soft falling notes, a sigh and not a buzzer
      tone(392, 370, .2, .2, { type: 'triangle', a: .015 }); tone(392, 370, .2, .1, { type: 'sawtooth', lp: 1500, lp2: 700, q: 2, a: .02 }); tone(311, 233, .46, .22, { type: 'triangle', at: .19, a: .015 }); tone(311, 233, .46, .12, { type: 'sawtooth', lp: 1400, lp2: 480, q: 2, at: .19, a: .02 }); tone(784, 740, .16, .09, { type: 'triangle', a: .01 }); tone(622, 466, .4, .11, { type: 'triangle', at: .19, a: .01 }); tone(98, 62, .3, .2, { at: .02 }); },
    quack(p = 1, g = .3) { quackAt(0, 300 * p * (.94 + Math.random() * .12), g); },
    laugh() { [0, .13, .25, .36].forEach((t, i) => quackAt(t, 390 - i * 32, .22)); },
    refill(i) { const f = hz(24 + PENTA[i % 8]); tone(f, f * 1.02, .09, .08); },
    heart(g = 1) { for (const [at, k] of [[0, 1], [.17, .76]]) { tone(74, 38, .16, .3 * g * k, { at }); tone(320, 120, .07, .16 * g * k, { at, type: 'triangle' }); noise(.05, .16 * g * k, 1500, 500, { at, type: 'lowpass' }); } },   // the click is what a phone speaker can play
    warp() { noise(1.05, .2, 260, 3400, { q: 1.4, a: .3 }); tone(96, 330, .95, .09, { type: 'sawtooth', lp: 700, lp2: 2600, a: .3 }); },
    doc() { tone(hz(7), hz(7), .13, .09, { type: 'triangle' }); tone(hz(12), hz(12), .3, .1, { type: 'triangle', at: .1 }); noise(.35, .03, 900, 2600, { q: .7, a: .1 }); },
    ui() { tone(620, 930, .075, .2, { type: 'triangle' }); },
    pick() { tone(hz(3), hz(3), .09, .1, { type: 'triangle' }); tone(hz(10), hz(10), .16, .09, { type: 'triangle', at: .055 }); },
    lock() { tone(1500, 1900, .035, .06, { type: 'square', lp: 4000 }); },
    fever() { for (let i = 0; i < 9; i++) bell(hz(3 + PENTA[i]), .34, .11, i * .05); noise(.9, .09, 500, 8000, { q: .9, a: .4 }); tone(55, 110, .8, .22, { a: .1 }); },
    breach() { noise(.55, .55, 2400, 120, { type: 'lowpass' }); tone(130, 30, .5, .6); tone(420, 120, .25, .16, { type: 'square', lp: 1600 }); noise(.3, .12, 3200, 1800, { q: 9, at: .03 }); },
    over() { [0, .5].forEach(t => tone(740, 740, .12, .09, { at: t })); tone(740, 740, 1.15, .06, { at: 1, hold: .7, a: .01 }); },
    charge() { tone(180, 1900, .85, .09, { type: 'sawtooth', lp: 2800, a: .2 }); },
    revive() { noise(.18, .5, 3000, 200, { type: 'lowpass' }); tone(110, 36, .3, .6); [0, 4, 7, 12].forEach((n, i) => bell(hz(-2 + n), .6, .13, .25 + i * .08)); },
    peep() { const p = .9 + Math.random() * .3; tone(1700 * p, 2700 * p, .07, .1); tone(2500 * p, 1800 * p, .08, .08, { at: .06 }); },
    best() { [0, 4, 7, 12, 7, 12, 16, 19].forEach((n, i) => bell(hz(n), .5, .13, i * .11)); },
    boss() { tone(98, 92, .5, .2, { type: 'sawtooth', lp: 500, a: .03 }); tone(147, 139, .5, .12, { type: 'sawtooth', lp: 600, a: .03, at: .02 }); quackAt(.12, 170, .22); quackAt(.34, 150, .22); },
    land() { tone(150, 50, .16, .3); tone(420, 160, .09, .12, { type: 'triangle' }); noise(.12, .22, 1800, 400, { type: 'lowpass' }); }
  };

  /* ---------- a light loop that follows the tension ---------- */
  let step = 0, next = 0, mood = 0;           // mood: 0 menu · 1 play · 2 danger · 3 fever
  const CH = [[-12, 0, 3, 7], [-16, -4, 0, 3], [-9, 3, 7, 10], [-14, -2, 2, 5]], ARP = [1, 2, 3, 2, 1, 3, 2, 3];
  function beat(at) {
    const c = CH[(step >> 4) % 4], s = step % 16, o = at - ctx.currentTime, b = { bus: mus, at: o };
    if (s === 0) for (const n of [c[1], c[2], c[3]]) tone(hz(n - 12), hz(n - 12), 2.1, .035, { ...b, type: 'sawtooth', lp: 420 + mood * 170, a: .35 });
    const pl = ARP[(s >> 1) % 8]; if (mood === 3 || s % 2 === 0) { const n = c[pl] + (mood === 3 ? 12 : 0) + (s % 4 === 3 ? 12 : 0); tone(hz(n), hz(n), .17, .036, { ...b, type: 'square', lp: 1300 + mood * 520, lp2: 500 }); }
    if (mood >= 1 && [0, 3, 6, 8, 11, 14].includes(s)) tone(hz(c[0] - 12 + (s === 14 ? 12 : 0)), hz(c[0] - 12), .2, .11, { ...b, type: 'triangle', lp: 520 });
    if (mood >= 1 && s % 8 === 0) tone(125, 42, .16, .16, b);
    if (mood >= 1 && s % 4 === 2) noise(.035, .045, 8200, 0, { ...b, type: 'highpass' });
    if (mood >= 2 && s % 2 === 1) noise(.025, .03, 9000, 0, { ...b, type: 'highpass' });
    if (mood >= 2 && s % 8 === 4) noise(.12, .1, 1900, 900, { ...b, q: .7 });
    step++;
  }
  function startMusic() {
    if (timer) return; next = ctx.currentTime + .1;
    timer = setInterval(() => { if (!ctx || ctx.state !== 'running' || !musicOn || document.hidden || (window.GAME && window.GAME.G.paused)) { if (ctx) next = ctx.currentTime + .1; return; } const L = 60 / (mood === 2 ? 116 : mood === 3 ? 120 : 104) / 4; if (next < ctx.currentTime) next = ctx.currentTime + .05; while (next < ctx.currentTime + .22) { beat(next); next += L; } }, 60);
  }

  const API = {
    boot, mood(m) { mood = m; },
    play(n, ...a) { if (live()) try { S[n](...a); } catch (e) { } },
    buzz(ms) { if (!muted) try { navigator.vibrate && navigator.vibrate(ms); } catch (e) { } },
    get muted() { return muted; }, get music() { return musicOn; },
    mute(v) { muted = v; store.set('as.mute', v ? '1' : '0'); if (sfx) sfx.gain.setTargetAtTime(v ? 0 : 1, ctx.currentTime, .02); },
    setMusic(v) { musicOn = v; store.set('as.music', v ? '1' : '0'); if (mus) mus.gain.setTargetAtTime(v ? .5 : 0, ctx.currentTime, .05); },
    names: Object.keys(S), ctx: () => ctx, SOUNDS: S
  };
  window.SND = API; window.STORE = store;
})();
