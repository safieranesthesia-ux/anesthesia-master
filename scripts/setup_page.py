#!/usr/bin/env python3
"""Write a branded setup page shown while the app source bundle is not yet
available (repo has no source/*.html and no SOURCE_HTML_URL variable).

Usage: python scripts/setup_page.py index.html
"""
import os
import sys

TEMPLATE = """<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Anesthesia Master PWA — خطوة الإعداد الأخيرة</title>
<meta name="theme-color" content="#1F3A93">
<link rel="manifest" href="manifest.json">
<link rel="icon" href="icons/icon.svg" type="image/svg+xml">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{min-height:100vh;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;
background:linear-gradient(180deg,#1F3A93 0%,#0B1E4B 100%);color:#fff;
display:flex;align-items:center;justify-content:center;padding:24px}
.card{max-width:620px;width:100%;background:rgba(255,255,255,.06);border:1.5px solid #D4AF37;
border-radius:20px;padding:34px 30px;backdrop-filter:blur(6px)}
.logo{display:block;width:88px;height:88px;margin:0 auto 18px;border-radius:20px}
h1{font-size:22px;color:#D4AF37;text-align:center;margin-bottom:8px}
p.sub{text-align:center;font-size:13.5px;color:#c9d6f2;line-height:1.9;margin-bottom:22px}
ol{list-style:none;counter-reset:s}
ol li{counter-increment:s;display:flex;gap:12px;align-items:flex-start;background:rgba(11,30,75,.55);
border:1px solid rgba(212,175,55,.4);border-radius:14px;padding:14px 16px;margin-bottom:12px;font-size:14px;line-height:2}
ol li::before{content:counter(s);flex:0 0 28px;height:28px;border-radius:50%;background:#D4AF37;color:#0B1E4B;
font-weight:800;display:flex;align-items:center;justify-content:center;font-size:14px}
code{direction:ltr;display:inline-block;background:#081430;color:#D4AF37;border-radius:6px;
padding:2px 8px;font-size:12.5px;font-family:ui-monospace,Consolas,monospace}
.foot{margin-top:18px;text-align:center;font-size:11px;color:#8fa3c8}
</style>
</head>
<body>
<div class="card">
<img class="logo" src="icons/icon.svg" alt="Anesthesia Master Pro">
<h1>Anesthesia Master Pro — PWA</h1>
<p class="sub">البنية التحتية للتطبيق جاهزة (طبقة PWA + أيقونات + Service Worker).<br>
تبقى خطوة واحدة لإطلاق التطبيق الكامل على هذه الصفحة:</p>
<ol>
<li>أضف ملف التطبيق الأصلي <code>master-anesthesia-pro.html</code> إلى مجلد
<code>source/</code> في المستودع (من GitHub: <b>Add file ← Upload files</b>)،
أو عيّن متغير المستودع <code>SOURCE_HTML_URL</code> ليشير إلى رابط الملف.</li>
<li>سيبني <b>GitHub Actions</b> تلقائياً ملف <code>index.html</code> النهائي
بحقن طبقة PWA (تثبيت، أوف لاين، تحديثات، Wake Lock، نسخ احتياطي).</li>
<li>حدّث هذه الصفحة بعد دقيقة — وسيُستبدل بها التطبيق الكامل القابل للتثبيت.</li>
</ol>
<p class="foot">Offline-First &bull; BSD-2-Clause License &bull; Anesthesia Master Project</p>
</div>
<script>
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
}
</script>
</body>
</html>
"""


def main():
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(
        os.path.dirname(os.path.abspath(__file__)), '..', 'index.html')
    with open(out, 'w', encoding='utf-8') as f:
        f.write(TEMPLATE)
    print(f'SETUP PAGE -> {out}')


if __name__ == '__main__':
    main()
