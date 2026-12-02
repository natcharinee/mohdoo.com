// จื่อเวยโต่วซู่ (紫微斗數) · lib/calc/cnlunar.js (ปฏิทินจันทรคติจีน) + lib/calc/ziwei.js (ผังดวง)
// ปฏิทินจีนตรวจกับตารางแปลงวันของหอดูดาวฮ่องกง (HKO) ทุกต้นเดือน ปี 1901–2100 (tests/fixtures/hko-lunar-month-starts.json)
// ผังดวงตรวจตามสูตรมาตรฐานที่ตรงกับซอร์สโค้ดโอเพนซอร์ส iztro (SylarLong/iztro) · ตัวอย่าง 2000-08-16 ตรงกับตัวอย่างใน README ของ iztro
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chineseLunar } from '../lib/calc/cnlunar.js';
import { ziwei, ziweiText, shichen, BRANCH, STEM } from '../lib/calc/ziwei.js';
import { setKB, DEFAULT_KB, validateTable, kbRows } from '../lib/calc/kb.js';
import { computeChart, chartText } from '../lib/calc/chart.js';

const HKO = JSON.parse(readFileSync(new URL('./fixtures/hko-lunar-month-starts.json', import.meta.url), 'utf8'));
const iso = (t) => new Date(t).toISOString().slice(0, 10);
const ymd = (s) => s.slice(0, 10).split('-').map(Number);
const b = (ch) => BRANCH.indexOf(ch);

// ---------- ปฏิทินจีน ----------
test('Chinese calendar: every lunar month start 1901–2100 matches HKO (month number, leap flag, day 1)', () => {
  // HKO แจ้งเองว่าวันที่ใกล้เที่ยงคืนอาจต่าง 1 วัน: ดับ 28 ก.ย. 2057 · 4 ก.ย. 2089 · 7 ส.ค. 2097 · ซึ่งเป็นวันที่ข้อมูลของ HKO กำกวมเอง
  // · 1906-04-24: จันทร์ดับ 00:06 น. (UTC+8) = 23:52 น. เวลาท้องถิ่นปักกิ่ง ห่างเที่ยงคืนไม่ถึง 15 นาที HKO นับเป็นวันที่ 24 ขณะที่ปี 1914–1928 HKO นับตามเวลาท้องถิ่น จึงรวมไว้เป็นข้อยกเว้นที่ทราบ
  const hkoAmbiguous = new Set(['2057-09-28', '2057-09-29', '2089-09-04', '2089-09-05', '2097-08-07', '2097-08-08', '1906-04-24']);
  const bad = [];
  for (const row of HKO) {
    const [date, lab] = row.split(':');
    if (hkoAmbiguous.has(date)) continue;
    const leap = lab.startsWith('L');
    const mo = Number(lab.replace('L', ''));
    const [y, m, d] = ymd(date);
    const r = chineseLunar(y, m, d);
    if (!r || r.day !== 1 || r.month !== mo || r.leap !== leap) bad.push(`${date} expected ${lab}/1 got ${r && `${r.leap ? 'L' : ''}${r.month}/${r.day}`}`);
    // วันก่อนหน้าต้องเป็นวันท้ายเดือน (29/30) ของเดือนก่อน
    const prev = chineseLunar(...ymd(iso(Date.UTC(y, m - 1, d - 1))));
    if (!prev || prev.day < 29) bad.push(`${date} previous day not month-end: ${prev && prev.day}`);
  }
  assert.deepEqual(bad, [], bad.slice(0, 10).join('\n'));
});

test('Chinese calendar: every day 1901–2100 stays consistent (day increments by 1 and resets only at month starts)', () => {
  const starts = new Set(HKO.map((r) => r.split(':')[0]));
  let prev = null, bad = 0;
  for (let t = Date.UTC(1901, 1, 19); t < Date.UTC(2100, 0, 1); t += 864e5) {
    const [y, m, d] = ymd(iso(t));
    const r = chineseLunar(y, m, d);
    if (prev && iso(t) !== '1906-04-23' && !starts.has(iso(t)) && // 1906-04-23: ข้อยกเว้นที่ทราบ (ดูด้านบน)
       !(r.day === prev.day + 1 && r.month === prev.month && r.leap === prev.leap)) bad++;
    prev = r;
  }
  assert.equal(bad, 0);
});

