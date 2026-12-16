# Anesthesia Master Pro — PWA (Offline-First, Open-Source)

<div dir="rtl">

## نسخة تطبيق ويب متكاملة — تعمل أوف لاين 100% وقابلة للتثبيت كتطبيق أصلي

هذه **نسخة مستقلة** من تطبيق «أنستيزيا ماستر برو» مبنية كتطبيق ويب تقدمي (PWA) بمعمارية **Offline-First**: التطبيق كامل (الحاسبة الطارئة، الاختبار الذكي، الأدوية، المحاكاة، OSCE، مدرب المهارات، تخطيط القلب، الأشعة، المساعد الذكي…) يعمل **دون أي اتصال بالإنترنت**، وبياناتك تُحفظ محلياً على جهازك، ولا يوجد أي خادم أو تتبع.

> الإصدار الأول (master-anesthesia-pro.html) يبقى كما هو تماماً — هذه نسخة منفصلة بجناح PWA كامل.

### لماذا هذه النسخة عبقرية؟

| الميزة | الوصف |
|---|---|
| **يعمل أوف لاين كلياً** | Service Worker يخزّن التطبيق كاملاً مسبقاً — افتحه مرة واحدة، ثم اعمل بلا إنترنت للأبد |
| **قابل للتثبيت** | زر تثبيت ذكي على أندرويد/ويندوز/ماك، وتعليمات مخصصة لآيفون — يصبح تطبيقاً بشعار خاص وشاشة مستقلة |
| **اختصارات سريعة** | ضغطة مطولة على أيقونة التطبيق ← الحاسبة الطارئة / الاختبار الذكي / الأدوية / المساعد الذكي مباشرة |
| **روابط مباشرة Deep Links** | `?tab=calc`، `?tab=quiz`، `?tab=drugs`… شارك رابطاً يفتح أي قسم مباشرة |
| **تنبيه التحديث الذكي** | عند توفر نسخة جديدة يظهر تنبيه أنيق «تحديث الآن» — دون مقاطعة عملك |
| **مؤشر العمل دون اتصال** | شريط ذهبي عند انقطاع النت يطمئنك أن كل شيء يعمل |
| **إبقاء الشاشة مضاءة** | Wake Lock — خلال الحاسبة الطارئة أو الفحص OSCE الشاشة لا تنام |
| **نسخ احتياطي/استعادة** | صدّر كل تقدمك (XP، السجلات، المحادثات، البطاقات) في ملف JSON واستعده على أي جهاز |
| **حماية البيانات** | `navigator.storage.persist()` — المتصفح لا يحذف بياناتك تلقائياً أبداً |
| **اهتزاز تفاعلي** | تغذية راجعة لمسية خفيفة عند كل نقر (قابلة للإيقاف من قائمة الأدوات) |
| **مشاركة فورية** | Web Share API — شارك التطبيق مع زملائك من أي تطبيق |
| **صفر تتبع** | لا تحليلات، لا خوادم، لا كوكيز طرف ثالث — خصوصية مطلقة |

### التشغيل السريع

```bash
# أي خادم ثابت يكفي:
python3 -m http.server 8080
# ثم افتح http://localhost:8080
```

للحصول على ميزات PWA الكاملة (التثبيت + الأوف لاين) افتح التطبيق عبر `https://` أو `localhost` مرة واحدة، وسيُخزَّن للعمل أوف لاين بعدها.

### الروابط المباشرة للأقسام

`?tab=home` الرئيسية • `?tab=quiz` الاختبار الذكي • `?tab=sim` المحاكاة • `?tab=plan` الخطة • `?tab=drugs` الأدوية • `?tab=calc` الحاسبة • `?tab=lib` المكتبة • `?tab=manes` منهج الرازي • `?tab=osce` OSCE • `?tab=skills` مدرب المهارات • `?tab=ecg` تخطيط القلب • `?tab=cxr` أشعة الصدر • `?tab=dx` التشخيص والتفريق • `?tab=cards` بطاقات الأدوية • `?tab=photo` تحليل الصور • `?tab=chat` المساعد الذكي • `?tab=admin` لوحة التحكم • `?tab=bak` النسخ الاحتياطي • `?tab=about` حول ومراجع

### النشر (اختر الأسهل لك)

