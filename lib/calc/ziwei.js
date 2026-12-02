// ===== จื่อเวยโต่วซู่ (紫微斗數) · ผังดวง 12 วัง + ดาวหลัก 14 ดวง + ดาวช่วยที่ตำราตรงกัน =====
// ใช้ปฏิทินจันทรคติ "จีน" (cnlunar.js) ไม่ใช่ปฏิทินไทย · ก้านกิ่งปีนับตามตรุษจีน
// สูตรมาตรฐาน (ตรงกับซอร์สโค้ด iztro และตำราส่วนใหญ่):
//   · วังชะตา 命宮 = เริ่มที่ 寅 ถือเป็นเดือน 1 นับตามเข็มถึงเดือนเกิด แล้วนับทวนเข็มจาก 子 ถึงชั่วยามเกิด
//   · วังกาย 身宮 = จากเดือนเกิด นับตามเข็มด้วยลำดับชั่วยาม · วังอื่น ๆ เรียงทวนเข็มจากวังชะตา (兄弟 夫妻 子女 財帛 疾厄 遷移 交友 官祿 田宅 福德 父母)
//   · ก้านของแต่ละวัง = 五虎遁 จากก้านปีเกิด · 五行局 = นาอิน (納音) ของก้านกิ่งวังชะตา → 水二 木三 金四 土五 火六
//   · 紫微 = จากเลขวันจันทรคติ และเลขห้าธาตุ (หาเลขที่หารลงตัวด้วยการเติม x วัน · ส่วน x คี่ถอยหลัง คู่เดินหน้า) · 天機 −1 · 太陽 −3 · 武曲 −4 · 天同 −5 · 廉貞 −8 (ทวนเข็ม)
//     天府 = สะท้อนแกน 寅–申 ของ 紫微 · 太陰 +1 貪狼 +2 巨門 +3 天相 +4 天梁 +5 七殺 +6 破軍 +10 (ตามเข็ม)
//   · 左輔 辰+(เดือน−1) · 右弼 戌−(เดือน−1) · 文昌 戌−ยาม · 文曲 辰+ยาม · 祿存/擎羊/陀羅 และ 天魁/天鉞 จากก้านปี · 天馬 จากกิ่งปี · 地劫 亥+ยาม · 地空 亥−ยาม
//   · รอบดวงรายปี (ziweiYear): 大限 ปัจจุบัน · 流年 (วังจร ดาวจร สี่ฮั่วปีจร) · 小限 ตามซอร์ส iztro · ยังไม่คำนวณ 流月/วัน (สำนักต่างกัน) และ 童限
//   · 大限: เริ่มที่อายุเท่าเลขห้าธาตุ (นับอายุแบบจีน) ชายปีหยาง/หญิงปีหยิน เดินตามเข็ม นอกนั้นทวนเข็ม
// ยังไม่คำนวณ (สำนักต่างกัน ไม่เดา รอเจ้าของระบบ/โหรเลือกสำนัก): ดูค่า NOT_COMPUTED · ตั้งค่าได้ที่ ZIWEI_DEFAULTS หรือส่ง opts
//   · เกิดในเดือนอธิกมาสจีน (leapRule) · เกิด 23:00–23:59 ชวดดึก (lateZi) · สี่ฮั่วของก้าน 庚 และ 戊 · ดาวไฟ 火星 ดาวระฆัง 鈴星 · ดาวย่อยอื่น ๆ · ความสว่างดาว · 小限 · ดวงจรรายปี
import { chineseLunar } from './cnlunar.js';
import { kbRows, kbReviewed } from './kb.js';

export const STEM = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
export const BRANCH = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
export const PALACE_ZH = ['命宮', '兄弟', '夫妻', '子女', '財帛', '疾厄', '遷移', '交友', '官祿', '田宅', '福德', '父母'];
const MAIN = ['ziwei', 'tianji', 'taiyang', 'wuqu', 'tiantong', 'lianzhen', 'tianfu', 'taiyin', 'tanlang', 'jumen', 'tianxiang', 'tianliang', 'qisha', 'pojun'];
const MINOR_ZH = { zuofu: '左輔', youbi: '右弼', wenchang: '文昌', wenqu: '文曲', lucun: '祿存', qingyang: '擎羊', tuoluo: '陀羅', tiankui: '天魁', tianyue: '天鉞', tianma: '天馬', dijie: '地劫', dikong: '地空' };
const MINOR = Object.keys(MINOR_ZH);

