// ===== เลข 7 ตัว 9 ฐาน (= มหาสัตตเลข · สัตตพยากรณ์) =====
// ตั้งเลขจากปฏิทินไทย: วันเกิด (อาทิตย์ 1 … เสาร์ 7) · เดือนจันทรคติ (เดือนอ้าย 1 … เดือน 12) · ปีนักษัตร (ชวด 1 … กุน 12)
// ฐาน 1–3 = เริ่มจากเลขนั้น นับเพิ่มทีละ 1 ไปทางขวาครบ 7 ช่อง เกินค่าสูงสุดวนกลับไปที่ 1 (วัน 1–7 · เดือน/ปี 1–12)
// ฐาน 4 = ผลรวมแนวตั้งของฐาน 1–3 · หัวช่อง 7 ช่อง: อัตตะ หินะ ธนัง ปิตา มาตา โภคา มัชฌิมา (ความหมายแก้ได้ในหลังบ้าน)
// ✔ ส่วนนี้ตำราที่แพร่หลายตรงกัน (ตัวอย่างอ้างอิง: horakom.com "เลข 7 ตัว 9 ฐาน คืออะไร")
// ✘ ฐาน 5–9 และการเดินเลขรายปี: แต่ละสำนักใช้สูตรต่างกัน ไม่เดา → ยังไม่คำนวณ รอเจ้าของระบุสำนัก/ตำราที่ใช้
// ข้อกำหนดของระบบ (ที่สำนักอาจถือต่างกัน บอกผู้ใช้ผ่านหมายเหตุ):
//   · วันเปลี่ยนตอนรุ่งเช้า 06:00 น. (เกิดก่อนนั้นนับเป็นวันก่อน ทั้งเลขวันและวันจันทรคติ) · ไม่ทราบเวลาเกิด = ใช้วันตามปฏิทิน
//   · ปีนักษัตรไทยเปลี่ยนที่วันเถลิงศก 16 เม.ย. (ตรงกับที่ระบบใช้คำนวณกาลโยค) · ตรุษจีนไม่นับ
//   · เดือน 8 หลัง (ปีอธิกมาส) นับเป็นเดือน 8
import { thaiLunar } from './lunar.js';
import { kbRows, kbReviewed } from './kb.js';

export const ANIMAL_NO = ['ชวด', 'ฉลู', 'ขาล', 'เถาะ', 'มะโรง', 'มะเส็ง', 'มะเมีย', 'มะแม', 'วอก', 'ระกา', 'จอ', 'กุน'];
export const SLOT_NAMES = ['อัตตะ', 'หินะ', 'ธนัง', 'ปิตา', 'มาตา', 'โภคา', 'มัชฌิมา'];
const DAY_NAME = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];

// แถว 7 ช่อง เริ่มที่ start วนในรอบ 1..mod
export const cycleRow = (start, mod, len = 7) => Array.from({ length: len }, (_, i) => ((start - 1 + i) % mod) + 1);

