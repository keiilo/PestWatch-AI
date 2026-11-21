import { Stack, usePathname } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import { View } from 'react-native';

import { AppTabBar } from '@/components/AppTabBar';
import { TourProvider, useAppTour } from '@/components/AppTour';
import { ChatBubble } from '@/components/ChatBubble';
import { NotificationToast } from '@/components/NotificationToast';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
import { registerForPush } from '@/pushNotifications';
import { useColors } from '@/theme';

// Isang Stack ang lahat ng screen, at ang tab bar ay laging nasa ilalim nito.
export default function TabsLayout() {
  const colors = useColors();
  const { finishTour } = useAuth();

  return (
    <TourProvider onFinish={finishTour}>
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
      <TourAutoStart />
      <PushRegistrar />
    </TourProvider>
  );
}

// Naka-login: i-register ang phone para sa push (ulit kapag pinalitan ang wika, para tama ang wika ng push)
function PushRegistrar() {
  const { language } = useLanguage();
  useEffect(() => {
    registerForPush();
  }, [language]);
  return null;
}

// Bagong user (kakarehistro lang): simulan ang mini tutorial pagdating sa Home
function TourAutoStart() {
  const { tourPending } = useAuth();
  const tour = useAppTour();
  const pathname = usePathname();
  const started = useRef(false);

  useEffect(() => {
    if (!tourPending || started.current || pathname !== '/' || !tour) return;
    // Hintaying matapos mag-load at mag-ayos ang Home bago sukatin ang mga button
    const timer = setTimeout(() => {
      started.current = true;
      tour.start();
    }, 1200);
    return () => clearTimeout(timer);
  }, [tourPending, pathname, tour]);

  return null;
}