1. **GitHub Pages — مؤتمت بالكامل**:
   - فعّل Pages من إعدادات المستودع: Settings ← Pages ← Source: **GitHub Actions**.
   - ضع ملف التطبيق الأصلي `master-anesthesia-pro.html` داخل مجلد `source/` (من واجهة GitHub: Add file ← Upload files)، أو عيّن متغير المستودع `SOURCE_HTML_URL`. وإن لم يتوفر أي منهما جرّب الـ Workflow رابط بوتستراب مدمجاً تلقائياً.
   - الـ Workflow يولّد الأيقونات PNG، يبني `index.html` بحقن طبقة PWA، **يحفظ الملفات المولَّدة في المستودع نفسه**، وينشر الموقع — وإن غاب المصدر ينشر صفحة إعداد ذكية تشرح الخطوة المتبقية.
2. **Netlify / Vercel / Cloudflare Pages**: اسحب المجلد كما هو (يحتوي `index.html` جاهزاً) — لا بناء ولا إعدادات.
3. **سيرفر جامعتك**: انسخ الملفات إلى أي مجلد يخدمه nginx/apache.
4. **البناء المحلي**: `python scripts/build_pwa.py /path/to/master-anesthesia-pro.html index.html`

### الأمان والخصوصية

- كل البيانات (التقدم، السجلات، المحادثات، إعدادات لوحة التحكم) محفوظة **محلياً فقط** في متصفحك.
- **غيّر بيانات دخول لوحة التحكم** (البريد وكلمة المرور الافتراضية) قبل أي نشر عام — من تبويب «لوحة التحكم».
- لا يتم إرسال أي معلومة إلى أي خادم — التطبيق «Offline-First» بمعماريته.

### إخلاء مسؤولية طبي

هذا التطبيق **تعليمي** لطلاب وممارسو التخدير، ولا يغني عن الحكم السريري أو بروتوكولات منشأتك. لا يستخدم للتوجيه العلاجي الفعلي دون مراجعة المصادر الرسمية (ASAHQ، ASRA، MHAUS، DAS، ESAIC…).

</div>

---

## English Summary

A standalone **Offline-First PWA edition** of the Anesthesia Master Pro reference app for anesthesia trainees and professionals. The whole app (emergency calculator, adaptive quiz, drug guide, simulation, OSCE, skills trainer, ECG, CXR, AI assistant) is a single self-contained page pre-cached by a service worker — it runs with zero network, stores everything locally, and ships no servers and no tracking.

**Quick start:** `python3 -m http.server 8080` → open `http://localhost:8080`. For full PWA powers (install + offline), open once over HTTPS or localhost.

**Deep links:** append `?tab=calc|quiz|drugs|chat|osce|ecg|cxr|dx|cards|photo|sim|plan|lib|manes|skills|admin|bak|about|home` to the URL.

**Deploy:** the included GitHub Actions workflow generates the PNG icons, builds `index.html` (PWA layer injected), commits the generated artifacts back to the repo and deploys — drop your app HTML into `source/`, set a `SOURCE_HTML_URL` repository variable, or rely on the built-in bootstrap URL. Enable Pages first (Settings → Pages → Source: GitHub Actions); until then a branded setup page is served. Or host the complete folder on any static host — no build step needed.

**Build from source:** `python scripts/build_pwa.py source/master-anesthesia-pro.html index.html` — verifies and injects the deep-link hook + PWA head into the app bundle. Icons are regenerated by `scripts/make_icons.py` (also run automatically in CI).

**Security:** all data stays in the browser's local storage. Change the default admin-panel credentials before publishing publicly.

**Disclaimer:** educational use only — not a substitute for clinical judgment or institutional protocols.

**License:** BSD 2-Clause — see [LICENSE](LICENSE). Contributions welcome, see [CONTRIBUTING.md](CONTRIBUTING.md).

## Project structure

```
├── index.html               # the complete app (React 19 bundled inline) + PWA head — generated
├── pwa.js                   # PWA enhancement layer (install, updates, wake lock, backup…)
├── sw.js                    # service worker — offline-first caching strategy
├── manifest.json            # web app manifest (RTL, Arabic, shortcuts, icons)
├── icons/                   # vector SVG icons in git + PNGs generated by scripts/make_icons.py
├── scripts/                 # build_pwa.py (inject PWA layer) • make_icons.py • setup_page.py
├── source/                  # drop the original app HTML here (GitHub Pages flow)
├── .github/workflows/deploy.yml
├── CONTRIBUTING.md
├── LICENSE
└── README.md
```
