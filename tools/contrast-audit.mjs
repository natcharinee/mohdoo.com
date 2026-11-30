// เครื่องมือตรวจคอนทราสต์ตัวอักษรในเบราว์เซอร์ (ใช้ตอนปรับโหมดสว่าง) · โหลดด้วย: await import('/tools/contrast-audit.mjs') แล้วเรียก __audit(document)
// คืนรายการข้อความที่คอนทราสต์ต่ำกว่า WCAG AA (4.5 หรือ 3 สำหรับตัวใหญ่) จัดกลุ่มตาม selector · ข้ามฉากงานศิลป์ (.seer-scene, intro)
globalThis.__audit = function audit(doc) {
  const win = doc.defaultView;
  const parse = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(',').map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  const lum = ({ r, g, b }) => 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  const over = (t, b) => ({ r: t.r * t.a + b.r * (1 - t.a), g: t.g * t.a + b.g * (1 - t.a), b: t.b * t.a + b.b * (1 - t.a), a: 1 });
  const res = {};
  const walker = doc.createTreeWalker(doc.body, win.NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const el = n.parentElement;
    if (!n.textContent.trim() || !el || !el.getClientRects().length) continue;
    const cs = win.getComputedStyle(el);
    const rc = el.getBoundingClientRect();
    const fg = parse(cs.color);
    if (cs.visibility === 'hidden' || rc.width < 2 || rc.height < 2 || !fg || fg.a === 0) continue;
    if (el.closest('.seer-scene,.intro,.gate,.wc-bg')) continue;
    let op = 1;
    for (let q = el; q && q.nodeType === 1; q = q.parentElement) op *= +win.getComputedStyle(q).opacity;
    if (op === 0) continue;
    const layers = [];
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
      const s = win.getComputedStyle(e); const bc = parse(s.backgroundColor);
      if (bc && bc.a > 0) layers.push(bc);
      if (bc && bc.a >= 1) break;
    }
    let bg = { r: 255, g: 255, b: 255, a: 1 };
    for (let i = layers.length - 1; i >= 0; i--) bg = over(layers[i], bg);
    const fgc = over({ ...fg, a: fg.a * op }, bg);
    const a = lum(fgc); const b = lum(bg);
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    const size = parseFloat(cs.fontSize);
    const need = size >= 24 || (size >= 18.6 && +cs.fontWeight >= 700) ? 3 : 4.5;
    if (ratio < need) {
      const key = `${el.tagName.toLowerCase()}.${String(el.className && el.className.baseVal === undefined ? el.className : '').split(' ').slice(0, 2).join('.')} fg=${cs.color} op=${op.toFixed(2)} bg=rgb(${bg.r | 0},${bg.g | 0},${bg.b | 0})`;
      (res[key] ||= { n: 0, ratio: ratio.toFixed(2), t: n.textContent.trim().slice(0, 24) }).n += 1;
    }
  }
  return Object.entries(res).sort((x, y) => y[1].n - x[1].n).slice(0, 30).map(([k, v]) => `${v.n}× ${v.ratio} ${k} «${v.t}»`);
};
