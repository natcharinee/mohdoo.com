// สคริปต์หน้าเว็บเป็น classic script ที่ใช้ global ร่วมกัน: ฟังก์ชันระดับบนสุดชื่อซ้ำข้ามไฟล์ในหน้าเดียวกัน ตัวหลังจะทับตัวแรกเงียบ ๆ
// (เคยทำให้หน้าบัญชีเปิดไม่ขึ้นเมื่อมีคูปอง: couponHTML ใน checkout.js ทับของ profile.js)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const PAGES = fs.readdirSync('.').filter((f) => f.endsWith('.html'));
const declared = (src) => [...src.matchAll(/^(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/gm)].map((m) => m[1]);

test('ฟังก์ชันระดับบนสุดของสคริปต์ในหน้าเดียวกันต้องไม่ชื่อซ้ำข้ามไฟล์', () => {
  const clashes = [];
  for (const page of PAGES) {
    const html = fs.readFileSync(page, 'utf8');
    const files = [...html.matchAll(/<script[^>]+src="([^"?]+\.js)(?:\?[^"]*)?"/g)].map((m) => m[1]).filter((s) => !s.startsWith('/') && !s.startsWith('http') && !s.includes('lib/') && fs.existsSync(s));
    const owner = new Map();
    for (const f of files) for (const name of new Set(declared(fs.readFileSync(f, 'utf8')))) {
      if (owner.has(name) && owner.get(name) !== f) clashes.push(`${page}: ${name}() อยู่ทั้ง ${owner.get(name)} และ ${f}`);
      else owner.set(name, f);
    }
  }
  assert.deepEqual([...new Set(clashes)], []);
});

// ชื่อรายการสั่งซื้อต้องมีชื่อศาสตร์ติดไปด้วย ไม่งั้นใบผลดวงเฉพาะศาสตร์ (lib/calc/sciread.js) ถูกข้ามเงียบ ๆ ทั้งที่ลูกค้าเลือกศาสตร์แล้ว
// (เคยเกิด: ปุ่ม "ทำนายดวง" บนหน้าแนะนำศาสตร์ส่งแค่ชื่อบริการ)
import { scienceOf } from '../lib/calc/sciread.js';
const worldData = new Function(`${fs.readFileSync('world-data.js', 'utf8')};return { bookTitle, WORLD_SCIENCES }`)();

test('bookTitle: ต่อชื่อศาสตร์หลังชื่อบริการ · ไม่ซ้ำถ้าชื่อบริการมีอยู่แล้ว · ไม่ใส่ถ้าไม่มีศาสตร์', () => {
  const { bookTitle } = worldData;
  assert.equal(bookTitle('ดูดวงจากศาสตร์ต่าง ๆ', 'โหราศาสตร์ไทย'), 'ดูดวงจากศาสตร์ต่าง ๆ · โหราศาสตร์ไทย');
  assert.equal(bookTitle('ดูดวงจากศาสตร์ต่าง ๆ', ''), 'ดูดวงจากศาสตร์ต่าง ๆ');
  assert.equal(bookTitle('เสี่ยงทายอี้จิง', 'อี้จิง'), 'เสี่ยงทายอี้จิง');
});

test('ศาสตร์ที่มีใบเฉพาะ: ชื่อรายการที่ได้จากหน้าศาสตร์ต้องทำให้ scienceOf เจอศาสตร์นั้น', () => {
  const { bookTitle, WORLD_SCIENCES } = worldData;
  const want = { 'thai-astro': 'thai', 'western-astro': 'western', jyotisha: 'jyotisha', saju: 'saju', uranian: 'uranian', bazi: 'bazi', ziwei: 'ziwei', qimen: 'qimen', meihua: 'meihua', mahabote: 'mahabote' };
  const seen = [];
  for (const [id, sci] of Object.entries(want)) {
    const s = WORLD_SCIENCES.find((x) => x.id === id);
    if (!s) continue; // บาง id อาจใช้ชื่ออื่นในรายการ: เทสต์ต่อไปนี้ยืนยันเฉพาะที่เจอ
    seen.push(id);
    assert.equal(scienceOf({ svc: 'fortune', title: bookTitle('ดูดวงจากศาสตร์ต่าง ๆ', s.th) }), sci, `${id} (${s.th})`);
  }
  assert.ok(seen.length >= 5, `พบศาสตร์ในรายการน้อยเกินไป: ${seen}`);
});

test('หน้าแนะนำศาสตร์ (world.js) ใช้ bookTitle กับปุ่มทำนายดวง', () => {
  const src = fs.readFileSync('world.js', 'utf8');
  assert.match(src, /function introHTML\([^)]*bookName/);
  assert.match(src, /data-book="\$\{esc\(svc\.id\)\}" data-title="\$\{esc\(bookTitle\(svc\.name, bookName\)\)\}"/);
});
