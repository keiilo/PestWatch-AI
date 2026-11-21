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
<img src="https://img.shields.io/badge/OpenCV-5C3EE8?style=for-the-badge&logo=opencv&logoColor=white" alt="OpenCV">
<img src="https://img.shields.io/badge/YOLOv8-111F68?style=for-the-badge&logo=ultralytics&logoColor=white" alt="YOLOv8">
<img src="https://img.shields.io/badge/Google_Colab-F9AB00?style=for-the-badge&logo=googlecolab&logoColor=white" alt="Google Colab">

<hr>

</div>

PestWatch AI is a mobile application that helps eggplant farmers in Roxas, Oriental Mindoro identify pests and diseases from a photo. The farmer takes a picture of a leaf, fruit or shoot. The AI identifies the problem, measures the crop damage, and the app gives Integrated Pest Management (IPM) recommendations in the farmer's own language.

> **Project status:** feature-complete capstone system. All 41 API endpoints and 32 backend tests pass. The AI model (v3) is fine-tuned on the team's own field photos; see [AI Model](#ai-model) for its accuracy and limits.

## Documentation

| Document | What it covers |
|---|---|
| [README.md](README.md) | Overview, local setup and configuration (this file) |
| [DEPLOY.md](DEPLOY.md) | Step-by-step deployment to a Hostinger VPS (Ubuntu, Nginx, HTTPS, systemd) |
| [POSTMAN_TESTING.md](POSTMAN_TESTING.md) | Testing every API endpoint in Postman, mapped to each course step |
| [backend/README.md](backend/README.md) | Laravel API: architecture, security, tests and API docs |
| [mobile/README.md](mobile/README.md) | Expo app: screens, structure and configuration |
| [mobile/BUILD.md](mobile/BUILD.md) | Building the APK with EAS |
| [ai-service/README.md](ai-service/README.md) | FastAPI AI service: endpoints and crop damage assessment |
| [ai-training/README.md](ai-training/README.md) | Training and fine-tuning the model on Google Colab |
| `/docs` on the running backend | Scribe API reference, Postman collection (`/docs.postman`) and OpenAPI (`/docs.openapi`) |

## Features

### Scanning and results
- Scan with the camera or upload from the gallery
- AI classification into 18 eggplant pests and diseases, plus `healthy` and `not_eggplant`
- Results under 60% confidence are shown as "Not recognized" instead of a guess
- Photos that are not eggplant (screens, people, objects) are rejected, and dark or blurry photos are flagged
- **Read aloud:** a "Listen" button reads the result in the app language

### Crop damage and recommendations
- **Automatic crop damage assessment:** the leaf is found with OpenCV, damaged areas are measured (leaf veins are ignored), and the result is a damage percentage and a severity (none, low, moderate, high)
- **Marked image:** the leaf outline and damaged spots are drawn on the photo (Marked / Original toggle)
- The farmer can adjust the severity if the estimate is wrong
- IPM recommendations for each severity: cultural, physical, biological and chemical controls, plus safety notes. They stay readable after they are saved
- Pest guide with the signs and control steps for every pest and disease

### History and notifications
- Scan history with search, filters (date, severity, archived) and pagination
- Swipe or long-press a scan to archive or delete it
- Notifications (scan ready, high severity, recommendations saved, welcome, password changed) with a bell and a pop-up banner inside the app
- **Push notifications** through Expo Push, in the phone's app language, that arrive even when the app is closed; tapping one opens the scan result

### Assistant, account and onboarding
- PestWatch Assistant: an FAQ chatbot opened from a draggable floating mascot
- Register, log in with "Remember me" (email only), reset a forgotten password with an emailed 6-digit code, edit the profile, address and photo
- New users get onboarding slides, a **permissions step** (camera, photos, location, notifications) and a **guided app tour** that highlights each part of the Home screen

### App experience
- Startup animation, calm welcome screen animations, and a light theme by default (dark or system in Profile)
- Nine languages: English, Filipino, Cebuano, Ilocano, Hiligaynon, Bikol, Waray, Kapampangan and Pangasinan. **Pest descriptions and IPM recommendations are translated too** (the app sends its language in `Accept-Language`)
- Weather and location on the Home screen, help center, in-app dialogs, and an in-app server address setting

### Security and API quality
- JWT authentication (Bearer header or HTTP-only cookie) with **token abilities** (least privilege) and **policies** (users see only their own data)
- **Rate limiting:** 60 requests per minute per IP; 5 per minute on login and register
- **Idempotency-Key** for POST and PATCH, so a retried scan is not saved twice
- **Audit trail and session logs:** every request and every data change, including cascaded deletes (managers only)
- Consistent JSON responses and errors, URL versioning (`/api/v1`), pagination, filtering, sorting and optional includes

### Pests and diseases covered

