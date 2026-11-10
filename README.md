<div align="center">

<img src="mobile/assets/images/icon.png" alt="PestWatch AI logo" width="140">

<h1>PestWatch AI</h1>

<hr>

<p><b>AI-Powered Pest and Disease Identification for Eggplant Farmers</b></p>

<p><i>A little care. Healthier eggplants.</i></p>

<hr>

<img src="https://img.shields.io/badge/Laravel_13-FF2D20?style=for-the-badge&logo=laravel&logoColor=white" alt="Laravel 13">
<img src="https://img.shields.io/badge/PHP_8.3-777BB4?style=for-the-badge&logo=php&logoColor=white" alt="PHP 8.3">
<img src="https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white" alt="MySQL">
<img src="https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white" alt="JWT">
<img src="https://img.shields.io/badge/Expo_SDK_58-000020?style=for-the-badge&logo=expo&logoColor=white" alt="Expo SDK 58">
<img src="https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React Native">
<img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript">
<img src="https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python">
<img src="https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI">
<img src="https://img.shields.io/badge/ONNX_Runtime-005CED?style=for-the-badge&logo=onnx&logoColor=white" alt="ONNX Runtime">
<img src="https://img.shields.io/badge/YOLOv8-111F68?style=for-the-badge&logo=ultralytics&logoColor=white" alt="YOLOv8">
<img src="https://img.shields.io/badge/Google_Colab-F9AB00?style=for-the-badge&logo=googlecolab&logoColor=white" alt="Google Colab">

<hr>

</div>

PestWatch AI is a mobile application that helps eggplant farmers in Roxas, Oriental Mindoro identify pests and diseases from a photo. The farmer takes a picture of a leaf, fruit, or shoot. The AI identifies the problem, the farmer rates the damage, and the app gives Integrated Pest Management (IPM) recommendations.

> **Project status:** Capstone project in active development. The AI model is still being trained, so its results should be confirmed by an agricultural technician.

## Features

### Scanning and results
- Scan with the camera or upload from the gallery
- AI classification into 18 eggplant pests and diseases, plus `healthy` and `not_eggplant`
- Results under 60% confidence are shown as "Not recognized" instead of a guess
- Photos that are not eggplant (screens, people, objects) are rejected
- Photos that are too dark or blurry are flagged before they are saved

### Damage and recommendations
- Damage assessment: low, moderate, or high severity
- IPM recommendations for each severity: cultural, physical, biological, and chemical controls, plus safety notes
- Pest guide with signs and control steps for every pest and disease

### History and notifications
- Scan history with search and filters
- Swipe or long-press a scan to archive or delete it
- In-app notifications with a pop-up banner when a scan is ready or severity is high
- Mark notifications as read, or delete one or all of them

### Assistant and account
- PestWatch Assistant: an FAQ chatbot, opened from a draggable floating bubble, that answers questions about pests, symptoms, safe spraying, and scanning
- Accounts: register, log in with "Remember me", reset a forgotten password with an emailed 6-digit code, and edit the profile and photo

### App experience
- Nine languages: English, Filipino, Cebuano, Ilocano, Hiligaynon, Bikol, Waray, Kapampangan, and Pangasinan
- Light, dark, or system appearance
- In-app dialogs and help center

### Pests and diseases covered

| Type | Classes |
|---|---|
| Pests (9) | aphids, fruit and shoot borer, whiteflies, leafhopper, flea beetle, epilachna beetle, melon thrips, spider mite, tobacco caterpillar |
| Diseases (9) | leaf spot, fruit rot, mosaic virus, phomopsis blight, wilt, little leaf, powdery mildew, bacterial leaf spot, bacterial blight |
| Other (2) | healthy, not eggplant |

## Project Structure

```text
PestWatch-AI/
├── backend/        # Laravel REST API (auth, scans, pests, IPM, notifications)
├── mobile/         # Expo React Native app
├── ai-service/     # FastAPI + ONNX image classifier
├── ai-training/    # Google Colab notebook for training the model
└── start-dev.bat   # Starts backend, AI service, and mobile together (Windows)
```

## How It Works

```text
Mobile app ──photo──▶ Laravel API ──photo──▶ AI service (ONNX model)
    ▲                     │                        │
    └──── result + IPM ◀──┴──── label + confidence ◀┘
```

1. The app uploads the photo to the Laravel API.
2. The API sends it to the AI service, which returns the most likely class and its confidence.
3. The API saves the scan, links it to the pest, and sends a notification.
4. The app shows the result, the damage assessment, and the IPM recommendations stored in the database.

## Technology Stack

| Part | Technologies |
|---|---|
| Backend | PHP 8.3+, Laravel 13, JWT authentication (`php-open-source-saver/jwt-auth`), Scribe API docs, MySQL (Laragon) or SQLite |
| Mobile | Expo SDK 58, React Native 0.88, React 19, TypeScript, Expo Router, Axios, Reanimated, Gesture Handler |
| AI service | Python 3, FastAPI, ONNX Runtime, Pillow, NumPy |
| AI training | Ultralytics YOLOv8s-cls (image classification), Google Colab GPU |

## Prerequisites

