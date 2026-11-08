# PestWatch AI

PestWatch AI is a mobile application for pest monitoring and AI-assisted pest identification. The project consists of an Expo React Native mobile application and a Laravel API backend.

> **Project status:** In active development. Features, API endpoints, and user flows may change as development continues.

## Project Structure

```text
PestWatch-AI/
├── backend/     # Laravel API
├── mobile/      # Expo React Native application
└── ai-service/  # FastAPI + ONNX pest classifier
```

## Technology Stack

### Backend

- PHP 8.3+
- Laravel 13
- Laravel Sanctum
- JWT authentication
- SQLite for local development

### Mobile

- Expo SDK 58
- React Native 0.88
- React 19
- TypeScript
- Expo Router
- Axios

### AI Service

- Python 3
- FastAPI
- ONNX Runtime (Ultralytics classification model, `ai-service/best.onnx`)
- Pillow and NumPy

## Prerequisites

Install the following tools before setting up the project:

- PHP 8.3 or later
- Composer
- Node.js and npm
- A PHP database supported by Laravel
- Expo CLI or the Expo Go application for mobile development

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/keiilo/PestWatch-AI.git
cd PestWatch-AI
```

### 2. Set up the backend

```bash
cd backend
composer install
```

Create the local environment file:

```bash
cp .env.example .env
```

On Windows PowerShell, use:

```powershell
Copy-Item .env.example .env
```

Generate the application key and run the database migrations:

```bash
php artisan key:generate
php artisan migrate
```

Start the Laravel development server:

```bash
php artisan serve
```

The backend will be available at `http://localhost:8000` by default.

### 3. Set up the AI service

The backend calls this service for every scan, so start it before using the scan feature.

```bash
cd ai-service
python -m venv .venv
```

Activate the virtual environment:

```bash
# Windows (Git Bash)
source .venv/Scripts/activate

# macOS/Linux
source .venv/bin/activate
```

Install the dependencies and start the service:

```bash
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8001
```

The AI service will be available at `http://localhost:8001`. Check `GET /` or `GET /classes` to confirm it is running, and `POST /predict` (multipart field `file`) to classify an image.

If you only want to work on the mobile or backend UI, set `AI_MOCK=true` in `backend/.env` to get sample results without running the model.

### 4. Set up the mobile application

Open a second terminal from the repository root:

```bash
cd mobile
npm install
npx expo start
```

Use the Expo CLI options to open the application in Expo Go, an Android emulator, an iOS simulator, or a web browser.

## Environment Configuration

The backend uses `backend/.env` for local configuration. Use `backend/.env.example` as the template.

Run `php artisan jwt:secret` after copying the template: authentication fails without `JWT_SECRET`. The other settings that matter for the scan feature are:

- `AI_SERVICE_URL` — where the FastAPI service listens (default `http://127.0.0.1:8001`)
- `AI_MOCK` — `true` returns sample results instead of calling the AI service

Both services also need a reachable host: the mobile application talks to the backend, and the backend talks to the AI service. The mobile app resolves the backend host from the Expo dev server and falls back to `FALLBACK_HOST` in `mobile/src/config.ts`.

Do not commit the following files or values:

- `backend/.env`
- Database passwords
- API keys and tokens
- Private service credentials

When the mobile application requires a backend URL, configure it using the project's existing mobile environment configuration. Use a host address reachable from the selected device or emulator rather than assuming that `localhost` refers to the development computer.

## Development Commands

### Backend

```bash
cd backend
php artisan serve
php artisan test
```

### Mobile

```bash
cd mobile
npx expo start
npm run lint
```

### AI Service

```bash
cd ai-service
uvicorn main:app --host 0.0.0.0 --port 8001
```

## Current Development Areas

- Mobile authentication flow
- Pest scan and result handling
- Pest recommendations
- Backend API integration
- Validation and testing

## Contributing 

Contributions and suggestions are welcome while the project is under development. Before opening a pull request:

1. Keep changes focused and documented.
2. Do not commit credentials, local environment files, or generated dependencies.
3. Run the relevant backend tests and mobile lint checks.
4. Describe any configuration or migration changes in the pull request.

## License

This project is currently under development. Licensing information will be added when the project license is finalized.