| Type | Classes |
|---|---|
| Pests (9) | aphids, fruit and shoot borer, whiteflies, leafhopper, flea beetle, epilachna beetle, melon thrips, spider mite, tobacco caterpillar |
| Diseases (9) | leaf spot, fruit rot, mosaic virus, phomopsis blight, wilt, little leaf, powdery mildew, bacterial leaf spot, bacterial blight |
| Other (2) | healthy, not eggplant |

## Project Structure

```text
PestWatch-AI/
├── backend/            # Laravel REST API (auth, scans, pests, IPM, notifications, audit)
├── mobile/             # Expo React Native app
├── ai-service/         # FastAPI + ONNX classifier and OpenCV crop damage assessment
├── ai-training/        # Google Colab notebook for training and field fine-tuning
├── deploy/             # Nginx and systemd configuration for the VPS
├── DEPLOY.md           # Deployment guide
├── POSTMAN_TESTING.md  # API testing guide
└── start-dev.bat       # Starts backend, AI service and mobile together (Windows)
```

## How It Works

```text
Mobile app ──photo──▶ Laravel API ──photo──▶ AI service (ONNX model + OpenCV)
    ▲                     │                        │
    └─ result + damage + ─┴── label, confidence, ──┘
       IPM (in app language)   damage %, marked image
```

1. The app uploads the photo to the Laravel API (with an `Idempotency-Key`).
2. The API sends it to the AI service, which returns the class, its confidence, the damage percentage and a marked image.
3. The API saves the scan and the marked image, links it to the pest, and sends a notification.
4. The app shows the result, the damage assessment and the IPM recommendations in its selected language.

## Technology Stack

| Part | Technologies |
|---|---|
| Backend | PHP 8.3+, Laravel 13, JWT (`php-open-source-saver/jwt-auth`), Scribe API docs, MySQL (Laragon) or SQLite |
| Mobile | Expo SDK 58, React Native 0.88, React 19, TypeScript, Expo Router, Axios, Reanimated, Gesture Handler, expo-speech, expo-notifications, expo-location |
| AI service | Python 3.12+, FastAPI, ONNX Runtime, OpenCV (headless), Pillow, NumPy |
| AI training | Ultralytics YOLOv8s-cls (image classification), Google Colab GPU |

## Prerequisites

- PHP 8.3 or later (with the `gd` and `exif` extensions) and Composer
- MySQL (for example through Laragon) or SQLite
- Node.js and npm
- Python 3.12 or later
- The Expo Go app on your phone (Android or iPhone)

## Installation (local development)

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
php artisan migrate --seed    # tables, pests and IPM recommendations, and a local test manager
php artisan storage:link      # serves scan photos
php artisan serve --host 0.0.0.0 --port 8000
```

API documentation (Scribe) is at `http://localhost:8000/docs`.

> If another project already uses `127.0.0.1:8000`, bind to the laptop's IP instead: `php artisan serve --host <your-IP> --port 8000`.

### 3. AI service

```bash
cd ai-service
python -m venv .venv
.venv/Scripts/pip install -r requirements.txt                       # macOS/Linux: .venv/bin/pip
.venv/Scripts/python -m uvicorn main:app --host 0.0.0.0 --port 8001  # macOS/Linux: .venv/bin/python
```

Check `GET http://localhost:8001/classes` to confirm the model is loaded. Class names are read from the model file (`best.onnx`), so a retrained model works without code changes.

### 4. Mobile app

```bash
cd mobile
npm install
npx expo start --go
```

Scan the QR code with Expo Go. The phone and the computer must be on the same Wi-Fi network. If the app cannot reach the server, tap the gear icon on the Welcome or Login screen and enter the computer's IP address.

### Run everything at once (Windows)

After the steps above, run `start-dev.bat` from the project root. It opens one tab each for the backend, the AI service and Expo. Run it only once: a second copy fights over ports 8000 and 8001.

### Test accounts (local only)

| Account | Email | Password |
|---|---|---|
| Manager (created by `--seed` outside production) | `manager@manager.com` | `password` |
| Farmer | register in the app or with `POST /api/v1/register` | |

On a production server the manager comes from `MANAGER_EMAIL` and `MANAGER_PASSWORD` in `.env` (see [DEPLOY.md](DEPLOY.md)).

## Configuration

`backend/.env` (copy from `.env.example`; for a server use `.env.production.example`):

| Setting | Purpose |
|---|---|
| `DB_CONNECTION`, `DB_DATABASE`, … | Database. Use `mysql` with Laragon, or `sqlite` |
| `JWT_SECRET` | Created by `php artisan jwt:secret`. Login fails without it |
| `JWT_TTL` | Login lifetime in minutes (default `43200` = 30 days) |
| `AI_SERVICE_URL` | Address of the AI service (default `http://127.0.0.1:8001`) |
| `AI_MOCK` | `true` returns sample results without running the model |
| `MAIL_*` | SMTP for password reset codes (`log` writes them to `storage/logs/laravel.log`) |
| `MANAGER_EMAIL`, `MANAGER_PASSWORD` | First manager account on a server (no default password in production) |
| `SCRIBE_BASE_URL` | Base URL used when generating the API docs, e.g. `SCRIBE_BASE_URL=http://192.168.1.10:8000 php artisan scribe:generate` |

