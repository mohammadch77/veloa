# Veloa (ولوا) — پلتفرم ایجنت‌های هوشمند کار آنلاین

اولین ایجنت فعال روی پلتفرم چتری **Veloa**: **Preply Tutor Copilot** (پشتیبانی از تمام زبان‌ها و ریجن‌ها، ایمن و بدون ربات خودکار، با قلاب رایگان دائمی، بوست ۷۲ ساعته و اشتراک سه‌لایه ماژولار).

---

## ساختار پروژه (Monorepo)
* `apps/backend` — هسته FastAPI، مدل‌های SQLAlchemy Async، مایگریشن Alembic (`PostgreSQL 16 + pgvector`)، کسر اتمیک سهمیه در Redis، `Policy Guardrail`، و روتر مدل‌های **ArvanCloud AI Gateway**
* `apps/audio-gateway` — سرویس WebSocket اختصاصی برای ماژول ۴ (دستیار صوتی زنده کلاس با اصل `Zero Audio Storage`)
* `apps/web` — وب‌اپ Next.js 15 (PWA دوزبانه RTL/LTR با دیزاین سیستم Veloa)
* `apps/extension` — افزونه مرورگر کروم `Veloa Copilot` (Manifest V3 — سایدبار فقط خواندنی + کلاس زنده Dark Glass)
* `apps/bot` — بات تلگرام همراه (`aiogram v3`)
* `packages/design-tokens` — توکن‌های مشترک رنگ و تایپوگرافی (`tokens.css`)
* `infra` — فایل‌های Docker Compose (توسعه و پروداکشن) و Nginx Reverse Proxy

---

## اجرای سریع در محیط توسعه (Local Dev)

### ۱. راه‌اندازی PostgreSQL (`pgvector`) و Redis
```powershell
docker compose -f infra/docker-compose.yml up -d
```

### ۲. تنظیم کلید ArvanCloud و اجرای بک‌اند (پورت `8000`)
کلید و آدرس درگاه آروان‌کلاد خود را در `apps/backend/.env` قرار دهید (`ARVAN_BASE_URL` و `ARVAN_API_KEY`)، سپس:
```powershell
cd apps/backend
.\.venv\Scripts\alembic.exe upgrade head
.\.venv\Scripts\uvicorn.exe app.main:app --reload --port 8000
```

### ۳. اجرای سرویس مجزای Audio Gateway (پورت `8001` — اختیاری در لوکال)
```powershell
cd apps/audio-gateway
$env:PYTHONPATH="..\backend;."
..\backend\.venv\Scripts\uvicorn.exe main:app --reload --port 8001
```

### ۴. اجرای وب‌اپ Next.js (پورت `3000`)
```powershell
cd apps/web
npm run dev
```

### ۵. نصب دستی افزونه کروم `Veloa Copilot`
1. در مرورگر کروم آدرس `chrome://extensions` را باز کنید و **Developer mode** را روشن کنید.
2. دکمه **Load unpacked** را بزنید و پوشه `apps/extension` را انتخاب کنید (یا فایل زیپ آماده `apps/web/public/downloads/veloa-copilot-extension.zip` را برای مدرس‌ها بفرستید).

---

## استقرار پروداکشن (Production Docker Stack)
```powershell
docker compose -f infra/docker-compose.prod.yml up -d --build
```
*(تنظیمات Reverse Proxy و جداسازی ترافیک WebSocket در `infra/nginx/veloa.conf` آماده است).*

---

## اجرای تست‌های خودکار
```powershell
cd apps/backend
$env:PYTHONPATH="."
.\.venv\Scripts\pytest.exe -v
```
