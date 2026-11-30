/* eslint-disable no-undef */
// เครื่องมือตรวจคำแปลตอนใช้งานจริงในเบราว์เซอร์ (ใช้ตอนทดสอบ EN/中文) · โหลดด้วย: await import('/tools/i18n-flow-audit.mjs')
// __flow(['plate','fortune']) → ซื้อ (โหมดทดลอง) → กรอกฟอร์ม → ดูใบผลดวง แล้วคืน {ข้อความไทยที่ตกหล่น, ข้อความบนใบ} ต่อบริการ
// __thaiLeft(document, root) → ข้อความไทยที่ยังไม่ถูกแปลใน root
const TH = /[ก-ฺเ-๛]/;
globalThis.__wait = (ms) => new Promise((r) => setTimeout(r, ms));
globalThis.__thaiLeft = (doc, root) => {
  const out = new Set();
  const base = root || doc.body;
  const w = doc.createTreeWalker(base, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const el = n.parentElement;
    if (!el || el.closest('[translate="no"],script,style,textarea')) continue;
    if (TH.test(n.nodeValue)) out.add(n.nodeValue.trim().slice(0, 100));
  }
  for (const el of base.querySelectorAll('[placeholder],[title],[aria-label],[alt]')) {
    if (el.closest('[translate="no"]')) continue;
    for (const a of ['placeholder', 'title', 'aria-label', 'alt']) {
      const v = el.getAttribute(a);
      if (v && TH.test(v)) out.add(`@${a}: ${v.slice(0, 80)}`);
    }
  }
  return [...out].filter((x) => x !== 'ซ' && !/^ซิงก์รูป/.test(x));
};
const fill = (pp) => {
  for (const f of pp.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=hidden]):not([type=file]), textarea')) {
    if (!f.offsetParent || f.value) continue;
    f.value = f.type === 'date' ? '2024-05-01' : (f.type === 'tel' || f.type === 'number' || /เบอร์|number/i.test(f.name + f.placeholder)) ? '0812345678' : f.type === 'time' ? '10:30' : 'Aom';
    f.dispatchEvent(new Event('input', { bubbles: true }));
  }
  for (const s of pp.querySelectorAll('select')) {
    if (s.offsetParent && !s.value && s.options.length > 1) { s.selectedIndex = 1; s.dispatchEvent(new Event('change', { bubbles: true })); }
  }
  for (const c of pp.querySelectorAll('input[type=checkbox]')) if (c.offsetParent && !c.checked) c.click();
};
globalThis.__flow = async (ids) => {
  const res = {};
  for (const id of ids) {
    try {
      document.querySelector('.slip-x')?.click();
      closeAllPanels();
      await __wait(300);
      const it = itemFromService(id);
      if (!it) { res[id] = 'no item'; continue; }
      startCheckout(it);
      await __wait(600);
      const pp = document.getElementById('payPanel');
      // ปุ่มอ้างด้วย id (ไม่ผูกกับภาษา): ชำระด้วย QR → ฉันชำระแล้ว (ทดลอง) → เริ่มดูดวง → ส่งฟอร์ม
      let ok = true;
      for (const [sel, ms] of [['#toQR', 1500], ['#paidBtn', 1500], ['#goNext', 1800]]) {
        const b = pp.querySelector(sel);
        if (!b || !b.offsetParent) { ok = false; res[id] = `stuck before ${sel}`; break; }
        b.click();
        await __wait(ms);
      }
      if (!ok) continue;
      fill(pp);
      const sub = pp.querySelector('#intakeForm button[type="submit"], #intakeForm .btn-gold');
      if (sub) { sub.click(); await __wait(3500); }
      const sl = document.querySelector('.slip-overlay.open .slip');
      res[id] = { thai: __thaiLeft(document, sl || pp), text: (sl || pp).innerText.replace(/\n+/g, ' | ').slice(0, 520) };
    } catch (e) { res[id] = `ERR ${e.message}`; }
  }
  document.querySelector('.slip-x')?.click();
  closeAllPanels();
  return res;
};
