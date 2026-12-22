// หน้านโยบาย: แถบบนบนมือถือไม่บังหัวข้อ · ชื่อลิงก์เงื่อนไขตรงกันทุกที่
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const css = fs.readFileSync('legal.css', 'utf8');
const mobile = css.slice(css.indexOf('/* ---------- มือถือ'), css.indexOf('/* ---------- เปิดในป๊อปอัป'));

test('มือถือ: โลโก้เลื่อนพ้นจอ เหลือแถบเมนูติดด้านบน และหัวข้อเผื่อที่ตามค่าปกติ', () => {
  assert.match(mobile, /\.legal-page \.topbar:has\(\.legal-nav\) \{ top: -50px; \}/);
  assert.doesNotMatch(mobile, /scroll-margin-top: 120px/);
});

test('จอแคบ (≤360px): เมนูย่อให้อยู่แถวเดียว', () => {
  assert.match(mobile, /@media \(max-width: 360px\)[\s\S]*\.legal-nav \.nav-link \{[^}]*font-size: 11\.5px/);
});

test('ทุกลิงก์ไป terms.html ใช้ชื่อ “เงื่อนไขการใช้”', () => {
  const bad = [];
  for (const f of fs.readdirSync('.').filter((f) => f.endsWith('.html'))) {
    for (const [, label] of fs.readFileSync(f, 'utf8').matchAll(/<a[^>]*href="\/?terms\.html"[^>]*>([^<]*)<\/a>/g)) {
      if (label.startsWith('เงื่อนไข') && label !== 'เงื่อนไขการใช้') bad.push(`${f}: ${label}`);
    }
  }
  assert.deepEqual(bad, []);
});
