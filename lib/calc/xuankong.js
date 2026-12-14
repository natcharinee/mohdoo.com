// ===== ผังดาวเหินประจำบ้าน (玄空飛星: 運盤 · 山星 · 向星) และการจับคู่ 八宅 กับทิศหันหน้าบ้าน =====
// ต่อจากเลขกั้ว/ดาวเหินประจำปีใน fengshui.js และดาวเหินรายเดือนใน flyingstars.js
// ✔ คำนวณ: ภูเขา 24 山 จากองศาหันหน้าบ้าน · รอบ運 (元運 ตัดที่ลี่ชุน) · ผังรอบ · ดาวภูเขา · ดาวน้ำ(ดาวหน้า) · รูปแบบ 4 แบบ · ซ้อนดาวประจำปี · จับคู่ 八宅 กับเลขกั้วเจ้าของ
//   กฎบิน: ดาวรอบเข้ากลางแล้วบินเรียงขึ้น(順)ตามเส้นทางลั่วซู · ดาวภูเขา = ดาวรอบที่วังหลัง(นั่ง) · ดาวน้ำ = ดาวรอบที่วังหน้า(หัน)
//   ทิศบิน: ดูวังลั่วซูของเลขที่เข้ากลาง (เลข 5 ใช้เลขรอบแทน) มี 3 ภูเขาเรียง 地元·天元·人元 · เลขคี่ = 陽·陰·陰 · เลขคู่ = 陰·陽·陽
//   แล้วเลือกภูเขาลำดับเดียวกับภูเขาจริงที่หัน/นั่ง · 陽 = บินเรียงขึ้น · 陰 = บินถอยหลัง
//   ตรวจกับผังของเครื่องคำนวณ Skillon 6 ผัง (8 运 หัน 丙/午/坤 · 9 运 หัน 丙/坤 · 7 运 หัน 子) และตาราง 24 山 ของ Wikipedia ใน tests/xuankong.test.mjs
// ✘ ไม่คำนวณ: 兼向 และตารางแทนดาว 替卦 (ถ้าหันห่างกึ่งกลางภูเขา ผังนี้จะเป็นผัง正向 ซึ่งอาจไม่ตรงสำนักที่ใช้ 替卦) · ผลต่อห้อง/ชั้น/ประตูแต่ละบาน · ผลของน้ำ ถนน ภูเขารอบบ้านจริง · ยามและวัน
import { julianDay } from './astro.js';
import { chineseYear } from './chinese.js';
import { annualStars } from './fengshui.js';
import { kbRows } from './kb.js';
import { XK_PATTERNS_DATA } from './data/xuankong-data.js';

const mod = (n, m) => ((n % m) + m) % m;
const TZ = 7; // เวลาไทย
// 24 山 เรียงตามเข็มนาฬิกาจากเหนือ · 子 อยู่กึ่งกลาง 0° (352.6°–7.5°) ภูเขาละ 15°
export const MOUNTAINS = ['子', '癸', '丑', '艮', '寅', '甲', '卯', '乙', '辰', '巽', '巳', '丙', '午', '丁', '未', '坤', '申', '庚', '酉', '辛', '戌', '乾', '亥', '壬'];
// 8 วัง เรียงตามเข็มจากเหนือ แต่ละวังมี 3 ภูเขา (地元·天元·人元) และเลขลั่วซูของวัง
const PAL = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
const PAL_NUM = [1, 8, 3, 4, 9, 2, 7, 6];
const PATH = ['C', 'NW', 'W', 'NE', 'S', 'N', 'SW', 'E', 'SE'];
const DIR_TH = { C: 'กลางบ้าน', N: 'เหนือ', NE: 'ตะวันออกเฉียงเหนือ', E: 'ตะวันออก', SE: 'ตะวันออกเฉียงใต้', S: 'ใต้', SW: 'ตะวันตกเฉียงใต้', W: 'ตะวันตก', NW: 'ตะวันตกเฉียงเหนือ' };
const YUAN = ['地元', '天元', '人元'];
const CENTER_MOUNTAIN = { N: 0, NE: 3, E: 6, SE: 9, S: 12, SW: 15, W: 18, NW: 21 }; // ภูเขากึ่งกลางวัง (天元)
const OFFCENTER_DEG = 4.5; // หันห่างกึ่งกลางภูเขาเกินนี้ถือว่าเป็น兼向 (ค่าประมาณ สำนักต่างกัน)

export const XK_PATTERNS = Object.fromEntries(XK_PATTERNS_DATA.map((x) => [x.pattern, x.name]));

const polarityPattern = (n) => (n % 2 === 1 ? [true, false, false] : [false, true, true]); // เลขคี่ 陽陰陰 · เลขคู่ 陰陽陽

function mountainInfo(i) {
  const k = (i + 1) % 24;
  const pi = Math.floor(k / 3), pos = k % 3;
  return { mountain: MOUNTAINS[i], index: i, palace: PAL[pi], yuan: YUAN[pos], pos, yang: polarityPattern(PAL_NUM[pi])[pos], degrees: i * 15 };
}

