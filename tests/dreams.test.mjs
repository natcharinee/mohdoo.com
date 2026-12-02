// ตำราทำนายฝัน (lib/calc/dreams.js + ตำรา "dreams" ในหลังบ้าน)
// ข้อกำหนด: คำทำนายเขียนเองทั้งหมด (ไม่คัดลอกตำรา) · ไม่ฟันธงเรื่องความตาย/โรคร้าย · ไม่ให้เลขเด็ดหรือเลขหวย
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DREAMS_DATA, DREAM_CATS } from '../lib/calc/data/dreams-data.js';
import { findDreams, dreamText, isDreamAsk, DREAM_LEVEL_SCORE } from '../lib/calc/dreams.js';
import { setKB, DEFAULT_KB, validateTable, KB_TABLES, kbRows } from '../lib/calc/kb.js';
import { askScore } from '../lib/calc/score.js';

const keysOf = (e) => e.keys.split(',').map((k) => k.trim()).filter(Boolean);

test('default dream book: 100+ entries, valid fields, unique keys, sane lengths', () => {
  assert.ok(DREAMS_DATA.length >= 100, `มี ${DREAMS_DATA.length} เรื่อง`);
  const seen = new Map();
  for (const e of DREAMS_DATA) {
    assert.ok(DREAM_CATS.includes(e.cat), `หมวดไม่รู้จัก: ${e.cat}`);
    assert.ok(['good', 'mixed', 'neutral', 'bad'].includes(e.lv), `ระดับ: ${e.keys}`);
    assert.ok(e.mean.length >= 25 && e.mean.length <= 300, `ความยาวคำทำนาย "${e.keys}": ${e.mean.length}`);
    for (const k of keysOf(e)) {
      assert.ok([...k].length >= 2, `คำ "${k}" สั้นเกินไป (จับผิดง่าย)`);
      assert.ok(!seen.has(k), `คำ "${k}" ซ้ำกับ "${seen.get(k)}"`);
      seen.set(k, e.keys);
    }
  }
});

test('content policy: no lottery numbers, no deterministic death/illness claims', () => {
  const banned = /เลขเด็ด|เลขหวย|ถูกหวย|ถูกรางวัล|ซื้อเลข|ใบ้หวย|จะตาย|ต้องตาย|ตายแน่|เป็นมะเร็ง|ป่วยหนักแน่|จะเป็นโรค/;
  for (const e of DREAMS_DATA) assert.ok(!banned.test(e.mean), `"${e.keys}": ${e.mean.match(banned)?.[0]}`);
  assert.ok(DREAMS_DATA.every((e) => /มัก|อาจ|เชื่อกัน|ตีความ|นิยม|ตามความเชื่อ|หมายถึง|สื่อ|บอก|สะท้อน|ชวน|แนะ/.test(e.mean)), 'ทุกคำทำนายควรเป็นถ้อยคำแบบตีความ ไม่ฟันธง');
});

test('findDreams: matches Thai text with no spaces, longest keyword first, max 3', () => {
  const r = findDreams('ฝันเห็นงูใหญ่เลื้อยเข้ามาในบ้านแล้วกัดเท้า');
  assert.ok(r.length >= 1 && r.length <= 3);
  assert.equal(r[0].hit, 'งูใหญ่');
  assert.ok(r.some((x) => x.keys.includes('งู')));
  assert.deepEqual(findDreams('วันนี้อากาศดี ไปกินข้าวกับเพื่อน'), []);
  assert.deepEqual(findDreams(''), []);
});

test('findDreams: a longer phrase wins over a shorter word it contains (ฟันหัก vs ฟัน)', () => {
  const r = findDreams('ฝันว่าฟันหักไปสองซี่');
  assert.ok(r[0].keys.includes('ฟันหัก'), r[0].keys);
});

test('isDreamAsk: by service title or by the word ฝัน in the question', () => {
  assert.equal(isDreamAsk({ title: 'ทำนายฝัน', question: 'เห็นงูใหญ่' }), true);
  assert.equal(isDreamAsk({ title: 'ถามไพ่', data: { question: 'เมื่อคืนฝันเห็นพระ' } }), true);
  assert.equal(isDreamAsk({ title: 'ถามไพ่', question: 'งานใหม่จะเป็นอย่างไร' }), false);
});

