// 梅花易數 (ไหเฮวาอี้ซู่) · lib/calc/meihua.js
// ตรวจกับต้นฉบับ 《梅花易數》 (Wikisource zh: 卷一 · 卷三): 先天八卦數 · 年月日時起卦 · 觀梅占 (辰年十二月十七日申時 → 澤火革 動爻 1 變咸 互乾巽)
//   · 牡丹占 (巳年三月十六日卯時 → 天風姤 動爻 5 變鼎 互重乾) · ตัวอย่าง 西林寺牌額占 · 少年有喜色占 · 老人有憂色占 · 體用 · 乾坤無互
// สูตรที่ต้นฉบับไม่ได้ระบุ (闰月 · ชวดดึก 23:00 · 農曆) → ยังไม่คำนวณจนกว่าเลือกสำนัก · ไม่ตัดสินดีร้าย
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { castHexagram, castByTimeNumbers, meihuaByTime, meihuaByNumbers, meihuaText, relationOf, TRIGRAM_NAMES, ELEMENT_OF } from '../lib/calc/meihua.js';
import { chineseLunar } from '../lib/calc/cnlunar.js';
import { setKB, DEFAULT_KB, validateTable } from '../lib/calc/kb.js';
import { computeChart, chartText } from '../lib/calc/chart.js';

const name = (h) => `${h.n}${h.zh}`;

test('pre-heaven numbers and five elements of the 8 trigrams', () => {
  assert.deepEqual(TRIGRAM_NAMES, ['乾', '兌', '離', '震', '巽', '坎', '艮', '坤']);
  assert.deepEqual(TRIGRAM_NAMES.map((t) => ELEMENT_OF[t]), ['金', '金', '火', '木', '木', '水', '土', '土']);
});

test('five-element relations between 體 and another trigram', () => {
  assert.equal(relationOf('金', '金'), 'same');
  assert.equal(relationOf('金', '水'), 'ti_gen_yong'); // 金生水: 體生用
  assert.equal(relationOf('水', '金'), 'yong_gen_ti'); // 用生體
  assert.equal(relationOf('金', '木'), 'ti_ke_yong'); // 金克木
  assert.equal(relationOf('金', '火'), 'yong_ke_ti'); // 火克金
  for (const [a, b] of [['木', '火'], ['火', '土'], ['土', '金'], ['木', '土'], ['土', '水'], ['水', '火']]) assert.ok(['ti_gen_yong', 'ti_ke_yong'].includes(relationOf(a, b)), `${a}${b}`);
});

// 觀梅占: 辰年(5) + 十二月(12) + 十七日(17) = 34 → 34 mod 8 = 2 兌 上卦 · +申時(9) = 43 → 43 mod 8 = 3 離 下卦 · 43 mod 6 = 1 動爻
test('classic example "plum blossom" (辰 year, 12th month, 17th day, 申 hour): upper 兌 lower 離, moving line 1 → 澤火革, relating 澤山咸, mutual 天風姤', () => {
  const r = castByTimeNumbers(5, 12, 17, 9);
  assert.deepEqual([r.upperN, r.lowerN, r.moving, r.total], [2, 3, 1, 43]);
  assert.deepEqual([r.upper, r.lower], ['兌', '離']);
  assert.equal(name(r.ben), '49革');
  assert.equal(name(r.bian), '31咸');
  assert.equal(name(r.hu), '44姤'); // 互見乾巽
  assert.deepEqual([r.hu.upper, r.hu.lower], ['乾', '巽']);
  // 動爻อยู่ในไตรลักษณ์ล่าง → ล่าง (離火) เป็น 用 · บน (兌金) เป็น 體 · 火克金 = 用克體
  assert.deepEqual([r.ti.trigram, r.yong.trigram], ['兌', '離']);
  assert.equal(r.tiyong, 'yong_ke_ti');
});

test('classic example "peony" (巳 year, 3rd month, 16th day, 卯 hour): 乾 over 巽 → 天風姤, moving line 5, relating 火風鼎, mutual double 乾', () => {
  const r = castByTimeNumbers(6, 3, 16, 4);
  assert.deepEqual([r.upperN, r.lowerN, r.moving, r.total], [1, 5, 5, 29]);
  assert.equal(name(r.ben), '44姤');
  assert.equal(name(r.bian), '50鼎');
  assert.equal(name(r.hu), '1乾');
  // 動爻 5 อยู่ไตรลักษณ์บน → บน (乾金) เป็น 用 · ล่าง (巽木) เป็น 體 · 金克木 = 用克體
  assert.deepEqual([r.ti.trigram, r.yong.trigram, r.tiyong], ['巽', '乾', 'yong_ke_ti']);
});

