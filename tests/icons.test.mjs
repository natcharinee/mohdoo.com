// ไอคอนเส้น (Lucide) แทนอีโมจิ: icons-data.js ต้องตรงกับที่สร้างจากตาราง · หน้าลูกค้าโหลดตามลำดับ · ตารางไม่อ้างไอคอนที่ไม่มี
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { buildIcons } from '../tools/gen-icons.mjs';
import { ICON_MAP } from '../tools/icon-map.mjs';

test('icons-data.js เป็นปัจจุบัน (ถ้าไม่ตรง รัน npm run build:icons)', () => {
  assert.equal(fs.readFileSync('icons-data.js', 'utf8'), buildIcons());
});

test('ทุกอีโมจิในตารางมีไอคอนจริง และไม่มีอีโมจิซ้ำคนละชื่อ', () => {
  const data = JSON.parse(fs.readFileSync('icons-data.js', 'utf8').replace(/^[\s\S]*?window\.MOHDOO_ICONS = /, '').replace(/;\s*$/, ''));
  for (const [e, name] of Object.entries(data.emoji)) assert.ok(data.svg[name], `${e} → ${name} ไม่มีไอคอน`);
  const keys = Object.keys(ICON_MAP).map((k) => k.replace(/[︎️]/g, ''));
  assert.equal(new Set(keys).size, keys.length, 'มีอีโมจิซ้ำในตาราง');
});

test('หน้าลูกค้าโหลด icons-data.js ก่อน icons.js · หน้าหลังบ้านไม่โหลด', () => {
  for (const p of ['index', 'world', 'services', 'tarot', 'siamsi', 'about', 'contact', 'seer-apply', '404']) {
    const h = fs.readFileSync(`${p}.html`, 'utf8');
    const d = h.indexOf('icons-data.js');
    assert.ok(d > 0 && d < h.search(/icons\.js[?"]/), `${p}.html`);
  }
  assert.ok(!/icons\.js/.test(fs.readFileSync('admin.html', 'utf8')));
});

test('ไอคอนไม่แทนที่ธง/ภาพประจำตัว/งานศิลป์ และเป็น aria-hidden (ข้อความรอบข้างยังอ่านได้)', () => {
  const s = fs.readFileSync('icons.js', 'utf8');
  assert.match(s, /\[translate="no"\]/);
  assert.match(s, /\.wc-bg/);
  assert.match(s, /\[class\*="avatar"\]/);
  assert.match(s, /aria-hidden/);
});

import { flagFiles, FLAGS } from '../tools/gen-flags.mjs';
test('ธงชาติ: ไฟล์ SVG ใน assets/flags ตรงกับที่สร้างจาก flag-icons และมีครบทุกประเทศที่ใช้ในโค้ด (npm run build:flags)', () => {
  for (const [rel, body] of Object.entries(flagFiles())) assert.equal(fs.readFileSync(rel, 'utf8'), body, rel);
  // ทุกอีโมจิธงที่เขียนในโค้ดต้องมีรูปธง ไม่งั้นจะตกไปเป็นตัวอักษรบน Windows
  const used = new Set();
  for (const f of fs.readdirSync('.').filter((x) => /\.(js|html)$/.test(x) && !['admin.js', 'admin.html', 'seers-data.js'].includes(x))) {
    for (const m of fs.readFileSync(f, 'utf8').matchAll(/[\u{1F1E6}-\u{1F1FF}]{2}/gu)) {
      used.add(String.fromCharCode(m[0].codePointAt(0) - 0x1F1E6 + 97, m[0].codePointAt(2) - 0x1F1E6 + 97));
    }
  }
  assert.deepEqual([...used].filter((c) => !FLAGS.includes(c)), [], 'มีอีโมจิธงที่ยังไม่มีรูป · เพิ่มใน tools/gen-flags.mjs');
});

test('โทเคนภาพประจำภูมิภาค ⟦..⟧ ในข้อมูลมีตัวแทนที่ใน icons.js และไฟล์ภาพมีจริง', () => {
  const data = fs.readFileSync('world-data.js', 'utf8');
  const js = fs.readFileSync('icons.js', 'utf8');
  const names = [...data.matchAll(/⟦([a-z-]+)⟧/g)].map((m) => m[1]);
  
  for (const n of names) assert.ok(new RegExp(`(^|[\\s{,'])('?)${n}('?):\\s*function`).test(js), `ไม่มีตัวแทนที่ของ ⟦${n}⟧ ใน icons.js`);
  assert.ok(fs.existsSync('assets/regions/tibet.svg') && fs.existsSync('assets/regions/west-africa.svg'));
  assert.ok(names.length >= 3);
  assert.ok(fs.existsSync('assets/flags/arab.svg') && fs.existsSync('assets/flags/ir.svg'));
});
