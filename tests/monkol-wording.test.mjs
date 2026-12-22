// ข้อความขายวัตถุมงคล/บริการมงคล: ต้องตรงกับระบบชำระเงิน และไม่อ้างผลลัพธ์
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { DONATION } from '../api/_lib/catalog.js';

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const dict = JSON.parse(read('i18n/dict.json'));
const translated = (th) => assert.ok(dict[th]?.[0] && dict[th]?.[1], `ไม่มีคำแปลของ: ${th}`);

// คำเตือนใกล้ปุ่มจ่าย: ดึงฟังก์ชันจาก checkout.js มารันจริง
const beliefNote = () => {
  const src = read('checkout.js').match(/^const beliefNote = [\s\S]*?;$/m);
  assert.ok(src, 'ไม่พบ beliefNote ใน checkout.js');
  return vm.runInNewContext(`${src[0]} beliefNote`, { donates: (i) => !!i.donate });
};

test('บริการมงคลและวัตถุมงคลมีคำเตือนไม่รับประกันผลตอนจ่ายเงิน บริการดูดวงไม่มี', () => {
  const note = beliefNote();
  for (const item of [{ donate: true }, { shop: true }]) {
    const text = note(item);
    assert.match(text, /ไม่รับประกันผลลัพธ์/);
    translated(text);
  }
  assert.equal(note({}), '');
  assert.match(read('checkout.js'), /\$\{beliefNote\(item\)/, 'ต้องแสดงในหน้าสรุปรายการ');
});

test('หมายเหตุทำบุญบอกว่าต้องเลือกเงินทำบุญขั้นต่ำตามระบบจริง', () => {
  const ctx = {};
  vm.runInNewContext(`${read('services-data.js')}\nthis.all = SERVICES;`, ctx);
  const { note } = ctx.all.find((s) => s.id === 'merit');
  assert.ok(note.includes(`ขั้นต่ำ ${DONATION.min} บาท`), note);
  assert.doesNotMatch(note, /หากต้องการ/);
  translated(note);
});

test('คำอธิบายกำไลอเมทิสต์ไม่อ้างเรื่องความรัก โชคลาภ หรือสมาธิ', () => {
  const ctx = {};
  vm.runInNewContext(`${read('shop-data.js')}\nthis.items = SHOP_ITEMS;`, ctx);
  const { desc } = ctx.items.find((p) => p.id === 'amethyst');
  assert.doesNotMatch(desc, /ความรัก|โชค|ทรัพย์|สมาธิ/);
  translated(desc);
});
