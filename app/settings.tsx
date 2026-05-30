import { View, Text, StyleSheet, TouchableOpacity, TextInput, Switch, ScrollView, Alert } from 'react-native';
import { useState, useEffect } from 'react';
import { useRouter } from 'expo-router';
import Ionicons from '@react-native-vector-icons/ionicons';
import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { File, Paths } from 'expo-file-system';
import { getAllSnippets } from '../database/db';
import { Colors } from '../constants/theme';

const API_KEY_STORE = 'ai_api_key';
const THEME_KEY = 'app_theme';

export default function SettingsScreen() {
  const router = useRouter();
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [hasKey, setHasKey] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [snippetCount, setSnippetCount] = useState(0);
  const [dbSize, setDbSize] = useState('...');

  useEffect(() => {
    SecureStore.getItemAsync(API_KEY_STORE).then(k => { if (k) { setApiKey(k); setHasKey(true); } });
    AsyncStorage.getItem(THEME_KEY).then(v => { if (v !== null) setDarkMode(v === 'dark'); });
    getAllSnippets().then(s => setSnippetCount(s.length));
    // Get DB file size
    try {
      const dbFile = new File(Paths.document, '../databases/devsnippets.db');
      if (dbFile.exists) setDbSize(formatSize(dbFile.size));
      else setDbSize('< 1 KB');
    } catch { setDbSize('< 1 KB'); }
  }, []);

  const handleThemeToggle = async (val: boolean) => {
    setDarkMode(val);
    await AsyncStorage.setItem(THEME_KEY, val ? 'dark' : 'light');
  };

  const handleSaveKey = async () => {
    if (!apiKey.trim()) { Alert.alert('Error', 'Enter an API key'); return; }
    await SecureStore.setItemAsync(API_KEY_STORE, apiKey.trim());
    setHasKey(true);
    Alert.alert('Saved', 'API key stored securely.');
  };

  const handleDeleteKey = () => {
    Alert.alert('Delete API Key', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await SecureStore.deleteItemAsync(API_KEY_STORE); setApiKey(''); setHasKey(false); } },
    ]);
  };

  return (
    <View style={s.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scroll}>
        {/* Profile Card */}
        <View style={s.profileCard}>
          <View style={s.avatar}><Ionicons name="person" size={24} color="#000" /></View>
          <View style={s.profileInfo}>
            <View style={s.profileNameRow}>
              <Text style={s.profileName}>Developer</Text>
              <Ionicons name="checkmark-circle" size={16} color={Colors.primary} />
            </View>
            <Text style={s.profilePlan}>Free Plan</Text>
          </View>
        </View>

        {/* AI Configuration */}
        <Text style={s.sectionTitle}>AI Configuration</Text>
        <View style={s.card}>
          <Text style={s.cardLabel}>OpenAI / Gemini API Key</Text>
          <View style={s.keyRow}>
            <TextInput
              style={s.keyInput}
              value={apiKey}
              onChangeText={setApiKey}
              placeholder="sk-... or AIza..."
              placeholderTextColor="#555"
              secureTextEntry={!showKey}
              autoCapitalize="none"
              autoCorrect={false}
              selectionColor={Colors.primary}
            />
            <TouchableOpacity onPress={() => setShowKey(!showKey)}>
              <Ionicons name={showKey ? 'eye-off' : 'eye'} size={20} color="#B3B3B3" />
            </TouchableOpacity>
          </View>
          <Text style={s.keyHint}>Your key is stored securely on device via SecureStore.</Text>
          <View style={s.keyActions}>
            <TouchableOpacity style={s.saveKeyBtn} onPress={handleSaveKey}>
              <Text style={s.saveKeyText}>Save Key</Text>
            </TouchableOpacity>
            {hasKey && (
              <TouchableOpacity onPress={handleDeleteKey}>
                <Text style={s.deleteKeyText}>Delete</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Appearance */}
        <Text style={s.sectionTitle}>Appearance</Text>
        <View style={s.card}>
          <View style={s.settingRow}>
            <View style={s.settingLeft}>
              <Ionicons name="moon" size={20} color="#B3B3B3" />
              <Text style={s.settingLabel}>Dark mode</Text>
            </View>
            <Switch
              value={darkMode}
              onValueChange={handleThemeToggle}
              trackColor={{ false: '#282828', true: Colors.primary }}
              thumbColor="#fff"
            />
          </View>
        </View>

        {/* Storage */}
        <Text style={s.sectionTitle}>Storage</Text>
        <View style={s.card}>
          <View style={s.settingRow}>
            <View style={s.settingLeft}>
              <Ionicons name="server" size={20} color="#B3B3B3" />
              <Text style={s.settingLabel}>SQLite usage</Text>
            </View>
            <Text style={{ color: '#B3B3B3', fontSize: 13 }}>{snippetCount} snippets</Text>
          </View>
          <View style={s.storageBar}>
            <View style={[s.storageFill, { width: `${Math.min(snippetCount * 2, 100)}%` }]} />
          </View>
          <Text style={s.storageText}>{dbSize} used • Local SQLite database</Text>
        </View>

        {/* Status */}
        <View style={s.statusRow}>
          <Ionicons name={hasKey ? 'checkmark-circle' : 'alert-circle'} size={16} color={hasKey ? Colors.primary : '#555'} />
          <Text style={s.statusText}>{hasKey ? 'AI configured' : 'No API key — AI features disabled'}</Text>
        </View>

        {/* Logout */}
        <TouchableOpacity style={s.logoutBtn}>
          <Ionicons name="log-out-outline" size={20} color="#E74C3C" />
          <Text style={s.logoutText}>Logout</Text>
        </TouchableOpacity>

        {/* Version */}
        <Text style={s.version}>DevSnippets v1.0.0</Text>
      </ScrollView>
    </View>
  );
}