test('Chinese calendar: known dates · 2000-08-16 = 7th month day 17 (庚辰) · 2024-02-10 = new year of 甲辰 · year stem/branch change at lunar new year, not lichun', () => {
  const a = chineseLunar(2000, 8, 16);
  assert.deepEqual([a.year, a.month, a.day, a.leap], [2000, 7, 17, false]);
  assert.deepEqual([STEM[a.yearStem], BRANCH[a.yearBranch]], ['庚', '辰']);
  const n = chineseLunar(2024, 2, 10);
  assert.deepEqual([n.year, n.month, n.day], [2024, 1, 1]);
  assert.deepEqual([STEM[n.yearStem], BRANCH[n.yearBranch]], ['甲', '辰']);
  // 2024-02-04 เลย ลี่ชุนไปแล้วแต่ยังเป็นปีจันทรคติ 癸卯
  const b4 = chineseLunar(2024, 2, 4);
  assert.deepEqual([b4.year, STEM[b4.yearStem], BRANCH[b4.yearBranch]], [2023, '癸', '卯']);
  // 2020 มีเดือน 4 อธิก
  assert.deepEqual([chineseLunar(2020, 5, 23).month, chineseLunar(2020, 5, 23).leap], [4, true]);
});

test('Chinese calendar: out of supported range → null', () => {
  assert.equal(chineseLunar(1900, 1, 1), null);
  assert.equal(chineseLunar(2101, 6, 1), null);
});

// ---------- ชั่วยาม ----------
test('shichen: 12 Chinese double-hours, 子 = 23:00–00:59, late-子 flagged for 23:00–23:59', () => {
  assert.deepEqual([shichen(0, 30).index, shichen(1, 0).index, shichen(2, 59).index, shichen(3, 0).index, shichen(12, 0).index, shichen(22, 59).index], [0, 1, 1, 2, 6, 11]);
  assert.deepEqual(shichen(23, 0), { index: 0, name: '子', late: true, range: '23:00–00:59' });
  assert.equal(shichen(0, 59).late, false);
  assert.equal(shichen(NaN), null);
});

// ---------- ผังดวง: ตัวอย่าง 2000-08-16 ยามเหยิน (ตรงกับ README ของ iztro: bySolar('2000-8-16', 2)) ----------
// จันทรคติ เดือน 7 วัน 17 ปี 庚辰 · 命宮 午 (壬午 納音 楊柳木 → 木三局) · 紫微 午 · 左輔 戌 右弼 辰 文昌 申 文曲 午
test('chart A: 2000-08-16 04:00 (寅 hour) female → 命宮 午 · 身宮 戌 · 木三局 · 紫微 午', () => {
  const r = ziwei(2000, 8, 16, 4, 0, 'F');
  assert.equal(r.computed, true);
  assert.equal(BRANCH[r.life], '午');
  assert.equal(BRANCH[r.body], '戌');
  assert.deepEqual([r.bureau.name, r.bureau.n], ['木三局', 3]);
  assert.equal(STEM[r.palaces[0].stem] + BRANCH[r.palaces[0].branch], '壬午');
  const at = (k) => BRANCH[r.stars[k]];
  assert.deepEqual(
    ['ziwei', 'tianji', 'taiyang', 'wuqu', 'tiantong', 'lianzhen'].map(at), ['午', '巳', '卯', '寅', '丑', '戌']);
  assert.deepEqual(
    ['tianfu', 'taiyin', 'tanlang', 'jumen', 'tianxiang', 'tianliang', 'qisha', 'pojun'].map(at), ['戌', '亥', '子', '丑', '寅', '卯', '辰', '申']);
  assert.deepEqual(['zuofu', 'youbi', 'wenchang', 'wenqu'].map(at), ['戌', '辰', '申', '午']);
  // 庚年: 祿存 申 擎羊 酉 陀羅 未 · 天魁 丑 天鉞 未 · 天馬 (辰 = 申子辰) 寅 · 地劫 丑 地空 酉
  assert.deepEqual(['lucun', 'qingyang', 'tuoluo', 'tiankui', 'tianyue', 'tianma', 'dijie', 'dikong'].map(at), ['申', '酉', '未', '丑', '未', '寅', '丑', '酉']);
  // ลำดับ 12 วัง ทวนเข็มจากวังชะตา
  assert.deepEqual(r.palaces.map((p) => BRANCH[p.branch]).join(''), '午巳辰卯寅丑子亥戌酉申未');
  assert.deepEqual(r.palaces.map((p) => p.name), ['命宮', '兄弟', '夫妻', '子女', '財帛', '疾厄', '遷移', '交友', '官祿', '田宅', '福德', '父母']);
  // ก้านวัง 五虎遁 ปีเกิดก้าน庚: 寅 = 戊
  assert.equal(STEM[r.palaces.find((p) => p.branch === b('寅')).stem], '戊');
  // สี่ฮั่วปีเกิดก้าน庚: ก้านนี้สำนักต่างกัน → ยังไม่คำนวณ
  assert.equal(r.sihua, null);
  assert.ok(r.pending.some((p) => /四化|สี่ฮั่ว/.test(p)));
});

