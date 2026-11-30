// แคชไฟล์ JS/CSS ยาว 1 ปีแบบปลอดภัย: URL ใส่ ?v=<แฮชเนื้อไฟล์> · vercel.json แคชยาวเฉพาะ URL ที่มี ?v= · ไฟล์ที่โหลดทีหลังได้เลขเวอร์ชันจาก <meta name="asset-v">
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { stampHtml, htmlFiles } from '../tools/stamp-assets.mjs';

test('เลขเวอร์ชันในทุกหน้า HTML ตรงกับเนื้อไฟล์ปัจจุบัน (ถ้าไม่ตรง รัน npm run build:assets หลังแก้ JS/CSS)', () => {
  for (const f of htmlFiles()) assert.equal(fs.readFileSync(f, 'utf8'), stampHtml(fs.readFileSync(f, 'utf8')), `${f} ยังไม่ได้ stamp ล่าสุด`);
});

test('stamp ซ้ำได้ผลเดิม (idempotent) และไม่แตะสคริปต์ภายนอก (CDN)', () => {
  const sample = '<meta charset="utf-8">\n<script src="theme.js?v=000"></script>\n<script src="https://cdnjs.cloudflare.com/x.js"></script>\n<link rel="stylesheet" href="style.css">';
  const once = stampHtml(sample);
  assert.equal(stampHtml(once), once);
  assert.match(once, /theme\.js\?v=[0-9a-f]{10}"/);
  assert.match(once, /style\.css\?v=[0-9a-f]{10}"/);
  assert.ok(once.includes('src="https://cdnjs.cloudflare.com/x.js"'));
  assert.match(once, /<meta name="asset-v" content="theme-light\.css=[0-9a-f]{10};i18n\/en\.js=[0-9a-f]{10};i18n\/zh\.js=[0-9a-f]{10}">/);
});

test('หน้าลูกค้ามี <meta asset-v> ก่อน theme.js/i18n.js · หน้าหลังบ้านใช้เวอร์ชันของ admin.js/admin.css', () => {
  for (const p of ['index', 'world', 'services', 'tarot', 'siamsi', 'about', 'contact', 'seer-apply', 'privacy', 'terms', 'refund', '404']) {
    const h = fs.readFileSync(`${p}.html`, 'utf8');
    const m = h.indexOf('name="asset-v"');
    assert.ok(m > 0 && m < h.search(/<script src="\/?(theme|i18n)\.js/), `${p}.html: meta asset-v ต้องมาก่อนสคริปต์`);
  }
  assert.match(fs.readFileSync('admin.html', 'utf8'), /admin\.js\?v=[0-9a-f]{10}/);
});

test('theme.js และ i18n.js อ่านเลขเวอร์ชันจาก meta เวลาโหลดไฟล์ทีหลัง', () => {
  assert.match(fs.readFileSync('theme.js', 'utf8'), /meta\[name="asset-v"\]/);
  assert.match(fs.readFileSync('i18n.js', 'utf8'), /meta\[name="asset-v"\]/);
});

test('vercel.json: แคชยาว (immutable) เฉพาะ URL ที่มี ?v= เท่านั้น · HTML ยังตรวจใหม่ทุกครั้ง', () => {
  const v = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
  const long = v.headers.filter((h) => h.headers.some((x) => /immutable/.test(x.value)));
  assert.ok(long.length >= 2);
  for (const h of long) {
    assert.ok((h.has || []).some((c) => c.type === 'query' && c.key === 'v'), `${h.source}: ต้องมีเงื่อนไข query v`);
    assert.ok(!/^\/\(\.\*\)$/.test(h.source), 'ห้ามตั้ง immutable กับทุกเส้นทาง');
  }
  assert.ok(!v.headers.some((h) => h.source === '/(.*)' && h.headers.some((x) => /immutable|max-age=[1-9]/.test(x.value))), 'หน้า HTML ต้องไม่ถูกแคชนาน');
});
