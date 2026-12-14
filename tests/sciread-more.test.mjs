// ใบผลดวงเฉพาะศาสตร์เพิ่ม: ฉีเหมินตุนเจี่ย · เหมยฮวาอี้ซู่ · ทักษามหายุค (lib/calc/sciread.js)
// ทุกข้อความมาจากผลคำนวณของโมดูลศาสตร์นั้น + ตำราในคลัง (kb.js) · ระดับดาวมาจากกฎที่ระบุใน basis ไม่สุ่ม
import test from 'node:test';
import assert from 'node:assert/strict';
import { scienceOf, scienceReading, readMeihua, readQimen, readTaksaYuk, QIMEN_DOOR_LV, meihuaLevel, TAKSAYUK_TOPIC_ROLE } from '../lib/calc/sciread.js';
import { askScore } from '../lib/calc/score.js';
import { computeChart } from '../lib/calc/chart.js';
import { kbRows } from '../lib/calc/kb.js';
import { starRow, doorRow } from '../lib/calc/qimen.js';

const full = { birthdate: '1996-09-08', birthtime: '14:30', gender: 'หญิง', first: 'ทดสอบ' }; // 8 ก.ย. 1996 เป็นวันอาทิตย์
const at = Date.UTC(2026, 11, 14, 5, 0);
const T = (s) => `ดูดวงจากศาสตร์ต่าง ๆ · ${s}`;
const ask = (title, topic = 'การงาน', profile = full) => askScore({ svc: 'fortune', title, topic, data: { question: 'ปีหน้าเป็นอย่างไร' }, at }, profile);
const NEW3 = [[T('ฉีเหมินตุนเจี่ย'), 'qimen'], [T('เหมยฮวาอี้ซู่'), 'meihua'], [T('ทักษามหายุค'), 'taksayuk']];

test('ตรวจศาสตร์จากชื่อบริการ: 3 ศาสตร์ใหม่ · ไพ่ทักษามหายุค (สำรับไพ่) และทักษาตั้งชื่อไม่เข้าใจผิด', () => {
  for (const [title, id] of NEW3) assert.equal(scienceOf({ title }), id, title);
  assert.equal(scienceOf({ title: T('ไพ่ทักษามหายุค') }), null);
  assert.equal(scienceOf({ title: T('ทักษาตั้งชื่อ') }), null);
  assert.equal(scienceOf({ title: T('ปาจื้อ') }), 'bazi'); // ของเดิมไม่เสีย
});

test('3 ศาสตร์ใหม่ให้ใบผลดวงของตัวเอง: กลอน 4 บรรทัด · ทางเสริม 3 ข้อ · ระดับ 2–5 · ผลคงที่', () => {
  for (const [title] of NEW3) {
    const r = ask(title);
    assert.ok(r && r.sci, title);
    assert.equal(r.sci.verse.length, 4, title);
    assert.equal(r.sci.advice.length, 3, title);
    assert.ok(r.score >= 2 && r.score <= 5, title);
    assert.ok(r.sci.answer.length > 30 && r.sci.overall.length > 10, title);
    assert.ok(r.detail && r.detail.length > 50, `${title}: ต้องส่งข้อความคำนวณให้ AI`);
    assert.deepEqual(ask(title), r, `${title}: ข้อมูลเดิม + เวลาเดิม = ใบเดิม`);
  }
  assert.equal(new Set(NEW3.map(([t]) => ask(t).sci.verse.join())).size, 3);
});

// ---------- ฉีเหมิน ----------
test('ฉีเหมิน: ระดับจากชนิดของประตูผู้นำ (值使) · 開生 = 5 · 休 = 4 · 景杜 = 3 · 傷驚死 = 2', () => {
  assert.deepEqual(Object.fromEntries(Object.entries(QIMEN_DOOR_LV)), { 開門: 5, 生門: 5, 休門: 4, 景門: 3, 杜門: 3, 傷門: 2, 驚門: 2, 死門: 2 });
  const q = computeChart(full, at).qimen;
  const r = ask(T('ฉีเหมินตุนเจี่ย'));
  assert.equal(r.score, QIMEN_DOOR_LV[q.zhifu.door]);
  assert.match(r.basis, /ฉีเหมิน/);
  assert.match(r.basis, /ประตู/);
});

