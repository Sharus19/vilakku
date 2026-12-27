import { Modal, Pressable, ScrollView, Text as RNText, View, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, G, Path, RadialGradient, Stop } from 'react-native-svg';

const light = { bg: '#ffffff', card: '#f7f2f0', ink: '#1e1214', soft: '#6b5659', line: '#e9dfdc', red: '#b3122f', link: '#b3122f', leaf: '#1c6b3a', amber: '#8a4b00' };
const dark = { bg: '#120a0b', card: '#221618', ink: '#f8efec', soft: '#bfa9a8', line: '#38272a', red: '#b3122f', link: '#ff9d99', leaf: '#8fd6a0', amber: '#ffc766' };
export const useTheme = () => (useColorScheme() === 'dark' ? dark : light);
const FACE = { 400: undefined, 600: 'AnekTamil_600SemiBold', 700: 'AnekTamil_700Bold' };

// Text sizes: 68 countdown, 30 title, 21 heading, 17 reading, 15 notes, 13 labels. Spacing: 4, 8, 12, 16, 24, 32.
// test/style.test.js keeps both to these steps.
// Brand type for names and numbers; Apple's own font for reading text. Both follow the phone's text size.
export function T({ size = 17, w = 400, color, center, style, brand, ...p }) {
  const c = useTheme();
  return <RNText maxFontSizeMultiplier={size > 40 ? 1.2 : 1.8} {...p} style={[{ fontSize: size, lineHeight: Math.round(size * (size > 24 ? 1.15 : 1.4)), color: color || c.ink, textAlign: center ? 'center' : 'left' }, brand ? { fontFamily: FACE[w] } : { fontWeight: String(w) }, style]} />;
}
// glow is 0 to 1: how much warm light falls around the lamp. It grows as the day comes closer.
export function Lamp({ flame = 1, glow = 0, width = 220 }) {
  const c = useTheme(), h = width * 0.71, light = width * (0.9 + 0.4 * glow);
  return (
    <View style={{ width, height: h }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {glow ? (
        <Svg pointerEvents="none" width={light} height={light} viewBox="0 0 100 100" style={{ position: 'absolute', left: (width - light) / 2, top: h * 0.42 - light / 2 }}>
          <Defs>
            <RadialGradient id="glow" cx="50" cy="50" r="50" gradientUnits="userSpaceOnUse">
              {[[0, 1], [0.25, 0.72], [0.5, 0.36], [0.75, 0.1], [1, 0]].map(([at, o]) => <Stop key={at} offset={at} stopColor="#f5a524" stopOpacity={o * (0.12 + 0.43 * glow)} />)}
            </RadialGradient>
          </Defs>
          <Circle cx="50" cy="50" r="50" fill="url(#glow)" />
        </Svg>
      ) : null}
      <Svg width={width} height={h} viewBox="0 0 200 142" style={{ position: 'relative', zIndex: 1 }}>
        <G transform={`translate(100 92) scale(${flame}) translate(-100 -92)`}>
          <Path fill="#f5a524" d="M100 94C77 94 69 75 77 57 83 43 98 36 100 8c13 25 31 40 25 64-4 15-13 22-25 22z" />
          <Path fill="#ffe2a0" d="M100 94c-12 0-16-10-12-19 3-7 10-11 12-23 7 11 16 18 13 29-2 9-7 13-13 13z" />
        </G>
        <Path fill={c.red} d="M22 88h156c-3 32-36 50-78 50S25 120 22 88z" />
      </Svg>
    </View>
  );
}
export function Card({ style, ...p }) { const c = useTheme(); return <View {...p} style={[{ backgroundColor: c.card, borderRadius: 20, padding: 16 }, style]} />; }
export function Button({ title, onPress, quiet, disabled, style }) {
  const c = useTheme();
  return <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress} style={({ pressed }) => [{ minHeight: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, backgroundColor: quiet ? c.line : c.red, opacity: disabled ? 0.5 : pressed ? 0.75 : 1 }, style]}><T w={600} color={quiet ? c.ink : '#fff'} center>{title}</T></Pressable>;
}
export function Row({ title, note, right, onPress, first, tamil }) {
  const c = useTheme();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, paddingVertical: 12, borderTopWidth: first ? 0 : 1, borderTopColor: c.line, opacity: pressed ? 0.6 : 1 })}>
      <View style={{ flex: 1 }}><T w={600}>{title}</T>{tamil ? <T size={15} color={c.soft}>{tamil}</T> : null}{note ? <T size={15} color={c.soft}>{note}</T> : null}</View>
      {right ? <T size={15} color={c.soft}>{right}</T> : null}
    </Pressable>
  );
}
export function Check({ on, onPress, label, note }) {
  const c = useTheme();
  return (
    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: on }} onPress={onPress} style={{ flexDirection: 'row', gap: 16, alignItems: 'center', minHeight: 56, paddingVertical: 8 }}>
      <View style={{ width: 26, height: 26, borderRadius: 8, borderWidth: 2, borderColor: on ? c.red : c.soft, backgroundColor: on ? c.red : 'transparent', alignItems: 'center', justifyContent: 'center' }}>{on ? <Svg width={16} height={16} viewBox="0 0 16 16"><Path d="M3 8.500l3.500 3.500L13 4.500" stroke="#fff" strokeWidth={2.500} fill="none" strokeLinecap="round" /></Svg> : null}</View>
      <View style={{ flex: 1 }}>{note ? <T size={15} color={c.soft}>{note}</T> : null}<T style={on ? { textDecorationLine: 'line-through', color: c.soft } : null}>{label}</T></View>
    </Pressable>
  );
}
export function Choice({ options, value, onChange }) {
  const c = useTheme();
  return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{options.map(([id, label]) => { const on = id === value; return <Pressable key={id} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => onChange(id)} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 16, borderRadius: 12, borderWidth: 1, borderColor: on ? c.red : c.line, backgroundColor: on ? c.red : c.bg }}><T size={17} w={on ? 600 : 400} color={on ? '#fff' : c.ink}>{label}</T></Pressable>; })}</View>;
}
export function Sheet({ title, tamil, facts = [], onClose, children }) {
  const c = useTheme();
  return (
    <Modal visible animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: c.bg }}>
        <View style={{ backgroundColor: c.red, padding: 16, gap: 4 }}>
          <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
            <T brand w={700} size={30} color="#fff" style={{ flex: 1 }} accessibilityRole="header">{title}</T>
            <Pressable accessibilityRole="button" onPress={onClose} hitSlop={8} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 16, borderRadius: 12, backgroundColor: '#ffffff2b' }}><T w={600} color="#fff">Close</T></Pressable>
          </View>
          {tamil ? <T size={21} color="#fff">{tamil}</T> : null}
          {facts.length ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 24, marginTop: 12 }}>{facts.map(([a, b]) => <View key={a}><T size={15} color="#fff">{a}</T><T w={600} color="#fff">{b}</T></View>)}</View> : null}
        </View>
        <ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 32 }}>{children}</ScrollView>
      </View>
    </Modal>
  );
}
export function Page({ children }) { return <SafeAreaView edges={['top']} style={{ flex: 1 }}><ScrollView contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 32 }}>{children}</ScrollView></SafeAreaView>; }
export const H = p => <T brand w={700} size={p.size || 21} accessibilityRole="header" {...p} />;
