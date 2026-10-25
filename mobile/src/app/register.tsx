import { Link } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { errorMessage, useAuth } from '@/context/AuthContext';

export default function RegisterScreen() {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [barangay, setBarangay] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit() {
    if (!name.trim() || !email.trim() || !password) {
      Alert.alert('Kulang ang detalye', 'Ilagay ang pangalan, email, at password.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Maikli ang password', 'Dapat hindi bababa sa 6 na character.');
      return;
    }
    if (password !== confirm) {
      Alert.alert('Hindi magkatugma', 'Hindi pareho ang password at ang kumpirmasyon.');
      return;
    }
    setBusy(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        barangay: barangay.trim(),
        password,
        password_confirmation: confirm,
      });
    } catch (e) {
      Alert.alert('Hindi nakapag-register', errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>Gumawa ng account</Text>
          <Text style={styles.subtitle}>Para sa mga magsasaka ng talong.</Text>

          <Text style={styles.label}>Pangalan</Text>
          <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Juan Dela Cruz" />

          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="juan@email.com"
            autoCapitalize="none"
            keyboardType="email-address"
          />

          <Text style={styles.label}>Barangay (opsyonal)</Text>
          <TextInput style={styles.input} value={barangay} onChangeText={setBarangay} placeholder="San Mariano" />

          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="Hindi bababa sa 6 na character"
            secureTextEntry
            autoCapitalize="none"
          />

          <Text style={styles.label}>Ulitin ang password</Text>
          <TextInput
            style={styles.input}
            value={confirm}
            onChangeText={setConfirm}
            placeholder="Ulitin ang password"
            secureTextEntry
            autoCapitalize="none"
          />

          <Pressable style={[styles.button, busy && styles.buttonDisabled]} onPress={onSubmit} disabled={busy}>
            {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Mag-register</Text>}
          </Pressable>

          <View style={styles.footer}>
            <Text style={styles.footerText}>May account na? </Text>
            <Link href="/login" style={styles.link}>
              Mag-login
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f5f7f2' },
  flex: { flex: 1 },
  container: { padding: 24, flexGrow: 1, justifyContent: 'center' },
  title: { fontSize: 26, fontWeight: '700', color: '#2e7d32', marginBottom: 4 },
  subtitle: { fontSize: 15, color: '#555', marginBottom: 24 },
  label: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 6 },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#d0d5cc',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 16,
  },
  button: {
    backgroundColor: '#2e7d32',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  footerText: { color: '#555', fontSize: 14 },
  link: { color: '#2e7d32', fontSize: 14, fontWeight: '600' },
});