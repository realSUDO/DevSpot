import { View, Text, ScrollView, StyleSheet, TouchableOpacity, TextInput, FlatList } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Snippet } from '../../types';
import { searchSnippets } from '../../database/db';
import { Colors, Spacing, FontSize } from '../../constants/theme';

const LANG_CARDS = [
  { label: 'JavaScript', icon: 'logo-javascript', from: '#b8860b', to: '#8B6914' },
  { label: 'Python', icon: 'logo-python', from: '#1E3264', to: '#4a7a8c' },
  { label: 'Rust', icon: 'hardware-chip', from: '#CE422B', to: '#8B2500' },
  { label: 'C++', icon: 'code-working', from: '#659AD2', to: '#004482' },
  { label: 'Swift', icon: 'phone-portrait', from: '#F05138', to: '#c23616' },
  { label: 'Go', icon: 'paper-plane', from: '#00ADD8', to: '#007d9c' },
  { label: 'TypeScript', icon: 'logo-javascript', from: '#3178C6', to: '#1a4a7a' },
  { label: 'SQL', icon: 'server', from: '#336791', to: '#1a3a5a' },
];

export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Snippet[]>([]);
  const [searched, setSearched] = useState(false);
  const router = useRouter();

  const handleSearch = async (text: string) => {
    setQuery(text);
    if (text.trim().length > 0) {
      const r = await searchSnippets(text.trim());
      setResults(r);
      setSearched(true);
    } else {
      setResults([]);
      setSearched(false);
    }
  };

  const handleLangTap = async (lang: string) => {
    setQuery(lang.toLowerCase());
    const r = await searchSnippets(lang.toLowerCase());
    setResults(r);
    setSearched(true);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Search</Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchBar}>
        <Ionicons name="search" size={18} color={Colors.background} />
        <TextInput
          style={styles.searchInput}
          value={query}
          onChangeText={handleSearch}
          placeholder="What code are you looking for?"
          placeholderTextColor="#666"
          selectionColor={Colors.primary}
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => handleSearch('')}>
            <Ionicons name="close-circle" size={18} color="#666" />
          </TouchableOpacity>
        )}
      </View>

      {searched ? (
        /* Search Results */
        <FlatList
          data={results}
          keyExtractor={i => i.id}
          contentContainerStyle={{ padding: Spacing.md }}
          ListEmptyComponent={<Text style={styles.noResults}>No snippets found for "{query}"</Text>}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.resultItem} onPress={() => router.push(`/snippet/${item.id}`)} activeOpacity={0.7}>
              <View style={[styles.resultArt, { backgroundColor: langColor(item.language) + '20' }]}>
                <Ionicons name="code-slash" size={18} color={langColor(item.language)} />
              </View>
              <View style={styles.resultInfo}>
                <Text style={styles.resultTitle} numberOfLines={1}>{item.title}</Text>
                <Text style={styles.resultSub}>{item.language} • {item.tags || 'No tags'}</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
            </TouchableOpacity>
          )}
        />
      ) : (
        /* Browse Content */
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
          {/* Browse by Language */}
          <Text style={styles.sectionTitle}>Browse by language</Text>
          <View style={styles.langGrid}>
            {LANG_CARDS.map(c => (
              <TouchableOpacity key={c.label} style={[styles.langCard, { backgroundColor: c.from }]} onPress={() => handleLangTap(c.label)} activeOpacity={0.8}>
                <Text style={styles.langLabel}>{c.label}</Text>
                <Ionicons name={c.icon as any} size={32} color="rgba(255,255,255,0.25)" style={styles.langIcon} />
              </TouchableOpacity>
            ))}
          </View>

          {/* Recent Collections */}
          <Text style={styles.sectionTitle}>Recent Collections</Text>
          <TouchableOpacity style={styles.collectionItem} activeOpacity={0.7}>
            <View style={styles.collectionIcon}><Ionicons name="folder" size={20} color={Colors.primary} /></View>
            <View style={styles.collectionInfo}>
              <Text style={styles.collectionTitle}>Cloud Functions</Text>
              <Text style={styles.collectionSub}>12 Snippets • Updated 2d ago</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.collectionItem} activeOpacity={0.7}>
            <View style={styles.collectionIcon}><Ionicons name="star" size={20} color="#F7DF1E" /></View>
            <View style={styles.collectionInfo}>
              <Text style={styles.collectionTitle}>React Hooks</Text>
              <Text style={styles.collectionSub}>48 Snippets • Updated 1w ago</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
          </TouchableOpacity>
        </ScrollView>
      )}
    </View>
  );
}

function langColor(lang: string) {
  const m: Record<string, string> = { javascript: '#F7DF1E', typescript: '#3178C6', python: '#3776AB', go: '#00ADD8', rust: '#CE422B', html: '#E34F26', css: '#1572B6', sql: '#336791', java: '#ED8B00', bash: '#4EAA25' };
  return m[lang] || '#1DB954';
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingTop: 60, paddingHorizontal: Spacing.md, paddingBottom: Spacing.sm },
  title: { fontSize: 28, fontWeight: '700', color: Colors.text },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', marginHorizontal: Spacing.md, borderRadius: 6, paddingHorizontal: 12, height: 44, gap: 8 },
  searchInput: { flex: 1, fontSize: 15, color: '#000', fontWeight: '500' },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: Colors.text, paddingHorizontal: Spacing.md, marginTop: Spacing.lg, marginBottom: Spacing.md },
  langGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: Spacing.md, gap: 10 },
  langCard: { width: '47%', height: 80, borderRadius: 8, padding: 12, justifyContent: 'flex-end', overflow: 'hidden' },
  langLabel: { fontSize: 14, fontWeight: '700', color: '#fff' },
  langIcon: { position: 'absolute', top: -4, right: -4, transform: [{ rotate: '15deg' }] },
  collectionItem: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.md, paddingVertical: 12 },
  collectionIcon: { width: 44, height: 44, borderRadius: 6, backgroundColor: Colors.surfaceElevated, justifyContent: 'center', alignItems: 'center' },
  collectionInfo: { flex: 1, marginLeft: 12 },
  collectionTitle: { fontSize: 15, fontWeight: '600', color: Colors.text },
  collectionSub: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  resultItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  resultArt: { width: 44, height: 44, borderRadius: 6, justifyContent: 'center', alignItems: 'center' },
  resultInfo: { flex: 1, marginLeft: 12 },
  resultTitle: { fontSize: 15, fontWeight: '600', color: Colors.text },
  resultSub: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  noResults: { color: Colors.textSecondary, textAlign: 'center', marginTop: 40, fontSize: 14 },
});
