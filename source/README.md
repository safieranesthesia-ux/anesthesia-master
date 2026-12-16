# source/ — مجلد مصدر التطبيق / App source bundle

<div dir="rtl">

ضع هنا ملف التطبيق الأصلي **`master-anesthesia-pro.html`** (ملف HTML واحد يحتوي التطبيق الكامل).
الـ Workflow سيكتشفه تلقائياً (`source/*.html`)، يحقن فيه طبقة PWA، وينشر النسخة القابلة للتثبيت أوف لاين.

بدائل:

- بدل الرفع هنا، عيّن متغير المستودع `SOURCE_HTML_URL` ليشير إلى رابط تحميل الملف (Settings ← Secrets and variables ← Actions ← Variables).
- للبناء المحلي: `python scripts/build_pwa.py source/master-anesthesia-pro.html index.html`

</div>

---

**English:** Drop the original single-file app (`master-anesthesia-pro.html`) here. The deploy
workflow auto-detects `source/*.html`, injects the PWA layer, and publishes the installable
offline edition. Alternatively set the `SOURCE_HTML_URL` repository variable, or build locally
with `python scripts/build_pwa.py source/master-anesthesia-pro.html index.html`.
