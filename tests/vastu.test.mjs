// วาสตุ (Vastu Shastra) แบบต้นแบบ — lib/calc/vastu.js
// ทำเฉพาะส่วนที่แหล่งทั่วไปตรงกัน: 8 ทิศ ทิศละ 45° · ตำแหน่งห้อง 3 ห้อง (ปูชา · ครัว · ห้องนอนใหญ่) ที่ตะวันออกเฉียงเหนือ/ตะวันออกเฉียงใต้/ตะวันตกเฉียงใต้
// ไม่ทำ: 16 โซน 22.5° · 32 ทางเข้า · 45 เทพ (แหล่งขัดแย้งกันเอง) · ต้องมีผังห้องจริง
import test from 'node:test';
import assert from 'node:assert/strict';
import { VASTU_ZONES, vastuZone, vastuRoomCheck, VASTU_ROOMS, vastuText } from '../lib/calc/vastu.js';
import { METHODS as METHOD_REGISTRY } from '../lib/calc/data/method-registry.js';
import { askScore } from '../lib/calc/score.js';
import fs from 'node:fs';

test('8 ทิศ ทิศละ 45° ศูนย์กลางที่ทวีคูณของ 45 · เหนือ 337.5–22.5', () => {
  assert.deepEqual(VASTU_ZONES.map((z) => z.code), ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']);
  assert.deepEqual(VASTU_ZONES.map((z) => z.center), [0, 45, 90, 135, 180, 225, 270, 315]);
  const at = (d) => vastuZone({ degrees: d }).code;
  assert.equal(at(0), 'N'); assert.equal(at(359), 'N'); assert.equal(at(22.4), 'N'); assert.equal(at(22.6), 'NE');
  assert.equal(at(45), 'NE'); assert.equal(at(90), 'E'); assert.equal(at(135), 'SE'); assert.equal(at(180), 'S');
  assert.equal(at(225), 'SW'); assert.equal(at(270), 'W'); assert.equal(at(315), 'NW'); assert.equal(at(337.4), 'NW'); assert.equal(at(337.6), 'N');
  assert.equal(at(360), 'N');
});

test('ชื่อสันสกฤตและเทพที่แหล่งระบุตรงกัน · ทิศที่แหล่งขัดแย้งกันไม่ใส่เทพ', () => {
  const by = Object.fromEntries(VASTU_ZONES.map((z) => [z.code, z]));
  assert.equal(by.NE.sanskrit, 'Ishanya'); assert.match(by.NE.deity, /Ishana|Shiva/);
  assert.equal(by.SE.sanskrit, 'Agneya'); assert.match(by.SE.deity, /Agni/);
  assert.equal(by.SW.sanskrit, 'Nairutya'); assert.equal(by.NW.sanskrit, 'Vayavya'); assert.match(by.NW.deity, /Vayu/);
  assert.equal(by.SW.deity, ''); assert.equal(by.S.deity, ''); // แหล่งขัดแย้ง (Yama / Nairriti / Pitris) → ไม่เดา
  for (const z of VASTU_ZONES) { assert.ok(z.th && z.sanskrit && z.mean, z.code); }
});

test('รับทิศเป็นรหัส · ไม่รู้ทิศหรือองศาผิด → null · ใกล้รอยต่อ ±2° → มีหมายเหตุ', () => {
  assert.equal(vastuZone({ direction: 'SE' }).code, 'SE');
  assert.equal(vastuZone({}), null);
  assert.equal(vastuZone({ degrees: -1 }), null);
  assert.equal(vastuZone({ degrees: 361 }), null);
  assert.equal(vastuZone({ degrees: NaN }), null);
  assert.equal(vastuZone({ direction: 'XX' }), null);
  assert.ok(vastuZone({ degrees: 22 }).notes.some((n) => /รอยต่อ/.test(n)));
  assert.deepEqual(vastuZone({ degrees: 45 }).notes, []);
  assert.ok(vastuZone({ direction: 'NE' }).notes.some((n) => /กึ่งกลาง|45/.test(n)), 'ทิศอย่างเดียวใช้ศูนย์กลางโซน');
});

test('ตำแหน่งห้อง: ปูชา → NE · ครัว → SE · ห้องนอนใหญ่ → SW · ห้องที่ไม่อยู่ในทิศแนะนำเป็น "ไม่ตรง" ไม่ใช่ "ห้าม"', () => {
  assert.deepEqual(VASTU_ROOMS.map((r) => [r.id, r.zones]), [['pooja', ['NE']], ['kitchen', ['SE']], ['master', ['SW']]]);
  assert.equal(vastuRoomCheck('pooja', 'NE').match, true);
  assert.equal(vastuRoomCheck('kitchen', 'SE').match, true);
  const r = vastuRoomCheck('kitchen', 'NE');
  assert.equal(r.match, false);
  assert.match(r.note, /ตะวันออกเฉียงใต้/);
  assert.doesNotMatch(r.note, /ห้าม|อัปมงคล|ตาย|ล้มเหลว/);
  assert.match(vastuRoomCheck('master', 'SW').note, /แหล่ง|บางแหล่ง|ต่างกัน/, 'ห้องนอนใหญ่แหล่งไม่ตรงกันทั้งหมด ต้องบอก');
  assert.equal(vastuRoomCheck('garage', 'N'), null);
  assert.equal(vastuRoomCheck('pooja', 'XX'), null);
});

test('vastuText: บอกทิศ โซน ห้องที่แนะนำ และสิ่งที่ยังไม่คำนวณ · ไม่ฟันธง · ไม่มีผังห้องไม่เดา', () => {
  const t = vastuText({ degrees: 100 });
  assert.match(t, /วาสตุ/);
  assert.match(t, /ตะวันออก/);
  assert.match(t, /ปูชา.*ตะวันออกเฉียงเหนือ/);
  assert.match(t, /ครัว.*ตะวันออกเฉียงใต้/);
  assert.match(t, /ยังไม่คำนวณ/);
  assert.match(t, /16 โซน|32 ทางเข้า/);
  assert.match(t, /ต้นแบบ/);
  assert.match(t, /ไม่ฟันธง|แนวโน้ม/);
  assert.equal(vastuText({}), '');
});

test('ทะเบียนวิธีคำนวณ: vastu-zones เป็น prototype มีแหล่งอ้างอิง · ส่วนที่ไม่ทำเป็น not_computed', () => {
  const z = METHOD_REGISTRY.find((m) => m.id === 'vastu-zones');
  assert.ok(z); assert.equal(z.status, 'prototype'); assert.ok(z.sources.length >= 1); assert.ok(z.caveats.length >= 2);
  for (const id of ['vastu-16-zones', 'vastu-entrance-32']) {
    const m = METHOD_REGISTRY.find((x) => x.id === id);
    assert.ok(m && m.status === 'not_computed', id);
  }
});

test('เชื่อมกับบริการฮวงจุ้ย: มีทิศหน้าบ้าน → ข้อความวาสตุถูกส่งให้ AI · ไม่มีทิศ → ไม่มี', () => {
  const profile = { birthdate: '1990-08-15', birthtime: '09:30', gender: 'ชาย', first: 'ก' };
  const at = Date.UTC(2026, 11, 14, 5);
  const withDir = askScore({ svc: 'fengshui', topic: 'การงาน', data: { question: 'x', direction: 'ตะวันออกเฉียงเหนือ' }, at }, profile);
  assert.match(withDir.detail, /วาสตุ/);
  const noDir = askScore({ svc: 'fengshui', topic: 'การงาน', data: { question: 'x' }, at }, profile);
  assert.doesNotMatch(noDir.detail, /วาสตุ/);
});

test('ไม่มีข้อมูลการเมืองหรือคำฟันธงในข้อมูลวาสตุ · ไฟล์ข้อมูลระบุว่าเป็นร่าง', () => {
  const src = fs.readFileSync('lib/calc/data/vastu-data.js', 'utf8');
  assert.match(src, /ร่าง|ผู้รู้/);
  assert.doesNotMatch(src, /ห้ามเด็ดขาด|ตายแน่|ล้มละลาย/);
});
