// ===== โหราศาสตร์พม่า: ผังมหาโบตะเต็ม 7 เรือน · วันเกิดพม่า 8 แบบ · กรอบอังคะวิชาธาตุ =====
// ตามเอกสาร Mohdoo-Taksa-Mahayuk-and-Burmese-Astrology.md ข้อ 2–3 (แหล่ง M1 M2 M3 M4)
//   เรือนเกิดคำนวณใน mahabote.js (ปีพม่า − เลขวาร) mod 7 · ไฟล์นี้เพิ่ม "ผังเต็ม" และ "โปรไฟล์วันเกิด" แยกจากเรือนเกิด
//   ผังเต็ม: วางดาวที่ตรงเศษปีไว้ที่ Binga แล้วเดินวงอาทิตย์→พุธ→เสาร์→อังคาร→ศุกร์→จันทร์→พฤหัสบดี
//            บนเรือน Binga→Marana→Atun→Thike→Yaza→Puti→Adipati · ตรวจเทียบเรือนเกิดครบ 49 คู่ใน tests/taksayuk.test.mjs
// ✘ ไม่คำนวณ: อังคะวิชาธาตุ/แว่นพม่า (ยังไม่มีกฎที่ตรวจได้) · ตัวชี้วัน Yatyaza Pyathada Nakhat Nagahle (ต้องใช้ปฏิทินเมียนมาเต็มรูป)
import { mahabote } from './mahabote.js';
import { kbRows, kbReviewed } from './kb.js';

export const MAHABOTE_ORDER = ['Binga', 'Atun', 'Yaza', 'Adipati', 'Marana', 'Thike', 'Puti']; // เศษ 0–6
const PLANET = ['เสาร์', 'อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์']; // เลขวารพม่า 0–6
const ANIMAL = ['นาค', 'ครุฑ', 'เสือ', 'สิงห์', 'ช้างมีงา', 'หนู', 'หนูตะเภา'];
const PLANET_RING = [1, 4, 0, 3, 6, 2, 5]; // อาทิตย์ พุธ เสาร์ อังคาร ศุกร์ จันทร์ พฤหัสบดี (เลขวารพม่า)
const HOUSE_RING = [0, 4, 1, 5, 2, 6, 3]; // Binga Marana Atun Thike Yaza Puti Adipati (ดัชนีใน MAHABOTE_ORDER)

export function mahaboteChart(my) {
  const r = ((my % 7) + 7) % 7;
  const start = PLANET_RING.indexOf(r);
  const defs = kbRows('mahabote');
  const houses = HOUSE_RING.map((hi, k) => {
    const wd = PLANET_RING[(start + k) % 7];
    return { id: MAHABOTE_ORDER[hi], th: defs[hi]?.th || MAHABOTE_ORDER[hi], planet: PLANET[wd], weekday: wd };
  });
  return { myanmarYear: my, remainder: r, houses };
}

// วันเกิดพม่า: วารเปลี่ยนเที่ยงคืน · พุธแยกเป็นพุธ/ราหู ตามฉบับ (opts.wedCutoff ชั่วโมง ค่าเริ่มต้น 12) · เก็บแยกจากเรือนเกิด
export function burmaWeekday(y, m, d, hour, opts = {}) {
  const wd = (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 1) % 7; // 0 = เสาร์
  const known = Number.isFinite(hour);
  const notes = [];
  const prof = (rahu) => ({ planet: rahu ? 'ราหู' : PLANET[wd], animal: rahu ? 'ช้างไม่มีงา' : ANIMAL[wd], rahu });
  if (wd !== 4) return { ...prof(false), weekday: wd, notes };
  const cutoff = opts.wedCutoff ?? 12;
  const other = cutoff === 12 ? 18 : 12;
  if (!known) {
    notes.push('เกิดวันพุธแต่ไม่ทราบเวลา (ไม่ทราบเวลา → ราหูเป็นไม่ทราบ): แหล่งหนึ่งนับพุธเป็นราหูตั้งแต่เที่ยง อีกแหล่งตั้งแต่ 18:00 น.');
    return { ...prof(null), planet: PLANET[wd], animal: ANIMAL[wd], rahu: null, weekday: wd, notes };
  }
  const main = prof(hour >= cutoff);
  const alt = prof(hour >= other);
  const res = { ...main, weekday: wd, notes };
  if (alt.rahu !== main.rahu) {
    res.alt = { ...alt, rule: other === 18 ? 'ฉบับที่ถือ 18:00 น.' : 'ฉบับที่ถือเที่ยง' };
    notes.push(`เกิดวันพุธช่วง 12:00–17:59 น. สองฉบับให้ต่างกัน: ฉบับเที่ยง = ราหู · ฉบับ 18:00 น. = พุธ (ผลหลักใช้${cutoff === 12 ? 'ฉบับเที่ยง' : 'ฉบับ 18:00 น.'})`);
  }
  return res;
}

export function burma(y, m, d, hour) {
  const mb = mahabote(y, m, d, hour);
  return { myanmarYear: mb.myanmarYear, house: mb.house, chart: mahaboteChart(mb.myanmarYear), weekday: burmaWeekday(y, m, d, hour), notes: mb.notes };
}

export function burmaTextOf(b) {
  if (!b) return '';
  const w = b.weekday;
  const chart = b.chart.houses.map((h) => `${h.th}=${h.planet}`).join(' · ');
  return [
    `โหราศาสตร์พม่า (ระบบคำนวณแล้ว ห้ามคำนวณใหม่): ปีพม่า ${b.myanmarYear} (เศษ ${b.chart.remainder}) · เรือนเกิด ${b.house.th} · วันเกิดพม่า ดาว${w.planet}${w.rahu === null ? ' (ราหูไม่ทราบ)' : ''} สัตว์ประจำวัน ${w.animal}`,
    `  ผังเรือนเต็ม 7 เรือน (ตามสูตร mmcalendar): ${chart}${kbReviewed('mahabote') ? '' : ' [ความหมายเรือนเป็นร่าง]'}`,
    `  ⚠ เรือนเกิดและโปรไฟล์วันเกิดเป็นคนละชั้น พุธแยกราหูตามฉบับ ไม่แก้เรือนเกิด · ไม่ทำนายความตายหรือโรคจากชื่อเรือนเพียงอย่างเดียว · ปีพม่าเปลี่ยนตามปฏิทินเมียนมา (ระบบประมาณ 16 เม.ย.)`,
    `  ✘ ยังไม่คำนวณ: อังคะวิชาธาตุ/แว่นพม่า (ปูมกำเนิด มหาภูติ เสามหาพุทธะ) และตัวชี้วัน Yatyaza Pyathada Nakhat Nagahle เพราะยังไม่มีกฎที่ตรวจได้ อย่าเดา อย่าเติมด้วยวิชาอื่น ห้ามคำนวณเอง${[...b.notes, ...w.notes, w.alt ? `ทางเลือกอีกฉบับ: ดาว${w.alt.planet} (${w.alt.rule})` : ''].filter(Boolean).length ? ` · ${[...b.notes, ...w.notes, w.alt ? `ทางเลือกอีกฉบับ: ดาว${w.alt.planet} (${w.alt.rule})` : ''].filter(Boolean).join(' · ')}` : ''}`,
  ].join('\n');
}
export const burmaText = (y, m, d, hour) => burmaTextOf(burma(y, m, d, hour));
