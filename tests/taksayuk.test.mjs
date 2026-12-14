// ทักษามหายุค (lib/calc/taksayuk.js) + โหราศาสตร์พม่า (lib/calc/burma.js) + ทะเบียนวิธี/แหล่งอ้างอิง
// ฐานข้อมูลอ้างอิง: Mohdoo-Taksa-Mahayuk-and-Burmese-Astrology.md (14 ธ.ค. 2569)
// ข้อกำหนดของเอกสาร: ไม่กรอกกฎที่ขาดด้วยวิชาอื่น · ผลต้องบอกฉบับ/แหล่งที่มา · อังคะวิชาธาตุยังไม่คำนวณ
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { taksaYuk, taksaYukText, wrap8, YEAR_BHUMI, MONTH_BHUMI } from '../lib/calc/taksayuk.js';
import { burmaWeekday, mahaboteChart, burmaText, MAHABOTE_ORDER } from '../lib/calc/burma.js';
import { mahabote } from '../lib/calc/mahabote.js';
import { METHODS, METHOD_STATUS } from '../lib/calc/data/method-registry.js';
import { fromThaiLunar } from '../lib/calc/lunar.js';
import { setKB, DEFAULT_KB, validateTable, kbRows } from '../lib/calc/kb.js';
import { computeChart, chartText } from '../lib/calc/chart.js';

const iso = (s) => s.split('-').map(Number);

// ปีมะโรง เดือนอ้าย ขึ้น 12 ค่ำ วันจันทร์ (ตัวอย่างในเอกสารครูโนรี) — หาวันจริงจากปฏิทินจันทรคติของระบบ
function exampleDate() {
  for (let ly = 1928; ly <= 2129; ly++) {
    if ((ly - 4) % 12 !== 4) continue;
    const s = fromThaiLunar(ly, 1, true, 12);
    if (s && new Date(`${s}T00:00:00Z`).getUTCDay() === 1) return iso(s);
  }
  return null;
}

test('wrap8: 1–8 (พหุคูณของ 8 ได้ 8 ไม่ใช่ 0)', () => {
  assert.deepEqual([0, 1, 8, 9, 13, 16, 17, 20].map(wrap8), [8, 1, 8, 1, 5, 8, 1, 4]);
});

test('ตารางภูมิ: ปีนักษัตร 12 → 1–8 และเดือนจันทรคติ 12 → 1–8 ตามเอกสารครูโนรี', () => {
  assert.deepEqual(YEAR_BHUMI, [1, 2, 3, 4, 5, 6, 7, 8, 1, 2, 3, 4]); // ชวด ฉลู ขาล เถาะ มะโรง มะเส็ง มะเมีย มะแม วอก ระกา จอ กุน
  assert.deepEqual(MONTH_BHUMI, [1, 2, 3, 4, 5, 6, 7, 8, 1, 2, 3, 4]); // เดือน 1–12
});

test('ตัวอย่างในเอกสาร: ปีมะโรง เดือนอ้าย วันจันทร์ ขึ้น 12 ค่ำ → ภูมิปี 5 เดือน 1 วัน 2 วาสนา 8 ดิถี 4 · ดาวลึกลับ 5,1,2,4 · ดาวทิพย์ 4', () => {
  const ex = exampleDate();
  assert.ok(ex, 'ต้องหาวันตัวอย่างในปฏิทินได้');
  const r = taksaYuk(...ex, 12, 0);
  assert.equal(r.computed, true);
  assert.equal(r.lunar.text, 'ขึ้น 12 ค่ำ เดือนอ้าย');
  assert.deepEqual([r.year.bhumi, r.month.bhumi, r.weekday.bhumi], [5, 1, 2]);
  assert.equal(r.wasana, 8);
  assert.equal(r.tithi.bhumi, 4);
  assert.deepEqual(r.mystery.map((x) => x.bhumi), [5, 1, 2, 4]);
  assert.equal(r.divine.bhumi, 4);
});

test('ปีนักษัตรเปลี่ยนที่ขึ้น 1 ค่ำ เดือนอ้าย (ไม่ใช่ ม.ค./ตรุษจีน/สงกรานต์)', () => {
  const before = fromThaiLunar(2012, 12, false, 15); // วันสุดท้ายก่อนปีจันทรคติ 2556 → ยังเป็นมะโรง
  const after = fromThaiLunar(2013, 1, true, 1);
  assert.equal(taksaYuk(...iso(after), 12, 0).year.animal, 'มะเส็ง');
  assert.equal(taksaYuk(...iso(before), 12, 0).year.animal, 'มะโรง');
});

