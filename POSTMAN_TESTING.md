# PestWatch AI: Pag-test ng API sa Postman (para sa defense)

Bawat **step ng course** ay may request sa Postman na nagpapatunay na naipatupad ito.

## ⭐ Pinakamabilis: ang Defense collection (production)

Nasa `postman/PestWatch-Defense.postman_collection.json` ang handa nang demo, nakaayos ayon sa Step at nakaturo sa
**https://pestwatch.petcareplus.tech**. Hindi na kailangang patakbuhin ang server sa laptop.

1. **Postman > Settings > General > Working directory:** ituro sa folder na `postman/` ng project (para mahanap ang `sample-eggplant-leaf.jpg` sa `POST /scans`).
2. **Import** > piliin ang `postman/PestWatch-Defense.postman_collection.json`.
3. **Variables tab ng collection:** ilagay ang `manager_email` at `manager_password` (para sa Step 23-24) at i-**Save**. Huwag itong i-commit o i-share.
4. **Patakbuhin muna ang folder na `0. Setup`.** Gumagawa o naglo-login ito ng Farmer A at B at tinitiyak na may scan sila. Kusang nase-save ang mga token (`tokenA`, `tokenB`, `tokenManager`).
5. Isa-isahin ang bawat Step folder at pindutin ang **Send**. Nasa **Test Results** tab ang ✓ ng bawat check (tamang status code at laman).
6. Para patakbuhin lahat nang sabay: **Run collection** > lagyan ng **Delay 1000 ms**. Kapag walang delay, aabot ito sa sarili nating rate limit (60 requests bawat minuto) at magsisimulang mag-**429**. Patunay din iyon na gumagana ang rate limiting.

> **Cookie:** naglalagay ang login ng HttpOnly cookie (para sa web), at sine-save ito ng Postman. Kaya kapag nag-test ka ng "walang token" sa sariling request, puwedeng **200** pa rin ang lumabas. Nililinis ng collection ang cookie bago ang mga ganitong request. Kung manual: **Cookies** (sa ilalim ng Send) > burahin ang `pestwatch_token`.

## A. Paghahanda gamit ang Scribe collection (laptop / local)

1. **Patakbuhin ang server** sa IP ng laptop (tingnan ang IP: `ipconfig`):
   ```
   cd backend
   php artisan serve --host <IP> --port 8000
   ```
   Kailangan din ang AI service para sa `POST /scans` (`start-dev.bat`, o `.venv\Scripts\python.exe -m uvicorn main:app --host 0.0.0.0 --port 8001` sa `ai-service`).
2. **I-update ang docs sa IP na iyon** (para tama ang baseUrl):
   ```
   SCRIBE_BASE_URL=http://<IP>:8000 php artisan scribe:generate
   ```
3. **I-import sa Postman:** Import > Link > `http://<IP>:8000/docs.postman` (o ang file na `backend/storage/app/private/scribe/collection.json`).
4. **Token:** kusang nase-save sa collection variable na `{{token}}` pagkatapos ng **Login**, **Register** o **Refresh**. Hindi na kailangang kopyahin. Para magpalit ng account, mag-Login lang ulit.
5. **Mga account na gagamitin:**
   | Account | Paano | Gamit |
   |---|---|---|
   | **Farmer A** | `POST /register` (hal. `farmera@test.com`, `Farmer@1234`) | Karaniwang user |
   | **Farmer B** | `POST /register` (ibang email) | Para sa Policy demo (scan ng iba) |
   | **Manager** | `manager@manager.com` / `password` (laptop lang) | Users at Audit logs |

   Kunin ang **id ng isang scan ni Farmer B** (`GET /scans` habang naka-login si B) para sa Step 19.

> Lahat ng sagot ay iisang format: `{ "message": "...", "status": 200, "data": ... }`, at sa error: `{ "message", "status", "errors": [{ "status", "message", "source" }] }`.

---

## B. Bawat step at ang ite-test

