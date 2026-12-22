// ป้ายชื่อช่องกรอก · ลิงก์ข้ามไปเนื้อหา · หน้าแรกโหลดชุดคำนวณทีหลัง
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = (f) => fs.readFileSync(f, 'utf8');

test('ช่องค้นหาหมอดูและช่องเบอร์ในหลังบ้านมีชื่อให้โปรแกรมอ่านหน้าจอ', () => {
  assert.match(read('seers.js'), /<input id="seerQ"[^>]*aria-label="ค้นหาหมอดู"/);
  const phones = [...(read('admin.js') + read('admin.html')).matchAll(/<input name="phone"[^>]*>/g)].map((m) => m[0]);
  assert.equal(phones.length, 3);
  for (const p of phones) assert.match(p, /aria-label="เบอร์โทรศัพท์"/);
});

test('ทุกหน้ามีลิงก์ข้ามไปเนื้อหาเป็นสิ่งแรกใน body และปลายทางมีจริง', () => {
  for (const f of fs.readdirSync('.').filter((x) => x.endsWith('.html'))) {
    const s = read(f);
    const m = s.match(/<body[^>]*>\s*<a class="skip-link" href="#([\w-]+)">ข้ามไปเนื้อหา<\/a>/);
    assert.ok(m, `${f}: ไม่มีลิงก์ข้ามไปเนื้อหา`);
    const target = s.match(new RegExp(`<[a-z]+\\b[^>]*\\bid="${m[1]}"[^>]*>`));
    assert.ok(target && /tabindex="-1"/.test(target[0]), `${f}: #${m[1]} ต้องมีและรับโฟกัสได้`);
  }
});

test('หน้าแรกไม่โหลดชุดคำนวณในเส้นทางแรก แต่โหลดเมื่อผู้ใช้เริ่มใช้งาน หรือหลังหน้าเสร็จ', async () => {
  const html = read('index.html');
  assert.ok(!/<script[^>]*src="lib\/calc\/browser\.js/.test(html));
  assert.match(html, /<script src="calc-loader\.js/);
  const on = {}; const timers = []; let imports = 0;
  const window = {};
  vm.runInNewContext(read('calc-loader.js').replace(/\bimport\(/g, 'load('), {
    window, load: () => { imports += 1; return Promise.resolve(); },
    addEventListener: (type, fn) => { on[type] = fn; }, setTimeout: (fn, ms) => timers.push([fn, ms]),
    location: { search: '' },
  });
  assert.equal(imports, 0);
  on.pointerdown();
  on.keydown();
  await window.loadCalc();
  assert.equal(imports, 1);
  on.load();
  assert.equal(timers.length, 1);
});

test('ใบผลดวงและการบันทึกคำถามรอชุดคำนวณก่อนคำนวณ', () => {
  assert.match(read('fortune-slip.js'), /async function openSlip\(h\) \{\s*await window\.loadCalc\?\.\(\);/);
  const c = read('checkout.js');
  assert.ok(c.indexOf('await window.loadCalc?.()') > -1 && c.indexOf('await window.loadCalc?.()') < c.indexOf('window.MohdooCalc.askScore'));
});
