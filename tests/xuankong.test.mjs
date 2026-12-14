// ผังดาวเหินประจำบ้าน (玄空飛星: 運盤 · 山星 · 向星) และการจับคู่ 八宅 · lib/calc/xuankong.js
// ค่าอ้างอิงภายนอก: ผังจากเครื่องคำนวณ Skillon (skillon.com/feng-shui-calculator) 6 ผัง · ตาราง 24 山 ของ Wikipedia "Flying Star Feng Shui"
// รูปแบบแถวด้านล่าง = [วัง, ดาวภูเขา(山星), ดาวน้ำ/ดาวหน้า(向星), ดาวรอบ(運盤)] ตามที่หน้าเว็บอ้างอิงพิมพ์ไว้
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mountainAt, MOUNTAINS, periodOf, houseChart, classifyPattern, bazhaiMatch, xuankongText, XK_PATTERNS } from '../lib/calc/xuankong.js';
import { kua, annualStars } from '../lib/calc/fengshui.js';
import { METHODS } from '../lib/calc/data/method-registry.js';
import { KB_TABLES, KB_SCHEMA, DEFAULT_KB } from '../lib/calc/kb.js';

const CODES = ['SE', 'S', 'SW', 'E', 'C', 'W', 'NE', 'N', 'NW'];
function rows(r) { return Object.fromEntries(CODES.map((c, i) => [c, [r[i][0], r[i][1], r[i][2]]])); }
const got = (chart) => Object.fromEntries(CODES.map((c) => [c, [chart.palaces[c].mountain, chart.palaces[c].water, chart.palaces[c].base]]));

const REF = [
  { name: '8 运 หัน 丙 (S1 157.6–172.5°)', period: 8, deg: 165, facing: '丙', sitting: '壬', pattern: 'shuangXingHuiZuo',
    cells: rows([[5, 2, 7], [9, 7, 3], [7, 9, 5], [6, 1, 6], [4, 3, 8], [2, 5, 1], [1, 6, 2], [8, 8, 4], [3, 4, 9]]) },
  { name: '8 运 หัน 午 (S2 172.6–187.5°)', period: 8, deg: 180, facing: '午', sitting: '子', pattern: 'shuangXingHuiXiang',
    cells: rows([[3, 4, 7], [8, 8, 3], [1, 6, 5], [2, 5, 6], [4, 3, 8], [6, 1, 1], [7, 9, 2], [9, 7, 4], [5, 2, 9]]) },
  { name: '8 运 หัน 坤 (SW2 217.6–232.5°) · ดาว 5 เข้ากลางฝั่งดาวน้ำ', period: 8, deg: 225, facing: '坤', sitting: '艮', pattern: 'shangShanXiaShui',
    cells: rows([[1, 4, 7], [6, 9, 3], [8, 2, 5], [9, 3, 6], [2, 5, 8], [4, 7, 1], [5, 8, 2], [7, 1, 4], [3, 6, 9]]) },
  { name: '9 运 หัน 丙 (S1) · ดาว 5 เข้ากลางฝั่งดาวภูเขา', period: 9, deg: 165, facing: '丙', sitting: '壬', pattern: 'shuangXingHuiXiang',
    cells: rows([[4, 5, 8], [9, 9, 4], [2, 7, 6], [3, 6, 7], [5, 4, 9], [7, 2, 2], [8, 1, 3], [1, 8, 5], [6, 3, 1]]) },
  { name: '9 运 หัน 坤 (SW2)', period: 9, deg: 225, facing: '坤', sitting: '艮', pattern: 'shuangXingHuiZuo',
    cells: rows([[4, 5, 8], [8, 1, 4], [6, 3, 6], [5, 4, 7], [3, 6, 9], [1, 8, 2], [9, 9, 3], [7, 2, 5], [2, 7, 1]]) },
  { name: '7 运 หัน 子 (N2 352.6–7.5°)', period: 7, deg: 0, facing: '子', sitting: '午', pattern: 'shuangXingHuiXiang',
    cells: rows([[1, 4, 6], [6, 8, 2], [8, 6, 4], [9, 5, 5], [2, 3, 7], [4, 1, 9], [5, 9, 1], [7, 7, 3], [3, 2, 8]]) },
];