// ค่าที่เจ้าของเลือกสำนักได้ (null = ยังไม่เลือก → ไม่คำนวณกรณีนั้น)
//   leapRule: 'same' = นับเดือนอธิกเป็นเดือนเดียวกับเดือนปกติ · 'split' = วัน 1–15 นับเดือนนั้น วัน 16+ นับเดือนถัดไป
//   lateZi:   'next' = 23:00–23:59 นับเป็นยามชวดของวันถัดไป · 'same' = นับเป็นยามชวดของวันเดิม
export const ZIWEI_DEFAULTS = { leapRule: null, lateZi: null };

export const NOT_COMPUTED = [
  'ดาวไฟ 火星 · ดาวระฆัง 鈴星 และดาวย่อยอื่น ๆ นอกจากที่ระบุ (สำนักต่างกัน)',
  'ความสว่างของดาว (廟旺平陷) · 小限 · ดวงจรรายปี/รายเดือน · 命主身主',
  'สี่ฮั่วของปีเกิดก้าน 庚 และ 戊 (ตำราต่างสำนักกำหนดดาวต่างกัน)',
];

const mod = (n, m = 12) => ((n % m) + m) % m;

// ชั่วยามจีน 12 ช่วง: 子 23:00–00:59 · 丑 01:00–02:59 … · late = 23:00–23:59 (ชวดดึก)
export function shichen(hour, minute = 0) {
  if (!Number.isFinite(hour) || hour < 0 || hour > 23) return null;
  const index = Math.floor((hour + 1) / 2) % 12;
  const start = index === 0 ? 23 : index * 2 - 1;
  const p = (n) => String(n % 24).padStart(2, '0');
  return { index, name: BRANCH[index], late: hour === 23 && Number.isFinite(minute), range: `${p(start)}:00–${p(start + 1)}:59` };
}

// ---- ห้าธาตุ (五行局) จากนาอิน 30 คู่ของ 60 ก้านกิ่ง ----
const NAYIN = ['金', '火', '木', '土', '金', '火', '水', '土', '金', '木', '水', '土', '火', '木', '水', '金', '火', '木', '土', '金', '火', '水', '土', '金', '木', '水', '土', '火', '木', '水'];
const BUREAU = { 水: ['水二局', 2], 木: ['木三局', 3], 金: ['金四局', 4], 土: ['土五局', 5], 火: ['火六局', 6] };
export function bureauOf(stem, branch) {
  let i = -1;
  for (let k = 0; k < 60; k++) if (k % 10 === stem && k % 12 === branch) { i = k; break; }
  if (i < 0) return null;
  const el = NAYIN[Math.floor(i / 2)];
  return { name: BUREAU[el][0], n: BUREAU[el][1], element: el };
}

// 紫微 อยู่กิ่งใด (子 = 0) จากเลขห้าธาตุ n และวันจันทรคติ
export function ziweiBranch(n, day) {
  let x = 0;
  while ((day + x) % n) x++;
  const q = (day + x) / n;
  const base = 2 + (q - 1); // q = 1 ที่ 寅
  return mod(x % 2 ? base - x : base + x);
}

