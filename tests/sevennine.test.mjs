// เลข 7 ตัว 9 ฐาน (= มหาสัตตเลข) · lib/calc/sevennine.js
// ทำเฉพาะส่วนที่ตำราส่วนใหญ่ตรงกัน: ฐาน 1–3 (วัน · เดือนจันทรคติ · ปีนักษัตร แถวละ 7 ช่อง) + แถวผลรวม (ฐาน 4) + หัวช่อง 7 ช่อง
// ฐาน 5–9 และการเดินเลขรายปี แต่ละสำนักใช้สูตรต่างกัน → ยังไม่คำนวณ (ระบุไว้ในข้อความที่ส่งให้ AI)
// ตัวอย่างอ้างอิง: เกิดวันพุธ เดือน 11 ปีมะโรง → ฐาน 1 = 4·5·6·7·1·2·3 · ฐาน 2 = 11·12·1·2·3·4·5 · ฐาน 3 = 5·6·7·8·9·10·11 · ผลรวม 20·23·14·17·13·16·19
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cycleRow, sevenNine, sevenNineText, ANIMAL_NO, SLOT_NAMES } from '../lib/calc/sevennine.js';
import { thaiLunar, fromThaiLunar } from '../lib/calc/lunar.js';
import { setKB, DEFAULT_KB, validateTable, kbRows } from '../lib/calc/kb.js';
import { computeChart, chartText } from '../lib/calc/chart.js';

test('cycleRow: counts up from the start number and wraps (1–7 for days, 1–12 for months/years)', () => {
  assert.deepEqual(cycleRow(4, 7), [4, 5, 6, 7, 1, 2, 3]);
  assert.deepEqual(cycleRow(11, 12), [11, 12, 1, 2, 3, 4, 5]);
  assert.deepEqual(cycleRow(5, 12), [5, 6, 7, 8, 9, 10, 11]);
  assert.deepEqual(cycleRow(7, 7), [7, 1, 2, 3, 4, 5, 6]);
  assert.deepEqual(cycleRow(12, 12), [12, 1, 2, 3, 4, 5, 6]);
});

test('animal numbers: ชวด=1 … มะโรง=5 … กุน=12', () => {
  assert.equal(ANIMAL_NO.length, 12);
  assert.deepEqual([ANIMAL_NO[0], ANIMAL_NO[4], ANIMAL_NO[11]], ['ชวด', 'มะโรง', 'กุน']);
});

test('worked example: Wednesday, month 11, year of the Dragon → sum row 20·23·14·17·13·16·19', () => {
  // 1988-11-… เกิดวันพุธ ปีมะโรง (1988 = มะโรง) ในเดือน 11 · หาวันพุธในเดือน 11 ของปีจันทรคติ 2531
  let found = null;
  for (let t = Date.UTC(1988, 8, 20); t < Date.UTC(1988, 11, 10) && !found; t += 864e5) {
    const dt = new Date(t); const l = thaiLunar(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
    if (l && l.month === 11 && !l.second && dt.getUTCDay() === 3) found = dt;
  }
  assert.ok(found, 'ไม่พบวันพุธในเดือน 11');
  const r = sevenNine(found.getUTCFullYear(), found.getUTCMonth() + 1, found.getUTCDate(), 12, 0);
  assert.deepEqual([r.day.n, r.month.n, r.year.n], [4, 11, 5]);
  assert.deepEqual(r.rows, [[4, 5, 6, 7, 1, 2, 3], [11, 12, 1, 2, 3, 4, 5], [5, 6, 7, 8, 9, 10, 11]]);
  assert.deepEqual(r.sum, [20, 23, 14, 17, 13, 16, 19]);
});

test('month number is the Thai lunar month: Loy Krathong 2025-11-05 (full moon) → month 12', () => {
  const r = sevenNine(2025, 11, 5, 12, 0);
  assert.equal(r.month.n, 12);
});

test('Thai animal year changes at Thai New Year (16 Apr): 1990-04-15 = snake(6), 1990-04-16 = horse(7)', () => {
  assert.equal(sevenNine(1990, 4, 15, 12, 0).year.n, 6);
  assert.equal(sevenNine(1990, 4, 16, 12, 0).year.n, 7);
  assert.equal(sevenNine(1990, 6, 15, 12, 0).year.animal, 'มะเมีย');
  assert.ok(sevenNine(1990, 4, 5, 12, 0).notes.some((n) => /ปีนักษัตร.*สำนัก/.test(n)), 'ช่วง มี.ค.–เม.ย. ต้องเตือนว่าแต่ละสำนักเปลี่ยนปีต่างกัน');
  assert.ok(!sevenNine(1990, 9, 15, 12, 0).notes.some((n) => /ปีนักษัตร/.test(n)));
});

test('day changes at dawn (06:00): Wed 2026-12-02 03:00 counts as Tuesday (3) and uses yesterday’s lunar date', () => {
  const early = sevenNine(2026, 12, 2, 3, 0), noon = sevenNine(2026, 12, 2, 12, 0);
  assert.equal(noon.day.n, 4);
  assert.equal(early.day.n, 3);
  assert.ok(early.notes.some((n) => /ก่อนรุ่งเช้า/.test(n)));
  const prev = thaiLunar(2026, 12, 1);
  assert.equal(early.month.n, prev.month);
});

test('no birth time: uses the calendar day and says so', () => {
  const r = sevenNine(2026, 12, 2);
  assert.equal(r.day.n, 4);
  assert.ok(r.notes.some((n) => /ไม่ทราบเวลา/.test(n)));
});

test('leap month (เดือน 8 หลัง) is month 8 with a warning', () => {
  let d = null;
  for (let t = Date.UTC(2026, 5, 1); t < Date.UTC(2026, 8, 1) && !d; t += 864e5) {
    const x = new Date(t); const l = thaiLunar(2026, x.getUTCMonth() + 1, x.getUTCDate());
    if (l && l.second) d = x;
  }
  assert.ok(d, 'ปี 2569 ต้องมีเดือน 8 หลัง');
  const r = sevenNine(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), 12, 0);
  assert.equal(r.month.n, 8);
  assert.ok(r.notes.some((n) => /เดือน 8 หลัง/.test(n)));
});

