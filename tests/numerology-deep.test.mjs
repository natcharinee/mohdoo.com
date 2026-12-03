// เลขศาสตร์ตะวันตกเชิงลึก (Pythagorean) · lib/calc/numerology.js
// หลักการ: รายงาน "เลขหลักเดียว" ซึ่งทุกวิธีรวมเลขได้ตรงกัน + ระบุแยกว่าวิธีไหนอาจให้เลขมาสเตอร์ 11/22/33 (สำนักต่างกัน ไม่เลือกให้)
// ตารางตัวอักษร/ตัวอย่าง: numerology.com (เส้นทางชีวิต 10-22-1980 = 5 · สูตร Personal Month) และ compuuteio/numerology (README: Barack Obama 1961-08-04
//   → เส้นทางชีวิต 2 · ใจปรารถนา 1 · บุคลิก 22 · ชื่อ 5 · เลขรวม 7)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LETTER_VALUE, digitRoot, reduceKeep, lifePathDeep, nameNumbers, personalYear, personalMonth, personalDay, universalYear, universalMonth, numerologyDeep, numerologyDeepText } from '../lib/calc/numerology.js';
import { setKB, DEFAULT_KB, validateTable } from '../lib/calc/kb.js';
import { computeChart, chartText } from '../lib/calc/chart.js';

test('Pythagorean letter table: A–I 1–9 · J–R 1–9 · S–Z 1–8', () => {
  const t = 'abcdefghijklmnopqrstuvwxyz';
  const exp = [1, 2, 3, 4, 5, 6, 7, 8, 9, 1, 2, 3, 4, 5, 6, 7, 8, 9, 1, 2, 3, 4, 5, 6, 7, 8];
  [...t].forEach((c, i) => assert.equal(LETTER_VALUE[c.toUpperCase()], exp[i], c));
  assert.equal(Object.keys(LETTER_VALUE).length, 26);
});

test('digit root and master-keeping reduction', () => {
  assert.equal(digitRoot(40), 4);
  assert.equal(digitRoot(22), 4);
  assert.equal(digitRoot(9), 9);
  assert.equal(digitRoot(18), 9);
  assert.equal(reduceKeep(22), 22);
  assert.equal(reduceKeep(29), 11);
  assert.equal(reduceKeep(38), 11);
  assert.equal(reduceKeep(33), 33);
  assert.equal(reduceKeep(40), 4);
});

test('life path: numerology.com example 10-22-1980 → 5 (no master numbers in any method)', () => {
  const r = lifePathDeep(1980, 10, 22);
  assert.equal(r.root, 5);
  assert.deepEqual(r.masters, []);
});

test('life path: Obama 1961-08-04 → 2 (both the book method and the code method)', () => {
  assert.equal(lifePathDeep(1961, 8, 4).root, 2);
});

test('life path: methods can disagree on masters — 1986-05-29: root 4, component method gives 22, all-digits method gives 40 → 4', () => {
  const r = lifePathDeep(1986, 5, 29);
  assert.equal(r.root, 4);
  assert.deepEqual(r.masters, [{ n: 22, method: 'component' }]);
});

test('name numbers: Barack Obama → soul urge 1 · personality 22 (root 4, master by whole-name method only) · expression 5', () => {
  const n = nameNumbers('Barack', 'Obama', { yRule: null });
  assert.equal(n.computed, true);
  assert.equal(n.expression.root, 5);
  assert.deepEqual(n.expression.masters, []);
  assert.equal(n.soulUrge.root, 1);
  assert.equal(n.personality.root, 4);
  assert.deepEqual(n.personality.masters, [{ n: 22, method: 'total' }]);
});