**Mobile:** in Expo Go the app uses the IP of the Expo dev server, or the address saved with the gear icon. Built apps use `EXPO_PUBLIC_API_URL` and `EXPO_PUBLIC_AI_URL` from `mobile/eas.json`.

Never commit `backend/.env`, passwords, API keys or the Roboflow key used for training.

## AI Model

- **Model:** YOLOv8s-cls, 20 classes, 224×224 input, exported to ONNX (`ai-service/best.onnx`).
- **Data:** the team's own eggplant photos, public eggplant datasets (Mendeley, Roboflow), non-eggplant images (Imagenette, Caltech-101), and **the team's field photos** for fine-tuning. The split is grouped by source photo, so copies of one photo never land in both training and test.

| Model | Dataset test (1,328 photos) | Field test (204 unseen field photos) |
|---|---|---|
| v2 | 96.4% | 40.2% |
| **v3 (installed, field fine-tuned)** | **95.3%** | **59.8%** |
| v2 + v3 ensemble | tested | lower field accuracy, so not used |

- **Training:** `ai-training/PestWatch_Training.ipynb` on Google Colab with a GPU. Set `FIELD_FINETUNE = True` to fine-tune on `MyDrive/PestWatch/field_photos/<class>/`. See [ai-training/README.md](ai-training/README.md).
- **Updating the model:** copy the new `best.onnx` into `ai-service/` (keep the old one as a backup) and restart the AI service.

## Building the App (APK)

Builds run in the cloud with Expo Application Services (EAS). No Android Studio is needed:

```bash
cd mobile
npx eas-cli@latest login
npx eas-cli@latest build -p android --profile production-apk
```

See [mobile/BUILD.md](mobile/BUILD.md) for the build profiles and the iOS requirements.

## Development Commands

| Part | Command |
|---|---|
| Backend tests | `cd backend && php artisan test` |
| Mobile lint | `cd mobile && npx expo lint` |
| Mobile type check | `cd mobile && npx tsc --noEmit` |
| Regenerate API docs | `cd backend && SCRIBE_BASE_URL=http://<IP>:8000 php artisan scribe:generate` |

## API Endpoints

All 41 endpoints are under `/api/v1`. See `/docs` for the full reference and [POSTMAN_TESTING.md](POSTMAN_TESTING.md) for testing them.

| Area | Endpoints |
|---|---|
| Auth | `POST /register`, `POST /login`, `POST /logout`, `POST /refresh`, `POST /forgot-password`, `POST /reset-password`, `GET /me` |
| Profile | `POST /me` |
| Scans | `GET/POST /scans`, `GET/PUT/PATCH/DELETE /scans/{id}`, `GET /scans/{id}/detections`, `PATCH /scans/{id}/severity`, `PATCH /scans/{id}/archive`, `PATCH /scans/{id}/unarchive`, `POST /scans/{id}/save-recommendations` |
| Scan feedback | `GET/POST /scans/{id}/feedback` |
| Pests | `GET /pests`, `GET /pests/{id}`, `GET /pests/{id}/recommendations` |
| Notifications | `GET /notifications`, `PATCH /notifications/{id}/read`, `POST /notifications/read-all`, `DELETE /notifications/{id}`, `DELETE /notifications`, `POST/DELETE /push-tokens` |
| User scans | `GET /users/{id}/scans`, `GET/DELETE /users/{id}/scans/{scanId}` |
| Users (manager) | `GET/POST /users`, `GET/PUT/PATCH/DELETE /users/{id}` |
| Audit trail (manager) | `GET /audit-logs` (e.g. `?filter[action]=auth.` for session logs) |

## Limitations

- The model reaches about 60% on real field photos. Treat every result as preliminary and confirm it with the Municipal Agriculture Office. More field photos (especially `not_eggplant` and healthy fruit) will improve it.
- Only the classes above are recognized. Other problems, such as mealybugs, show as "Not recognized"; some non-eggplant objects or plants can still be misread.
- Push notifications need an EAS project ID in `mobile/app.json` (`npx eas-cli init`) and internet on the server. On Android they work only in a built APK with Firebase (FCM) credentials, not in Expo Go. Without them the app falls back to local notifications while it is open.
- In development the app works only on the same Wi-Fi as the computer running the servers. Use the deployed server ([DEPLOY.md](DEPLOY.md)) elsewhere.
- Google and Facebook login buttons are placeholders. They need OAuth setup, an HTTPS domain and a development build.
- Translations into the regional languages should be reviewed by native speakers.

## License

Licensing information will be added when the project license is finalized.