test('ฉีเหมิน: คำตอบพูดถึงดาวและประตูผู้นำที่คำนวณได้จริง · เวลาของผัง · ไม่อ้างส่วนที่ไม่คำนวณ', () => {
  const q = computeChart(full, at).qimen;
  const s = ask(T('ฉีเหมินตุนเจี่ย')).sci;
  assert.match(s.answer, /ฉีเหมิน.*ประตู|ประตู.*ฉีเหมิน/);
  assert.ok(s.answer.includes(q.zhifu.door) && s.answer.includes(q.zhifu.star));
  assert.ok(s.overall.includes(q.when.date) && s.overall.includes(q.term));
  const star = starRow(kbRows('qimenStars'), q.zhifu.palace), door = doorRow(kbRows('qimenDoors'), q.zhifu.palace);
  assert.ok(s.answer.includes(door.th) || s.answer.includes(door.mean.split(' ')[0]));
  assert.ok(s.answer.includes(star.th) || s.answer.includes(star.mean.split(' ')[0]));
  const all = `${s.answer} ${s.overall} ${s.advice.join(' ')}`;
  assert.match(all, /ไม่ฟันธง|แนวโน้ม/);
  assert.doesNotMatch(all, /格局|置閏.*ผล|ตายแน่|ป่วยหนัก/);
});

test('ฉีเหมิน: ผังเป็นของ "เวลาที่ถาม" ไม่ใช่ดวงกำเนิด → ถามต่างเวลา ผลต่างกันได้ · เวลาเดียวกันต่างวันเกิด ผลผังเหมือนกัน', () => {
  const a = askScore({ svc: 'fortune', title: T('ฉีเหมินตุนเจี่ย'), topic: 'การงาน', data: { question: 'x' }, at: Date.UTC(2026, 11, 14, 5, 0) }, full);
  const b = askScore({ svc: 'fortune', title: T('ฉีเหมินตุนเจี่ย'), topic: 'การงาน', data: { question: 'x' }, at: Date.UTC(2026, 11, 14, 5, 0) }, { ...full, birthdate: '1980-01-02' });
  assert.equal(a.sci.overall, b.sci.overall);
});

// ---------- เหมยฮวา ----------
test('เหมยฮวา: ระดับ = เฉลี่ยกว้าเดิมกับกว้าเปลี่ยน ปรับตาม 體用 (用生體 +1 · 比和 +0.5 · 體克用 0 · 體生用 −0.5 · 用克體 −1) แล้วปัดและจำกัด 2–5', () => {
  const m = (ben, bian, tiyong) => ({ ben: { lv: ben }, bian: { lv: bian }, tiyong });
  assert.equal(meihuaLevel(m(5, 5, 'yong_gen_ti')), 5);
  assert.equal(meihuaLevel(m(1, 1, 'yong_ke_ti')), 2);
  assert.equal(meihuaLevel(m(4, 2, 'same')), 4); // (4+2)/2 + 0.5 = 3.5 → 4
  assert.equal(meihuaLevel(m(3, 3, 'ti_ke_yong')), 3);
  assert.equal(meihuaLevel(m(3, 3, 'ti_gen_yong')), 3); // 3 − 0.5 = 2.5 → 3
  assert.equal(meihuaLevel(m(2, 3, 'yong_ke_ti')), 2); // 2.5 − 1 = 1.5 → 2 (ไม่ต่ำกว่า 2)
});

test('เหมยฮวา: คำตอบมีกว้าเดิม · กว้าเปลี่ยน · 體用 จากผลคำนวณและตำราในคลัง · ไม่ตัดสินดีร้ายเกินที่คำนวณ', () => {
  const m = computeChart(full, at).meihua;
  const s = ask(T('เหมยฮวาอี้ซู่')).sci;
  assert.match(s.answer, /เหมยฮวา.*กว้า|กว้า.*เหมยฮวา/);
  assert.ok(s.answer.includes(m.ben.zh) && s.answer.includes(m.bian.zh));
  assert.ok(s.overall.includes(m.ben.zh) && /ตั้งกว้า|ถาม/.test(s.overall));
  const relIdx = ['yong_gen_ti', 'ti_gen_yong', 'same', 'yong_ke_ti', 'ti_ke_yong'].indexOf(m.tiyong);
  assert.ok(s.answer.includes(kbRows('meihuaRelations')[relIdx].th));
  assert.equal(ask(T('เหมยฮวาอี้ซู่')).score, meihuaLevel(m));
});

