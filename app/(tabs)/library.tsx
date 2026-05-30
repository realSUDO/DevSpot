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

function getDirectories() {
  const baseDir = new Directory(Paths.document, 'devsnippets');
  const attachDir = new Directory(baseDir, 'attachments');
  return {
    baseDir,
    attachDir,
    exportDir: new Directory(baseDir, 'snippets'),
    importDir: new Directory(attachDir, 'imports'),
    resourceDir: new Directory(attachDir, 'resources'),
    copiedDir: new Directory(attachDir, 'copied'),
    archiveDir: new Directory(attachDir, 'archive'),
  };
}

function ensureDirs() {
  const directories = getDirectories();
  if (!directories.baseDir.exists) directories.baseDir.create({ intermediates: true });
  if (!directories.attachDir.exists) directories.attachDir.create({ intermediates: true });
  if (!directories.exportDir.exists) directories.exportDir.create({ intermediates: true });
  if (!directories.importDir.exists) directories.importDir.create({ intermediates: true });
  if (!directories.resourceDir.exists) directories.resourceDir.create({ intermediates: true });
  if (!directories.copiedDir.exists) directories.copiedDir.create({ intermediates: true });
  if (!directories.archiveDir.exists) directories.archiveDir.create({ intermediates: true });
  return directories;
}

type FileEntry = { name: string; uri: string; size: number; path: string };
type FolderEntry = { name: string; uri: string; isDirectory: true };
type BrowserEntry = FileEntry | FolderEntry;

function relativePath(uri: string) {
  return uri.replace(getDirectories().attachDir.uri, '').replace(/^\/+/, '');
}

function listFilesRecursive(directory: Directory): FileEntry[] {
  return directory.list().flatMap(entry => {
    if (entry instanceof File) {
      return [{ name: entry.name, uri: entry.uri, size: entry.size, path: relativePath(entry.uri) }];
    }
    if (entry instanceof Directory) {
      return listFilesRecursive(entry);
    }
    return [];
  });
}

function listFolder(directory: Directory): BrowserEntry[] {
  return directory.list().map(entry => {
    if (entry instanceof Directory) {
      return { name: entry.name, uri: entry.uri, isDirectory: true };
    }
    return { name: entry.name, uri: entry.uri, size: entry.size, path: relativePath(entry.uri) };
  });
}

function uniqueDestination(directory: Directory, name: string) {
  const original = new File(directory, name);
  if (!original.exists) return original;
  const dot = name.lastIndexOf('.');
  const stem = dot > 0 ? name.slice(0, dot) : name;
  const extension = dot > 0 ? name.slice(dot) : '';
  return new File(directory, `${stem}_${Date.now()}${extension}`);
}

