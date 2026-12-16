# Contributing — المساهمة في المشروع

<div dir="rtl">

شكراً لاهتمامك بتطوير «أنستيزيا ماستر برو — PWA»! هذا المشروع مفتوح المصدر وهدفه مرجع تعليمي عالمي الجودة لطلاب وممارسو التخدير.

## قواعد ذهبية

1. **الدقة الطبية أولاً**: أي تعديل على المحتوى الطبي (جرعات، بروتوكولات، معايير) يجب أن يستند إلى مرجع رسمي حديث (ASAHQ, ASRA, MHAUS, DAS, ESAIC, WHO…) مع ذكر المرجع في وصف الـ Pull Request.
2. **لا بيانات مرضى**: ممنوع إرفاق أي بيانات حقيقية لمرضى في القضايا أو طلبات الدمج.
3. **اختبر محلياً قبل الـ PR**:
   ```bash
   python3 -m http.server 8080   # ثم افتح http://localhost:8080
   ```
   تحقق من تبويب Application ← Service Workers في أدوات المطور، وجرّب وضع Offline ثم أعد التحميل.

## ماذا يمكنني أن أساهم به؟

- تحديثات المحتوى الطبي (الأدوية، الجرعات، بروتوكولات الأزمة — MANES01-12).
- أسئلة جديدة للاختبار الذكي أو محطات OSCE.
- تحسينات PWA في `pwa.js` (مثلاً: Periodic Background Sync، Badges ذكية للمراجعات المستحقة).
- ترجمات الواجهة (en / fr / zh / ru) وفق ملف التعريب المخطط له.
- إصلاح الأخطاء وتحسين الأداء.

## هيكل الكود

| الملف | الدور |
|---|---|
| `index.html` | التطبيق الكامل (React 19 مضمّن داخلياً) — عدّله بحذر شديد فهو ملف مضغوط |
| `pwa.js` | طبقة تحسينات PWA المستقلة (تثبيت، تحديثات، Wake Lock، نسخ احتياطي…) |
| `sw.js` | استراتيجية التخزين أوف لاين (network-first للتنقلات، SWR للأصول) |
| `manifest.json` | هوية التطبيق والاختصارات والأيقونات |

## خطوات الـ Pull Request

1. Fork ← أنشئ فرعاً وصفياً (`feat/osce-cardiology-stations`).
2. تأكد أن التطبيق يعمل أوف لاين بعد تعديلك (أفرغ الكاش ثم جرّب).
3. ارفع الـ PR مع وصف واضح + المراجع الطبية إن وجدت.

</div>

---

**English TL;DR:** Medical content changes must cite current official guidelines. Never include real patient data. Test offline mode locally before PRs. The app is a single self-contained `index.html` (edit carefully), with a standalone PWA layer in `pwa.js` and caching policy in `sw.js`.
