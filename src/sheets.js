import { useState } from 'react';
import { Alert, Platform, Share, Switch, TextInput, View } from 'react-native';
import { DateField, TimeField } from './DateField';
import { Model, MONTHLY_INFO, Sky, city, countdown, data, monthlyTime, on, steps, time, weekday } from './logic';
import { Button, Card, Check, Choice, H, Sheet, T, useTheme } from './ui';

const { TMONTH, STARS, CITIES, LIFE } = data;
const confirm = (title, go) => (Platform.OS === 'web' ? go() : Alert.alert(title, 'This cannot be undone.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Remove', style: 'destructive', onPress: go }]));
const cityOptions = CITIES.map(c => [c.id, c.n]);

export function FestivalSheet({ m, id, state, save, onClose, open }) {
  const c = useTheme(), f = m.days.find(x => x.id === id), [way, setWay] = useState((f && state.ways[f.base]) || '');
  if (!f) return null;
  const g = f.kin ? 0 : Sky.gap(f.j, f.k), toggle = key => save(s => ({ done: s.done.includes(key) ? s.done.filter(x => x !== key) : [...s.done, key] }));
  const close = () => { if (!f.kin && way.trim() !== (state.ways[f.base] || '')) save(s => ({ ways: { ...s.ways, [f.base]: way.trim() } })); onClose(); };
  let watches = null;
  if (f.base === 'siva') { const a = Sky.sunTimes(f.k, m.c).set, b = Sky.sunTimes(Sky.add(f.k, 1), m.c).rise; watches = ['First', 'Second', 'Third', 'Fourth'].map((n, i) => `${n} watch: ${time(a + ((b - a) / 4) * i, m.c)}`); }
  return (
    <Sheet title={f.n} tamil={f.t} onClose={close} facts={[['Date', f.k], ['Day', weekday(f.k)], ['Countdown', f.e < m.today ? 'Past' : countdown(m.today, f.k)]]}>
      <T size={19}>{f.f}</T>
      {f.kin ? <T>{f.twin ? `It falls twice this time, also on ${f.twin}. Ask a priest which to keep.` : f.unsure ? 'The moon day skips this month, so this is the closest one. Ask a priest.' : 'Priests can count this differently, so confirm the day once.'}</T>
        : <View><T w={600} color={g ? c.amber : c.leaf}>{g ? `A day ${g < 0 ? 'earlier' : 'later'} than Jaffna` : 'Same day as Jaffna'}</T>{g ? <T>{`In Jaffna it is ${f.j}. Some temples abroad keep that date, so check with yours.`}</T> : null}</View>}
      {f.e !== f.k ? <T>{`Runs until ${f.e}.`}</T> : null}
      <Card><H>Get ready</H>{steps(f).map(s => <Check key={s.key} on={state.done.includes(s.key)} onPress={() => toggle(s.key)} label={s.text} note={(s.before === 0 ? 'On the day' : s.before < 0 ? 'The next day' : s.d) + (s.when ? `, ${s.when === 'rise' ? 'sunrise' : 'sunset'} ${time(Sky.sunTimes(s.d, m.c)[s.when], m.c)}` : '')} />)}</Card>
      {watches ? <Card style={{ gap: 4 }}><H>The night</H>{watches.map(w => <T key={w}>{w}</T>)}</Card> : null}
      {f.kin ? <Button quiet title={`See all dates for ${f.kin.name}`} onPress={() => open({ type: 'person', id: f.kin.id })} />
        : <Card style={{ gap: 10 }}><H>Our family's way</H><TextInput multiline maxLength={2000} value={way} onChangeText={setWay} placeholder="What we cook, where we go, who does what" placeholderTextColor={c.soft} accessibilityLabel="Our family's way" style={{ minHeight: 90, borderWidth: 1, borderColor: c.soft, borderRadius: 12, padding: 12, fontSize: 17, color: c.ink, backgroundColor: c.bg, textAlignVertical: 'top' }} /><T size={15} color={c.soft}>Saved when you close this.</T></Card>}
      {f.cook ? <Card style={{ gap: 4 }}><H>On the table</H><T>{f.cook}.</T></Card> : null}
      {f.fast ? <T size={15} color={c.soft}>Ask a doctor before fasting if you are pregnant, diabetic, unwell or on medication.</T> : null}
      <Button title="Share with the family" onPress={() => Share.share({ message: `${f.n}${f.t ? ` (${f.t})` : ''} is on ${weekday(f.k)}, ${f.k} in ${m.c.n}.\n${f.f}\n\n${steps(f).filter(s => s.before >= 0).map(s => `• ${s.before ? s.d + ': ' : ''}${s.text}`).join('\n')}` }).catch(() => {})} />
    </Sheet>
  );
}

export function PersonSheet({ m, id, state, save, onClose }) {
  const c = useTheme(), p = state.kin.find(x => x.id === id), [more, setMore] = useState(false);
  if (!p) return null;
  const place = city(p.city), star = p.kind === 'star', r = star ? { facts: Model.facts(p, place), days: [] } : Model.passing(p, place, m.c, m.today), f = r.facts;
  const up = r.days.filter(d => (d.e || d.k) >= m.today), main = up.filter(d => !d.small), monthly = up.filter(d => d.small);
  const line = d => `${d.k}${d.e ? ` to ${d.e}` : ''}`;
  return (
    <Sheet title={p.name} onClose={onClose} facts={star ? [['Born', p.date], ['Birth star', STARS[f.star]], ['Month', TMONTH[f.month]]] : [['Passed away', p.date], ['Moon day', Model.tlong(f.tithi)], ['Month', TMONTH[f.month]]]}>
      {star ? <T>{`The star birthday comes when ${STARS[f.star]} returns in ${TMONTH[f.month]}. Next: ${Model.yearly(p, place, m.c, m.today).day}.`}</T> : <>
        <T>{`These dates are worked out for ${m.c.n}. The day they passed counts as day 1. Confirm the main ones with your priest.`}</T>
        <Card style={{ gap: 18 }}>{main.map(d => <View key={d.id} style={{ borderLeftWidth: 3, borderLeftColor: c.red, paddingLeft: 14, gap: 2 }}><T size={15} w={600} color={c.link}>{`${line(d)}, ${weekday(d.k)}`}</T><T w={600}>{d.title}</T><T size={16}>{d.text}{d.twin ? ` It falls twice, also on ${d.twin}. Ask a priest which to keep.` : d.unsure ? ' The moon day skips this month, so this is the closest one. Ask a priest.' : ''}</T></View>)}</Card>
        {monthly.length ? <Card style={{ gap: 8 }}><H>Monthly remembrance</H><T size={15} color={c.soft}>The same moon day each month in the first year (maasikam). Some families keep only a few.</T>{more ? monthly.map(d => <T key={d.id}>{`${d.k}, ${weekday(d.k)}`}</T>) : <Button quiet title={`Show ${monthly.length} dates`} onPress={() => setMore(true)} />}</Card> : null}
        {r.firstYear ? <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><T style={{ flex: 1 }}>Keep the first year quiet. Hide festival checklists and alerts.</T><Switch value={!!p.quiet} trackColor={{ true: c.red }} onValueChange={v => save(s => ({ kin: s.kin.map(x => (x.id === id ? { ...x, quiet: v } : x)) }))} /></Card> : null}
        <Button title="Share these dates" onPress={() => Share.share({ message: `Dates to keep for ${p.name}, for ${m.c.n}\nMoon day: ${Model.tlong(f.tithi)}, month of ${TMONTH[f.month]}\n\n${main.map(d => `${line(d)}: ${d.title}`).join('\n')}\n\nPlease confirm the main dates with the priest.` }).catch(() => {})} />
      </>}
      <Button quiet title={`Remove ${p.name}`} onPress={() => confirm(`Remove ${p.name}?`, () => { onClose(); save(s => ({ kin: s.kin.filter(x => x.id !== id) })); })} />
    </Sheet>
  );
}

export function AddSheet({ m, save, onClose, open }) {
  const c = useTheme(), [p, set] = useState({ kind: 'star', name: '', date: '1960-01-01', time: '', city: '', rel: 'other', quiet: false }), [error, setError] = useState('');
  const up = x => { setError(''); set({ ...p, ...x }); }, gone = p.kind === 'tithi';
  const add = () => {
    const name = p.name.trim(), d = p.date;
    if (!name) return setError('Add a name first.');
    if (!/^\d{4}-\d\d-\d\d$/.test(d) || Number.isNaN(Date.parse(d))) return setError('Check the date.');
    if (d > m.today) return setError('That date is in the future. Check it and try again.');
    if (p.time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(p.time)) return setError('Check the time.');
    if (!p.city) return setError('Choose the closest city. It can change the moon day.');
    const id = 'p' + Date.now().toString(36); save(s => ({ kin: [...s.kin, { ...p, name, id }] })); open({ type: 'person', id });
  };
  return (
    <Sheet title="Add a person" onClose={onClose}>
      <Choice value={p.kind} onChange={kind => up({ kind, date: kind === 'tithi' && p.date === '1960-01-01' ? m.today : p.date })} options={[['star', 'Family member'], ['tithi', 'Someone who has passed away']]} />
      <View style={{ gap: 6 }}><T w={600}>Name, as your family says it</T><TextInput accessibilityLabel="Name" value={p.name} onChangeText={name => up({ name })} maxLength={60} placeholder="Ammamma" placeholderTextColor={c.soft} style={{ minHeight: 48, borderWidth: 1, borderColor: c.soft, borderRadius: 12, paddingHorizontal: 12, fontSize: 17, color: c.ink }} /></View>
      {gone ? <View style={{ gap: 8 }}><T w={600}>Who are they to the person keeping the day?</T><Choice value={p.rel} onChange={rel => up({ rel })} options={[['father', 'Father'], ['mother', 'Mother'], ['other', 'Another relative']]} /></View> : null}
      <DateField label={gone ? 'Date they passed away' : 'Date of birth'} value={p.date} onChange={date => up({ date })} max={new Date()} />
      <Check on={!!p.time} onPress={() => up({ time: p.time ? '' : '12:00' })} label="I know the time" note="The moon day can change partway through a day" />
      {p.time ? <TimeField value={p.time} onChange={t => up({ time: t })} /> : null}
      <View style={{ gap: 8 }}><T w={600}>Closest city to where it happened</T><Choice value={p.city} onChange={x => up({ city: x })} options={cityOptions} /></View>
      {gone ? <Check on={p.quiet} onPress={() => up({ quiet: !p.quiet })} label="Keep the first year quiet" note="Hides festival checklists and alerts until the first thivasam" /> : null}
      {error ? <T color={c.link} w={600} accessibilityLiveRegion="polite">{error}</T> : null}
      <Button title="Add" onPress={add} />
      <T size={15} color={c.soft}>Names and dates stay on this phone.</T>
    </Sheet>
  );
}

export function DaySheet({ m, k, onClose, open }) {
  const f = on(m, k), o = m.monthly(k), s = Sky.sunTimes(k, m.c), r = Sky.rahu(k, m.c), mr = Sky.moonrise(k, m.c), c = useTheme();
  const rows = [['Sunrise', time(s.rise, m.c)], ['Sunset', time(s.set, m.c)], ['Moonrise', mr ? time(mr, m.c) : 'Not this evening'], ['Moon day at noon', Model.tlong(Sky.tithi(s.noon))], ['Star at noon', STARS[Sky.star(s.noon)]], ['Rahu kalam', `${time(r[0], m.c)} to ${time(r[1], m.c)}`]];
  return (
    <Sheet title={k === m.today ? 'Today' : weekday(k)} onClose={onClose} facts={[['Date', k], ['Tamil date', `${TMONTH[Sky.month(k, m.c)]} ${Sky.monthDay(k, m.c)}`], ['City', m.c.n]]}>
      {f.map(x => <Button key={x.id} quiet title={x.n} onPress={() => open({ type: 'festival', id: x.id })} />)}
      {o.map(n => <Card key={n} style={{ gap: 4 }}><H>{n}</H><T>{MONTHLY_INFO[n][1]}</T>{monthlyTime(n, k, m.c) ? <T w={600}>{monthlyTime(n, k, m.c)}.</T> : null}</Card>)}
      <Card>{rows.map(([a, b]) => <View key={a} style={{ paddingVertical: 8 }}><T size={15} color={c.soft}>{a}</T><T w={600}>{b}</T></View>)}</Card>
      <T size={15} color={c.soft}>Rahu kalam is one-eighth of the daylight. Many families avoid starting something new then. Calendars sometimes differ by a day on monthly fasts.</T>
    </Sheet>
  );
}

export function CitySheet({ m, save, onClose }) {
  return <Sheet title="Where are you?" onClose={onClose}><T>Festival days follow the sun and moon where you are, so a city can be a day off from Jaffna.</T><Choice value={m.c.id} onChange={x => { save({ city: x }); onClose(); }} options={cityOptions} /></Sheet>;
}

const plain = s => s.replace(/<[^>]+>/g, '');
export function LifeSheet({ onClose }) {
  const c = useTheme(), [k, setK] = useState('baby'), [, intro, list, warn] = LIFE[k];
  return (
    <Sheet title="Life's big moments" onClose={onClose}>
      <Choice value={k} onChange={setK} options={Object.keys(LIFE).map(x => [x, LIFE[x][0]])} />
      <T size={19}>{intro}</T>
      {warn ? <View style={{ borderWidth: 2, borderColor: c.link, borderRadius: 16, padding: 14 }}><T>{warn}</T></View> : null}
      <Card style={{ gap: 18 }}>{list.map(x => <View key={x[1]} style={{ borderLeftWidth: 3, borderLeftColor: c.red, paddingLeft: 14 }}><T size={15} w={600} color={c.link}>{x[0]}</T><T w={600}>{x[1]}</T><T size={16}>{plain(x[2])}</T></View>)}</Card>
      <T size={15} color={c.soft}>First draft, not yet reviewed by Amma. Customs differ by village, temple and family.</T>
    </Sheet>
  );
}