test('ภูมิวาร: อาทิตย์กลางวัน 1 · จันทร์–เสาร์ 2–7 · อาทิตย์กลางคืน (18:00 เป็นต้นไป) = 8 ราหู · วันเปลี่ยน 06:00', () => {
  const sunday = [2026, 12, 6]; // อาทิตย์
  assert.equal(taksaYuk(...sunday, 12, 0).weekday.bhumi, 1);
  assert.equal(taksaYuk(...sunday, 17, 59).weekday.bhumi, 1);
  assert.equal(taksaYuk(...sunday, 18, 0).weekday.bhumi, 8);
  assert.equal(taksaYuk(2026, 12, 7, 3, 0).weekday.bhumi, 8, 'จันทร์ 03:00 ยังเป็นอาทิตย์กลางคืน');
  assert.equal(taksaYuk(2026, 12, 7, 6, 0).weekday.bhumi, 2);
  assert.equal(taksaYuk(2026, 12, 12, 12, 0).weekday.bhumi, 7); // เสาร์
});

test('วันอาทิตย์ไม่ทราบเวลา: บอกว่าเป็นได้ทั้งภูมิ 1 และ 8 และแสดงทางเลือก', () => {
  const r = taksaYuk(2026, 12, 6);
  assert.equal(r.weekday.ambiguous, true);
  assert.ok(r.alt && r.alt.weekday.bhumi === 8);
  assert.ok(r.notes.some((n) => /ไม่ทราบเวลา/.test(n)));
});

test('ดิถี: ขึ้น n = n · แรม n = 15 + n · ตำแหน่งนับในวง 1,2,3,4,7,5,8,6 (แยกจากการบวกเลขภูมิ)', () => {
  const r = taksaYuk(...iso(fromThaiLunar(2026, 3, false, 4)), 12, 0); // แรม 4 ค่ำ เดือน 3
  assert.equal(r.tithi.ordinal, 19);
  const ring = [1, 2, 3, 4, 7, 5, 8, 6];
  const idx = ring.indexOf(r.month.bhumi);
  assert.equal(r.tithi.bhumi, ring[(idx + 19 - 1) % 8]);
  const plain = taksaYuk(...iso(fromThaiLunar(2026, 3, true, 3)), 12, 0);
  assert.equal(plain.tithi.ordinal, 3);
});

test('วาสนา: ผลรวมภูมิปี+เดือน+วาร หารแปดได้ 8 (ไม่เป็น 0) — ครอบคลุมทุกวันในปีจันทรคติ', () => {
  for (let m = 1; m <= 12; m++) {
    const s = fromThaiLunar(2026, m, true, 5);
    const r = taksaYuk(...iso(s), 12, 0);
    assert.ok(r.wasana >= 1 && r.wasana <= 8);
    assert.equal(r.wasana, wrap8(r.year.bhumi + r.month.bhumi + r.weekday.bhumi));
  }
});

test('เดือน 8 หลัง (อธิกมาส) นับเป็นเดือน 8 พร้อมหมายเหตุ · นอกช่วงปฏิทิน → ไม่คำนวณ', () => {
  let found = null;
  for (let t = Date.UTC(2026, 5, 1); t < Date.UTC(2026, 8, 1) && !found; t += 864e5) {
    const x = new Date(t); const r = taksaYuk(x.getUTCFullYear(), x.getUTCMonth() + 1, x.getUTCDate(), 12, 0);
    if (r && r.lunar.second) found = r;
  }
  assert.ok(found, 'ปี 2569 มีเดือน 8 หลัง');
  assert.equal(found.month.bhumi, 8);
  assert.ok(found.notes.some((n) => /เดือน 8 หลัง/.test(n)));
  assert.equal(taksaYuk(1800, 1, 1, 12, 0), null);
});

test('ผังที่ 1 ปีทักษา: บริวารอยู่ที่ภูมิปี แล้วเดินวง 1,2,3,4,7,5,8,6 ครบ 8 ตำแหน่ง', () => {
  const r = taksaYuk(2026, 12, 2, 12, 0);
  assert.deepEqual(r.chart1.map((x) => x.role), ['บริวาร', 'อายุ', 'เดช', 'ศรี', 'มูละ', 'อุตสาหะ', 'มนตรี', 'กาลกิณี']);
  assert.equal(r.chart1[0].bhumi, r.year.bhumi);
  assert.deepEqual([...r.chart1.map((x) => x.bhumi)].sort(), [1, 2, 3, 4, 5, 6, 7, 8]);
  const ring = [1, 2, 3, 4, 7, 5, 8, 6];
  r.chart1.forEach((x, i) => assert.equal(x.bhumi, ring[(ring.indexOf(r.year.bhumi) + i) % 8]));
});

