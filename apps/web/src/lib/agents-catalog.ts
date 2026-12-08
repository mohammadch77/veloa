export type AgentStatus = "live" | "beta" | "upcoming";

export interface AgentPricingTier {
  id: string;
  name: string;
  badge?: string;
  subtitle: string;
  monthlyPrice: string;
  yearlyPrice: string;
  unitMonthly: string;
  unitYearly: string;
  highlighted?: boolean;
  ctaLabel: string;
  ctaHref: string;
  features: string[];
}

export interface AgentModuleHighlight {
  code: string;
  title: string;
  desc: string;
  metric: string;
}

export interface VeloaAgentProduct {
  slug: "preply" | "upwork" | "freelancer" | "fiverr";
  platform: "Preply" | "Upwork" | "Freelancer" | "Fiverr";
  nameFa: string;
  shortTitle: string;
  tagline: string;
  description: string;
  status: AgentStatus;
  statusLabel: string;
  image: string;
  accentHex: string;
  accentGlow: string;
  badgeClass: string;
  appHref: string;
  productHref: string;
  heroMetrics: { label: string; value: string }[];
  capabilities: string[];
  modules: AgentModuleHighlight[];
  pricingTiers: AgentPricingTier[];
}

export const VELOA_AGENTS: VeloaAgentProduct[] = [
  {
    slug: "preply",
    platform: "Preply",
    nameFa: "ایجنت تدریس پریپلی",
    shortTitle: "Veloa for Preply",
    tagline: "از پروفایل ضد-رد و قیمت‌گذاری ریجن تا همیار صوتی زنده سر کلاس و نشان Super Tutor",
    description:
      "اولین ایجنت عملیاتی ولوآ ویژه مدرسان زبان در پلتفرم Preply؛ کاملاً منطبق با قوانین (Human-in-the-Loop) و بدون ربات خودکار. از نقطه صفر تا جذب شاگرد، تبدیل Trial و پشتیبانی لحظه‌ای وسط کلاس کنار شماست.",
    status: "live",
    statusLabel: "فعال • آماده استفاده",
    image: "/images/agents/agent-preply.jpg",
    accentHex: "#b267f0",
    accentGlow: "from-purple-500/30 via-fuchsia-500/15 to-transparent",
    badgeClass: "border-emerald-400/35 bg-emerald-500/15 text-emerald-300",
    appHref: "/app/preply/onboarding",
    productHref: "/agents/preply",
    heroMetrics: [
      { label: "ارتقای نمره پروفایل", value: "42 → 90+" },
      { label: "میانگین پاسخ ایمن", value: "< ۳ دقیقه" },
      { label: "ذخیره‌سازی صوت کلاس", value: "صفر (Zero)" },
    ],
    capabilities: [
      "تحلیل رقبا و قیمت‌گذاری هوشمند بر اساس زبان، کشور و ریجن",
      "ساخت ۴ بخش بیوگرافی ضد-رد + اسکریپت ویدیوی ۶۰ ثانیه‌ای با تله‌پرامپتر",
      "سپر قطعی قوانین Preply در چت + بات تلگرام آلارم پیام جدید",
      "همیار صوتی زنده سر کلاس با شکارچی اشتباه شاگرد و پاسخ فوری گرامری",
    ],
    modules: [
      {
        code: "ماژول ۱",
        title: "استودیو پروفایل و قیمت‌گذاری ریجن",
        desc: "نمره‌دهی پروفایل از ۱۰۰، نردبان قیمت سه‌مرحله‌ای، نقشه ساعات پیک تقویم و تله‌پرامپتر افقی برای ضبط ویدیو.",
        metric: "ورود بدون ریجکت",
      },
      {
        code: "ماژول ۲",
        title: "چت ایمن + بات تلگرام همراه",
        desc: "پیشنهاد ۳ پاسخ حرفه‌ای در سایدبار اکستنشن کروم و مسدودسازی خودکار شماره تماس، ایمیل و لینک‌های ممنوعه.",
        metric: "نرخ پاسخ > ۹۵٪",
      },
      {
        code: "ماژول ۳",
        title: "موتور تبدیل Trial و نشان Super Tutor",
        desc: "نقشه جلسه آزمایشی ۲۵/۵۰ دقیقه‌ای، برنامه مطالعاتی ۲۸ روزه، پیام پیگیری ۲۴ ساعته و پایش زنده ۹ شاخص ۹۰ روزه.",
        metric: "تبدیل > ۵۵٪",
      },
      {
        code: "ماژول ۴",
        title: "همیار صوتی زنده سر کلاس",
        desc: "شنیدن دوکاناله با حذف سکوت (VAD)، کارت‌های شکار اشتباه، تایمر مراحل جلسه و خلاصه خودکار پایان کلاس بدون ذخیره صدا.",
        metric: "Zero Audio Storage",
      },
    ],
    pricingTiers: [
      {
        id: "preply-starter",
        name: "پلن استارتر (Starter)",
        badge: "شروع هوشمند • ۳٬۰۰۰ توکن",
        subtitle: "دسترسی کامل به هر ۴ ماژول + سوییچ آزاد بین مدل اقتصادی و قوی",
        monthlyPrice: "۲۹۹,۰۰۰",
        yearlyPrice: "۲۳۹,۰۰۰",
        unitMonthly: "تومان / ماهانه",
        unitYearly: "تومان / ماهانه (۲۰٪ تخفیف سالانه)",
        ctaLabel: "شروع با پلن استارتر",
        ctaHref: "/app/preply/billing",
        features: [
          "۳٬۰۰۰ توکن داخلی ولوآ (هر ۱ توکن = ۱۰۰ تومان)",
          "دسترسی هم‌زمان به هر ۴ ماژول Preply بدون محدودیت",
          "سوییچ آزاد و لحظه‌ای بین مدل اقتصادی و Claude-Sonnet-5.5",
          "شامل ۱۲۰ توکن هدیه رایگان در لحظه ثبت‌نام",
          "امکان شارژ اضافه توکن (Top-Up) بدون تاریخ انقضا",
        ],
      },
      {
        id: "preply-growth",
        name: "پلن حرفه‌ای (Pro)",
        badge: "پرفروش‌ترین • ۶٬۲۰۰ توکن",
        subtitle: "ایده‌آل برای مدرسان فعال جهت رشد سریع و گرفتن نشان Super Tutor",
        monthlyPrice: "۵۹۹,۰۰۰",
        yearlyPrice: "۴۷۹,۰۰۰",
        unitMonthly: "تومان / ماهانه",
        unitYearly: "تومان / ماهانه (۲۰٪ تخفیف سالانه)",
        highlighted: true,
        ctaLabel: "فعال‌سازی پلن حرفه‌ای",
        ctaHref: "/app/preply/billing",
        features: [
          "۶٬۲۰۰ توکن داخلی ولوآ قابل مصرف در تمام ماژول‌ها",
          "سوییچ آزاد بین مدل‌های اقتصادی و قوی‌ترین مدل آروان‌کلاد",
          "پروفایل‌ساز، چت ایمن، سناریوهای Trial و CRM شاگردان",
          "نمایش شفاف و لحظه‌ای توکن مصرفی در داشبورد",
          "پشتیبانی اولویت‌دار و امکان خرید بسته‌های شارژ توکن",
        ],
      },
      {
        id: "preply-live",
        name: "پلن مستر (Super Tutor)",
        badge: "حرفه‌ای‌ترین • ۱۲٬۵۰۰ توکن",
        subtitle: "مخصوص مدرسان پرشاگرد با استفاده سنگین از مدل قوی و همیار صوتی زنده",
        monthlyPrice: "۱,۱۹۰,۰۰۰",
        yearlyPrice: "۹۵۲,۰۰۰",
        unitMonthly: "تومان / ماهانه",
        unitYearly: "تومان / ماهانه (۲۰٪ تخفیف سالانه)",
        ctaLabel: "فعال‌سازی پلن مستر",
        ctaHref: "/app/preply/billing",
        features: [
          "۱۲٬۵۰۰ توکن داخلی ولوآ با بیشترین ظرفیت پردازش",
          "استفاده آزاد از قوی‌ترین مدل (Claude-Sonnet-5.5) در همه بخش‌ها",
          "همیار صوتی زنده وسط کلاس (Whisper-1) با معماری Zero Audio Storage",
          "ردیاب ۹ شاخص Super Tutor و خلاصه‌ساز خودکار پایان کلاس",
          "اولویت پردازش و مدیریت کامل کیف‌پول از داشبورد اختصاصی",
        ],
      },
    ],
  },
  {
    slug: "upwork",
    platform: "Upwork",
    nameFa: "ایجنت پروپوزال آپ‌ورک",
    shortTitle: "Veloa for Upwork",
    tagline: "شکار پروژه‌های با نرخ تبدیل بالا، نوشتن پروپوزال شخصی‌سازی‌شده و مدیریت Connects",
    description:
      "ایجنت تخصصی فریلنسرهای Upwork برای تحلیل کارفرما (Payment Verified، نرخ استخدام و تاریخچه)، نوشتن پروپوزال‌هایی که در ۲ خط اول کارفرما را قلاب می‌کنند و آماده شدن برای مصاحبه فنی.",
    status: "beta",
    statusLabel: "در حال توسعه • لیست انتظار",
    image: "/images/agents/agent-upwork.jpg",
    accentHex: "#10b981",
    accentGlow: "from-emerald-500/30 via-purple-500/15 to-transparent",
    badgeClass: "border-sky-400/35 bg-sky-500/15 text-sky-300",
    appHref: "/contact?agent=upwork",
    productHref: "/agents/upwork",
    heroMetrics: [
      { label: "صرفه‌جویی در Connects", value: "تا ۶۰٪" },
      { label: "سرعت نگارش پروپوزال", value: "۲۵ ثانیه" },
      { label: "نرخ بازشدن پیام", value: "۳.۲ برابر" },
    ],
    capabilities: [
      "اسکن کیفیت کارفرما و امتیازدهی احتمال استخدام پیش از مصرف Connects",
      "تولید پروپوزال اختصاصی منطبق با پورتفولیو و لحن کارفرما",
      "سپر قوانین Upwork برای جلوگیری از افشای راه‌های ارتباطی پیش از قرارداد",
      "دستیار زنده جلسه Discovery Call برای بستن قراردادهای ساعتی و Fixed-Price",
    ],
    modules: [
      {
        code: "ماژول ۱",
        title: "بهینه‌سازی پروفایل و Specialized Profiles",
        desc: "طراحی تیتر سئو‌شده، معرفی قدرتمند و ساختاردهی نمونه کارها برای قرار گرفتن در جستجوی اول کارفرما.",
        metric: "افزایش Invite",
      },
      {
        code: "ماژول ۲",
        title: "فیلتر هوشمند پروژه و امتیازدهی کارفرما",
        desc: "جدا کردن پروژه‌های واقعی با بودجه مناسب از آگهی‌های بی‌نتیجه برای جلوگیری از هدررفت Connects.",
        metric: "صرفه‌جویی ۶۰٪",
      },
      {
        code: "ماژول ۳",
        title: "موتور پروپوزال ضد-کلیشه",
        desc: "نوشتن هوک دوخطی دقیق با استناد به جزئیات آگهی، سوالات هوشمندانه و کال‌تواکشن بدون لحن رباتیک.",
        metric: "نرخ پاسخ ۳x",
      },
      {
        code: "ماژول ۴",
        title: "همیار مصاحبه و مذاکره نرخ ساعتی",
        desc: "کارت‌های پاسخ سریع برای دفاع از دستمزد، تعریف Milestone و تبدیل چت اولیه به قرارداد بلندمدت.",
        metric: "نشان Top Rated",
      },
    ],
    pricingTiers: [
      {
        id: "upwork-starter",
        name: "پکیج پروفایل و پورتفولیو",
        badge: "تک‌خرید • پیش‌ثبت‌نام",
        subtitle: "بازنویسی کامل پروفایل اصلی و دو پروفایل تخصصی Upwork",
        monthlyPrice: "۲۴۰,۰۰۰",
        yearlyPrice: "۲۴۰,۰۰۰",
        unitMonthly: "تومان (یک‌بار)",
        unitYearly: "تومان (یک‌بار)",
        ctaLabel: "رزرو دسترسی زودهنگام",
        ctaHref: "/contact?agent=upwork",
        features: [
          "بازنویسی Title، Overview و ساختار پورتفولیو",
          "تنظیم نرخ ساعتی رقابتی متناسب با سابقه و مهارت",
          "چک‌لیست ضد-ساسپند و تطابق با قوانین Upwork",
        ],
      },
      {
        id: "upwork-pro",
        name: "بسته شکار پروژه و پروپوزال",
        badge: "پیشنهاد ولوآ",
        subtitle: "تولید نامحدود پروپوزال هوشمند + تحلیلگر کیفیت کارفرما",
        monthlyPrice: "۴۹۰,۰۰۰",
        yearlyPrice: "۳۹۰,۰۰۰",
        unitMonthly: "تومان / ماهانه",
        unitYearly: "تومان / ماهانه (۲۰٪ تخفیف سالانه)",
        highlighted: true,
        ctaLabel: "عضویت در لیست انتظار بتا",
        ctaHref: "/contact?agent=upwork",
        features: [
          "تحلیلگر خودکار شانس برنده شدن و نمره کارفرما",
          "۲۵۰ پروپوزال اختصاصی ماهانه در سایدبار اکستنشن کروم",
          "آلارم فوری تلگرام برای پروژه‌های طلایی با رقابت پایین",
          "سپر جلوگیری از نقض قوانین ارتباط خارج از پلتفرم",
        ],
      },
      {
        id: "upwork-studio",
        name: "بسته آژانس و مصاحبه زنده",
        badge: "ویژه تیم‌ها و Seniorها",
        subtitle: "مدیریت چند پروفایل + همیار صوتی زنده جلسات کارفرما",
        monthlyPrice: "۸۹۰,۰۰۰",
        yearlyPrice: "۷۱۲,۰۰۰",
        unitMonthly: "تومان / ماهانه",
        unitYearly: "تومان / ماهانه",
        ctaLabel: "درخواست دموی آژانسی",
        ctaHref: "/contact?agent=upwork-agency",
        features: [
          "تمام امکانات بسته شکار پروژه + ۵ ساعت همیار صوتی جلسه",
          "مدیریت همزمان تا ۵ عضو تیم و بانک نمونه کار مشترک",
          "پیشنهاد ساختار Milestone و قراردادهای Retainer",
        ],
      },
    ],
  },
  {
    slug: "freelancer",
    platform: "Freelancer",
    nameFa: "ایجنت بید هوشمند فریلنسر",
    shortTitle: "Veloa for Freelancer",
    tagline: "سرعت عمل ثانیه‌ای در ارسال پیشنهاد (Bid)، قیمت‌گذاری برنده و مدیریت Milestone",
    description:
      "در Freelancer.com سرعت و دقت پیشنهاد اول تعیین‌کننده است. ایجنت ولوآ پروژه را در لحظه تحلیل می‌کند، بودجه بهینه را می‌سنجد و پیشنهاد شفاف و غیرتکراری برای شما آماده می‌کند تا با تایید خودتان ارسال شود.",
    status: "upcoming",
    statusLabel: "به‌زودی • فاز بعدی",
    image: "/images/agents/agent-freelancer.jpg",
    accentHex: "#38bdf8",
    accentGlow: "from-sky-500/30 via-indigo-500/15 to-transparent",
    badgeClass: "border-purple-400/35 bg-purple-500/15 text-purple-200",
    appHref: "/contact?agent=freelancer",
    productHref: "/agents/freelancer",
    heroMetrics: [
      { label: "زمان آماده‌سازی Bid", value: "۱۵ ثانیه" },
      { label: "تشخیص پروژه‌های پرریسک", value: "خودکار" },
      { label: "تطابق قوانین پلتفرم", value: "۱۰۰٪ ایمن" },
    ],
    capabilities: [
      "تحلیل لحظه‌ای شرح پروژه، بودجه و میانگین قیمت رقبا",
      "نگارش Bid کوتاه، فنی و هدفمند بدون قالب‌های اسپم",
      "پیشنهاد زمان‌بندی تحویل و ساختار امن Milestone Payment",
      "دستیار چت انگلیسی برای مذاکره سریع و جلوگیری از سوءتفاهم",
    ],
    modules: [
      {
        code: "ماژول ۱",
        title: "رادار پروژه‌های کم‌رقابت",
        desc: "شناسایی پروژه‌هایی که بودجه تاییدشده دارند و هنوز پیشنهاد زیادی دریافت نکرده‌اند.",
        metric: "ورود در ۵ دقیقه اول",
      },
      {
        code: "ماژول ۲",
        title: "محاسبه‌گر قیمت برنده",
        desc: "تخمین بازه قیمتی منطقی بر اساس مهارت، زمان اجرا و تاریخچه پرداخت کارفرما.",
        metric: "حاشیه سود پایدار",
      },
      {
        code: "ماژول ۳",
        title: "نویسنده پیشنهاد (Bid) انسانی",
        desc: "پیشنهادهای منحصربه‌فرد با اشاره مستقیم به چالش فنی پروژه برای متمایز شدن از ربات‌ها.",
        metric: "ضد-اسپم",
      },
      {
        code: "ماژول ۴",
        title: "مدیریت Milestone و تحویل پروژه",
        desc: "شکستن پروژه به فازهای شفاف، پیام‌های گزارش پیشرفت و درخواست ریویوی ۵ ستاره.",
        metric: "نمره ۴.۹+",
      },
    ],
    pricingTiers: [
      {
        id: "fl-starter",
        name: "پکیج شروع فریلنسر",
        badge: "تک‌خرید",
        subtitle: "بازطراحی پروفایل، مهارت‌ها و ۳ نمونه کار کلیدی",
        monthlyPrice: "۱۸۰,۰۰۰",
        yearlyPrice: "۱۸۰,۰۰۰",
        unitMonthly: "تومان (یک‌بار)",
        unitYearly: "تومان (یک‌بار)",
        ctaLabel: "اطلاع‌رسانی زمان انتشار",
        ctaHref: "/contact?agent=freelancer",
        features: [
          "بهینه‌سازی بیوگرافی و لیست مهارت‌ها",
          "قالب‌های حرفه‌ای ارائه نمونه کار و شرح تجربه",
          "چک‌لیست احراز هویت و حفظ امنیت حساب",
        ],
      },
      {
        id: "fl-pro",
        name: "بسته بید هوشمند ماهانه",
        badge: "پیشنهاد ولوآ",
        subtitle: "رادار پروژه، نویسنده Bid سریع و دستیار چت مذاکره",
        monthlyPrice: "۳۶۰,۰۰۰",
        yearlyPrice: "۲۸۸,۰۰۰",
        unitMonthly: "تومان / ماهانه",
        unitYearly: "تومان / ماهانه (۲۰٪ تخفیف سالانه)",
        highlighted: true,
        ctaLabel: "ثبت‌نام لیست انتظار",
        ctaHref: "/contact?agent=freelancer",
        features: [
          "۳۰۰ پیشنهاد هوشمند ماهانه با تایید انسانی",
          "آلارم تلگرام برای پروژه‌های جدید با فیلتر مهارت",
          "محاسبه‌گر هوشمند Milestone و زمان‌بندی تحویل",
          "دستیار چت دوزبانه برای مذاکره حرفه‌ای با کارفرما",
        ],
      },
      {
        id: "fl-team",
        name: "بسته حرفه‌ای و پیگیری",
        badge: "ویژه فریلنسرهای تمام‌وقت",
        subtitle: "حجم بالای Bid + مدیریت همزمان ده‌ها مشتری و پروژه",
        monthlyPrice: "۶۲۰,۰۰۰",
        yearlyPrice: "۴۹۶,۰۰۰",
        unitMonthly: "تومان / ماهانه",
        unitYearly: "تومان / ماهانه",
        ctaLabel: "ثبت درخواست سازمانی",
        ctaHref: "/contact?agent=freelancer-pro",
        features: [
          "سهمیه بالا برای پیشنهادها و تحلیل پیشرفته رقبا",
          "حافظه معنایی پروژه‌ها و مشتریان قبلی",
          "گزارش‌ساز خودکار پیشرفت پروژه برای کارفرما",
        ],
      },
    ],
  },
  {
    slug: "fiverr",
    platform: "Fiverr",
    nameFa: "ایجنت استودیو گیگ فایور",
    shortTitle: "Veloa for Fiverr",
    tagline: "سئوی دقیق Gig، طراحی پکیج سه‌سطحی پول‌ساز و پاسخگویی سریع برای رتبه اول جستجو",
    description:
      "در Fiverr فروش به سئوی Gig، کاور چشم‌گیر، ساختار بسته‌های Basic/Standard/Premium و زمان پاسخگویی زیر یک ساعت وابسته است. ایجنت فایور ولوآ تمام ویترین خدمات شما را به یک ماشین فروش پایدار تبدیل می‌کند.",
    status: "upcoming",
    statusLabel: "در نقشه راه • پیش‌ثبت‌نام",
    image: "/images/agents/agent-fiverr.svg",
    accentHex: "#e879f9",
    accentGlow: "from-fuchsia-500/30 via-emerald-500/15 to-transparent",
    badgeClass: "border-fuchsia-400/35 bg-fuchsia-500/15 text-fuchsia-200",
    appHref: "/contact?agent=fiverr",
    productHref: "/agents/fiverr",
    heroMetrics: [
      { label: "رشد ایمپرشن Gig", value: "۲.۸ برابر" },
      { label: "زمان پاسخگویی", value: "< ۱۵ دقیقه" },
      { label: "طراحی پکیج ۳ سطحی", value: "خودکار" },
    ],
    capabilities: [
      "کشف کلمات کلیدی پرتقاضا و کم‌رقابت برای تگ‌ها و تیتر Gig",
      "ساخت ساختار قیمت‌گذاری Basic / Standard / Premium با بیشترین میانگین سبد",
      "پاسخگویی ایمن به پیام خریداران و تبدیل سوال به Custom Offer",
      "تحلیل نرخ کلیک (CTR) و پیشنهاد متن کاور و سوالات متداول (FAQ)",
    ],
    modules: [
      {
        code: "ماژول ۱",
        title: "استودیو سئو و کپی‌رایتینگ Gig",
        desc: "تولید تیتر دقیق، ۵ تگ طلایی، توضیحات فروش‌محور و FAQهایی که تردید خریدار را برطرف می‌کند.",
        metric: "صفحه اول جستجو",
      },
      {
        code: "ماژول ۲",
        title: "معماری بسته‌های ۳ سطحی و Upsell",
        desc: "چیدمان هوشمند خدمات در سه پلن به همراه Gig Extras برای افزایش میانگین ارزش هر سفارش.",
        metric: "رشد AOV تا ۴۵٪",
      },
      {
        code: "ماژول ۳",
        title: "دستیار Inbox و Custom Offer",
        desc: "پیشنهاد پاسخ سریع برای حفظ نرخ پاسخگویی ۱۰۰٪ و ساخت پیشنهاد سفارشی متناسب با نیاز مشتری.",
        metric: "Response Rate 100%",
      },
      {
        code: "ماژول ۴",
        title: "محافظ امتیاز و تحویل بدون بازنگری",
        desc: "چک‌لیست تحویل شفاف، پیام تحویل حرفه‌ای و پیگیری استاندارد برای حفظ نشان Level 2 و Top Rated.",
        metric: "حفظ امتیاز ۵.۰",
      },
    ],
    pricingTiers: [
      {
        id: "fv-starter",
        name: "پکیج ساخت و سئوی Gig",
        badge: "تک‌خرید",
        subtitle: "طراحی کامل تا ۳ گیگ فروش‌محور همراه با ساختار پکیج‌ها",
        monthlyPrice: "۲۲۰,۰۰۰",
        yearlyPrice: "۲۲۰,۰۰۰",
        unitMonthly: "تومان (یک‌بار)",
        unitYearly: "تومان (یک‌بار)",
        ctaLabel: "ثبت‌نام پیش‌انتشار",
        ctaHref: "/contact?agent=fiverr",
        features: [
          "تحقیق کلمات کلیدی و ۵ تگ بهینه برای هر Gig",
          "توضیحات کامل، FAQ و متن پیشنهادی کاور",
          "چیدمان هوشمند ۳ بسته Basic / Standard / Premium",
        ],
      },
      {
        id: "fv-growth",
        name: "بسته رشد فروشنده فایور",
        badge: "پیشنهاد ولوآ",
        subtitle: "دستیار Inbox، ساخت Custom Offer و بهینه‌سازی مداوم CTR",
        monthlyPrice: "۳۹۰,۰۰۰",
        yearlyPrice: "۳۱۲,۰۰۰",
        unitMonthly: "تومان / ماهانه",
        unitYearly: "تومان / ماهانه (۲۰٪ تخفیف سالانه)",
        highlighted: true,
        ctaLabel: "عضویت در لیست انتظار",
        ctaHref: "/contact?agent=fiverr",
        features: [
          "آلارم فوری تلگرام برای پیام مشتریان جدید",
          "پیشنهاد پاسخ ایمن و تبدیل گفتگو به Custom Offer",
          "بهینه‌سازی مستمر تگ‌ها و تیتر بر اساس عملکرد Gig",
          "سپر جلوگیری از لغو سفارش و تخطی از قوانین Fiverr",
        ],
      },
      {
        id: "fv-studio",
        name: "بسته استودیو و چند اکانتی",
        badge: "ویژه فروشندگان Pro",
        subtitle: "پشتیبانی تا ۱۰ گیگ فعال و تحلیل پیشرفته رقبا",
        monthlyPrice: "۶۸۰,۰۰۰",
        yearlyPrice: "۵۴۴,۰۰۰",
        unitMonthly: "تومان / ماهانه",
        unitYearly: "تومان / ماهانه",
        ctaLabel: "درخواست دسترسی ویژه",
        ctaHref: "/contact?agent=fiverr-pro",
        features: [
          "مدیریت تا ۱۰ Gig همزمان با تست A/B متن و قیمت",
          "حافظه مشتریان تکرارشونده برای فروش مجدد (Repeat Buyers)",
          "پشتیبانی اختصاصی تیم محصول ولوآ",
        ],
      },
    ],
  },
];

