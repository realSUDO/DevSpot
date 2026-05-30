import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import Ionicons from '@react-native-vector-icons/ionicons';
import * as Clipboard from 'expo-clipboard';
import * as ImagePicker from 'expo-image-picker';
import { File, Directory, Paths } from 'expo-file-system';
import { Snippet } from '../../types';
import { getSnippetById, deleteSnippet, toggleFavorite, saveExplanation } from '../../database/db';
import { getCodeExplanation } from '../../services/ai';
import { exportAsTxt, exportAsJs, exportAsJson, shareSnippet } from '../../services/export';
import { Colors } from '../../constants/theme';

export default function SnippetDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [snippet, setSnippet] = useState<Snippet | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  const load = () => { if (id) getSnippetById(id).then(setSnippet); };
  useEffect(() => { load(); }, [id]);

  const handleFavorite = async () => { if (id) { await toggleFavorite(id); load(); } };
  const handleDelete = () => {
    Alert.alert('Delete Snippet', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await deleteSnippet(id!); router.back(); } },
    ]);
  };

  const handleExplain = async () => {
    if (!snippet) return;
    setAiLoading(true);
    const result = await getCodeExplanation(snippet.code, snippet.language);
    setAiLoading(false);
    if (result.error) { Alert.alert('AI Error', result.error); return; }
    await saveExplanation(id!, result.explanation);
    load();
  };

  const handleExport = () => {
    if (!snippet) return;
    Alert.alert('Export Snippet', 'Choose format:', [
      { text: '.txt', onPress: () => { exportAsTxt(snippet); Alert.alert('Exported!', 'Saved to Library → Exports'); } },
      { text: '.js', onPress: () => { exportAsJs(snippet); Alert.alert('Exported!', 'Saved to Library → Exports'); } },
      { text: '.json', onPress: () => { exportAsJson(snippet); Alert.alert('Exported!', 'Saved to Library → Exports'); } },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const handleShare = async () => { if (snippet) await shareSnippet(snippet); };

  const handleAttach = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
    if (!result.canceled && result.assets[0]) {
      const attachDir = new Directory(Paths.document, `devsnippets/attachments/${id}`);
      if (!attachDir.exists) attachDir.create({ intermediates: true });
      const src = new File(result.assets[0].uri);
      await src.copy(new File(attachDir, `screenshot_${Date.now()}.jpg`));
      Alert.alert('Attached!', 'Screenshot saved to Library → Attachments');
    }
  };

  if (!snippet) return <View style={s.center}><ActivityIndicator color={Colors.primary} size="large" /></View>;

  return (
    <View style={s.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scroll}>
        {/* Header */}
        <View style={s.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="chevron-down" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={s.headerLabel}>{snippet.language}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
            <TouchableOpacity onPress={handleAttach}>
              <Ionicons name="attach-outline" size={22} color="#B3B3B3" />
            </TouchableOpacity>
            <TouchableOpacity onPress={handleFavorite}>
              <Ionicons name={snippet.isFavorite ? 'heart' : 'heart-outline'} size={22} color={snippet.isFavorite ? Colors.primary : '#B3B3B3'} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Title */}
        <Text style={s.title}>{snippet.title}</Text>
        <Text style={s.meta}>{snippet.language} • {timeAgo(snippet.updatedAt)}</Text>

        {/* Code */}
        <View style={s.codeHeader}>
          <Text style={s.codeLang}>{snippet.language}</Text>
          <TouchableOpacity onPress={() => { Clipboard.setStringAsync(snippet.code); Alert.alert('Copied!', 'Code copied to clipboard.'); }}>
            <Ionicons name="copy-outline" size={16} color="#B3B3B3" />
          </TouchableOpacity>
        </View>
        <View style={s.codeBlock}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} nestedScrollEnabled>
            <Text style={s.code}>{colorize(snippet.code)}</Text>
          </ScrollView>
        </View>

        {/* Edit / Delete / Share */}
        <View style={s.bottomActions}>
          <TouchableOpacity style={s.bottomBtn} onPress={() => router.push(`/create?id=${id}`)}>
            <Ionicons name="create-outline" size={18} color="#fff" />
            <Text style={s.bottomBtnText}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.bottomBtn} onPress={handleShare}>
            <Ionicons name="share-outline" size={18} color="#fff" />
            <Text style={s.bottomBtnText}>Share</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.bottomBtn} onPress={handleExport}>
            <Ionicons name="download-outline" size={18} color="#fff" />
            <Text style={s.bottomBtnText}>Export</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[s.bottomBtn, { borderColor: '#E74C3C40' }]} onPress={handleDelete}>
            <Ionicons name="trash-outline" size={18} color="#E74C3C" />
            <Text style={[s.bottomBtnText, { color: '#E74C3C' }]}>Delete</Text>
          </TouchableOpacity>
        </View>

        {/* Explain with AI */}
        {!snippet.explanation ? (
          <TouchableOpacity style={s.aiBox} onPress={handleExplain} activeOpacity={0.85} disabled={aiLoading}>
            {aiLoading ? (
              <ActivityIndicator size="small" color={Colors.primary} />
            ) : (
              <Ionicons name="sparkles" size={20} color={Colors.primary} />
            )}
            <View style={{ flex: 1 }}>
              <Text style={s.aiBoxTitle}>{aiLoading ? 'Generating...' : 'Explain with AI'}</Text>
              <Text style={s.aiBoxSub}>{aiLoading ? 'Generating your explanation' : 'Get a logic breakdown of this snippet'}</Text>
            </View>
            {!aiLoading && <Ionicons name="chevron-forward" size={16} color="#555" />}
          </TouchableOpacity>
        ) : (
          <View style={s.aiBox}>
            <View>
              <View style={s.aiResultHead}>
                <Ionicons name="sparkles" size={16} color={Colors.primary} />
                <Text style={s.aiResultTitle}>Logic Explanation</Text>
              </View>
              <Text style={s.aiResultBody}>{snippet.explanation}</Text>
            </View>
          </View>
        )}

        {/* Tags */}
        {snippet.tags ? (
          <View style={s.tags}>
            {snippet.tags.split(',').map(t => t.trim()).filter(Boolean).map(tag => (
              <View key={tag} style={s.tag}><Text style={s.tagText}>{tag}</Text></View>
            ))}
          </View>
        ) : null}

        <View style={{ height: 60 }} />
      </ScrollView>
    </View>
  );
}