function formatSize(b: number) {
  if (b < 1024) return `${b} B`;
  if (b < 1048576) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / 1048576).toFixed(1)} MB`;
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212' },
  scroll: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 40 },
  profileCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#181818', borderRadius: 8, padding: 16, marginBottom: 24 },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center' },
  profileInfo: { marginLeft: 14 },
  profileNameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  profileName: { fontSize: 18, fontWeight: '700', color: '#fff' },
  profilePlan: { fontSize: 12, color: '#B3B3B3', marginTop: 2 },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: '#B3B3B3', letterSpacing: 0.5, marginBottom: 10, marginTop: 8 },
  card: { backgroundColor: '#181818', borderRadius: 8, padding: 16, marginBottom: 16 },
  cardLabel: { fontSize: 14, fontWeight: '600', color: '#fff', marginBottom: 10 },
  keyRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#121212', borderRadius: 6, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 8 },
  keyInput: { flex: 1, fontSize: 14, color: '#fff', marginRight: 8 },
  keyHint: { fontSize: 11, color: '#555', marginBottom: 12 },
  keyActions: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  saveKeyBtn: { backgroundColor: Colors.primary, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 8 },
  saveKeyText: { fontSize: 13, fontWeight: '700', color: '#000' },
  deleteKeyText: { fontSize: 13, fontWeight: '600', color: '#E74C3C' },
  settingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  settingLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  settingLabel: { fontSize: 15, color: '#fff' },
  storageBar: { height: 4, backgroundColor: '#282828', borderRadius: 2, marginTop: 12, marginBottom: 6 },
  storageFill: { width: '25%', height: '100%', backgroundColor: Colors.primary, borderRadius: 2 },
  storageText: { fontSize: 11, color: '#555' },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 20, marginTop: 8 },
  statusText: { fontSize: 13, color: '#B3B3B3' },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 14 },
  logoutText: { fontSize: 15, color: '#E74C3C', fontWeight: '500' },
  version: { fontSize: 12, color: '#444', textAlign: 'center', marginTop: 24 },
});
