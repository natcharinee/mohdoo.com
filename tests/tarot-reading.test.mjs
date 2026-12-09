// การอ่านไพ่ตามหลักทาโรต์ (tarot-reading.js): ตำแหน่ง · ธาตุ · เลข · ไพ่บุคคล · ไพ่แก่นเรื่อง
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadTarot } from '../tools/tarot-vm.mjs';

const T = loadTarot();
const read = T.get('readTarot');
const SPREADS = T.get('SPREADS');
const three = SPREADS.find((s) => s.id === 'three');
const one = SPREADS.find((s) => s.id === 'one');
const c = (en, reversed = false) => ({ card: T.FULL_DECK.find((x) => x.en === en), reversed });
const titles = (r) => r.summary.map((s) => s.title);

test('each card reading is framed by its position and orientation', () => {
  const r = read(three, [c('The Sun'), c('Five of Cups', true), c('Ace of Pentacles')]);
  assert.equal(r.cards.length, 3);
  assert.deepEqual(JSON.parse(JSON.stringify(r.cards.map((x) => x.pos))), [...three.positions]);
  assert.match(r.cards[0].text, /^ตอนนี้เรื่องของคุณอยู่ในพลังที่ดี/);
  assert.match(r.cards[1].text, /^ช่วงถัดไปมีเรื่องที่ต้องระวัง/);
  assert.ok(r.cards[1].text.includes(c('Five of Cups').card.rev));
  assert.ok(r.cards[0].text.includes('ไพ่ชุดใหญ่'));
});

test('question is echoed in the overall summary', () => {
  const r = read(one, [c('The Star')], 'งานใหม่จะดีไหม');
  assert.match(r.summary[0].text, /งานใหม่จะดีไหม/);
  assert.equal(r.summary.at(-1).title, 'คำแนะนำจากแม่หมอ');
});

test('elemental dignities: fire→air friendly, fire→water contrary', () => {
  const friendly = read(three, [c('Two of Wands'), c('Three of Swords'), c('Four of Wands')]);
  assert.match(friendly.summary.find((s) => s.title === 'การไหลของธาตุ').text, /ส่งเสริมกัน/);
  const clash = read(three, [c('Two of Wands'), c('Three of Cups'), c('Four of Wands')]);
  assert.match(clash.summary.find((s) => s.title === 'การไหลของธาตุ').text, /ขัดกัน/);
});

test('repeated numbers and several court cards are called out', () => {
  const r = read(three, [c('Five of Wands'), c('Five of Swords'), c('Queen of Cups')]);
  assert.match(r.summary.find((s) => s.title === 'เลขที่ซ้ำกัน').text, /เลข 5/);
  const courts = read(three, [c('King of Wands'), c('Queen of Cups'), c('Page of Swords')]);
  assert.ok(titles(courts).includes('คนที่เกี่ยวข้อง'));
  assert.match(courts.cards[0].text, /ไพ่บุคคล/);
});

test('quintessence reduces the sum of card numbers to a major arcana', () => {
  // The Sun (19) + Ten of Cups (10) + Nine of Swords (9) = 38 → 3+8 = 11 Justice
  const r = read(three, [c('The Sun'), c('Ten of Cups'), c('Nine of Swords')]);
  assert.match(r.summary.find((s) => s.title === 'ไพ่แก่นของเรื่อง').text, /Justice/);
  // courts only → no quintessence
  const none = read(three, [c('King of Wands'), c('Queen of Cups'), c('Page of Swords')]);
  assert.ok(!titles(none).includes('ไพ่แก่นของเรื่อง'));
});

test('every card in the deck reads without throwing in every position', () => {
  for (const sp of SPREADS) {
    for (let i = 0; i + sp.positions.length <= T.FULL_DECK.length; i += sp.positions.length) {
      const drawn = T.FULL_DECK.slice(i, i + sp.positions.length).map((card, k) => ({ card, reversed: k % 2 === 1 }));
      const r = read(sp, drawn, '');
      assert.equal(r.cards.length, sp.positions.length);
      assert.ok(r.summary.length >= 2);
    }
  }
});

test('topicOf guesses the topic from the typed question', () => {
  const topicOf = T.get('topicOf');
  assert.equal(topicOf('แฟนเก่าจะกลับมาไหม'), 'ความรัก');
  assert.equal(topicOf('งานใหม่ปีหน้าจะไปได้ดีไหม'), 'การงาน');
  assert.equal(topicOf('ช่วงนี้จะมีโชคลาภไหม'), 'การเงิน');
  assert.equal(topicOf('สุขภาพแม่จะดีขึ้นไหม'), 'สุขภาพ');
  assert.equal(topicOf(''), 'ภาพรวม');
  assert.equal(topicOf('ปีนี้ดวงเป็นอย่างไร'), 'ภาพรวม');
});

test('readTarot names the chosen topic when there is no typed question', () => {
  const r = read(one, [c('The Lovers')], '', 'ความรัก');
  assert.match(r.summary[0].text, /^สำหรับเรื่องความรัก/);
  assert.doesNotMatch(read(one, [c('The Lovers')], '', 'ภาพรวม').summary[0].text, /สำหรับเรื่อง/);
});

