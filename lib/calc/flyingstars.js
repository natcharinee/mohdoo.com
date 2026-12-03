// ===== ดาวเหินรายเดือน/รายวัน (紫白九星) =====
// ต่อจากดาวเหินประจำปีใน fengshui.js · เส้นทางเหิน (順飛): กลาง → 乾 → 兌 → 艮 → 離 → 坎 → 坤 → 震 → 巽 ด้วยเลขเรียงขึ้น
// ✔ รายเดือน (ตรงกัน): ดาวกลางของเดือนตามกิ่งปีจีน: ปี 子午卯酉 เดือนแรก (寅) = 8 · ปี 辰戌丑未 = 5 · ปี 寅申巳亥 = 2 แล้วลดทีละ 1 ทุกเดือน (วน 1→9)
//   เดือนตัดตามสารทจีน (立春 = เดือน 寅 เดือนที่ 1) ตามเวลาดวงอาทิตย์จริง · ปีจีนตัดที่ลี่ชุน (เหมือนดาวเหินประจำปีเดิม)
//   ตรวจกับตารางเอกสารของ 6tail/lunar-javascript (九星值月速查表) ใน tests/flying-stars.test.mjs
// ✘ รายวัน: ไม่มีแหล่งที่สองและสำนักต่างกัน → ยังไม่คำนวณเป็นค่าเริ่มต้น · เปิดได้ด้วย dayRule: 'nearest'
//   กฎของ 6tail/lunar-javascript: วัน 甲子 ที่ใกล้ 冬至 ที่สุด = 一白 แล้วเรียงขึ้นวันละ 1 · วัน 甲子 ที่ใกล้ 夏至 ที่สุด = 九紫 แล้วเรียงลงวันละ 1 (ไลบรารีนั้นระบุว่าเลือกกฎนี้หลังเปรียบเทียบวิธีอื่น)
//   นับตามวันที่ปฏิทิน (เที่ยงคืน) ไม่ใช่ 23:00 · วันอายัน 冬至/夏至 ตามเวลา UTC+8
// ✘ ยังไม่คำนวณ: ดาวเหินรายยาม (เจอแหล่งเดียวและมีข้อสงสัยเรื่องช่วงต้นปี) · ผลดีร้ายของแต่ละทิศในบ้านจริง (ต้องรู้ทิศหันบ้านและผังบ้าน)
import { julianDay, sunLongitude, sunReaches, norm } from './astro.js';
import { chineseYear, dayPillar, BRANCHES } from './chinese.js';
import { kbRows } from './kb.js';

export const DAY_RULE_DEFAULT = null; // 'nearest' เมื่อเจ้าของเลือกสำนักแล้ว
const DIR_TH = { C: 'กลางบ้าน', NW: 'ตะวันตกเฉียงเหนือ', W: 'ตะวันตก', NE: 'ตะวันออกเฉียงเหนือ', S: 'ใต้', N: 'เหนือ', SW: 'ตะวันตกเฉียงใต้', E: 'ตะวันออก', SE: 'ตะวันออกเฉียงใต้' };
const PATH = ['C', 'NW', 'W', 'NE', 'S', 'N', 'SW', 'E', 'SE'];
const mod = (n, m) => ((n % m) + m) % m;
const TZ = 7; // เวลาไทย (เวลานาฬิกาที่ได้รับ)

// ดาวกลางของเดือน: branch = กิ่งปีจีน (子 = 0) · monthNo 1–12 (寅 = 1)
export function monthCenter(branch, monthNo) {
  const base = { 0: 8, 6: 8, 3: 8, 9: 8, 4: 5, 10: 5, 1: 5, 7: 5, 2: 2, 8: 2, 5: 2, 11: 2 }[branch];
  return mod(base - 1 - (monthNo - 1), 9) + 1;
}

// เหินจากดาวกลาง → 9 ตำแหน่ง
export function flyFrom(center) {
  const S = kbRows('stars');
  return PATH.map((code, i) => {
    const star = mod(center - 1 + i, 9) + 1;
    const row = S.find((x) => x.star === star);
    return { code, pos: DIR_TH[code], star, name: row.name, meaning: row.meaning };
  });
}

const localJD = (y, m, d, h, mi) => julianDay(Date.UTC(y, m - 1, d, h, mi) - TZ * 3600e3);

export function flyingMonth(y, m, d, hour = NaN, minute = 0) {
  const notes = [];
  const known = Number.isFinite(hour);
  const jd = localJD(y, m, d, known ? hour : 12, known ? minute : 0);
  const rel = norm(sunLongitude(jd) - 315);
  const monthNo = Math.floor(rel / 30) + 1; // 寅 = 1 เริ่มที่ 立春
  const cy = chineseYear(jd, y);
  const yearBranch = mod(cy - 4, 12);
  const into = rel % 30;
  if (!known) notes.push('ไม่ทราบเวลา ใช้เที่ยงวัน ถ้าเกิดวันเปลี่ยนสารทจีน เดือนอาจเป็นของเดือนข้างเคียง');
  else if (into < 0.05 || 30 - into < 0.05) notes.push('ใกล้รอยต่อสารทจีน (ภายในราว 1 ชั่วโมง) เดือนอาจเป็นของเดือนข้างเคียง ควรให้ผู้รู้ตรวจ');
  const center = monthCenter(yearBranch, monthNo);
  return { computed: true, chineseYear: cy, yearBranch, monthNo, monthLabel: `${BRANCHES[(monthNo + 1) % 12]}月`, center, stars: flyFrom(center), notes };
}

