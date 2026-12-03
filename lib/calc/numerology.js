// ===== เลขศาสตร์ตะวันตกเชิงลึก (Pythagorean) =====
// ✔ ทำแล้ว: เส้นทางชีวิต · เลขวันเกิด · ชื่อ (Expression) · ใจปรารถนา (สระ) · บุคลิก (พยัญชนะ) · วุฒิภาวะ (เส้นทางชีวิต + ชื่อ) · ปี/เดือน/วันส่วนตัว · ปีสากล
// หลักการ "ไม่เดาสำนัก": รายงาน เลขหลักเดียว (digital root) ซึ่งทุกวิธีรวมเลขได้ตรงกัน แล้วระบุแยกว่าวิธีไหนอาจให้เลขมาสเตอร์ 11/22/33
//   — แหล่งต่างกัน: numerology.com ลดเดือน/วัน/ปีทีละส่วนโดยเก็บเลขมาสเตอร์ · ซอร์ส compuuteio ไม่เก็บเลขมาสเตอร์ใน Life Path · ระบบเดิมใช้รวมทุกหลักของวันเกิด
//   — วิธีรวมชื่อ: รวมทั้งชื่อก่อนแล้วลด (total) หรือลดทีละคำแล้วรวม (parts)
// ✘ ยังไม่คำนวณ (ไม่พบแหล่งยืนยัน/สำนักต่างกัน ไม่เดา): ยอดและอุปสรรค (Pinnacle/Challenge) · เลขทัศนคติ · เลขหนี้กรรม · ตัวอักษร Y เป็นสระหรือพยัญชนะ (ต้องเลือก yRule)
// ข้อกำหนดที่สำนักอาจถือต่างกัน (ระบุในหมายเหตุ): ปีส่วนตัวเปลี่ยนที่ 1 ม.ค. (บางสำนักเปลี่ยนที่วันเกิด) · ใช้ชื่อ-นามสกุลที่ได้รับ ไม่ใช่ชื่อตามสูติบัตรทั้งหมด
// ตารางตัวอักษร A–I=1–9 · J–R=1–9 · S–Z=1–8 ตรงกับซอร์ส compuuteio/numerology และตำราทั่วไป · ตัวอย่าง numerology.com และ README ของ compuuteio ใน tests/numerology-deep.test.mjs
import { kbRows, kbReviewed } from './kb.js';

