/* AtharShoot — the achievement card: one picture to drop in the comments of the post. */
(function () {
  'use strict';
  const W = window.WORLD, D = window.DUCKS, A = window.ART, TAU = Math.PI * 2;
  const F = (px, w = 900) => `${w} ${px}px Rubik, "Segoe UI", Tahoma, sans-serif`;
  function img(svg) { return new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')); }); }
  function txt(g, s, x, y, px, col, o = {}) { g.font = F(px, o.w || 900); g.textAlign = o.al || 'center'; g.textBaseline = 'middle'; g.direction = o.dir || 'rtl'; g.lineJoin = 'round'; if (o.st !== 0) { g.strokeStyle = o.stc || '#120c33'; g.lineWidth = o.st || px * .26; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); }
  function box(g, x, y, w, h, r, fill, st, lw) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); g.fillStyle = fill; g.fill(); if (st) { g.strokeStyle = st; g.lineWidth = lw; g.stroke(); } }
  async function card(m) {
    const w = 1080, h = 1350, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(W.paint(m.sky || 'menu', w, h), 0, 0, w, h);
    for (let i = 0; i < 150; i++) { const x = (i * 397.3) % w, y = (i * 611.7) % h, r = 1 + (i % 5) * .6; g.globalAlpha = .3 + (i % 7) / 10; g.fillStyle = ['#fff', '#bfeaff', '#ffe3b0'][i % 3]; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } g.globalAlpha = 1;
    const L = await img(A.logo()); g.drawImage(L, w / 2 - 270, 34, 540, 540 * 300 / 470);
    let px = 82; g.font = F(px); while (g.measureText(m.rank).width > w - 120 && px > 40) { px -= 4; g.font = F(px); } txt(g, m.rank, w / 2, 452, px, '#ffd24a');
    txt(g, m.score.toLocaleString('en-US'), w / 2, 590, 176, '#ffffff', { st: 38, dir: 'ltr' }); txt(g, m.isBest ? 'رقم شخصي جديد' : 'نقطة', w / 2, 704, 40, m.isBest ? '#c8f56a' : '#c9d4ff', { w: 800 });
    const S = [[m.first + '/' + m.n, 'من أول طلقة'], [String(m.streak), 'أطول سلسلة'], [m.acc + '%', 'الدقة']]; S.forEach((s, i) => { const x = 90 + (2 - i) * 306; box(g, x, 758, 288, 148, 34, 'rgba(20,13,60,.86)', '#120c33', 7); txt(g, s[0], x + 144, 816, 66, '#fff', { st: 0, dir: 'ltr' }); txt(g, s[1], x + 144, 874, 31, '#c9d4ff', { w: 700, st: 0 }); });
    const n = m.keys.length, s = n > 3 ? 104 : 124; m.keys.forEach((k, i) => { const x = w / 2 + (i - (n - 1) / 2) * (s + 20), im = A.sprites['planet_' + k]; g.drawImage(im, x - s / 2, 926, s, s); });
    // the gang runs, the syringe and Dr. Athar stay
    for (const [x, y, r, k, hat, md] of [[150, 1132, -.24, .78, 'mirror', 'panic'], [352, 1088, .16, .62, 'cap', 'dizzy'], [930, 1118, .22, .8, 'grad', 'panic']]) { g.save(); g.translate(x, y); g.rotate(r); g.scale(k, k); D.figure(g, { kind: 'gang', bare: true, hat, mood: md, wing: .5, lx: 0, ly: .4 }); g.restore(); }
    window.GAME.drawShip(g, w / 2 + 4, 1128, .82, .86, { tilt: .05, gold: true }); g.save(); g.translate(738, 1106); g.scale(.9, .9); D.figure(g, { kind: 'doc', mood: 'happy', wing: .3, point: -.9, flame: .7 }); g.restore();
    box(g, 60, 1254, w - 120, 74, 30, 'rgba(18,12,51,.88)'); const fp = await img(`<svg viewBox="${window.FINGERPRINT.box.join(' ')}" width="90" height="100">${A.fpMark(130, 129.85, 118, '#ffd24a')}</svg>`); g.drawImage(fp, w - 142, 1260, 56, 62); txt(g, m.mode + ' · ' + m.subj, w - 158, 1292, 30, '#dfe4ff', { w: 700, st: 0, al: 'right' }); txt(g, 't.me/Athar_MD', 94, 1292, 34, '#8ff3ff', { w: 800, st: 0, al: 'left', dir: 'ltr' });
    return c;
  }
  const text = m => `AtharShoot 🦆💉\n${m.rank}\n${m.score.toLocaleString('en-US')} نقطة${m.isBest ? ' (رقمي الأعلى)' : ''}\nمن أول طلقة: ${m.first} من ${m.n} (${m.acc}%)\nأطول سلسلة: ${m.streak}\n${m.mode} · ${m.subj}\nt.me/Athar_MD`;
  window.SHARE = { card, text };
})();