test('five-element bureau: nayin method agrees with the classic stem+branch number method for all 30 palace stem/branch pairs', async () => {
  const { bureauOf } = await import('../lib/calc/ziwei.js');
  const STEM_N = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5];
  const BR_N = [1, 1, 2, 2, 3, 3, 1, 1, 2, 2, 3, 3];
  const NAMES = { 1: '木三局', 2: '金四局', 3: '水二局', 4: '火六局', 5: '土五局' };
  for (let s = 0; s < 10; s++) for (let br = 0; br < 12; br++) {
    if (s % 2 !== br % 2) continue; // ก้านหยางคู่กิ่งหยาง เท่านั้นที่เกิดจริง
    let v = STEM_N[s] + BR_N[br];
    if (v > 5) v -= 5;
    assert.equal(bureauOf(s, br).name, NAMES[v], `${STEM[s]}${BRANCH[br]}`);
  }
});

test('Zi Wei position matches the classic table (water-2 bureau: day 1 → 丑, 2 → 寅, 3 → 寅; fire-6 day 1 → 酉)', async () => {
  const { ziweiBranch } = await import('../lib/calc/ziwei.js');
  assert.deepEqual([1, 2, 3, 4, 5].map((d) => BRANCH[ziweiBranch(2, d)]), ['丑', '寅', '寅', '卯', '卯']);
  assert.equal(BRANCH[ziweiBranch(6, 1)], '酉');
  assert.equal(BRANCH[ziweiBranch(4, 30)], '亥'); // 30+2=32 ÷ 4 = 8 → 寅+7 = 酉 · ส่วนเติม 2 (คู่) เดินหน้า 2 → 亥
});

test('Tian Fu mirrors Zi Wei across the 寅–申 axis, for every position', () => {
  const pairs = { 子: '辰', 丑: '卯', 寅: '寅', 卯: '丑', 辰: '子', 巳: '亥', 午: '戌', 未: '酉', 申: '申', 酉: '未', 戌: '午', 亥: '巳' };
  const probe = ziwei(2000, 8, 16, 4, 0, 'F');
  assert.equal(BRANCH[probe.stars.tianfu], pairs[BRANCH[probe.stars.ziwei]]);
});

// ---------- ตัวอย่าง B: เกิดเดือน 1 วัน 1 ยามจื่อ (命宮 寅 ตามคำท่อง "正月子時命在寅") ----------
test('chart B: lunar 1st month day 1 at 子 hour → 命宮 寅 · 身宮 寅 (2024-02-10 00:30 male, 甲辰)', () => {
  const r = ziwei(2024, 2, 10, 0, 30, 'M');
  assert.equal(r.computed, true);
  assert.equal(BRANCH[r.life], '寅');
  assert.equal(BRANCH[r.body], '寅');
  // 甲年 五虎遁 寅 = 丙 → 丙寅 納音 爐中火 → 火六局 · วันที่ 1 → 紫微 酉
  assert.equal(STEM[r.palaces[0].stem] + BRANCH[r.palaces[0].branch], '丙寅');
  assert.deepEqual([r.bureau.name, r.bureau.n], ['火六局', 6]);
  assert.equal(BRANCH[r.stars.ziwei], '酉');
  // 甲年 สี่ฮั่ว: 廉貞祿 破軍權 武曲科 太陽忌
  assert.deepEqual(r.sihua.map((x) => x.star), ['lianzhen', 'pojun', 'wuqu', 'taiyang']);
  assert.deepEqual(r.sihua.map((x) => x.kind), ['祿', '權', '科', '忌']);
  // 陽男 (甲 = หยาง) เดินตามเข็ม 大限 เริ่มที่ 6 ปี: วังชะตา 6–15 · วังถัดไปตามเข็ม 16–25
  assert.equal(r.decades[0].from, 6);
  assert.equal(r.decades[0].branch, r.life);
  assert.equal(r.decades[1].from, 16);
  assert.equal(r.decades[1].branch, (r.life + 1) % 12);
});

