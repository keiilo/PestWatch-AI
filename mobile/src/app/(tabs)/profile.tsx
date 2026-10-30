import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton } from '@/components/AppButton';
import { useAuth } from '@/context/AuthContext';
import { colors, radius } from '@/theme';

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const initial = (user?.name ?? 'F').trim().charAt(0).toUpperCase();

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.container}>
        <Text style={styles.title}>Profile</Text>

        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initial}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Name</Text>
          <Text style={styles.value}>{user?.name}</Text>

          <Text style={styles.label}>Email</Text>
          <Text style={styles.value}>{user?.email}</Text>

          {user?.barangay ? (
            <>
              <Text style={styles.label}>Barangay</Text>
              <Text style={styles.value}>{user.barangay}</Text>
            </>
          ) : null}
        </View>

        <AppButton title="Log out" variant="outline" icon="log-out-outline" onPress={logout} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, padding: 20 },
  title: { fontSize: 22, fontWeight: '700', color: colors.text, marginBottom: 20 },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: colors.accentTint,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 20,
  },
  avatarText: { fontSize: 36, fontWeight: '700', color: colors.accent },
  card: {
    backgroundColor: colors.primaryTint,
    borderRadius: radius.lg,
    padding: 16,
    marginBottom: 20,
  },
  label: { fontSize: 12, color: colors.textMuted, marginTop: 8 },
  value: { fontSize: 16, fontWeight: '600', color: colors.text },
});