export function getAgentBySlug(slug: string): VeloaAgentProduct | undefined {
  return VELOA_AGENTS.find((a) => a.slug === slug);
}

export interface CircularShowcaseItem {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  quote: string;
  image: string;
  href: string;
  cta: string;
  stats: string;
}

export const CIRCULAR_AGENT_SHOWCASE: CircularShowcaseItem[] = [
  {
    id: "showcase-preply",
    badge: "ایجنت فعال • Preply",
    title: "ایجنت تدریس و کلاس زنده پریپلی",
    subtitle: "از ساخت پروفایل ضد-رد تا نشان Super Tutor",
    quote:
      "تمام چرخه کاری یک مدرس آنلاین را یکپارچه می‌کند: قیمت‌گذاری هوشمند ریجن، بیوگرافی استاندارد، سپر قوانین چت، نقشه تبدیل جلسه Trial و همیار صوتی زنده سر کلاس بدون ذخیره صدا.",
    image: "/images/agents/agent-preply.jpg",
    href: "/agents/preply",
    cta: "مشاهده صفحه ایجنت پریپلی",
    stats: "۴ ماژول فعال • همیار زنده Whisper",
  },
  {
    id: "showcase-upwork",
    badge: "به‌زودی • Upwork",
    title: "ایجنت پروپوزال و شکار پروژه آپ‌ورک",
    subtitle: "متوقف کردن هدررفت Connects و افزایش نرخ مصاحبه",
    quote:
      "قبل از ارسال هر پیشنهاد، تاریخچه پرداخت و نرخ استخدام کارفرما را می‌سنجد و در ۲۵ ثانیه یک پروپوزال انسانی، متمایز و متناسب با نمونه کارهای شما می‌نویسد تا نرخ پاسخ ۳ برابر شود.",
    image: "/images/agents/agent-upwork.jpg",
    href: "/agents/upwork",
    cta: "بررسی ایجنت آپ‌ورک",
    stats: "فیلتر هوشمند کارفرما • صرفه‌جویی ۶۰٪ Connects",
  },
  {
    id: "showcase-freelancer",
    badge: "در نقشه راه • Freelancer",
    title: "ایجنت بید سریع و مدیریت Milestone",
    subtitle: "پیشنهاد اول، قیمت دقیق و قرارداد ایمن",
    quote:
      "به محض انتشار پروژه مناسب مهارت شما آلارم می‌فرستد، میانگین قیمت رقبا را تحلیل می‌کند و پیشنهاد دقیق همراه با ساختار پرداخت مرحله‌ای آماده می‌کند تا با تایید خودتان ثبت شود.",
    image: "/images/agents/agent-freelancer.jpg",
    href: "/agents/freelancer",
    cta: "بررسی ایجنت فریلنسر",
    stats: "آماده‌سازی Bid در ۱۵ ثانیه • ضد-اسپم",
  },
  {
    id: "showcase-fiverr",
    badge: "در نقشه راه • Fiverr",
    title: "ایجنت استودیو سئو و فروش گیگ فایور",
    subtitle: "ویترین حرفه‌ای، پکیج سه‌سطحی و Inbox برق‌آسا",
    quote:
      "کلمات کلیدی کم‌رقابت، توضیحات فروش‌محور و ساختار سه پلن Basic/Standard/Premium را برای شما می‌چیند و در صندوق پیام کمک می‌کند هر سوال خریدار به Custom Offer تبدیل شود.",
    image: "/images/agents/agent-fiverr.svg",
    href: "/agents/fiverr",
    cta: "بررسی ایجنت فایور",
    stats: "سئوی Gig • نرخ پاسخگویی ۱۰۰٪",
  },
];