test('other worked examples from the book: 山地剝 (moving 3 → 艮 · mutual double 坤) · 山火賁 (moving 5) · 天風姤 (moving 4)', () => {
  const a = castHexagram(7, 8, 3); // 西林寺牌額占
  assert.equal(a.ben.n, 23); // 山地剝 (ข้อมูลเดิมใช้ตัวย่อ 剥)
  assert.equal(a.bian.upper + a.bian.lower, '艮艮');
  assert.equal(name(a.hu), '2坤');
  const b = castHexagram(7, 3, 5); // 少年有喜色占
  assert.equal(b.ben.n, 22); // 山火賁 (ข้อมูลอี้จิงเดิมใช้ตัวย่อ 贲)
  const c = castHexagram(1, 5, 4); // 老人有憂色占
  assert.equal(name(c.ben), '44姤');
  assert.equal(c.moving, 4);
});

test('remainders: trigram remainder 0 → 坤 (8) · moving-line remainder 0 → 6', () => {
  const r = castByTimeNumbers(8, 8, 8, 8); // 24 mod 8 = 0 → 坤 · 32 mod 8 = 0 → 坤 · 32 mod 6 = 2
  assert.deepEqual([r.upperN, r.lowerN, r.moving], [8, 8, 2]);
  const z = castByTimeNumbers(1, 2, 3, 6); // 6 mod 8 = 6 · 12 mod 8 = 4 · 12 mod 6 = 0 → 6
  assert.deepEqual([z.upperN, z.lowerN, z.moving], [6, 4, 6]);
});

test('pure 乾/坤 have no mutual hexagram: the mutual is taken from the changed hexagram (book rule), and says so', () => {
  const r = castHexagram(1, 1, 1);
  assert.equal(name(r.ben), '1乾');
  assert.equal(r.huFrom, 'bian');
  assert.equal(name(r.bian), '44姤');
  assert.equal(name(r.hu), '1乾'); // 互ของ姤 = 重乾
  assert.equal(castHexagram(7, 8, 3).huFrom, 'ben');
});

test('mutual and changed trigrams are compared with 體 (five-element relation each)', () => {
  const r = castByTimeNumbers(5, 12, 17, 9);
  // 體 = 兌金 · 互: 乾金(บน) 巽木(ล่าง) · 變卦: ไตรลักษณ์ที่เปลี่ยน (ล่าง 離→艮 土)
  assert.deepEqual(r.huRel.map((x) => [x.trigram, x.rel]), [['乾', 'same'], ['巽', 'ti_ke_yong']]);
  assert.deepEqual([r.bianRel.trigram, r.bianRel.rel], ['艮', 'yong_gen_ti']);
});

test('number method: two numbers → upper = n1 mod 8, lower = n2 mod 8, moving = (n1+n2) mod 6, flagged as common practice', () => {
  const r = meihuaByNumbers(11, 20);
  assert.deepEqual([r.upper, r.lower, r.moving], ['離', '震', 1]);
  assert.equal(name(r.ben), '21噬嗑');
  assert.ok(r.notes.some((n) => /ตัวเลข|เลข 2 จำนวน/.test(n)));
  assert.equal(meihuaByNumbers(0, 5), null);
  assert.equal(meihuaByNumbers(1.5, 5), null);
});

