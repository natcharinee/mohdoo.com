// ===== หน้าย่อยเปิดซ้อนอยู่ในหน้าแรกเสมอ (ใช้เมนู บัญชี และขั้นตอนชำระเงินเดียวกัน) =====
// - ถูกเปิดใน iframe ของหน้าแรก → โหมด embedded (ซ่อนแถบบน ใช้แถบของหน้าแรกแทน)
// - ถูกเปิดตรง ๆ → พากลับไปเปิดซ้อนในหน้าแรก (index.html?app=...)
(function () {
  var embedded = window.self !== window.top;
  var page = location.pathname.split('/').pop() || 'index.html';
  // โปรแกรมของเครื่องมือค้นหา (Google ฯลฯ) → แสดงหน้านี้ตรง ๆ ไม่พาไปเปิดซ้อน ให้เก็บเนื้อหาหน้านี้ได้ตาม sitemap/canonical
  // เนื้อหาเหมือนที่ผู้ใช้เห็นในหน้าแรกทุกอย่าง (ไม่ใช่ cloaking) · ผู้ใช้ทั่วไปยังเปิดซ้อนในหน้าแรกเหมือนเดิม
  var crawler = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|linespider|embedly|lighthouse|inspectiontool/i.test(navigator.userAgent || '');
  if (!embedded && crawler) { document.documentElement.classList.add('standalone'); return; }
  if (!embedded) {
    // ลิงก์สะอาดรายศาสตร์ /world/<id> → เปิดซ้อนเป็น world.html?sci=<id>
    var sci = (location.pathname.match(/^\/world\/([a-z0-9-]+)\/?$/) || [])[1];
    var target = sci ? 'world.html?sci=' + sci : page + location.search;
    window.mohdooRedirecting = true; // monitor.js ไม่นับหน้านี้
    location.replace('index.html?app=' + encodeURIComponent(target));
    return;
  }
  document.documentElement.classList.add('embedded');
  // หน้าแรกบนคอมพิวเตอร์ (มีแถบเมนูซ้าย): ให้ class in-side เพื่อเว้นที่ท้ายหน้า ไม่ให้ปุ่มกลมกลางแถบล่างบังเนื้อหา
  var markSide = function () {
    var on = false;
    try { var m = window.parent.document.querySelector('.side-menu'); on = !!m && window.parent.getComputedStyle(m).display !== 'none'; } catch (_) {}
    document.documentElement.classList.toggle('in-side', on);
  };
  markSide();
  window.addEventListener('resize', markSide);
  var post = function (msg) { window.parent.postMessage(msg, location.origin); };
  // หน้าไพ่ / เซียมซี ต้องชำระเงินก่อน (มี ?paid=...) ไม่งั้นส่งกลับไปขั้นตอนชำระเงิน
  if ((page === 'tarot.html' || page === 'siamsi.html') && !/[?&]paid=/.test(location.search)) {
    post({ type: 'mohdoo-checkout', href: page + location.search, guard: true });
    document.documentElement.style.visibility = 'hidden';
  }
  // ลิงก์กลับหน้าแรก / สมัคร / เข้าสู่ระบบ → บอกหน้าแรกให้จัดการ (ไม่ให้โหลดหน้าแรกซ้อนกัน)
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href');
    if (/^index\.html/.test(href)) {
      e.preventDefault();
      post({ type: 'mohdoo-nav', href: href });
    } else if (/^(tarot|siamsi)\.html/.test(href)) {
      e.preventDefault();
      post({ type: 'mohdoo-checkout', href: href });
    }
  }, true);
})();