export const LETTER_VALUE = Object.fromEntries([...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((c, i) => [c, (i % 9) + 1]));
const VOWELS = new Set([...'AEIOU']);
const MASTERS = [11, 22, 33];

export const NUMEROLOGY_DEFAULTS = { yRule: null }; // 'consonant' | 'vowel' (ตัวอักษร Y)

const digitSum = (n) => String(n).split('').reduce((s, c) => s + Number(c), 0);
export const digitRoot = (n) => (n === 0 ? 0 : ((n - 1) % 9) + 1);
// ลดเลขโดยเก็บ 11/22/33 ไว้
export function reduceKeep(n) {
  while (n > 9 && !MASTERS.includes(n)) n = digitSum(n);
  return n;
}
const masterOf = (n) => (MASTERS.includes(n) ? n : null);

// เส้นทางชีวิต: เลขหลักเดียว + วิธีที่ให้เลขมาสเตอร์
export function lifePathDeep(y, m, d) {
  const component = reduceKeep(reduceKeep(m) + reduceKeep(d) + reduceKeep(y));
  const digits = reduceKeep(digitSum(`${y}${m}${d}`));
  const masters = [];
  if (masterOf(component)) masters.push({ n: component, method: 'component' });
  if (masterOf(digits)) masters.push({ n: digits, method: 'digits' });
  return { root: digitRoot(component), masters };
}

const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '');
// ชื่อ: ต้องเป็นตัวอักษรละตินล้วน (ตัดเครื่องหมายกำกับ) · ไม่แปลงเสียงภาษาไทยเป็นอังกฤษให้
export function nameNumbers(first, last, opts = {}) {
  const o = { ...NUMEROLOGY_DEFAULTS, ...opts };
  const pending = [], notes = [];
  const parts = [first, last].map(norm).map((s) => s.trim()).filter(Boolean);
  const bad = parts.some((p) => /[^A-Za-z\s'.-]/.test(p));
  const letters = parts.map((p) => [...p.toUpperCase()].filter((c) => LETTER_VALUE[c]));
  if (!letters.some((l) => l.length)) { pending.push('ยังไม่คำนวณเลขชื่อ: ไม่มีชื่อภาษาอังกฤษ (เลขศาสตร์พิธากอรัสใช้ตัวอักษรละติน ระบบไม่ถอดเสียงชื่อไทยให้เอง)'); return { computed: false, pending, notes }; }
  if (bad) { pending.push('ยังไม่คำนวณเลขชื่อ: ชื่อมีอักษรที่ไม่ใช่ตัวอักษรภาษาอังกฤษ (ต้องใช้ชื่อภาษาอังกฤษ ระบบไม่ถอดเสียงให้เอง)'); return { computed: false, pending, notes }; }
  const val = (cs) => cs.reduce((s, c) => s + LETTER_VALUE[c], 0);
  const make = (pick) => {
    const per = letters.map((l) => val(l.filter(pick)));
    const total = per.reduce((s, v) => s + v, 0);
    const byTotal = reduceKeep(total);
    const byParts = reduceKeep(per.map(reduceKeep).reduce((s, v) => s + v, 0));
    const masters = [];
    if (masterOf(byTotal)) masters.push({ n: byTotal, method: 'total' });
    if (masterOf(byParts)) masters.push({ n: byParts, method: 'parts' });
    return { root: digitRoot(total), total, masters };
  };
  const expression = make(() => true);
  const hasY = letters.some((l) => l.includes('Y'));
  let soulUrge = null, personality = null;
  if (hasY && !o.yRule) pending.push('ชื่อมีตัวอักษร Y: สำนักต่างกันว่านับเป็นสระหรือพยัญชนะ (มีผลต่อเลขใจปรารถนาและเลขบุคลิก) จึงยังไม่คำนวณสองตัวนี้ รอเจ้าของระบบเลือกสำนัก (yRule)');
  else {
    const vowel = (c) => VOWELS.has(c) || (c === 'Y' && o.yRule === 'vowel');
    soulUrge = make(vowel);
    personality = make((c) => !vowel(c));
    if (hasY) notes.push(`ตัวอักษร Y ถูกนับเป็น${o.yRule === 'vowel' ? 'สระ' : 'พยัญชนะ'} · บางสำนักถือต่างกัน`);
  }
  notes.push('ใช้ชื่อ-นามสกุลที่ได้รับ ไม่ใช่ชื่อตามสูติบัตรทั้งหมด (ชื่อกลางหรือชื่อเดิมอาจให้ผลต่าง)');
  return { computed: true, expression, soulUrge, personality, pending, notes };
}

// ---------- รอบส่วนตัว (ไม่ใช้เลขมาสเตอร์) ----------
export const personalYear = (m, d, year) => digitRoot(digitSum(m) + digitSum(d) + digitSum(year));
export const personalMonth = (m, d, year, month) => digitRoot(personalYear(m, d, year) + month);
export const personalDay = (m, d, year, month, day) => digitRoot(personalMonth(m, d, year, month) + day);
export const universalYear = (year) => digitRoot(digitSum(year));
export const universalMonth = (year, month) => digitRoot(month + digitSum(year));

const validDate = (y, m, d) => { const t = new Date(Date.UTC(y, m - 1, d)); return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d; };

// birth = { y, m, d, first?, last? } · today = { y, m, d } (วันนี้ตามเวลาไทย)
export function numerologyDeep(birth, today, opts = {}) {
  const { y, m, d } = birth;
  if (![y, m, d].every(Number.isInteger) || !validDate(y, m, d)) return null;
  const lifePath = lifePathDeep(y, m, d);
  const bm = reduceKeep(d);
  const birthday = { day: d, root: digitRoot(d), masters: d > 9 && masterOf(bm) ? [{ n: bm, method: d === bm ? 'day' : 'reduce' }] : [] };
  const name = nameNumbers(birth.first, birth.last, opts);
  const maturity = name.computed ? { root: digitRoot(lifePath.root + name.expression.root) } : null;
  const cycles = today ? {
    personalYear: personalYear(m, d, today.y), personalMonth: personalMonth(m, d, today.y, today.m), personalDay: personalDay(m, d, today.y, today.m, today.d),
    universalYear: universalYear(today.y), year: today.y, month: today.m, day: today.d,
  } : null;
  return { lifePath, birthday, name, expression: name.computed ? name.expression : null, soulUrge: name.computed ? name.soulUrge : null, personality: name.computed ? name.personality : null, maturity, cycles };
}

// ---------- ข้อความสำหรับแม่หมอ AI ----------
const METHOD_TH = { component: 'ลดเดือน/วัน/ปีทีละส่วนแล้วรวม', digits: 'รวมทุกหลักของวันเกิด', total: 'รวมทั้งชื่อก่อนแล้วลด', parts: 'ลดทีละคำแล้วรวม', reduce: 'ลดเลขวันที่', day: 'วันที่เองเป็นเลขมาสเตอร์' };
export function numerologyDeepText(r) {
  if (!r) return '';
  const nums = kbRows('numerologyNumbers'), roles = kbRows('numerologyRoles');
  const meanOf = (n) => nums.find((x) => x.n === String(n));
  const draft = kbReviewed('numerologyNumbers') && kbReviewed('numerologyRoles') ? '' : ' [ความหมายเป็นร่าง]';
  const fmt = (label, x, role) => {
    const base = `${label} เลขหลักเดียว ${x.root} (${meanOf(x.root).th}: ${meanOf(x.root).mean})`;
    const ms = (x.masters || []).map((mm) => `เลขมาสเตอร์ ${mm.n} ถ้าถือแบบ "${METHOD_TH[mm.method]}"`);
    return `  - ${base}${ms.length ? ` · สำนักต่างกัน: ${ms.join(' / ')} (ความหมาย ${meanOf(ms.length ? x.masters[0].n : x.root).mean}) — อย่าตัดสินเอง ให้บอกว่าเป็นไปได้ทั้งสองแบบ` : ''} · ความหมายตำแหน่ง: ${role}`;
  };
  const lines = [`เลขศาสตร์พิธากอรัสเชิงลึก (Pythagorean · ระบบคำนวณแล้ว ห้ามคำนวณใหม่หรือเดาเอง): ถ้าต่างจากบรรทัด "เลขศาสตร์สากล" ด้านบน ให้ยึดบรรทัดนี้ซึ่งระบุสำนักชัดเจน`];
  lines.push(fmt('เลขเส้นทางชีวิต', r.lifePath, roles[0].mean));
  lines.push(`  - เลขวันเกิด วันที่ ${r.birthday.day} → เลขหลักเดียว ${r.birthday.root}${r.birthday.masters.length ? ` · สำนักต่างกัน: เลขมาสเตอร์ ${r.birthday.masters[0].n} ถ้าลดเลขวันที่โดยเก็บเลขมาสเตอร์` : ''} · ความหมายตำแหน่ง: ${roles[4].mean}`);
  if (r.name.computed) {
    lines.push(fmt('เลขชื่อ (Expression)', r.expression, roles[1].mean));
    if (r.soulUrge) { lines.push(fmt('เลขใจปรารถนา (Soul Urge · สระ)', r.soulUrge, roles[2].mean)); lines.push(fmt('เลขบุคลิก (Personality · พยัญชนะ)', r.personality, roles[3].mean)); }
    lines.push(`  - เลขวุฒิภาวะ (Maturity) เลขหลักเดียว ${r.maturity.root} · ความหมายตำแหน่ง: ${roles[5].mean}`);
    r.name.notes.forEach((n) => lines.push(`  หมายเหตุ: ${n}`));
  }
  r.name.pending.forEach((p) => lines.push(`  ⚠ ${p}`));
  if (r.cycles) lines.push(`  - ปีส่วนตัว (วันนี้ ${r.cycles.day}/${r.cycles.month}/${r.cycles.year}): ปี ${r.cycles.personalYear} · เดือน ${r.cycles.personalMonth} · วัน ${r.cycles.personalDay} · ปีสากล ${r.cycles.universalYear} (รอบส่วนตัวไม่ใช้เลขมาสเตอร์ · ปีส่วนตัวเปลี่ยนที่ 1 ม.ค. บางสำนักเปลี่ยนที่วันเกิด)`);
  lines.push(`  ความหมายเลข${draft}: ${nums.slice(0, 9).map((x) => `${x.n} ${x.th} ${x.mean}`).join(' · ')}`);
  lines.push('  ยังไม่คำนวณ (ห้ามเดาหรือต่อเอง เพราะไม่พบแหล่งยืนยัน/แต่ละสำนักต่างกัน): ยอดและอุปสรรคชีวิต (Pinnacle/Challenge) · เลขทัศนคติ · เลขหนี้กรรม');
  lines.push('  ข้อกำหนด: ตีความเป็นแนวโน้ม ไม่ฟันธง · ไม่ทำนายความตายหรือโรคร้าย · ไม่ใช้เป็นเลขเสี่ยงโชค ไม่ให้เลขเด็ดหรือเลขหวย · พูดถึงเฉพาะสิ่งที่ระบบคำนวณให้ไว้');
  return lines.join('\n');
}
