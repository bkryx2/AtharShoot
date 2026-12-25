/* AtharShoot — the game itself.
   One question = one flock. Each duck carries an option; hold fire on the one you mean until
   its coat pops. The flock keeps coming, so thinking has a clock without showing one. */
(function () {
  'use strict';
  const W = window.WORLD, D = window.DUCKS, A = window.ART, S = window.SND, B = window.BANK, TAU = Math.PI * 2;
  const { clamp, lerp, rnd } = W, LET = 'ABCDE';
  const cv = document.getElementById('cv'), g = cv.getContext('2d', { alpha: false });
  const calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* doses: tuned in test/economy.mjs so a run lasts about 9 minutes at 50% first-shot accuracy and 16 at 70% */
  const CFG = { start: 96, cap: 160, hits: 8, feverHits: 5, rate: 11.5, right: 14, second: 8, arc5: 10, station: 10, chick: 1, per: 10, steal: [4, 8, 12, 17, 23, 30], aid: 30, lurch: .27, hearts: 3, revive: 56 };
  /* seconds for one question = base + per letter, never above max. It depends on the length only and stays the same all run.
     easy: about 36 on average, most between 26 and 49 · hard: about 26, most between 20 and 35 */
  const TIME = { easy: { base: 11, letter: .148, max: 75 }, hard: { base: 10.2, letter: .0968, max: 50 } };
  const G = {
    w: 0, h: 0, dpr: 1, cap: 2, form: 'loaf', u: 1, line: 0, top: 0, t: 0, ts: 1, tsTo: 1, phase: 'menu', pt: 0, paused: false,
    ship: { x: 0, y: 0, s: .4, vx: 0, tilt: 0, level: .6, rec: 0, hurt: 0, slosh: 0, dead: 0, in: 1 },
    ducks: [], bare: [], shots: [], chicks: [], far: 0, gold: null, doc: null, boss: null,
    q: null, picks: [], ammo: 0, hearts: 3, score: 0, streak: 0, bestStreak: 0, arcs: 0, fever: 0, n: 0, right: 0, log: [], speed: 'easy', revived: false,
    sessionMode: 'complete', poolTotal: 0, progX: 0, ret: 0, curId: null, curResolved: true, curNew: false, sessionDone: false,
    ptr: null, mouse: false, hover: null, keyIdx: -1, keyFire: false, tgt: null, lock: 0, firing: false, cool: 0, tail: 0
  };
  const ease = t => 1 - Math.pow(1 - t, 3), back = t => { const c = 1.5; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  let UI = null;                                  // set by ui.js

  /* ═════════ size ═════════ */
  function resize() {
    const w = Math.max(280, window.innerWidth), h = Math.max(300, window.innerHeight), sized = w !== G.w || h !== G.h;
    if (level < 0) { level = (window.devicePixelRatio || 1) > 1.5 && w * h > 300000 ? 2 : 3; G.cap = LEVELS[level].cap; W.q = LEVELS[level].q; }
    G.dpr = Math.min(window.devicePixelRatio || 1, G.cap); cv.width = Math.round(w * G.dpr); cv.height = Math.round(h * G.dpr);
    G.w = w; G.h = h; const wide = w / h > 1.05 && w >= 700; G.form = wide ? 'round' : 'loaf';
    const z = wide ? clamp(h * .22, 112, 184) : clamp(h * .205, 116, 184); G.line = h - z; G.ship.s = z / (wide ? 345 : 372); G.ship.y = G.line + (wide ? z * .53 : z * .44);
    if (!G.ship.x) G.ship.x = w / 2; G.ship.x = clamp(G.ship.x, 20, w - 20); W.resize(w, h, G.dpr); document.documentElement.classList.toggle('wide', wide);
    if (!sized) return;   // quality step: only the pixel ratio changed, sprites stay valid
    if (UI) UI.resized(); if (G.q && (G.phase === 'play' || G.phase === 'enter' || G.phase === 'hold' || G.phase === 'focus')) { const old = G.ducks; buildDucks(); const byI = new Map(G.ducks.map(d => [d.i, d])); for (const o of old) { const d = byI.get(o.i); if (!d) continue; for (const k of ['inf','flee','gone','mood','laugh','ram','vis','last','hat','fx','fy','gold','x','y','tilt']) if (o[k] !== undefined) d[k] = o[k]; d.ent = 1; } const remap = d => d && byI.get(d.i) ? byI.get(d.i) : d; for (const sh of G.shots) sh.d = remap(sh.d); G.tgt = remap(G.tgt); if (G.gold) G.gold = remap(G.gold); if (G.ptr && G.ptr.on) G.ptr.on = remap(G.ptr.on); G.ducks = G.ducks.filter(d => old.some(o => o.i === d.i && !o.flee && !o.gone)); }
  }

  /* ═════════ the flock ═════════ */
  const gapOf = u => lerp(9, 19 * u, clamp((u - .76) / .3, 0, 1));      // tight when the options are long
  function buildDucks() {
    const q = G.q, n = q.o.length, f = G.form, w = G.w; G.top = UI.stemBottom() + 8; const room = G.line - 8 - G.top; let u, maxW, lines;
    // the largest ducks that still leave the flock a way to come
    if (f === 'round') {
      const b0 = clamp(Math.min(w / 1240, G.h / 700), .82, 1.3); lines = 4; u = b0 * 1.16;
      for (let k = 0; k < 9; k++) { maxW = Math.min(290 * u, (w * .965 - 8 * (n - 1)) / n); const h = Math.max(...q.o.map(o => { const t = D.fit(o, f, u, maxW, lines); return Math.max(92 * u, t.lines.length * t.lh + 52 * u); })); if (h + 112 * u < room * (u > b0 * .9 ? .8 : .95) || u < .58) break; u *= .95; }
    } else {
      const b0 = clamp(w / 372, .94, 1.42); maxW = Math.min(w - 26, 460 * b0); lines = 2; u = b0 * 1.3;
      for (let k = 0; k < 14; k++) { let H = 22 * u; for (const o of q.o) { const t = D.fit(o, f, u, maxW, lines); H += Math.max(42 * u, t.lines.length * t.lh + 18 * u) + gapOf(u); } if (H < room * (u > b0 * .97 ? .74 : .96) || u < .6) break; u *= .955; }
    }
    G.u = u; const dpr = Math.min(G.dpr, 2);
    G.ducks = q.o.map((o, i) => { const d = D.make(o, LET[i], i, f, u, maxW, lines, dpr); d.ent = 0; d.last = -9; d.vis = 1; d.hat = D.HATS[(i + G.n) % 5]; return d; });
    G.stack = G.ducks.reduce((s, d) => s + d.h, 0) + gapOf(u) * (n - 1); G.hmax = Math.max(...G.ducks.map(d => d.h));
  }
  function place() {
    const p = G.progS, u = G.u, w = G.w, n = G.q ? G.q.o.length : 5;
    if (G.form === 'round') {
      const sc = lerp(.86, 1, p), y0 = G.top + (92 * u + G.hmax / 2) * .86 + 6, y1 = G.line - 16 * u - G.hmax / 2, y = lerp(Math.min(y0, y1), y1, p), step = w * .965 / n;
      for (const d of G.ducks) { if (d.flee || d.gold) continue; const c = d.i - (n - 1) / 2; d.px = w / 2 - c * step * lerp(.95, 1, p) + Math.sin(G.t * .8 + d.i * 1.7) * 3; d.py = y - Math.abs(c) * 7 * u * (1 - p) + (G.hmax - d.h) * .22; d.ps = sc; }
    } else {
      const sc = lerp(u < .95 ? .98 : .92, 1, p), top0 = G.top + 22 * u, top1 = Math.max(G.line - 8 - G.stack, top0 + 14); let y = lerp(top0, top1, p);     // never starts behind the question
      for (const d of G.ducks) { if (!d.flee && !d.gold) { const zz = Math.max(0, Math.min(16, (w - d.w) / 2 - 22)); d.px = w / 2 - d.dir * zz + Math.sin(G.t * .8 + d.i * 1.7) * 3; d.py = y + d.h * sc / 2; d.ps = sc; } y += (d.h + gapOf(u)) * sc; }
    }
  }
  const alive = () => G.ducks.filter(d => !d.flee && !d.gone);

  /* ═════════ aiming ═════════
     Below the line the thumb only steers. Above it the thumb aims, and its lift is geared up so
     the top duck is reached without covering the answers. A touch that starts on a duck means
     exactly that duck. A short dwell keeps the ducks you pass over from being shot. */
  function reach() { const L = alive(); if (!L.length) return 1; const y = Math.min(...L.map(d => d.y)); return clamp((G.line - y) / Math.min(G.h * .3, 236), 1, 2.15); }
  function spend() { G.keyFire = false; const P = G.ptr; if (P) { P.on = null; P.spent = true; P.sx = null; } }       // the hand has to choose again: press anew, or slide to another duck
  function respend(P) {
    if (!P.spent || P.mouse || G.phase !== 'play') return; if (P.sx == null) { P.sx = P.x; P.sy = P.y; } if (P.y <= G.line && Math.hypot(P.x - P.sx, P.y - P.sy) < 24) return;
    P.spent = false; if (P.direct && P.y <= G.line) { P.on = duckAt(P.x, P.y) || near(alive(), P.y, 'y'); P.y0 = P.y; P.slid = true; }
  }
  function pickTarget() {
    const L = G.gold ? [G.gold] : alive(); if (!L.length || !['play', 'focus'].includes(G.phase)) return null; const P = G.ptr, cur = G.tgt && L.includes(G.tgt) ? G.tgt : null; if (P && P.spent && !G.gold) return null;
    if (!P) { if (G.keyIdx >= 0) { const d = L.find(d => d.i === G.keyIdx) || (G.gold ? L[0] : null); return G.keyFire || G.form === 'loaf' ? d : d; } if (G.form === 'round' && G.hover) return near(L, G.ship.x, 'x', cur); return null; }
    if (G.gold) return P.mouse && G.form === 'round' ? L[0] : (P.y < G.line || P.on ? L[0] : null);
    if (G.form === 'round') { if (!P.mouse && P.y > G.line) return null; return P.on && Math.abs(P.x - P.on.x) < P.on.w * .62 && L.includes(P.on) ? P.on : near(L, P.x, 'x', cur); }
    if (P.on) { if (Math.abs(P.y - P.y0) < 26 && L.includes(P.on)) return P.on; return P.y > G.line ? null : near(L, P.y, 'y', cur); }
    if (P.y > G.line - (cur ? 3 : 16)) return null; return near(L, G.line - (G.line - P.y) * reach(), 'y', cur);
  }
  function near(L, v, ax, cur) { let b = null, m = 1e9; for (const d of L) { const k = Math.abs(d[ax] - v) - (d === cur ? 9 : 0); if (k < m) { m = k; b = d; } } return b; }
  function aimStep(dt) {
    const P = G.ptr, old = G.tgt; if (P) respend(P); const t = pickTarget(); G.tgt = t; if (t !== old) { G.lock = 0; G.firing = false; if (t && P) S.buzz(6); }
    const held = P ? (P.mouse ? P.down : true) : G.keyFire; if (!t || !held) { if (G.firing && !held && G.tail <= 0) G.tail = t ? .16 : 0; G.firing = G.tail > 0 && !!t; G.tail -= dt; G.lock = held ? G.lock : 0; }
    else {
      // a travelling thumb never fires: only one that settles on a duck does
      const glide = P && !P.mouse && !(P.on && P.on === t && !P.slid), v = P ? P.v : 0, need = glide ? .14 + Math.min(1, v / 170) * .3 : P && P.on === t && !P.slid ? .06 : .045;
      if (!glide || v < 170) G.lock = Math.min(1, G.lock + dt / need); else { G.lock = Math.max(0, G.lock - dt * 7); if (v > 330) { G.firing = false; G.tail = 0; } } if (G.lock >= 1 && !G.firing) { G.firing = true; G.tail = 0; S.play('lock'); } }
    if (P) P.v *= Math.exp(-dt * 16);
    // the ship goes where the thumb goes, and slides under the duck it is shooting
    const sh = G.ship; let tx = P ? P.x : G.form === 'round' && G.hover ? G.hover.x : sh.x; if (t && !P && G.keyIdx >= 0) tx = t.x; if (t && (P || G.keyIdx >= 0)) tx = clamp(tx, t.x - t.w * .3, t.x + t.w * .3);
    tx = clamp(tx, 34, G.w - 34); const ox = sh.x; sh.x += (tx - sh.x) * (1 - Math.exp(-dt * 17)); sh.vx = lerp(sh.vx, (sh.x - ox) / Math.max(dt, .001), .25);
  }
  const nose = () => [G.ship.x + Math.sin(G.ship.tilt) * 140 * G.ship.s, G.ship.y - 136 * G.ship.s];
  function fireStep(dt) {
    G.cool -= dt; if (!G.firing || !G.tgt || G.cool > 0) return; const free = G.fever > 0 || G.gold;
    if (G.ammo <= 0 && !free) { if (completeMode()) { G.ammo = 24; S.play('refill', 3); if (UI.tip) UI.tip('جرعة إضافية: في الإكمال لا تنتهي الجلسة', 1600); UI.hud(); } else { S.play('empty'); G.cool = .26; UI.low(); return; } }
    if (!free) G.ammo = Math.max(0, G.ammo - 1); const [x, y] = nose(), d = G.tgt; G.shots.push({ x, y, d, ox: clamp(x - d.x, -d.w * .3, d.w * .3) + rnd(-5, 5), oy: rnd(.12, .4) * d.h, t: 0, free }); G.ship.rec = 1; G.cool = 1 / (CFG.rate * (G.fever > 0 ? 1.3 : 1));
    W.spark(x, y, G.fever > 0 ? '#ffd24a' : '#7ff3ff', 2, 90, 8, .18); S.play('fire', G.fever > 0); G.fired = true;
  }
  function shotStep(dt) {
    const steps = Math.max(1, Math.ceil(dt / .016)); if (steps > 1) { for (let k = 0; k < steps; k++) shotStep(dt / steps); return; }
    const v = (G.form === 'round' ? 1350 : 1500) * dt;
    for (let i = G.shots.length - 1; i >= 0; i--) {
      const s = G.shots[i], d = s.d; s.t += dt; if (s.free3) { s.y -= v; if (s.y < -40) G.shots.splice(i, 1); continue; }
      if (d.gone || d.flee) { if (!s.free) G.ammo = Math.min(CFG.cap, G.ammo + 1); W.spark(s.x, s.y, '#7ff3ff', 1, 60, 8, .2); G.shots.splice(i, 1); continue; }   // never charge for a dose that cannot land
      const tx = d.x + s.ox * .8, ty = d.y + s.oy, dx = tx - s.x, dy = ty - s.y, L = Math.hypot(dx, dy); s.a = Math.atan2(dy, dx); if (L <= v + 8) { G.shots.splice(i, 1); hit(d, tx, ty); } else { s.x += dx / L * v; s.y += dy / L * v; }
    }
  }
  function hit(d, x, y) {
    d.inf = Math.min(1, d.inf + 1 / (d.gold ? 6 : G.fever > 0 ? CFG.feverHits : CFG.hits)); d.sq = .2; d.last = G.t; S.play('hit', d.inf); S.buzz(4);
    W.spark(x, y, d.gold ? '#ffd24a' : '#7ff3ff', 3, 150, 10, .28); if (d.inf >= .995) pop(d);
  }

  /* ═════════ outcomes ═════════ */
  function burst(d, good) {
    d.gone = true; const c = good ? '#ffd24a' : '#ff6b7f'; W.flash(d.x, d.y, Math.max(d.w, 150) * (good ? .85 : .55), good ? '#ffe28a' : '#ff9a8a', .24); W.ring(d.x, d.y, d.w * .72, c, .5, 11); W.ring(d.x, d.y, d.w * .46, '#ffffff', .32, 6);
    W.feathers(d.x, d.y, 11, 300); W.shards(d.x, d.y, d.w, d.h, 12); W.kick(calm ? 0 : good ? 9 : 7); S.play('pop'); S.buzz(good ? [18, 30, 24] : 45);
    if (!d.gold) G.bare.push({ x: d.x, y: d.y, vx: (d.x < G.w / 2 ? -1 : 1) * rnd(150, 260), vy: -rnd(170, 250), t: 0, s: (G.form === 'round' ? .5 : .36) * G.u, hat: d.hat, spin: rnd(-.5, .5) });
  }
  function pop(d) { if (d.gone && !d.gold) return; if (!d.gold && G.phase !== 'play') return;
    if (d.gold) { burst(d, true); d.gone = true; d.gold = false; G.gold = null; S.play('refill', 5); W.orbs(d.x, d.y, 6, tank, orbIn(1)); W.comet('#ffd24a', 1.4); UI.unfocus(); after(.28, nextUp); setPhase('gap'); return; }
    G.picks.push(d.i); if (d.i === G.q.a) win(d); else miss(d);
  }
  const popY = d => Math.max(d.y - 22, UI.stemBottom() + 40);
  const tank = () => [G.ship.x, G.ship.y - 10 * G.ship.s]; let ding = 0;
  const orbIn = v => () => { G.ammo = Math.min(CFG.cap, G.ammo + v); S.play('refill', ding++); G.ship.slosh = 1; W.spark(tank()[0], tank()[1], '#7ff3ff', 1, 60, 12, .2); UI.hud(); };
  function gain(x, y, total) { const n = clamp(Math.round(total / 2.5), 4, 14), v = total / n; W.orbs(x, y, n, tank, orbIn(v)); }

  function win(d) {
    const first = G.picks.length === 1, again = G.again, q = G.q; let lit = false; burst(d, true); let pts = first ? 100 + Math.round(60 * (1 - G.prog)) + 10 * Math.min(10, G.streak) : 40; if (again) pts *= 2; if (G.fever > 0) pts *= 2; if (G.drill) pts = 0;
    G.score += pts; if (first && !G.drill) { G.streak++; G.bestStreak = Math.max(G.bestStreak, G.streak); } if (!G.drill) G.right++; if (!G.drill) { log(first ? 2 : 1); B.note(q, first); if (first) unweak(q); else weak(q); } W.text(d.x, popY(d), G.drill ? 'أصبت!' : '+' + pts, '#ffe06a', G.form === 'round' ? 40 : 34, 1.1);
    gain(d.x, d.y, first ? CFG.right : CFG.second); S.play('right', G.streak); W.comet('#ffd24a', 1.15); if (G.streak > 1) W.comet('#4fe6f0', .95); W.pulse('#ffc53d', .85, .7);
    const back = G.saving; if (back) { G.saving = false; gain(d.x, d.y, CFG.revive); after(.4, () => UI.banner('عاد النبض', 'المحقنة امتلأت من جديد'), true); }
    for (const o of alive()) flee(o, 'panic'); if (Math.random() < .8) setTimeout(() => { if (!G.paused && !document.hidden) S.play('quack', 1.2); }, 160);
    if (G.fever > 0) { G.fever--; if (!G.fever) feverOff(); }
    if (first && !G.drill) { G.arcs++; if (G.arcs >= 5) { G.arcs = 0; G.fever = 2; lit = true; gain(d.x, d.y, CFG.arc5); after(.45, feverOn, true); } else if (G.streak > 1 && !back) UI.cheer(G.streak === 2 ? 'ضربتان نظيفتان' : G.streak === 3 ? 'ثلاث على التوالي' : G.streak === 4 ? 'طلقة وتكتمل البصمة' : 'على التوالي ×' + G.streak); }
    if (!G.drill) { G.deck.complete(q); G.curResolved = true; G.progX = Math.min(G.poolTotal, G.deck.doneCount()); saveSession(); } UI.hud(true); UI.solved(d.i); setPhase('won');
    if (G.drill) after(.4, () => UI.banner('أحسنت!', 'والآن إلى الأسئلة الحقيقية'), true); after(G.drill ? 1.7 : lit || back ? 2 : 1.05, dismiss);      // a hit never stops the game: its explanation waits in the review
  }
  function miss(d) {
    const st = CFG.steal[Math.min(CFG.steal.length - 1, Math.floor(G.n / CFG.per))]; burst(d, false); G.streak = 0; G.arcs = 0; if (G.fever > 0) { G.fever = 0; feverOff(); }
    if (!G.drill) G.ammo = Math.max(0, G.ammo - st); W.pulse('#ff2f4f', .9, .6); S.play('wrong'); W.text(d.x, popY(d), G.drill ? 'ليست هي' : `\u2066−${st}\u2069 جرعة`, '#ff9aa6', 25, 1); G.ship.hurt = 1; UI.hud(); UI.struck(d.i);
    for (const o of alive()) { o.mood = 'laugh'; o.laugh = G.t + .9; } setTimeout(() => { if (!G.paused && !document.hidden) S.play('laugh'); }, 240);
    const last = G.picks.length >= 2 || alive().length <= 1; if (last) { clearShots(); G.tsTo = .35; after(.22, () => { G.tsTo = 1; reveal('miss'); }); setPhase('hold'); }
    else { spend(); G.lurch += Math.min(CFG.lurch, Math.max(0, .76 - G.prog)); W.kick(calm ? 0 : 5); }
  }
  function flee(d, mood) { d.flee = true; d.mood = mood || 'panic'; const s = d.x < G.w / 2 - 8 ? -1 : d.x > G.w / 2 + 8 ? 1 : (d.i % 2 ? 1 : -1); d.fx = s * rnd(260, 420); d.fy = -rnd(200, 420); }
  function clearShots() { for (const s of G.shots) if (!s.free && !s.free3) G.ammo = Math.min(CFG.cap, G.ammo + 1); G.shots.length = 0; G.firing = false; G.tail = 0; spend(); }
  function breach() {
    if (G.phase !== 'play' || G.over) return; clearShots(); setPhase('hold'); S.play('breach'); S.buzz([60, 40, 90]); W.kick(calm ? 0 : 20); W.pulse('#ff2f4f', 1, .9); W.flash(G.ship.x, G.ship.y, 240, '#ff8a6a', .4); G.ship.hurt = 1.4; if (!G.drill) G.hearts--; G.streak = 0; G.arcs = 0; if (G.fever > 0) { G.fever = 0; feverOff(); }
    for (const d of alive()) { d.ram = G.t; } W.text(G.w / 2, G.line - 36, 'اخترقوا الخط!', '#ff9aa6', 30, 1.2); UI.hud(); after(.5, () => reveal('late'));
  }
  /* the second miss (or a breach) is where learning happens: everything stops until the student is ready */
  function reveal(why) {
    if (G.phase !== 'hold' || G.over) return; const q = G.q, d = G.ducks[q.a]; if (!G.drill) { log(0, why); B.note(q, false); weak(q); G.deck.missed(q, G.ret); G.deck.complete(q); G.curResolved = true; G.progX = Math.min(G.poolTotal, G.deck.doneCount()); } G.shots.length = 0; for (const o of alive()) if (o !== d) flee(o, 'laugh');
    d.flee = false; d.gone = false; d.ram = 0; d.gold = true; d.inf = 0; d.mood = 'worry'; d.vis = 1; G.gold = d; G.keyIdx = q.a; G.ptr = null; G.tgt = null; G.firing = false; setPhase('focus'); W.danger = 0; UI.focus(q, G.picks, why); callDoc(); S.play('doc'); saveSession();
  }
  function skipFocus() { if (G.phase === 'focus' && G.gold) { const d = G.gold; d.inf = 1; pop(d); } }
  function feverOn() { S.play('fever'); S.mood(3); W.comet('#ffd24a', .8); W.comet('#ff8f24', .62); UI.banner('وضع الأثر', 'طلقات بلا حساب ونقاط مضاعفة'); UI.hud(true); }
  function feverOff() { S.mood(1); UI.hud(); }
  function log(r, why) { G.log.push({ q: G.q, picks: G.picks.slice(), r, why, again: G.again, ret: G.ret }); }
  function weak(q) { const L = B.weak().filter(x => x[1] !== q.i); L.unshift([q.S, q.i]); B.setWeak(L); } function unweak(q) { B.setWeak(B.weak().filter(x => x[1] !== q.i)); }

  /* ═════════ Dr. Athar ═════════ */
  /* he comes only when the answer was missed or never given */
  function callDoc() { G.doc = { x: -90, y: G.h * .3, t: 0, focus: true, s: G.form === 'round' ? .66 : .5, out: 0, left: false }; }
  function dismiss() { if (G.phase === 'won') nextUp(); }
  function docStep(dt) {
    const d = G.doc; if (!d) return; d.t += dt; if (d.left) { d.out += dt; d.x -= dt * (200 + d.out * 2600); d.y -= dt * 260 * d.out * 4; if (d.x < -140) G.doc = null; return; }
    const r = UI.docSpot(d.focus); d.x = lerp(d.x, r[0], 1 - Math.exp(-dt * 9)); d.y = lerp(d.y, r[1], 1 - Math.exp(-dt * 7)); d.s = lerp(d.s, r[2], 1 - Math.exp(-dt * 8));
  }

  /* ═════════ session mode: إكمال (completion) never ends on hearts/ammo and
     auto-saves for stop/resume; نجاة (survival) is the original run. ═════════ */
  const completeMode = () => G.sessionMode === 'complete' && !(G.opts && G.opts.weak);
  let saveT = 0;
  function saveSession(force) {
    if (!completeMode() || G.over || G.sessionDone || !G.deck || !G.opts) return;
    /* the payload grows with the whole session (deck + log): writing it synchronously
       twice per question is a transition hitch that worsens deep into a completion run.
       Coalesce to one write shortly after; lifecycle exits pass force=true. */
    if (!force) { if (!saveT) saveT = setTimeout(() => { saveT = 0; saveSession(true); }, 900); return; }
    clearTimeout(saveT); saveT = 0;
    B.session.save({ v: 1, at: Date.now(), keys: G.opts.keys || [], mode: G.opts.mode, speed: G.speed, total: G.poolTotal,
      deck: G.deck.state(), cur: G.curId ? { id: G.curId, again: G.again, ret: G.ret, resolved: G.curResolved } : null,
      log: G.log.map(x => ({ id: x.q.i, picks: x.picks, r: x.r, why: x.why, again: x.again, ret: x.ret || 0, perm: x.q.perm })),
      score: G.score, streak: G.streak, bestStreak: G.bestStreak, right: G.right, n: G.n, hearts: G.hearts, ammo: G.ammo,
      arcs: G.arcs, fever: G.fever, restAt: G.restAt, aid: G.aid, elapsed: Math.max(0, G.t - G.t0) });
  }

  /* ═════════ flow ═════════ */
  let timers = []; const after = (s, f, keep) => timers.push([s, f, keep]);   // keep: survives a quick skip to the next flock
  function setPhase(p) { G.phase = p; G.pt = 0; }
  function nextUp() {
    if (G.over) return; timers = timers.filter(t => t[2]); if (G.tutor) return tutorNext(); if (G.doc && !G.doc.left) { G.doc.left = true; UI.hush(); }
    if (G.drill && G.drill !== 'keep') { G.drill = null; G.ammo = CFG.start; }
    if (G.saving) { G.saving = false; return finish(G.hearts <= 0 ? 'hull' : 'ammo'); }       // the one revival was missed
    if (G.aid && (G.hearts > 0 || completeMode()) && G.ammo < 18 && G.fever <= 0 && G.n) { G.aid = 0; G.fly = { t: 0, drop: false }; S.play('doc'); }
    if (completeMode()) {                                    // hearts/ammo cost score and streak, never the session
      if (G.hearts <= 0) { G.hearts = 3; after(.3, () => UI.banner('قلب جديد', 'في الإكمال تكمل حتى آخر سؤال'), true); }
      if (G.ammo <= 0 && G.fever <= 0 && !G.fly) G.ammo = 24;
    } else if (G.hearts <= 0 || (G.ammo <= 0 && G.fever <= 0 && !G.fly)) return fallen();
    if (G.deck && !G.deck.left() && !G.deck.pending()) return finish('clear');
    if (G.n && G.n % CFG.per === 0 && G.restAt !== G.n) { G.restAt = G.n; return rest(); }
    const nx = G.deck.next(); if (!nx) return finish('clear'); ask(nx.q, nx.again, nx.ret);
  }
  function ask(q, again, ret, keepN) {
    q = B.present ? B.present(q) : q; G.q = q; G.again = again; G.ret = ret || 0; G.picks = []; if (!G.drill && !keepN) G.n++; G.prog = G.progS = G.x = 0; G.lurch = 0; G.gold = null; G.shots.length = 0; G.keyIdx = -1; G.fired = false; spend();
    G.curId = G.drill ? null : q.i; G.curResolved = false; G.curNew = !G.drill && !!G.deck && !G.deck.isDone(q.i);
    G.progX = G.deck ? Math.min(G.poolTotal, G.deck.doneCount() + (G.curNew ? 1 : 0)) : 0;
    const sky = q.S || 'menu', moved = sky !== W.name; W.goto(sky); if (moved && G.n > 1) { W.warp = Math.max(W.warp, .5); }
    UI.stem(q, { again, n: G.n, drill: G.drill }); buildDucks(); const chars = q.q.length + q.o.join('').length, tm = TIME[G.speed]; G.T = Math.min(tm.max, tm.base + chars * tm.letter); if (G.drill) G.T = 60;
    setPhase('enter'); for (let i = 0; i < 3; i++) setTimeout(() => { if (!G.paused && !document.hidden) S.play('quack', .9 + i * .12, .07); }, 120 + i * 110); S.mood(G.fever > 0 ? 3 : 1); UI.hud(); if (!G.drill) saveSession();
  }
  function start(o) {                             // {keys, mode, speed?, rows, sessionMode?, resume?}
    const rs = o.resume || null;
    timers = []; Object.assign(G, { over: false, opts: o, deck: B.make(o.rows, rs ? rs.deck : null), ducks: [], bare: [], shots: [], chicks: [], boss: null, gold: null, doc: null, q: null, ammo: CFG.start, hearts: CFG.hearts, score: 0, streak: 0, bestStreak: 0, arcs: 0, fever: 0, n: 0, right: 0, log: [], speed: TIME[o.speed] ? o.speed : 'easy', revived: false, restAt: 0, saving: false, aid: 1, fly: null, t0: G.t, tsTo: 1, ts: 1, ptr: null, tgt: null, prog: 0, progS: 0, lurch: 0, drill: null, best0: B.best,
      sessionMode: o.weak ? 'survival' : o.sessionMode === 'survival' ? 'survival' : 'complete', poolTotal: o.rows.length, progX: 0, ret: 0, curId: null, curResolved: true, curNew: false, sessionDone: false });
    if (rs) {                                        // resume exactly where the session stopped
      const byId = new Map(o.rows.map(q => [q.i, q]));
      G.log = rs.log.filter(x => byId.has(x.id)).map(x => ({ q: B.present(byId.get(x.id), x.perm), picks: x.picks, r: x.r, why: x.why, again: x.again, ret: x.ret }));
      Object.assign(G, { score: rs.score, streak: rs.streak, bestStreak: rs.bestStreak, right: rs.right, n: rs.n, hearts: rs.hearts, ammo: rs.ammo, arcs: rs.arcs, fever: rs.fever, restAt: rs.restAt, aid: rs.aid, t0: G.t - (rs.elapsed || 0) });
      G.progX = Math.min(G.poolTotal, G.deck.doneCount());
      if (rs.cur && !rs.cur.resolved && byId.has(rs.cur.id)) { G.curId = rs.cur.id; G.again = rs.cur.again; G.ret = rs.cur.ret; G.curResolved = false; }
    }
    W.P.length = 0; W.comets.length = 0; W.pulses.length = 0; Object.assign(G.ship, { dead: 0, hurt: 0, level: clamp(G.ammo / CFG.cap, 0, 1), x: G.w / 2, in: 0 }); W.danger = 0; W.fever = 0; UI.hud(); S.mood(1); S.play('warp'); W.warp = 1; W.warpTo = calm ? .2 : 1; setPhase('launch'); saveSession();
    after(.95, () => { W.warpTo = 0; if (o.drill) { G.drill = 'on'; ask(o.drill, false); }
      else if (rs && rs.cur && !rs.cur.resolved) { const row = o.rows.find(q => q.i === rs.cur.id); if (row) ask(row, rs.cur.again, rs.cur.ret, true); else nextUp(); }
      else nextUp(); });
  }
  /* deterministic flock teardown: a popped gold (answer) duck must never
     survive into the station/finish screens. It used to keep gold=true with
     gone=true and inf=1, and draw()/duckStep() exempted gold ducks from the
     gone check, so it stayed inflated over the ship during the station. */
  function clearFlock() { G.ducks = []; G.gold = null; G.tgt = null; G.keyIdx = -1; clearShots(); }
  /* every ten questions the pressure lets go for a few seconds */
  function rest() { saveSession(); clearFlock();
    const st = G.n / CFG.per, boss = st % 2 === 0; G.aid = 1; setPhase('rest'); UI.clearStem(); G.restT = boss ? 13 : 10; W.warpTo = calm ? .2 : .85; S.play('warp'); UI.banner('المحطة ' + ['', 'الأولى', 'الثانية', 'الثالثة', 'الرابعة', 'الخامسة', 'السادسة', 'السابعة', 'الثامنة', 'التاسعة', 'العاشرة'][Math.min(10, st)], boss ? 'دكتور بطة بنفسه! طلقاتك مجانية' : 'استراحة: الفراخ تحمل جرعات، أسقِطها منها'); gain(G.w / 2, G.line, CFG.station); after(1.1, () => { W.warpTo = 0; });
    G.chicks = []; if (boss) { G.boss = { x: -190, y: G.h * .36, t: -1.1, hp: 46, max: 46, hit: 0, s: clamp(G.h / 760, .72, 1.12) * (G.form === 'round' ? .92 : .76) }; after(2.1, () => UI.say('boss', ['مجانًا؟ عيادتي ليست جمعية خيرية!', 'أجوبتي مضمونة… نصف ضمان!', 'أنا بروفيسور! الشهادة عند أمي!'][(st / 2 - 1) % 3], 3400)); }
    else for (let i = 0; i < 26; i++) { const row = i / 26, side = i % 2 ? 1 : -1; G.chicks.push({ t: -1.1 - row * 6.4, side, k: i, ph: rnd(TAU), y: G.h * (.2 + .34 * ((i * 7 % 5) / 4)), a: rnd(20, 60), s: rnd(.4, .56) * (G.form === 'round' ? 1.25 : 1) }); }
  }
  function restStep(dt) {
    const P = G.ptr, fire = P ? (P.mouse ? P.down : true) : G.keyFire; G.cool -= dt; if (fire && G.cool <= 0 && G.pt > .8) { const [x, y] = nose(); G.shots.push({ x, y, d: {}, free3: 1, free: 1, t: 0, a: -Math.PI / 2 }); G.cool = .085; G.ship.rec = 1; S.play('fire'); }
    for (let i = G.chicks.length - 1; i >= 0; i--) {
      const c = G.chicks[i]; c.t += dt; if (c.t < 0) continue; if (c.out != null) { c.out += dt; c.vy -= 700 * dt; c.x += c.vx * dt; c.yy += c.vy * dt; if (c.out > .9) G.chicks.splice(i, 1); continue; } const sp = (G.w + 160) / 3.6; c.x = c.side > 0 ? -60 + c.t * sp : G.w + 60 - c.t * sp; c.yy = c.y + Math.sin(c.t * 3.1 + c.ph) * c.a; if (c.t > 3.8) { G.chicks.splice(i, 1); continue; }
      for (let j = G.shots.length - 1; j >= 0; j--) { const s = G.shots[j]; if (Math.abs(s.x - c.x) < 40 * c.s + 14 && Math.abs(s.y - c.yy) < 40 * c.s + 16) { G.shots.splice(j, 1); c.out = 0; c.vx = (c.x < G.ship.x ? -1 : 1) * rnd(90, 260); c.vy = -rnd(120, 260); W.feathers(c.x, c.yy, 3, 150); W.ring(c.x, c.yy, 46, '#ffe06a', .3, 6); W.text(c.x, c.yy - 12, '+15', '#ffe06a', 20, .7); G.score += 15; S.play('peep'); S.play('pop'); gain(c.x, c.yy, CFG.chick); UI.hud(); break; } }
    }
    const b = G.boss; if (b) {
      b.t += dt; b.hit = Math.max(0, b.hit - dt * 5); if (!b.dead) { if (b.t > 0) b.x = lerp(b.x, G.w / 2 + Math.sin(b.t * 1.15) * Math.min(G.w * .3, G.w / 2 - 122 * b.s), 1 - Math.exp(-dt * 2.6)); b.y = G.h * .36 + Math.sin(b.t * 2.3) * G.h * .045; } else { b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.rot = (b.rot || 0) + dt * 5; }
      if (!b.dead) for (let j = G.shots.length - 1; j >= 0; j--) { const s = G.shots[j]; if (Math.abs(s.x - b.x) < 74 * b.s && Math.abs(s.y - b.y) < 96 * b.s) { G.shots.splice(j, 1); b.hp--; b.hit = 1; S.play('hit', 1 - b.hp / b.max); W.spark(s.x, s.y, '#c79bff', 3, 180, 11, .3); G.score += 5; if (b.hp % 5 === 0) gain(b.x, b.y, 1.5 * CFG.chick); if (b.hp <= 0) { b.dead = true; b.vx = 160; b.vy = -420; W.flash(b.x, b.y, 260, '#d9a8ff', .4); W.feathers(b.x, b.y, 16, 380); W.ring(b.x, b.y, 220, '#c79bff', .6, 14); W.kick(calm ? 0 : 14); S.play('pop'); S.play('laugh'); G.score += 150; W.text(b.x, b.y - 40, '+150', '#ffe06a', 40, 1.2); gain(b.x, b.y, 13 * CFG.chick); UI.hush(); G.restT = Math.min(G.restT, G.pt + 1.5); } UI.hud(); break; } }
    }
    if (G.pt > G.restT || (!b && !G.chicks.length && G.pt > 2)) { G.chicks = []; G.shots.length = 0; if (b && !b.dead) { UI.hush(); b.out = true; b.vx = b.x < G.w / 2 ? -190 : 190; b.vy = -140; S.play('quack', .8); } after(.05, () => { setPhase('gap'); nextUp(); }); setPhase('gap'); }
  }
  /* the station is over but he is still in sight: beaten he falls out of the screen, unbeaten he flies away */
  function bossOut(dt) {
    const b = G.boss, m = 190 * b.s; b.t += dt; b.hit = Math.max(0, b.hit - dt * 5); b.vy += (b.dead ? 900 : -1500) * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.dead) b.rot = (b.rot || 0) + dt * 5;
    if (b.y > G.h + m || b.y < -m || b.x < -m || b.x > G.w + m) G.boss = null;
  }
  /* out of doses or out of hearts: once per run, one missed question can restart the heart */
  function fallen() {
    const x = !G.revived && G.deck.pullMissed(); if (!x) return finish(G.hearts <= 0 ? 'hull' : 'ammo'); G.revived = true; clearFlock(); setPhase('flat'); UI.clearStem(); S.mood(0); S.play('over'); W.pulse('#ff2f4f', .8, 1.6);
    UI.flatline(() => { S.play('charge'); after(.8, () => { S.play('revive'); W.flash(G.ship.x, G.ship.y, 300, '#bff6ff', .5); W.kick(calm ? 0 : 12); W.comet('#7ff3ff', 1.3); G.ammo = 24; G.saving = true; G.hearts = Math.max(1, G.hearts); UI.hud(); ask(x.q, true, x.ret); }); });
  }
  function finish(why) {
    if (G.over) return; if (completeMode()) { G.sessionDone = true; B.session.clear(); } timers = []; G.over = true; clearShots(); const fl = document.getElementById('flat'), fo = document.getElementById('focus'); if (fl) fl.hidden = true; if (fo) fo.hidden = true; setPhase('dead'); G.ptr = null; G.gold = null; if (G.doc) G.doc.left = true; if (G.boss) { G.boss = null; G.chicks = []; } G.ducks = G.ducks.filter(d => !d.gone && !d.gold); for (const d of alive()) flee(d, 'laugh'); UI.clearStem(); UI.hush(); W.danger = 0; S.mood(0); G.fever = 0; B.flush(); const good = why === 'clear' || why === 'stop'; if (!good) { G.ship.dead = .01; S.play('over'); } const isBest = G.score > G.best0; if (isBest) B.best = G.score;
    after(good ? .6 : 1.5, () => { if (isBest) S.play('best'); UI.end({ why, score: G.score, best: Math.max(G.score, G.best0), isBest, log: G.log, bestStreak: G.bestStreak, n: G.log.length, secs: Math.round(G.t - G.t0) }); });
  }
  function quit() { saveSession(true); timers = []; W.P.length = 0; W.comets.length = 0; W.pulses.length = 0; if (G.score > G.best0) B.best = G.score; G.over = true; Object.assign(G, { ducks: [], shots: [], chicks: [], bare: [], boss: null, doc: null, gold: null, fly: null, q: null, fever: 0, ptr: null }); W.danger = 0; W.fever = 0; W.goto('menu'); S.mood(0); B.flush(); G.ship.dead = 0; G.ship.in = 0; G.ship.x = G.w / 2; setPhase('menu'); }

  /* ═════════ the story, once ═════════ */
  function tutorial(steps, done) { G.tutor = { steps, i: -1, done }; timers = []; W.goto('menu'); G.ship.in = 0; setPhase('story'); tutorNext(); }
  function tutorNext() { const T = G.tutor; if (!T) return; T.i++; const s = T.steps[T.i]; UI.hush(); if (!s) { G.tutor = null; G.boss = null; G.doc = null; T.done(); return; } T.t = 0; s.go && s.go(G); UI.say(s.who, s.txt, s.ms, true); }

  /* ═════════ every frame ═════════ */
  function step(dt) {
    G.t += dt; G.pt += dt; G.ts = lerp(G.ts, G.tsTo, 1 - Math.exp(-dt * 14)); for (let i = 0; i < timers.length; i++) { const t = timers[i]; t[0] -= dt; } const due = timers.filter(t => t[0] <= 0); if (due.length) { timers = timers.filter(t => t[0] > 0); due.forEach(t => t[1]()); }
    const sh = G.ship; W.step(dt); W.fever = lerp(W.fever, G.fever > 0 ? 1 : 0, 1 - Math.exp(-dt * 4)); W.flow = lerp(W.flow, G.phase === 'won' ? 5 : G.phase === 'menu' ? .4 : 1.4, 1 - Math.exp(-dt * 2.5));
    sh.level = lerp(sh.level, G.phase === 'menu' || G.phase === 'story' ? .72 : clamp(G.ammo / CFG.cap, 0, 1), 1 - Math.exp(-dt * 7)); sh.rec = Math.max(0, sh.rec - dt * 9); sh.hurt = Math.max(0, sh.hurt - dt * 1.6); sh.slosh = Math.max(0, sh.slosh - dt * 1.6); sh.tilt = lerp(sh.tilt, clamp(sh.vx / 2600, -.34, .34), 1 - Math.exp(-dt * 10)); sh.in = Math.min(1, sh.in + dt * 1.2); if (sh.dead) sh.dead += dt;
    if (G.phase === 'enter' && G.pt > .62) { setPhase('play'); UI.ready && UI.ready(); }
    if (G.phase === 'play') {
      G.x += dt / G.T; const b = .5 * G.x + .5 * Math.pow(G.x, 2.4); G.prog = Math.min(1, b + G.lurch); const dz = clamp((G.prog - .66) / .3, 0, 1); W.danger = G.drill ? 0 : dz; if (dz > 0 && !G.drill) { G.hb = (G.hb || 0) - dt; if (G.hb <= 0) { S.play('heart', .5 + dz * .5); G.hb = lerp(.95, .5, dz); } S.mood(2); } else if (G.fever <= 0) S.mood(1);
      if (G.ammo <= 0 && G.fever <= 0 && !G.shots.length) G.x += dt / G.T * 2.2;            // nothing left to fire: do not make them wait
      if (G.prog >= 1 && !G.shots.some(s => s.d.i === G.q.a && s.d.inf > .5)) breach();
    } else W.danger = Math.max(0, W.danger - dt * 2);
    G.progS = lerp(G.progS, G.prog || 0, 1 - Math.exp(-dt * 5));
    aimStep(dt); if (G.phase === 'play' || G.phase === 'focus') fireStep(dt); if (G.phase === 'rest') restStep(dt); else if (G.boss && G.phase !== 'story') bossOut(dt); shotStep(dt); docStep(dt); if (G.q) place(); duckStep(dt);
    for (let i = G.bare.length - 1; i >= 0; i--) { const b = G.bare[i]; b.t += dt; b.vy += (b.t < .35 ? 260 : -420) * dt; b.vx *= 1 + dt * .9; b.x += b.vx * dt; b.y += b.vy * dt; if (b.y < -120 || b.x < -120 || b.x > G.w + 120 || b.t > 4) G.bare.splice(i, 1); }
    if (G.phase === 'story' && G.boss) { const b = G.boss; b.t += dt; b.x = lerp(b.x, b.tx, 1 - Math.exp(-dt * 4)); b.y = lerp(b.y, b.ty + Math.sin(b.t * 2) * 8, 1 - Math.exp(-dt * 4)); }
    if (G.fly) {                                  // Dr. Athar slips in beside the ship, never across the options
      const f = G.fly, wide = G.form === 'round'; if (!f.side) f.side = G.ship.x > G.w * .36 ? -1 : 1; f.t += dt / 2;
      const e = f.t < .34 ? 1 - Math.pow(1 - f.t / .34, 3) : f.t > .68 ? 1 - Math.pow((f.t - .68) / .32, 2) : 1; f.x = lerp(f.side < 0 ? -90 : G.w + 90, clamp(G.ship.x + f.side * (wide ? 150 : 98), 48, G.w - 48), e); f.y = lerp(G.line, G.h, .52); f.lean = -f.side * (f.t < .34 ? 1 - e : f.t > .68 ? e - 1 : 0) * .5;
      if (!f.drop && f.t > .36) { f.drop = true; W.flash(f.x, f.y, 70, '#bff6ff', .3); W.orbs(f.x, f.y, 14, tank, orbIn(CFG.aid / 14)); W.text(f.x, f.y - (wide ? 104 : 70), '+' + CFG.aid, '#a9f7ff', 30, 1.1); UI.cheer('حقيبة إسعاف من د. أثر'); W.comet('#7ff3ff', 1.2); }
      if (f.t >= 1) G.fly = null;
    }
    G.far = G.phase === 'won' ? Math.min(1, G.far + dt / 1.6) : 0;
  }
  function duckStep(dt) {
    for (let i = G.ducks.length - 1; i >= 0; i--) {
      const d = G.ducks[i]; if (d.gone) continue; if (d.flee) { d.fx *= 1 + dt * 2.2; d.fy -= 700 * dt; d.x += d.fx * dt; d.y += d.fy * dt; d.tilt = lerp(d.tilt, clamp(d.fx / 1500, -.5, .5), 1 - Math.exp(-dt * 8)); d.inf = Math.max(0, d.inf - dt * 2); if (d.y < -160 || d.x < -260 || d.x > G.w + 260) { d.gone = true; } continue; }
      if (d.ent < 1) d.ent = Math.min(1, Math.max(0, (G.pt - d.i * .05) / .5)); if (G.phase !== 'enter') d.ent = 1; const e = d.ent < 1 ? back(d.ent) : 1; let tx = d.px, ty = d.py, sc = d.ps || 1;
      if (d.gold) { d.tilt *= Math.exp(-dt * 9); const r = UI.goldSpot(d); d.gx = lerp(d.gx == null ? d.x : d.gx, r[0], 1 - Math.exp(-dt * 7)); d.gy = lerp(d.gy == null ? d.y : d.gy, r[1], 1 - Math.exp(-dt * 7)); tx = d.gx; ty = d.gy + Math.sin(G.t * 3) * 3; sc = 1.04; }
      if (d.ram) { const k = clamp((G.t - d.ram) / .28, 0, 1); ty += k * k * 70; if (k >= 1) { d.ram = 0; flee(d, 'laugh'); d.fy = -520; } }
      d.x = lerp(G.w / 2, tx, clamp(e, 0, 1.2)); d.y = lerp(G.top - 30, ty, clamp(e, 0, 1.2)); d.sc = sc * lerp(.12, 1, clamp(e, 0, 1.1)); const on = d === G.tgt, k = d.inf;
      if (G.t - d.last > .34 && k > 0 && !d.gold) d.inf = Math.max(0, k - dt * .8); d.sq *= Math.exp(-dt * 11); d.sq += Math.sin(G.t * 46) * k * .012;
      d.mood = d.laugh > G.t ? 'laugh' : k > .62 ? 'panic' : k > .2 ? 'worry' : on && G.lock > .4 ? 'calm' : d.gold ? 'worry' : 'smug'; d.headTilt = d.laugh > G.t ? Math.sin(G.t * 20) * .14 : 0; const dx = G.ship.x - d.x, dy = G.ship.y - d.y, L = Math.hypot(dx, dy) || 1; d.lx = lerp(d.lx, dx / L, 1 - Math.exp(-dt * 10)); d.ly = lerp(d.ly, dy / L * .8, 1 - Math.exp(-dt * 10)); d.blinkAt -= dt; d.blink = d.blinkAt < .12; if (d.blinkAt < 0) d.blinkAt = rnd(2, 5);
      // ducks standing between the ship and the target step out of the way of the eye
      const T = G.tgt, dim = T && T !== d && !G.gold && (G.firing || G.lock > .2) ? (G.form === 'loaf' ? (d.y > T.y ? .4 : .62) : .6) : 1; d.vis = lerp(d.vis, dim, 1 - Math.exp(-dt * 11)); d.alpha = d.vis * clamp(d.ent * 2.2, 0, 1);
    }
  }

  /* ═════════ drawing ═════════ */
  const shipGrads = new Map();
  function shipGrad(key, make) { let q = shipGrads.get(key); if (!q) { q = make(); shipGrads.set(key, q); } return q; }
  function drawShip(g, x, y, s, lv, o = {}) {
    g.save(); g.translate(x, y); g.rotate(o.tilt || 0); g.scale(s, s); g.translate(-120, -145 + (o.rec || 0) * 9); const gold = o.gold, fl = 44 + Math.sin(G.t * 38) * 7 + (o.boost || 0) * 60;
    g.fillStyle = shipGrad(gold ? 'flameG' : 'flame', () => { const f = g.createLinearGradient(0, 246, 0, 300); f.addColorStop(0, '#fff'); f.addColorStop(.25, gold ? '#ffe28a' : '#8ff3ff'); f.addColorStop(1, gold ? 'rgba(255,130,30,0)' : 'rgba(40,150,255,0)'); return f; }); g.beginPath(); g.moveTo(98, 246); g.quadraticCurveTo(120, 250 + fl * 1.75, 142, 246); g.fill();
    A.draw(g, 'ship_wings'); A.draw(g, 'ship_tank_back'); g.save(); g.beginPath(); g.moveTo(88, 196); g.lineTo(88, 92); g.bezierCurveTo(88, 78, 102, 70, 120, 70); g.bezierCurveTo(138, 70, 152, 78, 152, 92); g.lineTo(152, 196); g.clip();
    const y0 = 196 - 124 * lv, low = lv < .16, C = gold ? ['#fff3b0', '#ffc53d', '#e8781a'] : low ? ['#ffd0d6', '#ff6b7f', '#c4213f'] : ['#b6fff2', '#36e0d8', '#0c8fb5'];
    g.fillStyle = shipGrad('tank' + C[1], () => { const q = g.createLinearGradient(0, 72, 0, 196); q.addColorStop(0, C[0]); q.addColorStop(.2, C[1]); q.addColorStop(1, C[2]); return q; }); const sl = -(o.tilt || 0) * 46, wv = 3 + (o.slosh || 0) * 9;
    g.beginPath(); g.moveTo(80, y0 + sl + Math.sin(G.t * 5) * wv); g.bezierCurveTo(100, y0 + sl * .4 - Math.sin(G.t * 6.3) * wv * 1.5, 138, y0 - sl * .4 + Math.sin(G.t * 5.6 + 1) * wv * 1.5, 160, y0 - sl + Math.cos(G.t * 5) * wv); g.lineTo(160, 200); g.lineTo(80, 200); g.fill();
    g.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 5; i++) { const k = (G.t * (.35 + i * .07) + i * .37) % 1, by = 192 - k * (192 - y0); if (by > y0 + 5) { g.beginPath(); g.arc(98 + (i * 19 % 46) + Math.sin(G.t * 3 + i) * 3, by, 2 + i % 3, 0, TAU); g.fill(); } }
    g.restore(); A.draw(g, 'ship_tank_front'); A.draw(g, 'ship_base'); A.draw(g, gold ? 'fp_gold' : 'fp_aqua');
    if (o.hurt > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, o.hurt) * (.5 + .5 * Math.sin(G.t * 40)); const r = 170; g.drawImage(W.glow('#ff4a5f'), 120 - r, 150 - r, r * 2, r * 2); } g.restore();
  }
  function brackets(d) {
    const k = G.lock, w = d.w * (d.sc || 1) * (1 + d.inf * .12) / 2 + lerp(26, 12, k), h = d.h * (d.sc || 1) * (1 + d.inf * .5) / 2 + lerp(20, 7, k) + (G.form === 'round' ? 6 : 0), y = d.y - (G.form === 'round' ? 0 : 0), L = 15; g.save(); g.translate(d.x, y); g.lineCap = 'round'; g.lineJoin = 'round';
    for (const [c, lw] of [['rgba(12,8,44,.7)', 7], [G.firing ? '#ffd24a' : '#7ff3ff', 3.6]]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.moveTo(a * w, b * (h - L)); g.lineTo(a * w, b * h); g.lineTo(a * (w - L), b * h); } g.stroke(); } g.restore();
  }
  function beam(d) { const [x, y] = nose(), tx = clamp(x, d.x - d.w * .3, d.x + d.w * .3), ty = d.y + d.h * .3; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .25 + .45 * G.lock; g.strokeStyle = G.fever > 0 ? '#ffd24a' : '#5fe3f2'; g.lineWidth = 2.4; g.setLineDash([3, 11]); g.lineDashOffset = -G.t * 90; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(tx, ty); g.stroke(); g.restore(); }
  function line() {
    const y = G.line, k = clamp((G.prog || 0) * 1.1, 0, 1), hot = W.danger; g.save(); g.globalCompositeOperation = 'lighter'; const c = hot > .05 ? '#ff5a6e' : '#5fd3ea'; g.globalAlpha = .28 + .3 * k + hot * .4;
    g.strokeStyle = shipGrad('line' + c + G.w, () => { const q = g.createLinearGradient(0, 0, G.w, 0); q.addColorStop(0, W.hexA(c, 0)); q.addColorStop(.12, c); q.addColorStop(.88, c); q.addColorStop(1, W.hexA(c, 0)); return q; });
    g.lineWidth = 2.5; g.setLineDash([12, 9]); g.lineDashOffset = -G.t * 26; g.beginPath(); g.moveTo(0, y); g.lineTo(G.w, y); g.stroke();
    const hb = Math.round(hot * 5) / 5;
    g.fillStyle = shipGrad('fade' + c + hb, () => { const f = g.createLinearGradient(0, 0, 0, 46); f.addColorStop(0, W.hexA(c, .16 + hb * .2)); f.addColorStop(1, W.hexA(c, 0)); return f; });
    g.globalAlpha = 1; g.save(); g.translate(0, y); g.fillRect(0, 0, G.w, 46); g.restore(); g.restore();
  }
  function shots() {
    g.save(); g.globalCompositeOperation = 'lighter'; const im = W.glow(G.fever > 0 ? '#ffb52e' : '#39e0f0'), c = G.fever > 0 ? '#fff0b8' : '#eaffff';
    for (const s of G.shots) { g.save(); g.translate(s.x, s.y); g.rotate((s.a == null ? -Math.PI / 2 : s.a) + Math.PI / 2); g.drawImage(im, -11, -20, 22, 62); g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, 3.4, 10, 0, 0, TAU); g.fill(); g.restore(); } g.restore();
  }
  function gangParade() { const n = 5, r = G.form === 'round' ? .48 : .3, y = G.h * (G.form === 'round' ? .18 : .2), st = Math.min(190, G.w / 5.3); for (let i = 0; i < n; i++) { const k = clamp(G.pt * 1.7 - i * .14, 0, 1), e = back(k), c = 2 - i; if (k <= 0) continue; g.save(); g.translate(lerp(G.w + 90, G.w / 2 + c * st, e), y + Math.abs(c) * 9 + Math.sin(G.t * 3 + i * 1.3) * 5); g.scale(r, r); D.figure(g, { kind: 'gang', hat: D.HATS[i], mood: 'smug', wing: Math.sin(G.t * 11 + i) * .5, lx: 0, ly: .7, blink: (G.t + i * .7) % 3.3 < .1 }); g.fillStyle = '#0e4a5e'; g.beginPath(); g.arc(0, 78, 27, 0, TAU); g.fill(); g.fillStyle = '#dff8ff'; g.beginPath(); g.arc(0, 78, 21, 0, TAU); g.fill(); g.fillStyle = '#0e4a5e'; g.font = D.FONT(28, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'ltr'; g.fillText(LET[i], 0, 80); g.restore(); } }
  function farFlock() { const k = G.far; if (k <= 0) return; const n = 5, y = (UI.farY ? UI.farY() : G.h * .2) + k * 14; for (let i = 0; i < n; i++) { const c = i - 2, s = lerp(.07, .17, k) * (G.form === 'round' ? 1.3 : 1); g.save(); g.globalAlpha = clamp(k * 3, 0, .95); g.translate(G.w / 2 + c * 330 * s + Math.sin(G.t * 1.4 + i) * 4, y + Math.abs(c) * 60 * s + Math.sin(G.t * 3 + i * 1.3) * 3); g.scale(s, s); D.figure(g, { kind: 'gang', hat: D.HATS[(i + G.n + 1) % 5], mood: 'smug', wing: Math.sin(G.t * 11 + i) * .5 }); g.restore(); } }
  function drawDoc() {
    const d = G.doc; if (!d) return; g.save(); g.translate(d.x, d.y + Math.sin(G.t * 3) * 4); g.scale(d.s, d.s); g.rotate(d.left ? -.4 : Math.sin(G.t * 1.6) * .03 + clamp((UI.docSpot(d.focus)[0] - d.x) / 500, 0, .5)); D.figure(g, { kind: 'doc', mood: d.left ? 'happy' : 'calm', wing: Math.sin(G.t * 9) * .22, point: d.left ? .3 : -.95 + Math.sin(G.t * 4) * .08, flame: .5 + .5 * Math.sin(G.t * 30), talk: !d.left && Math.sin(G.t * 17) > .1 && G.phase !== 'focus', blink: (G.t % 3.4) < .1, lx: .7, ly: -.1 }); g.restore();
  }
  function drawBoss() { const b = G.boss; if (!b) return; g.save(); g.translate(b.x, b.y); g.rotate(b.rot || Math.sin(b.t * 2) * .06); g.scale(b.s * (1 + b.hit * .05), b.s * (1 - b.hit * .05)); D.figure(g, { kind: 'boss', mood: b.dead ? 'dizzy' : b.mood || (b.hit > .3 ? 'panic' : b.t % 5 < 1.2 ? 'laugh' : 'smug'), wing: Math.sin(G.t * 10) * .35, talk: b.talk && Math.sin(G.t * 16) > 0, lx: 0, ly: .5, tilt: Math.sin(b.t * 3) * .05 }); g.restore(); if (b.max && !b.dead && !b.out) { const w = 130 * b.s, x = b.x - w / 2, y = b.y + 122 * b.s; g.fillStyle = '#140c3c'; round(x - 4, y - 4, w + 8, 16, 8); g.fillStyle = '#7a5cc4'; round(x, y, w, 8, 4); g.fillStyle = '#ffd24a'; round(x, y, Math.max(8, w * b.hp / b.max), 8, 4); } }
  function round(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); g.fill(); }
  function drawChicks() { for (const c of G.chicks) { if (c.t < 0) continue; g.save(); g.translate(c.x, c.yy); g.scale(c.side > 0 ? -c.s : c.s, c.s); g.rotate(c.out != null ? c.out * 13 : Math.sin(c.t * 6 + c.ph) * .12); g.translate(-50, -50); A.draw(g, 'chick'); g.save(); g.translate(24, 52); g.rotate(Math.sin(c.t * 26) * .6); g.translate(-24, -52); A.draw(g, 'chick_wing'); g.restore(); g.restore(); } }

  function draw() {
    const sh = G.ship, px = clamp((sh.x - G.w / 2) / (G.w / 2), -1, 1); g.setTransform(G.dpr, 0, 0, G.dpr, 0, 0); g.globalAlpha = 1; W.back(g, px); if (W.shake) g.translate(rnd(-1, 1) * W.shake, rnd(-1, 1) * W.shake);
    const inPlay = !['menu', 'story', 'dead', 'flat'].includes(G.phase); if (G.phase === 'menu' && UI.scene) UI.scene(g, G, dt0); if (G.phase === 'story' && G.tutorShip) gangParade(); farFlock(); if (inPlay && G.phase !== 'rest' && G.phase !== 'launch') line();
    if (G.gold) { const d = G.gold, r = Math.max(d.w, 200) * (.8 + .06 * Math.sin(G.t * 5)); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .8; g.drawImage(W.glow('#ffc53d'), d.x - r, d.y - r * .7, r * 2, r * 1.4); g.restore(); }
    const T = G.tgt; for (const d of G.ducks) if (d !== T && !d.gone) D.draw(g, d, G.t); if (T && !G.gold && inPlay) beam(T); if (!T || G.phase === 'rest') shots(); else { shots(); if (!T.gone) { D.draw(g, T, G.t); if (!G.gold) brackets(T); } }
    drawChicks(); drawBoss();
    for (const b of G.bare) { g.save(); g.translate(b.x, b.y); g.rotate(b.spin * Math.min(1, b.t * 2) + Math.sin(b.t * 15) * .1); g.scale(b.s, b.s); D.figure(g, { kind: 'gang', bare: true, hat: b.hat, mood: b.t < .5 ? 'dizzy' : 'panic', wing: Math.sin(b.t * 34) * .7, lx: 0, ly: .4 }); g.restore(); }
    if (G.phase !== 'menu') {
      const e = ease(sh.in), dy = (1 - e) * 220 + (sh.dead ? sh.dead * sh.dead * 210 : 0), hide = G.phase === 'story' && !G.tutorShip; if (!hide) drawShip(g, sh.x, sh.y + dy + Math.sin(G.t * 2.4) * 2.5, sh.s * (G.phase === 'story' ? 1.25 : 1), sh.level, { tilt: sh.tilt + (sh.dead ? sh.dead * .7 : 0), rec: sh.rec, slosh: sh.slosh, gold: G.fever > 0, hurt: sh.hurt, boost: W.warp }); if (sh.dead && Math.random() < .5) W.drop(sh.x + rnd(-14, 14), sh.y + dy, rnd(-30, 30), -60, '#ff8f5a', rnd(14, 26), .6);
      if (inPlay && !hide) UI.tank(sh.x, sh.y + dy, sh.s);
    }
    if (G.fly) { const f = G.fly, k = G.form === 'round' ? .6 : .42; g.save(); g.translate(f.x || -999, (f.y || 0) + Math.sin(G.t * 9) * 3); g.rotate(f.lean || 0); g.scale(k * (f.side > 0 ? -1 : 1), k); D.figure(g, { kind: 'doc', mood: 'happy', wing: Math.sin(G.t * 13) * .3, point: f.drop ? -.95 : -.3, flame: 1 }); g.restore(); }
    drawDoc(); W.front(g); UI.frame(g, G, dt0); g.setTransform(G.dpr, 0, 0, G.dpr, 0, 0); W.edge(g);
  }

  /* ═════════ the loop, with quality that adapts to the phone ═════════
     Ladder of (pixel-ratio cap, particle/effect quality). Phones start one step
     below the top: at cap 2 a tall phone shades ~1.5M px/frame of layered
     full-screen art, which is what made weaker GPUs stutter and heat up.
     Downgrades are quick; a level that failed is never retried this session,
     so quality cannot oscillate (each oscillation was a resize hitch). */
  const LEVELS = [{ cap: 1, q: .35 }, { cap: 1.25, q: .6 }, { cap: 1.5, q: 1 }, { cap: 2, q: 1 }];
  let last = 0, dt0 = .016, ft = 16, goodFor = 0, badFor = 0, level = -1, ceiling = LEVELS.length - 1;
  function setLevel(i) { level = i; G.cap = LEVELS[i].cap; W.q = LEVELS[i].q; if (G.w) resize(); }
  function frame(ts) {
    requestAnimationFrame(frame); const raw = ts - last; last = ts; if (G.paused || document.hidden) return; const dt = Math.min(.05, Math.max(.001, raw / 1000)); dt0 = dt;
    if (raw > 0 && raw < 250) ft = lerp(ft, raw, .08);
    if (ft > 21) { badFor += dt; goodFor = 0; if (badFor > .8 && level > 0) { badFor = 0; ceiling = Math.min(ceiling, level - 1); setLevel(level - 1); ft = 17; } }
    else if (ft < 17.2) { goodFor += dt; badFor = 0; if (goodFor > 8 && level < ceiling) { goodFor = 0; setLevel(level + 1); } }
    else { goodFor = 0; badFor = 0; }
    step(dt * G.ts); draw();
  }

  /* ═════════ hands ═════════ */
  function duckAt(x, y) { let b = null, bd = 1e18; for (const d of G.gold ? [G.gold] : alive()) { const s = d.sc || 1, w = d.w * s / 2 + 14, h = d.h * s / 2 + 9, up = G.form === 'round' ? 74 * G.u : 12 * G.u; if (x > d.x - w && x < d.x + w && y > d.y - h - up && y < d.y + h) { const dd = (x - d.x) * (x - d.x) + (y - d.y) * (y - d.y); if (dd < bd) { bd = dd; b = d; } } } return b; }
  function down(e) {
    if (G.paused) return; S.boot(); if (G.phase === 'menu') { UI.poke(e.clientX, e.clientY); return; } const x = e.clientX, y = e.clientY, mouse = e.pointerType === 'mouse'; if (e.button > 0) return; if (G.ptr) return; try { cv.setPointerCapture(e.pointerId); } catch (_) { }
    if (G.phase === 'story') { if (G.pt > .35) { G.pt = 0; tutorNext(); } return; } G.keyIdx = -1; const skip = G.phase === 'won' && G.pt > .55; G.ptr = { id: e.pointerId, x, y, x0: x, y0: y, v: 0, on: duckAt(x, y), mouse, down: true, t: G.t }; G.ptr.direct = !!G.ptr.on; if (skip) dismiss();
  }
  function move(e) {
    const mouse = e.pointerType === 'mouse'; if (mouse) { G.hover = { x: e.clientX, y: e.clientY }; G.keyIdx = G.phase === 'focus' ? G.keyIdx : -1; } const P = G.ptr; if (!P || P.id !== e.pointerId) return;
    const ev = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; for (const c of ev.length ? ev : [e]) { const dt = Math.max(1, c.timeStamp - (P.ts || c.timeStamp - 8)); P.v = lerp(P.v, Math.abs(c.clientY - P.y) / dt * 1000, .5); P.ts = c.timeStamp; P.x = c.clientX; P.y = c.clientY; }
    if (P.on && P.on.flee) P.on = null; if (P.on && Math.abs(P.y - P.y0) > 26 && G.form === 'loaf') { const o = duckAt(P.x, P.y); if (o && o !== P.on) { P.on = o; P.y0 = P.y; P.slid = true; } }
  }
  function up(e) { const P = G.ptr; if (P && P.id === e.pointerId) { if (G.phase === 'play' && P.on && G.t - P.t < .16) UI.holdHint(); G.ptr = null; } }
  cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('contextmenu', e => e.preventDefault()); window.addEventListener('pagehide', () => { B.flush(); saveSession(true); });
  window.addEventListener('blur', () => { G.ptr = null; G.keyFire = false; B.flush(); saveSession(true); if (!['menu', 'dead'].includes(G.phase) && !G.over && !G.paused) UI.pause(true); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { B.flush(); saveSession(true); if (!['menu', 'dead'].includes(G.phase) && !G.over) UI.pause(true); } });
  window.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key, L = G.gold ? [G.gold] : alive(); if (k === 'Escape' || k === 'p' || k === 'P') { if (document.querySelector('.veil:not([hidden])')) return; if (!['menu', 'dead'].includes(G.phase) && !G.over) { UI.pause(!G.paused); e.preventDefault(); } return; } if (G.paused || G.phase === 'menu' || G.over) return;
    if (k === ' ' || k === 'Enter') { if (e.target.closest && e.target.closest('button,a')) return; e.preventDefault(); S.boot(); if (G.phase === 'story') { if (!e.repeat) tutorNext(); return; } if (G.phase === 'won') { if (!e.repeat && G.pt > .4) dismiss(); return; } if (G.phase === 'focus' && k === 'Enter') return skipFocus(); if (e.repeat) return; if (G.keyIdx < 0 && L.length) G.keyIdx = near(L, G.ship.x, 'x').i; G.keyFire = true; return; }
    const i = '12345'.indexOf(k); if (i >= 0) { if (L.some(d => d.i === i)) { G.keyIdx = i; G.ptr = null; } return; } const nx = { ArrowLeft: 1, ArrowRight: -1, ArrowDown: 1, ArrowUp: -1 }[k]; if (nx && L.length) { e.preventDefault(); const at = L.findIndex(d => d.i === G.keyIdx), j = at < 0 ? (nx > 0 ? 0 : L.length - 1) : clamp(at + nx, 0, L.length - 1); G.keyIdx = L[j].i; S.play('ui'); }
  });
  window.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') G.keyFire = false; });
  let rz = 0; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(resize, 90); });

  window.GAME = { G, CFG, resize, start, quit, finish, nose, tutorial, tutorNext, dismiss, skipFocus, drawShip, saveSession: () => saveSession(true), completeMode, attach(u) { UI = u; }, run() { requestAnimationFrame(t => { last = t; frame(t); }); }, step, draw };
})();
