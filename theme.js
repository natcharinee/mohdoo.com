// ===== โหมดมืด / สว่าง · ค่าเริ่มต้นมืดเสมอ · จำค่าที่ผู้ใช้เลือกไว้ =====
// ใส่ใน <head> ก่อน CSS เพื่อไม่ให้หน้ากะพริบสีผิด · หน้าย่อยที่เปิดซ้อน (iframe) ใช้ค่าเดียวกับหน้าแรก
(function () {
  var KEY = 'mohdoo-theme';
  var root = document.documentElement;
  function read() {
    try { if (window.self !== window.top) { var p = window.parent.document.documentElement.dataset.theme; if (p) return p; } } catch (e) {}
    try { return localStorage.getItem(KEY) === 'light' ? 'light' : 'dark'; } catch (e) { return 'dark'; }
  }
  // เลขเวอร์ชันของไฟล์ที่โหลดทีหลัง อยู่ใน <meta name="asset-v"> (tools/stamp-assets.mjs ใส่ให้) → URL ที่มี ?v= แคชได้ยาว
  function lightHref() {
    var m = document.querySelector('meta[name="asset-v"]');
    var hit = m && (m.content.match(/(?:^|;)theme-light\.css=([0-9a-f]+)/) || [])[1];
    return '/theme-light.css' + (hit ? '?v=' + hit : '');
  }
  // โหมดสว่างโหลด CSS เพิ่มเฉพาะเมื่อใช้ (โหมดมืดไม่ต้องโหลด) · สร้างจาก tools/gen-light.mjs
  function lightCss() {
    if (document.getElementById('themeLightCss')) return;
    var tag = '<link id="themeLightCss" rel="stylesheet" href="' + lightHref() + '">';
    if (document.readyState === 'loading') { document.write(tag); return; } // ระหว่างโหลดหน้า: บล็อกการวาดจนกว่าสีจะมา กันกะพริบ
    var l = document.createElement('link'); l.id = 'themeLightCss'; l.rel = 'stylesheet'; l.href = lightHref(); document.head.appendChild(l);
  }
  function paint(t) {
    root.dataset.theme = t;
    if (t === 'light') lightCss();
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', t === 'light' ? '#ffffff' : '#0b0620');
    var b = document.getElementById('themeBtn');
    if (b) {
      b.setAttribute('aria-pressed', String(t === 'light'));
      b.setAttribute('aria-label', t === 'light' ? 'เปลี่ยนเป็นโหมดมืด' : 'เปลี่ยนเป็นโหมดสว่าง');
      b.title = b.getAttribute('aria-label');
    }
  }
  window.setTheme = function (t) {
    t = t === 'light' ? 'light' : 'dark';
    try { localStorage.setItem(KEY, t); } catch (e) {}
    paint(t);
    Array.prototype.forEach.call(document.querySelectorAll('iframe'), function (f) {
      try { f.contentDocument.documentElement.dataset.theme = t; } catch (e) {}
    });
  };
  paint(read());
  window.addEventListener('storage', function (e) { if (e.key === KEY) paint(read()); });

  // ปุ่มสลับ: อยู่ในหน้าแรก ข้างปุ่มเลือกภาษา (ถ้ามีกระดิ่งแจ้งเตือน จะอยู่ระหว่างกระดิ่งกับปุ่มภาษา)
  var SUN = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.3M12 19.2v2.3M2.5 12h2.3M19.2 12h2.3M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6"/></svg>';
  var MOON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>';
  function mount() {
    var lang = document.getElementById('langSwitch');
    if (!lang) return;
    var btn = document.getElementById('themeBtn');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button'; btn.id = 'themeBtn'; btn.className = 'theme-btn';
      btn.innerHTML = '<span class="ic-sun">' + SUN + '</span><span class="ic-moon">' + MOON + '</span>';
      btn.addEventListener('click', function () { window.setTheme(root.dataset.theme === 'light' ? 'dark' : 'light'); });
    }
    if (btn.nextElementSibling !== lang) lang.parentNode.insertBefore(btn, lang);
    if (!btn.getAttribute('aria-label')) paint(root.dataset.theme); // ใส่ป้ายอ่านหน้าจอหลังปุ่มอยู่ในหน้าแล้ว
  }
  document.addEventListener('DOMContentLoaded', function () {
    mount();
    var app = document.getElementById('app') || document.body;
    new MutationObserver(mount).observe(app, { childList: true, subtree: true }); // กระดิ่งแจ้งเตือนย้ายปุ่มภาษาเข้าแถบใหม่ → วางปุ่มสลับซ้ำ
  });
})();
