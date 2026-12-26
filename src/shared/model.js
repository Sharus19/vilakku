// Turns a family member into the days their family keeps. Shared by the website and the iPhone app.
const Model = (() => {
  const S = typeof Sky !== 'undefined' ? Sky : require('./engine.js');
  const D = typeof TMONTH !== 'undefined' ? { TMONTH, TITHI, STARS, FEST } : require('./data.js');
  const tname = n => n === 15 ? 'Pournami' : n === 30 ? 'Amavasai' : D.TITHI[(n - 1) % 15];
  const tlong = n => n % 15 ? `${n < 15 ? 'Waxing' : 'Waning'} ${tname(n)}` : tname(n);
  const instant = (p, place) => { const [h, m] = (p.time || '12:00').split(':'); return S.local(p.date, +h + m / 60, place); };
  const memo = {};
  // p: {id, name, kind: 'star' | 'tithi', date, time, city, rel}; place: where it happened; c: where the family is now
  function facts(p, place) { const t = instant(p, place); return { t, day: p.date, month: S.month(p.date, place), tithi: S.tithi(t), star: S.star(t) }; }
  // The death tithi or birth star in the same Tamil month, for the first occurrence on or after `from`
  function yearly(p, place, c, from) {
    const key = ['y', p.kind, p.date, p.time, place.id, c.id, from].join(); if (memo[key]) return memo[key];
    const f = facts(p, place), v = p.kind === 'star' ? f.star : f.tithi, days = S.matches(p.kind, v, c, from, S.add(from, 400));
    let hit = days.filter(k => S.month(k, c) === f.month), unsure = false;
    if (!hit.length) { // the moon day skipped that month: take the one nearest the same time of year
      const y = +from.slice(0, 4), near = [y, y + 1].map(n => n + p.date.slice(4)).filter(k => k >= from)[0] || (y + 1) + p.date.slice(4);
      hit = days.slice().sort((a, b) => Math.abs(S.gap(near, a)) - Math.abs(S.gap(near, b))).slice(0, 1); unsure = true;
    }
    const first = hit[0], twin = hit[1] && S.gap(first, hit[1]) < 32 ? hit[1] : null;
    return memo[key] = { day: first, twin, unsure };
  }
  // Every date that follows a death
  function passing(p, place, c, today) {
    const key = ['p', p.date, p.time, p.rel, place.id, c.id, today].join(); if (memo[key]) return memo[key];
    const n = d => S.add(p.date, d - 1), first = yearly(p, place, c, S.add(p.date, 300)), out = [];
    const put = (id, title, k, text, extra) => out.push({ id, title, k, text, ...extra });
    put('ashes', 'Collecting the ashes', n(5), 'Often day 5, 7 or 9. Ask the funeral home about timing and local rules.', { e: n(9) });
    put('ettu', 'Eighth day (ettu)', n(8), 'Many families cook the person’s favorite food and offer it at home.');
    put('d31', '31st day (anthiyetti)', n(31), 'The rites that send the soul on its way, then veettu kiriyai at home. Families hold them between days 29 and 31, so agree the day with the priest. Thudakku usually ends after this.', { p: [[14, '', 'Agree the day and place with the priest'], [7, '', 'Tell family and friends, and arrange the meal'], [0, '', 'Anthiyetti, then veettu kiriyai at home']] });
    const f = facts(p, place), kind = { ...p, kind: 'tithi' };
    S.matches('tithi', f.tithi, c, S.add(p.date, 32), S.add(first.day, -10)).forEach((k, i) => put('m' + (i + 1), 'Monthly remembrance', k, 'The same moon day each month in the first year (maasikam). Some families keep only a few of these.', { small: 1 }));
    put('y1', 'First thivasam', first.day, 'The first yearly remembrance. Some families hold it a little earlier, so confirm with the priest.', { twin: first.twin, unsure: first.unsure });
    let from = S.add(first.day, 300); if (from < today) from = today;
    for (let i = 0; i < 3; i++) { const y = yearly(kind, place, c, from); put('y' + y.day.slice(0, 4), 'Thivasam', y.day, 'The same moon day in the same Tamil month.', { twin: y.twin, unsure: y.unsure }); from = S.add(y.day, 300); }
    if (p.rel === 'father' || p.rel === 'mother') { const fa = p.rel === 'father'; let y = Math.max(+today.slice(0, 4), +p.date.slice(0, 4)); for (let i = 0, got = 0; i < 4 && got < 2; i++, y++) { const k = S.parentDay(fa, y, c); if (k >= today && k > n(31)) { put('par' + y, fa ? 'Aadi Amavasai' : 'Chithirai Pournami', k, `The day kept for ${fa ? 'fathers' : 'mothers'} who have died.`, { shared: 1 }); got++; } } }
    return memo[key] = { facts: f, days: out.sort((a, b) => a.k < b.k ? -1 : a.k > b.k ? 1 : 0), firstYear: today <= first.day };
  }
  // Calendar entries for one person
  function events(p, place, c, today) {
    if (p.kind === 'star') { const f = facts(p, place), y = yearly(p, place, c, today); return [{ id: 'kin-' + p.id, kin: p, n: p.name + '’s star birthday', title: 'Star birthday', t: '', k: y.day, e: y.day, twin: y.twin, unsure: y.unsure, f: `Born under ${D.STARS[f.star]} in the month of ${D.TMONTH[f.month]}.`, p: [[7, '', 'Book an archanai at the temple in their name and star'], [0, '', 'Visit the temple, then celebrate']] }]; }
    const r = passing(p, place, c, today);
    return r.days.filter(d => !d.shared && (d.e || d.k) >= today).map(d => ({ id: 'kin-' + p.id + '-' + d.id, kin: p, n: `${d.title} for ${p.name}`, title: d.title, t: '', k: d.k, e: d.e || d.k, twin: d.twin, unsure: d.unsure, small: d.small, soft: d.id === 'ashes' || d.id === 'ettu', f: d.text, p: d.p || (d.small ? [[0, '', 'Light a lamp and offer a vegetarian meal in their memory']] : [[14, '', 'Call the priest to confirm the day'], [1, '', 'Shop for their favorite vegetarian dishes'], [0, '', 'Offer the meal first, then eat together']]) })).map(e => /-(ashes|ettu)$/.test(e.id) ? { ...e, p: [[1, '', e.id.endsWith('ashes') ? 'Confirm the arrangements with the funeral home and priest' : 'Shop for the meal'], [0, '', e.id.endsWith('ashes') ? 'Go together as a family' : 'Cook, offer the food first, then eat together']] } : e);
  }
  // Every festival for this year and next in city c; j is the same festival in Jaffna. `base` stays the same each year.
  const fmemo = {};
  function festivals(c, jaffna, today) {
    const y = +today.slice(0, 4), key = c.id + y; if (fmemo[key]) return fmemo[key];
    const list = [];
    for (const year of [y, y + 1]) {
      const at = x => { const o = {}; for (const id in S.RULES) o[id] = [S.festival(id, x, year)]; o.nava[1] = S.add(o.saras[0], -1); o.sashti = [S.add(o.soora[0], -5), S.add(o.soora[0], -1)]; return o; }, a = at(c), b = at(jaffna);
      for (const id of Object.keys(D.FEST)) list.push({ ...D.FEST[id], id: id + '-' + year, base: id, k: a[id][0], e: a[id][1] || a[id][0], j: b[id][0] });
    }
    // A festival replaces the monthly day it grows out of
    const hide = {}; for (const f of list) { const n = { thaiam: 'Amavasai', aadiam: 'Amavasai', chith: 'Pournami', soora: 'Sashti' }[f.base]; if (n) for (const d of [-1, 0, 1]) hide[S.add(f.k, d) + n] = 1; }
    return fmemo[key] = { list: list.sort((p, q) => (p.k < q.k ? -1 : p.k > q.k ? 1 : 0)), monthly: k => S.monthlyOn(k, c).filter(n => !hide[k + n]), last: `${y + 1}-12-31` };
  }
  return { festivals, tname, tlong, facts, yearly, passing, events };
})();
if (typeof module !== 'undefined') module.exports = Model;