// ---- ตารางตามก้านปี ----
const LUCUN = [2, 3, 5, 6, 5, 6, 8, 9, 11, 0]; // 甲寅 乙卯 丙巳 丁午 戊巳 己午 庚申 辛酉 壬亥 癸子
const KUIYUE = [[1, 7], [0, 8], [11, 9], [11, 9], [1, 7], [0, 8], [1, 7], [6, 2], [3, 5], [3, 5]]; // [天魁, 天鉞] ต่อก้าน 甲…癸
// 四化: [祿, 權, 科, 忌] · ก้าน 庚 (6) และ 戊 (4) สำนักต่างกัน จึงเว้นไว้ (null)
const SIHUA = [
  ['lianzhen', 'pojun', 'wuqu', 'taiyang'], ['tianji', 'tianliang', 'ziwei', 'taiyin'], ['tiantong', 'tianji', 'wenchang', 'lianzhen'], ['taiyin', 'tiantong', 'tianji', 'jumen'],
  null, ['wuqu', 'tanlang', 'tianliang', 'wenqu'], null, ['jumen', 'taiyang', 'wenqu', 'wenchang'], ['tianliang', 'ziwei', 'zuofu', 'wuqu'], ['pojun', 'jumen', 'taiyin', 'tanlang'],
];
const SIHUA_KIND = ['祿', '權', '科', '忌'];
// 天馬 ตามกิ่งปี: 寅午戌 → 申 · 申子辰 → 寅 · 巳酉丑 → 亥 · 亥卯未 → 巳
const TIANMA = [2, 11, 8, 5, 2, 11, 8, 5, 2, 11, 8, 5];

const sihuaFor = (stem, stars) => (SIHUA[stem] ? SIHUA[stem].map((star, i) => ({ kind: SIHUA_KIND[i], star, branch: stars[star] })) : null);