- PHP 8.3 or later and Composer
- MySQL (for example through Laragon) or SQLite
- Node.js and npm
- Python 3
- The Expo Go app on your phone (Android or iPhone)

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/keiilo/PestWatch-AI.git
cd PestWatch-AI
```

### 2. Backend

```bash
cd backend
composer install
cp .env.example .env          # PowerShell: Copy-Item .env.example .env
php artisan key:generate
php artisan jwt:secret
php artisan migrate --seed    # creates the tables and loads the pests and IPM recommendations
php artisan serve --host 0.0.0.0 --port 8000
```

API documentation (Scribe) is available at `http://localhost:8000/docs`.

### 3. AI service

```bash
cd ai-service
python -m venv .venv
.venv/Scripts/pip install -r requirements.txt     # macOS/Linux: .venv/bin/pip
.venv/Scripts/uvicorn main:app --host 0.0.0.0 --port 8001
```

Check `GET http://localhost:8001/classes` to confirm the model is loaded. The class names are read from the model file (`best.onnx`), so a retrained model works without code changes.

### 4. Mobile app

```bash
cd mobile
npm install
npx expo start
```

Scan the QR code with Expo Go. The phone and the computer must be on the same Wi-Fi network.

### Run everything at once (Windows)

After the steps above, double-click `start-dev.bat`, or run it from the project root. It opens one Windows Terminal tab each for the backend, the AI service, and Expo. Run it only once: a second copy will fight over ports 8000 and 8001.

## Configuration

`backend/.env` (copy from `.env.example`):

| Setting | Purpose |
|---|---|
| `DB_CONNECTION`, `DB_DATABASE`, … | Database. Use `mysql` with Laragon, or `sqlite` |
| `JWT_SECRET` | Created by `php artisan jwt:secret`. Login fails without it |
| `JWT_TTL` | Login lifetime in minutes (default `43200` = 30 days) |
| `AI_SERVICE_URL` | Address of the AI service (default `http://127.0.0.1:8001`) |
| `AI_MOCK` | `true` returns sample results without running the model |
| `MAIL_*` | SMTP settings for password reset emails (`log` writes them to the log instead) |

**Mobile:** the app finds the backend from the Expo dev server address. If that fails, it falls back to `FALLBACK_HOST` in `mobile/src/config.ts`. For built apps, set `EXPO_PUBLIC_API_URL` and `EXPO_PUBLIC_AI_URL` in `mobile/eas.json`.

Never commit `backend/.env`, passwords, API keys, or the Roboflow key used for training.

## AI Model

- **Model:** YOLOv8s-cls, 224×224 input, exported to ONNX (`ai-service/best.onnx`).
- **Data:** the team's own eggplant photos, public eggplant datasets (Mendeley, Roboflow), and non-eggplant images (Imagenette and Caltech-101) for the `not_eggplant` class. The split is grouped by source photo, so augmented copies of one photo never land in both training and test.
- **Training:** `ai-training/PestWatch_Training.ipynb` runs on Google Colab with a GPU. It resumes automatically from Google Drive if the session disconnects. See [ai-training/README.md](ai-training/README.md).
- **Updating the model:** copy the new `best.onnx` into `ai-service/` and restart the AI service.

## Building the App (APK)

Builds run in the cloud with Expo Application Services (EAS). No Android Studio is needed:

```bash
cd mobile
npx eas login
npx eas build -p android --profile demo
```

See [mobile/BUILD.md](mobile/BUILD.md) for the build profiles and the iOS requirements.

## Development Commands

| Part | Command |
|---|---|
| Backend tests | `cd backend && php artisan test` |
| Mobile lint | `cd mobile && npm run lint` |
| Mobile type check | `cd mobile && npx tsc --noEmit` |
| Regenerate API docs | `cd backend && php artisan scribe:generate` |

## Main API Endpoints

All endpoints are under `/api/v1`. See `/docs` for the full reference.

| Area | Endpoints |
|---|---|
| Auth | `POST /register`, `POST /login`, `POST /logout`, `POST /refresh`, `POST /forgot-password`, `POST /reset-password` |
| Profile | `GET /me`, `POST /me` |
| Scans | `GET/POST /scans`, `GET/PATCH/DELETE /scans/{id}`, `PATCH /scans/{id}/severity`, `PATCH /scans/{id}/archive`, `PATCH /scans/{id}/unarchive`, `POST /scans/{id}/save-recommendations`, `GET/POST /scans/{id}/feedback` |
| Pests | `GET /pests`, `GET /pests/{id}`, `GET /pests/{id}/recommendations` |
| Notifications | `GET /notifications`, `PATCH /notifications/{id}/read`, `POST /notifications/read-all`, `DELETE /notifications/{id}`, `DELETE /notifications` |
| Users (manager) | `GET/POST /users`, `GET/PATCH/DELETE /users/{id}`, `GET /users/{id}/scans` |

## Limitations

- The AI model is still being trained. Treat every result as preliminary, and confirm it with the Municipal Agriculture Office.
- Only the classes listed above are recognized. Other problems, such as mealybugs, show as "Not recognized".
- During development the app works only on the same Wi-Fi as the computer running the servers. Using it elsewhere needs an online server.
- Google and Facebook login buttons are placeholders. They need OAuth setup and a development build.

## License

Licensing information will be added when the project license is finalized.
