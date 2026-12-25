/* AtharShoot — everything made of words: start screen, question panel, Dr. Athar's bubble,
   the learning moment, the result, the review deck and sharing. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), W = window.WORLD, D = window.DUCKS, A = window.ART, S = window.SND, B = window.BANK, GM = window.GAME, G = GM.G, T = window.STORE, F = window.FINGERPRINT, TAU = Math.PI * 2;
  const { clamp, lerp, rnd } = W, LET = 'ABCDE', CHANNEL = 'https://t.me/Athar_MD', INDEX = 'https://t.me/Athar_MD/332';
  const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])), md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*\*/g, ''), dir = s => /[\u0600-\u06FF]/.test(s) ? 'rtl' : 'ltr';
  const NEG = /(^|[\s(:،])((?:ما\s?عدا|ماعدا|عدا|باستثناء|(?:ال)?خاطئة?|(?:ال)?خطأ|غير\s(?:ال)?(?:صحيح|مناسب)ة?|ليست?|لا\s(?:يُ?عتبر|تُ?عتبر|يُ?عد|تُ?عد|تُعدّ|يُ?صن[\u064B-\u0652]*ف|يتوافق|يتوضع|يمنع|يسبب|يصف|يُستخدم|يستخدم|يمكن)))(?=[\s):.،؟?]|$)/g;
  const mark = q => q.n ? esc(q.q).replace(NEG, '$1<em>$2</em>') : esc(q.q);
  const meta = k => window.META.find(m => m.k === k), num = n => n.toLocaleString('en-US');
  const show = (el, v = true) => { el.hidden = !v; }, replay = el => { el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; };
  async function copyText(txt) { try { await navigator.clipboard.writeText(txt); return true; } catch (e) { const a = document.createElement('textarea'); a.value = txt; a.readOnly = true; a.style.cssText = 'position:fixed;inset:auto 0 0 0;opacity:0'; document.body.append(a); a.focus(); a.select(); try { a.setSelectionRange(0, txt.length); } catch (_) { } let ok = false; try { ok = document.execCommand('copy'); } catch (_) { } a.remove(); return ok; } }
  const announce = t => { const el = $('srLive'); if (el) { el.textContent = ''; requestAnimationFrame(() => { el.textContent = t; }); } };
  /* modal veils: focus in on open, trap Tab, Escape closes closable ones, focus back on close */
  let lastFocus = null;
  const veilOpen = () => [...document.querySelectorAll('.veil')].filter(el => !el.hidden).pop();
  const focusables = el => [...el.querySelectorAll('button,a[href],input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter(x => !x.hidden && x.offsetParent !== null);
  new MutationObserver(muts => { for (const m of muts) { const el = m.target; if (!el.classList || !el.classList.contains('veil')) continue; if (!el.hidden) { lastFocus = document.activeElement; const f = focusables(el); if (f.length && !el.contains(document.activeElement)) f[0].focus(); } else if (lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus(); } }).observe(document.body, { attributes: true, attributeFilter: ['hidden'], subtree: true });
  document.addEventListener('keydown', e => { const el = veilOpen(); if (!el) return; if (e.key === 'Escape') { const c = el.querySelector('[data-close],#sX,#iX'); if (c) { c.click(); e.preventDefault(); } else if (el.id === 'pauseV') { pause(false); e.preventDefault(); } return; } if (e.key !== 'Tab') return; const f = focusables(el); if (!f.length) return; const first = f[0], last = f[f.length - 1]; if (e.shiftKey && document.activeElement === first) { last.focus(); e.preventDefault(); } else if (!e.shiftKey && document.activeElement === last) { first.focus(); e.preventDefault(); } });
  const fpSvg = (attrs = '') => `<svg viewBox="${F.box.join(' ')}" fill="none" stroke-width="${F.stroke}" stroke-linecap="round" stroke-linejoin="round" ${attrs}>${F.paths.map(d => `<path d="${d}"/>`).join('')}</svg>`;
  /* counted noun: 3 أسئلة · 11 سؤالًا · 100 سؤال */
  const qs = n => { const r = n % 100; return n === 1 ? 'سؤال واحد' : n === 2 ? 'سؤالان' : `${num(n)} ${r >= 3 && r <= 10 ? 'أسئلة' : r >= 11 ? 'سؤالًا' : 'سؤال'}`; };

  /* ═════════ start screen ═════════ */
  const BLOCKS = [...new Set(window.META.map(m => m.b || 2))].sort((a, b) => b - a); let block = +T.get('as.block', '2'); if (!BLOCKS.includes(block)) block = BLOCKS[0];
  const here = () => window.META.filter(m => (m.b || 2) === block), blockName = b => 'الكتلة ' + (b === 1 ? 'الأولى' : 'الثانية');
  let ALL = here().map(m => m.k), sel = (T.get('as.sel', '') || '').split(',').filter(k => ALL.includes(k)), mode = ['0', '1'].indexOf(T.get('as.mode', '2')); if (mode < 0) mode = 2; let speed = T.get('as.speed', '') === 'hard' ? 'hard' : 'easy'; let sessionMode = T.get('as.sessionMode', '') === 'survival' ? 'survival' : 'complete'; if (!sel.length) sel = ALL.slice();
  const isAll = () => sel.length === ALL.length;
  function worlds() { $('worlds').innerHTML = here().map(m => `<button class="world" data-k="${m.k}"><img alt="" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(A.src(A.P['planet_' + m.k], 220))}">${esc(m.name)}</button>`).join(''); }
  function buildStart() {
    $('logo').innerHTML = A.logo(); $('bFp').innerHTML = fpSvg('stroke="#c9f6ff"'); $('scan').innerHTML = fpSvg();
    worlds(); if (BLOCKS.length > 1) {              // the switch shows itself once the data holds a second block
      const x = $('blocks'); show(x); $('lSub').className = 'vh'; x.innerHTML = BLOCKS.map(b => `<button role="radio" data-b="${b}">${blockName(b)}</button>`).join('');
      x.onclick = e => { const b = e.target.closest('button'); if (!b || +b.dataset.b === block) return; S.boot(); S.play('pick'); block = +b.dataset.b; T.set('as.block', block); ALL = here().map(m => m.k); sel = ALL.slice(); worlds(); sync(); };
    }
    $('worlds').addEventListener('click', e => { const b = e.target.closest('.world'); if (!b) return; S.boot(); S.play('pick'); const k = b.dataset.k; if (isAll()) sel = [k]; else if (sel.includes(k)) { sel = sel.filter(x => x !== k); if (!sel.length) sel = ALL.slice(); } else sel.push(k); sync(); });
    $('bAll').onclick = () => { S.boot(); S.play('pick'); sel = ALL.slice(); sync(); };
    for (const b of document.querySelectorAll('.mode')) b.onclick = () => { S.boot(); S.play('pick'); mode = +b.dataset.n; sync(); };
    $('speed').onclick = e => { const b = e.target.closest('button'); if (!b || b.dataset.v === speed) return; S.boot(); S.play('pick'); speed = b.dataset.v; sync(); };
    $('sessionMode').onclick = e => { const b = e.target.closest('button'); if (!b || b.dataset.v === sessionMode) return; S.boot(); S.play('pick'); sessionMode = b.dataset.v; sync(); };
    $('bResumeSession').onclick = () => resumeSession(); $('bRestartSession').onclick = () => restartSession();
    $('bStart').onclick = () => launch(); $('bWeak').onclick = () => playWeak();
    $('bFp').onclick = () => { S.boot(); S.play('warp'); for (const p of $('scan').querySelectorAll('path')) p.style.setProperty('--l', Math.ceil(p.getTotalLength())); show($('chan')); replay($('scan')); setTimeout(() => S.play('right', 1), 900); };
    $('bSnd').onclick = () => { S.boot(); S.mute(!S.muted); S.play('ui'); icons(); }; $('bMus').onclick = () => { S.boot(); S.setMusic(!S.music); S.play('ui'); icons(); };
    for (const b of document.querySelectorAll('[data-close]')) b.onclick = () => show(b.closest('.veil'), false);
    for (const grp of document.querySelectorAll('[role="radiogroup"]')) { const radios = [...grp.querySelectorAll('[role="radio"]')]; const syncTab = () => radios.forEach(r => r.tabIndex = r.getAttribute('aria-checked') === 'true' ? 0 : -1); syncTab(); grp.addEventListener('click', () => setTimeout(syncTab, 0)); grp.addEventListener('keydown', e => { const i = radios.indexOf(document.activeElement); if (i < 0) return; const d = e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowRight' ? -1 : 0; if (!d) return; e.preventDefault(); const n = radios[(i + d + radios.length) % radios.length]; n.focus(); n.click(); }); }
    $('chan').addEventListener('click', e => { if (e.target === $('chan')) show($('chan'), false); }); sync(); icons();
  }
  const icons = () => { $('bSnd').innerHTML = S.muted ? '<svg viewBox="0 0 24 24"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11"/></svg>'; $('bMus').innerHTML = `<svg viewBox="0 0 24 24"><path d="M9 17.500V6l10-2v11.500"/><circle cx="6.500" cy="17.500" r="2.500"/><circle cx="16.500" cy="15.500" r="2.500"/>${S.music ? '' : '<path d="M3.500 3.500l17 17"/>'}</svg>`;
    const label = (b, on, t) => { b.classList.toggle('off', !on); b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', t); b.title = t; }, sx = S.muted ? 'المؤثرات مغلقة' : 'المؤثرات تعمل', mu = S.music ? 'النغمات تعمل' : 'النغمات مغلقة'; label($('bSnd'), !S.muted, sx); label($('bMus'), S.music, mu); label($('tSfx'), !S.muted, sx); label($('tMus'), S.music, mu); $('tSfx').textContent = sx; $('tMus').textContent = mu; };
  function sync() {
    T.set('as.sel', isAll() ? '' : sel.join(',')); T.set('as.mode', String(mode)); T.set('as.speed', speed); T.set('as.sessionMode', sessionMode); for (const b of $('speed').children) b.setAttribute('aria-checked', String(b.dataset.v === speed)); for (const b of $('sessionMode').children) b.setAttribute('aria-checked', String(b.dataset.v === sessionMode)); $('sessionNote').textContent = sessionMode === 'complete' ? 'حتى آخر سؤال، مع حفظ واستئناف' : 'القلوب والجرعة تحسمان'; syncResume(); for (const b of document.querySelectorAll('.mode')) b.setAttribute('aria-checked', String(+b.dataset.n === mode)); for (const b of $('blocks').children) b.setAttribute('aria-checked', String(+b.dataset.b === block)); for (const b of document.querySelectorAll('.world')) b.setAttribute('aria-pressed', String(sel.includes(b.dataset.k)));
    $('bAll').setAttribute('aria-pressed', String(isAll())); $('count').textContent = qs(B.count(sel, mode)); $('best').innerHTML = B.best ? `أعلى نتيجة<b>${num(B.best)}</b>` : ''; const w = B.weak().length; show($('bWeak'), w >= 5); $('bWeak').innerHTML = `<b>ما أفلت منك</b><small>${qs(w)}</small>`; $('bWeak').parentNode.classList.toggle('two', w >= 5); clearTimeout(sync.t); sync.t = setTimeout(() => sel.forEach(k => B.load(k).catch(() => { })), 900);
  }
  const savedDone = sv => sv && sv.deck && Array.isArray(sv.deck.done) ? sv.deck.done.length : 0;
  const savedTotal = sv => sv.total > 0 ? sv.total : B.count(sv.keys, sv.mode);
  function syncResume() {
    const sv = B.session.load(), card = $('resumeCard'); show(card, !!sv); if (!sv) return;
    const subj = sv.keys.length < ALL.length ? sv.keys.map(k => meta(k) ? meta(k).name : k).join(' + ') : 'كل المواد';
    $('resumeInfo').textContent = `${num(savedDone(sv))} من ${num(savedTotal(sv))} · ${subj} · ${['الصحيحة', 'الخاطئة', 'مختلط'][sv.mode]}`;
  }
  function askConfirm(title, text, yes, cb) { $('cfT').textContent = title; $('cfP').textContent = text; $('cfYes').textContent = yes; show($('confirmV')); $('cfYes').onclick = () => { show($('confirmV'), false); S.play('pick'); cb && cb(); }; }
  function adoptSaved(sv) { const m = meta(sv.keys[0]); if (m && (m.b || 2) !== block) { block = m.b || 2; T.set('as.block', block); ALL = here().map(x => x.k); worlds(); } sel = sv.keys.filter(k => ALL.includes(k)); if (!sel.length) sel = ALL.slice(); mode = sv.mode; speed = sv.speed; sessionMode = 'complete'; sync(); }
  function resumeSession() { const sv = B.session.load(); if (!sv) return sync(); S.boot(); adoptSaved(sv); launch(null, { resume: sv, confirmed: true }); }
  function restartSession() { const sv = B.session.load(); if (!sv) return sync(); S.boot(); askConfirm('إعادة من الصفر؟', `ستُحذف جلستك المحفوظة (${num(savedDone(sv))} من ${num(savedTotal(sv))}) وتبدأ المادة من أولها.`, 'نعم، من الصفر', () => { adoptSaved(sv); B.session.clear(); sync(); launch(null, { confirmed: true }); }); }
  let busy = false;
  async function launch(rows, extra, held) {
    if (!rows && sessionMode === 'complete' && !(extra && extra.confirmed) && !(extra && extra.resume)) { const sv = B.session.load(); if (sv) return askConfirm('جلسة جديدة؟', `عندك جلسة إكمال محفوظة (${num(savedDone(sv))} من ${num(savedTotal(sv))}). بدء جلسة إكمال جديدة سيحذفها.`, 'ابدأ جديدة واحذف المحفوظة', () => launch(null, { confirmed: true })); }
    if (busy && !held) return; busy = true; S.boot(); S.play('pick'); $('count').textContent = A.remaining() ? 'تُجهَّز الرسوم…' : 'تُحمَّل الأسئلة…'; const quick = Promise.all([document.fonts ? document.fonts.load('700 16px Rubik', 'بطة') : 0]).catch(() => { });
    try { const art = A.ensure(); if (!rows) rows = await B.pool(sel, mode); await art; $('count').textContent = 'تُحمَّل الأسئلة…'; await Promise.race([quick, new Promise(r => setTimeout(r, 900))]); } catch (e) { busy = false; $('count').textContent = location.protocol === 'file:' ? 'لا تعمل بفتح الملف مباشرة، افتحها من رابطها' : 'تعذّر تحميل الأسئلة. تحقّق من الاتصال ثم أعد المحاولة'; return; }
    busy = false; const go = drill => { show($('start'), false); show($('end'), false); show($('review'), false); show($('hud')); GM.start({ rows, keys: sel.slice(), mode, speed, drill, weak: !!(extra && extra.weak), sessionMode, resume: extra && extra.resume ? extra.resume : null }); };
    if (T.get('as.intro', '0') === '1' || (extra && extra.resume)) go(); else intro(() => { T.set('as.intro', '1'); show($('skip'), false); go(DRILL[mode === 1 ? 1 : 0]); });
  }
  async function playWeak() { if (busy) return; busy = true; const L = B.weak(); let rows = []; try { await Promise.all([...new Set(L.map(x => x[0]))].map(B.load)); rows = B.byIds(L.map(x => x[1])); } catch (e) { busy = false; return; } if (rows.length) launch(rows, { weak: true }, true); else busy = false; }

  /* ═════════ the story ═════════ */
  const DRILL = [
    { i: 'drill0', n: 0, S: null, s: '', q: 'للتدريب: مَن الطبيب الحقيقي هنا؟', o: ['دكتور بطة', 'بطة استعارت سمّاعة', 'بطة حفظت الدورات ليلة الامتحان', 'بطة تقول: «الأسئلة سهلة»', 'أنت، بعد هذا الامتحان'], a: 4, k: 'والبقية بطّ بمعاطف مستعارة. هيا إلى الأسئلة الحقيقية!', e: [['', 'الطبيب الحقيقي هنا هو **أنت**. البقية بطّ بمعاطف مستعارة.']] },
    { i: 'drill1', n: 1, S: null, s: '', q: 'للتدريب: كل ما يلي صحيح عن دكتور بطة، ما عدا:', o: ['سمّاعته لا تعمل', 'يصف الماء لكل داء', 'تخرّج في كلية الطب', 'معنى Quack طبيب دجّال', 'يهرب عند أول حقنة'], a: 2, k: 'لم يدخل كلية طبّ في حياته. هيا إلى الأسئلة الحقيقية!', e: [['', 'دكتور بطة **لم يدخل كلية الطب**. الأربعة الباقية صحيحة عنه.']] }];
  function intro(done) {
    show($('start'), false); let sk = $('skip'); if (!sk) { sk = document.createElement('button'); sk.id = 'skip'; sk.className = 'btn line'; sk.textContent = 'تخطَّ القصة'; sk.style.cssText = 'position:fixed;left:14px;top:calc(12px + var(--sat));min-height:44px;font-size:15px;padding:4px 16px 6px'; document.body.append(sk); sk.onclick = () => { clearTimeout(sayT); hush(); G.tutor = null; G.boss = null; G.doc = null; done(); }; } show(sk);
    const wide = G.form === 'round', bs = wide ? 1.15 : .98; G.tutorShip = false;
    GM.tutorial([
      { who: 'boss', ms: 5200, txt: 'أنا دكتور بطة! كل أجوبة الدورات صارت في جيبي، ولن يراها أحد قبل الامتحان!', go() { S.play('boss'); setTimeout(() => S.play('laugh'), 700); G.boss = { x: G.w / 2, y: -240, tx: G.w / 2, ty: G.h * .36, t: 1.3, hp: 0, max: 0, hit: 0, s: bs, talk: 1, mood: 'smug' }; } },
      { who: 'doc', ms: 5600, txt: 'اسمه بالإنكليزية **Quack**: صوت البطة، ومعناها أيضًا **الطبيب الدجّال**. وأنا د. أثر، جئتُ أساعدك.', go() { S.play('doc'); const b = G.boss; if (b) { b.mood = 'panic'; b.talk = 0; b.s *= .72; b.tx = G.w * (wide ? .78 : .72); b.ty = Math.max(G.h * (wide ? .3 : .2), 236 * b.s + 10); } G.doc = { x: -100, y: G.h * .6, t: 0, s: wide ? .8 : .62, out: 0 }; } },
      { who: 'doc', ms: 6400, txt: 'كل بطة من عصابته تحمل خيارًا. هذه المحقنة لك: **أصِب من تحمل الجواب** حتى ينفجر معطفها، قبل أن يصلوا إليك!', go() { S.play('warp'); const b = G.boss; if (b) { b.ty = -300; b.tx = G.w * 1.2; } S.play('laugh'); G.tutorShip = true; G.ship.in = 0; G.ship.x = G.w / 2; } }
    ], done);
  }
  const mouseUser = () => matchMedia('(hover:hover) and (pointer:fine)').matches;
  const howTo = () => mouseUser() ? (G.form === 'round' ? 'حرّك الماوس نحو البطة، ثم اضغط باستمرار حتى تنفجر' : 'ضع المؤشر على البطة، ثم اضغط باستمرار حتى تنفجر') : 'ضع إبهامك أسفل الخط وارفعه نحو البطة لتُطلق، أو المس البطة نفسها';

  /* ═════════ question panel ═════════ */
  const stemEl = $('stem'), qEl = $('q');
  function stem(q, o) {
    const n = q.q.length, m = meta(q.S), c = []; qEl.className = n > 190 ? 'xl' : n > 125 ? 'l' : n > 78 ? 'm' : ''; qEl.dir = dir(q.q); qEl.innerHTML = mark(q); show($('qa'), false);
    show($('how'), !!o.drill); if (o.drill) { c.push('<span class="hot">سؤال تدريبي</span>'); $('how').textContent = howTo(); } else { if (o.again) c.push('<span class="vs">فرصة ثانية ×2</span>'); c.push(`<span>${esc(m.name)}</span>`, `<span>${esc(q.s)}</span>`); if (q.r) c.push('<span class="hot">مكرّر</span>'); if (q.d) c.push('<span class="vs">خلافي</span>'); }
    $('chips').innerHTML = c.join(''); stemEl.classList.toggle('neg', !!q.n); show(stemEl); replay(stemEl); tip(''); announce(q.q + ' الخيارات: ' + q.o.map((o, i) => LET[i] + ': ' + o).join('، '));
  }
  const stemBottom = () => stemEl.hidden ? Math.max(66, $('hud').offsetTop + $('hud').offsetHeight + 6) : $('hud').offsetTop + stemEl.offsetTop + stemEl.offsetHeight, clearStem = () => { show(stemEl, false); tip(''); };
  function solved(i) { const q = G.q, el = $('qa'); announce('أصبت. الجواب ' + LET[i] + ': ' + q.o[i]); el.innerHTML = `<b>${LET[i]}</b><span>${esc(q.o[i])}</span>`; el.dir = dir(q.o[i]); show(el); show($('how'), false); replay(el); tip(''); }
  function struck() { stemEl.classList.remove('shake'); void stemEl.offsetWidth; stemEl.classList.add('shake'); }

  /* ═════════ HUD ═════════ */
  const HEART = '<svg viewBox="0 0 28 26"><path d="M14 24C4 17 1.500 12 1.500 7.800 1.500 4 4.300 1.500 7.600 1.500c2.700 0 5 1.600 6.400 4 1.400-2.400 3.700-4 6.400-4 3.300 0 6.100 2.500 6.100 6.300 0 4.200-2.500 9.200-12.500 16.200z" fill="#ff5a73" stroke="#120c33" stroke-width="3" stroke-linejoin="round"/><path d="M6 8.500c0-1.700 1-2.800 2.400-3" stroke="#fff" stroke-width="2.400" fill="none" stroke-linecap="round"/></svg>';
  $('hearts').innerHTML = HEART.repeat(3); $('arcs').innerHTML = fpSvg(); const hs = [...$('hearts').children], as = [...$('arcs').querySelectorAll('path')]; let shown = 0;
  function hud(bump) { $('hearts').setAttribute('aria-label', 'القلوب: ' + Math.max(0, G.hearts) + ' من 3'); $('arcs').setAttribute('aria-label', G.fever > 0 ? 'وضع الأثر: نقاط مضاعفة' : 'سلسلة الإصابات: ' + G.arcs + ' من 5'); hs.forEach((h, i) => h.classList.toggle('off', i >= G.hearts)); const full = G.fever > 0; as.forEach((p, i) => p.classList.toggle('on', i < G.arcs)); $('arcs').classList.toggle('full', full); if (bump) { $('arcs').classList.remove('bump'); void $('arcs').offsetWidth; $('arcs').classList.add('bump'); } $('mult').textContent = full ? 'نقاط ×2' : G.streak > 1 ? 'سلسلة ' + G.streak : ''; const pr = $('prog'), showProg = G.sessionMode === 'complete' && G.poolTotal > 0 && !(G.opts && G.opts.weak); show(pr, showProg); if (showProg) { pr.textContent = num(G.progX) + ' من ' + num(G.poolTotal); pr.setAttribute('aria-label', 'تقدم الإكمال: ' + G.progX + ' من ' + G.poolTotal + (G.again ? '، والسؤال الحالي عودة إضافية' : '')); } }
  let lowAt = -9; const low = () => { if (G.t - lowAt > 1.6) { lowAt = G.t; tip('نفدت الجرعات', 1500); } };
  function tank(x, y, s) {
    const g = $('cv').getContext('2d'), v = Math.floor(G.ammo), L = v < 17 && G.fever <= 0, side = x > G.w - 118 ? -1 : 1, px = x + side * (128 * s + 25), py = y + 36 * s; g.save(); g.font = D.FONT(19, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'ltr'; g.lineJoin = 'round'; g.strokeStyle = 'rgba(18,12,51,.95)'; g.lineWidth = 6; const t = G.fever > 0 ? '∞' : String(v); if (L) g.globalAlpha = .6 + .4 * Math.sin(G.t * 11); g.strokeText(t, px, py); g.fillStyle = L ? '#ff8494' : G.fever > 0 ? '#ffd24a' : '#a9f7ff'; g.fillText(t, px, py); g.font = D.FONT(12, 700); g.lineWidth = 4; g.direction = 'rtl'; g.strokeText('جرعة', px, py + 17); g.fillStyle = '#dfe9ff'; g.fillText('جرعة', px, py + 17); g.restore();
  }
  let cheerT = 0; function cheer(t) { const c = $('cheer'); c.textContent = t; c.style.top = (G.line - 58) + 'px'; show(c); replay(c); clearTimeout(cheerT); cheerT = setTimeout(() => show(c, false), 1500); }
  let banT = 0; function banner(a, b) { const el = $('banner'); el.children[0].textContent = a; el.children[1].textContent = b || ''; const low = !['rest', 'launch', 'story', 'menu'].includes(G.phase); el.classList.toggle('mini', low); el.style.top = low ? Math.max(G.line - (G.form === 'round' ? 104 : 96), say.hidden ? 0 : (sayRect || say.getBoundingClientRect()).bottom + 6) + 'px' : ''; show(el); replay(el); clearTimeout(banT); banT = setTimeout(() => show(el, false), 2100); }
  let tipT = 0; function tip(t, ms) { const el = $('tip'); clearTimeout(tipT); if (!t) return show(el, false); el.textContent = t; el.style.top = (G.line + (G.form === 'round' ? -56 : -72)) + 'px'; show(el); replay(el); if (ms) tipT = setTimeout(() => show(el, false), ms); }
  const holdHint = () => tip('ابقَ ضاغطًا حتى تنفجر', 1500);

  /* ═════════ speech ═════════ */
  const say = $('say'); let sayT = 0, who = '', lastSay = null, sayRect = null, focusRect = null;   // measured once when shown; per-frame getBoundingClientRect forces layout
  function rearmSay() { if (!lastSay || say.hidden) return; clearTimeout(sayT); const f = say.children[1]; f.style.animationDuration = lastSay.ms + 'ms'; replay(f); sayT = setTimeout(() => { if (G.phase === 'story' && !G.paused && !document.hidden) GM.tutorNext(); }, lastSay.ms); }
  function speak(w, txt, ms, story) {
    who = w; lastSay = { w, txt, ms, story }; say.className = w; say.children[0].innerHTML = md(txt); say.children[0].dir = dir(txt); const wide = G.form === 'round', f = say.children[1]; f.style.animationDuration = ms + 'ms'; replay(f); show(say); replay(say);
    if (w === 'boss') { say.classList.add('up'); const b = G.boss, bw = Math.min(430, G.w - 36); say.style.cssText = `left:${(G.w - bw) / 2}px;width:${bw}px;top:${story ? G.h * .36 + 158 * b.s : G.h * .405 + 152 * b.s}px`; }
    else { const x = wide ? Math.max(130, G.w / 2 - 230) : story ? 118 : 104, bw = wide ? 540 : G.w - x - 14; say.style.cssText = `left:${x}px;width:${Math.min(bw, G.w - x - 14)}px;top:${story ? G.h * (wide ? .42 : .4) : stemBottom() + (wide ? 66 : 26)}px`; }
    sayRect = say.getBoundingClientRect();
    clearTimeout(sayT); if (story) sayT = setTimeout(() => { if (G.phase === 'story' && !G.paused && !document.hidden) GM.tutorNext(); }, ms);
  }
  const hush = () => { show(say, false); sayRect = null; clearTimeout(sayT); };
  function docSpot(focus) { const wide = G.form === 'round'; if (focus) { if (!wide) return [-170, G.h * .3, .5]; const r = focusRect || $('focus').getBoundingClientRect(); return [Math.max(78, r.left - 92), r.top + 150, .84]; } if (!say.hidden && who === 'doc') { const r = sayRect || say.getBoundingClientRect(); const s = wide ? .72 : G.phase === 'story' ? .52 : .46; return [r.left - (wide ? 82 : 53), Math.max(r.top + r.height / 2 + 6, stemBottom() + 158 * s), s]; } return [wide ? G.w / 2 - 312 : 47, stemBottom() + (wide ? 90 : 78), wide ? .72 : .46]; }
  const farY = () => say.hidden ? stemBottom() + 120 : (sayRect || say.getBoundingClientRect()).bottom + 46;

  /* ═════════ the learning moment ═════════ */
  const LAB = { 'نقطة امتحانية': '', 'فائدة': '', 'تنبيه': 'warn', 'ممنوع': 'warn', 'تصحيح': 'warn' };
  const bullets = e => e.map(([l, t]) => l ? `<p class="tag ${LAB[l] || ''}" dir="${dir(t)}"><i>${esc(l)}</i>${md(t)}</p>` : `<p dir="${dir(t)}">${md(t)}</p>`).join('');
  function focus(q, picks, why) {
    const el = $('focus'), wide = G.form === 'round', d = G.gold; $('fWhy').textContent = why === 'late' ? (picks.length ? 'وصلوا قبل الطلقة الثانية. الجواب:' : 'وصلوا قبل أن تصيب. الجواب:') : q.n ? 'العبارة المطلوبة:' : 'الجواب الصحيح:'; $('fAns').innerHTML = `${LET[q.a]}. ${esc(q.o[q.a])}`; $('fAns').dir = dir(q.o[q.a]); $('fBody').innerHTML = bullets(q.e); $('fBody').scrollTop = 0; requestAnimationFrame(more); $('fTip').textContent = 'أو أصِب البطة الذهبية';
    show($('face'), !wide); show(el); replay(el); const top = stemBottom() + 9; if (wide) { const wd = Math.min(640, G.w - 480); el.style.cssText = `left:${Math.max(168, G.w / 2 - wd / 2 - 60)}px;right:auto;width:${wd}px;margin:0;top:${top}px;max-height:${G.line - top + 26}px`; } else el.style.cssText = `top:${top}px;max-height:${Math.max(210, G.line - d.h * 1.04 - 14 - 34 * G.u - top)}px`; focusRect = el.getBoundingClientRect(); tip('');
  }
  const more = e => { const b = e && e.target && e.target.classList ? e.target : $('fBody'); b.classList.toggle('more', b.scrollHeight - b.scrollTop - b.clientHeight > 10); }; $('fBody').addEventListener('scroll', more, { passive: true });
  const unfocus = () => { show($('focus'), false); focusRect = null; clearStem(); };
  const goldSpot = d => G.form === 'round' ? [Math.min(G.w - d.w / 2 - 26, (focusRect || $('focus').getBoundingClientRect()).right + d.w / 2 + 44), G.line - d.h / 2 - 22] : [G.w / 2, G.line - d.h * .52 - 12];

  /* ═════════ pause · revive ═════════ */
  function pause(v) { G.paused = v; document.body.classList.toggle('paused', v); show($('pauseV'), v); icons(); if (v) { B.flush(); GM.saveSession(); const comp = GM.completeMode(); show($('bSaveExit'), comp); $('bEnd').textContent = comp ? 'إنهاء وعرض النتيجة' : 'إنهاء الجولة'; clearTimeout(cheerT); clearTimeout(banT); show($('cheer'), false); show($('banner'), false); } if (!v && G.phase === 'story') rearmSay(); }
  $('bPause').onclick = () => { S.play('ui'); pause(true); }; $('bResume').onclick = () => { S.boot(); pause(false); }; $('bEnd').onclick = () => { S.play('ui'); show($('pauseV'), false); show($('flat'), false); G.paused = false; document.body.classList.remove('paused'); if (!G.log.length) { if (GM.completeMode()) B.session.clear(); return home(); } show($('focus'), false); hush(); GM.finish('stop'); };
  $('bSaveExit').onclick = () => { S.play('ui'); GM.saveSession(); show($('pauseV'), false); G.paused = false; document.body.classList.remove('paused'); home(); };
  $('tSfx').onclick = () => { S.boot(); S.mute(!S.muted); icons(); }; $('tMus').onclick = () => { S.boot(); S.setMusic(!S.music); icons(); }; $('bGo').onclick = () => { S.boot(); GM.skipFocus(); };
  function flatline(cb) { hush(); show($('flat')); $('bRevive').onclick = () => { show($('flat'), false); cb(); }; $('bStop').onclick = () => { show($('flat'), false); GM.finish(G.hearts <= 0 ? 'hull' : 'ammo'); }; }
  function home() { GM.quit(); shown = 0; $('score').textContent = '0'; document.body.classList.remove('paused'); for (const id of ['hud', 'end', 'review', 'share', 'focus', 'banner', 'cheer', 'tip', 'pauseV', 'flat']) show($(id), false); hush(); clearStem(); show($('start')); sync(); }

  /* ═════════ result ═════════ */
  const RANKS = [[0, 'متدرّب على المحقنة'], [700, 'مناوب ليلي'], [1600, 'مقيم سنة أولى'], [3000, 'نجم الإسعاف'], [5000, 'اختصاصي بط'], [8000, 'رئيس قسم البط'], [12500, 'رعب العصابة'], [19000, 'بصمة لا تُمحى']];
  let sum = null;
  function end(r) {
    const first = r.log.filter(x => x.r === 2).length, n = r.n, miss = r.log.filter(x => x.r < 2), rank = RANKS.filter(x => r.score >= x[0]).pop()[1], C = {}; for (const x of miss) { const k = x.q.S + '|' + x.q.c; C[k] = (C[k] || 0) + (x.r ? 1 : 2); } const wk = Object.entries(C).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([k]) => { const [s, c] = k.split('|'), m = meta(s), ch = m.ch[+c]; return ch.startsWith(m.name) || s === 'ms' ? ch : `${m.name}: ${ch}`; });
    const keys = [...new Set(r.log.map(x => x.q.S))]; sum = { ...r, first, rank, miss, acc: n ? Math.round(100 * first / n) : 0, keys: keys.length ? keys : sel.slice(), streak: r.bestStreak, mode: G.opts && G.opts.weak ? 'ما أفلت منك' : ['صيد الصحيحة', 'صيد الخاطئة', 'صيد مختلط'][G.opts ? G.opts.mode : mode] + ' · ' + (G.sessionMode === 'complete' ? 'إكمال' : 'نجاة'), subj: G.opts && G.opts.weak ? keys.map(k => meta(k).name).join(' + ') : G.opts && G.opts.keys && G.opts.keys.length < ALL.length ? G.opts.keys.map(k => meta(k).name).join(' + ') : 'كل مواد ' + blockName(block), sky: keys.length === 1 ? keys[0] : 'menu' };
    const why = { ammo: 'فرغت المحقنة من الجرعات', hull: 'وصلت العصابة إلى المركبة', clear: 'أنهيت كل الأسئلة المختارة!', stop: 'أنهيت الجولة بنفسك' }[r.why], el = $('end'), next = RANKS.find(x => x[0] > r.score);
    show($('hud'), false); el.innerHTML = `<div class="endc"><button class="ib home" id="eHome" aria-label="الشاشة الرئيسية"><svg viewBox="0 0 24 24"><path d="M4 11.500L12 4.500l8 7M6.500 10v9.500h11V10"/></svg></button><div class="ea"><canvas id="hero" width="640" height="300"></canvas><p class="why">${why}</p><h2 class="rank">${rank}</h2><div class="pts" id="pts">0</div>${r.isBest ? '<div class="newb">أعلى نتيجة لك حتى الآن</div>' : `<p class="why">${next ? `بقي ${num(next[0] - r.score)} نقطة إلى رتبة «${next[1]}»` : ''}</p>`}</div>
      <div class="eb"><div class="tri"><div><b>${first}/${n}</b>من أول طلقة</div><div><b>${r.bestStreak}</b>أطول سلسلة</div><div><b>${sum.acc}%</b>الدقة</div></div>
      <div class="acts"><button class="btn gold${miss.length && first ? '' : ' wd'}" id="eRev">${miss.length ? `راجع ما أفلت (${miss.length})` : `راجع ما أصبت (${first})`}</button>${miss.length && first ? `<button class="btn line" id="eHit">راجع ما أصبت (${first})</button>` : ''}<button class="btn line" id="eShare">شارك الإنجاز</button><button class="btn line" id="eAgain">جولة جديدة</button></div>
      ${wk.length ? `<div class="weakc"><h2>أكثر ما أفلت منك</h2>${wk.map(x => `<div>${esc(x)}</div>`).join('')}<a href="${INDEX}" target="_blank" rel="noopener noreferrer">افتح ملفات هذه المواد في القناة</a></div>` : ''}</div></div>`; hero = $('hero').getContext('2d');
    show(el); el.scrollTop = 0; const p = $('pts'), t0 = performance.now(); (function up(t) { const k = clamp((t - t0) / 1100, 0, 1); p.textContent = num(Math.round(r.score * (1 - Math.pow(1 - k, 3)))); if (k < 1 && !el.hidden) requestAnimationFrame(up); })(t0);
    $('eRev').onclick = () => { S.play('ui'); review(); }; if ($('eHit')) $('eHit').onclick = () => { S.play('ui'); review(true); }; $('eShare').onclick = () => { S.play('ui'); share(); }; $('eAgain').onclick = () => { if (G.opts && G.opts.weak) launch(G.opts.rows, { weak: true }); else launch(null); }; $('eHome').onclick = () => { S.play('ui'); home(); };
  }

  /* ═════════ review: the misses one by one, then one-line sparks of what was hit ═════════ */
  function review(hits) {
    const el = $('review'), M = sum.miss.filter((x, i, a) => a.findIndex(y => y.q.i === x.q.i) === i), H = sum.log.filter(x => x.r === 2); let i = hits ? M.length : 0; show($('end'), false); show(el);
    const close = () => { show(el, false); show($('end')); };
    function sparks() {
      el.innerHTML = `<div class="rev"><div class="top"><span>شرح ما أصبت (${H.length})</span></div>${H.length ? `<ul class="flash">${H.map(x => `<li><small>${esc(meta(x.q.S).name)} · ${esc(x.q.s)}</small><div class="hq" dir="${dir(x.q.q)}">${mark(x.q)}</div><div class="a" dir="${dir(x.q.o[x.q.a])}">${esc(x.q.o[x.q.a])}</div><div class="k" dir="rtl">${md(x.q.k)}</div>${x.q.e.length > 1 ? `<details><summary>الشرح الكامل</summary><div class="body">${bullets(x.q.e)}</div></details>` : ''}</li>`).join('')}</ul>` : '<p class="why">لم تُصب سؤالًا من أول طلقة في هذه الجولة. جولة ثانية وستفعل.</p>'}<button class="btn gold" id="rEnd">عودة إلى النتيجة</button></div>`; $('rEnd').onclick = () => { S.play('ui'); close(); };
    }
    function card() {
      if (i >= M.length) return sparks(); const x = M[i], q = x.q; el.innerHTML = `<div class="rev"><div class="top"><span>${i + 1} من ${M.length}</span><div class="dots">${M.map((_, j) => `<i class="${j <= i ? 'on' : ''}"></i>`).join('')}</div><button class="ib" id="rX" aria-label="إغلاق"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
        <article class="card" id="rC"><div class="hd" dir="${dir(q.q)}"><small dir="rtl">${esc(meta(q.S).name)} · ${esc(meta(q.S).ch[q.c])} · ${esc(q.s)}</small>${mark(q)}</div><div class="body"><ol class="opts" style="padding:0 0 10px">${q.o.map((o, j) => `<li class="${j === q.a ? 'y' : x.picks.includes(j) ? 'x' : ''}" dir="${dir(o)}"><b>${LET[j]}</b><span>${esc(o)}${j === q.a ? '<span class="vh"> (الصحيحة)</span>' : x.picks.includes(j) ? '<span class="vh"> (اخترتها)</span>' : ''}</span></li>`).join('')}</ol>${bullets(q.e)}</div></article>
        <div class="acts" style="padding:0 0 8px"><button class="btn gold" id="rOk">صارت عندي</button><button class="btn line" id="rNo">أعِدها لي</button></div></div>`;
      const bd = el.querySelector('.card .body'); bd.addEventListener('scroll', more, { passive: true }); requestAnimationFrame(() => more({ target: bd }));
      const c = $('rC'), go = keep => { S.play(keep ? 'ui' : 'pick'); if (!keep) B.setWeak(B.weak().filter(w => w[1] !== q.i)); c.style.transition = 'transform .22s,opacity .22s'; c.style.transform = `translateX(${keep ? -120 : 120}%) rotate(${keep ? -9 : 9}deg)`; c.style.opacity = 0; setTimeout(() => { i++; card(); }, 200); };
      $('rOk').onclick = () => go(false); $('rNo').onclick = () => go(true); $('rX').onclick = () => { S.play('ui'); close(); }; let sx = null, sy = 0, dx = 0;
      c.onpointerdown = e => { if (e.pointerType === 'mouse') return; sx = e.clientX; sy = e.clientY; dx = 0; }; c.onpointermove = e => { if (sx == null) return; const mx = e.clientX - sx; if (Math.abs(mx) > 12 && Math.abs(mx) > Math.abs(e.clientY - sy) * 1.4) { dx = mx; c.style.transform = `translateX(${dx}px) rotate(${dx / 34}deg)`; } }; c.onpointerup = c.onpointercancel = () => { if (sx == null) return; sx = null; if (Math.abs(dx) > 90) go(dx < 0); else c.style.transform = ''; };
    }
    card();
  }

  /* ═════════ share ═════════ */
  async function share() {
    const el = $('share'); el.innerHTML = '<div class="pop"><p>تُجهَّز البطاقة…</p></div>'; show(el); let cv, url; try { cv = await window.SHARE.card(sum); url = cv.toDataURL('image/png'); } catch (e) { cv = null; } const txt = window.SHARE.text(sum);
    el.innerHTML = `<div class="pop" role="dialog" aria-modal="true" aria-label="مشاركة الإنجاز">${url ? `<img alt="بطاقة الإنجاز" src="${url}">` : ''}<p>${url ? 'احفظ البطاقة أو صوّر الشاشة، وضعها في تعليقات منشور اللعبة.' : 'انسخ النص وضعه في تعليقات منشور اللعبة.'}</p><div class="tog"><button class="btn gold" id="sSave">احفظ الصورة</button><button class="btn line" id="sCopy">انسخ النص</button></div><a class="lnk" href="${CHANNEL}" target="_blank" rel="noopener noreferrer">إلى قناة الفريق t.me/Athar_MD</a><button class="btn line" id="sX">إغلاق</button></div>`;
    $('sX').onclick = () => show(el, false); $('sCopy').onclick = async () => { const ok = await copyText(txt); $('sCopy').textContent = ok ? 'نُسخ النص' : 'انسخه يدويًا من الأسفل'; if (!ok && !$('sTxt')) { const t = document.createElement('textarea'); t.id = 'sTxt'; t.readOnly = true; t.value = txt; t.rows = 5; t.style.cssText = 'width:100%;border-radius:14px;padding:10px;font:inherit'; $('sCopy').closest('.pop').append(t); t.focus(); t.select(); } S.play('ui'); };
    const sv = $('sSave'); if (!cv) { show(sv, false); return; } let dl = null; if (window.claude && window.claude.use) { try { dl = await window.claude.use('downloads'); } catch (e) { } if (!dl) { show(sv, false); return; } }
    sv.onclick = () => cv.toBlob(async b => { S.play('ui'); const name = 'AtharShoot.png'; sv.textContent = 'جارٍ الحفظ…'; try { if (dl) { await dl.save({ filename: name, data: b }); sv.textContent = 'حُفظت'; } else { const f = new File([b], name, { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] }) && matchMedia('(pointer:coarse)').matches && !window.AtharShootAndroid) { await navigator.share({ files: [f], text: txt }); sv.textContent = 'حُفظت'; } else if (window.AtharShootAndroid) { const done = await new Promise(res => { const to = setTimeout(() => { document.removeEventListener('atharshoot:save-result', h); res(false); }, 15000); const h = e => { clearTimeout(to); document.removeEventListener('atharshoot:save-result', h); res(!!(e.detail && e.detail.ok)); }; document.addEventListener('atharshoot:save-result', h); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }); sv.textContent = done ? 'حُفظت' : 'تعذّر الحفظ'; } else { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); sv.textContent = 'حُفظت'; } } } catch (e) { sv.textContent = e && e.name === 'AbortError' ? 'احفظ الصورة' : 'تعذّر الحفظ'; } }, 'image/png');
  }

  /* ═════════ the start screen is alive: the gang circles the logo, the eyes follow you ═════════ */
  const gang = [0, 1, 2, 3, 4].map(i => ({ a: i / 5 * TAU, hat: D.HATS[i], inf: 0, off: 0, m: 'smug', x: 0, y: 0, s: 1 })); let mx = 0, my = 0, pupils = null, lids = null, logoKey = '', logoRect = null, storyBot = 0, pupilKey = '', lidKey = null; window.addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });
  function scene(g, G, dt) {
    const key = G.w + 'x' + G.h + '/' + $('start').scrollTop; if (key !== logoKey) { logoKey = key; logoRect = $('logo').getBoundingClientRect(); storyBot = document.querySelector('.story').getBoundingClientRect().bottom; }
    const r = logoRect, wide = G.form === 'round', cx = r.left + r.width / 2, cy = r.top + r.height * (wide ? .5 : .46), rx = Math.min(r.width * .62, G.w / 2 - 34), ry = r.height * (wide ? .58 : .5), k = (wide ? .5 : .32) * clamp(r.width / 260, .7, 1.7) * (wide ? .72 : 1);
    if (!pupils) { pupils = [...document.querySelectorAll('#logo .pupil')]; lids = [...document.querySelectorAll('#logo .lid')]; } const ex = clamp((mx - cx) / G.w * 2, -1, 1) || Math.sin(G.t * .7), ey = clamp((my - cy) / G.h * 2, -1, 1) || .3, pk = (ex * 8).toFixed(1) + ' ' + (ey * 6).toFixed(1); if (pk !== pupilKey) { pupilKey = pk; pupils.forEach(p => p.setAttribute('transform', `translate(${pk})`)); } const bl = G.t % 4.2 < .12; if (bl !== lidKey) { lidKey = bl; lids.forEach(l => l.setAttribute('transform', bl ? 'translate(0 9)' : '')); }
    const L = gang.map(d => { d.a += dt * .34; if (d.off > 0) d.off -= dt; const z = Math.sin(d.a); d.x = cx + Math.cos(d.a) * rx; d.y = cy + z * ry * .72 + Math.sin(G.t * 2.2 + d.a * 3) * 5; d.s = k * (.74 + .26 * z); d.z = z; return d; }).sort((a, b) => a.z - b.z);
    for (const d of L) { if (d.off > 0) continue; const e = clamp(1 + d.off * 2.5, 0, 1); g.save(); g.globalAlpha = (.62 + .38 * (d.z + 1) / 2); g.translate(d.x, d.y); g.scale(d.s, d.s); g.rotate(Math.cos(d.a) * .16); D.figure(g, { kind: 'gang', hat: d.hat, mood: 'smug', wing: Math.sin(G.t * 10 + d.a * 5) * .45, lx: clamp((mx - d.x) / 260, -1, 1), ly: clamp((my - d.y) / 260, -.6, 1), blink: (G.t + d.a) % 3.7 < .1 }); g.restore(); }
    if (wide) { const room = G.h - storyBot - 12, sk = Math.min(.5, room / 272); if (sk > .3) { const sx = cx - rx * .1 + clamp((mx - cx) / G.w, -1, 1) * rx * .8, sy = G.h - 184 * sk; shipX = lerp(shipX || sx, sx, 1 - Math.exp(-dt * 5)); GM.drawShip(g, shipX, sy + Math.sin(G.t * 2) * 5, sk, .72, { tilt: clamp((sx - shipX) / 340, -.3, .3) }); } }
  }
  let shipX = 0;
  function poke(x, y) { for (const d of gang) if (d.off <= 0 && Math.hypot(d.x - x, d.y - y) < 130 * d.s + 14) { d.off = 2.6; W.flash(d.x, d.y, 90, '#ffe28a', .25); W.feathers(d.x, d.y, 9, 230); W.shards(d.x, d.y, 60, 50, 7); W.ring(d.x, d.y, 70, '#ffd24a', .4, 7); S.play('pop'); S.play('quack'); S.buzz(14); G.bare.push({ x: d.x, y: d.y, vx: (x < G.w / 2 ? -1 : 1) * 190, vy: -220, t: 0, s: d.s, hat: d.hat, spin: .3 }); return; } }

  /* ═════════ per frame: score roll, Dr. Athar's face, first-play ghost thumb ═════════ */
  const face = $('face'), fg = face.getContext('2d'); let hero = null;
  /* result scene: Dr. Athar in front; the gang in its underwear if you did well, the quack still smug if not */
  function heroScene() {
    const g = hero, t = G.t, good = sum && (sum.isBest || sum.acc >= 60 || sum.score >= 3000), bird = (x, y, k, r, o) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(k, k); D.figure(g, o); g.restore(); }; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 640, 300);
    if (good) { bird(118, 176 + Math.sin(t * 5) * 9, .66, -.2 + Math.sin(t * 9) * .07, { kind: 'gang', bare: true, hat: 'mirror', mood: 'panic', wing: Math.sin(t * 26) * .7, lx: 0, ly: .4 }); bird(528, 172 + Math.sin(t * 5.6 + 2) * 9, .66, .2 + Math.sin(t * 8 + 1) * .07, { kind: 'gang', bare: true, hat: 'grad', mood: 'dizzy', wing: Math.sin(t * 24 + 1) * .7, lx: 0, ly: .4 }); }
    else bird(500, 178 + Math.sin(t * 2.4) * 5, .78, .05 + Math.sin(t * 2) * .03, { kind: 'boss', mood: t % 5 < 1.6 ? 'laugh' : 'smug', wing: Math.sin(t * 4) * .15, lx: -.8, ly: .1, tilt: Math.sin(t * 3) * .04 });
    bird(good ? 322 : 236, 160 + Math.sin(t * 3) * 6, 1.02, Math.sin(t * 1.6) * .03, { kind: 'doc', mood: good ? 'happy' : 'calm', wing: Math.sin(t * 9) * .2, point: good ? -.9 + Math.sin(t * 7) * .16 : -.4, flame: .6 + .3 * Math.sin(t * 30), blink: t % 3.3 < .1, lx: good ? 0 : .7, ly: .1 });
  }
  function frame(g, G, dt) {
    if (Math.abs(shown - G.score) > .5) { shown = lerp(shown, G.score, 1 - Math.exp(-dt * 9)); if (Math.abs(shown - G.score) < 1) shown = G.score; $('score').textContent = num(Math.round(shown)); }
    if (hero && !$('end').hidden) heroScene();
    if (!$('focus').hidden) { fg.setTransform(1, 0, 0, 1, 0, 0); fg.clearRect(0, 0, 150, 150); fg.translate(75, 82 + Math.sin(G.t * 3) * 2); fg.scale(.94, .94); D.head(fg, { kind: 'doc', mood: 'calm', talk: Math.sin(G.t * 16) > .2 && G.pt < 3.2, blink: G.t % 3.2 < .1, lx: -.4, ly: .3 }); }
    if (G.drill === 'on' && G.phase === 'play' && !G.ptr && !G.fired && G.keyIdx < 0 && !G.paused) {   // the gesture, shown where the hand will make it
      const k = (G.t * .5) % 1, e = k < .25 ? 0 : clamp((k - .25) / .35, 0, 1), m = e * e * (3 - 2 * e), mouse = mouseUser(), d = G.ducks[Math.floor(G.ducks.length / 2)], x0 = G.w / 2 + 64, y0 = G.h - 44, x = lerp(x0, mouse && d ? d.x + 40 : x0, m), y = lerp(y0, mouse && d ? d.y + 26 : G.line - Math.min(120, G.h * .15), m), on = k > .62 ? .5 + .5 * Math.sin((k - .62) * 60) : 0;
      g.save(); g.globalAlpha = k > .9 ? (1 - k) / .1 : Math.min(1, k * 8); if (mouse) { g.translate(x, y); if (on) { g.strokeStyle = '#ffd24a'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 12 + on * 12, 0, TAU); g.stroke(); } g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 30); g.lineTo(8, 23); g.lineTo(13, 35); g.lineTo(19, 32); g.lineTo(14, 21); g.lineTo(24, 20); g.closePath(); g.fillStyle = '#fff'; g.strokeStyle = '#120c33'; g.lineWidth = 3; g.lineJoin = 'round'; g.stroke(); g.fill(); }
      else { g.fillStyle = `rgba(255,255,255,${.24 + on * .2})`; g.strokeStyle = on ? '#ffd24a' : '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 25 + on * 3, 0, TAU); g.fill(); g.stroke(); g.setLineDash([2, 9]); g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y + 30); g.stroke(); } g.restore();
    }
  }
  function resized() { sayRect = null; focusRect = null; logoKey = '';
    // a phone on its side has no room for the flock to travel
    const low = G.h < 470 && G.w > G.h * 1.25; show($('turn'), low); if (low) { const touch = matchMedia('(pointer:coarse)').matches; $('turnT').textContent = touch ? 'أدِر هاتفك عموديًا' : 'كبّر النافذة قليلًا'; $('turnP').textContent = touch ? 'اللعبة مصمّمة للّعب بإبهام واحد.' : 'يحتاج السرب إلى مسافة أطول ليطير.'; if (!G.paused && !['menu', 'dead'].includes(G.phase) && !G.over) pause(true); }
    if (!$('focus').hidden && G.gold && G.q) focus(G.q, G.picks, 'miss'); }

  GM.attach({ stem, stemBottom, clearStem, solved, struck, hud, low, tank, cheer, banner, tip, say: speak, hush, docSpot, farY, focus, unfocus, goldSpot, pause, flatline, end, holdHint, scene, poke, frame, resized });

  /* ═════════ go ═════════ */
  async function boot(saved) {
    /* Cold start (v1.2.4, poster splash v1.2.6): the splash (#boot) covers only the critical path —
       menu DOM, both Rubik subsets, planet icons, the 11 gang-duck sprites
       the menu parade draws, and the first canvas frame — then the menu is
       interactive. The other 42 sprites (boss/doc/ship/planets/chicks…)
       warm up in idle chunks behind the menu and are force-finished when
       انطلق is pressed (launch → A.ensure). Waiting for all 53 before
       revealing (v1.2.3) sat on the splash ~10s on a real phone. Every wait
       is capped well under a second except the gang sprites, and all caps
       run in parallel, so the worst case is ~1.2s + two frames. */
    const bootT0 = performance.now();
    const wait = (p, ms) => Promise.race([Promise.resolve(p).catch(() => { }), new Promise(r => setTimeout(r, ms))]);
    const scaleOf = k => n => n.startsWith('planet_') ? 1.6 * k : n.startsWith('ship_') || n.startsWith('fp_') ? .8 * k : n.startsWith('boss_') || n === 'flask' ? 1.1 * k : n === 'feather' || n === 'orb' ? .7 * k : n.startsWith('doc_') ? 1 * k : .85 * k;
    let scale = null;
    try {
      if (saved && saved.sel) { sel = saved.sel; mode = saved.mode === undefined ? 2 : saved.mode; } const k = Math.min(2, window.devicePixelRatio || 1); scale = scaleOf(k); buildStart(); GM.resize(); W.goto('menu', true); GM.run();
      const fonts = document.fonts ? Promise.all([document.fonts.load('700 16px Rubik', 'بطة'), document.fonts.load('900 16px Rubik', 'AtharShoot 123')]) : 0;
      const planets = Promise.all([...document.querySelectorAll('.world img')].map(im => im.decode ? im.decode().catch(() => { }) : 0));
      const gang = ['duck_wing', 'duck_body', 'duck_head', 'duck_eyes', 'duck_lid_smug', 'duck_beak_shut', 'hat_mirror', 'hat_cap', 'hat_glasses', 'hat_grad', 'hat_bow'];
      await Promise.all([wait(A.load(scale, gang), 1200), wait(fonts, 600), wait(planets, 600)]);
    } catch (e) { /* degraded art/fonts: the game still runs */ }
    try { GM.resize(); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); } catch (e) { }
    const splashLeft = 900 - (performance.now() - bootT0);   // poster splash: brief minimum so it never flashes unreadably; critical path itself unchanged
    if (splashLeft > 0) await new Promise(r => setTimeout(r, splashLeft));
    /* v1.2.8 single splash: inside the APK a native overlay already shows
       the poster (one size, from the first frame). Hide the web #boot
       instantly under that still-opaque overlay, mark ready so the menu is
       live underneath, then let native fade its overlay once. In a browser
       there is no bridge and #boot fades as before. */
    const bridge = window.AtharShootAndroid;
    if (bridge && bridge.splashDone) {
      const b = $('boot'); if (b) { b.style.transition = 'none'; b.style.display = 'none'; }
      document.documentElement.dataset.ready = '1';
      try { bridge.splashDone(matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { }
    } else document.documentElement.dataset.ready = '1';
    if (scale) A.defer(scale);                    // warm the rest behind the live menu
  }
  const hot = window.claude && window.claude.hot; try { hot && hot.snapshot && hot.snapshot(() => ({ sel, mode })); } catch (e) { } hot && hot.ready ? hot.ready(boot) : boot(hot && hot.data);
  window.UI = { launch, home, end, review, share };
})();
