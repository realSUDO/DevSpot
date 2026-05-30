import { View, Text, TextInput, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useCallback, useState } from 'react';
import { useFocusEffect, useRouter, useLocalSearchParams } from 'expo-router';
import Ionicons from '@react-native-vector-icons/ionicons';
import { createSnippet, getSnippetById, updateSnippet } from '../../database/db';
import { Colors } from '../../constants/theme';

const LANGUAGES = ['javascript', 'python', 'typescript', 'rust', 'go', 'swift', 'sql', 'html', 'css', 'bash'];

export default function CreateScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const isEditing = !!id;

  const [title, setTitle] = useState('');
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [tags, setTags] = useState('');

  useFocusEffect(useCallback(() => {
    if (id) {
      getSnippetById(id).then(s => {
        if (s) { setTitle(s.title); setCode(s.code); setLanguage(s.language); setTags(s.tags); }
      });
    } else {
      setTitle('');
      setCode('');
      setLanguage('javascript');
      setTags('');
    }
  }, [id]));

  const handleSave = async () => {
    if (!title.trim()) { Alert.alert('Error', 'Enter a title'); return; }
    if (!code.trim()) { Alert.alert('Error', 'Enter some code'); return; }
    if (isEditing) {
      await updateSnippet(id!, { title: title.trim(), code: code.trim(), language, tags: tags.trim() });
    } else {
      await createSnippet({ title: title.trim(), code: code.trim(), language, tags: tags.trim() });
    }
    router.back();
  };

  return (
    <View style={s.container}>
      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="close" size={26} color="#fff" />
        </TouchableOpacity>
        <Text style={s.headerTitle}>{isEditing ? 'Edit Snippet' : 'New Snippet'}</Text>
        <TouchableOpacity onPress={handleSave} style={s.saveBtn}>
          <Text style={s.saveBtnText}>SAVE</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scroll}>
        {/* Title Input */}
        <TextInput
          style={s.titleInput}
          value={title}
          onChangeText={setTitle}
          placeholder="Snippet title..."
          placeholderTextColor="#555"
          selectionColor={Colors.primary}
        />

        {/* Language Chips */}
        <Text style={s.label}>SELECT LANGUAGE</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.chipsScroll}>
          {LANGUAGES.map(lang => (
            <TouchableOpacity
              key={lang}
              style={[s.chip, language === lang && s.chipActive]}
              onPress={() => setLanguage(lang)}
            >
              <Text style={[s.chipText, language === lang && s.chipTextActive]}>
                {lang.toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Code Editor */}
        <Text style={s.label}>EDITOR</Text>
        <View style={s.editorWrap}>
          <View style={s.lineNumbers}>
            {code.split('\n').map((_, i) => (
              <Text key={i} style={s.lineNum}>{i + 1}</Text>
            ))}
            {code === '' && <Text style={s.lineNum}>1</Text>}
          </View>
          <TextInput
            style={s.codeInput}
            value={code}
            onChangeText={setCode}
            placeholder="Write your code here..."
            placeholderTextColor="#444"
            multiline
            textAlignVertical="top"
            autoCapitalize="none"
            autoCorrect={false}
            selectionColor={Colors.primary}
          />
        </View>

        {/* Tags */}
        <Text style={s.label}>TAGS</Text>
        <View style={s.tagInputWrap}>
          <Ionicons name="pricetag-outline" size={16} color="#555" />
          <TextInput
            style={s.tagInput}
            value={tags}
            onChangeText={setTags}
            placeholder="react, hooks, utils"
            placeholderTextColor="#555"
            selectionColor={Colors.primary}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 52, paddingHorizontal: 16, paddingBottom: 12 },
  headerTitle: { fontSize: 16, fontWeight: '600', color: '#fff' },
  saveBtn: { backgroundColor: Colors.primary, borderRadius: 20, paddingHorizontal: 22, paddingVertical: 10 },
  saveBtnText: { fontSize: 14, fontWeight: '700', color: '#000', letterSpacing: 0.5 },
  scroll: { paddingHorizontal: 16, paddingBottom: 40 },
  titleInput: { fontSize: 22, fontWeight: '700', color: '#fff', paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#282828', marginBottom: 20 },
  label: { fontSize: 11, fontWeight: '700', color: '#B3B3B3', letterSpacing: 1, marginBottom: 10, marginTop: 8 },
  chipsScroll: { marginBottom: 20 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 16, backgroundColor: '#282828', marginRight: 8 },
  chipActive: { backgroundColor: Colors.primary },
  chipText: { fontSize: 12, fontWeight: '600', color: '#B3B3B3' },
  chipTextActive: { color: '#000' },
  editorWrap: { flexDirection: 'row', backgroundColor: '#181818', borderRadius: 8, minHeight: 240, marginBottom: 20 },
  lineNumbers: { paddingVertical: 14, paddingHorizontal: 10, borderRightWidth: 1, borderRightColor: '#282828' },
  lineNum: { fontSize: 12, fontFamily: 'monospace', color: '#444', lineHeight: 20, textAlign: 'right' },
  codeInput: { flex: 1, padding: 14, fontSize: 13, fontFamily: 'monospace', color: '#e0e0e0', lineHeight: 20 },
  tagInputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#181818', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 12, gap: 8 },
  tagInput: { flex: 1, fontSize: 14, color: '#fff' },
});
