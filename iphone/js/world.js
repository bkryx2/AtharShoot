/* AtharShoot — the sky, the light and the dust.
   Everything here is decoration around the ducks: nebula, stars, planet, warp,
   particles, and the light that runs around the edge of the screen. */
(function () {
  'use strict';
  const TAU = Math.PI * 2, A = window.ART;
  const rnd = (a = 1, b) => b == null ? Math.random() * a : a + Math.random() * (b - a);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;

  /* every subject has its own sky */
  const SKY = {
    menu: { top: '#1a1147', mid: '#2a1b6e', low: '#0b4a68', clouds: ['#7b3fd0', '#1fa3b8', '#e0559a', '#2f6fe0'] },
    ob: { top: '#2a0e45', mid: '#5b1c62', low: '#8a2f63', clouds: ['#ff7fae', '#b04be0', '#ffb18a', '#6a3df0'] },
    gy: { top: '#170f4d', mid: '#3a2389', low: '#6a3aa8', clouds: ['#b18bff', '#ff8fd6', '#5a6cff', '#7be0ff'] },
    gs: { top: '#05263a', mid: '#0a4f56', low: '#0f7a62', clouds: ['#3fe0a0', '#1fb0c4', '#a8f07a', '#2a6fe0'] },
    ms: { top: '#2a0f5a', mid: '#8c2c6e', low: '#e8743a', clouds: ['#ffa03a', '#ff5f7a', '#ffc861', '#a04be0'] },
    op: { top: '#04223f', mid: '#08506e', low: '#0d8a90', clouds: ['#4df0e6', '#3a9bff', '#b8fff0', '#6a5bff'] },
    en: { top: '#0f1f3a', mid: '#254a3a', low: '#4f7a2f', clouds: ['#b8f06a', '#3fd0a0', '#ffe36b', '#3a7bff'] }
  };
  const hexA = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
  /* a subject added to the data later has no drawing yet: it gets a world tinted with its own colour */
  const mix = (h, t, k) => { const a = parseInt(h.slice(1), 16), b = parseInt(t.slice(1), 16), f = s => Math.round(lerp(a >> s & 255, b >> s & 255, k)); return '#' + (1 << 24 | f(16) << 16 | f(8) << 8 | f(0)).toString(16).slice(1); };
  for (const { k, col } of window.META || []) {
    if (!SKY[k]) SKY[k] = { top: mix(col, '#120a3a', .84), mid: mix(col, '#1c1250', .62), low: mix(col, '#123a5a', .5), clouds: [col, mix(col, '#7b3fd0', .5), mix(col, '#ffffff', .3), '#2f6fe0'] };
    if (!A.P['planet_' + k]) A.planet(k, [[0, mix(col, '#ffffff', .8)], [.4, mix(col, '#ffffff', .25)], [.8, col], [1, mix(col, '#120a3a', .45)]], col, mix(col, '#120a3a', .72), `<path d="M10 84c50 22 100-18 200 6v24c-90-20-150 12-200-6z" fill="#fff" opacity=".24"/><path d="M10 150c60 16 110-14 200 6v60H10z" fill="${mix(col, '#120a3a', .4)}" opacity=".35"/><g fill="${mix(col, '#120a3a', .4)}" opacity=".45"><circle cx="82" cy="76" r="11"/><circle cx="142" cy="132" r="15"/><circle cx="104" cy="164" r="7"/></g>`);
  }
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; };

  /* ---------- glows: small additive discs, one per colour ---------- */
  const glows = {};
  function glow(col) {
    if (glows[col]) return glows[col];
    const c = canvas(64, 64), g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    q.addColorStop(0, '#ffffff'); q.addColorStop(.18, hexA(col, .95)); q.addColorStop(.5, hexA(col, .28)); q.addColorStop(1, hexA(col, 0));
    g.fillStyle = q; g.fillRect(0, 0, 64, 64); return glows[col] = c;
  }

  const W = {
    w: 0, h: 0, dpr: 1, q: 1, t: 0, flow: 0, warp: 0, warpTo: 0, sky: null, prev: null, fade: 1, name: '', shake: 0, danger: 0, fever: 0,
    P: [], comets: [], pulses: [], planet: null, planetX: .8, planetA: 0
  };

  /* ---------- sky ---------- */
  function paintSky(name, w, h) {
    const k = .5, s = SKY[name] || SKY.menu, c = canvas(w * k, h * k), g = c.getContext('2d'); g.scale(k, k);
    let q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, s.top); q.addColorStop(.52, s.mid); q.addColorStop(1, s.low); g.fillStyle = q; g.fillRect(0, 0, w, h);
    // clouds are laid along a diagonal river so the sky has a direction
    let seed = 7; for (const ch of name) seed = (seed * 31 + ch.charCodeAt(0)) % 9973; const R = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    const big = Math.max(w, h); g.globalCompositeOperation = 'screen';
    for (let i = 0; i < 26; i++) {
      const t = R(), x = lerp(-w * .1, w * 1.1, t) + (R() - .5) * w * .5, y = lerp(h * .06, h * .92, t) + (R() - .5) * h * .55, r = big * (.1 + R() * .24), col = s.clouds[i % s.clouds.length];
      q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, hexA(col, .2 + R() * .1)); q.addColorStop(.55, hexA(col, .07)); q.addColorStop(1, hexA(col, 0));
      g.save(); g.translate(x, y); g.rotate(-.6 + R() * .5); g.scale(1.7, .8); g.translate(-x, -y); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore();
    }
    g.globalCompositeOperation = 'multiply';
    for (let i = 0; i < 9; i++) { const x = R() * w, y = R() * h, r = big * (.08 + R() * .16); q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, hexA(s.top, .42)); q.addColorStop(1, hexA(s.top, 0)); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
    // a calm, darker well behind the flock keeps the coats bright
    q = g.createRadialGradient(w / 2, h * .44, 0, w / 2, h * .44, big * .5); q.addColorStop(0, 'rgba(14,8,44,.42)'); q.addColorStop(1, 'rgba(14,8,44,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'source-over'; return c;
  }
  let layers = [];
  function paintStars(w, h) {
    layers = [[90, .55, 1.1, 14], [46, .8, 1.7, 34], [16, 1, 2.6, 78]].map(([n, al, r, sp], li) => {
      const c = canvas(w, h), g = c.getContext('2d'); n = n * clamp(w * h / 420000, .7, 2.4);
      for (let i = 0; i < n; i++) {
        const x = rnd(w), y = rnd(h), s = r * rnd(.5, 1.25), col = ['#ffffff', '#bfeaff', '#ffe3b0', '#ffd0ef'][Math.random() * 4 | 0];
        g.globalAlpha = al * rnd(.35, 1); const k = s * 7;
        for (const yy of li === 2 ? [y, y - h, y + h] : [y]) {              // wrapped, so the scrolling tile has no seam
          if (yy < -k || yy > h + k) continue;
          if (li === 2) { g.drawImage(glow(col === '#ffffff' ? '#9fd8ff' : col), x - k, yy - k, k * 2, k * 2); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - s * 3.4, yy); g.lineTo(x + s * 3.4, yy); g.moveTo(x, yy - s * 4.4); g.lineTo(x, yy + s * 4.4); g.stroke(); }
          else { g.fillStyle = col; g.beginPath(); g.arc(x, yy, s, 0, TAU); g.fill(); }
        }
      }
      return { c, sp, y: rnd(h) };
    });
  }
  let edges = {};
  function edgeFrame(col) {
    if (edges[col]) return edges[col];
    const k = .25, w = W.w, h = W.h, d = Math.min(w, h) * .2, c = canvas(w * k, h * k), g = c.getContext('2d'); g.scale(k, k);
    const side = (x0, y0, x1, y1, rx, ry, rw, rh) => { const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, hexA(col, .95)); q.addColorStop(.16, hexA(col, .5)); q.addColorStop(.5, hexA(col, .14)); q.addColorStop(1, hexA(col, 0)); g.fillStyle = q; g.fillRect(rx, ry, rw, rh); };
    side(0, 0, d, 0, 0, 0, d, h); side(w, 0, w - d, 0, w - d, 0, d, h); side(0, 0, 0, d, 0, 0, w, d); side(0, h, 0, h - d, 0, h - d, w, d); return edges[col] = c;
  }
  W.resize = function (w, h, dpr) {
    const same = w === this.w && h === this.h; this.w = w; this.h = h; this.dpr = dpr;
    if (same && layers.length) return;   // quality step changed only the pixel ratio: sky/stars are CSS-size, repainting them is a needless hitch
    edges = {}; paintStars(w, h);
    if (this.name) { this.sky = paintSky(this.name, w, h); this.prev = null; this.fade = 1; }
  };
  W.goto = function (name, instant) {
    if (name === this.name && this.sky) return; this.name = name; this.prev = instant ? null : this.sky; this.sky = paintSky(name, this.w, this.h); this.fade = this.prev ? 0 : 1;
    this.planet = SKY[name] && name !== 'menu' ? 'planet_' + name : null; this.planetX = Math.random() < .5 ? .1 : .9; this.planetA = 0;
  };

  /* ---------- particles ---------- */
  const cap = () => 90 + 190 * W.q;
  function add(o) { if (W.P.length > cap()) W.P.splice(0, 1); W.P.push(o); return o; }
  W.spark = (x, y, col, n = 1, sp = 160, size = 9, life = .5, g = 0) => { n = Math.ceil(n * lerp(.5, 1, W.q)); for (let i = 0; i < n; i++) { const a = rnd(TAU), v = sp * rnd(.25, 1); add({ k: 0, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g, r: size * rnd(.6, 1.2), t: 0, life: life * rnd(.6, 1.2), col }); } };
  W.drop = (x, y, vx, vy, col, r, life) => add({ k: 0, x, y, vx, vy, g: 0, r, t: 0, life, col });
  W.feathers = (x, y, n, sp = 240) => { n = Math.ceil(n * lerp(.55, 1, W.q)); for (let i = 0; i < n; i++) { const a = rnd(TAU), v = sp * rnd(.3, 1); add({ k: 1, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50, g: 90, drag: 2.4, rot: rnd(TAU), vr: rnd(-6, 6), r: rnd(.28, .5), t: 0, life: rnd(1, 1.9), ph: rnd(TAU) }); } };
  W.shards = (x, y, w, h, n) => { n = Math.ceil(n * lerp(.55, 1, W.q)); for (let i = 0; i < n; i++) { const a = rnd(TAU), v = rnd(140, 420), s = rnd(7, 16); add({ k: 2, x: x + Math.cos(a) * w * .3, y: y + Math.sin(a) * h * .3, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 70, g: 620, rot: rnd(TAU), vr: rnd(-9, 9), r: s, t: 0, life: rnd(.55, 1), p: [rnd(.5, 1), rnd(.5, 1), rnd(.5, 1), rnd(.5, 1)], c: Math.random() < .8 ? '#f6f9ff' : '#1fb0c4' }); } };
  W.ring = (x, y, r1, col, life = .45, lw = 8) => add({ k: 3, x, y, vx: 0, vy: 0, g: 0, r: r1, t: 0, life, col, lw });
  W.flash = (x, y, r, col, life = .22) => add({ k: 4, x, y, vx: 0, vy: 0, g: 0, r, t: 0, life, col });
  W.text = (x, y, s, col, size = 26, life = 1, vy = -70) => add({ k: 5, x, y, vx: 0, vy, g: 0, drag: 1.6, s, col, r: size, t: 0, life });
  // orbs fly home to the ship: target() is read every frame
  W.orbs = (x, y, n, target, done) => { for (let i = 0; i < n; i++) { const a = rnd(TAU), v = rnd(120, 330); add({ k: 6, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0, r: rnd(.26, .4), t: -i * .035, life: 9, target, done, keep: 1 }); } };
  W.comet = (col, sp = 1, both = true) => { W.comets.push({ u: 0, col, sp }); if (both) W.comets.push({ u: 0, col, sp, m: 1 }); };
  W.pulse = (col, a = 1, life = .6) => W.pulses.push({ col, a, t: 0, life });
  W.kick = v => { W.shake = Math.max(W.shake, v); };

  W.step = function (dt) {
    this.t += dt; this.warp += (this.warpTo - this.warp) * Math.min(1, dt * 5); this.shake *= Math.pow(.0012, dt); if (this.shake < .05) this.shake = 0;
    if (this.fade < 1) { this.fade = Math.min(1, this.fade + dt * 1.6); if (this.fade === 1) this.prev = null; }
    this.planetA = Math.min(1, this.planetA + dt * .8); const v = 1 + this.flow + this.warp * 26; for (const l of layers) l.y = (l.y + l.sp * v * dt) % this.h;
    for (let i = this.P.length - 1; i >= 0; i--) {
      const p = this.P[i]; p.t += dt; if (p.t < 0) continue;
      if (p.k === 6) {
        const [tx, ty] = p.target(), dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy) || 1, pull = 900 + p.t * 5200, dm = Math.exp(-dt * (2 + p.t * 7));
        p.vx = p.vx * dm + dx / d * pull * dt; p.vy = p.vy * dm + dy / d * pull * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.t > .22 && (d < 26 || p.t > 1.3)) { this.P.splice(i, 1); p.done && p.done(p); } continue;
      }
      if (p.t >= p.life) { this.P.splice(i, 1); continue; }
      if (p.drag) { const f = Math.exp(-dt * p.drag); p.vx *= f; p.vy *= f; } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.vr) p.rot += p.vr * dt;
    }
    for (let i = this.comets.length - 1; i >= 0; i--) { const c = this.comets[i]; c.u += dt * c.sp * 1.25; if (c.u > 1.35) this.comets.splice(i, 1); }
    for (let i = this.pulses.length - 1; i >= 0; i--) { const c = this.pulses[i]; c.t += dt; if (c.t > c.life) this.pulses.splice(i, 1); }
  };

  W.back = function (g, px = 0) {
    const w = this.w, h = this.h, m = 14; g.imageSmoothingEnabled = true;
    if (this.prev) g.drawImage(this.prev, -m - px * 6, -m, w + m * 2, h + m * 2);
    if (this.sky) { g.globalAlpha = this.fade; g.drawImage(this.sky, -m - px * 6, -m, w + m * 2, h + m * 2); g.globalAlpha = 1; }
    if (this.warp > .04) {   // the stars become streaks (one cached gradient sprite, stretched)
      g.save(); g.globalCompositeOperation = 'lighter'; const n = 46 * this.q | 0, im = streak();
      for (let i = 0; i < n; i++) { const x = (i * 97.3 % 1000) / 1000 * w, sp = .5 + (i * 37 % 10) / 10, L = h * .26 * sp * this.warp, y = ((i * 211.7 + this.t * 2600 * sp) % (h + L * 2)) - L, lw = 1 + sp * 1.7; g.globalAlpha = .55 * this.warp; g.drawImage(im, x - lw / 2, y - L, lw, L); }
      g.restore();
    }
    g.save(); g.globalAlpha = 1 - this.warp * .7; layers.forEach((l, i) => { if (i === 0 && this.q <= .6) return; const x = -px * (4 + i * 7), yy = l.y % h; if (yy > 0) g.drawImage(l.c, 0, h - yy, w, yy, x, 0, w, yy); if (yy < h) g.drawImage(l.c, 0, 0, w, h - yy, x, yy, w, h - yy); }); g.restore();
    if (this.planet && A.sprites[this.planet]) {
      const s = Math.min(w, h) * (w > h ? .62 : .78), x = w * this.planetX - px * 10, y = h * (w > h ? .7 : .6) + Math.sin(this.t * .25) * 6; g.save(); g.globalAlpha = .62 * this.planetA * (1 - this.warp); g.translate(x, y + this.warp * h * .5); g.rotate(-.12 + Math.sin(this.t * .1) * .05); g.drawImage(A.sprites[this.planet], -s / 2, -s / 2, s, s); g.restore();
    }
  };

  let streakIm = null;
  function streak() { if (streakIm) return streakIm; const c = canvas(8, 256), g = c.getContext('2d'), q = g.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, 'rgba(120,220,255,0)'); q.addColorStop(1, 'rgba(215,245,255,1)'); g.fillStyle = q; g.fillRect(0, 0, 8, 256); return streakIm = c; }
  const FEATH = () => A.sprites.feather;
  W.front = function (g) {
    for (const p of this.P) {
      if (p.t < 0) continue; const f = 1 - p.t / p.life;
      switch (p.k) {
        case 0: { g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, f * 1.6); const r = p.r * (.4 + f * .8); g.drawImage(glow(p.col), p.x - r, p.y - r, r * 2, r * 2); g.globalCompositeOperation = 'source-over'; break; }
        case 1: if (!FEATH()) break; g.save(); g.globalAlpha = Math.min(1, f * 2.4); g.translate(p.x + Math.sin(p.t * 5 + p.ph) * 9, p.y); g.rotate(p.rot); g.scale(p.r, p.r); g.drawImage(FEATH(), -32, -20, 64, 40); g.restore(); break;
        case 2: g.save(); g.globalAlpha = Math.min(1, f * 3); g.translate(p.x, p.y); g.rotate(p.rot); g.scale(1, Math.cos(p.t * 11 + p.rot)); g.beginPath(); g.moveTo(-p.r * p.p[0], -p.r * p.p[1]); g.lineTo(p.r * p.p[2], -p.r * .6); g.lineTo(p.r * .7, p.r * p.p[3]); g.lineTo(-p.r * .8, p.r * .5); g.closePath(); g.fillStyle = p.c; g.fill(); g.strokeStyle = '#2b3a5c'; g.lineWidth = 2; g.lineJoin = 'round'; g.stroke(); g.restore(); break;
        case 3: { const e = 1 - Math.pow(f, 3); g.globalCompositeOperation = 'lighter'; g.globalAlpha = f; g.strokeStyle = p.col; g.lineWidth = p.lw * f + .5; g.beginPath(); g.arc(p.x, p.y, p.r * e, 0, TAU); g.stroke(); g.globalCompositeOperation = 'source-over'; break; }
        case 4: { g.globalCompositeOperation = 'lighter'; g.globalAlpha = f; const r = p.r * (1.3 - f * .3); g.drawImage(glow(p.col), p.x - r, p.y - r, r * 2, r * 2); g.globalCompositeOperation = 'source-over'; break; }
        case 5: { const a = Math.min(1, p.t * 9), s = p.r * (1.35 - .35 * a); g.globalAlpha = Math.min(1, f * 2.6); g.font = `900 ${s}px Rubik, "Segoe UI", Tahoma, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = 'rgba(18,10,52,.92)'; g.lineWidth = s * .3; g.direction = /[\u0600-\u06FF]/.test(p.s) ? 'rtl' : 'ltr'; g.strokeText(p.s, p.x, p.y); g.fillStyle = p.col; g.fillText(p.s, p.x, p.y); break; }
        case 6: if (!A.sprites.orb) break; g.save(); g.translate(p.x, p.y); g.scale(p.r, p.r); g.drawImage(A.sprites.orb, -32, -32, 64, 64); g.restore(); break;
      }
      g.globalAlpha = 1;
    }
  };

  /* ---------- the light around the screen ---------- */
  // u: 0 at the bottom centre, 1 at the top centre; m mirrors to the other side
  function rim(u, m) {
    const w = W.w, h = W.h, half = w / 2, L = half + h + half, d = clamp(u, 0, 1) * L, s = m ? -1 : 1; let x, y;
    if (d < half) { x = half + d * s; y = h - 3; } else if (d < half + h) { x = s > 0 ? w - 3 : 3; y = h - (d - half); } else { x = s > 0 ? w - (d - half - h) : d - half - h; y = 3; } return [x, y];
  }
  W.rim = rim;
  W.edge = function (g) {
    const w = this.w, h = this.h; g.save(); g.globalCompositeOperation = 'lighter';
    if (this.danger > .01) { const b = .55 + .45 * Math.sin(this.t * lerp(5, 11, this.danger)); g.globalAlpha = clamp(this.danger * (.35 + .65 * b), 0, 1); g.drawImage(edgeFrame('#ff2f4f'), 0, 0, w, h); }
    for (const p of this.pulses) { const f = 1 - p.t / p.life; g.globalAlpha = p.a * f * f; g.drawImage(edgeFrame(p.col), 0, 0, w, h); }
    if (this.fever > .01) {
      g.globalAlpha = this.fever * (.34 + .1 * Math.sin(this.t * 7)); g.drawImage(edgeFrame('#ffb52e'), 0, 0, w, h); const n = Math.max(8, 24 * this.q | 0);
      for (let i = 0; i < n; i++) { const u = ((i / n) + this.t * .16) % 1, r = 13 + 5 * Math.sin(this.t * 12 + i * 2.1); g.globalAlpha = this.fever * (.55 + .45 * Math.sin(this.t * 9 + i * 1.7)); for (const m of [0, 1]) { const [x, y] = rim(u, m); g.drawImage(glow(i % 2 ? '#ffd24a' : '#4fe6f0'), x - r, y - r, r * 2, r * 2); } }
    }
    const cn = Math.max(10, 26 * this.q | 0); for (const c of this.comets) for (let i = 0; i < cn; i++) { const u = c.u - i * .013 * (26 / cn); if (u < 0 || u > 1) continue; const [x, y] = rim(u, c.m), f = 1 - i / cn, r = 34 * f + 5; g.globalAlpha = f * f; g.drawImage(glow(c.col), x - r, y - r, r * 2, r * 2); }
    g.restore();
  };
  Object.assign(W, { glow, paint: paintSky, SKY, rnd, clamp, lerp, hexA }); window.WORLD = W;
})();
