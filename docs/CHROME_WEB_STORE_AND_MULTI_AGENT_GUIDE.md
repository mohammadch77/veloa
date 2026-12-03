# راهنمای انتشار در Chrome Web Store و افزودن ایجنت‌های جدید به Veloa

---

## بخش ۱: چک‌لیست انتشار افزونه `Veloa Copilot` در Chrome Web Store

### ۱. وضعیت فعلی (نصب دستی MVP)
فایل زیپ آماده نصب دستی در مسیر زیر قرار دارد و مستقیماً از وب‌اپ قابل دانلود است:
`apps/web/public/downloads/veloa-copilot-extension.zip`

### ۲. الزامات تایید سریع در Chrome Web Store (بدون ریجکت)
1. **عدم جعل برند (Trademark Compliance):**
   * نام اکستنشن حتماً برند مستقل **`Veloa Copilot`** بماند (هرگز اسم `Preply` را به‌عنوان نام اصلی یا دامنه نگذارید).
   * در توضیحات فروشگاه بنویسید: *"Independent AI assistant for online tutors & freelancers (supports Preply). Veloa is not affiliated with or endorsed by Preply."*
2. **توجیه دقیق مجوزهای `manifest.json`:**
   * `sidePanel`: نمایش سایدبار کمکی کنار صفحات کاری کاربر.
   * `activeTab`: خواندن متن انتخاب‌شده توسط کاربر فقط هنگام کلیک دکمه توسط خود او (Passive Read-Only).
   * `storage`: ذخیره آدرس API و توکن ورود کاربر در مرورگر.
   * `tabCapture`: دریافت موقت صدای تب کلاس آنلاین فقط پس از کلیک صریح کاربر برای تحلیل زنده (بدون ذخیره فایل صوتی).
3. **صفحه Privacy Policy روی دامنه `veloa.ai`:**
   * تصریح شفاف روی اصل **Zero Audio Storage** (صدای خام هرگز ذخیره نمی‌شود و صرفاً در حافظه موقت پردازش و پاک می‌شود) و عدم فروش اطلاعات کاربر.
4. **حالت انتشار هوشمند:**
   * برای شروع می‌توانید گزینه **Unlisted** را انتخاب کنید تا فقط با لینک مستقیم از داشبورد ولوا قابل نصب باشد (با مزیت نصب ۱ کلیکی و آپدیت خودکار).

---

## بخش ۲: دستورالعمل افزودن ایجنت دوم (مثلاً Upwork یا Freelancer) در چند روز

تمام هسته پلتفرم (**احراز هویت، قلاب رایگان، اشتراک سه‌لایه، Redis Quota، ArvanCloud Router، دیزاین سیستم و پنل ادمین هزینه**) از قبل چند-ایجنتی (`agent_code`) ساخته شده است. برای اضافه کردن `upwork_freelancer` فقط این ۴ تکه را اضافه می‌کنید:

1. **بک‌اند (`apps/backend/app/agents/upwork/`):**
   * تعریف پرامپت‌ها، دیتای مرجع بازار Upwork و قوانین `Policy Guardrail` اختصاصی Upwork.
   * ثبت روتر تحت پیشوند `/api/v1/agents/upwork/...` و اتصال آن در `app/main.py`.
2. **کاتالوگ قیمت‌گذاری (`apps/backend/app/services/billing_service.py`):**
   * اضافه کردن SKUهای `upwork_freelancer` (مثلاً پکیج ساخت پروفایل یک‌باره + ماهانه پروپوزال‌ساز) با همان `initiate_modular_checkout` و درگاه زرین‌پال/دلاری.
3. **وب‌اپ (`apps/web/src/app/upwork/` و `/app/upwork/`):**
   * ساخت صفحات معرفی و داشبورد با همان کامپوننت‌ها و `tokens.css` دیزاین سیستم Veloa و فعال‌سازی کارت `Veloa for Upwork` در صفحه اصلی `/`.
4. **افزونه کروم (`apps/extension/`):**
   * اضافه کردن `content_upwork.js` (Passive Read-Only) در `manifest.json` برای `https://www.upwork.com/*` و اتصال آن به `DETECT_ACTIVE_AGENT` در `background.js`.
