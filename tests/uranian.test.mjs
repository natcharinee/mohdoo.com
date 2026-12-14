// ยูเรเนียน (สำนักฮัมบูร์ก) แบบต้นแบบ — lib/calc/uranian.js
// ทำ: ภาพดาวแบบจุดกึ่งกลาง A/B = C จากดาวจริง (ลองจิจูดสายนะ) ทั้งจุดกึ่งกลางตรงและจุดตรงข้าม ภายใน orb ที่ตั้ง
// ไม่ทำ (ห้ามเดา): ดาวสมมติ 8 ดวง (Cupido ... Poseidon) · จานหน้าปัด 90° · สมการดาว A+B−C=D · ตำราความหมายภาพดาวฉบับเต็ม · ลัคนา/MC
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { midpointPictures, uranianText, URANIAN_BODIES, DEFAULT_ORB } from '../lib/calc/uranian.js';
import { computeChart, chartText } from '../lib/calc/chart.js';
import { METHODS } from '../lib/calc/data/method-registry.js';

const lons = (o) => Object.entries(o).map(([key, lon]) => ({ key, lon }));

test('ภาพดาว A/B=C: C อยู่ที่จุดกึ่งกลางของ A กับ B (ส่วนโค้งสั้น) · orb ตามที่ตั้ง', () => {
  const r = midpointPictures(lons({ sun: 10, moon: 50, mars: 30.4 }), { orb: 1 });
  assert.equal(r.length, 1);
  assert.deepEqual([r[0].a, r[0].b, r[0].c, r[0].kind], ['sun', 'moon', 'mars', 'direct']);
  assert.ok(Math.abs(r[0].orb - 0.4) < 1e-9);
  assert.equal(midpointPictures(lons({ sun: 10, moon: 50, mars: 31.2 }), { orb: 1 }).length, 0);
});

test('จุดกึ่งกลางข้ามเลข 0° (360°) คำนวณด้วยส่วนโค้งสั้น · 350 กับ 10 → กึ่งกลาง 0°', () => {
  const r = midpointPictures(lons({ sun: 350, moon: 10, venus: 359.5 }), { orb: 1 });
  assert.equal(r.length, 1);
  assert.equal(r[0].c, 'venus'); assert.equal(r[0].kind, 'direct');
  assert.ok(Math.abs(r[0].orb - 0.5) < 1e-9);
});

test('จุดตรงข้ามของจุดกึ่งกลาง (indirect) · ได้ผลเมื่อ C อยู่ตรงข้ามจุดกึ่งกลาง', () => {
  const r = midpointPictures(lons({ sun: 10, moon: 50, mars: 210 }), { orb: 1 });
  assert.equal(r.length, 1);
  assert.equal(r[0].kind, 'indirect');
  assert.ok(Math.abs(r[0].orb) < 1e-9);
});

test('ไม่นับ C ที่เป็น A หรือ B เอง · เรียงตาม orb จากแคบไปกว้าง · ใช้ได้ตามค่าเริ่มต้น', () => {
  const r = midpointPictures(lons({ sun: 0, moon: 60, mars: 30.8, venus: 30.1 }));
  assert.ok(r.every((x) => x.c !== x.a && x.c !== x.b));
  assert.deepEqual(r.map((x) => x.c).slice(0, 2), ['venus', 'mars']);
  assert.ok(r[0].orb <= r[1].orb);
  assert.equal(DEFAULT_ORB, 1);
});

test('ข้อมูลไม่พอ → ว่าง · ค่าที่ไม่ใช่ตัวเลขถูกข้าม', () => {
  assert.deepEqual(midpointPictures([]), []);
  assert.deepEqual(midpointPictures(lons({ sun: 1, moon: NaN })), []);
  assert.deepEqual(midpointPictures(null), []);
});

test('ดาวที่ใช้: 10 ดวงสากลกับราหู (โหนดเหนือ) · ไม่มีเกตุ (ตรงข้ามราหูพอดี) · ไม่มีดาวสมมติ', () => {
  assert.deepEqual(URANIAN_BODIES, ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto', 'rahu']);
});

test('ผังจริง: computeChart ให้ผลภาพดาวจากลองจิจูดสายนะของดาวในผัง · ไม่รู้เวลาเกิดไม่ใช้จันทร์', () => {
  const full = computeChart({ birthdate: '1990-08-13', birthtime: '09:30', gender: 'หญิง', first: 'ก' }, Date.UTC(2026, 11, 14, 5));
  assert.ok(full.uranian && full.uranian.computed);
  assert.ok(Array.isArray(full.uranian.pictures));
  for (const p of full.uranian.pictures) { assert.ok(p.orb <= DEFAULT_ORB); assert.ok(URANIAN_BODIES.includes(p.a) && URANIAN_BODIES.includes(p.b) && URANIAN_BODIES.includes(p.c)); }
  const noTime = computeChart({ birthdate: '1990-08-13', gender: 'หญิง', first: 'ก' }, Date.UTC(2026, 11, 14, 5));
  assert.ok(noTime.uranian.pictures.every((p) => p.a !== 'moon' && p.b !== 'moon' && p.c !== 'moon'));
  assert.ok(noTime.uranian.notes.some((n) => /เวลาเกิด|จันทร์/.test(n)));
});

test('uranianText: บอกสิ่งที่คำนวณและที่ยังไม่คำนวณ · ไม่ฟันธง · ห้ามคำนวณใหม่', () => {
  const full = computeChart({ birthdate: '1990-08-13', birthtime: '09:30', gender: 'หญิง', first: 'ก' }, Date.UTC(2026, 11, 14, 5));
  const t = uranianText(full.uranian);
  assert.match(t, /ยูเรเนียน/); assert.match(t, /ต้นแบบ/); assert.match(t, /ห้ามคำนวณใหม่/);
  assert.match(t, /ยังไม่คำนวณ/); assert.match(t, /ดาวสมมติ|Cupido|Hades/); assert.match(t, /90°|จานหน้าปัด/);
  assert.match(t, /แนวโน้ม|ไม่ฟันธง/);
  assert.equal(uranianText(null), '');
  assert.ok(chartText({ birthdate: '1990-08-13', birthtime: '09:30', gender: 'หญิง', first: 'ก' }, Date.UTC(2026, 11, 14, 5)).includes('ยูเรเนียน'));
});

test('ทะเบียนวิธี: uranian-midpoints เป็น prototype มีแหล่ง · ดาวสมมติ/จานหน้าปัด 90°/สมการดาว ไม่คำนวณ', () => {
  const a = METHODS.find((m) => m.id === 'uranian-midpoints');
  assert.ok(a && a.status === 'prototype' && a.sources.length >= 1 && a.caveats.length >= 2);
  for (const id of ['uranian-hypothetical-planets', 'uranian-dial-90', 'uranian-planetary-equations']) {
    const m = METHODS.find((x) => x.id === id);
    assert.ok(m && m.status === 'not_computed' && m.sources.length >= 1, id);
  }
});

test('ข้อความตำรา: ไม่ยกข้อความตำรา Rules for Planetary Pictures มาทั้งชุด · ไฟล์ข้อมูลระบุว่าร่าง', () => {
  const src = fs.readFileSync('lib/calc/data/uranian-data.js', 'utf8');
  assert.match(src, /ร่าง|ผู้รู้/);
});
