// ===== 梅花易數 (ไหเฮวาอี้ซู่ · เซ่าย่งแห่งซ่งเหนือ) =====
// ผังของ "เวลาหนึ่ง" (ไม่ใช่ดวงกำเนิด) ใช้ดูเรื่องที่ถาม ณ เวลาที่ถาม · ใช้เวลาตามนาฬิกาไทย
// สูตร (ตรงกับต้นฉบับ 《梅花易數》 卷一/卷三 ตามที่อ่านจาก Wikisource zh และตัวอย่างในหนังสือ — ตรวจใน tests/meihua.test.mjs):
//   · เลขก่อนฟ้า 先天: 乾1 兌2 離3 震4 巽5 坎6 艮7 坤8 · ผลหาร 8 เหลือ 0 = 坤 (8) · ผลหาร 6 เหลือ 0 = 動爻 ที่ 6 (ธรรมเนียมทั่วไป ต้นฉบับไม่ระบุ)
//   · 年月日時起卦: 上卦 = (เลขปี + เดือน + วัน) mod 8 · 下卦 = (ปี + เดือน + วัน + ยาม) mod 8 · 動爻 = ผลรวมทั้งสี่ (ไม่ลด) mod 6
//     เลขปี/ยาม: 子=1 … 亥=12 · เดือน 1–12 · วัน 1–30
//   · 體用: ไตรลักษณ์ที่มี 動爻 = 用 · อีกตัว = 體 · ห้าธาตุ: 乾兌 ทอง · 離 ไฟ · 震巽 ไม้ · 坎 น้ำ · 艮坤 ดิน · ดู生剋ของ 體 กับ 用/互/變
//   · 互卦: เส้น 2–4 เป็นล่าง · เส้น 3–5 เป็นบน · 乾坤無互 (乾/坤 บริสุทธิ์ ใช้ 互 ของ 變卦) · 變卦: พลิก 動爻
//   · 數字起卦: ตัวเลข 2 จำนวน → 上卦 = n1 mod 8 · 下卦 = n2 mod 8 · 動爻 = (n1+n2) mod 6 เป็นธรรมเนียมทั่วไป (ต้นฉบับไม่ได้ระบุสูตรเฉพาะ)
// ✘ ต้นฉบับไม่ระบุ จึงยังไม่คำนวณจนกว่าเลือกสำนัก (meihuaByTime opts): เดือนอธิกมาสจีน (leapRule: 'same') · ชั่วยามชวดดึก 23:00–23:59 (lateZi: 'next' | 'same')
//   ใช้ปฏิทินจันทรคติจีน (ตรุษจีนเปลี่ยนปี) ตามธรรมเนียม · ต้นฉบับไม่ได้ระบุ
// ✘ ยังไม่คำนวณ (ไม่เดา): 旺衰 ตามฤดู · 外應 · 萬物屬類 · การตัดสินดีร้าย — ระบบรายงานเฉพาะความสัมพันธ์ห้าธาตุ
import { hexagrams } from './iching.js';
import { chineseLunar } from './cnlunar.js';
import { shichen } from './ziwei.js';
import { kbRows, kbReviewed } from './kb.js';

export const TRIGRAM_NAMES = ['乾', '兌', '離', '震', '巽', '坎', '艮', '坤'];
export const ELEMENT_OF = { 乾: '金', 兌: '金', 離: '火', 震: '木', 巽: '木', 坎: '水', 艮: '土', 坤: '土' };
const BITS = { 乾: '111', 兌: '110', 離: '101', 震: '100', 巽: '011', 坎: '010', 艮: '001', 坤: '000' }; // เส้นจากล่างขึ้นบน
const IMAGE = { 乾: '天', 兌: '澤', 離: '火', 震: '雷', 巽: '風', 坎: '水', 艮: '山', 坤: '地' };
const GEN = { 金: '水', 水: '木', 木: '火', 火: '土', 土: '金' }; // 相生
const KE = { 金: '木', 木: '土', 土: '水', 水: '火', 火: '金' }; // 相克
const REL_KEYS = ['yong_gen_ti', 'ti_gen_yong', 'same', 'yong_ke_ti', 'ti_ke_yong'];

export const MEIHUA_DEFAULTS = { leapRule: null, lateZi: null };

// ความสัมพันธ์ของ 體 (ธาตุ ti) กับอีกฝ่าย (ธาตุ other)
export function relationOf(ti, other) {
  if (ti === other) return 'same';
  if (GEN[ti] === other) return 'ti_gen_yong';
  if (GEN[other] === ti) return 'yong_gen_ti';
  if (KE[ti] === other) return 'ti_ke_yong';
  return 'yong_ke_ti';
}

const rem = (n, m) => { const r = n % m; return r === 0 ? m : r; }; // เศษ 0 = ตัวหาร
const flipAt = (bits, i) => bits.slice(0, i) + (bits[i] === '1' ? '0' : '1') + bits.slice(i + 1);

