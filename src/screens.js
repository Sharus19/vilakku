import { useState } from 'react';
import { Pressable, Switch, TextInput, View } from 'react-native';
import { Sky, countdown, data, monthlyTime, next, nextStep, on, quiet, weekday } from './logic';
import { Button, Card, Check, H, Lamp, Page, Row, T, useTheme } from './ui';

const MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const short = (today, k) => (k <= today ? 'now' : countdown(today, k));

export function Today({ m, state, save, open }) {
  const c = useTheme(), [undo, setUndo] = useState(null), f = next(m), q = quiet(m, state.kin);
  const n = f ? Math.max(0, Sky.gap(m.today, f.k)) : 99, s = f && (f.kin || !q) ? nextStep(f, state.done, m.today) : null;
  const near = 1 - Math.min(n, 30) / 30; // 0 a month away, close to 1 the day before
  const also = [...on(m, m.today).filter(x => x !== f).map(x => x.n), ...m.monthly(m.today).map(x => [x, monthlyTime(x, m.today, m.c)].filter(Boolean).join('. '))];
  const later = m.days.filter(x => x.k > m.today && x !== f && !x.small).slice(0, 3);
  return (
    <Page>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}><T color={c.soft}>{`${weekday(m.today)}, ${m.today}`}</T><Pressable accessibilityRole="button" accessibilityLabel={`City: ${m.c.n}. Change`} hitSlop={12} onPress={() => open({ type: 'city' })} style={{ minHeight: 44, justifyContent: 'center' }}><T w={600} color={c.link}>{m.c.n}</T></Pressable></View>
      <Pressable accessibilityRole="button" disabled={!f} onPress={() => open({ type: 'festival', id: f.id })} style={{ alignItems: 'center', gap: 4 }}>
        <Lamp flame={n === 0 ? 1 : 0.38 + 0.5 * near} glow={q || !f ? 0 : n === 0 ? 1 : 0.1 + 0.7 * near} />
        <T brand w={700} size={68} center style={{ marginTop: 12, letterSpacing: -1 }}>{f ? countdown(m.today, f.k) : ''}</T>
        <T brand w={600} size={30} center>{f ? f.n : 'Vilakku'}</T>
        <T size={17} color={c.soft} center>{!f ? '' : n === 0 && f.e !== f.k ? `Until ${f.e}` : `${weekday(f.k)}, ${f.k}`}</T>
      </Pressable>
      {s ? <Card style={{ paddingVertical: 8 }}><Check on={false} label={s.text} note={s.d === m.today ? 'Do today' : `Do by ${s.d}`} onPress={() => { save(x => ({ done: [...x.done, s.key] })); setUndo(s.key); }} /></Card> : null}
      {undo && state.done.includes(undo) ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><T size={15} color={c.soft}>Marked done.</T><Button quiet title="Undo" onPress={() => { save(x => ({ done: x.done.filter(y => y !== undo) })); setUndo(null); }} /></View> : null}
      {q ? <T size={15} color={c.soft}>{`First year for ${q.name}. Festival checklists are hidden.`}</T> : null}
      {also.length ? <Pressable accessibilityRole="button" onPress={() => open({ type: 'day', k: m.today })}><Card><T size={15} color={c.soft}>Also today</T>{also.map(x => <T key={x}>{x}</T>)}</Card></Pressable> : null}
      <View><H>Coming up</H>{later.map((x, i) => <Row key={x.id} first={!i} title={x.n} tamil={x.t} note={`${weekday(x.k)}, ${x.k}`} right={short(m.today, x.k)} onPress={() => open({ type: 'festival', id: x.id })} />)}<Row title="Sun, moon and Rahu kalam" right="Today" onPress={() => open({ type: 'day', k: m.today })} /></View>
    </Page>
  );
}