test('letter Y: vowel/consonant rule differs by school → soul urge and personality not computed until chosen; expression unaffected', () => {
  const n = nameNumbers('Yoko', 'Ono', {});
  assert.equal(n.computed, true);
  assert.equal(n.expression.root, 2); // 21 + 17 = 38 → 11 → 2
  assert.deepEqual(n.expression.masters.map((m) => `${m.n}${m.method}`).sort(), ['11parts', '11total']);
  assert.equal(n.soulUrge, null);
  assert.equal(n.personality, null);
  assert.ok(n.pending.some((p) => /Y/.test(p)));
  const c = nameNumbers('Yoko', 'Ono', { yRule: 'consonant' }); // สระ O O O O = 24 → 6 · พยัญชนะ Y K N = 14 → 5
  assert.deepEqual([c.soulUrge.root, c.personality.root], [6, 5]);
  const v = nameNumbers('Yoko', 'Ono', { yRule: 'vowel' }); // สระ Y O O O O = 31 → 4 · พยัญชนะ K N = 7
  assert.deepEqual([v.soulUrge.root, v.personality.root], [4, 7]);
});

test('names with non-Latin letters (e.g. Thai) are not computed: Pythagorean needs Latin letters, no transliteration is guessed', () => {
  const n = nameNumbers('สมชาย', 'ใจดี', {});
  assert.equal(n.computed, false);
  assert.ok(n.pending.some((p) => /ภาษาอังกฤษ|ตัวอักษรละติน/.test(p)));
  assert.equal(nameNumbers('', '', {}).computed, false);
  const acc = nameNumbers('José', 'Núñez', {}); // ตัดเครื่องหมายกำกับ
  assert.equal(acc.computed, true);
});

test('personal cycles never use master numbers; calendar year · month formula follows the published steps (not the article’s arithmetic slip)', () => {
  // numerology.com: เกิด 26 เม.ย. ปี 1995 → 4+2+6 = 12 → +(1+9+9+5) = 36 → 9 ; เดือนพฤษภาคม (5): 9 + 5 = 14 → 5
  assert.equal(personalYear(4, 26, 1995), 9);
  assert.equal(personalMonth(4, 26, 1995, 5), 5);
  // เกิด 22 ต.ค. · ปีจร 2026 → (1+0)+(2+2)+(2+0+2+6) = 15 → 6 · ธ.ค. → 6+12 = 18 → 9 · วันที่ 2 → 9+2 = 11 → 2 (ไม่ใช้ 11)
  assert.equal(personalYear(10, 22, 2026), 6);
  assert.equal(personalMonth(10, 22, 2026, 12), 9);
  assert.equal(personalDay(10, 22, 2026, 12, 2), 2);
  assert.equal(universalYear(2026), 1);
  assert.equal(universalMonth(2026, 12), 4); // 12+2+0+2+6 = 22 → 4 (ตัวอย่างของ numerology.com)
});

test('numerologyDeep: birth-date numbers, name numbers, maturity, cycles; says what is not computed', () => {
  const r = numerologyDeep({ y: 1961, m: 8, d: 4, first: 'Barack', last: 'Obama' }, { y: 2026, m: 12, d: 2 }, {});
  assert.equal(r.lifePath.root, 2);
  assert.deepEqual([r.birthday.day, r.birthday.root], [4, 4]);
  assert.equal(r.expression.root, 5);
  assert.equal(r.maturity.root, 7); // 2 + 5
  assert.equal(r.cycles.personalYear, personalYear(8, 4, 2026));
  assert.equal(r.cycles.universalYear, 1);
  const noName = numerologyDeep({ y: 1961, m: 8, d: 4 }, { y: 2026, m: 12, d: 2 }, {});
  assert.equal(noName.name.computed, false);
  assert.equal(noName.maturity, null);
  assert.equal(noName.lifePath.root, 2);
  // เลขวันเกิด: 29 → ตัวเลขหลายหลัก 29 · เลขหลักเดียว 2 · ลดเป็น 11 ได้ตามบางสำนัก
  const b = numerologyDeep({ y: 1990, m: 1, d: 29 }, { y: 2026, m: 12, d: 2 }, {});
  assert.deepEqual([b.birthday.day, b.birthday.root], [29, 2]);
  assert.deepEqual(b.birthday.masters, [{ n: 11, method: 'reduce' }]);
  assert.equal(numerologyDeep({ y: 1990, m: 1, d: 22 }, { y: 2026, m: 12, d: 2 }, {}).birthday.masters[0].n, 22);
  assert.equal(numerologyDeep({ y: 1990, m: 2, d: 30 }, { y: 2026, m: 12, d: 2 }, {}), null); // วันที่ไม่ถูกต้อง
});

