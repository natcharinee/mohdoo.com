// ไฟล์ปฏิทิน .ics ของวันฤกษ์: โครงสร้างตาม RFC 5545 · escape · พับบรรทัด · ข้ามวันที่ผิด · ต่อกับผลหาฤกษ์จริง
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildIcs, auspiciousIcs, fold } from '../lib/calc/ics.js';
import { askScore } from '../lib/calc/score.js';

const NOW = Date.UTC(2026, 11, 14, 6, 0, 0);

test('โครงสร้าง VCALENDAR/VEVENT · ทั้งวัน · จบด้วยวันถัดไป · CRLF', () => {
  const ics = buildIcs([{ date: '2027-01-31', summary: 'ฤกษ์ดี', description: 'บรรทัด 1\nบรรทัด 2; มี, เครื่องหมาย \\' }], { now: NOW });
  assert.ok(ics.startsWith('BEGIN:VCALENDAR\r\nVERSION:2.0\r\n'));
  assert.ok(ics.endsWith('END:VCALENDAR\r\n'));
  assert.ok(!/[^\r]\n/.test(ics), 'ทุกบรรทัดต้องจบด้วย CRLF');
  const unfolded = ics.replace(/\r\n /g, '');
  assert.match(unfolded, /DTSTART;VALUE=DATE:20270131\r\n/);
  assert.match(unfolded, /DTEND;VALUE=DATE:20270201\r\n/); // ข้ามสิ้นเดือนถูกต้อง
  assert.match(unfolded, /DTSTAMP:20261214T060000Z\r\n/);
  assert.ok(unfolded.includes('DESCRIPTION:บรรทัด 1\\nบรรทัด 2\\; มี\\, เครื่องหมาย \\\\\r\n'), unfolded); // \n → \\n · ; → \\; · , → \\, · \\ → \\\\
  assert.equal((ics.match(/BEGIN:VEVENT/g) || []).length, 1);
});

test('พับบรรทัดไม่เกิน 75 ไบต์ ไม่ตัดกลางอักขระ และต่อกลับได้เท่าเดิม', () => {
  const long = `SUMMARY:${'ฤกษ์ดีมาก'.repeat(30)}`;
  const folded = fold(long);
  const enc = new TextEncoder();
  for (const l of folded.split('\r\n')) assert.ok(enc.encode(l).length <= 75, l);
  assert.equal(folded.replace(/\r\n /g, ''), long);
});

test('ข้ามรายการที่วันที่ไม่ถูกต้อง และไม่มีรายการ = ปฏิทินว่าง', () => {
  const ics = buildIcs([{ date: '31/01/2027', summary: 'x' }, { date: '', summary: 'y' }, null, { date: '2027-02-03', summary: 'ok' }], { now: NOW });
  assert.equal((ics.match(/BEGIN:VEVENT/g) || []).length, 1);
  assert.equal((buildIcs([], { now: NOW }).match(/VEVENT/g) || []).length, 0);
});

test('ผลหาฤกษ์จริง → calc.dates → ไฟล์ .ics ครบทุกวันที่ได้', () => {
  const calc = askScore({ svc: 'auspicious', title: 'หาฤกษ์', topic: '', at: NOW, data: { from: '2027-01-10', to: '2027-02-10', event: 'แต่งงาน / หมั้น' } }, { birthdate: '1990-05-04', first: 'ก' });
  assert.equal(calc.basis, 'หาฤกษ์');
  assert.ok(calc.dates.length >= 1 && calc.dates.length <= 5);
  for (const d of calc.dates) assert.match(d.date, /^2027-0[12]-\d\d$/);
  const ics = auspiciousIcs(calc, { now: NOW });
  assert.equal((ics.match(/BEGIN:VEVENT/g) || []).length, calc.dates.length);
  assert.ok(ics.replace(/\r\n /g, '').includes('ฤกษ์ดี (แต่งงาน / หมั้น) · อันดับ 1'));
  assert.equal((auspiciousIcs({}, { now: NOW }).match(/VEVENT/g) || []).length, 0);
});
