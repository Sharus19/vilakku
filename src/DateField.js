import DateTimePicker from '@react-native-community/datetimepicker';
import { View } from 'react-native';
import { T } from './ui';

const pad = n => String(n).padStart(2, '0');
export const DateField = ({ label, value, onChange, max }) => {
  const [y, m, d] = (value || '1960-01-01').split('-').map(Number);
  return <View style={{ gap: 6 }}><T w={600}>{label}</T><DateTimePicker mode="date" display="spinner" value={new Date(y, m - 1, d)} maximumDate={max} onChange={(e, x) => x && onChange(`${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`)} /></View>;
};
export const TimeField = ({ value, onChange }) => {
  const [h, m] = (value || '12:00').split(':').map(Number);
  return <DateTimePicker mode="time" display="spinner" value={new Date(2000, 0, 1, h, m)} onChange={(e, x) => x && onChange(`${pad(x.getHours())}:${pad(x.getMinutes())}`)} />;
};
