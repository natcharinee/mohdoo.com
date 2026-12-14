// ===== ยูเรเนียน (สำนักฮัมบูร์ก) แบบต้นแบบ =====
// ทำ: ภาพดาวแบบจุดกึ่งกลาง A/B = C (C อยู่ที่จุดกึ่งกลางของ A กับ B หรือจุดตรงข้าม) จากลองจิจูดสายนะของดาวจริง ภายใน orb ที่ตั้ง
// ไม่ทำ (ห้ามเดา): ดาวสมมติ 8 ดวงของสำนัก (Cupido Hades Zeus Kronos Apollon Admetos Vulkanus Poseidon) เพราะไม่มีตารางวงโคจรที่ตรวจได้ ·
//     จานหน้าปัด 90° · สมการดาว A+B−C=D · ตำราความหมายภาพดาวรายชุด · ลัคนา/MC (ไม่ต้องใช้เวลาเกิดที่แม่นพอ)
import { URANIAN_KEYWORDS } from './data/uranian-data.js';

export const URANIAN_BODIES = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto', 'rahu'];
export const DEFAULT_ORB = 1; // องศา · ค่าที่ระบบตั้ง (แหล่งที่อ่านไม่ระบุ orb ของสำนัก) ปรับได้ที่ผู้เรียก
const norm = (x) => ((x % 360) + 360) % 360;
const sep = (x, y) => { const d = Math.abs(norm(x - y)); return d > 180 ? 360 - d : d; };

// bodies: [{ key, lon }] · คืนภาพดาวเรียงตาม orb จากแคบไปกว้าง
export function midpointPictures(bodies, { orb = DEFAULT_ORB } = {}) {
  const list = (Array.isArray(bodies) ? bodies : []).filter((b) => b && Number.isFinite(b.lon));
  const out = [];
  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) {
      const A = list[i], B = list[j];
      // จุดกึ่งกลางตรง = กึ่งกลางส่วนโค้งสั้นระหว่าง A กับ B · จุดตรงข้าม = อีก 180°
      const diff = norm(B.lon - A.lon);
      const mid = norm(A.lon + (diff <= 180 ? diff / 2 : (diff - 360) / 2));
      for (const C of list) {
        if (C === A || C === B) continue;
        const dDirect = sep(C.lon, mid), dIndirect = sep(C.lon, mid + 180);
        const [d, kind] = dDirect <= dIndirect ? [dDirect, 'direct'] : [dIndirect, 'indirect'];
        if (d <= orb) out.push({ a: A.key, b: B.key, c: C.key, kind, orb: d });
      }
    }
  }
  return out.sort((x, y) => x.orb - y.orb);
}

export function uranianText(r) {
  if (!r || !r.computed) return '';
  const nameOf = (k) => r.names[k] || k;
  const kw = (k) => `${nameOf(k)} (${URANIAN_KEYWORDS[k] || ''})`;
  const lines = r.pictures.length
    ? r.pictures.map((p) => `  ${nameOf(p.a)}/${nameOf(p.b)} = ${nameOf(p.c)} (${p.kind === 'direct' ? 'จุดกึ่งกลางตรง' : 'จุดตรงข้ามจุดกึ่งกลาง'} คลาด ${p.orb.toFixed(2)}°) — ${kw(p.a)} + ${kw(p.b)} → ${kw(p.c)}`)
    : ['  ไม่พบภาพดาวที่แน่นภายใน orb'];
  return [
    `ยูเรเนียน (สำนักฮัมบูร์ก · ต้นแบบ รอผู้รู้ตรวจ · ระบบคำนวณแล้ว ห้ามคำนวณใหม่): ภาพดาวแบบจุดกึ่งกลาง A/B = C จากลองจิจูดสายนะ orb ${r.orb}°`,
    ...lines,
    ...r.notes.map((n) => `  หมายเหตุ: ${n}`),
    '  ยังไม่คำนวณ (ห้ามเดา): ดาวสมมติ 8 ดวง (Cupido Hades Zeus Kronos Apollon Admetos Vulkanus Poseidon) · จานหน้าปัด 90° · สมการดาว A+B−C=D · ตำราความหมายภาพดาวรายชุด · ลัคนาและ MC',
    '  ข้อกำหนด: ตีความเป็นแนวโน้ม ไม่ฟันธง · ผสมความหมายจากคำสำคัญของดาวทั้งสามดวง ไม่อ้างตำราที่ไม่มีในข้อมูล',
  ].join('\n');
}