// องศา (0 = เหนือ นับตามเข็ม) → ภูเขา · ช่วงบน inclusive: 子 = 352.6–7.5 · 癸 = 7.6–22.5
export function mountainAt(deg) {
  const d = mod(deg, 360);
  return mountainInfo(mod(Math.ceil((d - 7.5) / 15), 24));
}

// รอบ 運 1–9 ตามปีจีน (ลี่ชุน) · รอบละ 20 ปี เริ่ม 1864 = 1 · 2024 = 9
export function periodOf(y, m = 7, d = 1) {
  const jd = julianDay(Date.UTC(y, m - 1, d, 12, 0) - TZ * 3600e3);
  const cy = chineseYear(jd, y);
  return 1 + mod(Math.floor((cy - 1864) / 20), 9);
}

function fly(center, forward) {
  const o = {};
  PATH.forEach((c, i) => { o[c] = mod(center - 1 + (forward ? i : -i), 9) + 1; });
  return o;
}
// ทิศบินของดาวที่เข้ากลาง: ดูขั้วของภูเขาจริง (ลำดับ地/天/人) ในรูปแบบของเลขนั้น · เลข 5 ใช้รูปแบบของเลขรอบ
const flightForward = (star, period, pos) => polarityPattern(star === 5 ? period : star)[pos];

export function classifyPattern(pal, sitCode, faceCode, period) {
  const s = pal[sitCode], f = pal[faceCode];
  if (f.mountain === period && f.water === period) return 'shuangXingHuiXiang';
  if (s.mountain === period && s.water === period) return 'shuangXingHuiZuo';
  if (s.mountain === period && f.water === period) return 'wangShanWangXiang';
  if (f.mountain === period && s.water === period) return 'shangShanXiaShui';
  return null;
}

const toNum = (v) => (v === null || v === undefined || v === '' || typeof v === 'boolean' ? NaN : Number(v));

// อ่านทิศหันหน้าบ้านจากองศา หรือรหัส 8 ทิศ (N NE E SE S SW W NW) → { f: index ภูเขาที่หัน, byDegrees, offset }
function readFacing(input) {
  const deg = toNum(input.degrees);
  if (Number.isFinite(deg)) {
    const m = mountainAt(deg);
    return { f: m.index, byDegrees: true, offset: mod(deg - m.degrees + 180, 360) - 180 };
  }
  if (typeof input.direction === 'string' && input.direction in CENTER_MOUNTAIN) return { f: CENTER_MOUNTAIN[input.direction], byDegrees: false, offset: 0 };
  return null;
}

// รหัสทิศจากข้อความไทยของฟอร์ม เช่น 'ทิศตะวันออกเฉียงเหนือ' → 'NE' · ไม่รู้ → null
export function thaiDirCode(text) {
  const t = String(text || '');
  const order = [['ตะวันออกเฉียงเหนือ', 'NE'], ['ตะวันออกเฉียงใต้', 'SE'], ['ตะวันตกเฉียงเหนือ', 'NW'], ['ตะวันตกเฉียงใต้', 'SW'], ['เหนือ', 'N'], ['ใต้', 'S'], ['ตะวันออก', 'E'], ['ตะวันตก', 'W']];
  for (const [k, c] of order) if (t.includes(k)) return c;
  return null;
}

// input: { degrees | direction, period | buildYear[, buildMonth, buildDay], year? }
export function houseChart(input = {}) {
  const fc = readFacing(input);
  if (!fc) return null;
  const notes = [];
  let period = toNum(input.period);
  if (!Number.isFinite(period)) {
    const by = toNum(input.buildYear);
    if (!Number.isFinite(by)) return null; // ไม่รู้รอบและไม่รู้ปีสร้าง → ไม่เดา
    const bm = toNum(input.buildMonth), bd = toNum(input.buildDay);
    const hasDay = Number.isFinite(bm) && Number.isFinite(bd);
    period = periodOf(by, hasDay ? bm : 7, hasDay ? bd : 1);
    if (!hasDay && by % 20 === 4) notes.push(`ปี ${by} เป็นปีเปลี่ยนรอบ 運 (ลี่ชุนประมาณ 4 ก.พ.) ระบบใช้กลางปีเป็นรอบ ${period} ถ้าสร้างหรือเข้าอยู่ก่อน 4 ก.พ. ผังจะเป็นของรอบก่อนหน้า ต้องรู้วันที่`);
  }
  if (!Number.isInteger(period) || period < 1 || period > 9) return null;

  const face = mountainInfo(fc.f), sit = mountainInfo((fc.f + 12) % 24);
  const base = fly(period, true);
  const water = fly(base[face.palace], flightForward(base[face.palace], period, face.pos));
  const mount = fly(base[sit.palace], flightForward(base[sit.palace], period, sit.pos));
  const palaces = {};
  const ann = Number.isFinite(toNum(input.year)) ? Object.fromEntries(annualStars(toNum(input.year)).map((a) => [a.code, a.star])) : null;
  for (const c of PATH) palaces[c] = { pos: DIR_TH[c], base: base[c], mountain: mount[c], water: water[c], ...(ann ? { annual: ann[c] } : {}) };

  if (fc.byDegrees) {
    if (Math.abs(fc.offset) > OFFCENTER_DEG) notes.push(`หันห่างกึ่งกลางภูเขา ${face.mountain} ราว ${Math.abs(fc.offset).toFixed(1)}° หลายสำนักถือเป็น兼向 ซึ่งต้องใช้ตารางแทนดาว (替卦) ที่ระบบยังไม่คำนวณ ผังนี้เป็นผัง正向 ของภูเขา ${face.mountain} เท่านั้น ให้ซินแสยืนยัน`);
  } else {
    notes.push('ใช้ทิศ 8 ทิศ (ภูเขากึ่งกลางของทิศนั้น) ซึ่งละเอียดแค่ 45° หน้าบ้านจริงอาจตกภูเขาข้างเคียง ผังอาจต่างออกไป ควรวัดองศาด้วยเข็มทิศ');
  }
  return { period, facing: { ...face, dirTh: DIR_TH[face.palace] }, sitting: { ...sit, dirTh: DIR_TH[sit.palace] }, palaces, pattern: classifyPattern(palaces, sit.palace, face.palace, period), notes };
}

