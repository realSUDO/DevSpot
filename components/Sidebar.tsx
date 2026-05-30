import { View, Text, StyleSheet, TouchableOpacity, Modal, Animated, Dimensions, Pressable } from 'react-native';
import { useRef, useEffect } from 'react';
import { useRouter } from 'expo-router';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Colors } from '../constants/theme';

const { width } = Dimensions.get('window');
const DRAWER_W = width * 0.75;

type Props = { visible: boolean; onClose: () => void };

export default function Sidebar({ visible, onClose }: Props) {
  const translateX = useRef(new Animated.Value(-DRAWER_W)).current;
  const router = useRouter();

  useEffect(() => {
    Animated.timing(translateX, { toValue: visible ? 0 : -DRAWER_W, duration: 250, useNativeDriver: true }).start();
  }, [visible]);

  const navigate = (path: string) => { onClose(); setTimeout(() => router.push(path as any), 200); };

  if (!visible) return null;

  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={onClose}>
      <View style={s.overlay}>
        <Pressable style={s.backdrop} onPress={onClose} />
        <Animated.View style={[s.drawer, { transform: [{ translateX }] }]}>  
          {/* Profile */}
          <View style={s.profile}>
            <View style={s.avatar}><Ionicons name="person" size={20} color="#000" /></View>
            <View style={s.profileInfo}>
              <Text style={s.profileName}>Developer</Text>
              <Text style={s.profileSub}>View profile</Text>
            </View>
          </View>

          <View style={s.divider} />

          {/* Menu Items */}
          <TouchableOpacity style={s.item} onPress={() => navigate('/settings')}>
            <Ionicons name="settings-outline" size={22} color="#fff" />
            <Text style={s.itemText}>Settings</Text>
          </TouchableOpacity>

          <TouchableOpacity style={s.item} onPress={() => navigate('/(tabs)/library')}>
            <Ionicons name="folder-outline" size={22} color="#fff" />
            <Text style={s.itemText}>Your Files</Text>
          </TouchableOpacity>

          <TouchableOpacity style={s.item} onPress={onClose}>
            <Ionicons name="heart-outline" size={22} color="#fff" />
            <Text style={s.itemText}>Liked Snippets</Text>
          </TouchableOpacity>

          <TouchableOpacity style={s.item} onPress={onClose}>
            <Ionicons name="cloud-outline" size={22} color="#fff" />
            <Text style={s.itemText}>Cloud Sync</Text>
          </TouchableOpacity>

          <View style={s.divider} />

          <TouchableOpacity style={s.item} onPress={onClose}>
            <Ionicons name="help-circle-outline" size={22} color="#fff" />
            <Text style={s.itemText}>Help & Support</Text>
          </TouchableOpacity>

          <TouchableOpacity style={s.item} onPress={onClose}>
            <Ionicons name="information-circle-outline" size={22} color="#fff" />
            <Text style={s.itemText}>About</Text>
          </TouchableOpacity>

          <View style={s.footer}>
            <Text style={s.footerText}>DevSnippets v1.0.0</Text>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  overlay: { flex: 1, flexDirection: 'row' },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' },
  drawer: { position: 'absolute', left: 0, top: 0, bottom: 0, width: DRAWER_W, backgroundColor: '#181818', paddingTop: 60, paddingHorizontal: 20 },
  profile: { flexDirection: 'row', alignItems: 'center', marginBottom: 24 },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center' },
  profileInfo: { marginLeft: 14 },
  profileName: { fontSize: 18, fontWeight: '700', color: '#fff' },
  profileSub: { fontSize: 12, color: '#B3B3B3', marginTop: 2 },
  divider: { height: 1, backgroundColor: '#282828', marginVertical: 16 },
  item: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, gap: 14 },
  itemText: { fontSize: 15, fontWeight: '500', color: '#fff' },
  footer: { position: 'absolute', bottom: 40, left: 20 },
  footerText: { fontSize: 12, color: '#555' },
});
