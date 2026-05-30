import { Tabs, useRouter } from 'expo-router';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Colors } from '../../constants/theme';

export default function TabLayout() {
  return (
    <Tabs screenOptions={{
      tabBarActiveTintColor: '#fff',
      tabBarInactiveTintColor: Colors.textMuted,
      tabBarStyle: { backgroundColor: Colors.background, borderTopColor: Colors.border, borderTopWidth: 0.5, paddingTop: 4 },
      headerStyle: { backgroundColor: Colors.background },
      headerTintColor: Colors.text,
      headerShadowVisible: false,
      sceneStyle: { backgroundColor: Colors.background },
    }}>
      <Tabs.Screen name="index" options={{ title: 'Home', headerShown: false, tabBarIcon: ({ color, size }) => <Ionicons name="home" size={size} color={color} /> }} />
      <Tabs.Screen name="search" options={{ title: 'Search', headerShown: false, tabBarIcon: ({ color, size }) => <Ionicons name="search" size={size} color={color} /> }} />
      <Tabs.Screen name="library" options={{ title: 'Library', headerShown: false, tabBarIcon: ({ color, size }) => <Ionicons name="library" size={size} color={color} /> }} />
      <Tabs.Screen name="create" options={{ title: 'Create', headerShown: false, tabBarIcon: ({ color, size }) => <Ionicons name="add-circle" size={size} color={color} /> }} />
    </Tabs>
  );
}
