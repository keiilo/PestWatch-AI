# Building the PestWatch AI app (APK)

Builds run in the cloud with Expo Application Services (EAS). No Android Studio or Mac needed.

## One-time setup

```bash
cd mobile
npx eas-cli@latest login     # free Expo account (expo.dev)
npx eas-cli@latest init      # links this project to your Expo account (answer "Yes")
```

## Build profiles (`eas.json`)

| Profile | Output | Server it connects to |
|---|---|---|
| `production-apk` | APK (install directly) | Online server: `https://pestwatch.petcareplus.tech/api/v1` and `https://pestwatch.petcareplus.tech/ai` |
| `production` | AAB for Google Play | Online server (same URLs) |
| `demo` | APK | A laptop on the same Wi-Fi (`http://<laptop IP>:8000` and `:8001`) |
| `development` | Development build | Your laptop's Expo dev server |

The server addresses are baked into the app at build time (`EXPO_PUBLIC_API_URL`, `EXPO_PUBLIC_AI_URL`).

## Build for the deployed server (recommended)

1. Deploy the backend and AI service first ([DEPLOY.md](../DEPLOY.md)). With the Nginx config in `deploy/`, both live on one domain.
2. In `eas.json` > `production`, replace `CHANGE-ME.example.com` with your domain:
   ```json
   "EXPO_PUBLIC_API_URL": "https://pestwatch.petcareplus.tech/api/v1",
   "EXPO_PUBLIC_AI_URL": "https://pestwatch.petcareplus.tech/ai"
   ```
3. Build:
   ```bash
   npx eas-cli@latest build -p android --profile production-apk
   ```

- The first build asks to generate an Android keystore: answer **Yes** (EAS keeps it safe).
- It takes about 15–25 minutes. When done, EAS shows a link and a QR code: open it on the phone, download the APK and install it (allow "Install unknown apps").

## Demo APK (laptop server)

Use this only when there is no online server. Put the laptop's current IP (`ipconfig`) in `eas.json` > `demo`, then:

```bash
npx eas-cli@latest build -p android --profile demo
```

Before using it: laptop and phone on the same Wi-Fi, MySQL running, backend and AI service started, and the Windows Firewall allowing ports 8000 and 8001. If the laptop's IP changes, the app's gear icon (Welcome/Login screen) can point it to the new IP without rebuilding.

## Push notifications

The app registers its Expo push token with the backend (`POST /push-tokens`), and the backend sends each new notification through the Expo Push API, so it arrives even when the app is closed.

1. `npx eas-cli@latest init` adds `extra.eas.projectId` to `app.json` (needed for the push token).
2. **iPhone:** works in Expo Go and in builds.
3. **Android:** works only in a built APK (not Expo Go). Add Firebase credentials once: create a Firebase project, add an Android app with package `ph.edu.minsu.pestwatch`, download `google-services.json` into `mobile/`, set `"googleServicesFile": "./google-services.json"` under `android` in `app.json`, then upload the FCM V1 service account key with `npx eas-cli@latest credentials` (Android > Push Notifications).
4. The backend needs internet access to reach `exp.host`.

## iPhone

Needs an Apple Developer account (USD 99/year). Then:

```bash
npx eas-cli@latest build -p ios --profile production
npx eas-cli@latest submit -p ios          # TestFlight
```

## Development build

A development build is the PestWatch AI app with its own name and icon. It still loads your code from the laptop, so changes appear right away like in Expo Go, and it can run native features that Expo Go cannot (for example Google login).

```bash
npx eas-cli@latest build -p android --profile development
npx expo start --dev-client
```

`start-dev.bat` starts Expo in **Expo Go** mode (`--go`). Use `--dev-client` only for the development build.
