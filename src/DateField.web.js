import { TextInput, View } from 'react-native';
import { T } from './ui';

export const DateField = ({ label, value, onChange }) => <View style={{ gap: 8 }}><T w={600}>{label}</T><TextInput accessibilityLabel={label} value={value} onChangeText={onChange} placeholder="YYYY-MM-DD" style={{ borderWidth: 1, borderColor: '#999', borderRadius: 12, padding: 12, fontSize: 17 }} /></View>;
export const TimeField = ({ value, onChange }) => <TextInput accessibilityLabel="Time" value={value} onChangeText={onChange} placeholder="HH:MM" style={{ borderWidth: 1, borderColor: '#999', borderRadius: 12, padding: 12, fontSize: 17 }} />;
