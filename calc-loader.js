// ===== โหลดชุดคำนวณ (lib/calc ประมาณ 50 ไฟล์) ทีหลัง ไม่ให้ถ่วงการเปิดหน้าแรก =====
// โหลดเมื่อผู้ใช้เริ่มแตะ/กดแป้น หรือ 4 วินาทีหลังหน้าโหลดเสร็จ · จุดที่ต้องคำนวณให้ await loadCalc() ก่อน
(() => {
  let pending;
  // โหลดไม่สำเร็จ (เน็ตหลุด) → ไม่ค้าง ใช้วิธีสำรองเดิม และลองใหม่ครั้งถัดไป
  window.loadCalc = () => (pending ||= import('./lib/calc/browser.js').catch(() => { pending = undefined; }));
  addEventListener('pointerdown', () => window.loadCalc(), { once: true, capture: true });
  addEventListener('keydown', () => window.loadCalc(), { once: true, capture: true });
  addEventListener('load', () => setTimeout(() => window.loadCalc(), 4000), { once: true });
})();
