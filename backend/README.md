# PestWatch AI: Backend (Laravel API)

REST API for the PestWatch AI app: authentication, scans (with the AI service), pests and IPM recommendations, notifications, user management and the audit trail.

- **Stack:** PHP 8.3+, Laravel 13, MySQL (or SQLite), JWT (`php-open-source-saver/jwt-auth`), Scribe
- **Base path:** `/api/v1` (41 endpoints)
- **API docs:** `/docs` (Scribe), `/docs.postman` (Postman collection), `/docs.openapi` (OpenAPI)

Setup is in the [main README](../README.md#2-backend); server deployment is in [DEPLOY.md](../DEPLOY.md).

## Structure

```text
app/
├── Http/
│   ├── Controllers/    # Auth, PasswordReset, Profile, Scan, ScanDetection, ScanFeedback, Pest,
│   │                   # PestRecommendation, Notification, User, UserScan, AuditLog
│   ├── Middleware/     # JwtFromCookie, CheckAbility, Idempotency, AuditRequests, SetLocaleFromHeader
│   ├── Filters/        # Query filters and sorting (?filter[...]=, ?sort=)
│   ├── Requests/       # Validation (with Scribe body parameter docs)
│   └── Resources/      # JSON shapes (ScanResource, PestResource, RecommendationResource, ...)
├── Models/             # User, Scan, Detection, Pest, Recommendation, ScanFeedback, AuditLog
├── Policies/           # ScanPolicy, UserPolicy (owner checks)
├── Services/           # ScanAnalyzer (calls the AI service)
├── Support/            # Abilities, Audit, ImageShrinker, PestText, TokenCookie
└── Exceptions/Handler  # One JSON error format for every error
lang/{locale}/pest_content.php   # Pest descriptions and IPM in 8 languages (Filipino is in the database)
database/seeders/                 # PestSeeder (19 classes + IPM), ManagerSeeder
```

## Response format

```json
{ "message": "Scan details.", "status": 200, "data": { } }
```

Errors always look the same:

```json
{ "message": "The name field is required.", "status": 422,
  "errors": [{ "status": 422, "message": "The name field is required.", "source": "name" }] }
```

Lists are paginated (20 per page) with `data.items` and `data.pagination` (`current_page`, `last_page`, `total`).

## Security

| Layer | How |
|---|---|
| Authentication | JWT in `Authorization: Bearer` or an HTTP-only, SameSite=Strict cookie (`JwtFromCookie`). Passwords use bcrypt. |
| Token abilities | Written into the token at login (`Support/Abilities`). Farmer: `scans:*`, `feedback:create`, `profile:*`. Manager: also `users:*`. `read_only=true` at login gives read abilities only. Missing ability: **403**. |
| Policies | `ScanPolicy` and `UserPolicy`: a user can read and change only their own scans and history (**403** otherwise). |
| Rate limiting | `api_v1`: 60 requests/minute per IP. Login and register: 5/minute. Over the limit: **429**. |
| Idempotency | `Idempotency-Key` header on POST/PATCH: a repeated request returns the first response (`Idempotent-Replayed: true`) and creates nothing new. Same key with a different body: **422**. Still running: **409**. |
| Audit trail | `AuditRequests` logs every request; the `Auditable` trait logs every create, update and delete with old and new values (passwords masked), including cascaded deletes. Login, logout and failed logins are session logs. `GET /audit-logs` (managers). |
| Errors | `APP_DEBUG=false` in production: no stack traces or SQL in responses. |
| Seeding | No default manager password in production (`MANAGER_EMAIL`, `MANAGER_PASSWORD`). |

## Languages

The app sends `Accept-Language` (`en`, `fil`, `ceb`, `ilo`, `hil`, `bcl`, `war`, `pam`, `pag`). `SetLocaleFromHeader` sets the locale and `Support/PestText` returns pest descriptions and IPM recommendations from `lang/{locale}/pest_content.php`, falling back to Filipino.

## Scans and the AI service

`POST /scans` (form-data `image`, jpg/png up to 5 MB):

1. `ScanAnalyzer` sends the photo to the AI service (`AI_SERVICE_URL`). Dark or blurry photos return **422** with `source: quality`.
2. The photo is saved and shrunk to 1280 px (`ImageShrinker`) so thumbnails load fast; the marked damage image is saved in `scans/marked/`.
3. The detection, severity and damage percentage are stored, and a notification is sent.

Set `AI_MOCK=true` to return sample results without the AI service.

## Tests

```bash
php artisan test
```

| Test | Covers |
|---|---|
| `ApiSecurityTest` | bcrypt, HTTP-only JWT cookie, cookie auth, logout, rate limits (429), audit logging, manager-only audit logs |
| `AuditTrailTest` | session logs, archive/unarchive, cascaded deletes, notification actions |
| `IdempotencyTest` | one scan per key, no key, different body (422), invalid key (400) |
| `PushNotificationTest` | register/remove push token, push in the phone's language, no push without a phone, uninstalled phone removed, push failure does not break requests |
| `PestLanguageTest` | default Filipino, English content, fallback, completeness of every language file |

## API docs

```bash
SCRIBE_BASE_URL=http://<IP or domain> php artisan scribe:generate
```

`SCRIBE_BASE_URL` (or `APP_URL`) becomes the base URL in the docs, the Postman collection and the OpenAPI file. The Postman collection saves the token automatically after Login, Register or Refresh. See [POSTMAN_TESTING.md](../POSTMAN_TESTING.md).
