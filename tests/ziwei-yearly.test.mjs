// จื่อเวยโต่วซู่: รอบดวงรายปี (大限 · 流年 · 小限) · lib/calc/ziwei.js ziweiYear
// สูตรตรวจตามซอร์สโค้ด iztro (SylarLong/iztro: FunctionalAstrolabe / palace / horoscopeStar / location)
//   · 流年命宮 = วังที่กิ่งปีจรตั้งอยู่ · 流年四化 = ก้านปีจร · 大限四化 = ก้านของวังที่ถือ 大限 · อายุ = ปีจันทรคติจร − ปีเกิด + 1 (นับแบบจีน)
//   · 小限: เริ่มที่ 辰 (寅午戌) 戌 (申子辰) 未 (巳酉丑) 丑 (亥卯未) ตามกิ่งปีเกิด ชายเดินหน้า หญิงถอยหลัง
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ziwei, ziweiYear, ziweiYearText, BRANCH, STEM } from '../lib/calc/ziwei.js';
import { computeChart, chartText } from '../lib/calc/chart.js';

const natalPalaceAt = (r, branchIdx) => r.palaces.find((p) => p.branch === branchIdx).name;

// ตัวอย่าง A: 2000-08-16 04:00 หญิง (庚辰 · 命宮 午 · 木三局) · ปีจร 2026 = 丙午 · อายุจีน 27
test('chart A, year 2026 (丙午): age 27 · flow-year palace = natal palace at 午 · flow stars from the stem/branch tables', () => {
  const r = ziwei(2000, 8, 16, 4, 0, 'F');
  const y = ziweiYear(r, 2026);
  assert.equal(y.year, 2026);
  assert.deepEqual([STEM[y.stem], BRANCH[y.branch]], ['丙', '午']);
  assert.equal(y.age, 27);
  assert.equal(y.palace.natal, '命宮'); // 午 = วังชะตาเดิม
  const star = (n) => BRANCH[y.stars.find((s) => s.name === n).branch];
  assert.deepEqual(['流祿', '流羊', '流陀', '流魁', '流鉞', '流昌', '流曲', '流馬', '紅鸞', '天喜'].map(star), ['巳', '午', '辰', '亥', '酉', '申', '午', '申', '酉', '卯']);
  // 12 วังจร หมุนจากกิ่งปีจร ทวนเข็ม · วังจรที่ 1 = 流年命宮 ที่ 午
  assert.deepEqual(y.palaces.slice(0, 3).map((p) => `${p.name}@${BRANCH[p.branch]}→${p.natal}`), ['命宮@午→命宮', '兄弟@巳→兄弟', '夫妻@辰→夫妻']);
});

test('flow-year four transformations (丙: 天同祿 天機權 文昌科 廉貞忌) land in the right natal palaces', () => {
  const r = ziwei(2000, 8, 16, 4, 0, 'F');
  const y = ziweiYear(r, 2026);
  assert.deepEqual(y.sihua.map((x) => `${x.kind}${x.star}`), ['祿tiantong', '權tianji', '科wenchang', '忌lianzhen']);
  assert.deepEqual(y.sihua.map((x) => x.natal), [natalPalaceAt(r, r.stars.tiantong), natalPalaceAt(r, r.stars.tianji), natalPalaceAt(r, r.stars.wenchang), natalPalaceAt(r, r.stars.lianzhen)]);
  assert.deepEqual(y.sihua.map((x) => x.natal), ['疾厄', '兄弟', '福德', '官祿']);
});

test('current 大限: age 27 in 木三局 female yang-year (counter-clockwise) → 23–32 at 辰 (夫妻), stem 庚 → its 四化 not computed', () => {
  const r = ziwei(2000, 8, 16, 4, 0, 'F');
  const y = ziweiYear(r, 2026);
  assert.deepEqual([y.decade.from, y.decade.to, BRANCH[y.decade.branch], y.decade.natal], [23, 32, '辰', '夫妻']);
  assert.equal(STEM[y.decade.stem] + BRANCH[y.decade.branch], '庚辰');
  assert.equal(y.decade.sihua, null);
  assert.ok(y.pending.some((p) => /庚/.test(p)));
  assert.equal(y.decade.palaces[0].name, '命宮'); // 大限命宮 = วังที่ถือ 大限
  assert.equal(y.decade.palaces[0].natal, '夫妻');
});

