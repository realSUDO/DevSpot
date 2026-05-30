import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../../constants/theme';

export default function CreateScreen() {
  return (
    <View style={s.c}><Text style={s.t}>Create Snippet</Text><Text style={s.sub}>Coming next</Text></View>
  );
}
const s = StyleSheet.create({ c: { flex: 1, backgroundColor: Colors.background, justifyContent: 'center', alignItems: 'center' }, t: { color: Colors.text, fontSize: 24, fontWeight: '700' }, sub: { color: Colors.textSecondary, marginTop: 8 } });
