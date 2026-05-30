import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert, FlatList } from 'react-native';
import { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import Ionicons from '@react-native-vector-icons/ionicons';
import { File, Directory, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { Snippet } from '../../types';
import { getFavoriteSnippets, getAllSnippets } from '../../database/db';
import { Colors } from '../../constants/theme';

type Tab = 'snippets' | 'files' | 'exports';

const BASE_DIR = new Directory(Paths.document, 'devsnippets');
const ATTACH_DIR = new Directory(BASE_DIR, 'attachments');
const EXPORT_DIR = new Directory(BASE_DIR, 'snippets');

function ensureDirs() {
  if (!BASE_DIR.exists) BASE_DIR.create({ intermediates: true });
  if (!ATTACH_DIR.exists) ATTACH_DIR.create({ intermediates: true });
  if (!EXPORT_DIR.exists) EXPORT_DIR.create({ intermediates: true });
}

type FileEntry = { name: string; uri: string; size: number };

function listFilesRecursive(directory: Directory): FileEntry[] {
  return directory.list().flatMap(entry => {
    if (entry instanceof File) {
      return [{ name: entry.name, uri: entry.uri, size: entry.size }];
    }
    if (entry instanceof Directory) {
      return listFilesRecursive(entry);
    }
    return [];
  });
}

export default function LibraryScreen() {
  const [tab, setTab] = useState<Tab>('snippets');
  const [snippets, setSnippets] = useState<Snippet[]>([]);
  const [favorites, setFavorites] = useState<Snippet[]>([]);
  const [files, setFiles] = useState<FileEntry[]>([]);
  const [exports, setExports] = useState<FileEntry[]>([]);
  const router = useRouter();

  useFocusEffect(useCallback(() => {
    getAllSnippets().then(setSnippets);
    getFavoriteSnippets().then(setFavorites);
    loadFiles();
  }, []));

  const loadFiles = () => {
    ensureDirs();
    const attachments = listFilesRecursive(ATTACH_DIR);
    const exportFiles = EXPORT_DIR.list().filter(i => i instanceof File).map(f => ({ name: f.name, uri: f.uri, size: f.size }));
    setFiles(attachments);
    setExports(exportFiles);
  };

  const handleAddFile = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
    if (!result.canceled && result.assets[0]) {
      ensureDirs();
      const src = new File(result.assets[0].uri);
      const dest = new File(ATTACH_DIR, `img_${Date.now()}.jpg`);
      await src.copy(dest);
      loadFiles();
    }
  };

  const handleDeleteFile = (uri: string, name: string) => {
    Alert.alert('Delete', `Delete "${name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => { new File(uri).delete(); loadFiles(); } },
    ]);
  };

  return (
    <View style={s.container}>
      {/* Header */}
      <View style={s.header}>
        <Text style={s.title}>Your Library</Text>
        <TouchableOpacity onPress={handleAddFile}>
          <Ionicons name="add" size={26} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={s.tabs}>
        {(['snippets', 'files', 'exports'] as Tab[]).map(t => (
          <TouchableOpacity key={t} style={[s.tab, tab === t && s.tabActive]} onPress={() => setTab(t)}>
            <Text style={[s.tabText, tab === t && s.tabTextActive]}>{t === 'snippets' ? 'Snippets' : t === 'files' ? 'Attachments' : 'Exports'}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Content */}
      {tab === 'snippets' && (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.list}>
          {/* Liked Snippets row */}
          <TouchableOpacity style={s.likedRow} onPress={() => router.push('/favorites')} activeOpacity={0.7}>
            <View style={s.likedIcon}><Ionicons name="heart" size={20} color="#fff" /></View>
            <View style={s.likedInfo}>
              <Text style={s.likedTitle}>Liked Snippets</Text>
              <Text style={s.likedSub}>{favorites.length} Snippets</Text>
            </View>
          </TouchableOpacity>

          {/* All snippets */}
          {snippets.map(item => (
            <TouchableOpacity key={item.id} style={s.row} onPress={() => router.push(`/snippet/${item.id}`)} activeOpacity={0.7}>
              <View style={[s.rowIcon, { backgroundColor: langColor(item.language) + '20' }]}>
                <Ionicons name="code-slash" size={16} color={langColor(item.language)} />
              </View>
              <View style={s.rowInfo}>
                <Text style={s.rowTitle} numberOfLines={1}>{item.title}</Text>
                <Text style={s.rowSub}>{item.language} • {item.code.split('\n').length} lines</Text>
              </View>
              {item.isFavorite === 1 && <Ionicons name="heart" size={14} color={Colors.primary} />}
            </TouchableOpacity>
          ))}
          {snippets.length === 0 && <Text style={s.empty}>No snippets yet</Text>}
        </ScrollView>
      )}

      {tab === 'files' && (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.list}>
          {files.map(f => (
            <View key={f.uri} style={s.fileRow}>
              <View style={s.fileIcon}><Ionicons name={fileIcon(f.name)} size={18} color="#B3B3B3" /></View>
              <View style={s.rowInfo}>
                <Text style={s.rowTitle} numberOfLines={1}>{f.name}</Text>
                <Text style={s.rowSub}>{formatSize(f.size)}</Text>
              </View>
              <TouchableOpacity onPress={() => handleDeleteFile(f.uri, f.name)}>
                <Ionicons name="trash-outline" size={16} color="#E74C3C" />
              </TouchableOpacity>
            </View>
          ))}
          {files.length === 0 && (
            <View style={s.emptyState}>
              <Ionicons name="folder-open-outline" size={48} color="#333" />
              <Text style={s.emptyTitle}>No attachments yet</Text>
              <Text style={s.emptySub}>Tap + to upload images or files</Text>
            </View>
          )}
        </ScrollView>
      )}

      {tab === 'exports' && (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.list}>
          {exports.map(f => (
            <View key={f.uri} style={s.fileRow}>
              <View style={s.fileIcon}><Ionicons name={fileIcon(f.name)} size={18} color="#B3B3B3" /></View>
              <View style={s.rowInfo}>
                <Text style={s.rowTitle} numberOfLines={1}>{f.name}</Text>
                <Text style={s.rowSub}>{formatSize(f.size)}</Text>
              </View>
              <TouchableOpacity onPress={() => handleDeleteFile(f.uri, f.name)}>
                <Ionicons name="trash-outline" size={16} color="#E74C3C" />
              </TouchableOpacity>
            </View>
          ))}
          {exports.length === 0 && (
            <View style={s.emptyState}>
              <Ionicons name="document-outline" size={48} color="#333" />
              <Text style={s.emptyTitle}>No exports yet</Text>
              <Text style={s.emptySub}>Export snippets as .txt, .js, or .json</Text>
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}

function langColor(l: string) {
  const m: Record<string, string> = { javascript: '#F7DF1E', typescript: '#3178C6', python: '#3776AB', go: '#00ADD8', rust: '#CE422B', html: '#E34F26', sql: '#336791' };
  return m[l] || '#1DB954';
}

function fileIcon(name: string) {
  const ext = name.split('.').pop()?.toLowerCase();
  if (ext === 'json') return 'document-text' as const;
  if (ext === 'js' || ext === 'ts') return 'code-slash' as const;
  if (ext === 'txt') return 'document' as const;
  if (['jpg', 'jpeg', 'png', 'gif'].includes(ext || '')) return 'image' as const;
  return 'document' as const;
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(1)} MB`;
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 56, paddingHorizontal: 16, paddingBottom: 12 },
  title: { fontSize: 26, fontWeight: '700', color: '#fff' },
  tabs: { flexDirection: 'row', paddingHorizontal: 16, marginBottom: 16, gap: 8 },
  tab: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: '#282828' },
  tabActive: { backgroundColor: '#fff' },
  tabText: { fontSize: 13, fontWeight: '600', color: '#B3B3B3' },
  tabTextActive: { color: '#000' },
  list: { paddingHorizontal: 16, paddingBottom: 100 },
  likedRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, marginBottom: 8 },
  likedIcon: { width: 48, height: 48, borderRadius: 4, backgroundColor: '#4a2882', justifyContent: 'center', alignItems: 'center' },
  likedInfo: { marginLeft: 12 },
  likedTitle: { fontSize: 15, fontWeight: '600', color: '#fff' },
  likedSub: { fontSize: 12, color: '#B3B3B3', marginTop: 2 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  rowIcon: { width: 44, height: 44, borderRadius: 4, justifyContent: 'center', alignItems: 'center' },
  rowInfo: { flex: 1, marginLeft: 12 },
  rowTitle: { fontSize: 15, fontWeight: '500', color: '#fff' },
  rowSub: { fontSize: 12, color: '#B3B3B3', marginTop: 2 },
  fileRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  fileIcon: { width: 44, height: 44, borderRadius: 4, backgroundColor: '#282828', justifyContent: 'center', alignItems: 'center' },
  empty: { color: '#555', textAlign: 'center', marginTop: 40 },
  emptyState: { alignItems: 'center', paddingTop: 60 },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: '#fff', marginTop: 16 },
  emptySub: { fontSize: 13, color: '#B3B3B3', marginTop: 4 },
});