// opts: { leapRule, lateZi } · gender: 'M' | 'F' | 'ชาย' | 'หญิง' | '' (ไม่ทราบ = ไม่คำนวณ 大限)
export function ziwei(y, m, d, hour, minute = 0, gender = '', opts = {}) {
  const o = { ...ZIWEI_DEFAULTS, ...opts };
  const first = chineseLunar(y, m, d);
  if (!first) return null;
  const pending = [], notes = [];
  const sh = shichen(hour, minute);
  const male = /ชาย|^m/i.test(String(gender)) ? true : /หญิง|^f/i.test(String(gender)) ? false : null;
  const base = { lunar: first, hour: sh, pending, notes, computed: false, male };
  if (!sh) {
    pending.push('ไม่ทราบเวลาเกิด จึงยังไม่คำนวณวังชะตา วังทั้ง 12 และตำแหน่งดาว (ต้องใช้ชั่วยามเกิด)');
    return base;
  }
  // ชวดดึก
  let lunar = first;
  const idx = sh.index;
  if (sh.late) {
    if (o.lateZi === 'next') {
      const t = new Date(Date.UTC(y, m - 1, d + 1));
      lunar = chineseLunar(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate());
      if (!lunar) return null;
      notes.push('เกิดช่วง 23:00–23:59 (ชวดดึก) ระบบนับเป็นยามชวดของวันถัดไป · บางสำนักนับเป็นวันเดิม');
    } else if (o.lateZi === 'same') {
      notes.push('เกิดช่วง 23:00–23:59 (ชวดดึก) ระบบนับเป็นยามชวดของวันเดิม · บางสำนักนับเป็นวันถัดไป');
    } else {
      pending.push('เกิดช่วง 23:00–23:59 (ชวดดึก): สำนักต่างกันว่านับเป็นวันเดิมหรือวันถัดไป (ผลต่างทั้งตำแหน่ง 紫微) จึงยังไม่คำนวณ รอเจ้าของระบบเลือกสำนัก');
      return { ...base, hour: sh };
    }
  }
  // เดือนอธิก
  let monthUsed = lunar.month;
  if (lunar.leap) {
    if (o.leapRule === 'same') {
      notes.push('เกิดเดือนอธิกมาสจีน ระบบนับเป็นเดือนเดียวกับเดือนปกติ · บางสำนักแบ่งครึ่งเดือน');
    } else if (o.leapRule === 'split') {
      if (lunar.day > 15) monthUsed = (lunar.month % 12) + 1;
      notes.push('เกิดเดือนอธิกมาสจีน ระบบนับวัน 1–15 เป็นเดือนนั้น วัน 16 ขึ้นไปเป็นเดือนถัดไป · บางสำนักนับต่างกัน');
    } else {
      pending.push(`เกิดในเดือนอธิกมาสจีน (เดือน ${lunar.month} อธิก): สำนักต่างกันว่านับเป็นเดือนเดิม แบ่งครึ่งเดือน หรือเดือนถัดไป จึงยังไม่คำนวณผัง รอเจ้าของระบบเลือกสำนัก`);
      return base;
    }
  }
  const life = mod(2 + (monthUsed - 1) - idx);
  const body = mod(2 + (monthUsed - 1) + idx);
  const yStem = lunar.yearStem, yBranch = lunar.yearBranch;
  const stemOfBranch = (br) => (((yStem % 5) * 2 + 2) % 10 + mod(br - 2)) % 10; // 五虎遁
  const palaces = PALACE_ZH.map((name, i) => {
    const branch = mod(life - i);
    return { i, name, branch, stem: stemOfBranch(branch), isBody: branch === body, stars: [] };
  });
  const bureau = bureauOf(palaces[0].stem, life);
  const P = ziweiBranch(bureau.n, lunar.day), T = mod(4 - P);
  const stars = {
    ziwei: P, tianji: mod(P - 1), taiyang: mod(P - 3), wuqu: mod(P - 4), tiantong: mod(P - 5), lianzhen: mod(P - 8),
    tianfu: T, taiyin: mod(T + 1), tanlang: mod(T + 2), jumen: mod(T + 3), tianxiang: mod(T + 4), tianliang: mod(T + 5), qisha: mod(T + 6), pojun: mod(T + 10),
    zuofu: mod(4 + (monthUsed - 1)), youbi: mod(10 - (monthUsed - 1)), wenchang: mod(10 - idx), wenqu: mod(4 + idx),
    lucun: LUCUN[yStem], qingyang: mod(LUCUN[yStem] + 1), tuoluo: mod(LUCUN[yStem] - 1),
    tiankui: KUIYUE[yStem][0], tianyue: KUIYUE[yStem][1], tianma: TIANMA[yBranch],
    dijie: mod(11 + idx), dikong: mod(11 - idx),
  };
  [...MAIN, ...MINOR].forEach((k) => palaces.find((p) => p.branch === stars[k]).stars.push(k));
  // สี่ฮั่ว
  const sihua = sihuaFor(yStem, stars);
  if (!sihua) pending.push(`สี่ฮั่ว (四化) ของปีเกิดก้าน ${STEM[yStem]}: ตำราต่างสำนักกำหนดดาวต่างกัน จึงยังไม่คำนวณ`);
  // 大限
  let decades = null;
  if (male === null) pending.push('ไม่ทราบเพศ จึงยังไม่คำนวณ 大限 (ทิศทางเดินของเสาจรขึ้นกับเพศและปีหยิน/หยาง)');
  else {
    const forward = (yStem % 2 === 0) === male;
    decades = Array.from({ length: 12 }, (_, k) => {
      const branch = mod(life + (forward ? k : -k));
      return { from: bureau.n + 10 * k, to: bureau.n + 10 * k + 9, branch, palace: palaces.find((p) => p.branch === branch).name };
    });
  }
  return {
    ...base, computed: true, lunar, hour: sh, monthUsed, life, body, yearStem: yStem, yearBranch: yBranch,
    bureau, palaces, stars, sihua, decades, pending, notes,
  };
}

