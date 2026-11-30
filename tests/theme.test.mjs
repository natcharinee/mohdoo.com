// โหมดมืด/สว่าง: theme-light.css ต้องตรงกับที่ tools/gen-light.mjs สร้างจาก CSS ปัจจุบัน · ทุกหน้าลูกค้าโหลด theme.js ก่อน CSS · ค่าเริ่มต้นมืด
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { buildLight } from '../tools/gen-light.mjs';

const PAGES = ['index', 'world', 'services', 'tarot', 'siamsi', 'about', 'contact', 'privacy', 'terms', 'refund', 'seer-apply', '404'];

test('theme-light.css เป็นปัจจุบัน (ถ้าไม่ตรง ให้รัน npm run build:light)', () => {
  assert.equal(fs.readFileSync('theme-light.css', 'utf8'), buildLight());
});

test('ทุกหน้าลูกค้าโหลด theme.js ก่อน stylesheet (กันหน้ากะพริบสีผิด)', () => {
  for (const p of PAGES) {
    const h = fs.readFileSync(`${p}.html`, 'utf8');
    const js = h.search(/<script src="\/?theme\.js(\?v=[0-9a-f]+)?"><\/script>/);
    const css = h.search(/<link rel="stylesheet"/);
    assert.ok(js >= 0, `${p}.html ไม่มี theme.js`);
    assert.ok(js < css, `${p}.html: theme.js ต้องมาก่อน CSS`);
  }
});

test('หลังบ้านไม่ได้ใช้โหมดสว่าง', () => {
  assert.ok(!/["/]theme\.js|theme-light/.test(fs.readFileSync('admin.html', 'utf8')));
});

test('ค่าเริ่มต้นเป็นโหมดมืด · โหมดสว่างเฉพาะเมื่อผู้ใช้เลือกเอง', () => {
  const js = fs.readFileSync('theme.js', 'utf8');
  assert.match(js, /getItem\(KEY\) === 'light' \? 'light' : 'dark'/);
  assert.ok(!/prefers-color-scheme/.test(js), 'ไม่ตามค่าของเครื่อง (ตกลงไว้ว่าเริ่มมืดเสมอ)');
});

test('โหมดสว่างไม่แตะพื้นที่งานศิลป์ (ไพ่ ลูกแก้ว ฉากหมอดู)', () => {
  const css = fs.readFileSync('theme-light.css', 'utf8');
  for (const art of ['.rcard', '.seer-scene', '.app-title', '.tcard3', '.ball', '.w-txt', '.slip', '.sl-item']) {
    assert.ok(!css.includes(`data-theme="light"] ${art} `) && !css.includes(`data-theme="light"] ${art},`), `${art} ต้องไม่ถูกแปลงสี`);
  }
});

test('ขอบขวาไม่มีแถบสีเพี้ยนในโหมดสว่าง: แผงที่ปิดอยู่ไม่ทิ้งเงา และกฎรีเซ็ตใน @media ถูกส่งต่อ (กรอบโทรศัพท์บนมือถือ)', () => {
  const css = fs.readFileSync('theme-light.css', 'utf8');
  assert.match(css, /\.panel:not\(\.open\) \{ box-shadow: none; \}/);
  const media = css.slice(css.indexOf('@media (max-width: 560px)') >= 0 ? css.indexOf('@media (max-width: 560px)') : 0);
  assert.match(media, /html\[data-theme="light"\] \.phone \{[^}]*box-shadow: none/, 'กฎ .phone ในจอเล็กต้องรีเซ็ตเงาด้วย');
});

test('โหมดสว่าง: ช่องกรอกเป็นพื้นขาว · ป้ายระดับคำทำนายตัวอักษรขาว (ผลตรวจหน้าจอจริง)', () => {
  const css = fs.readFileSync('theme-light.css', 'utf8');
  assert.match(css, /textarea \{ background-color: #fff !important/);
  assert.match(css, /html\[data-theme="light"\] \.lv \{ color: #fff; \}/);
});
