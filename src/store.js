import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef, useState } from 'react';
import { guessCity } from './logic';

const KEY = 'vilakku-1';
const EMPTY = { city: null, kin: [], done: [], ways: {}, family: '', alerts: false };
// Everything stays on this phone.
export function useStore() {
  const [state, setState] = useState(null);
  const latest = useRef(null);
  useEffect(() => { AsyncStorage.getItem(KEY).then(s => ({ ...EMPTY, ...(s ? JSON.parse(s) : {}) })).catch(() => ({ ...EMPTY })).then(s => { if (!s.city) s.city = guessCity(); latest.current = s; setState(s); }); }, []);
  const save = patch => { const n = { ...latest.current, ...(typeof patch === 'function' ? patch(latest.current) : patch) }; latest.current = n; setState(n); return AsyncStorage.setItem(KEY, JSON.stringify(n)); };
  return [state, save];
}