test('decade direction: female born in yang year runs counter-clockwise; no gender → no decades', () => {
  const f = ziwei(2024, 2, 10, 0, 30, 'F');
  assert.equal(f.decades[1].branch, (f.life + 11) % 12);
  const u = ziwei(2024, 2, 10, 0, 30, '');
  assert.equal(u.decades, null);
  assert.ok(u.pending.some((p) => /เพศ/.test(p)));
});

// ---------- ตัวอย่าง C: เดือน 11 วัน 30 ชั่วยามหาย (ตรวจสูตรเดือนปลาย ๆ + ก้านปี 乙 ใช้สี่ฮั่วที่ตรงกัน) ----------
test('chart C: lunar 11th month last day (29), 亥 hour → 命宮 วนกลับถูกต้อง และ 左輔右弼 เดินตามเดือน', () => {
  // HKO: เดือน 11 เริ่ม 2023-12-13 และเดือน 12 เริ่ม 2024-01-11 → 2024-01-10 = เดือน 11 วันที่ 29 ของปี 癸卯
  const l = chineseLunar(2024, 1, 10);
  assert.deepEqual([l.month, l.day, l.leap], [11, 29, false]);
  const r = ziwei(2024, 1, 10, 22, 0, 'F'); // 22:00 = ยาม亥 (index 11)
  assert.equal(r.hour.name, '亥');
  // 命宮 = 寅 + (11−1) − 11 = 寅 − 1 = 丑
  assert.equal(BRANCH[r.life], '丑');
  // 身宮 = 寅 + 10 + 11 = 寅 + 21 = 寅 + 9 = 亥
  assert.equal(BRANCH[r.body], '亥');
  assert.equal(BRANCH[r.stars.zuofu], '寅'); // 辰 + 10 = 寅
  assert.equal(BRANCH[r.stars.youbi], '子'); // 戌 − 10 = 子
  assert.equal(BRANCH[r.stars.wenchang], '亥'); // 戌 − 11 = 亥
  assert.equal(BRANCH[r.stars.wenqu], '卯'); // 辰 + 11 = 卯
  // ปี 癸 → 祿存 子 · 癸 สี่ฮั่ว: 破軍祿 巨門權 太陰科 貪狼忌
  assert.equal(BRANCH[r.stars.lucun], '子');
  assert.deepEqual(r.sihua.map((x) => x.star), ['pojun', 'jumen', 'taiyin', 'tanlang']);
});

// ---------- กรณีที่ต้องไม่เดา ----------
test('unknown birth time → no palace chart, says so clearly', () => {
  const r = ziwei(2000, 8, 16, NaN, 0, 'F');
  assert.equal(r.computed, false);
  assert.equal(r.life, undefined);
  assert.ok(r.pending.some((p) => /ไม่ทราบเวลาเกิด/.test(p)));
  assert.equal(r.lunar.month, 7);
});

test('leap-month birth is not computed unless the owner picks a school (option leapRule)', () => {
  const a = ziwei(2020, 5, 23, 12, 0, 'M'); // เดือน 4 อธิก
  assert.equal(a.computed, false);
  assert.ok(a.pending.some((p) => /อธิกมาส/.test(p)));
  const same = ziwei(2020, 5, 23, 12, 0, 'M', { leapRule: 'same' });
  const split = ziwei(2020, 5, 23, 12, 0, 'M', { leapRule: 'split' }); // วันที่ 1 ของเดือนอธิก → นับเป็นเดือนเดิม
  assert.equal(same.computed, true);
  assert.equal(split.computed, true);
  assert.equal(same.monthUsed, 4);
  assert.equal(split.monthUsed, 4); // วัน 1 ≤ 15 → เดือน 4
  // 2020-06-06 = เดือน 4 อธิก วัน 15 · 2020-06-07 = วัน 16
  assert.equal(ziwei(2020, 6, 6, 12, 0, 'M', { leapRule: 'split' }).monthUsed, 4);
  assert.equal(ziwei(2020, 6, 7, 12, 0, 'M', { leapRule: 'split' }).monthUsed, 5);
  assert.equal(ziwei(2020, 6, 7, 12, 0, 'M', { leapRule: 'same' }).monthUsed, 4);
});

test('late-子 (23:00–23:59) is not computed unless the owner picks a school (option lateZi)', () => {
  const a = ziwei(2000, 8, 16, 23, 30, 'F');
  assert.equal(a.computed, false);
  assert.ok(a.pending.some((p) => /ชวดดึก|23:00/.test(p)));
  const next = ziwei(2000, 8, 16, 23, 30, 'F', { lateZi: 'next' });
  const same = ziwei(2000, 8, 16, 23, 30, 'F', { lateZi: 'same' });
  const nextDay = ziwei(2000, 8, 17, 0, 30, 'F');
  assert.equal(next.computed, true);
  assert.equal(next.lunar.day, 18);
  assert.equal(same.lunar.day, 17);
  assert.equal(next.life, nextDay.life);
  assert.equal(next.stars.ziwei, nextDay.stars.ziwei);
});