test('ข้อความถึง AI: ระบุฉบับ/แหล่ง · ห้ามคำนวณเอง · ระบุสิ่งที่ยังไม่คำนวณ (ผัง 2–6 ดวงจร) · ไม่แต่งกฎ', () => {
  const t = taksaYukText(taksaYuk(2026, 12, 2, 12, 0));
  assert.match(t, /ทักษามหายุค/);
  assert.match(t, /ครูโนรี/);
  assert.match(t, /ห้ามคำนวณ/);
  assert.match(t, /ผังที่ 2–6.*ยังไม่คำนวณ|ยังไม่คำนวณ.*ผังที่ 2–6/s);
  assert.match(t, /ดวงจร.*ยังไม่คำนวณ|ยังไม่คำนวณ.*ดวงจร/s);
  assert.match(t, /บริวาร/);
  assert.equal(taksaYukText(null), '');
});

test('KB "taksayuk": 8 ตำแหน่งทักษา แก้ความหมายได้ ล็อกชื่อ · แก้แล้วเข้าข้อความ', () => {
  assert.equal(DEFAULT_KB.taksayuk.length, 8);
  assert.equal(validateTable('taksayuk', DEFAULT_KB.taksayuk).ok, true);
  assert.equal(validateTable('taksayuk', DEFAULT_KB.taksayuk.slice(1)).ok, false);
  const edited = DEFAULT_KB.taksayuk.map((x) => ({ ...x, mean: x.role === 'บริวาร' ? 'ทดสอบความหมายบริวาร' : x.mean }));
  setKB({ taksayuk: { data: edited } });
  try {
    assert.equal(kbRows('taksayuk')[0].mean, 'ทดสอบความหมายบริวาร');
    assert.match(taksaYukText(taksaYuk(2026, 12, 2, 12, 0)), /ทดสอบความหมายบริวาร/);
  } finally { setKB({}); }
});

// ---------------- พม่า ----------------

test('มหาโบตะ ME 1342 วันจันทร์ (1980-06-02): เศษปี 5 → เรือนอธิปติ ตรงกับตัวอย่างและสูตรเดิม', () => {
  const m = mahabote(1980, 6, 2);
  assert.equal(m.myanmarYear, 1342);
  assert.equal(m.house.id, 'Adipati');
  const c = mahaboteChart(1342);
  assert.equal(c.remainder, 5);
  const by = Object.fromEntries(c.houses.map((h) => [h.planet, h.id]));
  assert.deepEqual(by, { พฤหัสบดี: 'Binga', อาทิตย์: 'Marana', พุธ: 'Atun', เสาร์: 'Thike', อังคาร: 'Yaza', ศุกร์: 'Puti', จันทร์: 'Adipati' });
});

test('ผังเต็มเทียบเรือนเกิดครบ 49 คู่ (เศษปี 0–6 × วาร 0–6) ตรงสูตร (ปี − วาร) mod 7', () => {
  const PLANET_WD = { เสาร์: 0, อาทิตย์: 1, จันทร์: 2, อังคาร: 3, พุธ: 4, พฤหัสบดี: 5, ศุกร์: 6 };
  let n = 0;
  for (let r = 0; r < 7; r++) {
    const chart = mahaboteChart(1337 + r); // 1337 mod 7 = 0
    assert.equal(chart.remainder, r);
    for (const h of chart.houses) {
      const wd = PLANET_WD[h.planet];
      assert.equal(MAHABOTE_ORDER[((r - wd) % 7 + 7) % 7], h.id);
      n++;
    }
  }
  assert.equal(n, 49);
});

