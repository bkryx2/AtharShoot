/* AtharShoot — original artwork.
   Every character is drawn here as SVG parts that share one coordinate system per rig,
   so the game can move wings, heads, eyes and beaks separately. */
(function () {
  'use strict';
  const P = {};                                   // name → {vb:[x,y,w,h], body, defs}
  const part = (name, vb, body, defs = '') => { P[name] = { vb, body, defs }; };
  const lin = (id, x1, y1, x2, y2, st) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" gradientUnits="userSpaceOnUse">${stops(st)}</linearGradient>`;
  const rad = (id, cx, cy, r, st, fx, fy) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}"${fx != null ? ` fx="${fx}" fy="${fy}"` : ''} gradientUnits="userSpaceOnUse">${stops(st)}</radialGradient>`;
  const stops = st => st.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('');

  /* ───────────────── gang duck · box 240×260 · centre 120,130 ───────────────── */
  const OL = '#5b2a08', OC = '#2b3a5c';           // outline of feathers / of the coat
  const YEL = [[0, '#fff6b8'], [.42, '#ffdc55'], [.8, '#fbb52a'], [1, '#e8921a']];

  part('duck_wing', [-6, 112, 100, 84],
    `<path d="M84 142C64 122 30 116 2 130c5 9 10 12 17 14-9 5-13 11-14 19 9 3 17 2 24-1-4 7-5 14-2 22 22 2 46-8 60-26z" fill="url(#a)" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/>
     <path d="M10 133c24-6 46 0 62 12" fill="none" stroke="#fff3b0" stroke-width="5" stroke-linecap="round" opacity=".8"/>
     <path d="M30 145c10-1 20 1 28 5M31 163c10-1 18-3 26-8" fill="none" stroke="#c9760f" stroke-width="4" stroke-linecap="round" opacity=".65"/>
     <path d="M66 126c10 4 18 10 23 18l-10 24c-5 4-10 7-16 9-4-14-4-34 3-51z" fill="url(#b)" stroke="${OC}" stroke-width="5" stroke-linejoin="round"/>
     <path d="M66 130c-5 14-5 30-2 43" fill="none" stroke="#9fb6da" stroke-width="4" stroke-linecap="round"/>`,
    lin('a', 20, 118, 60, 190, YEL) + lin('b', 66, 126, 84, 178, [[0, '#ffffff'], [.6, '#e8f0fc'], [1, '#b7c8e6']]));

  part('duck_body', [40, 116, 160, 146],
    // feet
    `<g stroke="${OL}" stroke-width="5" stroke-linejoin="round"><path d="M92 230c-4 8-14 12-20 20 6 6 14 5 20 2 4 6 14 6 18 0 2-8 0-16-2-22z" fill="url(#f)"/><path d="M148 230c4 8 14 12 20 20-6 6-14 5-20 2-4 6-14 6-18 0-2-8 0-16 2-22z" fill="url(#f)"/></g>` +
    // belly
    `<path d="M88 128C62 146 52 178 58 206c6 24 30 34 62 34s56-10 62-34c6-28-4-60-30-78z" fill="url(#y)" stroke="${OL}" stroke-width="5"/>
     <ellipse cx="120" cy="192" rx="30" ry="36" fill="#fff4bd" opacity=".75"/>` +
    // coat
    `<path d="M90 126C60 142 48 180 54 212c2 12 10 20 22 24 10 3 22 3 30 1-4-26-3-46 4-64 3-9 6-15 10-20 4 5 7 11 10 20 7 18 8 38 4 64 8 2 20 2 30-1 12-4 20-12 22-24 6-32-6-70-36-86-6 12-18 18-30 18s-24-6-30-18z" fill="url(#c)" stroke="${OC}" stroke-width="5" stroke-linejoin="round"/>
     <path d="M178 176c4 14 4 26 2 36-2 10-10 17-20 20-8 2-16 2-24 1 2-10 3-20 2-30 18 0 34-8 40-27z" fill="#8ea7d2" opacity=".38"/>
     <path d="M66 164c-6 16-7 34-4 48" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
     <path d="M91 128c-8 12-9 26-2 40l12-6 14-8c-12-6-20-14-24-26zM149 128c8 12 9 26 2 40l-12-6-14-8c12-6 20-14 24-26z" fill="#ffffff" stroke="${OC}" stroke-width="4.5" stroke-linejoin="round"/>
     <g stroke="${OC}" stroke-width="4" stroke-linejoin="round"><path d="M146 194h24v14c0 7-24 7-24 0z" fill="#fff"/><path d="M152 182v14M160 180v16" stroke-width="6" stroke="#18a0b4" stroke-linecap="round"/></g>` +
    // stethoscope
    `<path d="M88 128c-10 20-8 38 2 54" fill="none" stroke="#0d3b4b" stroke-width="11" stroke-linecap="round"/>
     <path d="M152 128c9 14 11 28 6 42" fill="none" stroke="#0d3b4b" stroke-width="11" stroke-linecap="round"/>
     <path d="M88 128c-10 20-8 38 2 54M152 128c9 14 11 28 6 42" fill="none" stroke="#1fb0c4" stroke-width="5.5" stroke-linecap="round"/>
     <circle cx="93" cy="194" r="15" fill="url(#m)" stroke="#0d3b4b" stroke-width="5"/><circle cx="93" cy="194" r="6.5" fill="#dff7ff" stroke="#6f8ba5" stroke-width="2.5"/>
     <path d="M84 188c2-4 5-6 9-6" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    lin('y', 80, 126, 150, 240, YEL) + lin('c', 70, 126, 170, 240, [[0, '#ffffff'], [.55, '#f0f5ff'], [1, '#b9caea']]) +
    lin('f', 90, 228, 110, 256, [[0, '#ffb04a'], [1, '#e8650f']]) + rad('m', 88, 188, 18, [[0, '#ffffff'], [.5, '#cfdbe8'], [1, '#8499b2']]));

  part('duck_head', [52, -14, 136, 154],
    `<path d="M112 26C100 20 84 14 78-6c16-3 30 2 38 14 1-10 8-18 20-20 6 12 4 26-6 38z" fill="url(#t)" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/>
     <path d="M62 84C58 42 88 20 120 20s62 22 58 64c-3 30-26 50-58 50S65 114 62 84z" fill="url(#h)" stroke="${OL}" stroke-width="5"/>
     <path d="M176 92c-5 24-26 40-56 40-26 0-45-11-53-29 14 12 32 16 52 14 26-3 46-12 57-25z" fill="#d97c10" opacity=".32"/>
     <path d="M70 72c3-24 20-39 44-42" fill="none" stroke="#fffbe0" stroke-width="7" stroke-linecap="round" opacity=".9"/>
     <ellipse cx="74" cy="100" rx="11" ry="8" fill="#ff8a5c" opacity=".6"/><ellipse cx="166" cy="100" rx="11" ry="8" fill="#ff8a5c" opacity=".6"/>`,
    rad('h', 116, 74, 72, YEL, 98, 48) + lin('t', 90, -8, 124, 34, YEL));

  // eyes: the whites; pupils are drawn live so the ducks can follow the ship
  part('duck_eyes', [72, 42, 96, 62],
    `<g stroke="${OL}" stroke-width="4.5"><ellipse cx="98" cy="72" rx="20" ry="25" fill="url(#e)"/><ellipse cx="142" cy="72" rx="20" ry="25" fill="url(#e)"/></g>`,
    lin('e', 0, 46, 0, 98, [[0, '#cfe0f5'], [.35, '#ffffff'], [1, '#ffffff']]));
  // lids and brows by mood
  part('duck_lid_smug', [70, 34, 100, 44],
    `<path d="M77 72c0-16 9-28 21-28 13 0 21 12 21 26z" fill="#fcc53c" stroke="${OL}" stroke-width="4.5" stroke-linejoin="round"/><path d="M163 72c0-16-9-28-21-28-13 0-21 12-21 26z" fill="#fcc53c" stroke="${OL}" stroke-width="4.5" stroke-linejoin="round"/>
     <path d="M78 46l32 9M162 46l-32 9" stroke="${OL}" stroke-width="8" stroke-linecap="round"/>`);
  part('duck_lid_worry', [66, 22, 108, 36],
    `<path d="M76 46c6-10 16-15 28-15M164 46c-6-10-16-15-28-15" fill="none" stroke="${OL}" stroke-width="7" stroke-linecap="round"/>`);
  part('duck_eyes_x', [72, 42, 96, 62],
    `<g stroke="${OL}" stroke-width="4.5"><ellipse cx="98" cy="72" rx="20" ry="25" fill="#fff"/><ellipse cx="142" cy="72" rx="20" ry="25" fill="#fff"/></g>
     <g fill="none" stroke="${OL}" stroke-width="4.6" stroke-linecap="round"><path d="M98 72c3-3 7 0 6 4s-7 6-11 2-3-12 3-15 14 1 15 9-6 15-13 15"/><path d="M142 72c3-3 7 0 6 4s-7 6-11 2-3-12 3-15 14 1 15 9-6 15-13 15"/></g>`);
  part('duck_eyes_laugh', [70, 48, 100, 44],
    `<g fill="none" stroke="${OL}" stroke-width="8" stroke-linecap="round"><path d="M80 80c4-18 32-18 36 0M124 80c4-18 32-18 36 0"/></g>`);

  const BK = lin('k', 0, 82, 0, 122, [[0, '#ffc05a'], [.45, '#ff8f24'], [1, '#e2600c']]);
  const upper = `<path d="M80 100c2-13 20-19 40-19s38 6 40 19c3 14-12 21-27 18-6-1-9-4-13-4s-7 3-13 4c-15 3-30-4-27-18z" fill="url(#k)" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/>
     <path d="M90 97c5-7 16-10 29-10" fill="none" stroke="#ffe3a8" stroke-width="5" stroke-linecap="round"/><ellipse cx="112" cy="97" rx="3" ry="4" fill="${OL}"/><ellipse cx="128" cy="97" rx="3" ry="4" fill="${OL}"/>`;
  part('duck_beak_shut', [74, 76, 92, 56],
    `<path d="M100 114c4 12 36 12 40 0z" fill="#d6560b" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/>` + upper, BK);
  part('duck_beak_open', [74, 76, 92, 74],
    `<path d="M94 108c-4 36 56 36 52 0z" fill="#8d1f22" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/><path d="M104 130c6-8 26-8 32 0-6 8-26 8-32 0z" fill="#ff7b86"/>
     <path d="M96 122c4 18 44 18 48 0 2 24-50 24-48 0z" fill="#f07a18" stroke="${OL}" stroke-width="4.5" stroke-linejoin="round"/>` + upper, BK);
  part('duck_beak_wide', [70, 72, 100, 96],
    `<path d="M90 106c-8 56 68 56 60 0z" fill="#7d171d" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/><path d="M100 140c6-14 34-14 40 0-6 12-34 12-40 0z" fill="#ff7b86"/>
     <path d="M91 126c4 30 54 30 58 0 4 40-62 40-58 0z" fill="#f07a18" stroke="${OL}" stroke-width="4.5" stroke-linejoin="round"/><g transform="translate(0 -6)">` + upper + '</g>', BK);

  // headgear, one per duck
  part('hat_mirror', [54, 6, 132, 56],
    `<path d="M66 58C78 38 98 32 120 32s42 6 54 26" fill="none" stroke="#17324a" stroke-width="13"/><path d="M68 55C80 38 98 33 120 33s40 5 52 22" fill="none" stroke="#3f7196" stroke-width="5"/>
     <circle cx="120" cy="30" r="20" fill="url(#g)" stroke="#17324a" stroke-width="5"/><circle cx="120" cy="30" r="5.5" fill="#17324a"/><path d="M106 26c2-6 7-9 12-10" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    rad('g', 112, 22, 26, [[0, '#ffffff'], [.5, '#bfe9f5'], [1, '#5f97b0']]));
  part('hat_cap', [46, -8, 150, 74],
    `<path d="M172 40c10-4 18 0 20 8-8 4-14 3-19 0 4 6 2 12-3 15-6-6-6-14-2-20z" fill="#0f9a86" stroke="#0b4a48" stroke-width="4.5" stroke-linejoin="round"/>
     <path d="M62 58C56 18 88-4 120-4s64 22 58 62c-16-12-36-16-58-16s-42 4-58 16z" fill="url(#g)" stroke="#0b4a48" stroke-width="5" stroke-linejoin="round"/>
     <path d="M62 58c16-12 36-16 58-16s42 4 58 16l1-12C162 36 142 32 120 32s-42 4-59 14z" fill="#0f9a86" stroke="#0b4a48" stroke-width="4" stroke-linejoin="round"/>
     <g fill="#c9fff2" opacity=".85"><path d="M96 12h5v-5h5v5h5v5h-5v5h-5v-5h-5zM132 8h5V3h5v5h5v5h-5v5h-5v-5h-5z"/></g><path d="M76 24c6-10 14-16 24-19" fill="none" stroke="#e6fffa" stroke-width="5" stroke-linecap="round" opacity=".8"/>`,
    lin('g', 80, -4, 160, 56, [[0, '#7ff0d8'], [.5, '#27c4a8'], [1, '#0f9a86']]));
  part('hat_glasses', [62, 40, 116, 62],
    `<g fill="#bfeaff" fill-opacity=".22" stroke="#3a1c66" stroke-width="8"><circle cx="97" cy="72" r="25"/><circle cx="143" cy="72" r="25"/></g><path d="M81 62l10-10M127 62l10-10" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"/><path d="M78 60c4-8 11-12 19-12M124 60c4-8 11-12 19-12" fill="none" stroke="#9a6be0" stroke-width="3" stroke-linecap="round"/>`);
  part('hat_grad', [44, -24, 156, 72],
    `<path d="M84 18v16c10 12 62 12 72 0V18z" fill="#231a52" stroke="#120c33" stroke-width="5" stroke-linejoin="round"/>
     <path d="M120-20l74 26-74 26L46 6z" fill="url(#g)" stroke="#120c33" stroke-width="5" stroke-linejoin="round"/><path d="M62 5l58-20 40 14" fill="none" stroke="#a99cf2" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/>
     <path d="M120 5c24 2 44 6 56 12v18" fill="none" stroke="#ffcf4d" stroke-width="5" stroke-linecap="round"/><path d="M169 34h14l3 12h-20z" fill="#ffcf4d" stroke="#8a5a0c" stroke-width="3" stroke-linejoin="round"/><circle cx="120" cy="5" r="5" fill="#ffcf4d"/>`,
    lin('g', 60, -16, 170, 30, [[0, '#6a58c9'], [1, '#35267c']]));
  part('hat_bow', [48, 0, 142, 62],
    `<g stroke="#7a1244" stroke-width="5" stroke-linejoin="round"><path d="M150 26c-16-22-34-24-38-10-2 10 0 22 6 28 12 0 24-8 32-18z" fill="url(#g)"/><path d="M150 26c12-24 30-28 36-14 3 10 0 22-6 28-12 0-22-6-30-14z" fill="url(#g)"/><circle cx="149" cy="27" r="10" fill="#ff5d9e"/></g>
     <path d="M118 18c4-4 10-3 15 1M176 14c-5-3-10-1-14 4" stroke="#ffd3e6" stroke-width="4" stroke-linecap="round" fill="none"/>
     <g stroke="${OL}" stroke-width="5" stroke-linecap="round"><path d="M77 60l-10-6M80 52l-8-9M163 60l10-6"/></g>`,
    lin('g', 110, 4, 186, 42, [[0, '#ffa6cc'], [.6, '#ff5d9e'], [1, '#d12c74']]));

  /* ───────────────── the ship «المحقنة» · box 240×290 · centre 120 ───────────────── */
  const NV = '#0b2c3c';
  part('ship_wings', [4, 92, 232, 162],
    `<g stroke="${NV}" stroke-width="5" stroke-linejoin="round">
      <path d="M20 168h20v58c0 12-20 12-20 0z" fill="url(#p)"/><path d="M200 168h20v58c0 12-20 12-20 0z" fill="url(#p)"/>
      <path d="M90 104C58 126 24 164 12 206c-2 9 4 14 12 11l66-19z" fill="url(#w)"/><path d="M150 104c32 22 66 60 78 102 2 9-4 14-12 11l-66-19z" fill="url(#w2)"/>
     </g>
     <path d="M84 120C58 140 34 168 22 200" fill="none" stroke="#ffd98a" stroke-width="9" stroke-linecap="round"/><path d="M156 120c26 20 50 48 62 80" fill="none" stroke="#f3b64c" stroke-width="9" stroke-linecap="round"/>
     <path d="M80 138C62 152 46 172 38 192" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="4" stroke-linecap="round"/>
     <path d="M90 168l-46 28M150 168l46 28" stroke="${NV}" stroke-opacity=".5" stroke-width="4" stroke-linecap="round"/>
     <g fill="#ff6b57" stroke="${NV}" stroke-width="3.5"><circle cx="30" cy="172" r="6"/><circle cx="210" cy="172" r="6"/></g>
     <g fill="#eaffff"><path d="M60 176h6v-6h6v6h6v6h-6v6h-6v-6h-6zM162 176h6v-6h6v6h6v6h-6v6h-6v-6h-6z" opacity=".95"/></g>`,
    lin('w', 20, 120, 96, 214, [[0, '#8ff0ff'], [.4, '#33b4cf'], [1, '#176a86']]) + lin('w2', 150, 110, 222, 216, [[0, '#4cc4dc'], [.5, '#1f87a3'], [1, '#0e4d66']]) +
    lin('p', 0, 166, 0, 236, [[0, '#ffe3a0'], [.4, '#eda93c'], [1, '#a8661a']]));
  part('ship_tank_back', [76, 60, 88, 146],
    `<path d="M84 92c0-16 14-26 36-26s36 10 36 26v104H84z" fill="#082634"/><path d="M84 92c0-16 14-26 36-26s36 10 36 26v104H84z" fill="url(#g)"/>`,
    lin('g', 84, 0, 156, 0, [[0, '#7fe6ff', .5], [.2, '#0f4157', .4], [.8, '#0b3042', .4], [1, '#7fe6ff', .4]]));
  part('ship_tank_front', [70, 0, 100, 212],
    // needle and hub
    `<path d="M114 6l12 8v40h-12z" fill="url(#n)" stroke="${NV}" stroke-width="4" stroke-linejoin="round"/>
     <path d="M104 40h32l6 26H98z" fill="url(#g)" stroke="${NV}" stroke-width="5" stroke-linejoin="round"/><path d="M103 52h34" stroke="#8a5512" stroke-width="4"/><path d="M110 45l-4 16" stroke="#fff3cf" stroke-width="4" stroke-linecap="round"/>
     <path d="M84 92c0-16 14-26 36-26s36 10 36 26v104H84z" fill="none" stroke="${NV}" stroke-width="6" stroke-linejoin="round"/>
     <path d="M88.500 92c0-13 12-21.500 31.500-21.500S151.500 79 151.500 92v100" fill="none" stroke="#c9f6ff" stroke-width="2.500" opacity=".75"/>
     <path d="M96 188V96c0-8 4-13 11-16" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/><path d="M146 180v-36" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".45"/>
     <g stroke="#eaffff" stroke-width="3.500" stroke-linecap="round" opacity=".85"><path d="M150 104h-13M150 118h-8M150 132h-13M150 146h-8M150 160h-13M150 174h-8"/></g>`,
    lin('n', 112, 0, 128, 0, [[0, '#ffffff'], [.45, '#cfe0ea'], [1, '#6f8798']]) + lin('g', 98, 40, 142, 60, [[0, '#ffeeb8'], [.45, '#f2b449'], [1, '#a9671b']]));
  part('ship_base', [50, 186, 140, 74],
    `<path d="M94 226h52l8 22c2 7-70 7-68 0z" fill="url(#e)" stroke="${NV}" stroke-width="5" stroke-linejoin="round"/><path d="M92 238h56" stroke="#7fd9ee" stroke-width="3" opacity=".7"/>
     <path d="M64 192h112c12 0 12 18 0 18h-14c-2 12-12 18-22 20h-40c-10-2-20-8-22-20H64c-12 0-12-18 0-18z" fill="url(#g)" stroke="${NV}" stroke-width="5" stroke-linejoin="round"/>
     <path d="M66 197h70" stroke="#fff6da" stroke-width="4" stroke-linecap="round"/><circle cx="120" cy="211" r="20" fill="#0e4256" stroke="${NV}" stroke-width="5"/><circle cx="120" cy="211" r="16.500" fill="none" stroke="#58d3ea" stroke-width="2.500" opacity=".8"/>`,
    lin('g', 60, 190, 170, 226, [[0, '#ffe9ac'], [.45, '#efae42'], [1, '#a5631a']]) + lin('e', 86, 226, 154, 250, [[0, '#3d6c82'], [.5, '#1b4358'], [1, '#0b2735']]));

  /* ───────────────── small pickups and feathers ───────────────── */
  part('feather', [0, 0, 64, 40],
    `<path d="M4 30C10 8 34 0 60 4 58 22 40 38 14 34c10-6 20-12 32-18C32 20 16 26 4 36z" fill="url(#g)" stroke="${OL}" stroke-width="2.500" stroke-linejoin="round"/>`, lin('g', 10, 4, 40, 36, YEL));
  part('orb', [0, 0, 64, 64],
    `<circle cx="32" cy="32" r="31" fill="url(#o)"/><circle cx="32" cy="32" r="15" fill="url(#g)" stroke="#eaffff" stroke-width="2.500"/><path d="M29 25h6v4h4v6h-4v4h-6v-4h-4v-6h4z" fill="#0b5a70"/><path d="M22 28c2-4 5-6 9-7" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    rad('o', 32, 32, 31, [[0, '#7ff3ff', .75], [.5, '#37cfe6', .3], [1, '#37cfe6', 0]]) + rad('g', 28, 26, 18, [[0, '#eaffff'], [.5, '#7feaf5'], [1, '#1ea5c0']]));

  /* ───────────────── loader ───────────────── */
  const src = (p, w) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${p.vb.join(' ')}" width="${w}" height="${Math.round(w * p.vb[3] / p.vb[2])}"><defs>${p.defs}</defs>${p.body}</svg>`;
  function raster(p, k) {                         // k = device pixels per art unit
    return new Promise((ok, no) => {
      const w = Math.max(2, Math.ceil(p.vb[2] * k)), im = new Image();
      im.onload = () => {
        const c = document.createElement('canvas'); c.width = w; c.height = Math.max(2, Math.round(w * p.vb[3] / p.vb[2]));
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); ok(c);
      };
      im.onerror = () => no(new Error('art'));
      im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src(p, w));
    });
  }
  /* Sprites rasterize in two tiers (v1.2.4): the menu-critical few load
     first so cold start reveals in well under 2s; the rest warm up in idle
     chunks behind the interactive menu. Rasterizing all 53 up front was
     what made the splash sit for ~10s on a real phone: SVG image decode
     serializes in WebView, so "parallel" Promise.all still queued behind
     the slowest pieces, and the 6s cap only fired once the main thread
     yielded. Each sprite lands in `sprites` the moment it is ready, and
     draw() already skips missing ones, so late pieces simply pop in. */
  const blank = () => { const c = document.createElement('canvas'); c.width = c.height = 2; return c; };
  const pending = {}, queue = []; let scaleFn = null, pumping = false, waiters = [];
  const ART = {
    P, part, lin, rad, src, sprites: {},
    one(n) {                                      // rasterize one sprite, once
      if (this.sprites[n]) return Promise.resolve();
      if (pending[n]) return pending[n];
      pending[n] = raster(P[n], scaleFn(n))
        .then(c => { this.sprites[n] = c; })
        .catch(() => { this.sprites[n] = blank(); })
        .then(() => { delete pending[n]; this.settle(); });
      return pending[n];
    },
    settle() { if (!queue.length && !Object.keys(pending).length) { const w = waiters; waiters = []; w.forEach(r => r()); } },
    load(scaleOf, names) {                        // scaleOf(name) → device pixels per art unit
      scaleFn = scaleOf;
      return Promise.allSettled((names || Object.keys(P)).map(n => this.one(n)));
    },
    defer(scaleOf) {                              // queue everything not yet loaded, warm in idle chunks
      scaleFn = scaleOf;
      for (const n of Object.keys(P)) if (!this.sprites[n] && !pending[n] && !queue.includes(n)) queue.push(n);
      this.pump();
    },
    pump() {
      if (pumping || !queue.length) return; pumping = true;
      const idle = window.requestIdleCallback ? cb => requestIdleCallback(cb, { timeout: 400 }) : cb => setTimeout(cb, 30);
      idle(() => {
        const batch = queue.splice(0, 2);         // two at a time: never hog a frame
        Promise.allSettled(batch.map(n => this.one(n))).then(() => { pumping = false; this.pump(); this.settle(); });
      });
    },
    remaining() { return queue.length + Object.keys(pending).length; },
    ensure() {                                    // launch pressed: finish everything now, no idle pacing
      const rest = queue.splice(0);
      return Promise.allSettled([...rest.map(n => this.one(n)), ...Object.values(pending)]);
    },
    draw(g, n) { const v = P[n].vb, s = this.sprites[n]; if (s) g.drawImage(s, v[0], v[1], v[2], v[3]); }
  };
  window.ART = ART;
})();