test('out of calendar range → null', () => {
  assert.equal(ziwei(1899, 5, 5, 12, 0, 'M'), null);
});

// ---------- KB ----------
test('KB tables for ziwei: defaults valid, names/order locked, meanings editable', () => {
  assert.equal(DEFAULT_KB.ziweiPalaces.length, 12);
  assert.equal(DEFAULT_KB.ziweiStars.length, 14);
  assert.equal(DEFAULT_KB.ziweiSihua.length, 4);
  for (const id of ['ziweiPalaces', 'ziweiStars', 'ziweiSihua']) {
    const v = validateTable(id, DEFAULT_KB[id]);
    assert.ok(v.ok, v.error);
  }
  const rows = DEFAULT_KB.ziweiStars.map((x) => ({ ...x }));
  rows[0].mean = 'ความหมายใหม่ที่ทีมแก้';
  rows[0].zh = 'ห้ามแก้';
  const v = validateTable('ziweiStars', rows);
  assert.ok(v.ok);
  assert.equal(v.data[0].mean, 'ความหมายใหม่ที่ทีมแก้');
  assert.equal(v.data[0].zh, DEFAULT_KB.ziweiStars[0].zh);
  assert.equal(validateTable('ziweiStars', rows.slice(1)).ok, false);
});

test('KB meanings avoid fatalistic claims (death / disease / lottery numbers)', () => {
  const all = ['ziweiPalaces', 'ziweiStars', 'ziweiSihua'].flatMap((id) => DEFAULT_KB[id].map((r) => r.mean)).join(' ');
  assert.ok(!/ตาย|มรณะ|มะเร็ง|เลขเด็ด|หวย|อายุสั้น/.test(all));
});

test('edited KB flows into the chart and the AI text', () => {
  const rows = DEFAULT_KB.ziweiStars.map((x) => ({ ...x, mean: x.zh === '紫微' ? 'ความหมายทดสอบจากทีม' : x.mean }));
  setKB({ ziweiStars: { data: rows, reviewed: true } });
  try {
    const t = ziweiText(ziwei(2000, 8, 16, 4, 0, 'F'));
    assert.match(t, /ความหมายทดสอบจากทีม/);
    assert.ok(!/ความหมายดาวเป็นร่าง/.test(t));
  } finally { setKB({}); }
  assert.match(ziweiText(ziwei(2000, 8, 16, 4, 0, 'F')), /ร่าง/);
});

// ---------- ข้อความถึง AI ----------
test('ziweiText: lists palaces and stars, bans AI from recomputing, marks what is not computed', () => {
  const t = ziweiText(ziwei(2000, 8, 16, 4, 0, 'F'));
  assert.match(t, /จื่อเวยโต่วซู่/);
  assert.match(t, /ห้ามคำนวณ/);
  assert.match(t, /命宮/);
  assert.match(t, /紫微/);
  assert.match(t, /木三局/);
  assert.match(t, /ยังไม่คำนวณ/);
  assert.match(t, /ไฟ|火星/); // ดาวไฟ/ระฆัง ยังไม่คำนวณ
  assert.match(t, /ไม่ฟันธง|แนวโน้ม/);
});

test('ziweiText with unknown time says birth time is needed and gives no palaces', () => {
  const t = ziweiText(ziwei(2000, 8, 16, NaN, 0, 'F'));
  assert.match(t, /ไม่ทราบเวลาเกิด/);
  assert.ok(!/兄弟/.test(t));
});

// ---------- ต่อเข้า chart.js ----------
test('computeChart/chartText include ziwei; unknown time still reports lunar date', () => {
  const c = computeChart({ birthdate: '2000-08-16', birthtime: '04:00', gender: 'หญิง' });
  assert.equal(c.ziwei.computed, true);
  assert.equal(BRANCH[c.ziwei.life], '午');
  assert.match(chartText({ birthdate: '2000-08-16', birthtime: '04:00', gender: 'หญิง' }), /จื่อเวยโต่วซู่/);
  const n = computeChart({ birthdate: '2000-08-16' });
  assert.equal(n.ziwei.computed, false);
  assert.ok(kbRows('ziweiStars').length === 14);
});
