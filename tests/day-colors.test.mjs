// สีเสื้อมงคลรายวัน / สีมงคลตามวันเกิด ตามทักษา (lib/calc/thai.js dayColors) · ใช้ชุดเดียวกันทั้งหน้าเว็บ API พาร์ทเนอร์ และรายงานดวง
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { dayColors } from '../lib/calc/thai.js';
import { buildDaily } from '../lib/calc/daily.js';

// ทักษาวันจันทร์ (ดาว 2): บริวาร 2 · อายุ 3 · เดช 4 · ศรี 7 · มูละ 5 · อุตสาหะ 8 · มนตรี 6 · กาลกิณี 1
test('Monday colours follow taksa: work=เดช, money=ศรี, love=บริวาร, patron=มนตรี, health=อายุ, avoid=กาลกิณี', () => {
  const c = dayColors(1);
  assert.equal(c.day, 'จันทร์');
  assert.deepEqual([c.birth, c.work, c.money, c.love, c.patron, c.health, c.avoid], ['เหลือง', 'เขียว', 'ม่วง', 'เหลือง', 'ฟ้า', 'ชมพู', 'แดง']);
});

test('Wednesday night uses Rahu (planet 8) taksa', () => {
  const day = dayColors(3), night = dayColors(3, true);
  assert.equal(day.planet, 4);
  assert.equal(night.planet, 8);
  assert.equal(night.day, 'พุธกลางคืน');
  assert.equal(night.birth, 'เทา');
  assert.notEqual(night.avoid, day.avoid);
});

test('every weekday: avoid colour differs from all lucky colours', () => {
  for (let i = 0; i < 7; i++) {
    const c = dayColors(i);
    for (const k of ['work', 'money', 'love', 'patron', 'health']) assert.notEqual(c[k], c.avoid, `${c.day} ${k}`);
  }
});

test('partner/daily API colours (Tuesday 2026-12-01) come from taksa, with codes', () => {
  const d = buildDaily('2026-12-01');
  assert.deepEqual(d.dayColors, { work: ['purple'], money: ['orange'], love: ['pink'], patron: ['red'], health: ['green'], avoid: ['yellow'] });
  assert.equal(d.dayColorsNight, undefined);
});

test('a Wednesday also returns night colours (Rahu)', () => {
  const d = buildDaily('2026-12-02');
  assert.ok(d.dayColorsNight && d.dayColorsNight.avoid);
  assert.notDeepEqual(d.dayColorsNight, d.dayColors);
});

test('browser fallback table (welcome-gift.js) equals taksa colours for all 7 days', () => {
  const src = fs.readFileSync('welcome-gift.js', 'utf8');
  const m = /const DAY_COLORS_FALLBACK = (\[[\s\S]*?\]);/.exec(src);
  assert.ok(m, 'DAY_COLORS_FALLBACK not found');
  const table = vm.runInNewContext(m[1]);
  for (let i = 0; i < 7; i++) {
    const c = dayColors(i);
    for (const k of ['day', 'birth', 'work', 'money', 'love', 'patron', 'health', 'avoid']) assert.equal(table[i][k], c[k], `${c.day} ${k}`);
  }
  assert.ok(!/const DAY_COLORS = \[/.test(src), 'old hand-written table must be gone');
});
