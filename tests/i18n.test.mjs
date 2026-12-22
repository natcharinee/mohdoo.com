// คำแปล EN/中文: en.js/zh.js ต้องตรงกับ dict.json · หน้าลูกค้าใหม่ (ตั้งค่า, 404, เกี่ยวกับ, ติดต่อ, สมัครหมอดู) ต้องไม่มีข้อความไทยที่ไม่มีคำแปล
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const dict = JSON.parse(fs.readFileSync('i18n/dict.json', 'utf8'));
const payload = (f) => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^[\s\S]*?window\.I18N_DICT = /, '').replace(/;\s*$/, ''));

test('en.js และ zh.js สร้างจาก dict.json ล่าสุด (ถ้าไม่ตรง รัน python3 i18n/build.py)', () => {
  const en = payload('i18n/en.js');
  const zh = payload('i18n/zh.js');
  assert.equal(Object.keys(en).length, Object.keys(dict).length);
  for (const [k, [e, z]] of Object.entries(dict)) {
    assert.equal(en[k], e, `en: ${k}`);
    assert.equal(zh[k], z, `zh: ${k}`);
  }
});

test('หน้าลูกค้าที่ต้องแปลไม่มีข้อความไทยที่ตกหล่น (ข้ามหน้ากฎหมายร่าง privacy/terms/refund และหลังบ้าน)', (t) => {
  const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'i18n-')), 'missing.json');
  const r = spawnSync('python3', ['i18n/build.py', '--missing', tmp], { encoding: 'utf8' });
  if (r.error) { t.skip('ไม่มี python3'); return; }
  assert.equal(r.status, 0, r.stderr);
  const missing = JSON.parse(fs.readFileSync(tmp, 'utf8'));
  // สร้าง en.js/zh.js ซ้ำโดยไม่เปลี่ยนเนื้อหา (ตรวจใน git diff ว่าไม่เปลี่ยน) · ตรวจเฉพาะไฟล์ลูกค้า
  const files = ['settings.js', 'theme.js', '404.html', 'about.html', 'contact.html', 'seer-apply.html', 'seer-apply.js', 'world.js', 'services.js', 'tarot.js', 'siamsi.js',
    'fortune-slip.js', 'ai.js', 'checkout.js', 'profile.js', 'script.js', 'social.js', 'mongkol.js', 'circle.js', 'daily.html', 'daily-page.js', 'tarot-decks.js', 'tarot-reading.js']; // ข้อความในโค้ดที่ลูกค้าเห็นตอนใช้งาน
  const src = Object.fromEntries(files.map((f) => [f, fs.readFileSync(f, 'utf8')]));
  const thaiLen = (s) => (s.match(/[ก-๛]/g) || []).length;
  // ตัดข้อความที่ขึ้นต้นด้วย n + ไทย (เศษจาก \n ในสตริงของ confirm()) · รูปแบบโค้ดที่ไม่ใช่ข้อความแสดงผล
  const bad = missing.filter((s) => thaiLen(s) > 6 && !/^n[\u0E00-\u0E7F]/.test(s) && !/\.test\(|repeat\(|\$\{|TIP\.|ADVICE\.|\)\?|\(\?:|^[a-z]+\./i.test(s) && s !== 'หน้าที่' && files.some((f) => src[f].includes(s)));
  assert.deepEqual(bad, [], `ข้อความไทยที่ยังไม่มีคำแปล: ${bad.slice(0, 5).join(' | ')} — เติมใน i18n/dict.json แล้วรัน python3 i18n/build.py`);
});

test('หน้าที่แปลได้โหลด i18n.js · หน้ากฎหมายร่างยังไม่โหลด (ไม่ให้แปลครึ่ง ๆ กลาง ๆ จนข้อความเพี้ยน)', () => {
  for (const p of ['404.html', 'about.html', 'contact.html', 'seer-apply.html', 'index.html', 'world.html', 'daily.html']) assert.match(fs.readFileSync(p, 'utf8'), /i18n\.js/, p);
  for (const p of ['privacy.html', 'terms.html', 'refund.html']) assert.ok(!/i18n\.js/.test(fs.readFileSync(p, 'utf8')), `${p} ยังเป็นฉบับร่างรอทนายตรวจ จึงยังไม่แปล`);
});

test('ชื่อภาษาในหน้าตั้งค่าไม่ถูกแปล (ไทย ต้องไม่กลายเป็น Thailand)', () => {
  assert.match(fs.readFileSync('settings.js', 'utf8'), /translate="no"/);
});

test('ประโยคที่ลูกค้าเห็นจากการต่อชิ้นส่วน (ใบผลดวง/สรุปรายวัน/แชต) มีทางเลือกสำหรับภาษาอื่น ไม่ใช่ต่อประโยคแบบไทยแล้วแปลทีละชิ้น', () => {
  const slip = fs.readFileSync('fortune-slip.js', 'utf8');
  const ai = fs.readFileSync('ai.js', 'utf8');
  assert.match(slip, /const isOther = \(\) =>/);
  assert.match(slip, /function questionHtml/);
  assert.ok((slip.match(/isOther\(\)/g) || []).length >= 4, 'fortune-slip.js ต้องแยกประโยคสำหรับภาษาอื่นหลายจุด');
  assert.match(ai, /const other = \(window\.LANG \|\| 'th'\) !== 'th'/);
});

test('ข้อความใน confirm() ของการลบบัญชี/ออกจากระบบแปลครบทุกบรรทัด', () => {
  for (const line of ['ข้อมูลเกิด ประวัติการดูดวง รูป และการแจ้งเตือนจะถูกลบถาวร กู้คืนไม่ได้', 'สมาชิกดูดวงรายวันที่เหลืออยู่จะหายไปด้วย', 'โปรไฟล์ ประวัติการดูดวง และคำสั่งซื้อยังอยู่ในบัญชี เข้าสู่ระบบใหม่ก็กลับมาครบ', 'แต่รูปโหงวเฮ้ง/ลายมือในหน้าบัญชีเก็บไว้ในเครื่องนี้เท่านั้น จะถูกลบด้วย', 'ตอนนี้เป็นโหมดทดลอง ข้อมูลทั้งหมดเก็บอยู่ในเครื่องนี้ จะหายถาวร']) {
    assert.ok(dict[line] && dict[line][0] && dict[line][1], `ไม่มีคำแปลเต็มบรรทัด: ${line}`);
  }
});