test('time method from the Gregorian date (Chinese lunar calendar): lunar 2000-12-17 at 申 hour matches the classic example', () => {
  let found = null;
  for (let t = Date.UTC(2000, 11, 1); t < Date.UTC(2001, 1, 10) && !found; t += 864e5) {
    const d = new Date(t); const l = chineseLunar(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
    if (l.year === 2000 && l.month === 12 && l.day === 17 && !l.leap) found = d;
  }
  assert.ok(found, 'ไม่พบวันที่');
  const r = meihuaByTime(found.getUTCFullYear(), found.getUTCMonth() + 1, found.getUTCDate(), 16, 0);
  assert.equal(r.computed, true);
  assert.deepEqual([r.yearNo, r.monthNo, r.dayNo, r.hourNo], [5, 12, 17, 9]);
  assert.equal(name(r.ben), '49革');
  assert.equal(name(r.bian), '31咸');
});

test('not computed without a time, in a leap month, or in the late-zi hour, until the owner picks a school', () => {
  assert.equal(meihuaByTime(2000, 8, 16, NaN, 0).computed, false);
  const leap = meihuaByTime(2020, 5, 23, 12, 0); // เดือน 4 อธิก
  assert.equal(leap.computed, false);
  assert.ok(leap.pending.some((p) => /อธิกมาส/.test(p)));
  assert.equal(meihuaByTime(2020, 5, 23, 12, 0, { leapRule: 'same' }).computed, true);
  const late = meihuaByTime(2000, 8, 16, 23, 30);
  assert.equal(late.computed, false);
  assert.ok(late.pending.some((p) => /23:00/.test(p)));
  const next = meihuaByTime(2000, 8, 16, 23, 30, { lateZi: 'next' });
  const nd = meihuaByTime(2000, 8, 17, 0, 30);
  assert.equal(next.computed, true);
  assert.equal(name(next.ben), name(nd.ben));
  assert.equal(next.moving, nd.moving);
  assert.equal(meihuaByTime(1899, 1, 1, 12, 0), null);
});

test('KB tables for meihua: defaults valid, names locked, meanings editable, no fatalistic wording', () => {
  assert.deepEqual(['meihuaTrigrams', 'meihuaRelations'].map((k) => DEFAULT_KB[k].length), [8, 5]);
  for (const id of ['meihuaTrigrams', 'meihuaRelations']) assert.ok(validateTable(id, DEFAULT_KB[id]).ok, id);
  const rows = DEFAULT_KB.meihuaTrigrams.map((x) => ({ ...x }));
  rows[0].mean = 'ความหมายใหม่ที่ทีมแก้'; rows[0].zh = 'ห้ามแก้';
  const v = validateTable('meihuaTrigrams', rows);
  assert.equal(v.data[0].mean, 'ความหมายใหม่ที่ทีมแก้');
  assert.equal(v.data[0].zh, '乾');
  assert.equal(validateTable('meihuaTrigrams', rows.slice(1)).ok, false);
  const all = ['meihuaTrigrams', 'meihuaRelations'].flatMap((id) => DEFAULT_KB[id].map((r) => r.mean)).join(' ');
  assert.ok(!/ตาย|มรณะ|มะเร็ง|เลขเด็ด|หวย|อายุสั้น|ฆ่า/.test(all));
});

test('meihuaText: numbers, hexagrams, 體用, relations; says what is not computed; no verdict; uses edited KB; marks draft', () => {
  const r = castByTimeNumbers(5, 12, 17, 9);
  const t = meihuaText(r);
  for (const w of ['梅花易數', 'ห้ามคำนวณ', 'ยังไม่คำนวณ', '澤火革', '咸', '體', '用', '兌', '離', 'ร่าง', 'แนวโน้ม', '43']) assert.ok(t.includes(w), w);
  assert.match(t, /ไม่ตัดสิน/);
  const rows = DEFAULT_KB.meihuaTrigrams.map((x) => ({ ...x, mean: x.zh === '兌' ? 'ความหมายทดสอบจากทีม' : x.mean }));
  setKB({ meihuaTrigrams: { data: rows, reviewed: true }, meihuaRelations: { data: DEFAULT_KB.meihuaRelations, reviewed: true } });
  try { assert.match(meihuaText(castByTimeNumbers(5, 12, 17, 9)), /ความหมายทดสอบจากทีม/); } finally { setKB({}); }
  assert.match(meihuaText({ computed: false, pending: ['ไม่ทราบเวลา'], notes: [] }), /ไม่ทราบเวลา/);
  assert.equal(meihuaText(null), '');
});

test('computeChart/chartText include the meihua of the current moment (Thai time)', () => {
  const NOW = Date.UTC(2000, 7, 16, 9, 0); // 16:00 น. เวลาไทย (申)
  const c = computeChart({ birthdate: '1990-08-15' }, NOW);
  assert.equal(c.meihua.computed, true);
  assert.match(chartText({ birthdate: '1990-08-15' }, NOW), /梅花易數/);
});
