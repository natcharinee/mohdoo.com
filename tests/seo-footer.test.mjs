// คำอธิบายรายหน้าของดวงรายวัน และลิงก์ท้ายหน้า
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { buildDaily } from '../lib/calc/daily.js';

test('ดวงรายวัน: ทุกราศีและวันเกิดมีคำอธิบายของตัวเอง ไม่ซ้ำกัน', () => {
  const ctx = {};
  vm.runInNewContext(fs.readFileSync('daily-meta.js', 'utf8'), ctx);
  const d = buildDaily('2026-12-22', 'th');
  const slugs = [...d.bySign.map((s) => [s.sign, s.name.th]), ...d.byWeekday.map((w) => [`born-${w.weekday}`, w.name.th])];
  assert.equal(slugs.length, 19);
  const seen = new Set();
  for (const [slug, name] of slugs) {
    const m = ctx.dailyMeta(slug);
    assert.ok(m, slug);
    assert.ok(m.description.includes(name), `${slug}: ${m.description}`);
    assert.ok(m.title.includes(name), m.title);
    assert.ok(m.description.length >= 60 && m.description.length <= 160, `${slug}: ${m.description.length}`);
    seen.add(m.description);
  }
  assert.equal(seen.size, 19);
  assert.equal(ctx.dailyMeta(''), null);
  assert.equal(ctx.dailyMeta('nope'), null);
  assert.equal(ctx.dailyMeta('constructor'), null);
});

test('ลิงก์ท้ายหน้าแรกและดวงรายวันมีนโยบายครบ', () => {
  const index = fs.readFileSync('index.html', 'utf8').match(/<p class="app-foot[\s\S]*?<\/p>/)[0];
  const daily = fs.readFileSync('daily.html', 'utf8').match(/<div class="links">[\s\S]*?<\/div>/)[0];
  for (const [name, html] of [['index.html', index], ['daily.html', daily]]) {
    for (const p of ['privacy.html', 'terms.html', 'refund.html']) assert.ok(html.includes(p), `${name} ขาด ${p}`);
  }
});
