import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { DialogHost } from '@/components/AppDialog';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { LanguageProvider } from '@/i18n/LanguageContext';
import { ThemeProvider, useColors, useTheme } from '@/theme';

function RootNavigator() {
  const { token, loading } = useAuth();
  const { scheme } = useTheme();
  const colors = useColors();

  if (loading) {
    return null;
  }

  return (
    <>
      {/* Madilim na text sa light mode, maliwanag sa dark mode */}
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
        <Stack.Protected guard={!!token}>
          <Stack.Screen name="(tabs)" />
        </Stack.Protected>

        <Stack.Protected guard={!token}>
          <Stack.Screen name="login" />
          <Stack.Screen name="register" />
          <Stack.Screen name="forgot-password" />
        </Stack.Protected>
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    // Kailangan para gumana ang swipe actions (hal. sa Scan History)
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <LanguageProvider>
          <AuthProvider>
            <RootNavigator />
            {/* Lahat ng pop-up (hal. Log out?) ay dito ipinapakita, sa loob ng app */}
            <DialogHost />
          </AuthProvider>
        </LanguageProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