export interface TextTestimonial {
  id: number;
  quote: string;
  author: string;
  role: string;
  platform: "Preply" | "Upwork" | "Freelancer" | "Fiverr";
  metric: string;
}

export const STAGGER_TESTIMONIALS: TextTestimonial[] = [
  {
    id: 1,
    quote:
      "پروفایل آلمانی من دو بار رد شده بود. با ایجنت پریپلی ولوآ نمره پروفایلم از ۴۶ به ۹۱ رسید، ظرف ۴۸ ساعت تایید شد و هفته اول ۳ جلسه آزمایشی گرفتم.",
    author: "سارا محمدی",
    role: "مدرس زبان آلمانی • Preply",
    platform: "Preply",
    metric: "تایید در ۴۸ ساعت",
  },
  {
    id: 2,
    quote:
      "بهترین ویژگی ولوآ این است که هیچ ربات خطرناکی به اکانت وصل نمی‌کند. سپر قوانین چت دقیقاً لحظه‌ای که داشتم اشتباهی لینک نمونه کار می‌فرستادم جلوی مسدودی را گرفت.",
    author: "امیرحسین رضایی",
    role: "مدرس آیلتس و مکالمه • Preply",
    platform: "Preply",
    metric: "نشان Super Tutor",
  },
  {
    id: 3,
    quote:
      "همیار صوتی زنده سر کلاس شبیه یک دستیار نامرئی است؛ بدون اینکه صدا را ذخیره کند، اشتباه‌های تکراری شاگرد را گوشه تصویر نشان می‌دهد و آخر کلاس تکلیف آماده است.",
    author: "نیلوفر کریمی",
    role: "مدرس زبان فرانسوی • Preply",
    platform: "Preply",
    metric: "نرخ تبدیل Trial ۶۸٪",
  },
  {
    id: 4,
    quote:
      "در نسخه آزمایشی ایجنت آپ‌ورک، فیلتر کیفیت کارفرما باعث شد دیگر Connectsهایم را روی آگهی‌های بی‌نتیجه نسوزانم و با نصف ارسال قبلی دو قرارداد ساعتی بستم.",
    author: "پویا نادری",
    role: "توسعه‌دهنده فرانت‌اند • Upwork",
    platform: "Upwork",
    metric: "کاهش ۵۵٪ هزینه Connects",
  },
  {
    id: 5,
    quote:
      "مدل قیمت‌گذاری ماژولار ولوآ فوق‌العاده منصفانه است؛ اول فقط پکیج ساخت پروفایل را گرفتم و وقتی شاگردهایم شروع شدند رفتم سراغ بسته رشد ماهانه و تلگرام.",
    author: "مهدی شریفی",
    role: "مدرس زبان انگلیسی تجاری • Preply",
    platform: "Preply",
    metric: "درآمد ساعتی ۲.۲ برابر",
  },
  {
    id: 6,
    quote:
      "ایده داشتن یک اکوسیستم واحد برای کل کارهای بین‌المللی عالی است. الان از ایجنت پریپلی استفاده می‌کنم و بی‌صبرانه منتظر باز شدن ایجنت فایور برای فروش خدمات طراحی هستم.",
    author: "الناز موسوی",
    role: "طراح محصول و مدرس • Fiverr / Preply",
    platform: "Fiverr",
    metric: "عضو نسخه زودهنگام",
  },
];