// ---- ข้อความสำหรับแม่หมอ AI ----
export function ziweiText(r) {
  if (!r) return '';
  const head = `จื่อเวยโต่วซู่ (紫微斗數 · ระบบคำนวณแล้ว ห้ามคำนวณผังใหม่หรือเดาตำแหน่งดาวเอง): ปฏิทินจีน ${r.lunar.leap ? 'เดือนอธิก ' : ''}เดือน ${r.lunar.month} วันที่ ${r.lunar.day} ปี ${STEM[r.lunar.yearStem]}${BRANCH[r.lunar.yearBranch]} (ปีจันทรคติจีนเปลี่ยนที่ตรุษจีน)`;
  const guard = 'ข้อกำหนด: ตีความเป็นแนวโน้ม ไม่ฟันธง · ไม่ทำนายความตาย โรคร้าย หรือเลขเสี่ยงโชค · พูดถึงเฉพาะสิ่งที่ระบบคำนวณให้ไว้';
  const stdNo = `ยังไม่คำนวณ (ห้ามเดาหรือต่อเอง เพราะแต่ละสำนักใช้สูตรต่างกัน): ${NOT_COMPUTED.join(' · ')}`;
  if (!r.computed) {
    return [head, ...r.pending.map((p) => `  ⚠ ${p}`), `  ${stdNo}`, `  ${guard}`].join('\n');
  }
  const mainRows = kbRows('ziweiStars'), palRows = kbRows('ziweiPalaces'), shRows = kbRows('ziweiSihua');
  const nameOf = (k) => (MAIN.includes(k) ? (mainRows.find((x) => x.id === k)?.zh || k) : MINOR_ZH[k]);
  const shMark = (k) => { const s = r.sihua && r.sihua.find((x) => x.star === k); return s ? `[化${s.kind}]` : ''; };
  const lines = [head,
    `  เวลาเกิด ยาม${r.hour.name} (${r.hour.range}) · วังชะตา ${BRANCH[r.life]} · วังกาย ${BRANCH[r.body]} · ห้าธาตุ ${r.bureau.name} (เลข ${r.bureau.n}) · ก้านปีเกิด ${STEM[r.yearStem]}`,
    '  12 วัง (ทวนเข็มจากวังชะตา · ก้านกิ่งวัง · ดาวในวัง):',
    ...r.palaces.map((p) => `  - ${p.name} (${palRows[p.i].th}) ${STEM[p.stem]}${BRANCH[p.branch]}${p.isBody ? ' [วังกาย]' : ''}: ${p.stars.length ? p.stars.map((k) => `${nameOf(k)}${shMark(k)}`).join(' ') : 'ไม่มีดาวหลัก/ดาวช่วยที่ระบบคำนวณ'}`),
  ];
  lines.push(`  ความหมายดาวหลัก${kbReviewed('ziweiStars') ? '' : ' [ความหมายดาวเป็นร่าง]'}: ${mainRows.map((x) => `${x.zh} (${x.th}) ${x.mean}`).join(' · ')}`);
  lines.push(`  ความหมายวัง${kbReviewed('ziweiPalaces') ? '' : ' [ความหมายวังเป็นร่าง]'}: ${palRows.map((x) => `${x.zh} ${x.mean}`).join(' · ')}`);
  if (r.sihua) lines.push(`  สี่ฮั่วปีเกิด: ${r.sihua.map((s) => `${s.kind} ${nameOf(s.star)} (${BRANCH[s.branch]})`).join(' · ')} · ความหมาย${kbReviewed('ziweiSihua') ? '' : ' [ร่าง]'}: ${shRows.map((x) => `${x.zh} ${x.mean}`).join(' · ')}`);
  if (r.decades) lines.push(`  大限 (อายุแบบจีน นับปีเกิดเป็น 1): ${r.decades.slice(0, 8).map((x) => `${x.from}–${x.to} วัง${x.palace}`).join(' · ')}`);
  r.pending.forEach((p) => lines.push(`  ⚠ ${p}`));
  r.notes.forEach((n) => lines.push(`  หมายเหตุ: ${n}`));
  lines.push(`  ${stdNo}`);
  lines.push(`  เวลาเกิดใช้ตามนาฬิกาที่กรอก ไม่ปรับเวลาสุริยะจริง ถ้าเกิดใกล้รอยต่อชั่วยามผังอาจต่างไป 1 วัง`);
  lines.push(`  ${guard}`);
  return lines.join('\n');
}