// y m d = วันเกิดตามปฏิทินสากล · hour/minute = เวลาเกิด (ไม่มีก็ได้) · ข้อมูลจันทรคติหมดช่วง → null
export function sevenNine(y, m, d, hour, minute = 0) {
  const known = Number.isFinite(hour);
  const notes = [];
  const early = known && hour * 60 + (minute || 0) < 360; // ก่อนรุ่งเช้า → นับเป็นวันก่อนหน้า
  const base = new Date(Date.UTC(y, m - 1, d - (early ? 1 : 0)));
  const [by, bm, bd] = [base.getUTCFullYear(), base.getUTCMonth() + 1, base.getUTCDate()];
  const lunar = thaiLunar(by, bm, bd);
  if (!lunar) return null;
  if (early) notes.push('เกิดก่อนรุ่งเช้า (06:00 น.) ระบบนับเป็นวันก่อนหน้า ทั้งเลขวันและเดือนจันทรคติ');
  if (!known) notes.push('ไม่ทราบเวลาเกิด ใช้วันตามปฏิทิน (ถ้าเกิดก่อนรุ่งเช้า เลขวันและเดือนอาจต่างไป 1 วัน)');
  if (lunar.second) notes.push('เกิดในเดือน 8 หลัง (ปีอธิกมาส) นับเป็นเดือน 8 · บางสำนักนับต่างกัน');
  // ปีนักษัตรไทย: เปลี่ยนที่เถลิงศก 16 เม.ย. · ชวดคือปี ค.ศ. 2020 (ceYear − 4) mod 12 = 0
  const ceYear = by - (bm < 4 || (bm === 4 && bd < 16) ? 1 : 0);
  const aIdx = (((ceYear - 4) % 12) + 12) % 12;
  if (bm === 3 || bm === 4) notes.push('เกิดช่วง มี.ค.–เม.ย. ปีนักษัตรเปลี่ยนตามเถลิงศก 16 เม.ย. · บางสำนักเปลี่ยนตามเดือน 5 หรือสงกรานต์ ปีนักษัตรอาจต่างตามสำนัก');
  const dayNo = base.getUTCDay() + 1; // อาทิตย์ 1 … เสาร์ 7
  const monthNo = lunar.month;
  const yearNo = aIdx + 1;
  const rows = [cycleRow(dayNo, 7), cycleRow(monthNo, 12), cycleRow(yearNo, 12)];
  const sum = rows[0].map((_, i) => rows[0][i] + rows[1][i] + rows[2][i]);
  const defs = kbRows('sevennine');
  const max = Math.max(...sum), min = Math.min(...sum);
  const slots = SLOT_NAMES.map((name, i) => ({ name: defs[i]?.th || name, mean: defs[i]?.mean || '', sum: sum[i] }));
  return {
    day: { n: dayNo, name: DAY_NAME[dayNo - 1] }, month: { n: monthNo, text: lunar.text }, year: { n: yearNo, animal: ANIMAL_NO[aIdx] },
    rows, sum, slots,
    high: slots.filter((s) => s.sum === max).map((s) => s.name), low: slots.filter((s) => s.sum === min).map((s) => s.name),
    notes,
  };
}

// ข้อความสำหรับแม่หมอ AI (ระบบคำนวณแล้ว ห้าม AI คำนวณใหม่หรือต่อฐานที่เหลือเอง)
export function sevenNineText(r) {
  if (!r) return '';
  const row = (a) => a.join('·');
  return [
    `เลข 7 ตัว 9 ฐาน (มหาสัตตเลข · ระบบคำนวณแล้ว ห้ามคำนวณใหม่): เกิดวัน${r.day.name} (${r.day.n}) · เดือนจันทรคติ ${r.month.n} (${r.month.text.replace(/^.*ค่ำ /, '')}) · ปี${r.year.animal} (${r.year.n})`,
    `  ฐาน 1 (วัน) ${row(r.rows[0])} · ฐาน 2 (เดือน) ${row(r.rows[1])} · ฐาน 3 (ปี) ${row(r.rows[2])} · ฐาน 4 (ผลรวม) ${row(r.sum)}`,
    `  หัวช่อง 1–7 ของผลรวม: ${r.slots.map((s, i) => `${i + 1} ${s.name}=${s.sum} (${s.mean})`).join(' · ')}${kbReviewed('sevennine') ? '' : ' [ความหมายช่องเป็นร่าง]'}`,
    `  ผลรวมสูงสุดที่ช่อง${r.high.join('/')} · ต่ำสุดที่ช่อง${r.low.join('/')}`,
    `  ⚠ ระบบคำนวณเฉพาะฐาน 1–4 ที่ตำราส่วนใหญ่ตรงกัน · ฐาน 5–9 และดวงรายปี ยังไม่คำนวณ เพราะแต่ละสำนักใช้สูตรต่างกัน อย่าเดาหรือต่อฐานเอง · การอ่านค่าสูง/ต่ำของแต่ละช่องแต่ละสำนักต่างกัน ให้พูดเป็นแนวโน้มและบอกว่าเป็นการอ่านเบื้องต้นจาก 4 ฐาน${r.notes.length ? ` · ${r.notes.join(' · ')}` : ''}`,
  ].join('\n');
}
