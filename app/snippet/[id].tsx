import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Snippet } from '../../types';
import { getSnippetById, deleteSnippet, toggleFavorite, saveExplanation } from '../../database/db';
import { Colors, Spacing, FontSize } from '../../constants/theme';

export default function SnippetDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [snippet, setSnippet] = useState<Snippet | null>(null);
  const [loading, setLoading] = useState(false);

  const load = () => { if (id) getSnippetById(id).then(setSnippet); };
  useEffect(() => { load(); }, [id]);

  const handleFavorite = async () => {
    if (!id) return;
    await toggleFavorite(id);
    load();
  };

  const handleDelete = () => {
    Alert.alert('Delete Snippet', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await deleteSnippet(id!); router.back(); } },
    ]);
  };

  const handleEdit = () => router.push(`/create?id=${id}`);

  if (!snippet) {
    return <View style={styles.loading}><ActivityIndicator color={Colors.primary} size="large" /></View>;
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="chevron-down" size={24} color={Colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerSub} numberOfLines={1}>Collection: {snippet.tags.split(',')[0] || snippet.language}</Text>
          <TouchableOpacity onPress={handleDelete}>
            <Ionicons name="ellipsis-horizontal" size={20} color={Colors.text} />
          </TouchableOpacity>
        </View>

        {/* Title */}
        <Text style={styles.title}>{snippet.title}</Text>
        <Text style={styles.meta}>
          <Text style={{ color: langColor(snippet.language) }}>{snippet.language}</Text>
          {' • '}{timeAgo(snippet.updatedAt)}
        </Text>

        {/* Code Block */}
        <View style={styles.codeBlock}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <Text style={styles.code}>{snippet.code}</Text>
          </ScrollView>
        </View>

        {/* Action Bar */}
        <View style={styles.actionBar}>
          <TouchableOpacity onPress={handleFavorite} style={styles.actionBtn}>
            <Ionicons name={snippet.isFavorite ? 'heart' : 'heart-outline'} size={24} color={snippet.isFavorite ? Colors.primary : Colors.text} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.playBtn} onPress={handleEdit}>
            <Ionicons name="create" size={22} color="#000" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={handleDelete}>
            <Ionicons name="trash-outline" size={22} color={Colors.text} />
          </TouchableOpacity>
        </View>

        {/* AI Explanation Section */}
        {snippet.explanation ? (
          <View style={styles.explanationSection}>
            <View style={styles.explanationHeader}>
              <Ionicons name="sparkles" size={18} color={Colors.primary} />
              <Text style={styles.explanationTitle}>Logic Explanation</Text>
            </View>
            <Text style={styles.explanationText}>{snippet.explanation}</Text>
          </View>
        ) : (
          <TouchableOpacity style={styles.explainBtn} onPress={() => Alert.alert('AI', 'Configure API key in Settings to enable AI explanations.')} activeOpacity={0.8}>
            <Ionicons name="sparkles" size={18} color="#000" />
            <Text style={styles.explainBtnText}>Explain with AI</Text>
          </TouchableOpacity>
        )}

        {/* Tags */}
        {snippet.tags ? (
          <View style={styles.tagsRow}>
            {snippet.tags.split(',').map(t => t.trim()).filter(Boolean).map(tag => (
              <View key={tag} style={styles.tag}><Text style={styles.tagText}>{tag}</Text></View>
            ))}
          </View>
        ) : null}

        <View style={{ height: 60 }} />
      </ScrollView>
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
  loading: { flex: 1, backgroundColor: Colors.background, justifyContent: 'center', alignItems: 'center' },
  scroll: { paddingHorizontal: Spacing.md, paddingTop: 60 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.lg },
  backBtn: { padding: 4 },
  headerSub: { fontSize: 12, color: Colors.textSecondary, flex: 1, textAlign: 'center' },
  title: { fontSize: 24, fontWeight: '700', color: Colors.text, marginBottom: 6 },
  meta: { fontSize: 13, color: Colors.textSecondary, marginBottom: Spacing.lg },
  codeBlock: { backgroundColor: '#1E1E1E', borderRadius: 8, padding: Spacing.md, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)', marginBottom: Spacing.lg },
  code: { fontFamily: 'monospace', fontSize: 13, color: '#e0e0e0', lineHeight: 20 },
  actionBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 32, marginBottom: Spacing.xl },
  actionBtn: { padding: 8 },
  playBtn: { width: 56, height: 56, borderRadius: 28, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center' },
  explanationSection: { backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 12, padding: Spacing.md, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)', marginBottom: Spacing.lg },
  explanationHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  explanationTitle: { fontSize: 16, fontWeight: '700', color: Colors.text },
  explanationText: { fontSize: 14, color: Colors.textSecondary, lineHeight: 22 },
  explainBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: Colors.primary, borderRadius: 24, paddingVertical: 14, marginBottom: Spacing.lg },
  explainBtnText: { fontSize: 15, fontWeight: '700', color: '#000' },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: Spacing.lg },
  tag: { backgroundColor: Colors.surfaceElevated, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6 },
  tagText: { fontSize: 12, color: Colors.textSecondary, fontWeight: '500' },
});