test('slots: 7 Pali names in order, sums, and highest/lowest slot of the sum row', () => {
  assert.deepEqual(SLOT_NAMES, ['อัตตะ', 'หินะ', 'ธนัง', 'ปิตา', 'มาตา', 'โภคา', 'มัชฌิมา']);
  const r = sevenNine(1990, 6, 15, 12, 0);
  assert.equal(r.slots.length, 7);
  assert.deepEqual(r.slots.map((s) => s.name), SLOT_NAMES);
  assert.deepEqual(r.slots.map((s) => s.sum), r.sum);
  const max = Math.max(...r.sum), min = Math.min(...r.sum);
  assert.deepEqual(r.high, r.slots.filter((s) => s.sum === max).map((s) => s.name));
  assert.deepEqual(r.low, r.slots.filter((s) => s.sum === min).map((s) => s.name));
});

test('text for the AI: rows, slot topics, bases 5–9 NOT computed, do not recompute', () => {
  const t = sevenNineText(sevenNine(1990, 6, 15, 12, 0));
  assert.match(t, /เลข 7 ตัว 9 ฐาน/);
  assert.match(t, /ฐาน 1.*ฐาน 2.*ฐาน 3.*ผลรวม/s);
  assert.match(t, /อัตตะ/);
  assert.match(t, /ฐาน 5–9.*ยังไม่คำนวณ/s);
  assert.match(t, /ห้ามคำนวณ/);
});

test('slot meanings live in the editable KB: 7 rows, validated, edits reach the text', () => {
  assert.equal(DEFAULT_KB.sevennine.length, 7);
  assert.equal(validateTable('sevennine', DEFAULT_KB.sevennine).ok, true);
  assert.equal(validateTable('sevennine', DEFAULT_KB.sevennine.slice(1)).ok, false);
  const edited = DEFAULT_KB.sevennine.map((x) => ({ ...x, mean: x.id === 'Atta' ? 'ทดสอบความหมายอัตตะ' : x.mean }));
  setKB({ sevennine: { data: edited } });
  try {
    assert.equal(kbRows('sevennine')[0].mean, 'ทดสอบความหมายอัตตะ');
    assert.match(sevenNineText(sevenNine(1990, 6, 15, 12, 0)), /ทดสอบความหมายอัตตะ/);
  } finally { setKB({}); }
});

test('computeChart / chartText include 7-digit-9-base for the AI', () => {
  const c = computeChart({ birthdate: '1990-06-15', birthtime: '08:30' }, Date.UTC(2026, 11, 2, 5));
  assert.equal(c.sevenNine.rows.length, 3);
  assert.match(chartText({ birthdate: '1990-06-15', birthtime: '08:30' }, Date.UTC(2026, 11, 2, 5)), /เลข 7 ตัว 9 ฐาน/);
});

test('fromThaiLunar round trip sanity (used by the month tests)', () => {
  const l = thaiLunar(2025, 11, 5);
  assert.equal(fromThaiLunar(l.lunarYear, l.month, l.waxing, l.n, l.second), '2025-11-05');
});

test('backoffice: the table has a try-it box (by birth date) and the browser exposes sevenNine', async () => {
  const fs = (await import('node:fs')).default;
  const admin = fs.readFileSync('admin.js', 'utf8');
  assert.match(admin, /sevennine: '<label>วันเกิด/);
  assert.match(admin, /id === 'sevennine'/);
  assert.match(fs.readFileSync('lib/calc/browser.js', 'utf8'), /sevenNine, sevenNineText/);
});
