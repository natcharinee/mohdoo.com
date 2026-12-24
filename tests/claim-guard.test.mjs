// การ์ดสถานที่ไม่อ้างผลลัพธ์ · ไม่ทำนายหวย/พนัน · คำโฆษณาเป็นคำกลาง
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const dict = JSON.parse(read('i18n/dict.json'));
const translated = (th) => assert.ok(dict[th]?.[0] && dict[th]?.[1], `ไม่มีคำแปลของ: ${th}`);
const guard = () => {
  const src = read('common.js').match(/^const GAMBLING_RE = [\s\S]*?^const isGambling = .*$/m);
  assert.ok(src, 'ไม่พบ isGambling ใน common.js');
  return vm.runInNewContext(`${src[0]}\n({ isGambling, GAMBLING_MSG })`);
};

test('จับคำถามหวย/พนันได้ทั้งไทย อังกฤษ จีน และไม่จับคำถามปกติ', () => {
  const { isGambling, GAMBLING_MSG } = guard();
  for (const q of ['งวดนี้จะถูกหวยไหม', 'ขอเลขเด็ดหน่อย', 'ซื้อลอตเตอรี่เลขอะไรดี', 'สลากกินแบ่งงวดหน้า', 'แทงบอลคืนนี้ได้ไหม', 'เล่นพนันจะรวยไหม', 'จะถูกรางวัลไหม', 'Will I win the lottery?', 'Should I bet tonight?', '我买彩票会中吗']) assert.ok(isGambling(q), q);
  for (const q of ['งานใหม่จะดีไหม', 'พนักงานใหม่จะเข้ากับทีมได้ไหม', 'เบอร์ลงท้าย 789 ดีไหม', 'ความรักจะดีขึ้นไหม', 'Is this better for me?', '', undefined]) assert.ok(!isGambling(q), String(q));
  translated(GAMBLING_MSG);
});

test('ทุกช่องที่ถามแม่หมอ/หมอดู ตรวจคำถามหวยก่อน และโมเดลถูกสั่งไม่ให้ทำนาย', () => {
  for (const f of ['checkout.js', 'tarot.js', 'siamsi.js', 'ai.js']) assert.match(read(f), /isGambling\(/, f);
  for (const f of ['api/chat.js', 'api/slip.js']) assert.match(read(f), /ห้ามทำนายหรือให้เลขเรื่องหวย สลาก และการพนัน/, f);
});

test('การ์ดสถานที่ทำพิธีไม่แสดงข้อความหรือป้ายเรื่องผลลัพธ์', () => {
  const mk = read('mongkol.js');
  const cards = mk.match(/^function placesHTML\(\)[\s\S]*?^}/m)[0];
  assert.doesNotMatch(cards, /p\.good|beliefOf/);
  // หน้ารายละเอียด: บอกเรื่องที่ผู้ศรัทธานิยมไปขอได้ แต่ต้องมีข้อความไม่รับประกันผลกำกับ
  assert.match(mk, /ผู้ศรัทธานิยมมาเรื่อง[\s\S]*?\$\{BELIEF_NOTE\}/);
  assert.doesNotMatch(read('checkout.js'), /p\.good/);
  const src = read('mongkol.js').match(/^const NEUTRAL_WISHES = .*$/m);
  assert.ok(src, 'ไม่พบ NEUTRAL_WISHES');
  assert.deepEqual([...vm.runInNewContext(`${src[0]} NEUTRAL_WISHES`)], ['chong', 'relic', 'naga', 'charity']);
});

test('คำโฆษณาไม่ใช้ เสริมดวง/นำโชค/ศักดิ์สิทธิ์ ใน 3 จุดที่แก้', () => {
  assert.doesNotMatch(read('categories-data.js'), /เสริมการงาน การเงิน|ไพ่ศักดิ์สิทธิ์/);
  assert.doesNotMatch(read('welcome-gift.js'), /เลขนำโชค/);
});

test('วงล้อของขวัญและฮวงจุ้ยออฟฟิศไม่ใช้คำว่า เสริม', () => {
  assert.doesNotMatch(read('welcome-gift.js'), /เสริม/);
  assert.doesNotMatch(read('categories-data.js').match(/ฮวงจุ้ยออฟฟิศ.*$/m)[0], /เสริม/);
  for (const t of ['สีประจำการงาน การเงิน ความรัก จากวันเกิดของคุณ', 'สีการงาน', 'สีการเงิน', 'สีความรัก', 'สีสุขภาพ', 'จัดโต๊ะทำงานและพื้นที่ให้เหมาะกับการทำงาน']) translated(t);
});
