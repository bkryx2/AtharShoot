/* AtharShoot — which question comes next.
   Every question carries a weight (last ten sessions, repeated, important…), so the
   valuable ones surface first and more often while every other one stays in the pool.
   A missed idea returns after 12 questions, a second miss after 15, and never a
   third time in the same session: by then it lives in «ما أفلت منك» instead.
   The deck state is serializable so a completion session can stop and resume. */
(function () {
  'use strict';
  const S = window.STORE, cache = {};
  const J = (k, d) => { try { const v = JSON.parse(S.get(k, '')); return v == null ? d : v; } catch (e) { return d; } };
  const plain = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  const num = v => Number.isFinite(+v) ? Math.max(0, +v) : 0;
  const strs = v => Array.isArray(v) ? v.filter(x => typeof x === 'string') : [];
  async function load(k) {
    if (cache[k]) return cache[k]; const inl = document.getElementById('d-' + k); let rows;
    if (inl) rows = JSON.parse(inl.textContent); else { const r = await fetch('data/' + k + '.json'); if (!r.ok) throw new Error('data ' + r.status); rows = await r.json(); }
    for (const r of rows) r.S = k; return cache[k] = rows;
  }
  /* what this student already met: id → [times right, times missed, last day].
     Stored values are sanitized on load: a corrupted type must never break a round. */
  const seen = plain(J('as.seen', {}));
  for (const k of Object.keys(seen)) { const s = seen[k]; if (!Array.isArray(s)) { delete seen[k]; continue; } seen[k] = [num(s[0]), num(s[1]), num(s[2])]; }
  const today = () => Math.floor(Date.now() / 864e5);
  let flushT = 0;
  const flush = () => { clearTimeout(flushT); flushT = 0; S.set('as.seen', JSON.stringify(seen)); };
  /* seen can hold the whole bank: stringifying it on every answer is a visible hitch
     at the question transition. Coalesce writes; flush() itself stays immediate for
     pagehide/pause/quit, so nothing is lost when the app actually goes away. */
  const flushSoon = () => { if (!flushT) flushT = setTimeout(flush, 1200); };
  function note(q, ok) { const s = seen[q.i] || [0, 0, 0]; s[ok ? 0 : 1]++; if (ok) s[1] = Math.max(0, s[1] - 1); s[2] = today(); seen[q.i] = s; flushSoon(); }
  if (window.addEventListener) { window.addEventListener('pagehide', flush); document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); }); }
  function live(q) {                         // weight right now, for this student
    const s = seen[q.i]; let w = q.w; if (!s) return w; const age = today() - s[2];
    if (s[1] > 0) return w * 1.7; return w * (age > 4 ? .5 : age > 1 ? .28 : .12);
  }
  /* weighted order without repetition: key = random^(1/weight) */
  function deck(rows) { return rows.map(q => [Math.pow(Math.random(), 1 / Math.max(.02, live(q))), q]).sort((a, b) => b[0] - a[0]).map(x => x[1]); }
  /* a fresh copy of the question with its options shuffled and the key remapped,
     so the answer's letter is uniform instead of following the bank's bias.
     The original row (and its id/history) is never mutated. A saved permutation
     can be replayed so a restored review shows the options as they were played. */
  function present(q, perm) {
    let order = Array.isArray(perm) && perm.length === q.o.length && perm.every((v, i, a) => Number.isInteger(v) && v >= 0 && v < q.o.length && a.indexOf(v) === i) ? perm.slice() : q.o.map((_, i) => i);
    if (!Array.isArray(perm)) for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    return Object.assign({}, q, { o: order.map(i => q.o[i]), a: order.indexOf(q.a), perm: order, orig: q });
  }
  /* ret = how many times this idea has already returned (0 = first showing).
     A miss schedules return ret+1 after 12 (first) or 15 (second) questions;
     a miss on the second return schedules nothing. Sibling substitution keeps
     the same ret lineage, so the cap holds even when a sibling stands in. */
  const RETURN_AT = [12, 15];
  function make(rows, saved) {
    const byId = new Map(rows.map(q => [q.i, q]));
    let D, back = [], n = 0, groups = new Set(), recent = [], done = new Set();
    if (saved && typeof saved === 'object') {
      const used = new Set();
      D = strs(saved.deck).filter(id => byId.has(id) && !used.has(id) && used.add(id)).map(id => byId.get(id));
      back = (Array.isArray(saved.back) ? saved.back : []).filter(x => x && typeof x.id === 'string' && byId.has(x.id) && !used.has(x.id))
        .map(x => { used.add(x.id); return { q: byId.get(x.id), at: num(x.at), ret: Math.min(2, Math.floor(num(x.ret)) || 1) }; });
      n = Math.floor(num(saved.n)); groups = new Set(Array.isArray(saved.groups) ? saved.groups.filter(x => typeof x === 'number' || typeof x === 'string') : []);
      recent = strs(saved.recent).slice(-2); done = new Set(strs(saved.done).filter(id => byId.has(id)));
    } else D = deck(rows);
    const mark = q => { if (q.t != null) groups.add(q.t); recent.push(q.S + q.c); if (recent.length > 2) recent.shift(); };
    const okQ = (q, strict) => !(q.t != null && groups.has(q.t)) && !(strict && recent.length > 1 && recent.every(r => r === q.S + q.c));
    return {
      total: rows.length, left: () => D.length, pending: () => back.length,
      doneCount: () => done.size, isDone: id => done.has(id),
      complete(q) { if (q && byId.has(q.i)) done.add(q.i); },
      state() {
        return { n, deck: D.map(q => q.i), back: back.map(x => ({ id: x.q.i, at: x.at, ret: x.ret })),
          groups: [...groups], recent: recent.slice(), done: [...done] };
      },
      next() {                               // a due return comes first, even past the pool's end
        n++; const b = back.findIndex(x => x.at <= n); if (b >= 0) { const x = back.splice(b, 1)[0]; mark(x.q); return { q: x.q, again: true, ret: x.ret }; }
        let at = D.findIndex((q, i) => i < 60 && okQ(q, true));
        if (at < 0) at = D.findIndex(q => okQ(q, true));          // widen beyond the first 60 before breaking a constraint
        if (at < 0) at = D.findIndex(q => okQ(q, false));         // then relax the chapter rule, keep the topic rule
        if (at < 0) at = D.length ? 0 : -1;
        const q = at >= 0 ? D.splice(at, 1)[0] : null;
        if (!q) { if (back.length) { const x = back.shift(); mark(x.q); return { q: x.q, again: true, ret: x.ret }; } return null; }
        mark(q); return { q, again: false, ret: 0 };
      },
      missed(q, ret) {                       // prefer a sibling question on the same idea
        ret = Math.floor(num(ret)); if (ret >= 2) return false;
        const sib = q.t != null ? D.findIndex(x => x.S === q.S && x.t === q.t) : -1; let r = q.orig || q;
        if (sib >= 0) r = D.splice(sib, 1)[0];
        if (back.some(x => x.q.i === r.i)) return false;
        back.push({ q: r, at: n + RETURN_AT[ret], ret: ret + 1 }); return true;
      },
      pullMissed() { if (!back.length) return null; const x = back.shift(); return { q: x.q, ret: x.ret }; }
    };
  }
  const weakList = () => { const v = J('as.weak', []); return Array.isArray(v) ? v.filter(x => Array.isArray(x) && typeof x[0] === 'string' && typeof x[1] === 'string') : []; };

  /* a saved completion session (as.session): everything needed to resume where
     the student stopped. Sanitized on load like as.seen — a corrupted value
     must never break the menu, it simply reads as "no saved session". */
  function cleanSession(v) {
    if (!v || typeof v !== 'object' || Array.isArray(v) || v.v !== 1) return null;
    const known = Array.isArray(window.META) ? window.META.map(m => m.k) : null;
    const keys = strs(v.keys).filter(k => !known || known.includes(k));
    if (!keys.length || !v.deck || typeof v.deck !== 'object') return null;
    const log = (Array.isArray(v.log) ? v.log : []).filter(x => x && typeof x.id === 'string').map(x => ({
      id: x.id, picks: Array.isArray(x.picks) ? x.picks.filter(p => Number.isInteger(p) && p >= 0 && p < 9) : [],
      r: [0, 1, 2].includes(x.r) ? x.r : 0, why: typeof x.why === 'string' ? x.why : undefined,
      again: !!x.again, ret: Math.min(2, Math.floor(num(x.ret))),
      perm: Array.isArray(x.perm) ? x.perm.filter(p => Number.isInteger(p) && p >= 0 && p < 9) : undefined }));
    const cur = v.cur && typeof v.cur === 'object' && typeof v.cur.id === 'string'
      ? { id: v.cur.id, again: !!v.cur.again, ret: Math.min(2, Math.floor(num(v.cur.ret))), resolved: !!v.cur.resolved } : null;
    return { v: 1, at: num(v.at), keys, mode: [0, 1, 2].includes(v.mode) ? v.mode : 2,
      speed: v.speed === 'hard' ? 'hard' : 'easy', total: Math.floor(num(v.total)),
      deck: v.deck, cur, log, score: Math.floor(num(v.score)), streak: Math.floor(num(v.streak)),
      bestStreak: Math.floor(num(v.bestStreak)), right: Math.floor(num(v.right)), n: Math.floor(num(v.n)),
      hearts: Math.min(3, Math.floor(num(v.hearts))), ammo: Math.min(999, num(v.ammo)),
      arcs: Math.min(5, Math.floor(num(v.arcs))), fever: Math.min(9, Math.floor(num(v.fever))),
      restAt: Math.floor(num(v.restAt)), aid: v.aid ? 1 : 0, elapsed: num(v.elapsed) };
  }
  const session = {
    load() { try { return cleanSession(J('as.session', null)); } catch (e) { return null; } },
    save(v) { try { S.set('as.session', JSON.stringify(v)); } catch (e) { /* quota: the run continues unsaved */ } },
    clear() { try { S.set('as.session', ''); } catch (e) { } }
  };
  window.BANK = {
    load, make, note, flush, seen, present, session,
    /* mode: 0 the correct one, 1 the wrong one, 2 both mixed */
    async pool(keys, mode) { const r = await Promise.all(keys.map(load)); return [].concat(...r).filter(q => mode === 2 || q.n === mode); },
    byIds: ids => { const all = [].concat(...Object.values(cache)), m = new Map(all.map(q => [q.i, q])); return ids.map(i => m.get(i)).filter(Boolean); },
    count: (keys, mode) => window.META.filter(m => keys.includes(m.k)).reduce((s, m) => s + (mode === 2 ? m.n[0] + m.n[1] : m.n[mode]), 0),
    get best() { const v = +S.get('as.best', '0'); return Number.isFinite(v) && v > 0 ? Math.floor(v) : 0; },
    set best(v) { if (Number.isFinite(+v) && +v >= 0) S.set('as.best', Math.floor(+v)); },
    weak: weakList, setWeak: v => S.set('as.weak', JSON.stringify((Array.isArray(v) ? v : []).filter(x => Array.isArray(x)).slice(0, 200)))
  };
})();