for (const ref of REF) {
  test(`ผังเทียบ Skillon: ${ref.name}`, () => {
    const c = houseChart({ degrees: ref.deg, period: ref.period });
    assert.equal(c.facing.mountain, ref.facing);
    assert.equal(c.sitting.mountain, ref.sitting);
    assert.deepEqual(got(c), ref.cells);
    assert.equal(c.pattern, ref.pattern);
  });
}

test('24 山: ขอบเขตองศาตรงกับตาราง Wikipedia (子 352.6–7.5 · 癸 7.6 · 壬 337.6–352.5) และมีครบ 24 ภูเขาเรียงตามเข็มนาฬิกาจากเหนือ', () => {
  assert.equal(MOUNTAINS.length, 24);
  assert.deepEqual(MOUNTAINS.slice(0, 6), ['子', '癸', '丑', '艮', '寅', '甲']);
  const at = (d) => mountainAt(d).mountain;
  assert.equal(at(0), '子'); assert.equal(at(7.5), '子'); assert.equal(at(7.6), '癸'); assert.equal(at(352.6), '子'); assert.equal(at(352.5), '壬'); assert.equal(at(337.6), '壬');
  assert.equal(at(157.6), '丙'); assert.equal(at(172.5), '丙'); assert.equal(at(172.6), '午'); assert.equal(at(187.5), '午'); assert.equal(at(217.6), '坤'); assert.equal(at(232.5), '坤');
  assert.equal(at(360), '子'); assert.equal(at(-10), '壬');
  // ขั้ว 陰陽 ตาม Wikipedia (กลุ่ม 辰戌丑未 และ 寅申巳亥 ที่ต่างจากที่หลายคนจำ)
  const yang = '壬艮寅甲巽巳丙坤申庚乾亥'.split('');
  for (const m of MOUNTAINS) assert.equal(mountainAt(MOUNTAINS.indexOf(m) * 15).yang, yang.includes(m), `${m}`);
});

test('รอบ運 (元運) ตัดที่ลี่ชุน: 2004-02-04 เริ่ม 8 · 2024-02-04 เริ่ม 9 · ก่อนลี่ชุนยังเป็นรอบก่อน', () => {
  assert.equal(periodOf(2023, 12, 31), 8);
  assert.equal(periodOf(2024, 2, 3), 8);
  assert.equal(periodOf(2024, 2, 5), 9);
  assert.equal(periodOf(2004, 2, 5), 8);
  assert.equal(periodOf(1984, 2, 5), 7);
  assert.equal(periodOf(2043, 12, 31), 9);
  assert.equal(periodOf(2044, 3, 1), 1);
  assert.equal(periodOf(1864, 3, 1), 1);
});

test('ใส่เฉพาะปี: ใช้กลางปี แต่ปีที่เป็นปีเปลี่ยนรอบ (2004/2024) ต้องเตือนว่าต้องรู้วันที่', () => {
  const a = houseChart({ degrees: 180, buildYear: 2010 });
  assert.equal(a.period, 8);
  assert.ok(!a.notes.some((n) => /ปีเปลี่ยนรอบ/.test(n)));
  const b = houseChart({ degrees: 180, buildYear: 2024 });
  assert.equal(b.period, 9);
  assert.ok(b.notes.some((n) => /ปีเปลี่ยนรอบ/.test(n)));
  assert.equal(houseChart({ degrees: 180, buildYear: 2024, buildMonth: 1, buildDay: 10 }).period, 8);
});

test('รูปแบบ (pattern) จำแนกจากดาวรอบ: 旺山旺向 · 上山下水 · 雙星會向 · 雙星會坐 และกรณีไม่เข้า = null', () => {
  const mk = (sit, face) => ({ N: { mountain: sit[0], water: sit[1] }, S: { mountain: face[0], water: face[1] } });
  // นั่ง N หัน S รอบ 8
  assert.equal(classifyPattern(mk([8, 3], [2, 8]), 'N', 'S', 8), 'wangShanWangXiang');
  assert.equal(classifyPattern(mk([5, 8], [8, 1]), 'N', 'S', 8), 'shangShanXiaShui');
  assert.equal(classifyPattern(mk([1, 2], [8, 8]), 'N', 'S', 8), 'shuangXingHuiXiang');
  assert.equal(classifyPattern(mk([8, 8], [1, 2]), 'N', 'S', 8), 'shuangXingHuiZuo');
  assert.equal(classifyPattern(mk([1, 2], [3, 4]), 'N', 'S', 8), null);
  assert.deepEqual(Object.keys(XK_PATTERNS).sort(), ['shangShanXiaShui', 'shuangXingHuiXiang', 'shuangXingHuiZuo', 'wangShanWangXiang']);
});

