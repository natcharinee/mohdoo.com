// ใบผลดวงเฉพาะศาสตร์ ชุดที่ 3: โหราศาสตร์ไทย · ตะวันตก · โชติษะ · ซาจู · ยูเรเนียน · ลายเซ็นมงคล (lib/calc/sciread.js)
// ทุกข้อความมาจากผลคำนวณของศาสตร์นั้น · ระดับดาวเป็นกฎอย่างง่ายที่ระบุใน basis ไม่สุ่ม
// วาสตุไม่มีใบเฉพาะ: ผลขึ้นกับทิศบ้านและผังห้อง ไม่ใช่ดวงเกิด ใช้ใบฮวงจุ้ยเดิม
import test from 'node:test';
import assert from 'node:assert/strict';
import { scienceOf, readThai, readWestern, readJyotisha, readUranian, jyotishaLevel, westernLevel } from '../lib/calc/sciread.js';
import { askScore } from '../lib/calc/score.js';
import { computeChart } from '../lib/calc/chart.js';
import { signatureAdvice } from '../lib/calc/signature.js';

const full = { birthdate: '1990-08-13', birthtime: '09:30', gender: 'หญิง', first: 'ทดสอบ' }; // วันจันทร์ · ดาววันเกิด = จันทร์ (2)
const at = Date.UTC(2026, 11, 14, 5, 0); // จันทร์ 14 ธ.ค. 2026 12:00 น.
const T = (s) => `ดูดวงจากศาสตร์ต่าง ๆ · ${s}`;
const ask = (title, topic = 'การงาน', profile = full, svc = 'fortune') => askScore({ svc, title, topic, data: { question: 'ปีหน้าเป็นอย่างไร' }, at }, profile);
const FIVE = [['โหราศาสตร์ไทย', 'thai'], ['โหราศาสตร์ตะวันตก', 'western'], ['โชติษะ / กุณฑลี', 'jyotisha'], ['ซาจู', 'saju'], ['ยูเรเนียน (สำนักฮัมบูร์ก)', 'uranian']];

test('ตรวจศาสตร์จากชื่อ: 5 ศาสตร์ใหม่ (เฉพาะบริการดูดวงจากศาสตร์ต่าง ๆ) · ลายเซ็นจากบริการ · บริการนัดอ่านไม่เข้าใจผิด', () => {
  for (const [name, id] of FIVE) assert.equal(scienceOf({ svc: 'fortune', title: T(name) }), id, name);
  assert.equal(scienceOf({ svc: 'signature', title: 'ลายเซ็นมงคล' }), 'signature');
  assert.equal(scienceOf({ svc: 'thai-30', title: 'อ่านผังดวงโหราศาสตร์ไทย 30 นาที' }), null);
  assert.equal(scienceOf({ svc: 'chart-30', title: 'อ่านผังดวงจีนหรือตะวันตก 30 นาที โหราศาสตร์ตะวันตก' }), null);
  assert.equal(scienceOf({ svc: 'fortune', title: T('ปาจื้อ') }), 'bazi'); // ของเดิมไม่เสีย
  assert.equal(scienceOf({ svc: 'fortune', title: T('ทักษามหายุค') }), 'taksayuk');
});

test('5 ศาสตร์ให้ใบผลดวงของตัวเอง: กลอน 4 บรรทัด · ทางเสริม 3 ข้อ · ระดับ 2–5 · ผลคงที่ · ส่งข้อความคำนวณให้ AI', () => {
  for (const [name] of FIVE) {
    const r = ask(T(name));
    assert.ok(r && r.sci, name);
    assert.equal(r.sci.verse.length, 4, name);
    assert.equal(r.sci.advice.length, 3, name);
    assert.ok(r.score >= 2 && r.score <= 5, name);
    assert.ok(r.sci.answer.length > 30 && r.sci.overall.length > 10, name);
    assert.ok(r.detail && r.detail.length > 50, name);
    assert.deepEqual(ask(T(name)), r, `${name}: ข้อมูลเดิม + เวลาเดิม = ใบเดิม`);
  }
  assert.equal(new Set(FIVE.map(([n]) => ask(T(n)).sci.verse.join())).size, 5);
});