// ============ รอบดวงรายปี ============
// ปีจรเป็นปีจันทรคติจีน (เปลี่ยนที่ตรุษจีน) · อายุแบบจีน = ปีจร − ปีเกิดจันทรคติ + 1
const CHANG = [5, 6, 8, 9, 8, 9, 11, 0, 2, 3]; // 流昌 ตามก้านปีจร 甲巳 乙午 丙申 丁酉 戊申 己酉 庚亥 辛子 壬寅 癸卯
const QU = [9, 8, 6, 5, 6, 5, 3, 2, 0, 11]; // 流曲 甲酉 乙申 丙午 丁巳 戊午 己巳 庚卯 辛寅 壬子 癸亥
const XIAOXIAN_START = [4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4].map((_, b) => ({ 2: 4, 6: 4, 10: 4, 8: 10, 0: 10, 4: 10, 5: 7, 9: 7, 1: 7, 11: 1, 3: 1, 7: 1 })[b]); // 寅午戌→辰 申子辰→戌 巳酉丑→未 亥卯未→丑
const stemOfYear = (y) => mod(y - 4, 10);
const branchOfYear = (y) => mod(y - 4, 12);

// r = ผลจาก ziwei() ที่ computed · year = ปีจันทรคติจีนของปีจร · ไม่ถึงปีเกิด/ผังยังไม่คำนวณ → null
export function ziweiYear(r, year) {
  if (!r || !r.computed || !Number.isInteger(year) || year < r.lunar.year) return null;
  const pending = [];
  const natalAt = (br) => r.palaces.find((p) => p.branch === br).name;
  const rotate = (br) => PALACE_ZH.map((name, i) => ({ name, branch: mod(br - i), natal: natalAt(mod(br - i)) }));
  const landing = (sh) => sh && sh.map((x) => ({ ...x, natal: natalAt(x.branch) }));
  const age = year - r.lunar.year + 1;
  const stem = stemOfYear(year), branch = branchOfYear(year);
  // 流年
  const lu = LUCUN[stem];
  const star = (name, key, br) => ({ name, key, branch: br, natal: natalAt(br) });
  const stars = [
    star('流祿', 'lucun', lu), star('流羊', 'qingyang', mod(lu + 1)), star('流陀', 'tuoluo', mod(lu - 1)),
    star('流魁', 'tiankui', KUIYUE[stem][0]), star('流鉞', 'tianyue', KUIYUE[stem][1]),
    star('流昌', 'wenchang', CHANG[stem]), star('流曲', 'wenqu', QU[stem]), star('流馬', 'tianma', TIANMA[branch]),
    star('紅鸞', 'hongluan', mod(3 - branch)), star('天喜', 'tianxi', mod(mod(3 - branch) + 6)),
  ];
  const sihua = landing(sihuaFor(stem, r.stars));
  if (!sihua) pending.push(`สี่ฮั่วปีจร (ก้าน ${STEM[stem]}): ตำราต่างสำนักกำหนดดาวต่างกัน จึงยังไม่คำนวณ`);
  // 大限 ปัจจุบัน
  let decade = null, xiaoxian = null;
  if (!r.decades) pending.push('ไม่ทราบเพศ จึงยังไม่คำนวณ 大限 และ 小限 (ทิศทางเดินขึ้นกับเพศ)');
  else {
    const d = r.decades.find((x) => age >= x.from && age <= x.to);
    if (!d) pending.push(`ยังไม่ถึงอายุเริ่ม 大限 (อายุแบบจีน ${age} ปี น้อยกว่า ${r.bureau.n}) หรือเกินช่วงที่คำนวณ: วัยก่อน 大限 (童限) แต่ละสำนักใช้ต่างกัน จึงยังไม่คำนวณ`);
    else {
      const dStem = r.palaces.find((p) => p.branch === d.branch).stem;
      const dSihua = landing(sihuaFor(dStem, r.stars));
      if (!dSihua) pending.push(`สี่ฮั่วของ 大限 (ก้านวัง ${STEM[dStem]}): ตำราต่างสำนักกำหนดดาวต่างกัน จึงยังไม่คำนวณ`);
      decade = { from: d.from, to: d.to, branch: d.branch, natal: natalAt(d.branch), stem: dStem, sihua: dSihua, palaces: rotate(d.branch) };
    }
    // 小限: ชายเดินหน้า หญิงถอยหลัง เริ่มตามกิ่งปีเกิด
    const step = (age - 1) % 12;
    const b = mod(XIAOXIAN_START[r.yearBranch] + (r.male ? step : -step));
    xiaoxian = { branch: b, natal: natalAt(b) };
  }
  return { year, stem, branch, age, palace: { branch, natal: natalAt(branch) }, palaces: rotate(branch), stars, sihua, decade, xiaoxian, pending };
}

