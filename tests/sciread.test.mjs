// ใบผลดวงเฉพาะศาสตร์: ปาจื้อ · จื่อเวยโต่วซู่ · อี้จิง · มหาโบตะ
import test from 'node:test';
import assert from 'node:assert/strict';
import { scienceOf, scienceReading } from '../lib/calc/sciread.js';
import { askScore } from '../lib/calc/score.js';

const full = { birthdate: '1996-09-08', birthtime: '14:30', gender: 'หญิง', first: 'ทดสอบ' };
const at = Date.UTC(2026, 11, 9);
const ask = (title, topic = 'การงาน', profile = full, svc = 'fortune') => askScore({ svc, title, topic, data: { question: 'ปีหน้าเป็นอย่างไร' }, at }, profile);
const T = (s) => `ดูดวงจากศาสตร์ต่าง ๆ · ${s}`;

test('ตรวจศาสตร์จากชื่อบริการ', () => {
  assert.equal(scienceOf({ title: T('ปาจื้อ') }), 'bazi');
  assert.equal(scienceOf({ title: T('จื่อเวยโต่วซู่') }), 'ziwei');
  assert.equal(scienceOf({ title: T('มหาโบตะ') }), 'mahabote');
  assert.equal(scienceOf({ svc: 'iching', title: 'เสี่ยงทายอี้จิง' }), 'iching');
  assert.equal(scienceOf({ title: T('โหราศาสตร์ไทย') }), null);
  assert.equal(scienceOf({ title: T('ซาจู') }), null);
});

test('4 ศาสตร์ให้ใบผลดวงของตัวเอง: กลอน 4 บรรทัด · ทางเสริม 3 ข้อ · ระดับ 2–5', () => {
  for (const [title, svc] of [[T('ปาจื้อ'), 'fortune'], [T('จื่อเวยโต่วซู่'), 'fortune'], [T('มหาโบตะ'), 'fortune'], ['เสี่ยงทายอี้จิง', 'iching']]) {
    const r = ask(title, 'การงาน', full, svc);
    assert.ok(r && r.sci, title);
    assert.equal(r.sci.verse.length, 4, title);
    assert.equal(r.sci.advice.length, 3, title);
    assert.ok(r.score >= 2 && r.score <= 5, title);
    assert.ok(r.sci.answer.length > 30 && r.sci.overall.length > 10, title);
    assert.deepEqual(ask(title, 'การงาน', full, svc), r, 'ผลคงที่: ข้อมูลเดิม + เวลาเดิม = ใบเดิม');
  }
});

test('แต่ละศาสตร์ใช้คำและข้อมูลเฉพาะของศาสตร์นั้น ไม่เหมือนกัน', () => {
  const b = ask(T('ปาจื้อ')).sci, z = ask(T('จื่อเวยโต่วซู่')).sci, m = ask(T('มหาโบตะ')).sci, i = ask('เสี่ยงทายอี้จิง', 'การงาน', full, 'iching').sci;
  assert.match(b.answer, /ธาตุประจำตัว.*ปาจื้อ|ปาจื้อ.*ธาตุประจำตัว/);
  assert.match(b.overall, /ปีจร/);
  assert.match(z.answer, /ผังจื่อเวย.*วัง/);
  assert.match(m.answer, /มหาโบตะ.*เรือน/);
  assert.match(i.answer, /ฉบับที่ \d+/);
  assert.equal(new Set([b.verse.join(), z.verse.join(), m.verse.join(), i.verse.join()]).size, 4);
  assert.equal(new Set([b.answer, z.answer, m.answer, i.answer]).size, 4);
});

test('จื่อเวย: เรื่องที่ถามเปลี่ยนวังที่อ่าน · ไม่มีเวลาเกิด = ใช้วิธีเดิม ไม่แต่งผังเอง', () => {
  const job = ask(T('จื่อเวยโต่วซู่'), 'การงาน').sci.answer;
  const love = ask(T('จื่อเวยโต่วซู่'), 'ความรัก').sci.answer;
  assert.match(job, /官祿/);
  assert.match(love, /夫妻/);
  const noTime = ask(T('จื่อเวยโต่วซู่'), 'การงาน', { birthdate: '1996-09-08', first: 'ท' });
  assert.ok(noTime && !noTime.sci);
});

test('ปาจื้อ: เรื่องที่ถามเปลี่ยนดาวที่อ่าน (ทรัพย์ = 正財/偏財 · งาน = 正官/七殺)', () => {
  const money = scienceReading({ title: T('ปาจื้อ'), topic: 'การเงิน', at }, full).sci.answer;
  const job = scienceReading({ title: T('ปาจื้อ'), topic: 'การงาน', at }, full).sci.answer;
  assert.notEqual(money, job);
  assert.match(money, /การเงิน/);
  assert.match(job, /การงาน/);
});

test('ศาสตร์อื่นยังใช้วิธีเดิม (ไม่ถูกแตะ)', () => {
  // โหราศาสตร์ไทย ตะวันตก โชติษะ ซาจู ยูเรเนียน มีใบเฉพาะแล้ว (sciread-rest.test.mjs) · ศาสตร์ที่ยังไม่มีใบเฉพาะใช้ใบทั่วไปเหมือนเดิม
  const r = ask(T('เลขศาสตร์'));
  assert.ok(r && !r.sci);
});

test('อี้จิงไม่ต้องใช้วันเกิด', () => {
  const r = ask('เสี่ยงทายอี้จิง', 'ภาพรวม', {}, 'iching');
  assert.ok(r && r.sci && r.sci.name === 'อี้จิง');
});