test('ใส่ทิศ 8 ทิศแทนองศา: ใช้ภูเขากึ่งกลางของวัง (子午卯酉乾坤艮巽) และบอกว่าละเอียดแค่ 45°', () => {
  const c = houseChart({ direction: 'S', period: 8 });
  assert.equal(c.facing.mountain, '午');
  assert.equal(c.sitting.mountain, '子');
  assert.ok(c.notes.some((n) => /45/.test(n)));
  assert.equal(houseChart({ direction: 'NE', period: 8 }).facing.mountain, '艮');
  assert.equal(houseChart({ direction: 'SW', period: 8 }).facing.mountain, '坤');
  assert.equal(houseChart({ direction: 'xx', period: 8 }), null);
});

test('หันห่างกึ่งกลางภูเขา (兼向) → เตือนว่าระบบทำเฉพาะ正向 ไม่คำนวณตารางแทนดาว (替卦)', () => {
  assert.ok(!houseChart({ degrees: 181, period: 8 }).notes.some((n) => /兼向/.test(n)));
  const off = houseChart({ degrees: 186, period: 8 });
  assert.ok(off.notes.some((n) => /兼向/.test(n) && /替卦/.test(n)));
  assert.ok(houseChart({ degrees: 172.4, period: 8 }).notes.some((n) => /兼向/.test(n)));
});

test('อินพุตไม่ถูกต้อง: ไม่มีองศา/ทิศ หรือองศาไม่ใช่ตัวเลข → null · รอบที่ไม่ใช่ 1–9 → null', () => {
  assert.equal(houseChart({ period: 8 }), null);
  assert.equal(houseChart({ degrees: NaN, period: 8 }), null);
  assert.equal(houseChart({ degrees: 'abc', period: 8 }), null);
  assert.equal(houseChart({ degrees: 180, period: 0 }), null);
  assert.equal(houseChart({ degrees: 180 }), null); // ไม่รู้รอบและไม่รู้ปีสร้าง → ไม่เดา
});

test('ผังประจำปีทับซ้อน: ใส่ year แล้วแต่ละวังมีดาวเหินประจำปีของปีนั้น (2026 ดาวกลาง 1 เหมือน annualStars)', () => {
  const c = houseChart({ degrees: 180, period: 9, year: 2026 });
  const ann = annualStars(2026);
  for (const a of ann) assert.equal(c.palaces[a.code].annual, a.star, a.code);
  assert.equal(c.palaces.C.annual, 1);
  assert.equal(houseChart({ degrees: 180, period: 9 }).palaces.C.annual, undefined);
});

test('八宅: บ้านนั่งทิศใดกำหนดกลุ่มบ้าน (ตะวันออก/ตะวันตก) เทียบกับเลขกั้วของเจ้าของ และเช็กว่าหน้าบ้านตรงทิศดีของเจ้าของไหม', () => {
  // บ้านหัน S (นั่ง N = 坎 กลุ่มตะวันออก) · เลขกั้ว 1 (ตะวันออก) ทิศดี: SE E S N → หัน S เป็นทิศดี
  const k1 = kua(1990, true); // กั้วของชายปี 1990
  const m = bazhaiMatch(k1, { degrees: 180 });
  assert.equal(m.houseGroup, 'กลุ่มตะวันออก');
  assert.equal(m.facingDir, 'S');
  const sameGroup = k1.group === 'กลุ่มตะวันออก';
  assert.equal(m.groupMatch, sameGroup);
  const goodCodes = k1.dirs.filter((d) => d.good).map((d) => d.code);
  assert.equal(m.facingGood, goodCodes.includes('S'));
  // บ้านนั่ง S หัน N → นั่ง 離 กลุ่มตะวันออก · บ้านนั่ง NE หัน SW → นั่ง 艮 กลุ่มตะวันตก
  assert.equal(bazhaiMatch(k1, { degrees: 0 }).houseGroup, 'กลุ่มตะวันออก');
  assert.equal(bazhaiMatch(k1, { degrees: 225 }).houseGroup, 'กลุ่มตะวันตก');
  assert.equal(bazhaiMatch(null, { degrees: 225 }).groupMatch, null);
});

