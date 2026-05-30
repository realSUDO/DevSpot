import { View, Text, StyleSheet, TouchableOpacity, Animated, Dimensions, Pressable, Easing } from 'react-native';
import { useRef, useLayoutEffect } from 'react';
import { useRouter } from 'expo-router';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Colors } from '../constants/theme';

const { width } = Dimensions.get('window');
const DRAWER_W = width * 0.78;

type Props = { visible: boolean; onClose: () => void; children: React.ReactNode };

export default function SidebarLayout({ visible, onClose, children }: Props) {
  const translateX = useRef(new Animated.Value(0)).current;
  const router = useRouter();

  useLayoutEffect(() => {
    Animated.timing(translateX, { toValue: visible ? DRAWER_W : 0, duration: 180, useNativeDriver: true }).start();
  }, [visible]);

  const navigate = (path: string) => { onClose(); setTimeout(() => router.push(path as any), 250); };

  return (
    <View style={s.root}>
      {/* Drawer behind */}
      <View style={s.drawer}>
        {/* Profile */}
        <View style={s.profile}>
          <View style={s.avatar}><Ionicons name="person" size={22} color="#000" /></View>
          <Text style={s.profileName}>Developer</Text>
          <Text style={s.profileSub}>View profile</Text>
        </View>

        <View style={s.divider} />

        <TouchableOpacity style={s.item} onPress={() => navigate('/settings')}>
          <Ionicons name="settings-outline" size={22} color="#B3B3B3" />
          <Text style={s.itemText}>Settings and privacy</Text>
        </TouchableOpacity>

        <TouchableOpacity style={s.item} onPress={() => navigate('/(tabs)/library')}>
          <Ionicons name="time-outline" size={22} color="#B3B3B3" />
          <Text style={s.itemText}>Your activity</Text>
        </TouchableOpacity>

        <TouchableOpacity style={s.item} onPress={onClose}>
          <Ionicons name="bookmark-outline" size={22} color="#B3B3B3" />
          <Text style={s.itemText}>Saved snippets</Text>
        </TouchableOpacity>

        <TouchableOpacity style={s.item} onPress={onClose}>
          <Ionicons name="cloud-outline" size={22} color="#B3B3B3" />
          <Text style={s.itemText}>Cloud sync</Text>
        </TouchableOpacity>

        <TouchableOpacity style={s.item} onPress={onClose}>
          <Ionicons name="flash-outline" size={22} color="#B3B3B3" />
          <Text style={s.itemText}>What's new</Text>
        </TouchableOpacity>

        <View style={s.footer}>
          <Text style={s.footerText}>DevSnippets v1.0.0</Text>
        </View>
      </View>

      {/* Main content pushed right */}
      <Animated.View style={[s.main, { transform: [{ translateX }] }]}>
        {children}
        {visible && (
          <Pressable style={s.overlay} onPress={onClose} />
        )}
      </Animated.View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#282828' },
  drawer: { position: 'absolute', left: 0, top: 0, bottom: 0, width: DRAWER_W, backgroundColor: '#282828', paddingTop: 70, paddingHorizontal: 24 },
  profile: { marginBottom: 24 },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center', marginBottom: 14 },
  profileName: { fontSize: 20, fontWeight: '700', color: '#fff' },
  profileSub: { fontSize: 13, color: '#B3B3B3', marginTop: 2 },
  divider: { height: 1, backgroundColor: '#3a3a3a', marginVertical: 14 },
  item: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, gap: 16 },
  itemText: { fontSize: 15, fontWeight: '500', color: '#fff' },
  footer: { position: 'absolute', bottom: 50, left: 24 },
  footerText: { fontSize: 12, color: '#444' },
  main: { flex: 1, backgroundColor: '#121212', borderRadius: 0, overflow: 'hidden' },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.4)', borderRadius: 8 },
});