export function Calendar({ m, open }) {
  const c = useTheme(), cap = m.last.slice(0, 7), [mo, setMo] = useState(m.today.slice(0, 7)), [y, mm] = mo.split('-').map(Number), count = new Date(Date.UTC(y, mm, 0)).getUTCDate();
  const move = d => { let a = y, b = mm + d; if (b < 1) { b = 12; a--; } if (b > 12) { b = 1; a++; } setMo(`${a}-${String(b).padStart(2, '0')}`); };
  const cells = [...Array(Sky.wday(`${mo}-01`)).fill(null), ...Array.from({ length: count }, (_, i) => `${mo}-${String(i + 1).padStart(2, '0')}`)]; while (cells.length % 7) cells.push(null);
  const list = cells.filter(Boolean).flatMap(k => [...on(m, k).filter(f => f.k === k).map(f => ({ k, f })), ...m.monthly(k).map(n => ({ k, n }))]);
  const arrow = (t, l, d, off) => <Pressable accessibilityRole="button" accessibilityLabel={l} disabled={off} onPress={() => move(d)} style={{ width: 48, height: 48, borderRadius: 12, backgroundColor: c.card, alignItems: 'center', justifyContent: 'center', opacity: off ? 0.4 : 1 }}><T size={21}>{t}</T></Pressable>;
  return (
    <Page>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>{arrow('←', 'Previous month', -1, mo <= `${m.today.slice(0, 4)}-01`)}<View><H size={30} center>{`${MN[mm - 1]} ${y}`}</H><T size={15} color={c.soft} center>{`${data.TMONTH[Sky.month(`${mo}-01`, m.c)]} to ${data.TMONTH[Sky.month(`${mo}-${count}`, m.c)]}`}</T></View>{arrow('→', 'Next month', 1, mo >= cap)}</View>
      <View style={{ gap: 4 }}>
        <View style={{ flexDirection: 'row' }}>{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => <T key={d} size={13} color={c.soft} center style={{ flex: 1 }}>{d}</T>)}</View>
        {Array.from({ length: cells.length / 7 }, (_, w) => <View key={w} style={{ flexDirection: 'row', gap: 4 }}>{cells.slice(w * 7, w * 7 + 7).map((k, i) => { if (!k) return <View key={i} style={{ flex: 1 }} />; const f = on(m, k), o = m.monthly(k), big = f.length > 0; return (
          <Pressable key={k} accessibilityRole="button" accessibilityLabel={`${k}. ${[...f.map(x => x.n), ...o].join(', ') || 'Nothing special'}`} onPress={() => open(f.length === 1 && !o.length ? { type: 'festival', id: f[0].id } : { type: 'day', k })} style={{ flex: 1, height: 52, borderRadius: 12, alignItems: 'center', paddingTop: 8, backgroundColor: big ? c.red : c.card, borderWidth: 2, borderColor: k === m.today ? c.ink : big ? c.red : c.card }}>
            <T size={17} w={600} color={big ? '#fff' : c.ink} maxFontSizeMultiplier={1.2} style={{ lineHeight: 20 }}>{+k.slice(8)}</T>{o.length ? <View style={{ width: 6, height: 6, borderRadius: 3, marginTop: 4, backgroundColor: big ? '#fff' : c.link }} /> : null}
          </Pressable>); })}</View>)}
      </View>
      <T size={15} color={c.soft}>Red days are festivals and family days. A dot is a monthly prayer or fast.</T>
      <Card>{list.length ? list.map(({ k, f, n }, i) => <Row key={k + (f ? f.id : n)} first={!i} title={f ? f.n : n} tamil={f ? f.t : ''} note={`${weekday(k)}, ${k}`} onPress={() => open(f ? { type: 'festival', id: f.id } : { type: 'day', k })} />) : <T>Nothing marked this month.</T>}</Card>
    </Page>
  );
}

export function Family({ m, state, save, open, canAlert, onAlerts }) {
  const c = useTheme(), kin = state.kin.map(p => [p, m.days.find(f => f.kin && f.kin.id === p.id && f.e >= m.today)]).sort((a, b) => ((a[1]?.k || '9') < (b[1]?.k || '9') ? -1 : 1));
  return (
    <Page>
      <H size={30}>{state.family ? `${state.family} family` : 'Our family'}</H>
      <T>Add each person once. Vilakku works out star birthdays, and every day to keep for those who have passed away.</T>
      {kin.length ? <Card>{kin.map(([p, f], i) => <Row key={p.id} first={!i} title={p.name} note={f ? `${f.title}, ${f.k}` : ''} right={f ? short(m.today, f.k) : ''} onPress={() => open({ type: 'person', id: p.id })} />)}</Card> : null}
      <Button title="Add a person" onPress={() => open({ type: 'add' })} />
      <Card><Row first title="Life's big moments" note="Baby, marriage, home, funerals" onPress={() => open({ type: 'life' })} /></Card>
      <H>Settings</H>
      <Card style={{ gap: 12 }}>
        <T w={600}>Family name</T>
        <TextInput accessibilityLabel="Family name" defaultValue={state.family} maxLength={40} onEndEditing={e => save({ family: e.nativeEvent.text.trim() })} style={{ minHeight: 48, borderWidth: 1, borderColor: c.soft, borderRadius: 12, paddingHorizontal: 12, fontSize: 17, color: c.ink, backgroundColor: c.bg }} />
        {canAlert ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><View style={{ flex: 1 }}><T w={600}>Reminders</T><T size={15} color={c.soft}>For each preparation step, and the evening before.</T></View><Switch accessibilityLabel="Reminders" value={state.alerts} trackColor={{ true: c.red }} onValueChange={onAlerts} /></View> : null}
      </Card>
      <T size={15} color={c.soft}>Everything stays on this phone. This is a first draft, not yet reviewed by Amma.</T>
    </Page>
  );
}
