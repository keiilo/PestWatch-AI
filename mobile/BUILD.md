# Building the PestWatch AI app (APK)

Builds run in the cloud with Expo Application Services (EAS). No Android Studio or Mac needed.

## One-time setup

```bash
npm install -g eas-cli
eas login            # free Expo account (expo.dev)
cd mobile
eas init             # links this project to your Expo account (answer "Yes")
```

## Build profiles (`eas.json`)

| Profile | Output | Server it connects to |
|---|---|---|
| `demo` | APK (install directly) | Laptop on the same Wi-Fi: `http://192.168.1.28:8000` and `:8001` |
| `production-apk` | APK | Online server (edit the `CHANGE-ME` URLs first) |
| `production` | AAB for Google Play | Online server |

The server addresses are baked into the app at build time (`EXPO_PUBLIC_API_URL`, `EXPO_PUBLIC_AI_URL`).
Change them in `eas.json` and build again when the server moves.

## Build the demo APK

```bash
cd mobile
eas build -p android --profile demo
```

- The first build asks to generate an Android keystore: answer **Yes** (EAS keeps it safe).
- It takes about 15–25 minutes. When done, EAS shows a link and a QR code: open it on the phone,
  download the APK and install it (allow "Install unknown apps").

## Before using the demo APK

1. Laptop and phone on the **same Wi-Fi**.
2. Laptop IP must still be `192.168.1.28` (check with `ipconfig`). If it changed, update `eas.json`
   and build again, or connect the laptop to the same network as before.
3. Laragon (MySQL) running, then `start-dev.bat` (backend + AI service).
4. Windows Firewall rule for ports 8000 and 8001 (see the main README / setup notes).

## iPhone

Needs an Apple Developer account (USD 99/year). Then:

```bash
eas build -p ios --profile production
eas submit -p ios          # TestFlight
```

## Development build (sariling app, Expo pa rin ang nagpapagana)

A development build is the PestWatch AI app with its own name and icon. It still loads your code from the laptop (`npx expo start --dev-client`), so changes appear right away like in Expo Go, and it can run native features that Expo Go cannot (for example Google or Facebook login).

```bash
cd mobile
npx eas build -p android --profile development
```

Install the APK from the build link on an Android phone, then start the dev server on the same Wi-Fi:

```bash
npx expo start --dev-client
```

Open **PestWatch AI** on the phone. It connects to the dev server automatically (or scan the QR code).

- `start-dev.bat` starts Expo in **Expo Go** mode (`--go`) for the iPhone. Use `--dev-client` only for the development build.
- An iPhone development build needs an Apple Developer account (USD 99/year).
