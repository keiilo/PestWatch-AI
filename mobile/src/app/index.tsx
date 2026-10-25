import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/context/AuthContext';

export default function HomeScreen() {
  const { user, logout } = useAuth();

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.title}>Kumusta, {user?.name}!</Text>
        <Text style={styles.subtitle}>Naka-login ka na. Ang scan ng talong ay idadagdag natin sa susunod.</Text>

        <Pressable style={styles.button} onPress={logout}>
          <Text style={styles.buttonText}>Mag-logout</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f5f7f2' },
  container: { flex: 1, padding: 24, justifyContent: 'center' },
  title: { fontSize: 26, fontWeight: '700', color: '#2e7d32', marginBottom: 8 },
  subtitle: { fontSize: 15, color: '#555', marginBottom: 28 },
  button: {
    backgroundColor: '#2e7d32',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});