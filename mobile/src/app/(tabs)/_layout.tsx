import { Stack } from 'expo-router';
import React from 'react';
import { View } from 'react-native';

import { AppTabBar } from '@/components/AppTabBar';
import { ChatBubble } from '@/components/ChatBubble';
import { NotificationToast } from '@/components/NotificationToast';
import { useColors } from '@/theme';

// Isang Stack ang lahat ng screen, at ang tab bar ay laging nasa ilalim nito.
export default function TabsLayout() {
  const colors = useColors();

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ flex: 1 }}>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />
      </View>
      <AppTabBar />
      {/* Lumulutang na bubble ng PestWatch Assistant (puwedeng i-drag) */}
      <ChatBubble />
      {/* Pop-up sa itaas kapag may bagong notification (saanmang screen) */}
      <NotificationToast />
    </View>
  );
}
