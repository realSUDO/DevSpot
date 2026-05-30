import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Snippet } from '../types';
import { getFavoriteSnippets, toggleFavorite } from '../database/db';
import { Colors } from '../constants/theme';

export default function FavoritesScreen() {
  const [favorites, setFavorites] = useState<Snippet[]>([]);
  const router = useRouter();

  const load = () => getFavoriteSnippets().then(setFavorites);
  useFocusEffect(useCallback(() => { load(); }, []));

  return (
    <View style={s.container}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={s.title}>Liked Snippets</Text>
        <Text style={s.count}>{favorites.length}</Text>
      </View>

      {favorites.length === 0 ? (
        <View style={s.empty}>
          <Ionicons name="heart-outline" size={56} color="#333" />
          <Text style={s.emptyTitle}>No liked snippets</Text>
          <Text style={s.emptySub}>Tap ♥ on any snippet to save it here</Text>
        </View>
      ) : (
        <FlatList
          data={favorites}
          keyExtractor={i => i.id}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 100 }}
          renderItem={({ item }) => (
            <TouchableOpacity style={s.row} onPress={() => router.push(`/snippet/${item.id}`)} activeOpacity={0.7}>
              <View style={[s.art, { backgroundColor: langColor(item.language) + '20' }]}>
                <Ionicons name="code-slash" size={16} color={langColor(item.language)} />
              </View>
              <View style={s.info}>
                <Text style={s.rowTitle} numberOfLines={1}>{item.title}</Text>
                <Text style={s.rowSub}>{item.language} • {item.tags || 'no tags'}</Text>
              </View>
              <TouchableOpacity onPress={() => toggleFavorite(item.id).then(load)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                <Ionicons name="heart" size={18} color={Colors.primary} />
              </TouchableOpacity>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

function langColor(l: string) {
  const m: Record<string, string> = { javascript: '#F7DF1E', typescript: '#3178C6', python: '#3776AB', go: '#00ADD8', rust: '#CE422B', html: '#E34F26', sql: '#336791' };
  return m[l] || '#1DB954';
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212' },
  header: { flexDirection: 'row', alignItems: 'center', paddingTop: 52, paddingHorizontal: 16, paddingBottom: 16, gap: 12 },
  title: { fontSize: 22, fontWeight: '700', color: '#fff', flex: 1 },
  count: { fontSize: 13, color: '#B3B3B3' },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyTitle: { fontSize: 18, fontWeight: '600', color: '#fff', marginTop: 16 },
  emptySub: { fontSize: 13, color: '#B3B3B3', marginTop: 6 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  art: { width: 44, height: 44, borderRadius: 4, justifyContent: 'center', alignItems: 'center' },
  info: { flex: 1, marginLeft: 12 },
  rowTitle: { fontSize: 15, fontWeight: '500', color: '#fff' },
  rowSub: { fontSize: 12, color: '#B3B3B3', marginTop: 2 },
});