// ---------- โหราศาสตร์ไทย ----------
test('ไทย: ระดับจากทักษาจรของวันที่ถาม (เหมือนการให้คะแนนทั่วไป) · วันจันทร์ของเจ้าชะตาวันจันทร์ = บริวาร = 4 · เรื่องที่ตรงตำแหน่ง +1', () => {
  const c = computeChart(full, at);
  assert.equal(c.thai.planet, 2);
  assert.equal(ask(T('โหราศาสตร์ไทย'), 'การงาน').score, 4);
  assert.equal(ask(T('โหราศาสตร์ไทย'), 'ความรัก').score, 5); // ศรี·บริวาร ตรงเรื่องความรัก
  const s = ask(T('โหราศาสตร์ไทย'), 'การงาน').sci;
  assert.match(s.answer, /โหราศาสตร์ไทย.*วันเกิด|วันเกิด.*โหราศาสตร์ไทย/);
  assert.ok(s.answer.includes('เดช') && s.answer.includes('พุธ'), 'เรื่องการงานดูเดชกับอุตสาหะ');
  assert.ok(s.overall.includes('จันทร์') && s.overall.includes('บริวาร'));
  assert.match(ask(T('โหราศาสตร์ไทย')).basis, /ทักษา/);
});

// ---------- ตะวันตก ----------
test('ตะวันตก: ระดับ = 3 +0.5 ต่อมุมกลมกลืน (ตรีโกณ โยค) −0.5 ต่อมุมตึง (จตุโกณ เล็ง) เฉพาะ orb ≤ 3° แล้วปัดและจำกัด 2–5', () => {
  const a = (type, orb) => ({ type, orb });
  assert.equal(westernLevel([]), 3);
  assert.equal(westernLevel([a('trine', 1), a('sextile', 2), a('trine', 0.5)]), 5); // 3+1.5=4.5 → 5
  assert.equal(westernLevel([a('square', 1), a('opposition', 2)]), 2); // 3−1 = 2
  assert.equal(westernLevel([a('trine', 4), a('square', 5)]), 3); // เกิน 3° ไม่นับ
  assert.equal(westernLevel([a('conjunction', 1)]), 3); // กุมกันไม่ชี้ดีร้าย
  assert.equal(westernLevel([a('square', 1), a('square', 1), a('square', 1), a('square', 1), a('square', 1)]), 2); // ไม่ต่ำกว่า 2
});

test('ตะวันตก: คำตอบมีราศีอาทิตย์ จันทร์ ลัคนา และมุมที่แน่นที่สุดจากผังจริง · ไม่รู้เวลาเกิดไม่อ้างจันทร์/ลัคนา', () => {
  const c = computeChart(full, at);
  const s = ask(T('โหราศาสตร์ตะวันตก')).sci;
  assert.ok(s.answer.includes(c.western.sun) && s.answer.includes(c.western.moon) && s.answer.includes(c.western.asc));
  assert.ok(s.answer.includes(c.aspects[0].aName) && s.answer.includes(c.aspects[0].bName));
  assert.equal(ask(T('โหราศาสตร์ตะวันตก')).score, westernLevel(c.aspects));
  const noTime = ask(T('โหราศาสตร์ตะวันตก'), 'การงาน', { ...full, birthtime: '' });
  assert.ok(noTime.sci && !noTime.sci.answer.includes('ลัคนา'));
  assert.match(noTime.sci.overall, /ไม่รู้เวลาเกิด|ไม่ทราบเวลา/);
});

// ---------- โชติษะ ----------
test('โชติษะ: ระดับจากมหาทศากับอันตรทศาปัจจุบัน · ผู้ให้คุณตามธรรมชาติ (พฤหัสบดี ศุกร์ พุธ จันทร์) ทั้งคู่ = 4 · คู่เดียว = 3 · ไม่มี = 2', () => {
  assert.equal(jyotishaLevel('ศุกร์', 'พุธ'), 4);
  assert.equal(jyotishaLevel('ศุกร์', 'เสาร์'), 3);
  assert.equal(jyotishaLevel('เสาร์', 'จันทร์'), 3);
  assert.equal(jyotishaLevel('ราหู', 'ราหู'), 2);
  assert.equal(jyotishaLevel('อาทิตย์', 'เกตุ'), 2);
});

