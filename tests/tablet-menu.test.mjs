// แท็บเล็ต (700–959px): เมนูประเภท/ประเทศแสดงค้างเป็นคอลัมน์ซ้ายแบบบนคอม
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const css = fs.readFileSync('world.css', 'utf8');
const js = fs.readFileSync('world.js', 'utf8');
const Q = '(min-width: 700px) and (max-width: 959px) and (min-height: 600px)';

test('CSS และ JS ใช้ช่วงจอเดียวกัน', () => {
  assert.ok(css.includes(`@media ${Q} {`), 'world.css');
  assert.ok(js.includes(`matchMedia('${Q}')`), 'world.js');
});

test('เมนูแสดงค้าง ไม่มีฉากหลังทึบ/ปุ่มเปิดปิด และเนื้อหาเว้นที่ให้', () => {
  const block = css.slice(css.indexOf(`@media ${Q} {`));
  assert.match(block, /\.mt-drawer\[hidden\][^{]*\{[^}]*display: block/);
  assert.match(block, /\.mt-scrim[^{]*\{ display: none; \}/);
  assert.match(block, /padding-left: var\(--mt-dock\)/);
});

test('เมนูที่แสดงค้างไม่ประกาศเป็นกล่องโต้ตอบ', () => {
  assert.match(js, /dockQ\.matches \? '' : ' role="dialog" aria-modal="true"'/);
});
