import { View, Text, StyleSheet } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Colors } from '../../constants/theme';

export default function SnippetDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <View style={s.c}><Text style={s.t}>Snippet: {id}</Text></View>
  );
}
const s = StyleSheet.create({ c: { flex: 1, backgroundColor: Colors.background, justifyContent: 'center', alignItems: 'center' }, t: { color: Colors.text, fontSize: 16 } });
