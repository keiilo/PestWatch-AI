import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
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

import { api } from '@/api';
import {
  ChatAction,
  ChatMessage,
  PestInfo,
  respondToAction,
  respondToText,
  userMessage,
  welcome,
} from '@/chatbot';
import { IpmSection } from '@/components/IpmSection';
import { MASCOT } from '@/components/Logo';
import { ScreenHeader } from '@/components/ScreenHeader';
import { useLanguage } from '@/i18n/LanguageContext';
import { colors, makeStyles, radius, TOUCH_TARGET, useColors } from '@/theme';

// PestWatch Assistant: FAQ chatbot tungkol sa peste, sintomas at IPM (walang AI API).
export default function ChatScreen() {
  const colors = useColors();
  const styles = useStyles();
  const { t, language } = useLanguage();
  const router = useRouter();
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const [pests, setPests] = useState<PestInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [welcome()]);
  const [input, setInput] = useState('');

  // Bagong wika: magsimula ulit para nasa tamang wika ang bot
  const [shownLanguage, setShownLanguage] = useState(language);
  if (language !== shownLanguage) {
    setShownLanguage(language);
    setMessages([welcome()]);
  }

  // Kunin ang mga peste at sakit, kasama ang IPM recommendations
  const load = useCallback(async () => {
    try {
      const res = await api.get('/pests', {
        params: { 'filter[type]': 'pest,disease', include: 'recommendations' },
      });
      setPests(res.data.data as PestInfo[]);
    } catch {
      // Gagana pa rin ang ibang sagot (pag-spray, pag-scan, opisina) kahit walang listahan
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    Promise.resolve().then(load);
  }, [load]);

  function goBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  }

  function reply(user: ChatMessage, answer: ChatMessage) {
    setMessages((list) => [...list, user, answer]);
    setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 80);
  }

  function send() {
    const text = input.trim();
    if (!text) return;
    setInput('');
    reply(userMessage(text), respondToText(text, pests));
  }

  function choose(label: string, action: ChatAction) {
    reply(userMessage(label), respondToAction(action, pests));
  }

  const last = messages[messages.length - 1];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader title={t('chat.title')} onBack={goBack} />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}
      >
        <ScrollView
          ref={scroll}
          style={styles.flex}
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: true })}
        >
          {messages.map((m) =>
            m.from === 'user' ? (
              <View key={m.id} style={styles.userRow}>
                <View style={styles.userBubble}>
                  <Text style={styles.userText}>{m.text}</Text>
                </View>
              </View>
            ) : (
              <View key={m.id} style={styles.botBlock}>
                <View style={styles.botRow}>
                  <View style={styles.avatar}>
                    <Image source={MASCOT} style={styles.avatarImage} resizeMode="contain" />
                  </View>
                  <View style={styles.botBubble} accessibilityLiveRegion="polite">
                    <Text style={styles.botText}>{m.text}</Text>
                  </View>
                </View>

                {/* IPM cards: parehong disenyo ng Pest guide */}
                {m.cards?.map((c) => (
                  <IpmSection key={c.title} title={c.title} text={c.text} icon={c.icon} tone={c.tone} />
                ))}

                {m.pestId ? (
                  <Pressable
                    style={styles.link}
                    onPress={() => router.push({ pathname: '/pest', params: { id: String(m.pestId) } })}
                    accessibilityRole="button"
                  >
                    <Ionicons name="book-outline" size={18} color={colors.accent} />
                    <Text style={styles.linkText}>{t('chat.openGuide')}</Text>
                  </Pressable>
                ) : null}

                {/* Mga button: sa pinakahuling sagot lang, para malinis ang usapan */}
                {m.id === last.id && m.chips?.length ? (
                  <View style={styles.chips}>
                    {m.chips.map((c) => (
                      <Pressable
                        key={c.label}
                        style={({ pressed }) => [styles.chip, pressed && styles.pressed]}
                        onPress={() => choose(c.label, c.action)}
                        accessibilityRole="button"
                      >
                        <Text style={styles.chipText}>{c.label}</Text>
                      </Pressable>
                    ))}
                  </View>
                ) : null}
              </View>
            )
          )}
          {loading ? <ActivityIndicator color={colors.primary} /> : null}
        </ScrollView>

        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder={t('chat.placeholder')}
            placeholderTextColor={colors.textMuted}
            onSubmitEditing={send}
            returnKeyType="send"
            accessibilityLabel={t('chat.placeholder')}
          />
          <Pressable
            style={[styles.send, !input.trim() && styles.sendDisabled]}
            onPress={send}
            disabled={!input.trim()}
            accessibilityRole="button"
            accessibilityLabel={t('chat.send')}
          >
            <Ionicons name="send" size={18} color={colors.white} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const useStyles = makeStyles(() =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.background },
    flex: { flex: 1 },
    container: { padding: 16, paddingBottom: 24, gap: 14, width: '100%', maxWidth: 640, alignSelf: 'center' },
    userRow: { flexDirection: 'row', justifyContent: 'flex-end' },
    userBubble: {
      maxWidth: '82%',
      backgroundColor: colors.primary,
      borderRadius: 18,
      borderBottomRightRadius: 4,
      paddingHorizontal: 14,
      paddingVertical: 10,
    },
    userText: { fontSize: 15, lineHeight: 21, color: colors.white },
    botBlock: { gap: 10 },
    botRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
    avatar: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: colors.accentTint,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
    },
    avatarImage: { width: 26, height: 30 },
    botBubble: {
      flexShrink: 1,
      maxWidth: '86%',
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 18,
      borderBottomLeftRadius: 4,
      paddingHorizontal: 14,
      paddingVertical: 10,
    },
    botText: { fontSize: 15, lineHeight: 21, color: colors.text },
    link: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      alignSelf: 'flex-start',
      minHeight: TOUCH_TARGET,
    },
    linkText: { fontSize: 14, fontWeight: '700', color: colors.accent },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingLeft: 44 },
    chip: {
      minHeight: 40,
      justifyContent: 'center',
      paddingHorizontal: 14,
      borderRadius: radius.pill,
      borderWidth: 1,
      borderColor: colors.accent,
      backgroundColor: colors.accentTint,
    },
    chipText: { fontSize: 14, fontWeight: '600', color: colors.accent },
    pressed: { opacity: 0.8 },
    inputBar: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingHorizontal: 12,
      paddingVertical: 10,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      backgroundColor: colors.background,
    },
    input: {
      flex: 1,
      minHeight: TOUCH_TARGET,
      borderRadius: radius.pill,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.field,
      paddingHorizontal: 16,
      fontSize: 15,
      color: colors.text,
    },
    send: {
      width: TOUCH_TARGET,
      height: TOUCH_TARGET,
      borderRadius: TOUCH_TARGET / 2,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    sendDisabled: { opacity: 0.5 },
  })
);
