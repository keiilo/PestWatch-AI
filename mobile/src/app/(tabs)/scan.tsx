import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { api } from '@/api';
import { errorMessage } from '@/context/AuthContext';

const PARTS = [
  { value: 'leaf', label: 'Dahon' },
  { value: 'stem', label: 'Tangkay' },
  { value: 'fruit', label: 'Bunga' },
  { value: 'whole', label: 'Buong halaman' },
];

export default function ScanScreen() {
  const router = useRouter();
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [plantPart, setPlantPart] = useState<string | null>(null);
  const [variety, setVariety] = useState('');
  const [busy, setBusy] = useState(false);

  async function takePhoto() {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Kailangan ng permiso', 'Payagan ang camera sa settings ng phone para makakuha ng litrato.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      quality: 0.7,
    });
    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  }

  async function pickPhoto() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
    });
    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  }

  async function submit() {
    if (!imageUri) {
      Alert.alert('Walang litrato', 'Kumuha o pumili muna ng litrato.');
      return;
    }

    const form = new FormData();
    form.append('image', {
      uri: imageUri,
      name: 'scan.jpg',
      type: 'image/jpeg',
    } as unknown as Blob);
    if (plantPart) {
      form.append('plant_part', plantPart);
    }
    if (variety.trim()) {
      form.append('variety', variety.trim());
    }

    setBusy(true);
    try {
      const res = await api.post('/scans', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      router.replace({
        pathname: '/result',
        params: { data: JSON.stringify(res.data.data) },
      });
    } catch (e) {
      Alert.alert('Hindi na-scan', errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container}>
      <View style={styles.preview}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.image} resizeMode="cover" />
        ) : (
          <Text style={styles.placeholder}>Wala pang litrato</Text>
        )}
      </View>

      <View style={styles.row}>
        <Pressable style={styles.secondary} onPress={takePhoto}>
          <Text style={styles.secondaryText}>Camera</Text>
        </Pressable>
        <Pressable style={styles.secondary} onPress={pickPhoto}>
          <Text style={styles.secondaryText}>Gallery</Text>
        </Pressable>
      </View>

      <Text style={styles.label}>Anong bahagi ng talong? (opsyonal)</Text>
      <View style={styles.chips}>
        {PARTS.map((p) => {
          const active = plantPart === p.value;
          return (
            <Pressable
              key={p.value}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => setPlantPart(active ? null : p.value)}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{p.label}</Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.label}>Variety ng talong (opsyonal)</Text>
      <TextInput
        style={styles.input}
        value={variety}
        onChangeText={setVariety}
        placeholder="Halimbawa: Mistisa"
      />

      <Pressable
        style={[styles.button, (busy || !imageUri) && styles.buttonDisabled]}
        onPress={submit}
        disabled={busy || !imageUri}
      >
        {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>I-scan</Text>}
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: '#f5f7f2' },
  container: { padding: 20, paddingBottom: 40 },
  preview: {
    height: 280,
    borderRadius: 12,
    backgroundColor: '#e3e8de',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginBottom: 16,
  },
  image: { width: '100%', height: '100%' },
  placeholder: { color: '#777', fontSize: 15 },
  row: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  secondary: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#2e7d32',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  secondaryText: { color: '#2e7d32', fontSize: 16, fontWeight: '600' },
  label: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#c5ccbf',
    backgroundColor: '#fff',
  },
  chipActive: { backgroundColor: '#2e7d32', borderColor: '#2e7d32' },
  chipText: { color: '#333', fontSize: 14 },
  chipTextActive: { color: '#fff', fontWeight: '600' },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#d0d5cc',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 24,
  },
  button: {
    backgroundColor: '#2e7d32',
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: 'center',
  },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});