test('dreamText for the AI: book entries first, says how to use them, no lottery', () => {
  const t = dreamText('ฝันเห็นงูใหญ่');
  assert.match(t, /ตำราทำนายฝัน/);
  assert.match(t, /งู/);
  assert.match(t, /ไม่ให้เลขเด็ด/);
  assert.equal(dreamText('วันนี้อากาศดี'), '');
});

test('askScore for dream questions: level from the matched entries, detail for the AI', () => {
  const good = askScore({ svc: 'psychic:8', title: 'ทำนายฝัน', topic: 'ภาพรวม', data: { question: 'ฝันเห็นพระพุทธรูป' }, at: Date.UTC(2026, 11, 2) }, {});
  assert.equal(good.basis, 'ตำราทำนายฝัน');
  assert.equal(good.score, DREAM_LEVEL_SCORE.good);
  assert.match(good.detail, /ตำราทำนายฝัน/);
  assert.equal(good.dream.length >= 1, true);
  const none = askScore({ svc: 'psychic:8', title: 'ทำนายฝัน', topic: 'ภาพรวม', data: { question: 'ฝันแปลกมาก' }, at: Date.UTC(2026, 11, 2) }, {});
  assert.ok(!none || none.basis !== 'ตำราทำนายฝัน');
});

test('KB table "dreams": editable free list — add/remove rows, validated', () => {
  assert.ok(KB_TABLES.dreams);
  assert.equal(DEFAULT_KB.dreams.length, DREAMS_DATA.length);
  assert.equal(validateTable('dreams', DEFAULT_KB.dreams).ok, true);
  const added = [...DEFAULT_KB.dreams, { keys: 'ฝันเห็นยูนิคอร์น', cat: 'สัตว์', lv: 'good', mean: 'ตามความเชื่อมักหมายถึงความหวังและความสร้างสรรค์ ลองเริ่มสิ่งใหม่ที่ตั้งใจไว้' }];
  assert.equal(validateTable('dreams', added).ok, true);
  assert.equal(validateTable('dreams', DEFAULT_KB.dreams.slice(5)).ok, true);
  assert.equal(validateTable('dreams', [{ keys: '', cat: 'สัตว์', lv: 'good', mean: 'x'.repeat(30) }]).ok, false);
  assert.equal(validateTable('dreams', [{ keys: 'งู', cat: 'สัตว์', lv: 'wrong', mean: 'x'.repeat(30) }]).ok, false);
  assert.equal(validateTable('dreams', [{ keys: 'ก', cat: 'สัตว์', lv: 'good', mean: 'x'.repeat(30) }]).ok, false);
  assert.equal(validateTable('dreams', [{ keys: 'งู', cat: 'สัตว์', lv: 'good', mean: 'x'.repeat(30) }, { keys: 'งู,ปลา', cat: 'สัตว์', lv: 'good', mean: 'x'.repeat(30) }]).ok, false, 'คำซ้ำข้ามเรื่อง');
  assert.equal(validateTable('dreams', Array.from({ length: 401 }, (_, i) => ({ keys: `คำที่${i}`, cat: 'สัตว์', lv: 'good', mean: 'x'.repeat(30) }))).ok, false);
});

test('edits in the KB reach the lookup (and revert)', () => {
  const edited = [{ keys: 'ยูนิคอร์น', cat: 'สัตว์', lv: 'good', mean: 'ตามความเชื่อมักหมายถึงความหวังและความสร้างสรรค์' }];
  setKB({ dreams: { data: edited } });
  try {
    assert.equal(kbRows('dreams').length, 1);
    assert.equal(findDreams('ฝันเห็นยูนิคอร์น')[0].hit, 'ยูนิคอร์น');
    assert.deepEqual(findDreams('ฝันเห็นงู'), []);
  } finally { setKB({}); }
  assert.ok(findDreams('ฝันเห็นงู').length >= 1);
});

test('wiring: slip answer for dreams, checkout passes title, backoffice can add/remove dream rows', () => {
  const slip = fs.readFileSync('fortune-slip.js', 'utf8');
  assert.match(slip, /calc\.dream|c\.dream/);
  const co = fs.readFileSync('checkout.js', 'utf8');
  assert.match(co, /askScore\(\{ svc: order\.item\.key, title: order\.item\.title/);
  const admin = fs.readFileSync('admin.js', 'utf8');
  assert.match(admin, /id === 'dreams'/);
  assert.match(admin, /เพิ่มเรื่องฝัน/);
  assert.match(fs.readFileSync('lib/calc/browser.js', 'utf8'), /findDreams/);
});
