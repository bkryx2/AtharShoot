/* AtharShoot — the rest of the cast: Dr. Athar, the boss, ducklings, planets, logotype. */
(function () {
  'use strict';
  const { part, lin, rad } = window.ART;
  const F = window.FINGERPRINT;
  const fpMark = (cx, cy, h, color, w = F.stroke) => {   // exact official paths, only placed and scaled
    const s = h / F.box[3];
    return `<g transform="translate(${cx} ${cy}) scale(${s}) translate(${-(F.box[0] + F.box[2] / 2)} ${-(F.box[1] + F.box[3] / 2)})" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${F.paths.map(d => `<path d="${d}"/>`).join('')}</g>`;
  };
  window.ART.fpMark = fpMark;

  const OL = '#5b2a08';
  const YEL = [[0, '#fff6b8'], [.42, '#ffdc55'], [.8, '#fbb52a'], [1, '#e8921a']];
  const HEAD = 'M62 84C58 42 88 20 120 20s62 22 58 64c-3 30-26 50-58 50S65 114 62 84z';
  const WING = 'M84 142C64 122 30 116 2 130c5 9 10 12 17 14-9 5-13 11-14 19 9 3 17 2 24-1-4 7-5 14-2 22 22 2 46-8 60-26z';

  /* ───────── what is left of a duck once its coat has popped ───────── */
  part('duck_bare', [40, 116, 160, 146],
    `<g stroke="${OL}" stroke-width="5" stroke-linejoin="round"><path d="M92 230c-4 8-14 12-20 20 6 6 14 5 20 2 4 6 14 6 18 0 2-8 0-16-2-22z" fill="url(#f)"/><path d="M148 230c4 8 14 12 20 20-6 6-14 5-20 2-4 6-14 6-18 0-2-8 0-16 2-22z" fill="url(#f)"/></g>
     <path d="M88 128C62 146 52 178 58 206c6 24 30 34 62 34s56-10 62-34c6-28-4-60-30-78z" fill="url(#y)" stroke="${OL}" stroke-width="5"/><ellipse cx="120" cy="170" rx="34" ry="28" fill="#fff4bd" opacity=".8"/>
     <path d="M56 192c40 10 88 10 128 0 2 18-2 34-10 46h-46l-8-14-8 14H66c-8-12-12-28-10-46z" fill="#fff" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/>
     <g fill="#ff4f6d">${[[80, 214], [104, 208], [136, 208], [160, 214], [84, 230], [156, 230]].map(([x, y]) => `<path transform="translate(${x} ${y})" d="M0 6C-9 0-6-7-1-5L0-4l1-1c5-2 8 5-1 11z"/>`).join('')}</g>`,
    lin('y', 80, 126, 150, 240, YEL) + lin('f', 90, 228, 110, 256, [[0, '#ffb04a'], [1, '#e8650f']]));

  /* ───────── Dr. Athar, the real doctor ───────── */
  const DO = '#1c3557', WH = [[0, '#ffffff'], [.5, '#f4f9ff'], [.85, '#cfe0f6'], [1, '#a3bce0']];
  part('doc_wing', [-6, 112, 100, 84],
    `<path d="${WING}" fill="url(#a)" stroke="${DO}" stroke-width="5" stroke-linejoin="round"/><path d="M30 145c10-1 20 1 28 5M31 163c10-1 18-3 26-8" fill="none" stroke="#8fa9cf" stroke-width="4" stroke-linecap="round"/>
     <path d="M66 126c10 4 18 10 23 18l-10 24c-5 4-10 7-16 9-4-14-4-34 3-51z" fill="url(#b)" stroke="#0b3f4c" stroke-width="5" stroke-linejoin="round"/><path d="M64 132c-4 13-4 28-2 40" fill="none" stroke="#ffd98a" stroke-width="4.500" stroke-linecap="round"/>`,
    lin('a', 20, 118, 60, 190, WH) + lin('b', 66, 126, 84, 178, [[0, '#5fe0e6'], [1, '#16889c']]));
  part('doc_pack', [22, 108, 196, 110],
    `<g stroke="#0b2c3c" stroke-width="5" stroke-linejoin="round"><path d="M34 138c0-24 30-24 30 0v52H34z" fill="url(#g)"/><path d="M176 138c0-24 30-24 30 0v52h-30z" fill="url(#g)"/><path d="M36 190h26l5 16H31zM178 190h26l5 16h-36z" fill="#1b4358"/></g><path d="M42 136v46M184 136v46" stroke="#fff3cf" stroke-width="5" stroke-linecap="round" opacity=".85"/>`,
    lin('g', 34, 0, 64, 0, [[0, '#ffe7a8'], [.5, '#f0ac3f'], [1, '#a9671b']]) );
  part('doc_body', [40, 116, 160, 146],
    `<g stroke="${OL}" stroke-width="5" stroke-linejoin="round"><path d="M92 230c-4 8-14 12-20 20 6 6 14 5 20 2 4 6 14 6 18 0 2-8 0-16-2-22z" fill="url(#f)"/><path d="M148 230c4 8 14 12 20 20-6 6-14 5-20 2-4 6-14 6-18 0-2-8 0-16 2-22z" fill="url(#f)"/></g>
     <path d="M90 124C60 142 48 180 54 212c4 20 34 28 66 28s62-8 66-28c6-32-6-70-36-88-6 12-18 18-30 18s-24-6-30-18z" fill="url(#c)" stroke="#0b3f4c" stroke-width="5" stroke-linejoin="round"/>
     <path d="M178 170c6 18 6 34 2 46-8 14-32 20-58 21 32-10 52-32 56-67z" fill="#0a5668" opacity=".4"/>
     <path d="M96 130l24 42 24-42c-6 6-14 10-24 10s-18-4-24-10z" fill="#f4f9ff" stroke="#0b3f4c" stroke-width="4.500" stroke-linejoin="round"/><path d="M91 131l29 50 29-50" fill="none" stroke="#ffd98a" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>
     <path d="M66 160c-6 16-7 34-4 48" fill="none" stroke="#b9f7f7" stroke-width="6" stroke-linecap="round" opacity=".9"/>
     <path d="M88 128c-10 20-8 38 2 54M152 128c9 14 11 28 6 42" fill="none" stroke="#7a4a0c" stroke-width="11" stroke-linecap="round"/><path d="M88 128c-10 20-8 38 2 54M152 128c9 14 11 28 6 42" fill="none" stroke="#ffc757" stroke-width="5.500" stroke-linecap="round"/>
     <circle cx="93" cy="196" r="15" fill="url(#m)" stroke="#7a4a0c" stroke-width="5"/><circle cx="93" cy="196" r="6.500" fill="#fff8e2" stroke="#c98a2e" stroke-width="2.500"/>
     <path d="M136 200h8l5-12 8 24 6-12h9" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
    lin('c', 70, 126, 170, 240, [[0, '#6fe9ec'], [.45, '#25b3c4'], [1, '#107187']]) + lin('f', 90, 228, 110, 256, [[0, '#ffc36a'], [1, '#f07f2a']]) + rad('m', 88, 190, 18, [[0, '#fff7dd'], [.5, '#ffcf6b'], [1, '#c98a2e']]));
  part('doc_head', [44, -22, 152, 162],
    `<path d="${HEAD}" fill="url(#h)" stroke="${DO}" stroke-width="5"/><path d="M176 92c-5 24-26 40-56 40-26 0-45-11-53-29 14 12 32 16 52 14 26-3 46-12 57-25z" fill="#8fa9d6" opacity=".35"/>
     <path d="M60 56C50 10 84-14 120-14s70 24 60 70c-17-13-38-18-60-18s-43 5-60 18z" fill="url(#g)" stroke="#0b3f4c" stroke-width="5" stroke-linejoin="round"/>
     <path d="M60 56c17-13 38-18 60-18s43 5 60 18l2-13c-17-13-40-19-62-19s-45 6-62 19z" fill="url(#o)" stroke="#7a4a0c" stroke-width="4" stroke-linejoin="round"/>
     <path d="M72 14c6-12 16-19 28-22" fill="none" stroke="#e2ffff" stroke-width="6" stroke-linecap="round" opacity=".85"/>${fpMark(128, 6, 27, '#fff3cf', 7)}`,
    rad('h', 116, 74, 72, WH, 98, 48) + lin('g', 70, -14, 170, 56, [[0, '#86f1f2'], [.5, '#25b3c4'], [1, '#107187']]) + lin('o', 60, 24, 180, 56, [[0, '#ffeeb8'], [.5, '#f6b94d'], [1, '#c98a2e']]));
  /* a trimmed beard and firm brows: Dr. Athar is a young man */
  part('doc_beard', [52, 78, 136, 72],
    `<path d="M62 86c2 34 26 57 58 57s56-23 58-57c-5 11-12 17-21 18-8 1-12 6-16 12-5 7-12 9-21 9s-16-2-21-9c-4-6-8-11-16-12-9-1-16-7-21-18z" fill="url(#q)" stroke="${DO}" stroke-width="5" stroke-linejoin="round"/>
     <path d="M74 112c5 9 12 15 21 19M166 112c-5 9-12 15-21 19M111 134c6 1 12 1 18 0" fill="none" stroke="#7f9ac6" stroke-width="3.500" stroke-linecap="round" opacity=".75"/>`,
    lin('q', 0, 86, 0, 143, [[0, '#5a77a8'], [.5, '#3a5385'], [1, '#253a66']]));
  const brow = '<path d="M77 53c7-11 22-15 37-8l-2 8c-12-4-23-2-31 5-4 1-6-2-4-5zM163 53c-7-11-22-15-37-8l2 8c12-4 23-2 31 5 4 1 6-2 4-5z"/>';
  part('doc_brow', [66, 26, 108, 40], `<g fill="#2b4272" stroke="${DO}" stroke-width="3" stroke-linejoin="round">${brow}</g>`);
  part('doc_eyes_happy', [66, 26, 108, 60], `<g fill="none" stroke="${DO}" stroke-width="7" stroke-linecap="round"><path d="M81 79c5-16 29-16 34 0M125 79c5-16 29-16 34 0"/></g><g fill="#2b4272" stroke="${DO}" stroke-width="3" stroke-linejoin="round" transform="translate(0 -3)">${brow}</g>`);
  const DK = lin('k', 0, 84, 0, 122, [[0, '#ffd27a'], [.45, '#ffa23c'], [1, '#ea7419']]);
  const dUp = `<path d="M83 97c4-9 20-13 37-13s33 4 37 13c2 6-3 9-9 9-7 0-12 10-28 10s-21-10-28-10c-6 0-11-3-9-9z" fill="url(#k)" stroke="${OL}" stroke-width="4.500" stroke-linejoin="round"/><path d="M96 95c5-4 13-6 24-6" fill="none" stroke="#fff0c8" stroke-width="4.500" stroke-linecap="round"/><ellipse cx="113" cy="97" rx="2.500" ry="3.500" fill="${OL}"/><ellipse cx="127" cy="97" rx="2.500" ry="3.500" fill="${OL}"/>`;
  part('doc_beak_shut', [78, 78, 84, 52], `<path d="M101 111c5 14 33 14 38 0z" fill="#e2661a" stroke="${OL}" stroke-width="4.500" stroke-linejoin="round"/>` + dUp, DK);
  part('doc_beak_open', [78, 78, 84, 66], `<path d="M96 108c-2 30 50 30 48 0z" fill="#a02a33" stroke="${OL}" stroke-width="4.500" stroke-linejoin="round"/><path d="M106 126c5-7 23-7 28 0-5 7-23 7-28 0z" fill="#ff8d98"/>` + dUp, DK);

  /* ───────── the boss: Professor Quack, a snake-oil salesman ───────── */
  const BO = '#07322f', GR = [[0, '#a8ffd0'], [.36, '#3fc994'], [.78, '#138468'], [1, '#0a5a50']];
  part('boss_wing', [-6, 112, 100, 84],
    `<path d="${WING}" fill="url(#a)" stroke="#3a2a22" stroke-width="5" stroke-linejoin="round"/><path d="M30 145c10-1 20 1 28 5M31 163c10-1 18-3 26-8" fill="none" stroke="#6d5646" stroke-width="4" stroke-linecap="round"/>
     <path d="M66 126c10 4 18 10 23 18l-10 24c-5 4-10 7-16 9-4-14-4-34 3-51z" fill="#e9e2cf" stroke="#2b3a5c" stroke-width="5" stroke-linejoin="round"/><path d="M64 134c-4 13-4 26-2 38" fill="none" stroke="#a89f86" stroke-width="4" stroke-dasharray="5 6"/>`,
    lin('a', 20, 118, 60, 190, [[0, '#d9c3a8'], [.5, '#a98a6c'], [1, '#6f5540']]));
  part('boss_body', [36, 114, 168, 148],
    `<g stroke="${OL}" stroke-width="5" stroke-linejoin="round"><path d="M92 230c-4 8-14 12-20 20 6 6 14 5 20 2 4 6 14 6 18 0 2-8 0-16-2-22z" fill="url(#f)"/><path d="M148 230c4 8 14 12 20 20-6 6-14 5-20 2-4 6-14 6-18 0-2-8 0-16 2-22z" fill="url(#f)"/></g>
     <path d="M86 126C54 144 46 178 52 208c6 24 34 34 68 34s62-10 68-34c6-30-2-64-34-82z" fill="url(#y)" stroke="#3a2a22" stroke-width="5"/>
     <path d="M88 124C56 142 42 180 50 214c3 12 12 20 24 24 10 3 22 3 30 1-6-26-5-46 2-64 3-9 7-15 14-20 7 5 11 11 14 20 7 18 8 38 2 64 8 2 20 2 30-1 12-4 21-12 24-24 8-34-6-72-38-90-6 12-18 18-32 18s-26-6-32-18z" fill="url(#c)" stroke="#2b3a5c" stroke-width="5" stroke-linejoin="round"/>
     <path d="M62 196l22-5 5 21-22 5z" fill="#c9566d" stroke="#2b3a5c" stroke-width="3.500"/><path d="M60 203l-5 1M68 191l-1-6M90 198l6-1M82 218l1 6" stroke="#2b3a5c" stroke-width="3.500" stroke-linecap="round"/><path d="M70 199l12-3M72 207l12-3" stroke="#ffc9d3" stroke-width="3"/>
     <path d="M150 170c10-3 20-2 28 3l-3 22c-8 5-18 5-26 1z" fill="#6c59c4" stroke="#2b3a5c" stroke-width="3.500"/><path d="M156 178h14M155 187h14" stroke="#d6ccff" stroke-width="3" stroke-linecap="round"/>
     <path d="M84 126c10 14 24 20 36 20s26-6 36-20l5 10c-9 14-25 22-41 22s-32-8-41-22z" fill="#fff" stroke="#3a2a22" stroke-width="4.500" stroke-linejoin="round"/>
     <g stroke="#5a0d22" stroke-width="4.500" stroke-linejoin="round"><path d="M120 156c-12-12-26-14-32-8-3 10 0 20 5 24 10 0 20-6 27-16z" fill="url(#r)"/><path d="M120 156c12-12 26-14 32-8 3 10 0 20-5 24-10 0-20-6-27-16z" fill="url(#r)"/><circle cx="120" cy="157" r="8" fill="#ff5470"/></g>
     <circle cx="120" cy="186" r="4.500" fill="#ffd25a" stroke="#7a4a0c" stroke-width="2.500"/><circle cx="121" cy="206" r="4.500" fill="#ffd25a" stroke="#7a4a0c" stroke-width="2.500"/>`,
    lin('y', 80, 126, 150, 240, [[0, '#f3e6d2'], [1, '#c7a988']]) + lin('c', 70, 126, 170, 240, [[0, '#fffdf4'], [.55, '#efe8d6'], [1, '#bdb292']]) + lin('f', 90, 228, 110, 256, [[0, '#ffb04a'], [1, '#e8650f']]) + lin('r', 90, 146, 150, 172, [[0, '#ff8094'], [.5, '#f0385a'], [1, '#a5173a']]));
  part('boss_head', [52, 10, 136, 130],
    `<path d="${HEAD}" fill="url(#h)" stroke="${BO}" stroke-width="5"/><path d="M176 92c-5 24-26 40-56 40-26 0-45-11-53-29 14 12 32 16 52 14 26-3 46-12 57-25z" fill="#053d3a" opacity=".45"/><path d="M69 76c2-22 16-37 38-43" fill="none" stroke="#e6fff0" stroke-width="7" stroke-linecap="round" opacity=".85"/><path d="M166 58c6 10 8 22 6 34" fill="none" stroke="#b79cff" stroke-width="5" stroke-linecap="round" opacity=".55"/>`,
    rad('h', 116, 74, 72, GR, 98, 46));
  part('boss_lid_smug', [66, 26, 108, 52],
    `<path d="M77 74c0-17 9-29 21-29 13 0 21 12 21 27z" fill="#2fae82" stroke="${BO}" stroke-width="4.500" stroke-linejoin="round"/><path d="M163 62c0-11-9-18-21-18-13 0-21 8-21 19z" fill="#2fae82" stroke="${BO}" stroke-width="4.500" stroke-linejoin="round"/><path d="M74 44l36 12" stroke="${BO}" stroke-width="9" stroke-linecap="round"/><path d="M128 38c10-9 26-9 38 1" fill="none" stroke="${BO}" stroke-width="9" stroke-linecap="round"/>`);
  part('boss_lid_worry', [66, 18, 108, 40], `<path d="M74 44c6-12 18-18 31-17M166 44c-6-12-18-18-31-17" fill="none" stroke="${BO}" stroke-width="9" stroke-linecap="round"/>`);
  part('boss_eyes_laugh', [70, 48, 100, 44], `<g fill="none" stroke="${BO}" stroke-width="8" stroke-linecap="round"><path d="M80 80c4-18 32-18 36 0M124 80c4-18 32-18 36 0"/></g>`);
  const QK = lin('k', 0, 82, 0, 122, [[0, '#fff1a6'], [.45, '#ffcf3f'], [1, '#d08a12']]);
  const bUp = `<path d="M78 100c2-13 21-20 42-20s40 7 42 20c3 14-12 21-28 18-6-1-10-4-14-4s-8 3-14 4c-16 3-31-4-28-18z" fill="url(#k)" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/><path d="M89 96c6-7 17-10 30-10" fill="none" stroke="#fffbe0" stroke-width="5" stroke-linecap="round"/>`;
  const stache = `<path d="M120 112c-8-10-22-10-32-2-10 8-22 10-30 2-6-8 0-18 8-15-12-6-22 6-17 18 8 18 34 18 48 8 8 6 38 6 46 0 14 10 40 10 48-8 5-12-5-24-17-18 8-3 14 7 8 15-8 8-20 6-30-2-10-8-24-8-32 2z" fill="#2c1533" stroke="#170a1c" stroke-width="3.500" stroke-linejoin="round"/><path d="M92 112c-10 8-22 10-32 6M148 112c10 8 22 10 32 6" fill="none" stroke="#8c5aa8" stroke-width="3.500" stroke-linecap="round"/>`;
  part('boss_beak_shut', [42, 74, 156, 62], `<path d="M100 114c4 13 36 13 40 0z" fill="#c07510" stroke="${OL}" stroke-width="5"/>` + bUp + stache, QK);
  part('boss_beak_wide', [42, 74, 156, 92], `<path d="M90 106c-8 58 68 58 60 0z" fill="#6d1420" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/><path d="M100 144c6-14 34-14 40 0-6 11-34 11-40 0z" fill="#ff7b86"/><path d="M113 116h14v9h-14z" fill="#ffd25a" stroke="${OL}" stroke-width="2.500"/>` + bUp + stache, QK);
  part('boss_monocle', [112, 40, 84, 116], `<circle cx="142" cy="72" r="27" fill="#bff3ff" fill-opacity=".2" stroke="#7a4a0c" stroke-width="9"/><circle cx="142" cy="72" r="27" fill="none" stroke="#ffd25a" stroke-width="4.500"/><path d="M128 60l11-11M131 70l16-16" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M169 78c14 18 16 42 8 70" fill="none" stroke="#7a4a0c" stroke-width="6" stroke-linecap="round"/><path d="M169 78c14 18 16 42 8 70" fill="none" stroke="#ffd25a" stroke-width="3" stroke-dasharray="5 4"/>`);
  part('boss_hat', [36, -96, 172, 138],
    `<path d="M76 24L64-66c-2-12 20-22 56-22s60 10 58 22l-14 90z" fill="url(#g)" stroke="#1c0c38" stroke-width="5" stroke-linejoin="round"/>
     <path d="M73-2c26 10 68 10 95 0l-4 24c-20 10-68 10-88 0z" fill="url(#b)" stroke="#1c0c38" stroke-width="4.500" stroke-linejoin="round"/>
     <path d="M44 22c-4 14 34 24 76 24s82-10 78-24c-2-7-14-9-32-7-14 6-30 8-46 8s-33-2-46-8c-18-2-28 0-30 7z" fill="url(#g)" stroke="#1c0c38" stroke-width="5" stroke-linejoin="round"/>
     <path d="M78-64l7 54" stroke="#d9c4ff" stroke-width="8" stroke-linecap="round" opacity=".75"/><path d="M54 25c10 6 24 9 40 11" fill="none" stroke="#c7acff" stroke-width="4.500" stroke-linecap="round" opacity=".8"/>
     <g transform="rotate(14 146 -42)"><path d="M126-49h40v14h-40z" fill="#ffd9b0" stroke="#7a3d10" stroke-width="3.500"/><path d="M139-62h14v40h-14z" fill="#ffd9b0" stroke="#7a3d10" stroke-width="3.500"/><path d="M141-47h10v10h-10z" fill="#ffc48c"/></g>
     <path d="M80 10c-14-16-22-36-18-58 12 12 20 30 22 54z" fill="#ff7bb0" stroke="#1c0c38" stroke-width="4" stroke-linejoin="round"/>`,
    lin('g', 64, -80, 178, 20, [[0, '#a784f5'], [.45, '#6a45c4'], [1, '#371c78']]) + lin('b', 70, 0, 170, 20, [[0, '#ffe79a'], [.5, '#ffbf3f'], [1, '#c77f12']]));
  part('flask', [0, 0, 84, 110],
    `<circle cx="42" cy="68" r="40" fill="url(#o)"/><path d="M32 18v20C14 46 8 60 8 72c0 18 14 30 34 30s34-12 34-30c0-12-6-26-24-34V18z" fill="#0d3b33" stroke="#06231f" stroke-width="5" stroke-linejoin="round"/><path d="M13 66c10-6 20 4 30 0s18-4 28 0c2 20-10 31-29 31S11 86 13 66z" fill="url(#g)"/><g fill="#eaffd0"><circle cx="30" cy="80" r="4"/><circle cx="48" cy="86" r="3"/><circle cx="54" cy="74" r="5"/><circle cx="40" cy="56" r="3"/></g><path d="M20 58c3-7 8-11 14-14" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/><path d="M29 6h26v14H29z" fill="#c98a4a" stroke="#5b2a08" stroke-width="4.500" stroke-linejoin="round"/>`,
    lin('g', 0, 62, 0, 98, [[0, '#d8ff6b'], [.5, '#6fe03a'], [1, '#1f9a3a']]) + rad('o', 42, 68, 42, [[0, '#b6ff5a', .7], [1, '#b6ff5a', 0]]));

  /* ───────── ducklings of the rest wave ───────── */
  part('chick', [0, 0, 100, 100],
    `<path d="M44 20c-6-6-8-12-6-18 7 1 11 5 13 10 2-6 6-10 13-10 1 8-2 14-8 18z" fill="#ffd24a" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/><path d="M36 88l-6 9h12zM64 88l6 9H58z" fill="#ff8f24" stroke="${OL}" stroke-width="3.500" stroke-linejoin="round"/><circle cx="50" cy="54" r="37" fill="url(#h)" stroke="${OL}" stroke-width="4.500"/><path d="M22 44c3-11 11-18 22-20" stroke="#fffbe0" stroke-width="5" fill="none" stroke-linecap="round"/>
     <g fill="#fff" stroke="${OL}" stroke-width="3"><ellipse cx="38" cy="48" rx="10" ry="12"/><ellipse cx="62" cy="48" rx="10" ry="12"/></g><g fill="#1c1030"><ellipse cx="40" cy="50" rx="5.500" ry="7"/><ellipse cx="60" cy="50" rx="5.500" ry="7"/></g><g fill="#fff"><circle cx="38" cy="47" r="2.300"/><circle cx="58" cy="47" r="2.300"/></g>
     <path d="M36 64c4-7 24-7 28 0-4 9-24 9-28 0z" fill="#ff9a30" stroke="${OL}" stroke-width="3.500" stroke-linejoin="round"/><ellipse cx="24" cy="62" rx="5" ry="3.500" fill="#ff8a5c" opacity=".7"/><ellipse cx="76" cy="62" rx="5" ry="3.500" fill="#ff8a5c" opacity=".7"/>`,
    rad('h', 48, 50, 44, YEL, 38, 34));
  part('chick_wing', [-4, 34, 32, 36], `<path d="M24 44C16 36 6 36-1 42c2 5 5 7 8 8-4 3-5 6-4 10 9 3 17-1 21-8z" fill="#ffcb45" stroke="${OL}" stroke-width="3.500" stroke-linejoin="round"/>`);

  /* ───────── six subject worlds · box 220 · centre 110 · r 80 ───────── */
  const planet = (name, base, glow, line, inner, back = '', front = '') => part('planet_' + name, [0, 0, 220, 220],
    `<circle cx="110" cy="110" r="106" fill="url(#gl)"/>${back}<circle cx="110" cy="110" r="80" fill="url(#b)"/><g clip-path="url(#cp)">${inner}</g><circle cx="110" cy="110" r="80" fill="url(#sh)"/>
     <circle cx="110" cy="110" r="80" fill="none" stroke="${line}" stroke-width="5"/><path d="M41 90A72 72 0 0 1 92 41" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".75"/><path d="M103 38.500A72 72 0 0 1 112 38" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".75"/>${front}`,
    rad('gl', 110, 110, 106, [[.7, glow, .55], [1, glow, 0]]) + rad('b', 110, 110, 92, base, 80, 74) + rad('sh', 82, 76, 122, [[.5, '#0b0a33', 0], [1, '#0b0a33', .62]]) + '<clipPath id="cp"><circle cx="110" cy="110" r="80"/></clipPath>');
  const foot = (x, y, r, s, m) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s * m} ${s})"><path d="M-9-10c4-8 16-8 19 1 2 9-3 13-4 20-1 9 0 16-7 17-8 0-10-8-9-17 0-8-3-13 1-21z"/><circle cx="-9" cy="-20" r="5.500"/><circle cx="0" cy="-23" r="4.300"/><circle cx="7.500" cy="-22" r="3.700"/><circle cx="13.500" cy="-18.500" r="3.200"/><circle cx="18" cy="-13" r="2.700"/></g>`;
  planet('ob', [[0, '#ffe3ea'], [.4, '#ff9fb8'], [.8, '#e85f8a'], [1, '#b93a6c']], '#ff8fb3', '#6d1f49',
    `<path d="M20 130c40-20 70 18 110 4s50-24 80-14v90H20z" fill="#ffc0d0" opacity=".45"/><path d="M20 60c30 12 60-12 100 0s60-10 80 0" fill="none" stroke="#fff" stroke-width="9" opacity=".25"/><g fill="#b93a6c" opacity=".85">${foot(88, 104, -14, 1.35, 1)}${foot(134, 122, 12, 1.35, -1)}</g>`,
    '', `<path d="M176 66c10-18 26-6 18 6s-22 0-10-16" fill="none" stroke="#6d1f49" stroke-width="10" stroke-linecap="round"/><path d="M176 66c10-18 26-6 18 6s-22 0-10-16" fill="none" stroke="#ffd1de" stroke-width="5" stroke-linecap="round"/><circle cx="186" cy="40" r="20" fill="#fff0c9" stroke="#6d1f49" stroke-width="5"/><path d="M186 50c-13-8-9-18-3-15l3 3 3-3c6-3 10 7-3 15z" fill="#ff5d86"/>`);
  const moon = (x, y, r, k) => `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#4a3785" stroke="#2c1a5e" stroke-width="4"/>${k === 0 ? '' : k === 1 ? `<path d="M0 ${-r + 2}a${r - 2} ${r - 2} 0 0 1 0 ${2 * r - 4}a${r * .5} ${r - 2} 0 0 0 0 ${-2 * r + 4}z" fill="#fff3cf"/>` : k === 2 ? `<path d="M0 ${-r + 2}a${r - 2} ${r - 2} 0 0 1 0 ${2 * r - 4}z" fill="#fff3cf"/>` : `<circle r="${r - 2}" fill="#fff3cf"/>`}</g>`;
  planet('gy', [[0, '#f4e9ff'], [.4, '#cba9ff'], [.8, '#9a68e6'], [1, '#6a3cb8']], '#b98cff', '#3a1b78',
    `<path d="M10 92c40 20 90-14 200 10v26c-90-22-150 14-200-6z" fill="#fff" opacity=".28"/><path d="M10 146c60 16 110-12 200 6" fill="none" stroke="#fff" stroke-width="8" opacity=".22"/><g fill="#8450d6" opacity=".5"><circle cx="80" cy="76" r="10"/><circle cx="142" cy="150" r="13"/><circle cx="116" cy="166" r="6"/></g>
     <g transform="translate(116 112)" fill="#ffd0ea" stroke="#8a3fa8" stroke-width="3">${[0, 72, 144, 216, 288].map(a => `<path transform="rotate(${a})" d="M0-6c-14-8-12-28 0-32 12 4 14 24 0 32z"/>`).join('')}<circle r="9" fill="#ffd25a"/></g>`,
    '', moon(26, 78, 12, 1) + moon(44, 40, 14, 2) + moon(80, 18, 16, 3) + moon(202, 146, 12, 1) + moon(186, 178, 14, 2));
  const stitch = [[52, 78], [68, 90], [85, 99], [103, 105], [121, 111], [138, 120], [153, 132], [166, 147]];
  planet('gs', [[0, '#e6fff0'], [.4, '#86e8b4'], [.8, '#35b584'], [1, '#157a61']], '#6ff0b4', '#0b4a3e',
    `<path d="M10 150c50-24 90 20 200-10v80H10z" fill="#1c9470" opacity=".45"/><g fill="#1c9470" opacity=".5"><circle cx="138" cy="66" r="14"/><circle cx="160" cy="88" r="7"/><circle cx="74" cy="146" r="12"/></g>
     <path d="M36 66C70 104 120 96 184 162" fill="none" stroke="#0b4a3e" stroke-width="13" stroke-linecap="round" opacity=".55"/><path d="M36 66C70 104 120 96 184 162" fill="none" stroke="#ffd0c4" stroke-width="7" stroke-linecap="round"/>
     <g stroke="#0b3140" stroke-width="6" stroke-linecap="round">${stitch.map(([x, y]) => `<path d="M${x + 7} ${y - 13}L${x - 7} ${y + 13}"/>`).join('')}</g><g stroke="#eafff6" stroke-width="2.500" stroke-linecap="round">${stitch.map(([x, y]) => `<path d="M${x + 6} ${y - 13}L${x - 8} ${y + 12}"/>`).join('')}</g>`,
    '', `<g transform="translate(178 46) rotate(38)"><g stroke="#0b3140" stroke-width="13" stroke-linecap="round" fill="none"><path d="M0-34V8M0 8c-4 8-10 10-12 18M0 8c4 8 10 10 12 18"/></g><g stroke="#dff3ff" stroke-width="6" stroke-linecap="round" fill="none"><path d="M0-34V8M0 8c-4 8-10 10-12 18M0 8c4 8 10 10 12 18"/></g><g fill="none" stroke="#0b3140" stroke-width="11"><circle cx="-14" cy="33" r="8"/><circle cx="14" cy="33" r="8"/></g><g fill="none" stroke="#ffd25a" stroke-width="5"><circle cx="-14" cy="33" r="8"/><circle cx="14" cy="33" r="8"/></g></g>`);
  const bone = (x, y, r, s) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M-14-5c-3-9-15-7-14 1-6 3-5 12 2 12 2 7 11 6 12-2h28c1 8 10 9 12 2 7 0 8-9 2-12 1-8-11-10-14-1z" fill="#fff6df" stroke="#6b3a10" stroke-width="4" stroke-linejoin="round"/></g>`;
  planet('ms', [[0, '#fff2c4'], [.4, '#ffcb62'], [.8, '#ee9430'], [1, '#b25a1a']], '#ffc05a', '#6b3208',
    `<path d="M10 80c50 20 100-18 200 4" fill="none" stroke="#fff" stroke-width="10" opacity=".25"/><path d="M10 160c60-20 120 20 200-8v70H10z" fill="#c96a1c" opacity=".45"/><g fill="#c96a1c" opacity=".5"><circle cx="62" cy="118" r="9"/><circle cx="160" cy="80" r="8"/></g>
     <g stroke="#8a4a18" stroke-width="4"><rect x="52" y="93" width="116" height="34" rx="17" fill="#ffe0bd" transform="rotate(38 110 110)"/><rect x="52" y="93" width="116" height="34" rx="17" fill="#fff0da" transform="rotate(-38 110 110)"/></g><rect x="93" y="93" width="34" height="34" rx="6" fill="#ffd2a0" stroke="#8a4a18" stroke-width="3" transform="rotate(-38 110 110)"/><g fill="#c98a5a">${[[-9, -8], [0, -8], [9, -8], [-9, 0], [0, 0], [9, 0], [-9, 8], [0, 8], [9, 8]].map(([x, y]) => `<circle cx="${110 + x * .9}" cy="${110 + y * .9}" r="1.900"/>`).join('')}</g>`,
    '', bone(184, 48, -30, 1) + bone(32, 172, 24, .82) + bone(196, 160, 62, .62));
  const fib = Array.from({ length: 28 }, (_, i) => { const a = i / 28 * Math.PI * 2, r0 = 20, r1 = 41 - (i % 3) * 4; return `M${(118 + Math.cos(a) * r0).toFixed(1)} ${(114 + Math.sin(a) * r0).toFixed(1)}L${(118 + Math.cos(a) * r1).toFixed(1)} ${(114 + Math.sin(a) * r1).toFixed(1)}`; }).join('');
  planet('op', [[0, '#ffffff'], [.45, '#eaf7ff'], [.85, '#a9d6ee'], [1, '#6aa3c8']], '#7fe6ff', '#143f66',
    `<g fill="none" stroke="#ff8d9c" stroke-width="3.500" stroke-linecap="round" opacity=".7"><path d="M34 96c14 2 18 8 28 6M48 98c4 6 8 8 12 12M50 150c10-4 14-10 24-10M190 92c-10 4-14 2-22 8M176 156c-6-6-12-6-16-12"/></g><circle cx="118" cy="114" r="47" fill="url(#ir)" stroke="#0a4a63" stroke-width="5"/><path d="${fib}" stroke="#c9fff6" stroke-width="3" stroke-linecap="round" opacity=".65"/><circle cx="118" cy="114" r="20" fill="#07172b"/><circle cx="102" cy="96" r="10" fill="#fff"/><circle cx="132" cy="128" r="5" fill="#fff" opacity=".85"/>`,
    '', '<path d="M34 62C62 22 146 14 184 58" fill="none" stroke="#143f66" stroke-width="16" stroke-linecap="round"/><path d="M34 62C62 22 146 14 184 58" fill="none" stroke="#5fd3e6" stroke-width="8" stroke-linecap="round"/><g stroke="#143f66" stroke-width="7" stroke-linecap="round"><path d="M44 42L32 28M74 24L66 8M110 16V0M146 22l8-15M174 40l12-12"/></g>');
  P0('op');
  function P0(n) { const p = window.ART.P['planet_' + n]; p.defs += rad('ir', 118, 114, 47, [[0, '#0b7f8f'], [.5, '#21c3c4'], [.85, '#118ca6'], [1, '#0a5a78']]); }
  let spiral = ''; for (let i = 0; i <= 120; i++) { const a = i / 120 * Math.PI * 5.4, r = 6 + i * .46; spiral += (i ? 'L' : 'M') + (104 + Math.cos(a) * r).toFixed(1) + ' ' + (114 + Math.sin(a) * r).toFixed(1); }
  planet('en', [[0, '#f8ffd8'], [.4, '#cdec74'], [.8, '#84bd3c'], [1, '#4b8428']], '#d2ff7a', '#2c5212',
    `<path d="${spiral}" fill="none" stroke="#2c5212" stroke-width="15" stroke-linecap="round" opacity=".6"/><path d="${spiral}" fill="none" stroke="#fbffe2" stroke-width="8" stroke-linecap="round"/>`,
    '', '<g fill="none" stroke-linecap="round"><g stroke="#2c5212" stroke-width="13"><path d="M184 88a48 48 0 0 1 0 44M200 74a72 72 0 0 1 0 72"/></g><g stroke="#ffe36b" stroke-width="6"><path d="M184 88a48 48 0 0 1 0 44M200 74a72 72 0 0 1 0 72"/></g></g>');

  window.ART.planet = planet;                    // world.js uses it for a subject that has no drawing yet

  // the official fingerprint on the ship's round emblem
  part('fp_aqua', [100, 191, 40, 40], fpMark(120, 211, 27, '#8ff3ff'));
  part('fp_gold', [100, 191, 40, 40], fpMark(120, 211, 27, '#ffd24a'));

  /* ───────── logotype: hand-built letters; the two o's are the duck's eyes ───────── */
  const L = {
    A: [80, 'M6 100L35 16Q40 4 45 16L74 100M20 72H60'], t: [38, 'M16 14V80Q16 100 36 100M0 42H36'], h: [52, 'M4 4V100M4 68Q6 42 27 42Q48 42 48 68V100'],
    a: [54, 'M50 71A22 29 0 1 0 6 71A22 29 0 1 0 50 71M50 43V100'], r: [34, 'M4 42V100M4 70Q6 42 32 42'],
    S: [68, 'M60 26Q52 6 32 6Q6 6 6 30Q6 48 33 53Q63 58 63 78Q63 100 33 100Q9 100 3 82'], o: [66, 'M65 68A32 32 0 1 0 1 68A32 32 0 1 0 65 68']
  };
  const word = (s, gap, tilt) => { let x = 0; const out = []; [...s].forEach((c, i) => { out.push([c, x, tilt[i][0], tilt[i][1]]); x += L[c][0] + gap; }); return { g: out, w: x - gap }; };
  window.ART.logo = function () {
    const a = word('Athar', 30, [[-5, 6], [-2, 1], [0, -2], [2, 0], [5, 5]]), s = word('Shoot', 31, [[-5, 5], [-2, 0], [0, -3], [0, -3], [5, 4]]);
    const at = ([c, x, r, y], ox, oy) => `<path d="${L[c][1]}" transform="translate(${ox + x} ${oy + y}) rotate(${r} ${L[c][0] / 2} 60)"/>`;
    const W = 470, ax = (W - a.w) / 2 - 8, sx = (W - s.w) / 2, ay = 26, sy = 160;
    const A = a.g.map(q => at(q, ax, ay)).join(''), S = s.g.map(q => at(q, sx, sy)).join('');
    const layer = (dy, st, w, body, x = 0) => `<g transform="translate(${x} ${dy})" fill="none" stroke="${st}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${body}</g>`;
    const o1 = s.g[2], o2 = s.g[3], e = [o1, o2].map(q => [sx + q[1] + 33, sy + q[3] + 68]);
    return `<svg class="logo" viewBox="0 0 ${W} 300" role="img" aria-label="AtharShoot"><defs>
      ${lin('lgA', 0, 0, 0, 104, [[0, '#d8fdff'], [.45, '#4fd4ea'], [1, '#137a9a']])}${lin('lgS', 0, 0, 0, 104, [[0, '#fff3b8'], [.45, '#ffc23e'], [1, '#ee7d1c']])}${lin('lgK', 0, 82, 0, 122, [[0, '#ffc05a'], [.5, '#ff8f24'], [1, '#e2600c']])}
      ${rad('lgE', e[0][0], e[0][1], 34, [[0, '#fff'], [.75, '#fff'], [1, '#c5d8f2']])}${rad('lgF', e[1][0], e[1][1], 34, [[0, '#fff'], [.75, '#fff'], [1, '#c5d8f2']])}</defs>
      ${layer(12, '#070b26', 46, A + S)}${layer(0, '#141a4a', 44, A + S)}${layer(0, '#0c5470', 32, A)}${layer(0, '#a8430f', 32, S)}${layer(-2, 'url(#lgA)', 27, A)}${layer(-2, 'url(#lgS)', 27, S)}
      ${layer(-7, 'rgba(255,255,255,.62)', 5, A, -5)}${layer(-7, 'rgba(255,255,255,.66)', 5, S, -5)}
      <g class="eyes">${e.map((c, i) => `<circle cx="${c[0]}" cy="${c[1] - 2}" r="21" fill="url(#lg${i ? 'F' : 'E'})" stroke="#7a2f08" stroke-width="4"/><g class="pupil"><ellipse cx="${c[0]}" cy="${c[1] + 1}" rx="9.500" ry="11.500" fill="#1c1030"/><circle cx="${c[0] - 3.500}" cy="${c[1] - 4}" r="3.800" fill="#fff"/><circle cx="${c[0] + 3.500}" cy="${c[1] + 5}" r="1.900" fill="#fff"/></g><path class="lid" d="M${c[0] - 23} ${c[1] - 2}a23 23 0 0 1 46 0z" fill="#ffc23e" stroke="#7a2f08" stroke-width="4"/>`).join('')}</g>
      <g transform="translate(${(e[0][0] + e[1][0]) / 2 - 120} ${e[0][1] - 62})"><path d="M98 113c4 16 40 16 44 0z" fill="#b8430a" stroke="#5b2a08" stroke-width="5"/><path d="M80 100c2-13 20-19 40-19s38 6 40 19c3 14-12 21-27 18-6-1-9-4-13-4s-7 3-13 4c-15 3-30-4-27-18z" fill="url(#lgK)" stroke="#5b2a08" stroke-width="5" stroke-linejoin="round"/><path d="M90 97c5-7 16-10 29-10" fill="none" stroke="#ffe3a8" stroke-width="5" stroke-linecap="round"/><ellipse cx="112" cy="97" rx="3" ry="4" fill="#5b2a08"/><ellipse cx="128" cy="97" rx="3" ry="4" fill="#5b2a08"/></g>
    </svg>`;
  };
})();