test('ทุกรูปแบบการเปิดไพ่มีคำนำตามตำแหน่งครบ · ดวงความรัก/ดวงการงานล็อกเรื่องไว้', () => {
  const lens = T.get('POSITION_LENS');
  for (const sp of SPREADS) for (const pos of sp.positions) assert.ok(lens[pos], `${sp.id}: ${pos}`);
  assert.equal(SPREADS.find((x) => x.id === 'love').topic, 'ความรัก');
  assert.equal(SPREADS.find((x) => x.id === 'work').topic, 'การงาน');
  assert.equal(SPREADS.find((x) => x.id === 'work').positions.length, 3);
});

// ---------- คำตอบที่ชัดเจนต่อคำถามของลูกค้า ----------
const answer = T.get('answerTarot');

test('ตารางคะแนนไพ่ครบ 22 + 4×14 ใบ และอยู่ในช่วง -2..+2', () => {
  const MAJOR = T.get('MAJOR_SCORE');
  const MINOR = T.get('MINOR_SCORE');
  assert.equal(MAJOR.length, 22);
  for (const suit of ['Wands', 'Cups', 'Swords', 'Pentacles']) assert.equal(MINOR[suit].length, 14, suit);
  for (const x of [...MAJOR, ...Object.values(MINOR).flat()]) assert.ok(x >= -2 && x <= 2);
});

test('ถามแบบ ใช่/ไม่ใช่: ไพ่ดี → ตอบ "ได้" ชัด · ไพ่ร้าย → ตอบ "ไม่ได้" ไม่ก้ำกึ่ง', () => {
  const good = answer(three, [c('The Lovers'), c('Three of Cups'), c('Ten of Cups')], 'จะได้แต่งงานไหม');
  assert.equal(good.level, 'yes');
  assert.match(good.headline, /^ตอบว่า “ได้”/);
  const bad = answer(three, [c('Five of Cups'), c('The Tower'), c('Ten of Swords')], 'จะได้แต่งงานไหม');
  assert.equal(bad.level, 'no');
  assert.match(bad.headline, /^ตอบว่า “ไม่ได้”/);
});

test('ได้แต่มีเงื่อนไข / ตอนนี้ยังไม่ — ยังเป็นคำตอบที่ตัดสินแล้ว บอกเงื่อนไขหรือสิ่งที่ต้องทำ', () => {
  const cond = answer(three, [c('The Star'), c('Five of Cups'), c('Nine of Cups')], 'จะได้งานใหม่ไหม');
  assert.ok(['yes', 'yesIf'].includes(cond.level));
  const notNow = answer(three, [c('Two of Swords'), c('The Moon'), c('Four of Pentacles')], 'จะได้ขึ้นเงินเดือนไหม');
  assert.ok(['noNow', 'no'].includes(notNow.level));
  assert.match(notNow.headline, /ไม่ได้/);
  assert.ok(notNow.lines.some((l) => l.label === 'สิ่งที่ควรทำ'));
});

test('ไพ่ผลลัพธ์มีน้ำหนักมากสุด: ไพ่เดียวกัน สลับที่ไพ่ผลลัพธ์แล้วคำตอบเปลี่ยน', () => {
  const a = answer(three, [c('The Tower'), c('Five of Cups'), c('The Sun')], 'จะได้ไหม');
  const b = answer(three, [c('The Sun'), c('Five of Cups'), c('The Tower')], 'จะได้ไหม');
  assert.ok(['yes', 'yesIf'].includes(a.level));
  assert.ok(['no', 'noNow'].includes(b.level));
});

test('ไพ่กลับหัวกลับทิศ: ไพ่ดีกลับหัวไม่ใช่ไพ่ดีเต็มที่', () => {
  const up = answer(three, [c('The Sun'), c('The Sun'), c('The Sun')], 'ดีไหม');
  const rev = answer(three, [c('The Sun', true), c('The Sun', true), c('The Sun', true)], 'ดีไหม');
  assert.equal(up.level, 'yes');
  assert.notEqual(rev.level, 'yes');
});

test('ชนิดคำถาม: ควร/ดีไหม · เมื่อไหร่ · ทำไม · อย่างไร', () => {
  const d = [c('The Chariot'), c('Six of Cups'), c('The World')];
  assert.match(answer(three, d, 'ลาออกดีไหม').headline, /“ควร”/);
  const when = answer(three, d, 'จะแต่งงานเมื่อไหร่');
  assert.equal(when.kind, 'when');
  assert.match(when.headline, /ราว 3–6 เดือน/); // ไพ่ผลลัพธ์เป็นไพ่ชุดใหญ่
  assert.equal(answer(three, d, 'ทำไมเขาไม่ตอบแชท').kind, 'why');
  assert.match(answer(three, d, 'ปีนี้ดวงเป็นอย่างไร').headline, /ภาพรวม/);
  assert.ok(answer(three, d, 'ปีนี้ดวงเป็นอย่างไร').lines.some((l) => l.label === 'ช่วงเวลาโดยประมาณ'));
});

