/* AtharShoot — from a link to an icon on the home screen, and from there to playing without internet.
   Works only in the released copy (tools/release.py); in the project folder this file does nothing. */
(function () {
  'use strict';
  const rel = document.querySelector('meta[name=release]'), $ = id => document.getElementById(id); if (!rel || window.top !== window || !window.isSecureContext || !/^https?:$/.test(location.protocol)) return;
  const S = window.SND, T = window.STORE, G = window.GAME.G, ua = navigator.userAgent, touch = navigator.maxTouchPoints > 1;
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touch), android = /Android/.test(ua), samsung = /SamsungBrowser/.test(ua), firefox = /Firefox|FxiOS/.test(ua), mac = /Macintosh/.test(ua) && !touch, safari = /Safari/.test(ua) && !/Chrome|Chromium|CriOS|FxiOS|EdgiOS|Edg\//.test(ua);
  const app = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  // a page opened inside a chat app: it cannot be installed there, and what is won there is easily lost
  const chat = !app && (/Telegram|FBAN|FBAV|Instagram|WhatsApp|; ?wv\)/i.test(ua) || !!(window.TelegramWebviewProxy || window.TelegramWebview) || (ios && !/Safari\//.test(ua)));
  const I = { share: '<path d="M12 15V3.500M7.500 7.500L12 3l4.500 4.500M7 11H5v10h14V11h-2"/>', add: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.500v7M8.500 12h7"/>', dots: '<path d="M12 5.500v.01M12 12v.01M12 18.500v.01"/>', more: '<path d="M5.500 12v.01M12 12v.01M18.500 12v.01"/>', bars: '<path d="M5 7h14M5 12h14M5 17h14"/>', get: '<path d="M4 6h8M4 6v11h16v-4M17 3v7M13.800 7.300L17 10.500l3.200-3.200M9 21h6"/>', home: '<path d="M4 11.500L12 4.500l8 7M6.500 10v9.500h11V10"/>', out: '<path d="M10 5H5v14h14v-5M13.500 4.500H19.500V10.500M19 5l-8.500 8.500"/>' };
  const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`, LINK = location.href.split(/[?#]/)[0]; let ask = null, saved = false;

  /* ---------- the steps of each device ---------- */
  function guide() {
    if (ios && (chat || !safari)) return { copy: true, t: 'افتح اللعبة في Safari أولًا', s: [`اضغط الزر الأصفر لنسخ الرابط.`, `افتح <b>Safari</b> والصق الرابط، وستظهر لك هناك خطوات التثبيت.`], n: 'التثبيت على الآيفون يتم من Safari. النتائج التي تجمعها هنا لا تنتقل إليه.' };
    if (ios) return { t: 'ثبّت اللعبة على الآيفون', s: [`اضغط زر المشاركة ${ic('share')} في Safari. إن لم يظهر فاضغط ${ic('more')} أولًا.`, `انزل في القائمة واختر <b>إضافة إلى الشاشة الرئيسية</b> ${ic('add')}`, `اضغط <b>إضافة</b>، ثم افتح AtharShoot من شاشتك الرئيسية. أول فتح يحتاج إنترنت.`], n: 'ثبّتها قبل أن تلعب، فنتائج المتصفح لا تنتقل إلى الأيقونة.' };
    if (android && chat) return { t: 'افتح اللعبة في المتصفح أولًا', s: [`أنت الآن داخل تطبيق آخر، والتثبيت يحتاج المتصفح نفسه. اضغط الزر الأصفر، أو انسخ الرابط والصقه في <b>Chrome</b>.`, `بعد أن تفتح في المتصفح اضغط <b>ثبّت اللعبة</b> أعلى الشاشة.`], n: 'النتائج التي تجمعها هنا لا تنتقل إلى المتصفح.' };
    if (samsung) return { t: 'ثبّت اللعبة على هاتفك', s: [`اضغط القائمة ${ic('bars')} أسفل المتصفح.`, `اختر <b>إضافة الصفحة إلى</b> ${ic('add')}، ثم <b>الشاشة الرئيسية</b>. وقد تجد أيقونة التثبيت ${ic('get')} في شريط العنوان.`, `افتح AtharShoot من شاشتك الرئيسية. أول فتح يحتاج إنترنت.`] };
    if (android) return { t: 'ثبّت اللعبة على هاتفك', s: [`اضغط القائمة ${ic('dots')} أعلى Chrome.`, `اختر <b>تثبيت التطبيق</b> أو <b>الإضافة إلى الشاشة الرئيسية</b> ${ic('get')}`, `افتح AtharShoot من شاشتك الرئيسية. أول فتح يحتاج إنترنت.`], n: 'لا تجد الخيار؟ ربما فتحت الرابط داخل تيليجرام. انسخ الرابط والصقه في Chrome.' };
    if (mac && safari) return { t: 'ثبّت اللعبة على الماك', s: [`من شريط القوائم اضغط <b>ملف</b>.`, `اختر <b>إضافة إلى Dock</b>.`, `افتح AtharShoot من Dock. أول فتح يحتاج إنترنت.`] };
    if (firefox) return { t: 'ثبّت اللعبة على اللابتوب', s: [`انسخ الرابط وافتحه في <b>Chrome</b> أو <b>Edge</b>.`, `اضغط أيقونة التثبيت ${ic('get')} في شريط العنوان، ثم <b>تثبيت</b>.`] };
    return { t: 'ثبّت اللعبة على اللابتوب', s: [`اضغط أيقونة التثبيت ${ic('get')} في طرف شريط العنوان، في Chrome أو Edge.`, `اضغط <b>تثبيت</b>.`, `افتح AtharShoot من سطح المكتب أو قائمة ابدأ.`] };
  }
  function panel() {
    const g = guide(), el = $('inst'), go = ask ? '<button class="btn gold" id="iGo">ثبّت الآن</button>' : android && chat ? `<a class="btn gold" id="iOut" href="intent://${LINK.replace(/^https?:\/\//, '')}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(LINK)};end">افتح في Chrome</a>` : g.copy ? '<button class="btn gold" id="iCopy">انسخ الرابط</button>' : '';
    el.innerHTML = `<div class="pop" role="dialog" aria-modal="true" aria-label="تثبيت اللعبة"><img src="icons/icon-192.png" width="84" height="84" alt=""><h2>${ask ? 'ثبّت اللعبة' : g.t}</h2>${ask ? '<p>تصير لها أيقونة على جهازك، وتعمل بعدها دون إنترنت، وتبقى نتائجك محفوظة.</p>' : `<ol class="steps">${g.s.map(s => `<li><span>${s}</span></li>`).join('')}</ol>${g.n ? `<p class="note">${g.n}</p>` : ''}`}${go}<div class="tog${g.copy ? ' one' : ''}">${g.copy ? '' : '<button class="btn line" id="iCopy">انسخ الرابط</button>'}<button class="btn line" id="iX">${chat ? 'العب هنا' : 'لاحقًا'}</button></div></div>`;
    el.hidden = false; const shut = () => { el.hidden = true; S.play('ui'); }; $('iX').onclick = shut; el.onclick = e => { if (e.target === el) shut(); };
    $('iCopy').onclick = async () => { let ok = false; try { await navigator.clipboard.writeText(LINK); ok = true; } catch (e) { const a = document.createElement('textarea'); a.value = LINK; a.readOnly = true; a.style.cssText = 'position:fixed;inset:auto 0 0 0;opacity:0'; document.body.append(a); a.focus(); a.select(); try { a.setSelectionRange(0, LINK.length); } catch (_) { } try { ok = document.execCommand('copy'); } catch (_) { } a.remove(); } $('iCopy').textContent = ok ? 'نُسخ الرابط' : 'انسخه يدويًا من الأسفل'; if (!ok && !$('iLink')) { const t = document.createElement('input'); t.id = 'iLink'; t.readOnly = true; t.value = LINK; t.dir = 'ltr'; t.style.cssText = 'width:100%;border-radius:12px;padding:10px;font:inherit;text-align:left'; el.querySelector('.pop').append(t); t.focus(); t.select(); } };
    if ($('iGo')) $('iGo').onclick = async () => { const a = ask; ask = null; el.hidden = true; a.prompt(); const r = await a.userChoice.catch(() => null); if (r && r.outcome === 'accepted') done(); };
  }
  const done = () => { $('bInst').hidden = true; note('ثُبّتت. افتحها من شاشتك', 6000); };
  let nt = 0; function note(t, ms) { const n = $('offl'); clearTimeout(nt); n.textContent = t; n.hidden = !t; if (ms) nt = setTimeout(() => { n.hidden = true; }, ms); }

  if (!app) {
    const b = $('bInst'); b.hidden = false; b.onclick = () => { S.boot(); S.play('pick'); panel(); };
    window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; }); window.addEventListener('appinstalled', done);
    // iPhone and chat apps: what is won here stays here, so say it once before the first round
    if ((chat || ios) && T.get('as.inst', '0') !== '1') { T.set('as.inst', '1'); panel(); }
  }

  /* ---------- keeping the game on the device ---------- */
  if (!('serviceWorker' in navigator)) return; const SW = navigator.serviceWorker, had = !!SW.controller; let moved = false;
  const keep = () => { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { }); };
  function ready() { if (saved) return; saved = true; if (app) { keep(); if (T.get('as.off', '0') !== '1') { T.set('as.off', '1'); note('محفوظة على جهازك، تعمل دون إنترنت', 7000); } else note(''); } }
  SW.addEventListener('message', e => { const m = e.data || {}; if (m.ready) ready(); else if (m.saved && app && !had) note(m.saved < m.all ? `تُحفَظ للعب دون إنترنت ${Math.round(100 * m.saved / m.all)}%` : ''); });
  // a new version takes over only on the start screen, never in the middle of a round
  // (the browser may take half a minute to hand over; if a round has started meanwhile, it waits for the way back home)
  let fresh = false; const renew = () => { if (fresh && !moved && G.phase === 'menu' && $('inst').hidden) { moved = true; location.reload(); } };
  SW.addEventListener('controllerchange', () => { fresh = had; renew(); }); document.addEventListener('click', () => setTimeout(() => { swap(); renew(); }, 60));
  let reg = null, looked = 0; const swap = () => { if (reg && reg.waiting && had && G.phase === 'menu') reg.waiting.postMessage('go'); };
  const seen = new WeakSet(), follow = () => { const n = reg.installing; if (n && !seen.has(n)) { seen.add(n); n.addEventListener('statechange', () => { if (n.state === 'installed') swap(); if (n.state === 'redundant' && !saved && app) note('لم يكتمل الحفظ، ابقَ متصلًا بالإنترنت', 8000); }); } };
  async function look() { try { if (!reg) { reg = await SW.register('sw.js', { updateViaCache: 'none' }); reg.addEventListener('updatefound', follow); follow(); if (reg.active && had) ready(); } else await reg.update(); looked = Date.now(); swap(); } catch (e) { } }
  if (document.readyState === 'complete') look(); else window.addEventListener('load', look);
  window.addEventListener('online', look); document.addEventListener('visibilitychange', () => { if (document.hidden) return; swap(); if (Date.now() - looked > (saved ? 36e5 : 2e4)) look(); });
})();