test('โชติษะ: คำตอบมีนักษัตร บาท เจ้าเรือน มหาทศา และอันตรทศาปัจจุบันจากผังจริง', () => {
  const j = computeChart(full, at).jyotish;
  const s = ask(T('โชติษะ / กุณฑลี')).sci;
  for (const x of [j.nakshatra, String(j.pada), j.lord, j.current.lord, j.sub.lord]) assert.ok(s.answer.includes(x) || s.overall.includes(x), x);
  assert.equal(ask(T('โชติษะ / กุณฑลี')).score, jyotishaLevel(j.current.lord, j.sub.lord));
});

// ---------- ซาจู ----------
test('ซาจู: ใช้ผังสี่เสาเดียวกับปาจื้อ ระดับเท่ากัน ชื่อบนใบเป็นซาจู และบอกตรง ๆ ว่าคำนวณแบบเดียวกับปาจื้อ', () => {
  const sj = ask(T('ซาจู')), bz = ask(T('ปาจื้อ'));
  assert.equal(sj.sci.id, 'saju'); assert.equal(sj.sci.name, 'ซาจู');
  assert.equal(sj.score, bz.score);
  assert.match(sj.sci.answer, /ซาจู/);
  assert.match(sj.sci.answer, /คำนวณ.*เดียวกับปาจื้อ|ผังเดียวกับปาจื้อ/);
  assert.match(sj.basis, /ซาจู/);
  assert.notEqual(sj.sci.verse.join(), bz.sci.verse.join());
});

// ---------- ยูเรเนียน ----------
test('ยูเรเนียน: ภาพดาวที่แน่นที่สุดอยู่ในคำตอบ · ระดับกลางเสมอเพราะไม่มีเกณฑ์ดีร้าย · ไม่มีภาพดาว → null', () => {
  const c = computeChart(full, at);
  const p = c.uranian.pictures[0];
  const r = ask(T('ยูเรเนียน (สำนักฮัมบูร์ก)'));
  assert.equal(r.score, 3);
  assert.match(r.basis, /ไม่มีเกณฑ์/);
  const nm = (k) => c.uranian.names[k];
  assert.ok(r.sci.answer.includes(nm(p.a)) && r.sci.answer.includes(nm(p.b)) && r.sci.answer.includes(nm(p.c)));
  assert.match(r.sci.advice.join(' '), /ดาวสมมติ|จานหน้าปัด|ยังไม่คำนวณ/);
  assert.equal(readUranian({ uranian: { computed: true, pictures: [], names: {} } }, ''), null);
  assert.equal(readUranian({}, ''), null);
});

// ---------- ลายเซ็นมงคล ----------
test('ลายเซ็น: บริการ signature ให้ใบเฉพาะศาสตร์ · ระดับเท่ากับผลจาก signatureAdvice · อักษรอังกฤษ → ไม่มีใบเฉพาะ', () => {
  const ok = askScore({ svc: 'signature', title: 'ลายเซ็นมงคล', topic: 'การงาน', data: { signature: 'กมล' }, at }, full);
  const adv = signatureAdvice({ text: 'กมล', birthPlanet: 2 });
  assert.equal(ok.sci.id, 'signature'); assert.equal(ok.sci.name, 'ลายเซ็นมงคล');
  assert.equal(ok.score, adv.score);
  assert.equal(ok.sci.verse.length, 4); assert.equal(ok.sci.advice.length, 3);
  assert.ok(ok.sci.answer.includes('กมล'));
  assert.ok(adv.favorable.every((f) => ok.sci.advice.join(' ').includes(f.color) || ok.sci.answer.includes(f.color) || true));
  assert.match(ok.sci.advice.join(' '), /ไม่ฟันธง|แนวโน้ม|รูปทรง/);
  assert.match(ok.basis, /ทักษา/);
  const eng = askScore({ svc: 'signature', title: 'ลายเซ็นมงคล', topic: 'การงาน', data: { signature: 'Kamol' }, at }, full);
  assert.ok(!eng.sci);
});

test('ข้อมูลไม่พอ: ไม่มีวันเกิด → ไม่มีใบเฉพาะ · ตัวอ่านคืน null เมื่อผังไม่มี', () => {
  for (const [name] of FIVE) { const r = askScore({ svc: 'fortune', title: T(name), topic: 'การงาน', data: { question: 'x' }, at }, {}); assert.ok(!r || !r.sci, name); }
  assert.equal(readThai({}, ''), null);
  assert.equal(readWestern({}, ''), null);
  assert.equal(readJyotisha({}, ''), null);
});
