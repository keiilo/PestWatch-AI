import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/context/AuthContext';

export default function HomeScreen() {
  const { user, logout } = useAuth();
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.title}>Kumusta, {user?.name}!</Text>
        <Text style={styles.subtitle}>
          Kumuha ng litrato ng dahon, tangkay, o bunga ng talong para malaman kung may peste o depekto.
        </Text>

        <Pressable style={styles.button} onPress={() => router.push('/scan')}>
          <Text style={styles.buttonText}>Mag-scan ng talong</Text>
        </Pressable>

        <Pressable style={styles.secondary} onPress={logout}>
          <Text style={styles.secondaryText}>Mag-logout</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f5f7f2' },
  container: { flex: 1, padding: 24, justifyContent: 'center' },
  title: { fontSize: 26, fontWeight: '700', color: '#2e7d32', marginBottom: 8 },
  subtitle: { fontSize: 15, color: '#555', marginBottom: 28, lineHeight: 22 },
  button: {
    backgroundColor: '#2e7d32',
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  secondary: {
    borderWidth: 1,
    borderColor: '#2e7d32',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  secondaryText: { color: '#2e7d32', fontSize: 16, fontWeight: '600' },
});