test('xuankongText: สรุปผังหน้า/หลัง + รูปแบบ + ข้อจำกัดที่ไม่คำนวณ · ไม่มีข้อมูลบ้านคืนสตริงว่าง', () => {
  assert.equal(xuankongText(null), '');
  const t = xuankongText(houseChart({ degrees: 180, period: 8, year: 2026 }), { kuaInfo: kua(1990, true) });
  assert.match(t, /ผังดาวเหินประจำบ้าน/);
  assert.match(t, /รอบ 8/);
  assert.match(t, /หัน.*午/);
  assert.match(t, /雙星會向/);
  assert.match(t, /ไม่ได้คำนวณ|ยังไม่คำนวณ/);
  assert.match(t, /ห้ามเดา/);
});

test('ทะเบียนวิธี: xuankong ที่คำนวณแล้วต้องมีแหล่งอ้างอิง · 替卦/兼向/ผังชั้นต่อชั้น ต้องเป็น not_computed · 八宅 เป็น prototype', () => {
  const byId = Object.fromEntries(METHODS.map((m) => [m.id, m]));
  assert.equal(byId['xuankong-house'].status, 'computed');
  assert.ok(byId['xuankong-house'].sources.length >= 2);
  assert.equal(byId['xuankong-tigua'].status, 'not_computed');
  assert.equal(byId['xuankong-room-level'].status, 'not_computed');
  assert.equal(byId['bazhai-house-match'].status, 'prototype'); // แหล่งเป็นเว็บผู้ปฏิบัติ ไม่ใช่ตำราต้นทาง
});

test('ตำราแก้ได้: ตาราง xkpattern มี 4 รูปแบบ ล็อกชื่อ แก้ได้เฉพาะความหมาย', () => {
  assert.ok(KB_TABLES.xkpattern);
  assert.equal(KB_SCHEMA.xkpattern.key, 'pattern');
  assert.equal(DEFAULT_KB.xkpattern.length, 4);
  assert.deepEqual(DEFAULT_KB.xkpattern.map((x) => x.pattern).sort(), Object.keys(XK_PATTERNS).sort());
});

test('เชื่อมระบบ: browser เปิด houseChart/xuankongText · หลังบ้านมีช่องทดลอง · ฟอร์มฮวงจุ้ยมีช่ององศาและปีสร้าง · คะแนนส่งผังให้ AI', async () => {
  const { readFileSync } = await import('node:fs');
  const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
  assert.match(read('lib/calc/browser.js'), /houseChart, xuankongText/);
  const admin = read('admin.js');
  assert.match(admin, /KB_TRY\.xkpattern/);
  assert.match(admin, /id === 'xkpattern'/);
  assert.match(admin, /xkpattern: 'ความหมายรูปแบบผังดาวเหิน/);
  const co = read('checkout.js');
  assert.match(co, /name: 'degrees'/);
  assert.match(co, /name: 'built'/);
});

test('askScore ฮวงจุ้ย: ใส่ทิศหัน + ปีสร้าง (พ.ศ.) → รายละเอียดมีผังดาวเหินประจำบ้าน · ไม่ใส่ปีสร้าง → บอกว่ายังไม่คำนวณและห้ามเดา', async () => {
  const { askScore } = await import('../lib/calc/score.js');
  const profile = { birthdate: '1990-08-15', birthtime: '09:30', gender: 'ชาย', first: 'ทดสอบ' };
  const at = Date.UTC(2026, 11, 14, 5, 0);
  const call = (data) => askScore({ svc: 'fs-house', title: 'ฮวงจุ้ยบ้าน', topic: 'ภาพรวม', data, at }, profile);
  const withBuilt = call({ direction: 'ทิศใต้', degrees: '180', built: '2553' });
  const withoutBuilt = call({ direction: 'ทิศใต้', degrees: '180' });
  const txt = (r) => (r && (r.detail || '')) + '';
  assert.match(txt(withBuilt), /ผังดาวเหินประจำบ้าน/);
  assert.match(txt(withBuilt), /รอบ 8/);
  assert.match(txt(withoutBuilt), /ยังไม่ได้คำนวณ/);
  assert.match(txt(withoutBuilt), /ห้ามเดา/);
});