// ---------- รายวัน (กฎ 甲子ใกล้อายัน) ----------
const dayNo = (y, m, d) => Math.floor(Date.UTC(y, m - 1, d) / 86400000);
const fromDayNo = (n) => { const t = new Date(n * 86400000); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() }; };
const jiaziIdx = (y, m, d) => { const p = dayPillar(y, m, d); for (let k = 0; k < 60; k++) if (k % 10 === p.stem && k % 12 === p.branch) return k; return -1; };
// อายัน (UTC+8) → วัน 甲子 ที่ใกล้ที่สุด (ก่อนหรือหลัง) · kind: 'winter' (冬至 ธ.ค. ของ year) | 'summer' (夏至 มิ.ย.)
export function solsticeAnchor(year, kind) {
  const jd = kind === 'winter' ? sunReaches(270, julianDay(Date.UTC(year, 11, 21))) : sunReaches(90, julianDay(Date.UTC(year, 5, 21)));
  const day = Math.floor(jd + 0.5 + 8 / 24 - 2440588) + 0; // วันที่ปฏิทิน UTC+8 เป็นเลขวัน (ตั้งแต่ 1970-01-01)
  const s = fromDayNo(day);
  const idx = jiaziIdx(s.y, s.m, s.d);
  const offsetDays = idx > 29 ? 60 - idx : -idx;
  return { ...fromDayNo(day + offsetDays), offsetDays, kind };
}

export function flyingDay(y, m, d, opts = {}) {
  const rule = opts.dayRule ?? DAY_RULE_DEFAULT;
  if (rule !== 'nearest') {
    return { computed: false, pending: ['ดาวเหินรายวัน (日紫白): ยังไม่คำนวณ เพราะกฎการตั้งต้นแต่ละสำนักต่างกันและมีแหล่งยืนยันเพียงแหล่งเดียว รอเจ้าของระบบเลือกสำนัก'] };
  }
  const anchors = [];
  for (const yr of [y - 1, y, y + 1]) for (const kind of ['winter', 'summer']) { const a = solsticeAnchor(yr, kind); anchors.push({ ...a, n: dayNo(a.y, a.m, a.d) }); }
  anchors.sort((a, b) => a.n - b.n);
  const n = dayNo(y, m, d);
  const a = [...anchors].reverse().find((x) => x.n <= n);
  const since = n - a.n;
  const center = a.kind === 'winter' ? (since % 9) + 1 : 9 - (since % 9);
  return {
    computed: true, center, stars: flyFrom(center), dun: a.kind === 'winter' ? 'yang' : 'yin',
    anchor: { y: a.y, m: a.m, d: a.d, kind: a.kind }, daysSinceAnchor: since, pending: [],
    notes: ['ใช้กฎของไลบรารี 6tail/lunar-javascript (甲子ที่ใกล้ 冬至 = 一白 · ใกล้ 夏至 = 九紫) ซึ่งเป็นแหล่งเดียว · นับตามวันที่ปฏิทิน ไม่ใช่ 23:00'],
  };
}

export function flyingNow(y, m, d, hour, minute, opts = {}) {
  return { month: flyingMonth(y, m, d, hour, minute), day: flyingDay(y, m, d, opts) };
}

// ---------- ข้อความสำหรับแม่หมอ AI ----------
export function flyingStarsText(f) {
  if (!f) return '';
  const row = (r) => r.stars.map((s) => `${s.pos} ${s.star}`).join(' · ');
  const center = (r) => `${r.stars[0].name} — ${r.stars[0].meaning}`;
  const lines = [`ดาวเหินรายเดือน/รายวัน (紫白 · ระบบคำนวณแล้ว ห้ามคำนวณใหม่หรือเดาเอง): เดือน${f.month.monthLabel} (เดือนจีนที่ ${f.month.monthNo} ตามสารทจีน · ปีจีน ${f.month.chineseYear}) ดาวกลาง ${f.month.center} (${center(f.month)}) · ตำแหน่ง: ${row(f.month)}`];
  f.month.notes.forEach((n) => lines.push(`  หมายเหตุ: ${n}`));
  if (f.day.computed) {
    const a = f.day.anchor;
    lines.push(`  ดาวเหินรายวัน: ดาวกลาง ${f.day.center} (${center(f.day)}) · ${f.day.dun === 'yang' ? 'เดินขึ้นหลัง冬至' : 'เดินลงหลัง夏至'} นับจากวัน甲子 ${a.d}/${a.m}/${a.y} · ตำแหน่ง: ${row(f.day)}`);
    f.day.notes.forEach((n) => lines.push(`  หมายเหตุ: ${n}`));
  } else f.day.pending.forEach((p) => lines.push(`  ⚠ ${p}`));
  lines.push('  ยังไม่คำนวณ (ห้ามเดาหรือต่อเอง): ดาวเหินรายยาม · ผลดีร้ายของแต่ละทิศในบ้านจริง (ต้องรู้ทิศหันบ้านและผังบ้าน) · ใช้ดาวในตำแหน่งเทียบกับทิศ ไม่ใช่ตัดสินผล');
  lines.push('  ข้อกำหนด: ตีความเป็นแนวโน้ม ไม่ตัดสินดีร้ายเด็ดขาด · ไม่ทำนายความตาย โรคร้าย หรือเลขเสี่ยงโชค · พูดถึงเฉพาะสิ่งที่ระบบคำนวณให้ไว้');
  return lines.join('\n');
}
