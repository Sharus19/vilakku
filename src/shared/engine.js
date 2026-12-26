// Sun, moon and Tamil calendar for any city. All instants are UTC milliseconds; all days are 'YYYY-MM-DD' in the city's own time zone.
const Sky = (() => {
  const R = Math.PI / 180, DAY = 864e5, mod = (a, n) => ((a % n) + n) % n;
  const cent = ms => ((ms + 70000) / DAY + 2440587.5 - 2451545) / 36525;
  const MT = [[0,0,1,0,6288774],[2,0,-1,0,1274027],[2,0,0,0,658314],[0,0,2,0,213618],[0,1,0,0,-185116],[0,0,0,2,-114332],[2,0,-2,0,58793],[2,-1,-1,0,57066],[2,0,1,0,53322],[2,-1,0,0,45758],[0,1,-1,0,-40923],[1,0,0,0,-34720],[0,1,1,0,-30383],[2,0,0,-2,15327],[0,0,1,2,-12528],[0,0,1,-2,10980],[4,0,-1,0,10675],[0,0,3,0,10034],[4,0,-2,0,8548],[2,1,-1,0,-7888],[2,1,0,0,-6766],[1,0,-1,0,-5163],[1,1,0,0,4987],[2,-1,1,0,4036],[2,0,2,0,3994],[4,0,0,0,3861],[2,0,-3,0,3665],[0,1,-2,0,-2689],[2,0,-1,2,-2602],[2,-1,-2,0,2390],[1,0,1,0,-2348],[2,-2,0,0,2236]];
  const args = T => [297.8501921 + 445267.1114034 * T, 357.5291092 + 35999.0502909 * T, 134.9633964 + 477198.8675055 * T, 93.272095 + 483202.0175233 * T];
  function moon(ms) {
    const T = cent(ms), [D, M, m, F] = args(T);
    let l = 218.3164477 + 481267.88123421 * T;
    for (const [d, a, b, f, c] of MT) l += c * 1e-6 * Math.sin((d * D + a * M + b * m + f * F) * R);
    return mod(l, 360);
  }
  function moonLat(ms) {
    const [D, , m, F] = args(cent(ms)), s = x => Math.sin(x * R);
    return 5.128122 * s(F) + .280602 * s(m + F) + .277693 * s(m - F) + .173237 * s(2 * D - F) + .055413 * s(2 * D - m + F) + .046271 * s(2 * D - m - F);
  }
  function sun(ms) {
    const T = cent(ms), M = (357.52911 + 35999.05029 * T) * R;
    return mod(280.46646 + 36000.76983 * T + (1.914602 - .004817 * T) * Math.sin(M) + .019993 * Math.sin(2 * M) + .000289 * Math.sin(3 * M) - .00569, 360);
  }
  const elong = ms => mod(moon(ms) - sun(ms), 360);
  const tithi = ms => Math.floor(elong(ms) / 12) + 1;              // 1..15 waxing, 16..30 waning
  const aya = ms => 23.85709 + 1.39689 * cent(ms);                 // Lahiri
  const star = ms => Math.floor(mod(moon(ms) - aya(ms), 360) / (360 / 27));
  const sign = ms => Math.floor(mod(sun(ms) - aya(ms), 360) / 30);
  function alt(ms, c, lon, lat) {
    const T = cent(ms), e = (23.4393 - .013 * T) * R, l = lon * R, b = lat * R;
    const dec = Math.asin(Math.sin(b) * Math.cos(e) + Math.cos(b) * Math.sin(e) * Math.sin(l));
    const ra = Math.atan2(Math.sin(l) * Math.cos(e) - Math.tan(b) * Math.sin(e), Math.cos(l));
    const H = (280.46061837 + 360.98564736629 * ((ms / DAY + 2440587.5) - 2451545) + c.lon) * R - ra;
    return Math.asin(Math.sin(c.lat * R) * Math.sin(dec) + Math.cos(c.lat * R) * Math.cos(dec) * Math.cos(H)) / R;
  }
  const sunAlt = (ms, c) => alt(ms, c, sun(ms), 0), moonAlt = (ms, c) => alt(ms, c, moon(ms), moonLat(ms));
  const fm = {};
  const parts = (ms, tz) => {
    const f = fm[tz] ||= new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
    const o = {}; for (const p of f.formatToParts(ms)) o[p.type] = p.value; if (o.hour === '24') o.hour = '00'; return o;
  };
  const dayOf = (ms, c) => { const p = parts(ms, c.tz); return `${p.year}-${p.month}-${p.day}`; };
  const utc = k => Date.UTC(+k.slice(0, 4), k.slice(5, 7) - 1, +k.slice(8, 10));
  const add = (k, n) => new Date(utc(k) + n * DAY).toISOString().slice(0, 10);
  const gap = (a, b) => Math.round((utc(b) - utc(a)) / DAY), wday = k => new Date(utc(k)).getUTCDay();
  function local(k, h, c) {                                         // local clock time (hours) to an instant
    const g = utc(k) + h * 36e5; let t = g;
    for (let i = 0; i < 2; i++) { const p = parts(t, c.tz); t += g - Date.UTC(+p.year, p.month - 1, +p.day, +p.hour, +p.minute); }
    return t;
  }
  const memo = {};
  function sunTimes(k, c) {
    const id = k + c.id; if (memo[id]) return memo[id];
    const noon = local(k, 12, c), f = (a, b, up) => { for (let i = 0; i < 22; i++) { const m = (a + b) / 2; (sunAlt(m, c) > -.833) === up ? b = m : a = m; } return (a + b) / 2; };
    return memo[id] = { rise: f(noon - 11 * 36e5, noon, true), set: f(noon, noon + 11 * 36e5, false), noon };
  }
  function moonrise(k, c) {
    const a = local(k, 12, c); let p = moonAlt(a, c);
    for (let t = a + 6e5; t < a + 17 * 36e5; t += 6e5) { const q = moonAlt(t, c); if (p < .12 && q >= .12) return t; p = q; }
    return null;
  }
  const share = (f, a, b, n = 16) => { let s = 0; for (let i = 0; i < n; i++) if (f(a + (b - a) * (i + .5) / n)) s++; return s / n; };
  const month = (k, c) => mod(sign(sunTimes(k, c).set) , 12);        // 0 Chithirai .. 11 Panguni
  function monthDay(k, c) { const m = month(k, c); let n = 1, d = add(k, -1); while (month(d, c) === m && n < 33) { n++; d = add(d, -1); } return n; }
  // How strongly day k carries a given tithi or star, by the part of the day that matters for that observance
  const day = (k, c, f) => { const s = sunTimes(k, c); return share(f, s.rise, s.set); };
  const eve = (k, c, f) => { const s = sunTimes(k, c).set; return share(f, s, s + 9e6, 8); };
  const T = n => t => tithi(t) === n, N = n => t => star(t) === n;
  const atRise = (k, c, f) => { const s = sunTimes(k, c); return (f(s.rise) ? 1 : 0) + .5 * share(f, s.rise, s.rise + DAY, 12); };
  const near = (v, w, n) => { const d = mod(v - w, n); return d <= 1 || d >= n - 1; };
  const noonOf = {}, noon = (k, c) => noonOf[k + c.id] ||= (t => ({ t: tithi(t), s: star(t) }))(sunTimes(k, c).noon);
  const TITHIS = { Amavasai: [30], Pournami: [15], Sashti: [6], 'Sankatahara Chaturthi': [19], Ekadasi: [11, 26], Pradosham: [13, 28] };
  const MONTHLY = {
    Amavasai: (k, c) => day(k, c, T(30)), Pournami: (k, c) => day(k, c, T(15)),
    Sashti: (k, c) => { const s = sunTimes(k, c); return share(T(6), s.noon, s.set + 36e5); },
    'Sankatahara Chaturthi': (k, c) => { const s = sunTimes(k, c), a = T(19); if (!share(a, s.noon, s.noon + DAY / 2, 6)) return 0; const m = moonrise(k, c); return m && a(m) ? 1 : .1 * share(a, s.set, s.set + 144e5, 6); },
    Ekadasi: (k, c) => { const a = t => { const x = tithi(t); return x === 11 || x === 26; }; return atRise(k, c, a); },
    Pradosham: (k, c) => { const a = t => { const x = tithi(t); return x === 13 || x === 28; }; return eve(k, c, a); }
  };
  const raw = {}, score = (n, k, c) => raw[n + k + c.id] ??= TITHIS[n].some(v => near(noon(k, c).t, v, 30)) ? MONTHLY[n](k, c) : 0;
  const dayMemo = {};
  // The monthly prayers and fasts that fall on day k
  const monthlyOn = (k, c) => dayMemo[k + c.id] ||= Object.keys(MONTHLY).filter(n => { const q = score(n, k, c); return q > .03 && q > score(n, add(k, -1), c) && q >= score(n, add(k, 1), c); });
  const enters = m => (k, c) => month(k, c) === m && month(add(k, -1), c) !== m ? 1 : 0;
  const midday = f => (k, c) => { const n = sunTimes(k, c).noon; return share(f, n - 45e5, n + 45e5, 8); };
  // Festivals fixed by the Tamil (solar) month: [month, first Gregorian day to look at, rule]
  const SOLAR = {
    pongal: ['01-12', enters(9)], newyear: ['04-11', enters(0)], aadi: ['07-13', enters(3)],
    poosam: [9, 7, (k, c) => day(k, c, N(7))], uthiram: [11, 11, (k, c) => atRise(k, c, N(11))], visakam: [1, 15, (k, c) => atRise(k, c, N(15))], karthi: [7, 2, (k, c) => { const s = sunTimes(k, c).set; return share(N(2), s, s + 6e5, 4) + .1 * eve(k, c, N(2)); }]
  };
  // Festivals fixed by the lunar month: [sign of the sun at the new moon that opens it, days after that new moon, rule]
  const LUNAR = {
    siva: [9, 28, (k, c) => { const m = sunTimes(k, c).noon + DAY / 2; return share(T(29), m - 5e6, m + 5e6, 8); }],
    pillai: [4, 4, midday(T(4))], nava: [5, 1, (k, c) => atRise(k, c, T(1))], saras: [5, 9, (k, c) => day(k, c, T(9))],
    vijaya: [5, 10, (k, c) => { const s = sunTimes(k, c); return share(T(10), s.noon, s.set, 8); }],
    deepa: [5, 28, (k, c) => { const r = sunTimes(k, c).rise; return share(T(29), r - 54e5, r, 6); }],
    soora: [6, 6, (k, c) => { const s = sunTimes(k, c).set; return share(T(6), s - 54e5, s + 36e5, 8); }]
  };
  const MONTH_STARTS = ['04-13', '05-13', '06-13', '07-14', '08-15', '09-15', '10-16', '11-14', '12-14', '01-12', '02-11', '03-13'];
  const pickMax = (from, n, c, f) => { let b = from, s = -1; for (let i = 0; i < n; i++) { const k = add(from, i), v = f(k, c); if (v > s + 1e-9) { s = v; b = k; } } return b; };
  function newMoon(ms) { let t = ms - elong(ms) / 360 * 29.53 * DAY; for (let i = 0; i < 6; i++) { let e = elong(t); if (e > 180) e -= 360; t -= e / 360 * 29.53 * DAY; } return t; }
  const moons = {};
  // New moon opening the regular lunar month `s` in `year`. In a year with a repeated month, the second one counts.
  function lunarStart(s, year) {
    const id = s + '-' + year; if (moons[id]) return moons[id];
    let t = newMoon(Date.UTC(year, 0, 1) - 20 * DAY), hit = null;
    for (let i = 0; i < 15; i++) { const n = newMoon(t + 31 * DAY); if (sign(t + 6e4) === s && sign(n + 6e4) !== s && new Date(n).getUTCFullYear() >= year && !hit) hit = t; t = n; }
    return moons[id] = hit;
  }
  const fest = {};
  function festival(id, c, year = 2027) {
    const key = id + year + c.id; if (fest[key]) return fest[key];
    if (id === 'thaiam') return fest[key] = solarMoon(9, 30, year, c);
    if (id === 'chith') return fest[key] = parentDay(false, year, c);
    if (id === 'aadiam') return fest[key] = parentDay(true, year, c);
    if (LUNAR[id]) { const [s, n, f] = LUNAR[id], k = dayOf(lunarStart(s, year) + (n - 1) * .984 * DAY, c); 
      // If the moon day misses the hour that matters, take the day that holds most of it
      const t = { siva: 29, deepa: 29, pillai: 4, nava: 1, saras: 9, vijaya: 10, soora: 6 }[id], back = id === 'deepa' ? DAY / 2 : 0;
      return fest[key] = pickMax(add(k, -2), 6, c, (d, x) => { const a = sunTimes(d, x).rise - back; return f(d, x) + .01 * share(T(t), a, a + DAY, 12); });
    }
    const r = SOLAR[id];
    if (r.length === 2) return fest[key] = pickMax(year + '-' + r[0], 8, c, r[1]);
    // A star comes round every 27 days, so take the one nearest the month's full moon
    const [m, , f] = r, full = solarMoon(m, 15, year, c); return fest[key] = pickMax(add(full, -5), 11, c, (k, x) => { if (month(k, x) !== m) return 0; const n = sunTimes(k, x).noon; return f(k, x) + .01 * share(N(r[1]), n - DAY / 2, n + DAY / 2, 12); });
  }
  function solarMoon(m, t, year, c) { const a = year + '-' + MONTH_STARTS[m], l = matches('tithi', t, c, a, add(a, 34)); return l.find(k => month(k, c) === m) || l[0]; }
  const RULES = Object.fromEntries([...Object.keys(SOLAR), ...Object.keys(LUNAR), 'thaiam', 'chith', 'aadiam'].map(x => [x, 1]));
  // Every day from..to that carries a given birth star (0-26) or moon day (1-30)
  function matches(kind, v, c, from, to) {
    const f = kind === 'star' ? N(v) : T(v), g = k => (kind === 'star' ? near(noon(k, c).s, v, 27) : near(noon(k, c).t, v, 30)) ? day(k, c, f) : 0, out = []; let k = from, p = g(add(k, -1)), q = g(k);
    while (k <= to) { const r = g(add(k, 1)); if (q > .03 && q > p && q >= r) out.push(k); p = q; q = r; k = add(k, 1); }
    return out;
  }
  // Aadi Amavasai (fathers) or Chithirai Pournami (mothers) in any year
  function parentDay(father, y, c) { const m = father ? 3 : 0, a = y + (father ? '-07-14' : '-04-12'), l = matches('tithi', father ? 30 : 15, c, a, add(a, 38)); return l.find(k => month(k, c) === m) || l[0]; }
  const RK = [8, 2, 7, 5, 6, 4, 3];
  const rahu = (k, c) => { const s = sunTimes(k, c), e = (s.set - s.rise) / 8, n = RK[wday(k)]; return [s.rise + e * (n - 1), s.rise + e * n]; };
  function ends(ms, fn) { const v = fn(ms); let a = ms, b = ms; do { a = b; b += 36e5; } while (fn(b) === v); for (let i = 0; i < 12; i++) { const m = (a + b) / 2; fn(m) === v ? a = m : b = m; } return b; }
  return { moon, sun, elong, tithi, star, sign, sunAlt, moonAlt, sunTimes, moonrise, dayOf, add, gap, wday, local, month, monthDay, monthlyOn, festival, matches, parentDay, rahu, ends, RULES };
})();
if (typeof module !== 'undefined') module.exports = Sky;
