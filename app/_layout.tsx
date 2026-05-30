import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { initDatabase } from '../database/db';

export default function RootLayout() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    initDatabase().finally(() => setReady(true));
  }, []);

  if (!ready) {
    return <View style={{ flex: 1, backgroundColor: '#121212', justifyContent: 'center', alignItems: 'center' }}><ActivityIndicator color="#1DB954" size="large" /></View>;
  }

  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#121212' } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="create" options={{ presentation: 'modal', headerShown: true, title: 'New Snippet', headerStyle: { backgroundColor: '#181818' }, headerTintColor: '#fff' }} />
        <Stack.Screen name="snippet/[id]" options={{ headerShown: true, title: '', headerStyle: { backgroundColor: '#121212' }, headerTintColor: '#fff', headerTransparent: true }} />
      </Stack>
    </>
  );
}
