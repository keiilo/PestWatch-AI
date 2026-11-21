import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { AnimatedSplash } from '@/components/AnimatedSplash';
import { DialogHost } from '@/components/AppDialog';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { LanguageProvider } from '@/i18n/LanguageContext';
import { ThemeProvider, useColors, useTheme } from '@/theme';

// Manatili ang native splash hanggang handa na ang animated na intro (AnimatedSplash)
SplashScreen.preventAutoHideAsync().catch(() => undefined);

// Startup animation isang beses bawat pagbukas ng app, bago ang Get Started / Login
function StartupIntro() {
  const { loading } = useAuth();
  const [done, setDone] = useState(false);
  const finish = useCallback(() => setDone(true), []);
  return done ? null : <AnimatedSplash ready={!loading} onDone={finish} />;
}

function RootNavigator() {
  const { token, loading, onboarding } = useAuth();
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
        {/* Hindi naka-login: sa Welcome dadalhin. Kailangan ang redirectTo dahil kung wala ito,
            ang unang file ayon sa alpabeto (hindi ayon sa listahan dito) ang pinipili ng router. */}
        <Stack.Protected guard={!!token && !onboarding} redirectTo={token ? '/onboarding' : '/welcome'}>
          <Stack.Screen name="(tabs)" />
        </Stack.Protected>

        {/* Bagong register lang: mga onboarding slide bago ang Home */}
        <Stack.Protected guard={!!token && onboarding} redirectTo={token ? '/' : '/welcome'}>
          <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
        </Stack.Protected>

        <Stack.Protected guard={!token} redirectTo={onboarding ? '/onboarding' : '/'}>
          <Stack.Screen name="welcome" />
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
            {/* Nasa ibabaw ng lahat hanggang matapos ang intro */}
            <StartupIntro />
          </AuthProvider>
        </LanguageProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