| Step | Paksa | Request sa Postman | Inaasahang resulta |
|---|---|---|---|
| **5** | API Response | `GET /pests` | **200**, may `message`, `status`, `data` |
| **6** | Designing the URL | `GET /pests/{id}/recommendations`, `GET /scans/{id}/detections` | Pangngalan (noun) ang URL; ang method ang aksyon |
| **7** | Versioning | Kahit anong request | Lahat ay nasa **`/api/v1/...`** |
| **8** | Authentication (JWT) | 1) `POST /login` (Farmer A) 2) `GET /me` 3) `GET /me` na **walang token** (Auth: No Auth) | 1) 200 + `data.token` 2) 200 3) **401** |
| **9** | Response payloads | `GET /scans/{id}` | Malinis na JSON (ScanResource): `image_url`, `severity`, `damage_percent`, atbp. |
| **10** | Omitting / including data | `GET /pests` at tingnan ang `healthy` | Walang `symptoms` sa `healthy` (inaalis kapag walang laman) |
| **11** | Optional relationships | `GET /pests/{id}?include=recommendations`, `GET /scans?include=detections` | Kasama lang ang `recommendations` / `detections` kapag hiningi |
| **12** | Filters | `GET /pests?filter[type]=disease`, `GET /scans?filter[severity]=high` | Mga tugma lang ang lalabas |
| **13** | Nested resources + filter | `GET /pests/{id}/recommendations?filter[severity]=high` | Recommendations ng pesteng iyon, `high` lang |
| **14** | Sorting | `GET /pests?sort=-name`, `GET /scans?sort=-damage_percent` | Nakaayos (ang `-` = pababa) |
| **15** | POST (create) | `POST /scans` (Body: **form-data**, `image` = File, jpg/png) | **201**, bagong scan na may resulta ng AI |
| **16** | DELETE | `DELETE /scans/{id}` (sariling scan) | **200** "Scan deleted." Pagkatapos, `GET` = **404** |
| **17** | PUT (replace) | `PUT /scans/{id}` body: `{"plant_part":"leaf","variety":"Mistisa","location":"Bongabong"}` | **200**, napalitan lahat ng field |
| **18** | PATCH (update) | `PATCH /scans/{id}` body: `{"variety":"Casino"}` at `PATCH /scans/{id}/archive` | **200**, iyon lang ang nagbago |
| **19** | Policies | Naka-login si **Farmer A** → `GET /scans/{id ng scan ni B}` at `DELETE` nito | **403** "This action is unauthorized." |
| **20** | Token abilities | `POST /login` na may `"read_only": true` → `POST /scans` | **403** "Your token is not allowed to do this action." |
| **21** | Granular permissions | Farmer → `GET /users` | **403** (walang `users:read`) |
| **22** | User's resources controller | `GET /users/{sariling id}/scans` at `GET /users/{ibang id}/scans` | Sarili: **200**. Iba: **403** |
| **23** | Managing users | Login bilang **Manager** → `GET /users`, `POST /users`, `PATCH /users/{id}`, `DELETE /users/{id}` | **200 / 201**; farmer: **403** |
| **24** | Least privilege | Ihambing ang `GET /users` ng Farmer (**403**) at Manager (**200**); read-only token (Step 20) | Walang ability hangga't hindi ibinibigay (deny by default) |
| **25** | Handling errors | `GET /pests/99999` · `POST /register` na walang laman · `GET /me` na walang token | **404**, **422** (bawat field may `source`), **401**, iisang format |
| **26** | API docs (Scribe) | Buksan sa browser ang `http://<IP>:8000/docs` | Lahat ng 41 endpoint, may Try it out |

Ang Step 1 hanggang 4 ay setup ng project (Laravel, database, models), kaya walang hiwalay na endpoint.

---

## C. Dagdag (kung may oras o itanong ni sir)

| Paksa | Request | Inaasahan |
|---|---|---|
| Rate limiting | `POST /login` nang 6 na beses sa isang minuto | **429** sa ika-6 |
| Idempotency | `POST /scans` nang 2 beses na may header `Idempotency-Key: demo-12345` (parehong larawan) | Parehong `id`; header `Idempotent-Replayed: true`; isa lang ang nadagdag |
| Wika | `GET /pests/{id}` na may header `Accept-Language: en`, `ceb`, `ilo` | Iba-ibang wika ang `description` |
| Pagination | `GET /scans?page=2` | May `pagination` (`current_page`, `last_page`, `total`) |
| Audit trail / session logs | Manager → `GET /audit-logs?filter[action]=auth.` | Mga login, logout, at failed login na may IP at device |
| Refresh / Logout | `POST /refresh` → bagong token; `POST /logout` → luma ay **401** na | |

## D. Mga tip sa mismong defense

- Kapag `{{token}}` ang nasa Authorization pero 401 pa rin: mag-Login ulit (expired o naka-logout na ang token).
- Sa `POST /scans`: **Body > form-data**, palitan ang uri ng `image` sa **File**, at pumili ng larawan ng talong.
- Sa mga request na may `{id}`: palitan ang value sa **Params > Path Variables**.
- Kung nagbago ang IP: palitan ang `baseUrl` sa collection (Variables tab).