test('วันเกิดพม่า 8 แบบ: ดาว + สัตว์ · พุธเที่ยง/18:00 แยกจากเรือนเกิด · ไม่ทราบเวลาไม่เดา', () => {
  const sat = burmaWeekday(2026, 12, 12, 12);
  assert.deepEqual([sat.planet, sat.animal], ['เสาร์', 'นาค']);
  const wedMorning = burmaWeekday(2026, 12, 2, 9);
  assert.deepEqual([wedMorning.planet, wedMorning.rahu], ['พุธ', false]);
  const wedNoon = burmaWeekday(2026, 12, 2, 12);
  assert.equal(wedNoon.planet, 'ราหู'); // ฉบับเที่ยง (ค่าเริ่มต้น)
  const wed15 = burmaWeekday(2026, 12, 2, 15);
  assert.ok(wed15.alt && wed15.alt.planet !== wed15.planet, '12:00–17:59 สองฉบับต่างกัน ต้องแสดงทั้งสอง');
  const wedLate = burmaWeekday(2026, 12, 2, 19);
  assert.equal(wedLate.planet, 'ราหู');
  const wedUnknown = burmaWeekday(2026, 12, 2);
  assert.equal(wedUnknown.rahu, null);
  assert.ok(wedUnknown.notes.some((n) => /ไม่ทราบเวลา/.test(n)));
  // เรือนเกิดไม่ถูกแก้ตามราหู
  assert.equal(mahabote(2026, 12, 2, 9).house.id, mahabote(2026, 12, 2, 19).house.id);
});

test('burmaText: ผังเต็ม 7 เรือน + โปรไฟล์วันเกิด + ระบุปีพม่าเปลี่ยนตามปฏิทินพม่า · ห้ามคำนวณวันชี้ฤกษ์/ปฏิทินเอง', () => {
  const t = burmaText(2026, 12, 2, 9);
  assert.match(t, /ผังเรือน/);
  assert.match(t, /บินกะ|Binga/);
  assert.match(t, /อังคะวิชาธาตุ.*ยังไม่คำนวณ|ยังไม่คำนวณ.*อังคะวิชาธาตุ/s);
  assert.match(t, /Yatyaza|Pyathada|Nakhat|Nagahle|ยาตยาซา/);
  assert.match(t, /ห้ามคำนวณ/);
});

// ---------------- ทะเบียนวิธีและแหล่งที่มา ----------------

test('ทะเบียนวิธี: ทุกวิธีมีสถานะที่รู้จัก · ที่คำนวณแล้วมีแหล่งอย่างน้อย 1 · อังคะ/แว่นพม่า/ไพ่ทักษายังไม่คำนวณ', () => {
  assert.ok(METHODS.length >= 8);
  const ids = new Set();
  for (const m of METHODS) {
    assert.ok(!ids.has(m.id), `id ซ้ำ ${m.id}`); ids.add(m.id);
    assert.ok(METHOD_STATUS.includes(m.status), `${m.id}: ${m.status}`);
    assert.ok(m.name && m.tradition && m.sources.length >= 1, m.id);
    for (const s of m.sources) assert.match(s.url, /^https:\/\//, `${m.id}/${s.id}`);
    if (m.status === 'computed' || m.status === 'prototype') assert.ok(m.rule && m.caveats.length >= 1, `${m.id} ต้องระบุกฎและข้อควรระวัง`);
  }
  for (const id of ['angkha-vichathat', 'wen-phama', 'taksa-cards']) assert.equal(METHODS.find((m) => m.id === id).status, 'not_computed', id);
  assert.equal(METHODS.find((m) => m.id === 'taksa-mahayuk-noree').status, 'prototype');
  assert.equal(METHODS.find((m) => m.id === 'mahabote-mmcalendar').status, 'computed');
  assert.ok(!METHODS.some((m) => /เลขบัตรประชาชน|idcard/i.test(m.id) && m.status !== 'not_computed'), 'ไม่สร้างช่องรับเลขบัตร');
});

test('computeChart / chartText รวมทักษามหายุคและผังเรือนพม่าให้แม่หมอ AI', () => {
  const p = { birthdate: '1990-06-15', birthtime: '08:30' };
  const c = computeChart(p, Date.UTC(2026, 11, 2, 5));
  assert.ok(c.taksaYuk && c.taksaYuk.computed);
  assert.ok(c.burma && c.burma.chart.houses.length === 7);
  const t = chartText(p, Date.UTC(2026, 11, 2, 5));
  assert.match(t, /ทักษามหายุค/);
  assert.match(t, /ผังเรือน/);
});

test('wiring: browser expose · admin ช่องทดลอง/ความช่วยเหลือ · ไม่มีช่องรับเลขบัตรสำหรับวิชานี้', () => {
  assert.match(fs.readFileSync('lib/calc/browser.js', 'utf8'), /taksaYuk, taksaYukText/);
  const admin = fs.readFileSync('admin.js', 'utf8');
  assert.match(admin, /taksayuk: '<label>วันเกิด/);
  assert.match(admin, /id === 'taksayuk'/);
});
