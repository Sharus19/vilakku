import { AnekTamil_600SemiBold } from '@expo-google-fonts/anek-tamil/600SemiBold';
import { AnekTamil_700Bold } from '@expo-google-fonts/anek-tamil/700Bold';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, AppState, Linking, Pressable, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { Sky, build, city, quiet } from './src/logic';
import { Calendar, Family, Today } from './src/screens';
import { AddSheet, CitySheet, DaySheet, FestivalSheet, LifeSheet, PersonSheet } from './src/sheets';
import { useStore } from './src/store';
import { askAlerts, canAlert, scheduleAlerts, updateWidget } from './src/system';
import { T, useTheme } from './src/ui';

const TABS = [
  ['today', 'Today', 'M12 3c4 4 5 7 5 9a5 5 0 0 1-10 0c0-2 1-5 5-9zM4 20h16'],
  ['calendar', 'Calendar', 'M7 5h10a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3zM4 10h16M8 3v4M16 3v4'],
  ['family', 'Family', 'M9 4.500a3.500 3.500 0 1 1 0 7a3.500 3.500 0 0 1 0-7zM3 20c0-4 3-6 6-6s6 2 6 6M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500c2 .8 3 2.700 3 5.500'],
];
const SCREENS = { today: Today, calendar: Calendar, family: Family };
const SHEETS = { festival: FestivalSheet, person: PersonSheet, add: AddSheet, day: DaySheet, city: CitySheet, life: LifeSheet };

function Main() {
  const c = useTheme();
  const [state, save] = useStore();
  const [tab, setTab] = useState('today');
  const [sheet, open] = useState(null);
  const [now, setNow] = useState(Date.now());
  // Roll over at midnight and whenever the app comes back to the front
  useEffect(() => {
    const wake = () => setNow(Date.now());
    const sub = AppState.addEventListener('change', s => s === 'active' && wake());
    const timer = setInterval(wake, 60000);
    return () => { sub.remove(); clearInterval(timer); };
  }, []);
  const today = state && Sky.dayOf(now, city(state.city));
  const m = useMemo(() => (state ? build(state.city, state.kin, today) : null), [state?.city, state?.kin, today]);
  useEffect(() => {
    if (!m) return;
    const q = !!quiet(m, state.kin);
    updateWidget(m, q);
    scheduleAlerts(m, state.done, q, state.alerts).catch(e => console.warn('Reminders not set', e));
  }, [m, state?.done, state?.alerts]);
  const onAlerts = useCallback(async v => {
    if (v && !(await askAlerts())) {
      Alert.alert('Reminders are off', 'Turn on notifications for Vilakku in Settings.', [{ text: 'Not now' }, { text: 'Open Settings', onPress: () => Linking.openSettings() }]);
      return;
    }
    save({ alerts: v });
  }, []);
  if (!m) return <View style={{ flex: 1, backgroundColor: c.bg }} />;
  const Screen = SCREENS[tab], S = sheet && SHEETS[sheet.type], shared = { m, state, save, open };
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <StatusBar style="auto" />
      <Screen {...shared} canAlert={canAlert} onAlerts={onAlerts} />
      <SafeAreaView edges={['bottom']} style={{ backgroundColor: c.card, borderTopWidth: 1, borderTopColor: c.line }}>
        <View style={{ flexDirection: 'row' }} accessibilityRole="tablist">
          {TABS.map(([id, label, d]) => {
            const on = tab === id, col = on ? c.link : c.soft;
            return (
              <Pressable key={id} accessibilityRole="tab" accessibilityLabel={label} accessibilityState={{ selected: on }} onPress={() => setTab(id)} style={{ flex: 1, alignItems: 'center', paddingVertical: 8, minHeight: 56 }}>
                <Svg width={26} height={26} viewBox="0 0 24 24"><Path d={d} stroke={col} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>
                <T size={13} w={600} color={col} maxFontSizeMultiplier={1.2}>{label}</T>
              </Pressable>
            );
          })}
        </View>
      </SafeAreaView>
      {S ? <S key={sheet.type + (sheet.id || sheet.k || '')} {...shared} id={sheet.id} k={sheet.k} onClose={() => open(null)} /> : null}
    </View>
  );
}

export default function App() {
  const [loaded, error] = useFonts({ AnekTamil_600SemiBold, AnekTamil_700Bold });
  return <SafeAreaProvider>{loaded || error ? <Main /> : null}</SafeAreaProvider>;
}
