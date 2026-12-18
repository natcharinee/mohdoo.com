// กลอนสัมผัสไทยเฉพาะศาสตร์ไทย/เซียมซี · ศาสตร์อื่นใช้สำนวนของศาสตร์นั้น
import test from 'node:test';
import assert from 'node:assert/strict';
import { verseStyleOf, styleVerse } from '../lib/calc/verses.js';
import { askScore } from '../lib/calc/score.js';

test('ตรวจศาสตร์จากชื่อบริการ', () => {
  assert.equal(verseStyleOf({ kind: 'tarot', title: 'ไพ่ทาโรต์ · 3 ใบ' }), 'tarot');
  assert.equal(verseStyleOf({ kind: 'ask', title: 'ดูดวงจากศาสตร์ต่าง ๆ · โหราศาสตร์ตะวันตก' }), 'western');
  assert.equal(verseStyleOf({ kind: 'ask', title: 'ดูดวงจากศาสตร์ต่าง ๆ · โหราศาสตร์อินเดีย' }), 'vedic');
  assert.equal(verseStyleOf({ kind: 'ask', title: 'ดวงจีน ปาจื้อ / จื่อเวยโต่วซู่' }), 'chinese');
  assert.equal(verseStyleOf({ kind: 'order', svc: 'face' }), 'face');
  assert.equal(verseStyleOf({ kind: 'ask', svc: 'phone', title: 'ดูเบอร์โทรศัพท์' }), null);
  assert.equal(verseStyleOf({ kind: 'ask', title: 'ดูดวงจากศาสตร์ต่าง ๆ · โหราศาสตร์ไทย' }), null);
});

test('แต่ละศาสตร์ได้ 4 บรรทัดตามระดับดวง · ไพ่ใช้ชื่อไพ่ที่เปิดได้', () => {
  for (const s of ['chinese', 'western', 'vedic', 'numerology', 'face', 'palm']) for (const lv of [2, 3, 5]) assert.equal(styleVerse(s, lv).length, 4, `${s}/${lv}`);
  const v = styleVerse('tarot', 4, { cards: [{ th: 'จักรพรรดิ', pos: 'อดีต', rev: false }, { th: 'ดวงดาว', pos: 'อนาคต', rev: true }] });
  assert.equal(v.length, 4);
  assert.match(v[0], /จักรพรรดิ/);
  assert.match(v[1], /กลับหัว/);
  assert.equal(styleVerse('thai', 3), null);
});

test('ปาจื้อ/อี้จิง: กลอนมีสำนวนจีนต่อท้ายผลคำนวณจริง', () => {
  const p = { birthdate: '1996-09-08', birthtime: '14:30', gender: 'หญิง', first: 'ทดสอบ' };
  const at = Date.UTC(2026, 11, 9);
  const b = askScore({ svc: 'fortune', title: 'ดูดวงจากศาสตร์ต่าง ๆ · ปาจื้อ', topic: 'การงาน', data: { question: 'x' }, at }, p);
  assert.equal(b.sci.verse.length, 4);
  assert.match(b.sci.verse[0], /ธาตุ/);
  assert.match(b.sci.verse.slice(2).join(''), /[一-鿿]/);
  const i = askScore({ svc: 'iching', title: 'อี้จิง', data: { question: 'x' }, at }, p);
  assert.equal(i.sci.verse.length, 4);
  assert.match(i.sci.verse[0], /ฉบับ/);
  assert.match(i.sci.verse.slice(2).join(''), /[一-鿿]/);
});