test('คำถามสุขภาพ: ไม่ฟันธงใช่/ไม่ใช่ และเตือนให้ปรึกษาแพทย์', () => {
  const r = answer(three, [c('Death'), c('The Tower'), c('Ten of Swords')], 'ผ่าตัดครั้งนี้จะหายไหม');
  assert.equal(r.sensitive, true);
  assert.doesNotMatch(r.headline, /ตอบว่า “/);
  assert.ok(r.lines.some((l) => l.label === 'ข้อควรทราบ' && /แพทย์/.test(l.text)));
  assert.ok(!r.lines.some((l) => l.label === 'ช่วงเวลาโดยประมาณ'));
});

test('ทุกการจั่วที่เป็นไปได้ต้องได้คำตอบที่ตัดสินแล้วเสมอ (ไม่มีกลาง ๆ ไม่มีข้อความว่าง)', () => {
  const deck = T.FULL_DECK;
  for (let i = 0; i + 3 <= deck.length; i += 1) {
    for (const rev of [[false, false, false], [true, false, true], [true, true, true]]) {
      const d = deck.slice(i, i + 3).map((card, k) => ({ card, reversed: rev[k] }));
      const r = answer(three, d, 'จะสำเร็จไหม');
      assert.ok(['yes', 'yesIf', 'noNow', 'no'].includes(r.level));
      assert.ok(r.headline.length > 10 && r.lines.length >= 3);
      assert.ok(r.score >= 2 && r.score <= 5);
    }
  }
});

test('readTarot ส่งคำตอบมาด้วย และ "ภาพรวมพลังงาน" ไม่ขัดกับคำตอบ', () => {
  const r = read(three, [c('The Tower'), c('Five of Cups'), c('Ten of Swords')], 'จะได้ไหม');
  assert.equal(r.answer.level, 'no');
  assert.match(r.summary[0].text, /ช้าลงและฟังใจตัวเอง/); // ระดับ "ไม่" ใช้ข้อความภาพรวมที่ตรงกัน
});

// ---------- คำตอบ + สรุปรวมจุดเดียว · ถามหลายข้อ ----------
test('ถามหลายข้อในประโยคเดียว: ตอบทีละข้อ ด้วยคำตอบที่ตรงกับแต่ละข้อ', () => {
  const split = T.get('splitQuestions');
  assert.deepEqual(JSON.parse(JSON.stringify(split('ความรักตอนนี้ของฉัน จะอยู่ยาวไหม มีโอกาสแต่งงานไหม'))), ['ความรักตอนนี้ของฉัน จะอยู่ยาวไหม', 'มีโอกาสแต่งงานไหม']);
  assert.equal(split('จะได้แต่งงานไหม').length, 1);
  const r = answer(three, [c('The Lovers'), c('The Chariot'), c('The Sun')], 'ความรักตอนนี้ของฉัน จะอยู่ยาวไหม มีโอกาสแต่งงานไหม');
  assert.equal(r.parts.length, 2);
  assert.match(r.parts[0].verdict, /^อยู่ยาว/);
  assert.match(r.parts[1].verdict, /^มีโอกาส/);
  assert.equal(r.level, 'yes');
  // ไพ่ร้าย: คำตอบฝั่ง "ไม่" ของแต่ละข้อ
  const bad = answer(three, [c('Five of Cups'), c('The Tower'), c('Ten of Swords')], 'จะอยู่ยาวไหม มีโอกาสแต่งงานไหม');
  assert.equal(bad.parts[0].verdict, 'อยู่ไม่ยาว');
  assert.equal(bad.parts[1].verdict, 'โอกาสน้อย');
});

test('ข้อเดียว: มี verdict (คำตอบสั้น) และ note (เหตุผลสั้น) แยกกัน อ่านง่าย', () => {
  const r = answer(three, [c('The Lovers'), c('The Chariot'), c('The Sun')], 'จะได้แต่งงานไหม');
  assert.equal(r.verdict, 'ได้');
  assert.equal(r.parts.length, 0);
  const cond = answer(three, [c('The Star'), c('Five of Cups'), c('Nine of Cups')], 'จะได้งานใหม่ไหม');
  if (cond.level === 'yesIf') { assert.match(cond.verdict, /^ได้ แต่มีเงื่อนไข$/); assert.match(cond.note, /^ต้องระวังเรื่อง/); }
  const no = answer(three, [c('The Tower'), c('Five of Cups'), c('Ten of Swords')], 'จะได้ไหม');
  assert.equal(no.verdict, 'ไม่ได้');
});

test('readTarot: notes = ข้อสังเกตจากไพ่ ไม่ซ้ำกับคำตอบ (ตัดภาพรวมพลังงาน/คำแนะนำออก)', () => {
  const r = read(three, [c('The Lovers'), c('The Chariot'), c('The Sun')], 'จะได้แต่งงานไหม');
  const titles = r.notes.map((n) => n.title);
  assert.ok(!titles.includes('ภาพรวมพลังงาน'));
  assert.ok(!titles.includes('คำแนะนำจากแม่หมอ'));
  assert.ok(r.summary.length > r.notes.length); // summary เดิมยังอยู่ครบ (ใช้เก็บประวัติ)
});
