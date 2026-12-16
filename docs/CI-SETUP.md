# تشغيل البناء التلقائي (CI) — الخطوة الأخيرة

<div dir="rtl">

المستودع يحتوي الآن على كل مكونات نسخة **Anesthesia Master PWA v2.0.0** المستقلة.
تبقى خطوة واحدة لإطلاق البناء والنشر التلقائي بالكامل:

## لماذا هذه الخطوة يدوية؟

إضافة ملفات الـ CI (أي ملف تحت `.github/workflows/`) تتطلب صلاحية **Workflows** خاصة
لا يتضمنها رمز النشر المستخدم هنا — لذا يضاف الملف مرة واحدة يدوياً من واجهة GitHub.

## الخطوات (دقيقتان)

1. من الصفحة الرئيسية للمستودع: **Add file ← Create new file**
2. في حقل اسم الملف اكتب المسار كاملاً: `.github/workflows/deploy.yml`
3. انسخ محتوى YAML من الكتلة أدناه (زر النسخ أعلى الكتلة) والصقه في المحرر
4. **Commit changes** — سيعمل البناء تلقائياً ويفعل:
   - توليد أيقونات PNG (512/192/32/maskable/apple-touch) من الكود
   - جلب مصدر التطبيق (من `source/` أو متغير `SOURCE_HTML_URL` أو رابط البوتستراب المدمج)
   - بناء `index.html` بحقن طبقة PWA (تثبيت، أوف لاين، تحديثات، Wake Lock، نسخ احتياطي)
   - **حفظ الملفات المولَّدة في المستودع نفسه** (commit من github-actions[bot])
5. فعّل GitHub Pages: **Settings ← Pages ← Source: GitHub Actions**
   ثم من تبويب **Actions** اختر الـ workflow واضغط **Run workflow** (أو Re-run) لينشر الموقع.

بعد ذلك يصبح التطبيق متاحاً على:
`https://safieranesthesia-ux.github.io/anesthesia-master/`

## محتوى الملف (انسخه كاملاً)

```yaml
name: Build & Deploy PWA

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: write
  pages: write
  id-token: write

concurrency:
  group: pwa-build
  cancel-in-progress: true

jobs:
  build-deploy:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Setup Python
        uses: actions/setup-python@v5
        with:
          python-version: '3.12'

      - name: Generate PNG icons
        run: pip install pillow && python scripts/make_icons.py

      - name: Build PWA index.html
        env:
          SOURCE_HTML_URL: ${{ vars.SOURCE_HTML_URL }}
        run: |
          BOOTSTRAP_URL="https://anesthesia-master-sa6a.zai-ai.site/source/master-anesthesia-pro.html"
          SRC=$(ls source/*.html 2>/dev/null | head -1 || true)
          if [ -z "$SRC" ] && [ -n "$SOURCE_HTML_URL" ]; then
            echo "Fetching app source from SOURCE_HTML_URL"
            mkdir -p source
            curl -fsSL "$SOURCE_HTML_URL" -o source/master-anesthesia-pro.html
            SRC="source/master-anesthesia-pro.html"
          fi
          if [ -z "$SRC" ]; then
            echo "Trying built-in bootstrap source URL..."
            mkdir -p source
            if curl -fsSL "$BOOTSTRAP_URL" -o source/master-anesthesia-pro.html; then
              SRC="source/master-anesthesia-pro.html"
            fi
          fi
          if [ -n "$SRC" ]; then
            echo "Building from $SRC"
            python scripts/build_pwa.py "$SRC" index.html
            echo "SOURCE_AVAILABLE=true" >> "$GITHUB_ENV"
          else
            echo "No app source available yet - deploying branded setup page"
            python scripts/setup_page.py index.html
            echo "SOURCE_AVAILABLE=false" >> "$GITHUB_ENV"
          fi

      - name: Commit generated artifacts
        if: env.SOURCE_AVAILABLE == 'true'
        run: |
          git config user.name "github-actions[bot]"
          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
          git add index.html icons/*.png source/*.html
          if git diff --cached --quiet; then
            echo "Nothing new to commit"
          else
            git commit -m "build: generate index.html, PNG icons and source bundle [skip ci]"
            git push
          fi

      - name: Setup Pages
        uses: actions/configure-pages@v5
        continue-on-error: true

      - name: Upload site artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: '.'
        continue-on-error: true

      - name: Deploy to GitHub Pages
        uses: actions/deploy-pages@v4
        continue-on-error: true
```

## أمن النشر

قبل أي نشر عام: غيّر بيانات دخول لوحة التحكم (البريد وكلمة المرور الافتراضية)
من تبويب «لوحة التحكم» داخل التطبيق.

</div>

---

## English TL;DR

Add the YAML above as `.github/workflows/deploy.yml` (Add file → Create new file), commit,
then enable Pages (Settings → Pages → Source: GitHub Actions) and re-run the workflow.
CI generates the PNG icons, builds `index.html` from the app source, commits the artifacts
back to the repo, and deploys the site. Workflow files need the special **Workflows**
permission, which is why this one file is added manually once.