export function ziweiYearText(y) {
  if (!y) return '';
  const pal = (list) => list.map((p) => `${p.name}→วัง${p.natal}`).join(' ');
  const sh = (list) => list.map((x) => `${x.kind} (ดาว${x.starZh}) ตกวัง${x.natal}`).join(' · ');
  const zhOf = (key) => kbRows('ziweiStars').find((x) => x.id === key)?.zh || MINOR_ZH[key] || key;
  const withZh = (list) => list.map((x) => ({ ...x, starZh: zhOf(x.star) }));
  const lines = [`ดวงจรรายปี (ปีจันทรคติจีน ${y.year} ${STEM[y.stem]}${BRANCH[y.branch]} · ระบบคำนวณแล้ว ห้ามคำนวณใหม่หรือเดาเอง): อายุแบบจีน ${y.age} ปี · วังชะตาจร (流年命宮) อยู่ที่กิ่ง ${BRANCH[y.branch]} ซึ่งตรงกับวัง${y.palace.natal}ของดวงเดิม`];
  lines.push('  วิธีอ่าน: วังจรซ้อนทับวังเดิม · อ่านว่าเรื่องของวังจรไปเกี่ยวข้องกับดาวและวังเดิมที่ซ้อนอยู่ เป็นแนวโน้ม ไม่ใช่เหตุการณ์ตายตัว');
  if (y.decade) {
    lines.push(`  大限ปัจจุบัน อายุ ${y.decade.from}–${y.decade.to} ปี อยู่ที่กิ่ง ${BRANCH[y.decade.branch]} (วัง${y.decade.natal}ของดวงเดิม · ก้านวัง ${STEM[y.decade.stem]}${BRANCH[y.decade.branch]}) · วังจรของ大限 (ชื่อวังจร→วังเดิม): ${pal(y.decade.palaces)}`);
    if (y.decade.sihua) lines.push(`  สี่ฮั่ว大限: ${sh(withZh(y.decade.sihua))}`);
  }
  lines.push(`  วังจรของ流年 (ชื่อวังจร→วังเดิม): ${pal(y.palaces)}`);
  lines.push(`  ดาวจรปีนี้ (ตกวังเดิม): ${y.stars.map((s) => `${s.name} ที่${BRANCH[s.branch]} (วัง${s.natal})`).join(' · ')}`);
  if (y.sihua) lines.push(`  สี่ฮั่วปีจร: ${sh(withZh(y.sihua))}`);
  if (y.xiaoxian) lines.push(`  小限 (วังประจำปีอายุนี้) อยู่ที่กิ่ง ${BRANCH[y.xiaoxian.branch]} (วัง${y.xiaoxian.natal}ของดวงเดิม)`);
  y.pending.forEach((p) => lines.push(`  ⚠ ${p}`));
  lines.push('  ยังไม่คำนวณ (ห้ามเดาหรือต่อเอง เพราะแต่ละสำนักใช้สูตรต่างกัน): ดวงจรรายเดือน/รายวัน (斗君) · ความสว่างของดาวจร · ดาวจรอื่นนอกจากที่ระบุ · วัยเด็กก่อนเริ่ม 大限 (童限)');
  lines.push('  ข้อกำหนด: ตีความเป็นแนวโน้ม ไม่ฟันธง · ไม่ทำนายความตาย โรคร้าย หรือเลขเสี่ยงโชค · ปีจันทรคติจีนเปลี่ยนที่ตรุษจีน ไม่ใช่ 1 ม.ค.');
  return lines.join('\n');
}