test('小限: birth branch 辰 (申子辰) starts at 戌; female goes backwards → age 27 → 申', () => {
  const r = ziwei(2000, 8, 16, 4, 0, 'F');
  const y = ziweiYear(r, 2026);
  assert.equal(BRANCH[y.xiaoxian.branch], '申'); // 戌 − 2
  assert.equal(y.xiaoxian.natal, natalPalaceAt(r, 8));
  const m = ziweiYear(ziwei(2000, 8, 16, 4, 0, 'M'), 2026); // ชาย: 戌 + 26 mod 12 = 戌 + 2 = 子
  assert.equal(BRANCH[m.xiaoxian.branch], '子');
});

test('chart B (甲辰 male, 火六局, 命宮 寅): year 2040 age 17 → 大限 16–25 at 卯 with stem 丁 → 太陰祿 天同權 天機科 巨門忌', () => {
  const r = ziwei(2024, 2, 10, 0, 30, 'M');
  const y = ziweiYear(r, 2040);
  assert.equal(y.age, 17);
  assert.deepEqual([y.decade.from, y.decade.to, BRANCH[y.decade.branch]], [16, 25, '卯']);
  assert.equal(STEM[y.decade.stem] + BRANCH[y.decade.branch], '丁卯');
  assert.deepEqual(y.decade.sihua.map((x) => `${x.kind}${x.star}`), ['祿taiyin', '權tiantong', '科tianji', '忌jumen']);
  assert.equal(y.decade.sihua[0].natal, natalPalaceAt(r, r.stars.taiyin));
  assert.equal(y.decade.sihua.length, 4);
  // ปีจร 2040 庚申: ก้าน 庚 → สี่ฮั่วปีจรไม่คำนวณ
  assert.equal(y.sihua, null);
});

test('before the first 大限 starts (age < bureau number): no 大限 (childhood-limit schools differ), flow year still computed', () => {
  const r = ziwei(2024, 2, 10, 0, 30, 'M'); // 火六局 เริ่ม 6 ปี
  const y = ziweiYear(r, 2026); // อายุ 3
  assert.equal(y.age, 3);
  assert.equal(y.decade, null);
  assert.ok(y.pending.some((p) => /ยังไม่ถึงอายุเริ่ม 大限|童限/.test(p)));
  assert.ok(y.stars.length > 0);
});

test('no gender: no 大限/小限, flow year computed', () => {
  const r = ziwei(2000, 8, 16, 4, 0, '');
  const y = ziweiYear(r, 2026);
  assert.equal(y.decade, null);
  assert.equal(y.xiaoxian, null);
  assert.ok(y.pending.some((p) => /เพศ/.test(p)));
  assert.equal(y.palace.natal, '命宮');
});

test('invalid: chart not computed, or year before birth → null', () => {
  assert.equal(ziweiYear(ziwei(2000, 8, 16, NaN, 0, 'F'), 2026), null);
  assert.equal(ziweiYear(ziwei(2000, 8, 16, 4, 0, 'F'), 1999), null);
});

test('ziweiYearText: flow palace, decade, small limit, sihua landing; monthly/daily not computed; AI must not recompute', () => {
  const r = ziwei(2000, 8, 16, 4, 0, 'F');
  const t = ziweiYearText(ziweiYear(r, 2026));
  assert.match(t, /ดวงจรรายปี/);
  assert.match(t, /丙午/);
  assert.match(t, /流年/);
  assert.match(t, /大限/);
  assert.match(t, /小限/);
  assert.match(t, /ห้ามคำนวณ/);
  assert.match(t, /ดวงจรรายเดือน.*ยังไม่คำนวณ|ยังไม่คำนวณ.*ดวงจรรายเดือน/);
  assert.match(t, /แนวโน้ม/);
  assert.equal(ziweiYearText(null), '');
});

test('computeChart/chartText add the yearly layer for the current Chinese lunar year; unknown time → none', () => {
  const NOW = Date.UTC(2026, 11, 2, 5); // 2 ธ.ค. 2026 = ปีจันทรคติ 2026 (丙午)
  const P = { birthdate: '2000-08-16', birthtime: '04:00', gender: 'หญิง' };
  const c = computeChart(P, NOW);
  assert.equal(c.ziweiYear.year, 2026);
  assert.equal(c.ziweiYear.age, 27);
  assert.match(chartText(P, NOW), /ดวงจรรายปี/);
  assert.equal(computeChart({ birthdate: '2000-08-16' }, NOW).ziweiYear, null);
});
