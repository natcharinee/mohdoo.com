// ===== นับการเปิดหน้าและแจ้งข้อผิดพลาดของเว็บ → /api/v1/track (ไม่ใช้คุกกี้ ไม่ส่งตัวตนผู้ใช้) =====
// โหลดเป็นสคริปต์แรกของทุกหน้า เพื่อจับข้อผิดพลาดของสคริปต์ที่ตามมา
(() => {
  const send = (data) => {
    try {
      fetch('/api/v1/track', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ path: location.pathname + location.search, ...data }) }).catch(() => {});
    } catch (_) { /* การเก็บสถิติห้ามทำให้หน้าพัง */ }
  };
  let left = 5; // ต่อการเปิดหน้าหนึ่งครั้ง กันวนส่งไม่หยุด
  const report = (message, source, line) => {
    if (left <= 0 || /^[a-z-]*extension:/.test(source || '')) return;
    left -= 1;
    send({ type: 'error', message: String(message).slice(0, 300), source: String(source || '').slice(0, 200), line });
  };
  addEventListener('error', (e) => {
    const el = e.target;
    if (el && el !== window) {
      const url = el.src || el.href || '';
      if (url.startsWith(location.origin)) report(`โหลดไฟล์ไม่สำเร็จ ${el.tagName.toLowerCase()}`, url, 0);
    } else report(e.message, e.filename, e.lineno);
  }, true);
  addEventListener('unhandledrejection', (e) => report(e.reason?.message || e.reason, '', 0));
  addEventListener('DOMContentLoaded', () => {
    // ไม่นับ: หลังบ้าน · หน้าที่กำลังพาไปเปิดซ้อน (embed.js) · หน้าแรกที่เป็นกรอบของหน้าย่อย (?app=) — กันนับซ้ำ
    if (location.pathname === '/admin.html' || window.mohdooRedirecting || new URLSearchParams(location.search).has('app')) return;
    send({ type: 'view' });
  });
})();
