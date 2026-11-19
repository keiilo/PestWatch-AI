# PestWatch AI: Deployment sa Hostinger VPS

Gabay mula sa bagong Ubuntu VPS hanggang sa APK na nakaturo sa server.
Palitan ang `DOMAIN` ng inyong domain (hal. `pestwatch.online`) sa lahat ng command at file.

```
https://DOMAIN/api/v1/...   Laravel API (PHP 8.3 + MySQL)
https://DOMAIN/docs         Scribe API docs (at /docs.postman, /docs.openapi)
https://DOMAIN/storage/...  Mga larawan ng scan
https://DOMAIN/ai/...       AI service (FastAPI + ONNX), 127.0.0.1:8001 sa loob
```

## 0. Bago magsimula

- Hostinger VPS na may **Ubuntu 22.04 o 24.04** (hPanel > VPS > OS & Panel).
- **Domain** na nakaturo sa IP ng VPS: sa DNS ng domain, gumawa ng `A` record (`@` -> IP ng VPS). Hintaying kumalat (minsan ilang minuto, minsan ilang oras).
- Naka-push na ang `main` sa GitHub.

Mag-login sa VPS (makikita ang IP at root password sa hPanel):

```bash
ssh root@IP_NG_VPS
```

## 1. Mga kailangang i-install

```bash
apt update && apt upgrade -y
apt install -y software-properties-common curl git unzip nginx mysql-server certbot python3-certbot-nginx

# PHP 8.3 at mga extension (gd/exif: pagpapaliit ng larawan; mysql; mbstring; xml; zip; bcmath; curl)
add-apt-repository -y ppa:ondrej/php
apt update
apt install -y php8.3-fpm php8.3-cli php8.3-mysql php8.3-mbstring php8.3-xml php8.3-curl \
  php8.3-zip php8.3-gd php8.3-bcmath php8.3-intl php8.3-exif

# Composer
curl -sS https://getcomposer.org/installer | php -- --install-dir=/usr/local/bin --filename=composer

# Python para sa AI service (Ubuntu 24.04 = Python 3.12)
apt install -y python3 python3-venv python3-pip
```

## 2. Database

```bash
mysql_secure_installation          # sundin ang tanong; maglagay ng matibay na password
mysql -u root -p
```

Sa loob ng MySQL (palitan ang password):

```sql
CREATE DATABASE pestwatch CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'pestwatch'@'localhost' IDENTIFIED BY 'MATIBAY_NA_PASSWORD';
GRANT ALL PRIVILEGES ON pestwatch.* TO 'pestwatch'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

## 3. Kunin ang code

```bash
mkdir -p /var/www && cd /var/www
git clone -b main https://github.com/keiilo/PestWatch-AI.git pestwatch
cd /var/www/pestwatch
```

## 4. Backend (Laravel)

```bash
cd /var/www/pestwatch/backend
composer install --no-dev --optimize-autoloader

cp .env.production.example .env
nano .env
```

Punan sa `.env`:

| Setting | Ilagay |
|---|---|
| `APP_URL` | `https://DOMAIN` |
| `DB_USERNAME` / `DB_PASSWORD` | `pestwatch` / ang password sa hakbang 2 |
| `MAIL_USERNAME` / `MAIL_PASSWORD` / `MAIL_FROM_ADDRESS` | Gmail at App Password (para sa Forgot Password) |
| `APP_DEBUG` | `false` (huwag gawing true) |
| `AI_MOCK` | `false` |
| `MANAGER_EMAIL` / `MANAGER_PASSWORD` | Email at **matibay na password** ng unang manager. Kapag blangko, walang manager na gagawin. |

Tapos:

```bash
php artisan key:generate
php artisan jwt:secret --force
php artisan migrate --force --seed      # mga table + listahan ng peste at IPM
php artisan storage:link                # para makita ang mga larawan ng scan
php artisan config:cache && php artisan route:cache && php artisan view:cache

# API docs na nakaturo sa domain (para sa Postman at sa defense)
php artisan scribe:generate

chown -R www-data:www-data storage bootstrap/cache
chmod -R 775 storage bootstrap/cache
```

> Ang `--seed` ay gagawa rin ng manager mula sa `MANAGER_EMAIL` at `MANAGER_PASSWORD`. Para gumawa o magpalit
> mamaya: itakda ang dalawa sa `.env`, tapos `php artisan config:clear && php artisan db:seed --class=ManagerSeeder --force`.

## 5. AI service (FastAPI)

```bash
cd /var/www/pestwatch/ai-service
python3 -m venv .venv
.venv/bin/pip install --upgrade pip
.venv/bin/pip install -r requirements.txt
chown -R www-data:www-data /var/www/pestwatch/ai-service

cp /var/www/pestwatch/deploy/systemd/pestwatch-ai.service /etc/systemd/system/
systemctl daemon-reload
systemctl enable --now pestwatch-ai
systemctl status pestwatch-ai           # dapat "active (running)"
curl http://127.0.0.1:8001/             # dapat may sagot
```

## 6. Nginx at HTTPS

```bash
cp /var/www/pestwatch/deploy/nginx/pestwatch.conf /etc/nginx/sites-available/pestwatch
sed -i 's/DOMAIN/inyong-domain.com/g' /etc/nginx/sites-available/pestwatch   # palitan!
ln -s /etc/nginx/sites-available/pestwatch /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx

# Libreng SSL (Let's Encrypt), awtomatikong nire-renew
certbot --nginx -d inyong-domain.com

# Firewall: SSH at web lang ang bukas (hindi ang 3306 at 8001)
ufw allow OpenSSH && ufw allow 'Nginx Full' && ufw --force enable
```

## 7. Subukan

```bash
curl -s https://DOMAIN/api/v1/pests | head -c 200        # listahan ng peste (JSON)
curl -s https://DOMAIN/ai/ | head -c 200                 # AI service
```

Sa browser: `https://DOMAIN/docs` (API docs). Sa Postman: i-import ang `https://DOMAIN/docs.postman`.

## 8. APK na nakaturo sa server

Sa laptop, sa `mobile/eas.json` > `production`, palitan ang `CHANGE-ME.example.com` ng domain:

```json
"EXPO_PUBLIC_API_URL": "https://DOMAIN/api/v1",
"EXPO_PUBLIC_AI_URL": "https://DOMAIN/ai"
```

Tapos (tingnan din ang `mobile/BUILD.md`):

```bash
cd mobile
npx eas-cli@latest login
npx eas-cli@latest build -p android --profile production-apk
```

## 9. Pag-update pagkatapos ng bagong commit sa `main`

```bash
cd /var/www/pestwatch && git pull origin main
cd backend && composer install --no-dev --optimize-autoloader && php artisan migrate --force
php artisan config:cache && php artisan route:cache && php artisan view:cache
systemctl restart pestwatch-ai php8.3-fpm
```

## Kapag may problema

| Sintomas | Tingnan |
|---|---|
| 500 sa API | `tail -n 50 /var/www/pestwatch/backend/storage/logs/laravel.log` |
| 502 sa `/ai/` | `journalctl -u pestwatch-ai -n 50` |
| Hindi lumalabas ang larawan | `php artisan storage:link`, at may-ari ng `storage` ay `www-data` |
| "413 Request Entity Too Large" | `client_max_body_size` sa Nginx config |
| Forgot Password walang email | `MAIL_*` sa `.env`, tapos `php artisan config:cache` |
