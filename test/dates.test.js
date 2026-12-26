const test = require('node:test'), assert = require('node:assert');
const Sky = require('../src/shared/engine'), Model = require('../src/shared/model'), { CITIES } = require('../src/shared/data');
const city = id => CITIES.find(c => c.id === id);
// Published dates for India. 2026: hinducalculator.com, kalyanaveedu.in. 2027: myiyer.com, tamildaycalendar.in. 2028: drikpanchang.com, hinducalculator.com.
const PUBLISHED = {
  2026: { poosam: '02-01', siva: '02-15', uthiram: '04-01', newyear: '04-14', chith: '05-01', visakam: '05-30', aadi: '07-17', aadiam: '08-12', pillai: '09-14', nava: '10-11', saras: '10-19', vijaya: '10-20', deepa: '11-08', soora: '11-15', karthi: '11-24', thaiam: '01-18' },
  2027: { pongal: '01-15', poosam: '01-22', thaiam: '02-06', siva: '03-06', uthiram: '03-22', newyear: '04-14', chith: '04-20', visakam: '05-20', aadi: '07-17', aadiam: '08-02', pillai: '09-04', nava: '09-30', saras: '10-08', vijaya: '10-09', deepa: '10-28', soora: '11-04', karthi: '12-11' },
  2028: { pongal: '01-15', thaiam: '01-26', poosam: '02-09', siva: '02-23', newyear: '04-14', pillai: '08-23', nava: '09-19', deepa: '10-17', karthi: '12-01' },
};
for (const y in PUBLISHED) test(`festivals match published dates for ${y}`, () => { for (const id in PUBLISHED[y]) assert.equal(Sky.festival(id, city('chennai'), +y), `${y}-${PUBLISHED[y][id]}`, id); });
test('Toronto dates that differ from India', () => { assert.equal(Sky.festival('pongal', city('toronto'), 2027), '2027-01-14'); assert.equal(Sky.festival('pillai', city('toronto'), 2027), '2027-09-03'); });
test('every city has every festival, in the right year, for ten years', () => { for (const c of CITIES) for (let y = 2026; y < 2036; y++) for (const id in Sky.RULES) { const k = Sky.festival(id, c, y), j = Sky.festival(id, city('jaffna'), y); assert.equal(k.slice(0, 4), String(y), `${id} ${c.id} ${y}`); assert.ok(Math.abs(Sky.gap(j, k)) <= 1, `${id} ${c.id} ${y}: ${k} against ${j}`); } });
test('day 31 counts the day of death as day 1', () => {
  const r = Model.passing({ date: '2026-01-01', time: '', rel: 'mother' }, city('jaffna'), city('jaffna'), '2026-01-02');
  assert.equal(r.days.find(d => d.id === 'd31').k, '2026-01-31');
  const first = r.days.find(d => d.id === 'y1').k; assert.ok(first > '2026-11-01' && first < '2027-03-01'); assert.ok(r.firstYear);
});
