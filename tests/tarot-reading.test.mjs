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
