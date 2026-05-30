import { View, Text, ScrollView, StyleSheet, TouchableOpacity, FlatList, Dimensions } from 'react-native';
import { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Snippet } from '../../types';
import { getAllSnippets, toggleFavorite } from '../../database/db';
import { Colors, Spacing, FontSize } from '../../constants/theme';

const { width } = Dimensions.get('window');
const TILE_W = (width - 48 - 8) / 2;

const LANG_TILES = [
  { label: 'TypeScript', icon: 'logo-javascript', bg: '#1e3a5f' },
  { label: 'Python', icon: 'logo-python', bg: '#2d4a1e' },
  { label: 'React', icon: 'code-slash', bg: '#1a3a4a' },
  { label: 'Go', icon: 'terminal', bg: '#1a4a4a' },
  { label: 'Rust', icon: 'hardware-chip', bg: '#4a1a1a' },
  { label: 'SQL', icon: 'server', bg: '#2a2a4a' },
];

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good Morning';
  if (h < 18) return 'Good Afternoon';
  return 'Good Evening';
}

export default function HomeScreen() {
  const [snippets, setSnippets] = useState<Snippet[]>([]);
  const router = useRouter();

  const load = () => getAllSnippets().then(setSnippets).catch(() => {});
  useFocusEffect(useCallback(() => { load(); }, []));

  const recent = snippets.slice(0, 8);
  const forYou = snippets.slice(0, 5);
  const lastViewed = snippets[0];

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Gradient Header */}
        <LinearGradient colors={['#1a4a2e', '#121212']} style={styles.gradientHeader}>
          <View style={styles.header}>
            <Text style={styles.greeting}>{getGreeting()}</Text>
            <View style={styles.headerIcons}>
              <TouchableOpacity style={styles.iconBtn}><Ionicons name="notifications-outline" size={22} color={Colors.text} /></TouchableOpacity>
              <TouchableOpacity style={styles.iconBtn}><Ionicons name="time-outline" size={22} color={Colors.text} /></TouchableOpacity>
              <TouchableOpacity style={styles.avatar}><Ionicons name="person" size={14} color="#000" /></TouchableOpacity>
            </View>
          </View>

          {/* Quick Tiles Grid */}
          <View style={styles.tilesGrid}>
            {LANG_TILES.map(t => (
              <TouchableOpacity key={t.label} style={[styles.tile, { backgroundColor: t.bg }]} activeOpacity={0.7}>
                <View style={styles.tileIcon}><Ionicons name={t.icon as any} size={16} color={Colors.text} /></View>
                <Text style={styles.tileText} numberOfLines={1}>{t.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </LinearGradient>

        {/* Recently Added Shelf */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recently Added</Text>
          {recent.length === 0 ? (
            <View style={styles.emptyShelf}>
              <Ionicons name="code-slash-outline" size={40} color={Colors.textMuted} />
              <Text style={styles.emptyText}>No snippets yet</Text>
              <Text style={styles.emptySubtext}>Tap + to save your first code snippet</Text>
            </View>
          ) : (
            <FlatList
              horizontal
              data={recent}
              keyExtractor={i => i.id}
              showsHorizontalScrollIndicator={false}
              renderItem={({ item }) => (
                <TouchableOpacity style={styles.shelfCard} onPress={() => router.push(`/snippet/${item.id}`)} activeOpacity={0.8}>
                  <View style={[styles.shelfArt, { backgroundColor: langColor(item.language) + '20' }]}>
                    <Text style={[styles.shelfArtText, { color: langColor(item.language) }]}>{item.language.slice(0, 2).toUpperCase()}</Text>
                  </View>
                  <Text style={styles.shelfCardTitle} numberOfLines={2}>{item.title}</Text>
                  <Text style={styles.shelfCardSub}>{item.language}</Text>
                </TouchableOpacity>
              )}
            />
          )}
        </View>

        {/* Made For You */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Made For You</Text>
          {forYou.map(item => (
            <TouchableOpacity key={item.id} style={styles.listItem} onPress={() => router.push(`/snippet/${item.id}`)} activeOpacity={0.7}>
              <View style={[styles.listArt, { backgroundColor: langColor(item.language) + '20' }]}>
                <Ionicons name="code-slash" size={18} color={langColor(item.language)} />
              </View>
              <View style={styles.listInfo}>
                <Text style={styles.listTitle} numberOfLines={1}>{item.title}</Text>
                <Text style={styles.listSub}>{item.language} • {timeAgo(item.updatedAt)}</Text>
              </View>
              <TouchableOpacity hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }} onPress={() => toggleFavorite(item.id).then(load)}>
                <Ionicons name={item.isFavorite ? 'heart' : 'heart-outline'} size={18} color={item.isFavorite ? Colors.primary : Colors.textMuted} />
              </TouchableOpacity>
            </TouchableOpacity>
          ))}
        </View>

        <View style={{ height: 140 }} />
      </ScrollView>

      {/* Mini Player Bar */}
      <TouchableOpacity style={styles.miniPlayer} onPress={() => lastViewed && router.push(`/snippet/${lastViewed.id}`)} activeOpacity={0.9}>
        <View style={styles.miniLeft}>
          <View style={[styles.miniArt, { backgroundColor: lastViewed ? langColor(lastViewed.language) + '30' : Colors.surfaceElevated }]}>
            <Ionicons name={lastViewed ? 'code-slash' : 'musical-notes'} size={14} color={lastViewed ? langColor(lastViewed.language) : Colors.textMuted} />
          </View>
          <View>
            <Text style={styles.miniTitle} numberOfLines={1}>{lastViewed?.title || 'No snippet playing'}</Text>
            <Text style={styles.miniSub}>{lastViewed?.language || 'Create your first snippet'}</Text>
          </View>
        </View>
        <View style={styles.miniActions}>
          <Ionicons name="copy-outline" size={18} color={Colors.text} />
          <Ionicons name="play" size={18} color={Colors.text} style={{ marginLeft: 16 }} />
        </View>
        {/* Progress bar */}
        <View style={styles.miniProgress}><View style={styles.miniProgressFill} /></View>
      </TouchableOpacity>

      {/* FAB */}
      <TouchableOpacity style={styles.fab} onPress={() => router.push('/create')} activeOpacity={0.85}>
        <Ionicons name="add" size={28} color="#000" />
      </TouchableOpacity>
    </View>
  );
}

function langColor(lang: string) {
  const m: Record<string, string> = { javascript: '#F7DF1E', typescript: '#3178C6', python: '#3776AB', go: '#00ADD8', rust: '#CE422B', html: '#E34F26', css: '#1572B6', sql: '#336791', java: '#ED8B00', bash: '#4EAA25' };
  return m[lang] || '#1DB954';
}

function timeAgo(iso: string) {
  const d = Date.now() - new Date(iso).getTime();
  const m = Math.floor(d / 60000);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  gradientHeader: { paddingTop: 60, paddingHorizontal: Spacing.md, paddingBottom: Spacing.lg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.lg },
  greeting: { fontSize: 26, fontWeight: '700', color: Colors.text },
  headerIcons: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconBtn: { padding: 4 },
  avatar: { width: 30, height: 30, borderRadius: 15, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center' },
  tilesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tile: { width: TILE_W, flexDirection: 'row', alignItems: 'center', borderRadius: 4, overflow: 'hidden', height: 48 },
  tileIcon: { width: 48, height: 48, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.2)' },
  tileText: { fontSize: 13, fontWeight: '600', color: Colors.text, marginLeft: 8, flex: 1 },
  section: { paddingHorizontal: Spacing.md, marginTop: Spacing.lg },
  sectionTitle: { fontSize: 22, fontWeight: '700', color: Colors.text, marginBottom: Spacing.md },
  emptyShelf: { alignItems: 'center', paddingVertical: 40, backgroundColor: Colors.surface, borderRadius: 8 },
  emptyText: { color: Colors.text, fontSize: 16, fontWeight: '600', marginTop: 12 },
  emptySubtext: { color: Colors.textSecondary, fontSize: 13, marginTop: 4 },
  shelfCard: { width: 150, marginRight: 12 },
  shelfArt: { width: 150, height: 150, borderRadius: 4, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  shelfArtText: { fontSize: 28, fontWeight: '800' },
  shelfCardTitle: { fontSize: 14, fontWeight: '600', color: Colors.text, lineHeight: 18 },
  shelfCardSub: { fontSize: 12, color: Colors.textSecondary, marginTop: 4 },
  listItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  listArt: { width: 44, height: 44, borderRadius: 4, justifyContent: 'center', alignItems: 'center' },
  listInfo: { flex: 1, marginLeft: 12 },
  listTitle: { fontSize: 15, fontWeight: '500', color: Colors.text },
  listSub: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  miniPlayer: { position: 'absolute', bottom: 0, left: 8, right: 8, height: 56, backgroundColor: Colors.surfaceElevated, borderRadius: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, elevation: 10 },
  miniLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  miniArt: { width: 36, height: 36, borderRadius: 4, justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  miniTitle: { fontSize: 13, fontWeight: '600', color: Colors.text, maxWidth: 180 },
  miniSub: { fontSize: 11, color: Colors.textSecondary },
  miniActions: { flexDirection: 'row', alignItems: 'center' },
  miniProgress: { position: 'absolute', bottom: 0, left: 8, right: 8, height: 2, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 1 },
  miniProgressFill: { width: '33%', height: '100%', backgroundColor: Colors.primary, borderRadius: 1 },
  fab: { position: 'absolute', bottom: 64, right: 16, width: 48, height: 48, borderRadius: 24, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', elevation: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.5, shadowRadius: 8 },
});
