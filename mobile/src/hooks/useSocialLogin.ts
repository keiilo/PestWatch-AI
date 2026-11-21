import { useState } from 'react';

import { appAlert } from '@/components/AppDialog';
import { errorMessage, useAuth } from '@/context/AuthContext';
import { isGoogleSignInAvailable } from '@/googleAuth';
import { useLanguage } from '@/i18n/LanguageContext';

export type SocialProvider = 'google' | 'facebook';

/**
 * Mga button na "Continue with Google / Facebook" (Welcome, Login, Register).
 * Google: totoong sign-in sa Android app; sa Expo Go o iPhone, paliwanag lang.
 * Facebook: hindi pa available.
 */
export function useSocialLogin() {
  const { loginWithGoogle } = useAuth();
  const { t } = useLanguage();
  const [busy, setBusy] = useState(false);

  async function onPress(provider: SocialProvider) {
    if (provider === 'facebook') {
      appAlert('Facebook', t('auth.socialSoon', { provider: 'Facebook' }));
      return;
    }
    if (!isGoogleSignInAvailable()) {
      appAlert('Google', t('auth.googleAppOnly'));
      return;
    }
    if (busy) return;
    setBusy(true);
    try {
      // Kapag naka-login na: ang auth guard na ang maglilipat sa Home (o sa onboarding kung bago)
      await loginWithGoogle();
    } catch (e) {
      appAlert(t('auth.googleFailed'), errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return { onPress, busy };
}
