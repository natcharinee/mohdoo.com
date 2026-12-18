// ใบผลดวงต้องพูดถึงสิ่งที่ลูกค้าเลือกดู (เบอร์ ทะเบียน ชื่อ ฯลฯ) ไม่ใช่ข้อความกลาง ๆ เรื่องงาน/เงิน/รัก
import test from 'node:test';
import assert from 'node:assert/strict';
import { askScore } from '../lib/calc/score.js';

const profile = { birthdate: '1990-05-17', first: 'สมหญิง', last: 'ใจดี' };
const at = Date.UTC(2026, 11, 9);
const ask = (svc, data) => askScore({ svc, title: 'x', data, at }, profile);

test('เบอร์โทร: คำตอบ สรุป ทางเสริมดวง พูดถึงเบอร์และบอกว่าเหมาะกับคุณไหม', () => {
  const r = ask('phone', { numbers: '081-234-5678' });
  assert.match(r.sci.name, /เบอร์โทร/);
  assert.match(r.sci.answer, /081-234-5678/);
  assert.match(r.sci.answer, /เหมาะกับคุณ|ไม่ค่อยเหมาะ/);
  assert.match(r.sci.overall, /ผลรวม 44/);
  assert.equal(r.sci.verse.length, 4);
  assert.ok(r.sci.advice.length >= 2 && r.sci.advice.every((a) => /เบอร์|โทรศัพท์|คู่/.test(a)), r.sci.advice.join('|'));
});

test('ทะเบียนรถ · บ้านเลขที่ · เลขบัตร · ชื่อ · ดวงคู่ · หาฤกษ์ มีใบเฉพาะเรื่อง', () => {
  assert.match(ask('plate', { plates: '1กก 4565' }).sci.answer, /ทะเบียน 1กก 4565/);
  assert.match(ask('house', { houseno: '99/9' }).sci.answer, /เลขที่ 99\/9/);
  assert.match(ask('idcard', { idnum: '1-1234-56789-01-2' }).sci.name, /บัตร/);
  assert.match(ask('name-check', { current: 'สมหญิง ใจดี' }).sci.answer, /ชื่อ “สมหญิง ใจดี”/);
  assert.match(ask('couple', { partner: 'น้องบี', partnerBirth: '1992-02-02' }).sci.answer, /น้องบี/);
  const f = ask('auspicious', { from: '2026-12-20', to: '2027-01-20', event: 'ขึ้นบ้านใหม่' });
  assert.match(f.sci.answer, /ขึ้นบ้านใหม่/);
});

test('ไม่มีวันเกิด: เบอร์ยังได้ใบเฉพาะเรื่อง (ไม่เทียบทักษา)', () => {
  const r = askScore({ svc: 'phone', title: 'x', data: { numbers: '0812345678' }, at }, {});
  assert.match(r.sci.answer, /0812345678/);
});