export default function LibraryScreen() {
  const [tab, setTab] = useState<Tab>('snippets');
  const [snippets, setSnippets] = useState<Snippet[]>([]);
  const [favorites, setFavorites] = useState<Snippet[]>([]);
  const [files, setFiles] = useState<BrowserEntry[]>([]);
  const [exports, setExports] = useState<FileEntry[]>([]);
  const [browseDir, setBrowseDir] = useState<Directory | null>(null);
  const router = useRouter();

  useFocusEffect(useCallback(() => {
    getAllSnippets().then(setSnippets);
    getFavoriteSnippets().then(setFavorites);
    loadFiles();
  }, []));

  const loadFiles = (directory: Directory | null = browseDir) => {
    const { attachDir, exportDir } = ensureDirs();
    const attachments = directory ? listFolder(directory) : listFilesRecursive(attachDir);
    const exportFiles = exportDir.list().filter(i => i instanceof File).map(f => ({ name: f.name, uri: f.uri, size: f.size, path: f.name }));
    setFiles(attachments);
    setExports(exportFiles);
  };

  const handleAddFile = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
    if (!result.canceled && result.assets[0]) {
      const { attachDir } = ensureDirs();
      const src = new File(result.assets[0].uri);
      const dest = new File(attachDir, `img_${Date.now()}.jpg`);
      await src.copy(dest);
      loadFiles();
    }
  };

  const handleImportFile = async () => {
    const result = await File.pickFileAsync({ mimeTypes: '*/*' });
    if (!result.canceled) {
      const { importDir } = ensureDirs();
      await result.result.copy(uniqueDestination(importDir, result.result.name));
      loadFiles();
    }
  };

  const handleDownloadTemplate = () => {
    Alert.alert('Download Resource', 'Choose a starter resource:', [
      { text: 'Node .gitignore', onPress: () => downloadTemplate('https://raw.githubusercontent.com/github/gitignore/main/Node.gitignore', 'node.gitignore') },
      { text: 'Python .gitignore', onPress: () => downloadTemplate('https://raw.githubusercontent.com/github/gitignore/main/Python.gitignore', 'python.gitignore') },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const downloadTemplate = async (url: string, name: string) => {
    try {
      const { resourceDir } = ensureDirs();
      await File.downloadFileAsync(url, new File(resourceDir, name), { idempotent: true });
      loadFiles();
      Alert.alert('Downloaded!', `Saved "${name}" to Attachments → resources`);
    } catch {
      Alert.alert('Download failed', 'Check your internet connection and try again.');
    }
  };

  const showAllFiles = () => {
    setBrowseDir(null);
    loadFiles(null);
  };

  const openFolder = (uri: string) => {
    const directory = new Directory(uri);
    setBrowseDir(directory);
    loadFiles(directory);
  };

  const goUpFolder = () => {
    if (!browseDir || browseDir.uri === getDirectories().attachDir.uri) {
      showAllFiles();
      return;
    }
    openFolder(browseDir.parentDirectory.uri);
  };

  const relocateFile = async (uri: string, name: string, directory: Directory, move: boolean) => {
    try {
      ensureDirs();
      const file = new File(uri);
      const destination = uniqueDestination(directory, name);
      if (move) await file.move(destination);
      else await file.copy(destination);
      loadFiles();
    } catch {
      Alert.alert('File error', `Could not ${move ? 'move' : 'copy'} "${name}".`);
    }
  };

  const chooseDestination = (uri: string, name: string, move: boolean) => {
    const { attachDir, archiveDir, copiedDir } = ensureDirs();
    Alert.alert(move ? 'Move file' : 'Copy file', 'Choose a destination folder:', [
      { text: 'Attachments root', onPress: () => relocateFile(uri, name, attachDir, move) },
      { text: move ? 'Archive' : 'Copied', onPress: () => relocateFile(uri, name, move ? archiveDir : copiedDir, move) },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const handleFileActions = (file: FileEntry) => {
    Alert.alert(file.name, file.path, [
      { text: 'Copy', onPress: () => chooseDestination(file.uri, file.name, false) },
      { text: 'Move', onPress: () => chooseDestination(file.uri, file.name, true) },
      { text: 'Delete', style: 'destructive', onPress: () => handleDeleteFile(file.uri, file.name) },
      { text: 'Cancel', style: 'cancel' },
    ]);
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
          <View style={s.fileTools}>
            <TouchableOpacity style={s.toolBtn} onPress={handleImportFile}>
              <Ionicons name="document-outline" size={15} color="#B3B3B3" />
              <Text style={s.toolText}>Import</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.toolBtn} onPress={handleDownloadTemplate}>
              <Ionicons name="cloud-download-outline" size={15} color="#B3B3B3" />
              <Text style={s.toolText}>Template</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.toolBtn} onPress={() => openFolder(ensureDirs().attachDir.uri)}>
              <Ionicons name="folder-open-outline" size={15} color="#B3B3B3" />
              <Text style={s.toolText}>Folders</Text>
            </TouchableOpacity>
          </View>

          {browseDir && (
            <View style={s.folderNav}>
              <TouchableOpacity onPress={goUpFolder}>
                <Ionicons name="arrow-back" size={18} color="#B3B3B3" />
              </TouchableOpacity>
              <Text style={s.folderPath} numberOfLines={1}>{relativePath(browseDir.uri) || 'attachments'}</Text>
              <TouchableOpacity onPress={showAllFiles}>
                <Text style={s.allFilesText}>All files</Text>
              </TouchableOpacity>
            </View>
          )}

          {files.map(f => (
            <TouchableOpacity key={f.uri} style={s.fileRow} onPress={() => 'isDirectory' in f ? openFolder(f.uri) : handleFileActions(f)}>
              <View style={s.fileIcon}><Ionicons name={'isDirectory' in f ? 'folder' : fileIcon(f.name)} size={18} color="#B3B3B3" /></View>
              <View style={s.rowInfo}>
                <Text style={s.rowTitle} numberOfLines={1}>{f.name}</Text>
                <Text style={s.rowSub}>{'isDirectory' in f ? 'Folder' : `${formatSize(f.size)} • ${f.path}`}</Text>
              </View>
              <Ionicons name={'isDirectory' in f ? 'chevron-forward' : 'ellipsis-horizontal'} size={16} color="#B3B3B3" />
            </TouchableOpacity>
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
  fileTools: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  toolBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#282828', borderRadius: 16, paddingHorizontal: 12, paddingVertical: 8 },
  toolText: { fontSize: 12, fontWeight: '600', color: '#B3B3B3' },
  folderNav: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 },
  folderPath: { flex: 1, fontSize: 12, color: '#B3B3B3', fontFamily: 'monospace' },
  allFilesText: { fontSize: 12, fontWeight: '600', color: Colors.primary },
  empty: { color: '#555', textAlign: 'center', marginTop: 40 },
  emptyState: { alignItems: 'center', paddingTop: 60 },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: '#fff', marginTop: 16 },
  emptySub: { fontSize: 13, color: '#B3B3B3', marginTop: 4 },
});