// upperN/lowerN = เลขไตรลักษณ์ 1–8 · moving = เส้นที่ 1–6 นับจากล่าง
export function castHexagram(upperN, lowerN, moving) {
  const H = hexagrams();
  const byBits = (b) => H.find((h) => h.bits === b);
  const upper = TRIGRAM_NAMES[upperN - 1], lower = TRIGRAM_NAMES[lowerN - 1];
  const benBits = BITS[lower] + BITS[upper];
  const bianBits = flipAt(benBits, moving - 1);
  const huOf = (b) => byBits(b.slice(1, 4) + b.slice(2, 5));
  const pure = benBits === '111111' || benBits === '000000';
  const inUpper = moving >= 4;
  const yongT = inUpper ? upper : lower, tiT = inUpper ? lower : upper;
  const tiEl = ELEMENT_OF[tiT];
  const hu = huOf(pure ? bianBits : benBits);
  const bian = byBits(bianBits);
  const bianChanged = inUpper ? bian.upper : bian.lower;
  return {
    upperN, lowerN, upper, lower, moving,
    ben: byBits(benBits), bian, hu, huFrom: pure ? 'bian' : 'ben',
    ti: { trigram: tiT, element: tiEl, position: inUpper ? 'lower' : 'upper' },
    yong: { trigram: yongT, element: ELEMENT_OF[yongT], position: inUpper ? 'upper' : 'lower' },
    tiyong: relationOf(tiEl, ELEMENT_OF[yongT]),
    huRel: [hu.upper, hu.lower].map((t) => ({ trigram: t, rel: relationOf(tiEl, ELEMENT_OF[t]) })),
    bianRel: { trigram: bianChanged, rel: relationOf(tiEl, ELEMENT_OF[bianChanged]) },
  };
}

// เลขปี เดือน วัน ยาม ตามต้นฉบับ (ปี 子=1…亥=12 · ยาม 子=1…亥=12)
export function castByTimeNumbers(yearNo, monthNo, dayNo, hourNo) {
  const s3 = yearNo + monthNo + dayNo, total = s3 + hourNo;
  return { method: 'time', yearNo, monthNo, dayNo, hourNo, total, ...castHexagram(rem(s3, 8), rem(total, 8), rem(total, 6)), computed: true, pending: [], notes: [] };
}

export function meihuaByNumbers(n1, n2) {
  if (![n1, n2].every((n) => Number.isInteger(n) && n >= 1)) return null;
  return {
    method: 'numbers', n1, n2, total: n1 + n2, ...castHexagram(rem(n1, 8), rem(n2, 8), rem(n1 + n2, 6)), computed: true, pending: [],
    notes: ['ตั้งจากตัวเลข 2 จำนวนตามธรรมเนียมทั่วไปของ梅花易數 (ต้นฉบับไม่ได้ระบุสูตรสำหรับตัวเลขสองจำนวนโดยเฉพาะ) · ตัวเลขแรก = ไตรลักษณ์บน ตัวที่สอง = ไตรลักษณ์ล่าง ผลรวม = 動爻'],
  };
}

// y m d hour minute = เวลาไทย · ปีนอกช่วงปฏิทินจีน → null
export function meihuaByTime(y, m, d, hour, minute = 0, opts = {}) {
  const o = { ...MEIHUA_DEFAULTS, ...opts };
  const first = chineseLunar(y, m, d);
  if (!first) return null;
  const pending = [], notes = [];
  const base = { computed: false, method: 'time', pending, notes };
  const sh = shichen(hour, minute);
  if (!sh) { pending.push('ไม่ทราบเวลา จึงยังไม่คำนวณ梅花易數แบบเวลา (ต้องใช้ชั่วยาม)'); return base; }
  let lunar = first;
  if (sh.late) {
    if (o.lateZi === 'next') {
      const t = new Date(Date.UTC(y, m - 1, d + 1));
      lunar = chineseLunar(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate());
      if (!lunar) return null;
      notes.push('เวลา 23:00–23:59 (ชวดดึก) ระบบนับเป็นยามชวดของวันถัดไป · บางสำนักนับเป็นวันเดิม');
    } else if (o.lateZi === 'same') notes.push('เวลา 23:00–23:59 (ชวดดึก) ระบบนับเป็นยามชวดของวันเดิม · บางสำนักนับเป็นวันถัดไป');
    else { pending.push('เวลา 23:00–23:59 (ชวดดึก): ต้นฉบับไม่ระบุว่านับเป็นวันเดิมหรือวันถัดไป จึงยังไม่คำนวณ รอเจ้าของระบบเลือกสำนัก'); return base; }
  }
  if (lunar.leap) {
    if (o.leapRule === 'same') notes.push('เดือนอธิกมาสจีน ระบบใช้เลขเดือนเดียวกับเดือนปกติ · ต้นฉบับไม่ได้ระบุ บางสำนักนับต่างกัน');
    else { pending.push(`เดือนอธิกมาสจีน (เดือน ${lunar.month} อธิก): ต้นฉบับไม่ระบุวิธีนับ จึงยังไม่คำนวณ รอเจ้าของระบบเลือกสำนัก`); return base; }
  }
  notes.push('ใช้ปฏิทินจันทรคติจีน (ปีเปลี่ยนที่ตรุษจีน) และเวลานาฬิกาไทยตามที่ได้รับ · ต้นฉบับไม่ได้ระบุปฏิทินและเขตเวลา');
  const r = castByTimeNumbers(lunar.yearBranch + 1, lunar.month, lunar.day, sh.index + 1);
  r.notes.push(...notes);
  return r;
}