test('KB tables for numerology: defaults valid, labels locked, meanings editable, no fatalistic wording', () => {
  assert.deepEqual(['numerologyNumbers', 'numerologyRoles'].map((k) => DEFAULT_KB[k].length), [12, 9]);
  for (const id of ['numerologyNumbers', 'numerologyRoles']) assert.ok(validateTable(id, DEFAULT_KB[id]).ok, id);
  const rows = DEFAULT_KB.numerologyNumbers.map((x) => ({ ...x }));
  rows[0].mean = 'ความหมายใหม่ที่ทีมแก้'; rows[0].n = '99';
  const v = validateTable('numerologyNumbers', rows);
  assert.equal(v.data[0].mean, 'ความหมายใหม่ที่ทีมแก้');
  assert.equal(v.data[0].n, '1');
  assert.equal(validateTable('numerologyNumbers', rows.slice(1)).ok, false);
  const all = ['numerologyNumbers', 'numerologyRoles'].flatMap((id) => DEFAULT_KB[id].map((r) => r.mean)).join(' ');
  assert.ok(!/ตาย|มรณะ|มะเร็ง|เลขเด็ด|หวย|อายุสั้น|ฆ่า/.test(all));
});

test('numerologyDeepText: roots with masters flagged per method, cycles, not-computed list; no lottery numbers; edited KB; draft mark', () => {
  const r = numerologyDeep({ y: 1986, m: 5, d: 29, first: 'Barack', last: 'Obama' }, { y: 2026, m: 12, d: 2 }, {});
  const t = numerologyDeepText(r);
  for (const w of ['เลขศาสตร์พิธากอรัสเชิงลึก', 'ห้ามคำนวณ', 'ยังไม่คำนวณ', 'เลขเส้นทางชีวิต', 'เลขหลักเดียว', 'สำนัก', 'เลขมาสเตอร์ 22', 'แนวโน้ม', 'ร่าง', 'ปีส่วนตัว']) assert.ok(t.includes(w), w);
  assert.match(t, /Pinnacle|ยอดและอุปสรรค/);
  assert.match(t, /ไม่ใช้เป็นเลขเสี่ยงโชค|ไม่ให้เลขเด็ด/);
  const rows = DEFAULT_KB.numerologyNumbers.map((x) => ({ ...x, mean: x.n === '4' ? 'ความหมายทดสอบจากทีม' : x.mean }));
  setKB({ numerologyNumbers: { data: rows, reviewed: true }, numerologyRoles: { data: DEFAULT_KB.numerologyRoles, reviewed: true } });
  try { assert.match(numerologyDeepText(numerologyDeep({ y: 1986, m: 5, d: 29 }, { y: 2026, m: 12, d: 2 }, {})), /ความหมายทดสอบจากทีม/); } finally { setKB({}); }
  assert.equal(numerologyDeepText(null), '');
});

test('computeChart/chartText include the deep numerology (name only when written in Latin letters)', () => {
  const NOW = Date.UTC(2026, 11, 2, 5);
  const c = computeChart({ birthdate: '1961-08-04', first: 'Barack', last: 'Obama' }, NOW);
  assert.equal(c.numerologyDeep.lifePath.root, 2);
  assert.equal(c.numerologyDeep.expression.root, 5);
  assert.match(chartText({ birthdate: '1961-08-04', first: 'Barack', last: 'Obama' }, NOW), /เลขศาสตร์พิธากอรัสเชิงลึก/);
  const th = computeChart({ birthdate: '1961-08-04', first: 'สมชาย', last: 'ใจดี' }, NOW);
  assert.equal(th.numerologyDeep.name.computed, false);
});