function timeAgo(iso: string) {
  const d = Date.now() - new Date(iso).getTime();
  const m = Math.floor(d / 60000);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

function colorize(code: string) {
  const keywords = /\b(const|let|var|function|return|if|else|for|while|import|export|from|async|await|class|try|catch|def|self|None|True|False|func|package|SELECT|FROM|WHERE|CREATE|TABLE|INSERT|INTO|VALUES|PRIMARY|KEY|NOT|NULL|DEFAULT|new|this|throw|typeof|void)\b/g;
  const strings = /(["'`])(?:(?=(\\?))\2.)*?\1/g;
  const comments = /(\/\/.*|#.*|--.*)/g;
  const numbers = /\b(\d+)\b/g;
  const funcs = /\b([a-zA-Z_]\w*)\s*(?=\()/g;

  const allMatches: { index: number; length: number; color: string; text: string }[] = [];
  let match;

  while ((match = keywords.exec(code)) !== null) allMatches.push({ index: match.index, length: match[0].length, color: '#ff79c6', text: match[0] });
  while ((match = strings.exec(code)) !== null) allMatches.push({ index: match.index, length: match[0].length, color: '#50fa7b', text: match[0] });
  while ((match = comments.exec(code)) !== null) allMatches.push({ index: match.index, length: match[0].length, color: '#6272a4', text: match[0] });
  while ((match = numbers.exec(code)) !== null) allMatches.push({ index: match.index, length: match[0].length, color: '#bd93f9', text: match[0] });
  while ((match = funcs.exec(code)) !== null) allMatches.push({ index: match.index, length: match[0].length, color: '#8be9fd', text: match[0] });

  allMatches.sort((a, b) => a.index - b.index);

  const filtered: typeof allMatches = [];
  let end = 0;
  for (const m of allMatches) {
    if (m.index >= end) { filtered.push(m); end = m.index + m.length; }
  }

  const parts: { text: string; color: string }[] = [];
  let lastIndex = 0;
  for (const m of filtered) {
    if (m.index > lastIndex) parts.push({ text: code.slice(lastIndex, m.index), color: '#f8f8f2' });
    parts.push({ text: m.text, color: m.color });
    lastIndex = m.index + m.length;
  }
  if (lastIndex < code.length) parts.push({ text: code.slice(lastIndex), color: '#f8f8f2' });

  return parts.map((p, i) => <Text key={i} style={{ color: p.color }}>{p.text}</Text>);
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212' },
  center: { flex: 1, backgroundColor: '#121212', justifyContent: 'center', alignItems: 'center' },
  scroll: { paddingTop: 52, paddingHorizontal: 16 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 },
  headerLabel: { fontSize: 12, fontWeight: '600', color: '#B3B3B3', textTransform: 'uppercase', letterSpacing: 1 },
  title: { fontSize: 22, fontWeight: '700', color: '#fff', marginBottom: 4 },
  meta: { fontSize: 13, color: '#B3B3B3', marginBottom: 20 },
  codeHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  codeLang: { fontSize: 11, color: '#555', fontFamily: 'monospace', textTransform: 'uppercase' },
  codeBlock: { backgroundColor: '#181818', borderRadius: 8, padding: 16, marginBottom: 20 },
  code: { fontFamily: 'monospace', fontSize: 13, color: '#e0e0e0', lineHeight: 20 },
  aiBox: { backgroundColor: '#181818', borderRadius: 8, padding: 16, marginBottom: 20, flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderColor: '#1DB95430' },
  aiBoxTitle: { fontSize: 14, fontWeight: '700', color: '#fff' },
  aiBoxSub: { fontSize: 12, color: '#B3B3B3', marginTop: 2 },
  aiResultHead: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 },
  aiResultTitle: { fontSize: 14, fontWeight: '700', color: Colors.primary },
  aiResultBody: { fontSize: 13, color: '#B3B3B3', lineHeight: 22 },
  bottomActions: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  bottomBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 12, borderRadius: 8, borderWidth: 1, borderColor: '#282828' },
  bottomBtnText: { fontSize: 13, fontWeight: '500', color: '#fff' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: { backgroundColor: '#282828', borderRadius: 4, paddingHorizontal: 10, paddingVertical: 5 },
  tagText: { fontSize: 11, color: '#B3B3B3', fontFamily: 'monospace' },
});