// ---------- ข้อความสำหรับแม่หมอ AI ----------
const hexName = (h) => (h.upper === h.lower ? h.zh : `${IMAGE[h.upper]}${IMAGE[h.lower]}${h.zh}`);
export function meihuaText(r) {
  if (!r) return '';
  const guard = 'ข้อกำหนด: ตีความเป็นแนวโน้ม ไม่ตัดสินว่าดีหรือร้ายเด็ดขาด · ไม่ทำนายความตาย โรคร้าย หรือเลขเสี่ยงโชค · พูดถึงเฉพาะสิ่งที่ระบบคำนวณให้ไว้';
  const stdNo = 'ยังไม่คำนวณ (ห้ามเดาหรือต่อเอง): กำลังของไตรลักษณ์ตามฤดู (旺衰) · สัญญาณภายนอก (外應) · หมวดสิ่งของตามไตรลักษณ์ · การตัดสินดีร้าย';
  if (!r.computed) return ['梅花易數 (ไหเฮวาอี้ซู่): ยังไม่คำนวณ', ...r.pending.map((p) => `  ⚠ ${p}`), `  ${stdNo}`].join('\n');
  const tri = kbRows('meihuaTrigrams'), rel = kbRows('meihuaRelations');
  const T = (t) => tri[TRIGRAM_NAMES.indexOf(t)];
  const R = (k) => rel[REL_KEYS.indexOf(k)];
  const draft = kbReviewed('meihuaTrigrams') && kbReviewed('meihuaRelations') ? '' : ' [ความหมายเป็นร่าง]';
  const how = r.method === 'time'
    ? `起卦จากเวลา (ปีจันทรคติจีน): เลขปี ${r.yearNo} + เดือน ${r.monthNo} + วัน ${r.dayNo} = ${r.yearNo + r.monthNo + r.dayNo} → ไตรลักษณ์บน · บวกเลขยาม ${r.hourNo} = ${r.total} → ไตรลักษณ์ล่าง และ 動爻 (${r.total} หาร 6)`
    : `起卦จากตัวเลข ${r.n1} และ ${r.n2} (รวม ${r.total})`;
  const lines = [
    `梅花易數 (ไหเฮวาอี้ซู่ · ระบบคำนวณแล้ว ห้ามคำนวณใหม่หรือเดาเอง · ผังของ${r.method === 'time' ? 'เวลาที่ถาม' : 'ตัวเลขที่ให้'}): ${how}`,
    `  ไตรลักษณ์บน ${r.upper} (${T(r.upper).th} · ธาตุ${ELEMENT_OF[r.upper]}) · ล่าง ${r.lower} (${T(r.lower).th} · ธาตุ${ELEMENT_OF[r.lower]}) · 動爻 เส้นที่ ${r.moving}`,
    `  本卦 ฉบับที่ ${r.ben.n} ${hexName(r.ben)} ${r.ben.th} — ${r.ben.mean}`,
    `  互卦 (${r.huFrom === 'bian' ? 'ฉบับหลักเป็น乾/坤 บริสุทธิ์ ไม่มี互 ใช้互ของ變卦ตามตำรา' : 'จากเส้น 2–4 และ 3–5'}) ฉบับที่ ${r.hu.n} ${hexName(r.hu)} ${r.hu.th} — ${r.hu.mean}`,
    `  變卦 (พลิก動爻) ฉบับที่ ${r.bian.n} ${hexName(r.bian)} ${r.bian.th} — ${r.bian.mean}`,
    `  體 (ฝ่ายเรา, ไตรลักษณ์ที่ไม่มี動爻) ${r.ti.trigram} ธาตุ${r.ti.element} — ${T(r.ti.trigram).mean} · 用 (เรื่องที่เกิดขึ้น, ไตรลักษณ์ที่มี動爻) ${r.yong.trigram} ธาตุ${r.yong.element} — ${T(r.yong.trigram).mean}`,
    `  ความสัมพันธ์ห้าธาตุ 體กับ用: ${R(r.tiyong).zh} (${R(r.tiyong).th}) — ${R(r.tiyong).mean}`,
    `  互卦เทียบ體: ${r.huRel.map((x) => `${x.trigram} ธาตุ${ELEMENT_OF[x.trigram]} → ${R(x.rel).zh}`).join(' · ')} · 變卦 (ไตรลักษณ์ที่เปลี่ยน) เทียบ體: ${r.bianRel.trigram} ธาตุ${ELEMENT_OF[r.bianRel.trigram]} → ${R(r.bianRel.rel).zh}`,
    `  น้ำหนักตามตำรา: 用 = ผลที่เห็นเร็ว · 互 = ช่วงกลาง · 變 = ผลปลายทาง${draft}`,
    ...r.notes.map((n) => `  หมายเหตุ: ${n}`),
    `  ${stdNo}`,
    `  ${guard}`,
  ];
  return lines.join('\n');
}