test('ผังยังไม่คำนวณ (computed เป็น false หรือไม่มี) → ไม่ให้ใบเฉพาะศาสตร์ ไม่เดา · ทั้ง 3 ศาสตร์', () => {
  assert.equal(readMeihua({ meihua: { computed: false, pending: ['x'] } }, 'การงาน'), null);
  assert.equal(readMeihua({}, 'การงาน'), null);
  assert.equal(readQimen({ qimen: { computed: false, pending: ['x'] } }, 'การงาน'), null);
  assert.equal(readQimen({}, 'การงาน'), null);
  assert.equal(readTaksaYuk({ taksaYuk: { computed: false } }, 'การงาน'), null);
  assert.equal(readTaksaYuk({}, 'การงาน'), null);
  assert.ok(scienceReading); // ใช้ตรวจเส้นทางหลักในชุดทดสอบอื่น
});

// ---------- ทักษามหายุค ----------
test('ทักษามหายุค: แต่ละเรื่องดูตำแหน่งทักษาที่ตรงเรื่อง · ระดับกลาง (ไม่มีเกณฑ์ดีร้ายในเอกสาร) · ระบุขอบเขตผังที่ 1', () => {
  assert.deepEqual(TAKSAYUK_TOPIC_ROLE, { การงาน: ['เดช', 'อุตสาหะ'], การเงิน: ['ศรี', 'มูละ'], ความรัก: ['ศรี', 'บริวาร'], ครอบครัว: ['บริวาร', 'มนตรี'], สุขภาพ: ['อายุ'], การเรียน: ['มนตรี', 'อุตสาหะ'] });
  const t = computeChart(full, at).taksaYuk;
  const r = ask(T('ทักษามหายุค'), 'การงาน');
  const { sci } = r;
  assert.equal(r.score, 3);
  assert.match(r.basis, /ไม่มีเกณฑ์|กลาง/);
  for (const role of ['เดช', 'อุตสาหะ']) {
    const row = t.chart1.find((x) => x.role === role);
    assert.ok(sci.answer.includes(role) && sci.answer.includes(row.planet), role);
  }
  assert.match(sci.answer, /ทักษามหายุค.*ผังที่ 1|ผังที่ 1.*ทักษามหายุค/);
  assert.match(sci.advice.join(' '), /ผังที่ 2–6|ยังไม่คำนวณ/);
  assert.ok(sci.overall.includes(t.lunar.text) && sci.overall.includes(String(t.wasana)));
  const money = ask(T('ทักษามหายุค'), 'การเงิน').sci;
  assert.ok(money.answer.includes('ศรี') && money.answer.includes('มูละ'));
  assert.notEqual(money.answer, sci.answer);
});

test('ทักษามหายุค: ไม่ระบุเรื่อง → อ่านภาพรวมทุกตำแหน่งที่ได้จากผังที่ 1 · วันอาทิตย์ไม่ทราบเวลา → บอกว่าแยกกลางวัน/กลางคืนไม่ได้', () => {
  const t = computeChart(full, at).taksaYuk;
  const all = ask(T('ทักษามหายุค'), 'ภาพรวม').sci;
  for (const x of t.chart1) assert.ok(all.answer.includes(x.role), x.role);
  const noTime = ask(T('ทักษามหายุค'), 'การงาน', { birthdate: '1996-09-08', gender: 'หญิง', first: 'ทดสอบ' }).sci;
  assert.match(noTime.overall, /อาทิตย์/);
  assert.match(noTime.overall, /ไม่ทราบเวลา|กลางวัน|กลางคืน/);
});

test('ข้อมูลไม่พอ: ไม่มีวันเกิด → ไม่ให้ใบเฉพาะศาสตร์ (ผู้เรียกใช้วิธีเดิม) ทั้ง 3 ศาสตร์', () => {
  for (const [title] of NEW3) {
    const r = askScore({ svc: 'fortune', title, topic: 'การงาน', data: { question: 'x' }, at }, {});
    assert.ok(!r || !r.sci, title);
  }
});

test('ศาสตร์เดิมไม่เสีย: ปาจื้อ จื่อเวย มหาโบตะ ยังให้ใบเฉพาะศาสตร์เหมือนเดิม', () => {
  for (const s of ['ปาจื้อ', 'จื่อเวยโต่วซู่', 'มหาโบตะ']) assert.ok(ask(T(s)).sci, s);
});
