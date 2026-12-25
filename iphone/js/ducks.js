/* AtharShoot — duck rigs. An option IS a duck: its coat carries the text and the body
   swells with every dose until the coat pops. */
(function () {
  'use strict';
  const A = window.ART, TAU = Math.PI * 2;
  const D = (g, n) => A.draw(g, n);
  const NAVY = '#2b3a5c', BROWN = '#5b2a08';
  const HATS = ['mirror', 'cap', 'glasses', 'grad', 'bow'];

  /* ---------- the head: art units, origin at the middle of the face ---------- */
  function pupils(g, lx, ly, r, iris) {
    for (const x of [98, 142]) {
      const px = x + lx * 7, py = 74 + ly * 9;
      if (iris) { g.fillStyle = iris; g.beginPath(); g.ellipse(px, py, r * 1.28, r * 1.55, 0, 0, TAU); g.fill(); }
      g.fillStyle = '#1c1030'; g.beginPath(); g.ellipse(px, py, r, r * 1.24, 0, 0, TAU); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(px - r * .35, py - r * .5, r * .4, 0, TAU); g.arc(px + r * .38, py + r * .5, r * .2, 0, TAU); g.fill();
    }
  }
  function lidsShut(g, fill, line, up = 0) {
    g.fillStyle = fill; g.strokeStyle = line; g.lineWidth = 4.5;
    for (const x of [98, 142]) { g.beginPath(); g.ellipse(x, 72, 20, 25, 0, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x - 18, 80 - up); g.quadraticCurveTo(x, 90 - up, x + 18, 80 - up); g.stroke(); }
  }
  function head(g, o) {
    const m = o.mood || 'smug', k = o.kind || 'gang', lx = o.lx || 0, ly = o.ly == null ? .3 : o.ly;
    g.save(); g.translate(-120, -77);
    if (k === 'doc') {
      D(g, 'doc_head'); D(g, 'doc_beard');
      if (m === 'happy') D(g, 'doc_eyes_happy');
      else { if (o.blink) lidsShut(g, '#e6f0fd', '#1c3557', 9); else { D(g, 'duck_eyes'); pupils(g, lx, ly, 9.5, '#23b0bf'); } D(g, 'doc_brow'); }
      D(g, o.talk ? 'doc_beak_open' : 'doc_beak_shut');
    } else if (k === 'boss') {
      D(g, 'boss_head');
      if (m === 'laugh') D(g, 'boss_eyes_laugh');
      else if (m === 'dizzy') D(g, 'duck_eyes_x');
      else if (o.blink) lidsShut(g, '#2fae82', '#07322f');
      else { D(g, 'duck_eyes'); pupils(g, lx, ly, m === 'panic' ? 5.5 : 10); D(g, m === 'smug' ? 'boss_lid_smug' : 'boss_lid_worry'); }
      D(g, 'boss_monocle'); D(g, m === 'smug' && !o.talk ? 'boss_beak_shut' : 'boss_beak_wide'); D(g, 'boss_hat');
    } else {
      D(g, 'duck_head');
      if (m === 'dizzy') D(g, 'duck_eyes_x');
      else if (m === 'laugh') D(g, 'duck_eyes_laugh');
      else if (o.blink) lidsShut(g, '#fcc53c', BROWN);
      else { D(g, 'duck_eyes'); pupils(g, lx, ly, m === 'panic' ? 5.5 : 10.5); if (m === 'smug') D(g, 'duck_lid_smug'); else if (m !== 'calm') D(g, 'duck_lid_worry'); }
      if (o.hat === 'glasses') D(g, 'hat_glasses');
      D(g, m === 'panic' || m === 'laugh' ? 'duck_beak_wide' : m === 'worry' || m === 'dizzy' || o.talk ? 'duck_beak_open' : 'duck_beak_shut');
      if (o.hat && o.hat !== 'glasses') D(g, 'hat_' + o.hat);
    }
    g.restore();
  }

  /* ---------- a whole figure seen from the front: art units, origin at the centre ---------- */
  function figure(g, o) {
    const k = o.kind || 'gang', W = k === 'gang' ? 'duck_wing' : k + '_wing';
    g.save(); g.translate(-120, -130);
    if (k === 'doc') {
      for (const x of [49, 191]) { const f = 26 + Math.round((o.flame || 0) * 4) / 4 * 16; g.fillStyle = docFlame(g, f); g.beginPath(); g.moveTo(x - 11, 204); g.quadraticCurveTo(x, 204 + f * 1.7, x + 11, 204); g.fill(); }
      D(g, 'doc_pack');
    }
    for (const s of [1, -1]) {
      g.save(); if (s < 0) { g.translate(240, 0); g.scale(-1, 1); }
      g.translate(78, 150); g.rotate(s < 0 && o.point != null ? o.point : (o.wing || 0)); g.translate(-78, -150); D(g, W);
      if (k === 'boss' && s > 0) { g.save(); g.translate(8, 150); g.rotate(-(o.wing || 0) * .8); g.scale(.62, .62); D(g, 'flask'); g.restore(); }
      g.restore();
    }
    D(g, k === 'gang' ? (o.bare ? 'duck_bare' : 'duck_body') : k + '_body');
    g.translate(120, 77); g.translate(0, 45); g.rotate(o.tilt || 0); g.translate(0, -45); g.translate(0, -(o.bob || 0)); head(g, o);
    g.restore();
  }

  const flames = new Map();
  function docFlame(g, f) { let q = flames.get(f); if (!q) { q = g.createLinearGradient(0, 204, 0, 204 + f); q.addColorStop(0, '#fff'); q.addColorStop(.3, '#8ff3ff'); q.addColorStop(1, 'rgba(60,170,255,0)'); flames.set(f, q); } return q; }
  /* ---------- option bodies: css px, origin at the middle, head on +x ---------- */
  const grads = new Map();
  function cached(key, make) { let q = grads.get(key); if (!q) { if (grads.size > 240) grads.clear(); q = make(); grads.set(key, q); } return q; }
  const r1 = v => Math.round(v * 2) / 2;
  function yellow(g, y0, y1) { return cached('y' + r1(y0) + ',' + r1(y1), () => { const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, '#fff2a0'); q.addColorStop(.45, '#ffd248'); q.addColorStop(1, '#ee9a1f'); return q; }); }
  let GOLD = false;                              // the duck that carries the answer in the learning moment
  function coatFill(g, y0, y1) { return cached((GOLD ? 'G' : 'c') + r1(y0) + ',' + r1(y1), () => { const q = g.createLinearGradient(0, y0, 0, y1); if (GOLD) { q.addColorStop(0, '#fffbe0'); q.addColorStop(.5, '#ffe58a'); q.addColorStop(1, '#f7ae2e'); } else { q.addColorStop(0, '#ffffff'); q.addColorStop(.6, '#f7faff'); q.addColorStop(.8, '#e3ebfa'); q.addColorStop(1, '#b4c6e8'); } return q; }); }
  function loafPath(g, w, h, k) {
    const a = w / 2, b = h / 2, s = Math.min(w * .34, 58), up = k * (18 + h * .34), dn = k * (14 + h * .26), e = k * 5;
    g.beginPath(); g.moveTo(-a + 4 - e, 0);
    g.bezierCurveTo(-a + 4 - e, -b * .86 - up * .4, -a + s * .5, -b - up * .72, -a + s, -b + 1 - up * .86);
    g.quadraticCurveTo(0, -b + 4 * (1 - k) - up * 1.22, a - s, -b - up * .86);
    g.bezierCurveTo(a - s * .35, -b - up * .72, a + 2 + e, -b * .8 - up * .4, a + 2 + e, 0);
    g.bezierCurveTo(a + 2 + e, b * .84 + dn * .4, a - s * .4, b + dn * .86, a - s, b + dn * .9);
    g.quadraticCurveTo(0, b + 4 + dn * 1.18, -a + s, b + dn * .9);
    g.bezierCurveTo(-a + s * .4, b + dn * .86, -a + 4 - e, b * .86 + dn * .4, -a + 4 - e, 0); g.closePath();
  }
  function heat(g, w, h, k) {
    if (k <= 0) return; const kk = Math.round(k * 10) / 10;
    g.fillStyle = cached('h' + r1(w) + ',' + r1(h) + ',' + kk, () => { const r = g.createRadialGradient(0, 0, Math.min(w, h) * .3, 0, 0, w * .56); r.addColorStop(0, 'rgba(255,170,60,0)'); r.addColorStop(.62, `rgba(255,150,50,${.16 * kk})`); r.addColorStop(1, `rgba(255,70,60,${.62 * kk})`); return r; });
    g.fillRect(-w, -h * 2, w * 2, h * 4);
  }
  function badge(g, x, y, r, letter, flip) {
    const q = cached('b' + r1(x) + ',' + r1(y) + ',' + r1(r), () => { const q = g.createRadialGradient(x - r * .3, y - r * .4, 1, x, y, r); q.addColorStop(0, '#fff'); q.addColorStop(.7, '#e3edf7'); q.addColorStop(1, '#9fb4cc'); return q; });
    g.fillStyle = q; g.strokeStyle = '#0d3b4b'; g.lineWidth = r * .26; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke();
    g.save(); g.translate(x, y); if (flip) g.scale(-1, 1); g.fillStyle = '#0e4a5e'; g.font = `800 ${r * 1.28}px Rubik, system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'ltr'; g.fillText(letter, 0, r * .1); g.restore();
  }
  function loaf(g, w, h, k, letter, flip, lw) {
    const a = w / 2, b = h / 2, dn = k * (14 + h * .26), up = k * (18 + h * .34);
    g.lineJoin = 'round'; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-a + 26, 12); g.bezierCurveTo(-a + 4, 13, -a - 15, 0, -a - 17, -13); g.bezierCurveTo(-a - 9, -11, -a - 2, -10, -a + 3, -8);
    g.bezierCurveTo(-a - 4, -17, -a - 6, -25, -a - 3, -33); g.bezierCurveTo(-a + 9, -28, -a + 18, -20, -a + 28, -11); g.closePath();
    g.fillStyle = yellow(g, -33, 13); g.fill(); g.strokeStyle = BROWN; g.lineWidth = lw; g.stroke();
    g.beginPath(); g.moveTo(-a - 9, -7); g.quadraticCurveTo(-a, 0, -a + 8, 1); g.moveTo(-a + 2, -25); g.quadraticCurveTo(-a + 6, -17, -a + 14, -12); g.strokeStyle = '#c9760f'; g.lineWidth = lw * .75; g.stroke();
    loafPath(g, w, h, k); g.fillStyle = coatFill(g, -b - up, b + dn); g.fill();
    g.save(); g.clip(); heat(g, w, h, k);
    g.beginPath(); g.moveTo(a - 26, -b - up - 8); g.bezierCurveTo(a - 38, -b * .2, a - 38, b * .5, a - 24, b + dn + 10); g.lineTo(a + 20, b + dn + 10); g.lineTo(a + 20, -b - up - 8); g.closePath(); g.fillStyle = yellow(g, -b, b + dn); g.fill();
    g.strokeStyle = NAVY; g.lineWidth = lw * .9; g.stroke();
    g.beginPath(); g.moveTo(-a + 20, -b - up - 8); g.bezierCurveTo(-a + 13, -b * .4, -a + 13, b * .4, -a + 21, b + dn + 10); g.lineTo(-a - 30, b + dn + 10); g.lineTo(-a - 30, -b - up - 8); g.closePath(); g.fillStyle = yellow(g, -b, b + dn); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-a + 26, -b * .62 - up * .6); g.bezierCurveTo(-a + 20, -b * .2, -a + 20, b * .2, -a + 27, b * .66 + dn * .6); g.strokeStyle = '#a9bbdd'; g.lineWidth = lw * .6; g.setLineDash([3, 4]); g.stroke(); g.setLineDash([]);
    g.restore();
    g.beginPath(); g.moveTo(a - 36, -b * .5); g.bezierCurveTo(a - 47, b * .1, a - 44, b * .7 + dn * .5, a - 30, b - 3 + dn * .8); g.strokeStyle = '#0d3b4b'; g.lineWidth = lw * 2.2; g.stroke(); g.strokeStyle = '#1fb0c4'; g.lineWidth = lw * 1.1; g.stroke();
    loafPath(g, w, h, k); g.strokeStyle = NAVY; g.lineWidth = lw; g.stroke();
  }
  function roundPath(g, w, h, k) {
    const a = w / 2 + k * w * .07, b = h / 2, up = k * h * .16, dn = k * h * .15;
    g.beginPath(); g.moveTo(0, -b - up); g.bezierCurveTo(-a * .66, -b - up, -a, -b * .5, -a, b * .14); g.bezierCurveTo(-a, b * .84 + dn, -a * .62, b + dn, 0, b + dn);
    g.bezierCurveTo(a * .62, b + dn, a, b * .84 + dn, a, b * .14); g.bezierCurveTo(a, -b * .5, a * .66, -b - up, 0, -b - up); g.closePath();
  }
  function round(g, w, h, k, letter, flip, lw) {
    const b = h / 2, up = k * h * .16, dn = k * h * .15; g.lineJoin = 'round'; g.lineCap = 'round';
    roundPath(g, w, h, k); g.fillStyle = coatFill(g, -b - up, b + dn); g.fill();
    g.save(); g.clip(); heat(g, w, h, k);
    g.beginPath(); g.moveTo(-30, -b - up - 4); g.lineTo(0, -b + 22 - up); g.lineTo(30, -b - up - 4); g.closePath(); g.fillStyle = yellow(g, -b, -b + 24); g.fill(); g.strokeStyle = NAVY; g.lineWidth = lw * .9; g.stroke();
    g.restore();
    g.beginPath(); g.moveTo(-36, -b - up + 2); g.bezierCurveTo(-w * .4, -b * .7, -w * .47, b * .1, -w * .36, b * .62 + dn); g.moveTo(36, -b - up + 2); g.bezierCurveTo(w * .28, -b * .84, w * .36, -b * .62, w * .4, -b * .34);
    g.strokeStyle = '#0d3b4b'; g.lineWidth = lw * 2.4; g.stroke(); g.strokeStyle = '#1fb0c4'; g.lineWidth = lw * 1.2; g.stroke();
    roundPath(g, w, h, k); g.strokeStyle = NAVY; g.lineWidth = lw; g.stroke();
    badge(g, 0, b + dn + 1, 13, letter, flip);     // hangs between the feet, clear of the text
  }

  /* ---------- option duck: geometry, text and sprites ---------- */
  function wrap(g, txt, max) {
    const words = txt.split(/\s+/), lines = []; let cur = '';
    for (const wd of words) { const t = cur ? cur + ' ' + wd : wd; if (cur && g.measureText(t).width > max) { lines.push(cur); cur = wd; } else cur = t; }
    if (cur) lines.push(cur); return lines;
  }
  const meter = document.createElement('canvas').getContext('2d');
  const FONT = (px, w = 700) => `${w} ${px}px Rubik, "Segoe UI", Tahoma, sans-serif`;
  // Finds the largest type that fits; returns geometry in css px.
  const fitCache = new Map();
  function fit(txt, form, u, maxW, maxLines) {
    const ck = form + '|' + u.toFixed(3) + '|' + Math.round(maxW) + '|' + maxLines + '|' + txt, hit = fitCache.get(ck); if (hit) return hit;
    const out = fitRaw(txt, form, u, maxW, maxLines); if (fitCache.size > 600) fitCache.clear(); fitCache.set(ck, out); return out;
  }
  function fitRaw(txt, form, u, maxW, maxLines) {
    const rtl = /[\u0600-\u06FF]/.test(txt), sizes = form === 'round' ? [21, 20, 19, 18, 17, 16, 15, 14, 13] : [17, 16, 15, 14, 13]; let best = null;
    const MIN = 13.8; let was = 0;                // the body may shrink on a small phone, the words may not
    for (const f of sizes) {
      const px = Math.max(MIN, f * u), end = f === sizes[sizes.length - 1] || px === MIN; if (px === was) continue; was = px; meter.font = FONT(px); meter.direction = rtl ? 'rtl' : 'ltr';
      const side = form === 'round' ? 44 * u : 76 * u, lines = wrap(meter, txt, maxW - side);
      const tw = Math.max(...lines.map(l => meter.measureText(l).width));
      best = { px, lines, tw, rtl, lh: px * (px < 16 ? 1.27 : 1.32) };
      if (tw <= maxW - side + 1 && lines.length <= (end ? 5 : maxLines)) break; if (end) break;
    }
    return best;
  }
  function makeText(t, dpr) {
    const w = Math.ceil(t.tw + 8), h = Math.ceil(t.lines.length * t.lh + 6), c = document.createElement('canvas'); c.width = w * dpr; c.height = h * dpr;
    const g = c.getContext('2d'); g.scale(dpr, dpr); g.font = FONT(t.px); g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = t.rtl ? 'rtl' : 'ltr';
    g.lineJoin = 'round'; g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 3.4; const y0 = h / 2 - (t.lines.length - 1) * t.lh / 2;
    const way = l => { g.direction = t.rtl && !(/[A-Za-z]/.test(l) && !/[\u0600-\u06FF]/.test(l)) ? 'rtl' : 'ltr'; };      // a line of pure Latin keeps its brackets the Latin way
    t.lines.forEach((l, i) => { way(l); g.strokeText(l, w / 2, y0 + i * t.lh); }); g.fillStyle = '#14203c'; t.lines.forEach((l, i) => { way(l); g.fillText(l, w / 2, y0 + i * t.lh); });
    return { c, w, h };
  }
  function make(txt, letter, i, form, u, maxW, maxLines, dpr) {
    const t = fit(txt, form, u, maxW, maxLines), text = makeText(t, dpr);
    const w = form === 'round' ? Math.max(maxW * .86, Math.min(maxW, t.tw + 48 * u)) : Math.min(maxW, Math.max(156 * u, t.tw + 77 * u));
    const h = form === 'round' ? Math.max(92 * u, t.lines.length * t.lh + 52 * u) : Math.max(42 * u, t.lines.length * t.lh + 18 * u);
    const d = { txt, letter, i, form, u, w, h, text, fpx: t.px, dir: i % 2 ? -1 : 1, hat: HATS[i % 5], inf: 0, mood: 'smug', ph: Math.random() * TAU, lx: 0, ly: .4, tilt: 0, sq: 0, alpha: 1, x: 0, y: 0, blinkAt: 1 + Math.random() * 4, headK: (form === 'round' ? .66 : .4) * u };
    d.body = document.createElement('canvas'); const px = 26 * u, W = w + px * 2, H = h + 40 * u + 22 * u; d.bw = W; d.bh = H; d.by = 40 * u;
    d.body.width = Math.ceil(W * dpr); d.body.height = Math.ceil(H * dpr);
    const g = d.body.getContext('2d'); g.scale(dpr, dpr); g.translate(W / 2, 40 * u + h / 2); g.scale(u, u); (form === 'round' ? round : loaf)(g, w / u, h / u, 0, letter, d.dir < 0 && form === 'loaf', 2.5);
    return d;
  }
  /* time in seconds; the duck's own transform is applied here */
  function draw(g, d, t) {
    const u = d.u, k = Math.max(0, Math.min(1, d.inf || 0)), form = d.form, dir = form === 'loaf' ? d.dir : 1, flap = Math.sin(t * (9 + k * 14) + d.ph);
    g.save(); g.globalAlpha *= d.alpha; g.translate(d.x, d.y + Math.sin(t * 2.1 + d.ph) * 2 * u); g.rotate(d.tilt); g.scale((1 + d.sq * .5) * (d.sc || 1), (1 - d.sq * .5) * (d.sc || 1));
    // far side: feet and wings
    g.save(); g.scale(dir, 1);
    const fk = .36 * u, hb = d.h / 2 + k * (form === 'round' ? d.h * .15 : 14 * u);
    for (const s of [-1, 1]) {
      g.save(); g.translate((form === 'round' ? s * 31 * u : (s * .13 - .04) * d.w), hb - 1 * u); g.rotate(Math.sin(t * 8 + d.ph + s) * .3 + s * k * .5); g.scale(u * 1.05, u * 1.05);
      g.beginPath(); g.moveTo(-4, -4); g.quadraticCurveTo(-11, 8, -9, 11); g.lineTo(-3, 9); g.lineTo(1, 12); g.lineTo(5, 9); g.lineTo(10, 10); g.quadraticCurveTo(9, 2, 4, -4); g.closePath(); g.fillStyle = '#ff8f24'; g.fill(); g.strokeStyle = BROWN; g.lineWidth = 2.3; g.lineJoin = 'round'; g.stroke(); g.restore();
    }
    if (form === 'loaf') { g.save(); g.translate(-d.w / 2 + 58 * u, -d.h / 2 - k * 22 * u + 7 * u); g.rotate(1.02 + flap * .55); g.scale(fk, fk); g.translate(-82, -152); D(g, 'duck_wing'); g.restore(); }
    else for (const s of [1, -1]) { g.save(); g.scale(s, 1); g.translate(-d.w * (.44 + k * .06), -d.h * .16); g.rotate(.12 + flap * .42); g.scale(.62 * u, .62 * u); g.translate(-82, -152); D(g, 'duck_wing'); g.restore(); }
    // body
    GOLD = !!d.gold; if (k < .02 && !d.gold) g.drawImage(d.body, -d.bw / 2, -d.h / 2 - d.by, d.bw, d.bh);
    else { g.save(); g.scale(u, u); (form === 'round' ? round : loaf)(g, d.w / u, d.h / u, k, d.letter, dir < 0, 2.5); g.restore(); } GOLD = false;
    // head
    const hs = d.headK * (1 + k * .24);
    if (form === 'loaf') g.translate(d.w / 2 - 13 * u, -d.h / 2 + (11 + Math.min(18, (d.h / u - 42) * .22)) * u - k * 17 * u); else g.translate(0, -d.h / 2 - (25 + k * 27) * u);
    g.rotate((d.headTilt || 0) + Math.sin(t * 1.7 + d.ph) * .05); g.scale(hs * (1 + k * .08), hs); head(g, { mood: d.mood, hat: d.hat, lx: d.lx * dir, ly: d.ly, blink: d.blink, talk: d.talk }); g.restore();
    if (form === 'loaf') { g.save(); g.scale(dir, 1); g.scale(u, u); const H = d.h / u; badge(g, d.w / u / 2 - 27, H / 2 - 1 + k * (14 + H * .26) * .85, 10.5, d.letter, dir < 0); g.restore(); }
    // text stays upright and unmirrored
    const tx = form === 'loaf' ? -dir * 13.5 * u : 0, ty = form === 'loaf' ? -k * 2 * u : (9 + k * 6) * u; const ts = 1 + k * .1;
    g.drawImage(d.text.c, tx - d.text.w * ts / 2, ty - d.text.h * ts / 2, d.text.w * ts, d.text.h * ts);
    g.restore();
  }
  window.DUCKS = { HATS, fit, head, figure, make, draw, wrap, FONT, loaf, round };
})();