export interface BlogArticle {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  readTime: string;
  date: string;
  platformTag: string;
  accent: string;
  highlights: string[];
  body: string[];
}

export const VELOA_BLOG_ARTICLES: BlogArticle[] = [
  {
    slug: "human-in-the-loop-ai-agents-freelancing",
    title: "چرا ایجنت‌های Human-in-the-Loop تنها راه ایمن رشد در پلتفرم‌های دلاری هستند؟",
    excerpt:
      "تفاوت حیاتی بین ربات‌های خودکار پرخطر (که باعث ساسپند دائمی اکانت در Upwork و Preply می‌شوند) با ایجنت‌های همیار تاییدمحور ولوآ.",
    category: "امنیت و معماری ایجنت",
    readTime: "۵ دقیقه مطالعه",
    date: "۱۴ آذر ۱۴۰۵",
    platformTag: "عمومی • همه پلتفرم‌ها",
    accent: "from-purple-500/25 to-fuchsia-500/10",
    highlights: [
      "الگوریتم‌های تشخیص ربات در Preply، Upwork و Fiverr چطور رفتار خودکار را شکار می‌کنند؟",
      "چرا ارسال با کلیک انسانی و سپر قوانین (Policy Guardrail) ریسک مسدودی را به صفر نزدیک می‌کند؟",
      "معماری Zero Audio Storage در همیارهای زنده صوتی چگونه حریم خصوصی جلسه را تضمین می‌کند؟",
    ],
    body: [
      "بسیاری از ابزارهای هوش مصنوعی با وعده «ارسال خودکار صدها پیام و پروپوزال در خواب» وارد بازار می‌شوند؛ اما در عمل پلتفرم‌های بین‌المللی مثل Upwork، Preply و Fiverr کوچک‌ترین رفتار اسکریپتی یا کلیک غیرانسانی را ظرف چند روز شناسایی و حساب کاربری را برای همیشه مسدود می‌کنند.",
      "در ولوآ تمام ایجنت‌ها بر پایه اصل Human-in-the-Loop طراحی شده‌اند. این یعنی هوش مصنوعی کارهای سنگین تحلیلی، تحقیق رقبا، پیش‌نویس پاسخ و بررسی خط قرمزهای قوانین را در چند ثانیه انجام می‌دهد، اما تصمیم و دکمه ارسال نهایی همیشه در دست خود شماست.",
      "علاوه بر این، لایه سپر قوانین (Policy Guardrail) پیش از ارسال هر پیام، وجود شماره تماس، ایمیل، آیدی تلگرام یا لینک‌های ممنوعه پیش از پرداخت را بررسی می‌کند تا هیچ اشتباه سهوی باعث از دست رفتن سابقه و ریویوهای شما نشود.",
    ],
  },
  {
    slug: "preply-zero-to-super-tutor-playbook",
    title: "نقشه راه ۰ تا ۱۰۰ رسیدن به نشان Super Tutor در پریپلی بدون ریویو اولیه",
    excerpt:
      "چگونه با قیمت‌گذاری پلکانی بر اساس ریجن، ویدیوی ۶۰ ثانیه‌ای استاندارد و پیگیری ۲۴ ساعته بعد از Trial نرخ تبدیل را از ۵۰٪ عبور دهید.",
    category: "راهنمای Preply",
    readTime: "۷ دقیقه مطالعه",
    date: "۱۲ آذر ۱۴۰۵",
    platformTag: "Preply",
    accent: "from-violet-500/25 to-indigo-500/10",
    highlights: [
      "۹ شاخص ۹۰ روزه نشان Super Tutor که الگوریتم Preply هر روز ارزیابی می‌کند",
      "چرا شروع با قیمت بیش‌ازحد پایین یا بیش‌ازحد بالا هر دو باعث افت نمایش پروفایل می‌شوند؟",
      "ساختار دقیق جلسه آزمایشی ۲۵ و ۵۰ دقیقه‌ای برای قانع کردن شاگرد به خرید اشتراک",
    ],
    body: [
      "بیشتر مدرسان تازه‌وارد تصور می‌کنند تایید شدن پروفایل در Preply پایان ماجراست؛ در حالی که الگوریتم رتبه‌بندی پریپلی در ۲۸ روز اول به شدت به سرعت پاسخگویی به پیام‌ها، نرخ تبدیل جلسه آزمایشی (Trial Conversion) و حضور به‌موقع سر کلاس حساس است.",
      "استفاده از نردبان قیمت سه‌مرحله‌ای باعث می‌شود در گام اول سریع‌تر به ۳ تا ۵ ریویوی پنج‌ستاره برسید و سپس بدون افت تقاضا، نرخ ساعتی خود را پله‌به‌پله به میانگین بالای ریجن برسانید.",
      "ارسال یک برنامه مطالعاتی شخصی‌سازی‌شده ظرف ۲۴ ساعت پس از جلسه آزمایشی، مهم‌ترین اهرمی است که نرخ تبدیل شاگردان مردد را از زیر ۳۰ درصد به بالای ۵۵ درصد می‌رساند.",
    ],
  },
  {
    slug: "upwork-connects-proposal-strategy-2026",
    title: "استراتژی هوشمند مصرف Connects و نوشتن پروپوزال برنده در Upwork",
    excerpt:
      "چطور در ۱۰ ثانیه آگهی‌های وقت‌تلف‌کن را فیلتر کنید و ۲ خط اول پروپوزال را طوری بنویسید که کارفرما مجبور به باز کردن آن شود.",
    category: "فریلنسری بین‌المللی",
    readTime: "۶ دقیقه مطالعه",
    date: "۹ آذر ۱۴۰۵",
    platformTag: "Upwork",
    accent: "from-emerald-500/25 to-teal-500/10",
    highlights: [
      "۴ سیگنال طلایی کارفرمای واقعی پیش از صرف کردن حتی یک Connect",
      "فرمول هوک دوخطی برای متمایز شدن از ده‌ها پروپوزال تکراری ChatGPT",
      "چه زمانی بوست کردن پروپوزال سودآور است و چه زمانی پول دور ریختن؟",
    ],
    body: [
      "در Upwork کارفرما در نمای اولیه لیست پیشنهادها تنها حدود ۲۰۰ کاراکتر اول پروپوزال شما را می‌بیند. اگر این دو خط با جملات کلیشه‌ای مثل «Dear Hiring Manager, I am very excited...» پر شود، عملاً شانس دیده شدن را از دست داده‌اید.",
      "پروپوزال‌های برنده مستقیماً در جمله اول به یک جزئیات واقعی از مشکل کارفرما اشاره می‌کنند، یک راهکار کوتاه ارائه می‌دهند و در انتها یک سوال هوشمندانه می‌پرسند که شروع گفتگو را ساده کند.",
      "ایجنت Upwork ولوآ دقیقاً همین تحلیل کارفرما + نگارش هوک اختصاصی را روی پورتفولیوی واقعی خودتان اجرا می‌کند تا هم مصرف Connects کاهش یابد و هم نرخ دعوت به مصاحبه چند برابر شود.",
    ],
  },
  {
    slug: "fiverr-gig-seo-and-3-tier-pricing",
    title: "معماری بسته‌های سه‌سطحی در Fiverr و افزایش ۴۵ درصدی میانگین هر سفارش",
    excerpt:
      "اصول سئوی عنوان و ۵ تگ طلایی Gig، به همراه تکنیک لنگر قیمتی برای هدایت خریداران به پکیج Standard و Premium.",
    category: "رشد فروش و سئو",
    readTime: "۵ دقیقه مطالعه",
    date: "۵ آذر ۱۴۰۵",
    platformTag: "Fiverr",
    accent: "from-fuchsia-500/25 to-purple-500/10",
    highlights: [
      "چرا تفاوت قیمت منطقی بین بسته Standard و Premium فروش شما را دو برابر می‌کند؟",
      "تأثیر نرخ پاسخگویی زیر یک ساعت بر رتبه نمایش Gig در صفحه اول",
      "چگونه سوالات متداول (FAQ) را به ابزار رفع تردید خریدار تبدیل کنیم؟",
    ],
    body: [
      "فروش در Fiverr شبیه چیدمان یک ویترین فروشگاه مدرن است. خریدار ظرف ۵ ثانیه کاور، تیتر، قیمت شروع و امتیاز شما را با ۱۰ رقیب دیگر مقایسه می‌کند.",
      "وقتی سه بسته Basic، Standard و Premium با تفکیک ارزش شفاف طراحی شوند، بخش بزرگی از خریداران به‌جای ارزان‌ترین گزینه، بسته میانی یا کامل را انتخاب می‌کنند که حاشیه سود بسیار بالاتری دارد.",
      "ترکیب سئوی دقیق کلمات کلیدی با پاسخگویی سریع و ارسال Custom Offer حرفه‌ای، مسیر رسیدن به نشان Level 2 و Top Rated Seller را به‌شکل چشمگیری کوتاه می‌کند.",
    ],
  },
];
