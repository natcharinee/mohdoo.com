// ลายเซ็นมงคล แบบต้นแบบ — lib/calc/signature.js
// ทำ: ประเมินตัวอักษรที่ลูกค้าเซ็น ด้วยทักษาวันเกิด (อักษรกาลกิณี · ตัวแรกตกทักษาไหน · ค่าตัวเลข) + แนะนำอักษรตั้งต้นและสีหมึกจากทักษา
// ไม่ทำ: รูปทรงลายเซ็น (เอียง ขีดเส้นใต้ ขนาด ความอ่านออก) เพราะไม่มีแหล่งที่ตรวจได้และผลวิจัยไม่รองรับความแม่นยำ · ลายเซ็นอักษรอังกฤษ
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { signatureAdvice, signatureText } from '../lib/calc/signature.js';
import { taksa } from '../lib/calc/thai.js';
import { analyzeName } from '../lib/calc/numbers.js';
import { METHODS } from '../lib/calc/data/method-registry.js';
import { askScore } from '../lib/calc/score.js';

const MON = 2; // ดาววันจันทร์ · กาลกิณี = ดาวที่ 1 (อาทิตย์)
const profile = { birthdate: '1990-08-13', birthtime: '09:30', gender: 'หญิง', first: 'ก' }; // 13 ส.ค. 1990 เป็นวันจันทร์
const at = Date.UTC(2026, 11, 14, 5);

test('ข้อมูลไม่พอ → null: ไม่มีตัวอักษร · ไม่รู้ดาววันเกิด · ลายเซ็นไม่มีอักษรไทย', () => {
  assert.equal(signatureAdvice({ text: '', birthPlanet: MON }), null);
  assert.equal(signatureAdvice({ text: 'กมล', birthPlanet: null }), null);
  assert.equal(signatureAdvice({ text: 'Kamol', birthPlanet: MON }), null);
  assert.equal(signatureAdvice({ text: '123 ---', birthPlanet: MON }), null);
});

test('ตัวแรกของลายเซ็นตกตำแหน่งทักษาตามวันเกิด · ตรงกับตาราง taksa()', () => {
  const roles = taksa(MON);
  const r = signatureAdvice({ text: 'กมล', birthPlanet: MON });
  assert.equal(r.firstLetter.ch, 'ก');
  assert.equal(r.firstLetter.role, roles[0].role); // กขฃคฅฆง = ดาวจันทร์ = บริวาร ของคนเกิดวันจันทร์
  const s = signatureAdvice({ text: 'สมชาย', birthPlanet: MON });
  assert.ok(typeof s.firstLetter.role === 'string' && s.firstLetter.role.length > 0);
});

test('อักษรกาลกิณีของวันเกิดที่อยู่ในลายเซ็นถูกรายงาน · ไม่มี → ว่าง', () => {
  const kala = taksa(MON)[7];
  const withKala = signatureAdvice({ text: 'อรอุมา', birthPlanet: MON });
  assert.equal(withKala.kalakini.letters, kala.letters);
  assert.ok(withKala.kalakini.found.length > 0, 'มีสระ/อักษรของดาวอาทิตย์');
  const clean = signatureAdvice({ text: 'กขค', birthPlanet: MON });
  assert.deepEqual(clean.kalakini.found, []);
});

test('อักษรตั้งต้นและสีหมึกที่แนะนำมาจากตำแหน่ง เดช ศรี มนตรี อายุ ตามทักษา · สีที่ควรเลี่ยงคือสีกาลกิณี', () => {
  const roles = taksa(MON);
  const r = signatureAdvice({ text: 'กมล', birthPlanet: MON });
  assert.deepEqual(r.favorable.map((x) => x.role), ['เดช', 'ศรี', 'มนตรี', 'อายุ']);
  for (const f of r.favorable) {
    const t = roles.find((x) => x.role === f.role);
    assert.equal(f.letters, t.letters); assert.equal(f.color, t.color);
  }
  assert.equal(r.avoidColor, roles[7].color);
});

test('ระดับ 2–5 ตรงกับการประเมินชื่อเดิม (analyzeName) · ผลคงที่ · เลขรวมของตัวอักษร', () => {
  const r = signatureAdvice({ text: 'กมล', birthPlanet: MON });
  const n = analyzeName('กมล', '', MON);
  assert.equal(r.score, n.score);
  assert.ok(r.score >= 2 && r.score <= 5);
  assert.equal(r.sum, n.total); assert.equal(r.root, n.root);
  assert.deepEqual(signatureAdvice({ text: 'กมล', birthPlanet: MON }), r);
});

test('signatureText: บอกต้นแบบ ขอบเขต สิ่งที่ยังไม่คำนวณ · ไม่ฟันธง · ไม่ขู่', () => {
  const t = signatureText(signatureAdvice({ text: 'กมล', birthPlanet: MON }));
  assert.match(t, /ลายเซ็น/); assert.match(t, /ต้นแบบ/); assert.match(t, /แนวโน้ม|ไม่ฟันธง/);
  assert.match(t, /ยังไม่คำนวณ/); assert.match(t, /รูปทรง|เอียง|ขีดเส้นใต้/);
  assert.match(t, /ทักษา/);
  assert.doesNotMatch(t, /ห้ามเด็ดขาด|ตายแน่|อัปมงคล|ล้มเหลวแน่/);
  assert.equal(signatureText(null), '');
});

test('ทะเบียนวิธีคำนวณ: signature-taksa เป็น prototype · signature-shape ไม่คำนวณ', () => {
  const a = METHODS.find((m) => m.id === 'signature-taksa'), b = METHODS.find((m) => m.id === 'signature-shape');
  assert.ok(a && a.status === 'prototype' && a.caveats.length >= 2);
  assert.ok(b && b.status === 'not_computed' && b.caveats.length >= 1);
});

test('บริการ ลายเซ็นมงคล: askScore ใช้ทักษาวันเกิด · ไม่กรอกลายเซ็นหรือเป็นอังกฤษ → ไม่ให้ผลเฉพาะ ไม่เดา', () => {
  const ok = askScore({ svc: 'signature', topic: 'การงาน', data: { signature: 'กมล' }, at }, profile);
  assert.match(ok.detail, /ลายเซ็น/);
  assert.match(ok.basis, /ทักษา/);
  assert.equal(ok.score, signatureAdvice({ text: 'กมล', birthPlanet: MON }).score);
  const eng = askScore({ svc: 'signature', topic: 'การงาน', data: { signature: 'Kamol' }, at }, profile);
  assert.doesNotMatch(eng.detail || '', /ผังลายเซ็น|ทักษา.*ลายเซ็น/);
});

test('หน้าบริการและแบบฟอร์ม: มีบริการ signature เปิดจอง · แบบฟอร์มมีช่อง signature ที่จำเป็น', () => {
  const svc = new Function(`${fs.readFileSync('services-data.js', 'utf8')};return SERVICES`)();
  const s = svc.find((x) => x.id === 'signature');
  assert.ok(s && s.open === true && s.prices.length >= 1);
  const co = fs.readFileSync('checkout.js', 'utf8');
  assert.match(co, /'signature': \[\{ name: 'signature'[^\]]*required: true/);
});
