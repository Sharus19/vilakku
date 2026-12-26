import Sky from './shared/engine';
import * as data from './shared/data';
import Model from './shared/model';

export { Sky, Model, data };
const { CITIES, MONTHLY_INFO } = data;
export const city = id => CITIES.find(c => c.id === id) || CITIES[0];
export const WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const weekday = k => WD[Sky.wday(k)];
export const time = (t, c) => new Intl.DateTimeFormat('en-US', { timeZone: c.tz, hour: 'numeric', minute: '2-digit' }).format(t).toLowerCase().replace(/\u202f/g, ' ');
export const countdown = (today, k) => { const n = Sky.gap(today, k); return n <= 0 ? 'Today' : n === 1 ? '1 day' : `${n} days`; };
export function guessCity() { const z = Intl.DateTimeFormat().resolvedOptions().timeZone; return (CITIES.find(c => c.tz === z) || CITIES[0]).id; }

// Everything the screens need for one city and one day
export function build(cityId, kin, today) {
  const c = city(cityId), { list, monthly, last } = Model.festivals(c, city('jaffna'), today);
  const days = [...list, ...kin.flatMap(p => Model.events(p, city(p.city), c, today))].sort((x, y) => (x.k < y.k ? -1 : x.k > y.k ? 1 : 0));
  return { c, today, days, monthly, last };
}
export const on = (m, k) => m.days.filter(f => k >= f.k && k <= f.e);
export const next = m => m.days.find(f => f.e >= m.today && !f.soft && (!f.small || f.k === m.today));
export const quiet = (m, kin) => kin.find(p => p.kind === 'tithi' && p.quiet && p.date <= m.today && Model.passing(p, city(p.city), m.c, m.today).firstYear);
export const stepKey = (f, i) => f.k + (f.base || f.id) + i;
export const steps = f => (f.p || []).map((p, i) => ({ i, key: stepKey(f, i), d: Sky.add(f.k, -p[0]), when: p[1], text: p[2], before: p[0] }));
export const nextStep = (f, done, today) => steps(f).find(s => !done.includes(s.key) && s.d >= today) || null;
export function monthlyTime(name, k, c) {
  const s = Sky.sunTimes(k, c);
  if (name === 'Pradosham') return `Prayer around sunset, ${time(s.set, c)}`;
  if (name === 'Ekadasi') return `Fast until sunrise tomorrow, ${time(Sky.sunTimes(Sky.add(k, 1), c).rise, c)}`;
  if (name === 'Sankatahara Chaturthi') { const m = Sky.moonrise(k, c); return m ? `Moonrise is at ${time(m, c)}` : ''; }
  return '';
}
export { MONTHLY_INFO };
// One widget entry per day, changing at midnight. Mourning days stay off the lock screen.
export function widgetEntries(m, isQuiet, count = 45) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const k = Sky.add(m.today, i), f = m.days.find(x => x.e >= k && !x.soft && !x.small && !(x.kin && x.kin.kind === 'tithi'));
    if (!f) break;
    const n = Math.max(0, Sky.gap(k, f.k)), s = !isQuiet && steps(f).find(x => x.d === k);
    out.push({ date: i ? new Date(Sky.local(k, 0, m.c)) : new Date(), props: { count: countdown(k, f.k), name: f.n, step: s ? s.text : '', flame: Math.round(18 + 22 * (1 - Math.min(n, 30) / 30)) } });
  }
  return out;
}
// Local alerts at 9:00: each preparation step, and the evening before at 18:00. iOS keeps at most 64.
export function alerts(m, done, isQuiet, now = Date.now()) {
  const out = [];
  for (const f of m.days) {
    if (f.k < m.today || f.small) continue;
    const mourning = f.kin && f.kin.kind === 'tithi';
    if (!mourning && isQuiet) continue;
    const eve = Sky.local(Sky.add(f.k, -1), 18, m.c);
    if (eve > now) out.push({ at: eve, id: f.id, title: `${f.n} is tomorrow`, body: f.f });
    for (const s of steps(f)) { const t = Sky.local(s.d, 9, m.c); if (s.before > 0 && t > now && !done.includes(s.key)) out.push({ at: t, id: f.id, title: f.n, body: s.text }); }
  }
  return out.sort((a, b) => a.at - b.at).slice(0, 60);
}
