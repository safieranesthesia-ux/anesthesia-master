/* ============================================================
   Anesthesia Master Pro — PWA Enhancement Layer
   Version: 2.0.0  |  License: BSD-2-Clause
   Offline-First layer: install, updates, offline banner,
   wake lock, backup/restore, share, haptics, deep links.
   Self-contained — no dependencies.
   ============================================================ */
(function () {
  'use strict';
  if (window.__ANESTH_PWA__) return;
  window.__ANESTH_PWA__ = true;

  var VERSION = '2.0.0';
  var K = {
    WAKE: 'pwa_wakelock',
    HAPTIC: 'pwa_haptics',
    INSTALL_HIDE: 'pwa_install_hidden',
    IOS_HINT: 'pwa_ios_hint_shown'
  };

  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  /* ---------------- Styles ---------------- */
  var css = [
    '#pwa-ui,#pwa-ui *{box-sizing:border-box;font-family:inherit;direction:rtl}',
    '.pwa-banner{position:fixed;top:0;left:0;right:0;z-index:2147483000;background:#92400e;color:#fff;',
    'font-size:12.5px;font-weight:600;padding:8px 16px;text-align:center;display:none}',
    '.pwa-banner.show{display:block}',
    '.pwa-fab{position:fixed;bottom:16px;left:14px;z-index:2147483000;display:flex;flex-direction:column;gap:10px}',
    '.pwa-fab button{width:46px;height:46px;border-radius:50%;border:none;cursor:pointer;font-size:20px;line-height:1;',
    'box-shadow:0 4px 16px rgba(0,0,0,.35);transition:transform .15s ease}',
    '.pwa-fab button:active{transform:scale(.9)}',
    '.pwa-fab .p-install{background:linear-gradient(135deg,#1F3A93,#0B1E4B);color:#D4AF37;border:2px solid #D4AF37;display:none}',
    '.pwa-fab .p-install.show{display:block}',
    '.pwa-fab .p-tools{background:#fff;color:#1F3A93;border:2px solid #D4AF37}',
    '.pwa-menu{position:fixed;left:14px;bottom:70px;z-index:2147483000;width:236px;background:#fff;border:1.5px solid #D4AF37;',
    'border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.28);overflow:hidden;display:none}',
    '.pwa-menu.show{display:block}',
    '.pwa-menu header{background:linear-gradient(135deg,#1F3A93,#0B1E4B);color:#D4AF37;font-size:13px;font-weight:700;padding:10px 14px}',
    '.pwa-menu button.mi{display:flex;width:100%;align-items:center;gap:10px;background:#fff;border:none;border-top:1px solid #eef2f8;',
    'padding:11px 14px;font-size:13px;color:#1F3A93;cursor:pointer;text-align:right}',
    '.pwa-menu button.mi:hover{background:#f4f7fd}',
    '.pwa-menu .mi .st{margin-inline-start:auto;font-size:11px;font-weight:700;color:#059669}',
    '.pwa-menu .mi .st.off{color:#92400e}',
    '.pwa-menu .foot{padding:8px 14px;background:#f4f7fd;font-size:10.5px;color:#64748b;direction:ltr;text-align:center}',
    '.pwa-toast{position:fixed;bottom:20px;left:50%;transform:translateX(-50%);z-index:2147483000;max-width:88vw;background:#0B1E4B;',
    'color:#fff;border:1.5px solid #D4AF37;border-radius:14px;padding:12px 16px;font-size:13px;display:none;box-shadow:0 8px 24px rgba(0,0,0,.35)}',
    '.pwa-toast.show{display:flex;align-items:center;gap:12px}',
    '.pwa-toast .tbtn{background:#D4AF37;color:#0B1E4B;border:none;border-radius:9px;padding:7px 14px;font-size:12.5px;font-weight:700;cursor:pointer;white-space:nowrap}',
    '.pwa-toast .tx{background:transparent;color:#cbd5e1;border:none;font-size:16px;cursor:pointer;padding:0 2px}',
    '@media (prefers-reduced-motion: reduce){.pwa-fab button,.pwa-menu,.pwa-toast{transition:none}}'
  ].join('');

  /* ---------------- UI ---------------- */
  var ui = document.createElement('div');
  ui.id = 'pwa-ui';
  var style = document.createElement('style');
  style.textContent = css;
  ui.appendChild(style);

  var banner = document.createElement('div');
  banner.className = 'pwa-banner';
  banner.textContent = 'أنت الآن تعمل دون اتصال — جميع ميزات التطبيق تعمل بشكل طبيعي';

  var fab = document.createElement('div');
  fab.className = 'pwa-fab';
  var installBtn = document.createElement('button');
  installBtn.className = 'p-install';
  installBtn.title = 'تثبيت التطبيق';
  installBtn.setAttribute('aria-label', 'تثبيت التطبيق');
  installBtn.textContent = '⬇';
  var toolsBtn = document.createElement('button');
  toolsBtn.className = 'p-tools';
  toolsBtn.title = 'أدوات PWA';
  toolsBtn.setAttribute('aria-label', 'أدوات التطبيق');
  toolsBtn.textContent = '⚙';
  fab.appendChild(installBtn);
  fab.appendChild(toolsBtn);

  var menu = document.createElement('div');
  menu.className = 'pwa-menu';
  menu.innerHTML =
    '<header>Anesthesia Master — أدوات PWA</header>' +
    '<button class="mi" data-act="wake">☀️ إبقاء الشاشة مضاءة <span class="st"></span></button>' +
    '<button class="mi" data-act="haptic">📱 الاهتزاز التفاعلي <span class="st"></span></button>' +
    '<button class="mi" data-act="backup">💾 نسخة احتياطية (تصدير)</button>' +
    '<button class="mi" data-act="restore">📥 استعادة نسخة</button>' +
    '<button class="mi" data-act="share">📤 مشاركة التطبيق</button>' +
    '<button class="mi" data-act="net">🌐 حالة الاتصال <span class="st" data-net></span></button>' +
    '<div class="foot">PWA v' + VERSION + ' • Offline-First • BSD-2</div>';

  var fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.accept = 'application/json,.json';
  fileInput.style.display = 'none';

  var toast = document.createElement('div');
  toast.className = 'pwa-toast';

  ui.appendChild(banner);
  ui.appendChild(fab);
  ui.appendChild(menu);
  ui.appendChild(fileInput);
  ui.appendChild(toast);

  function mount() {
    if (document.body) { document.body.appendChild(ui); }
    else { window.addEventListener('DOMContentLoaded', function () { document.body.appendChild(ui); }); }
  }
  if (document.readyState === 'loading') { window.addEventListener('DOMContentLoaded', mount); }
  else { mount(); }

  /* ---------------- Toast ---------------- */
  var toastTimer = null;
  function showToast(msg, btnText, cb, autoMs) {
    toast.innerHTML = '';
    var span = document.createElement('span');
    span.textContent = msg;
    toast.appendChild(span);
    if (btnText) {
      var b = document.createElement('button');
      b.className = 'tbtn';
      b.textContent = btnText;
      b.addEventListener('click', function () { toast.classList.remove('show'); if (cb) cb(); });
      toast.appendChild(b);
    }
    var x = document.createElement('button');
    x.className = 'tx';
    x.textContent = '✕';
    x.setAttribute('aria-label', 'إغلاق');
    x.addEventListener('click', function () { toast.classList.remove('show'); });
    toast.appendChild(x);
    toast.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    if (autoMs !== 0) toastTimer = setTimeout(function () { toast.classList.remove('show'); }, autoMs || 3500);
  }

  /* ---------------- Network status ---------------- */
  function updateNet() {
    var on = navigator.onLine;
    banner.classList.toggle('show', !on);
    var st = menu.querySelector('[data-net]');
    if (st) { st.textContent = on ? 'متصل' : 'أوف لاين'; st.className = 'st' + (on ? '' : ' off'); }
    if (on && updateNet._wasOff) showToast('تم استعادة الاتصال ✓');
    updateNet._wasOff = !on;
  }
  window.addEventListener('online', updateNet);
  window.addEventListener('offline', updateNet);

  /* ---------------- Service Worker + updates ---------------- */
  var secure = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  if ('serviceWorker' in navigator && secure) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').then(function (reg) {
        reg.addEventListener('updatefound', function () {
          var nw = reg.installing;
          if (!nw) return;
          nw.addEventListener('statechange', function () {
            if (nw.state === 'installed' && navigator.serviceWorker.controller) {
              showToast('تحديث جديد متاح 🔄', 'تحديث الآن', function () {
                nw.postMessage({ type: 'SKIP_WAITING' });
              }, 0);
            }
          });
        });
      }).catch(function () {});
      var reloading = false;
      navigator.serviceWorker.addEventListener('controllerchange', function () {
        if (reloading) return;
        reloading = true;
        location.reload();
      });
    });
  }

  /* ---------------- Install (Android/Desktop) ---------------- */
  var deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
    if (lsGet(K.INSTALL_HIDE, '0') !== '1') installBtn.classList.add('show');
  });
  installBtn.addEventListener('click', function () {
    installBtn.classList.remove('show');
    lsSet(K.INSTALL_HIDE, '1');
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    deferredPrompt.userChoice.then(function (c) {
      if (c && c.outcome === 'accepted') showToast('تم تثبيت التطبيق على جهازك ✓');
      deferredPrompt = null;
    }).catch(function () {});
  });
  window.addEventListener('appinstalled', function () {
    installBtn.classList.remove('show');
    lsSet(K.INSTALL_HIDE, '1');
    showToast('أنستيزيا ماستر أصبحت تطبيقاً على جهازك 🎉');
  });

  /* ---------------- iOS install hint ---------------- */
  var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
    window.navigator.standalone === true;
  if (isIOS && !standalone && lsGet(K.IOS_HINT, '0') !== '1') {
    lsSet(K.IOS_HINT, '1');
    setTimeout(function () {
      showToast('للتثبيت على iPhone: زر المشاركة ← "إضافة إلى الشاشة الرئيسية" 📱', 'فهمت',
        function () {}, 9000);
    }, 1500);
  }

  /* ---------------- Wake Lock ---------------- */
  var wakeLock = null;
  function reqWake() {
    if (lsGet(K.WAKE, '0') !== '1' || !navigator.wakeLock || wakeLock) return;
    navigator.wakeLock.request('screen').then(function (l) {
      wakeLock = l;
      l.addEventListener('release', function () { wakeLock = null; });
    }).catch(function () {});
  }
  function setWake(on) {
    lsSet(K.WAKE, on ? '1' : '0');
    refreshMenu();
    if (!on) {
      if (wakeLock) { wakeLock.release().catch(function () {}); wakeLock = null; }
      return;
    }
    reqWake();
  }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') reqWake();
  });
  reqWake();

  /* ---------------- Haptics ---------------- */
  document.addEventListener('click', function (e) {
    if (lsGet(K.HAPTIC, '1') !== '1') return;
    var t = e.target;
    var el = t && t.closest ? t.closest('button,a,[role="button"],summary') : null;
    if (el && navigator.vibrate) { try { navigator.vibrate(9); } catch (x) {} }
  }, true);

  /* ---------------- Backup / Restore ---------------- */
  function backup() {
    try {
      var data = {};
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        data[k] = localStorage.getItem(k);
      }
      var payload = {
        app: 'Anesthesia Master Pro',
        layer: 'PWA',
        version: VERSION,
        exported: new Date().toISOString(),
        data: data
      };
      var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'anesthesia-master-backup-' + new Date().toISOString().slice(0, 10) + '.json';
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
      showToast('تم تصدير نسختك الاحتياطية ✓ — احتفظ بالملف بأمان');
    } catch (e) { showToast('تعذر التصدير: ' + e.message); }
  }
  function restore(file) {
    var r = new FileReader();
    r.onload = function () {
      try {
        var obj = JSON.parse(r.result);
        var data = obj && obj.data && typeof obj.data === 'object' ? obj.data : obj;
        var n = 0;
        for (var k in data) {
          if (Object.prototype.hasOwnProperty.call(data, k) && typeof data[k] === 'string') {
            try { localStorage.setItem(k, data[k]); n++; } catch (e) {}
          }
        }
        showToast('تم استعادة ' + n + ' عنصراً — جارٍ التحديث...', null, null, 1500);
        setTimeout(function () { location.reload(); }, 1600);
      } catch (e) { showToast('ملف غير صالح — تأكد أنه ملف نسخة احتياطية صحيح'); }
    };
    r.readAsText(file);
  }

  /* ---------------- Share ---------------- */
  function shareApp() {
    var text = 'Anesthesia Master Pro — مرجع التخدير الشامل: حاسبة طارئة، اختبار ذكي، أدوية، محاكاة، OSCE ومدرب مهارات — يعمل أوف لاين';
    var url = location.origin + location.pathname;
    if (navigator.share) {
      navigator.share({ title: 'Anesthesia Master Pro', text: text, url: url }).catch(function () {});
    } else if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text + ' — ' + url).then(function () {
        showToast('تم نسخ رابط التطبيق ✓');
      }).catch(function () { showToast(url); });
    } else showToast(url);
  }

  /* ---------------- Menu wiring ---------------- */
  function refreshMenu() {
    var wk = menu.querySelector('[data-act="wake"] .st');
    if (wk) { var on = lsGet(K.WAKE, '0') === '1'; wk.textContent = on ? 'مفعّل' : 'متوقف'; wk.className = 'st' + (on ? '' : ' off'); }
    var hp = menu.querySelector('[data-act="haptic"] .st');
    if (hp) { var h = lsGet(K.HAPTIC, '1') === '1'; hp.textContent = h ? 'مفعّل' : 'متوقف'; hp.className = 'st' + (h ? '' : ' off'); }
    updateNet._stOnly = true;
  }
  toolsBtn.addEventListener('click', function () {
    refreshMenu();
    menu.classList.toggle('show');
  });
  document.addEventListener('click', function (e) {
    if (!menu.classList.contains('show')) return;
    if (menu.contains(e.target) || e.target === toolsBtn || toolsBtn.contains(e.target)) return;
    menu.classList.remove('show');
  }, true);
  menu.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('.mi') : null;
    if (!btn) return;
    var act = btn.getAttribute('data-act');
    if (act === 'wake') setWake(lsGet(K.WAKE, '0') !== '1');
    else if (act === 'haptic') { lsSet(K.HAPTIC, lsGet(K.HAPTIC, '1') === '1' ? '0' : '1'); refreshMenu(); }
    else if (act === 'backup') { menu.classList.remove('show'); backup(); }
    else if (act === 'restore') { menu.classList.remove('show'); fileInput.click(); }
    else if (act === 'share') { menu.classList.remove('show'); shareApp(); }
    else if (act === 'net') { updateNet(); }
  });
  fileInput.addEventListener('change', function () {
    if (fileInput.files && fileInput.files[0]) restore(fileInput.files[0]);
    fileInput.value = '';
  });

  /* ---------------- Badge + storage persistence ---------------- */
  if (navigator.clearAppBadge) { try { navigator.clearAppBadge().catch(function () {}); } catch (e) {} }
  if (navigator.storage && navigator.storage.persist) {
    try { navigator.storage.persist().catch(function () {}); } catch (e) {}
  }

  /* ---------------- Deep links (?tab=… / #tab=…) ---------------- */
  var TAB_LABELS = {
    home: 'الرئيسية', quiz: 'الاختبار الذكي', sim: 'المحاكاة', plan: 'الخطة',
    drugs: 'الأدوية', calc: 'الحاسبة', lib: 'المكتبة', manes: 'منهج الرازي',
    osce: 'OSCE', skills: 'مدرب المهارات', ecg: 'تخطيط القلب', cxr: 'أشعة الصدر',
    dx: 'التشخيص والتفريق', cards: 'بطاقات الأدوية', photo: 'تحليل الصور',
    admin: 'لوحة التحكم', bak: 'النسخ الاحتياطي', chat: 'المساعد الذكي', about: 'حول ومراجع'
  };
  (function deepLink() {
    var t = null;
    try { t = new URLSearchParams(location.search).get('tab'); } catch (e) {}
    if (!t && location.hash) {
      var m = location.hash.match(/^#tab=([a-z_]+)/);
      if (m) t = m[1];
    }
    if (!t || !TAB_LABELS[t]) return;
    var tries = 0;
    var iv = setInterval(function () {
      tries++;
      if (typeof window.__PWA_SETTAB__ === 'function') {
        try { window.__PWA_SETTAB__(t); } catch (e) {}
        clearInterval(iv);
        return;
      }
      var btns = document.querySelectorAll('button');
      for (var i = 0; i < btns.length; i++) {
        if ((btns[i].textContent || '').trim() === TAB_LABELS[t]) { btns[i].click(); clearInterval(iv); return; }
      }
      if (tries > 12) clearInterval(iv);
    }, 400);
  })();

  updateNet();
  refreshMenu();
})();
