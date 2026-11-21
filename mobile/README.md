# PestWatch AI: Mobile App (Expo)

The farmer's app: scan an eggplant, see the pest or disease, the crop damage and the IPM recommendations, in one of nine languages.

- **Stack:** Expo SDK 58, React Native 0.88, React 19, TypeScript, Expo Router, Axios, Reanimated
- **Expo modules:** camera, image picker, location, notifications, speech (read aloud), secure store, splash screen (all included in Expo Go)

Setup is in the [main README](../README.md#4-mobile-app). Building the APK is in [BUILD.md](BUILD.md).

## Run

```bash
npm install
npx expo start --go
```

Open the QR code in Expo Go. The phone and the computer must be on the same Wi-Fi, with the backend (port 8000) and the AI service (port 8001) running. If the app cannot connect, tap the gear icon on the Welcome or Login screen and enter the computer's IP address.

## Screens

| Flow | Screens |
|---|---|
| Start | Startup animation → Welcome (Get Started) → Login / Register / Forgot password |
| New user | Onboarding slides → Permissions step → Home with a guided app tour |
| Main tabs | Home, Scan, History, Profile |
| Scan | Scan → Result (Marked/Original photo, Listen, damage assessment) → Adjust damage → IPM recommendations |
| Other | Pest guide and pest details, PestWatch Assistant (chat), Help Center, Edit account |

## Structure

```text
src/
├── app/                  # Routes (Expo Router)
│   ├── _layout.tsx       # Providers, auth guards, startup animation
│   ├── welcome.tsx, login.tsx, register.tsx, forgot-password.tsx, onboarding.tsx
│   └── (tabs)/           # index (Home), scan, result, damage, recommendations, history,
│                         # guide, pest, chat, profile, profile-account, profile-help
├── components/           # AppTour, AnimatedSplash, PermissionsStep, ReadAloudButton, LogoutDialog,
│                         # TextField, ScanPhoto, ChatBubble, NotificationToast, ...
├── context/AuthContext   # Session (token kept in memory), login, register, logout
├── i18n/                 # translations.ts (en, fil, ceb) and locales/ (bcl, hil, ilo, pag, pam, war)
├── api.ts, aiApi.ts      # Axios clients (sends Accept-Language with the app language)
├── config.ts, server.ts  # Where the app connects (eas.json, Expo dev server IP, or the gear setting)
├── theme.ts              # Light (default) and dark palettes
└── phoneNotifications.ts # Phone notifications (local)
```

## How it behaves

- **Always starts logged out** on the Get Started screen, so the next person cannot use the last user's account. "Remember me" saves only the email.
- **Language:** every request sends `Accept-Language`, so pest descriptions and IPM recommendations come back in the app language. Changing the language reloads them.
- **Scans** send an `Idempotency-Key`, so a retried upload is not saved twice.
- **Notifications** are checked every 15 seconds while the app is open, shown as a banner in the app and as a phone notification.
- **Accessibility:** large touch targets, screen reader labels, read aloud, Reduce Motion support, and a help button on most screens.

## Checks

```bash
npx tsc --noEmit
npx expo lint
```