// 八宅: กลุ่มบ้านตามด้านนั่ง เทียบกลุ่มของเลขกั้วเจ้าของ และทิศหน้าบ้านตรงทิศดีของเจ้าของไหม
export function bazhaiMatch(kuaInfo, input = {}) {
  const fc = readFacing(input);
  if (!fc) return null;
  const sit = mountainInfo((fc.f + 12) % 24).palace, face = mountainInfo(fc.f).palace;
  const houseGroup = ['N', 'E', 'SE', 'S'].includes(sit) ? 'กลุ่มตะวันออก' : 'กลุ่มตะวันตก';
  const d = kuaInfo && Array.isArray(kuaInfo.dirs) ? kuaInfo.dirs.find((x) => x.code === face) : null;
  return { houseGroup, sittingDir: sit, facingDir: face, groupMatch: kuaInfo ? kuaInfo.group === houseGroup : null, facingGood: d ? d.good : null };
}

export function xuankongText(chart, opts = {}) {
  if (!chart) return '';
  const S = kbRows('stars');
  const nm = (s) => (S.find((x) => x.star === s) || {}).name || `ดาว ${s}`;
  const f = chart.palaces[chart.facing.palace], s = chart.palaces[chart.sitting.palace];
  const pat = chart.pattern ? kbRows('xkpattern').find((x) => x.pattern === chart.pattern) : null;
  const L = [];
  L.push(`ผังดาวเหินประจำบ้าน (玄空飛星 · ระบบคำนวณแล้ว): รอบ ${chart.period} · หัน ${chart.facing.mountain} (${chart.facing.dirTh}) นั่ง ${chart.sitting.mountain} (${chart.sitting.dirTh})`);
  L.push(`หน้าบ้าน: ดาวภูเขา ${f.mountain} ดาวน้ำ ${f.water} (${nm(f.water)}) · หลังบ้าน: ดาวภูเขา ${s.mountain} (${nm(s.mountain)}) ดาวน้ำ ${s.water}`);
  L.push(`รูปแบบ: ${pat ? `${pat.name} — ${pat.mean}` : 'ไม่เข้ารูปแบบหลักที่ระบบจำแนก (ไม่ต้องตีความว่าดีหรือร้าย)'}`);
  L.push(`ทุกวัง (ภูเขา/น้ำ${chart.palaces.C.annual !== undefined ? '/ดาวปีนี้' : ''}): ${PATH.map((c) => { const p = chart.palaces[c]; return `${p.pos} ${p.mountain}/${p.water}${p.annual !== undefined ? `/${p.annual}` : ''}`; }).join(' · ')}`);
  if (opts.kuaInfo) {
    const b = bazhaiMatch(opts.kuaInfo, { degrees: chart.facing.degrees });
    if (b) L.push(`八宅: บ้านนั่ง${DIR_TH[b.sittingDir]} (${b.houseGroup}) · เจ้าของ ${opts.kuaInfo.group} ${b.groupMatch ? 'เข้ากับบ้าน' : 'ไม่ตรงกลุ่มกับบ้าน'} · ทิศหน้าบ้าน (${DIR_TH[b.facingDir]}) ${b.facingGood ? 'เป็นทิศดีของเจ้าของ' : 'ไม่ใช่ทิศดีของเจ้าของ'} (ทิศหน้าบ้านไม่จำเป็นต้องเป็นทิศประตูหลัก)`);
  }
  for (const n of chart.notes) L.push(`หมายเหตุ: ${n}`);
  L.push('ไม่ได้คำนวณ: 替卦/兼向 · ผลต่อห้อง ชั้น และประตูแต่ละบาน · น้ำ ถนน ภูเขารอบบ้านจริง · ห้ามเดาส่วนที่ไม่ได้คำนวณ ให้ถามลูกค้าหรือแนะนำให้ซินแสดูหน้างาน และอ่านดาวเป็นแนวโน้มไม่ฟันธง');
  return L.join('\n');
}
