// สำรับไพ่ทาโรต์: id ไพ่ · สำรับที่พร้อมใช้ · จำสำรับที่ลูกค้าเลือก (tarot-decks.js)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadTarot } from '../tools/tarot-vm.mjs';

const T = loadTarot(fs.readFileSync('assets/decks/manifest.js', 'utf8'));
const fn = (n) => T.get(n);
const memStore = (init = {}) => { const m = { ...init }; return { getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); } }; };
const ids = T.FULL_DECK.map((c) => T.cardId(c));
const majors = ids.filter((i) => i.startsWith('major-'));
const find = (en) => T.FULL_DECK.find((c) => c.en === en);

test('cardId covers all 78 cards uniquely', () => {
  assert.equal(ids.length, 78);
  assert.equal(new Set(ids).size, 78);
  assert.equal(T.cardId(T.MAJOR_ARCANA[0]), 'major-00');
  assert.equal(T.cardId(T.MAJOR_ARCANA[21]), 'major-21');
  assert.equal(T.cardId(find('Ace of Cups')), 'cups-01');
  assert.equal(T.cardId(find('Ten of Swords')), 'swords-10');
  assert.equal(T.cardId(find('Queen of Wands')), 'wands-queen');
  assert.equal(T.cardId(find('Page of Pentacles')), 'pentacles-page');
});

test('availableDecks returns [] for empty manifest', () => {
  assert.equal(fn('availableDecks')('major', {}).length, 0);
  assert.equal(fn('chooseDeck')('full', memStore(), {}), null);
});

test('deckReady needs 22 majors for major mode and 78 for full', () => {
  const ready = fn('deckReady');
  assert.equal(ready('classic', 'major', { classic: { ratio: 1.5, cards: majors } }), true);
  assert.equal(ready('classic', 'full', { classic: { ratio: 1.5, cards: majors } }), false);
  assert.equal(ready('classic', 'full', { classic: { ratio: 1.5, cards: ids } }), true);
  assert.equal(ready('classic', 'major', { classic: { ratio: 1.5, cards: ids } }), true);
  assert.equal(ready('classic', 'major', { classic: { ratio: 1.5, cards: majors.slice(1) } }), false);
  assert.equal(ready('classic', 'full', { classic: { ratio: 1.5, cards: majors.slice(1) } }), false);
});

test('chooseDeck prefers saved, then theme, then first ready', () => {
  const choose = fn('chooseDeck');
  const all = { amethyst: { ratio: 1.5, cards: ids }, classic: { ratio: 1.7, cards: ids } };
  assert.equal(choose('full', memStore({ mohdooDeck: 'classic' }), all).id, 'classic');
  assert.equal(choose('full', memStore(), all).id, 'amethyst');
  assert.equal(choose('full', memStore(), { classic: { ratio: 1.7, cards: ids } }).id, 'classic');
});

test('chooseDeck falls back when saved deck unavailable in mode', () => {
  const m = { doodles: { ratio: 1.5, cards: majors }, amethyst: { ratio: 1.5, cards: ids } };
  assert.equal(fn('chooseDeck')('full', memStore({ mohdooDeck: 'doodles' }), m).id, 'amethyst');
  assert.equal(fn('chooseDeck')('major', memStore({ mohdooDeck: 'doodles' }), m).id, 'doodles');
});

test('chooseDeck tolerates throwing storage', () => {
  const bad = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };
  assert.equal(fn('chooseDeck')('full', bad, { amethyst: { ratio: 1.5, cards: ids } }).id, 'amethyst');
  assert.doesNotThrow(() => fn('saveDeck')('doodles', bad));
  const s = memStore();
  fn('saveDeck')('doodles', s);
  assert.equal(s.getItem('mohdooDeck'), 'doodles');
});

test('cardImageUrl and deckRatio', () => {
  assert.equal(fn('cardImageUrl')('classic', find('The Sun'), {}), '/assets/decks/classic/major-19.jpg');
  assert.equal(fn('deckRatio')('classic', { classic: { ratio: 1.72, cards: [] } }), 1.72);
  assert.equal(fn('deckRatio')('doodles', {}), 1.5);
});

test('TAROT_DECKS: 6 decks in display order, names, no overlay labels (names are in the art)', () => {
  const d = fn('TAROT_DECKS');
  assert.deepEqual(JSON.parse(JSON.stringify(d.map((x) => [x.id, x.name, x.label]))), [
    ['amethyst', 'อเมทิสต์ อาร์คานา', false], ['classic', 'ทาโรต์คลาสสิก', false], ['picnic', 'ปิกนิกใต้แสงจันทร์', false],
    ['doodles', 'ดูเดิลสดใส', false], ['whiskers', 'แมวจันทรา', false], ['love', 'ทาโรต์ความรัก', false]]);
  assert.equal(fn('chooseDeck')('full', memStore(), Object.fromEntries(d.map((x) => [x.id, { ratio: 1.5, cards: ids }]))).id, 'amethyst');
});

// ---------- หน้า tarot ใช้โมดูลสำรับ ----------
const html = fs.readFileSync('tarot.html', 'utf8');
const js = fs.readFileSync('tarot.js', 'utf8');

test('tarot.html loads manifest and deck module before tarot.js', () => {
  const at = (f) => html.indexOf(`src="${f}`);
  assert.ok(at('tarot-data.js') > -1 && at('tarot-data.js') < at('assets/decks/manifest.js'));
  assert.ok(at('assets/decks/manifest.js') < at('tarot-decks.js'));
  assert.ok(at('tarot-decks.js') > -1 && at('tarot-decks.js') < at('tarot.js'));
});

test('tarot.js records deck in history', () => {
  assert.match(js, /deck: state\.deck/);
});

test('no inline image error handler (CSP)', () => {
  assert.ok(!/onerror\s*=/.test(js));
  assert.match(js, /addEventListener\('error'/);
});

// ---------- ตัวเลือกสำรับ ----------
test('tarot.html: deck gallery comes before the seer table', () => {
  const step = (id) => html.slice(html.indexOf(`id="${id}"`), html.indexOf('</section>', html.indexOf(`id="${id}"`)));
  assert.match(step('stepDeck'), /id="deckGallery"/);
  assert.match(step('stepDeck'), /id="toTableBtn"/);
  assert.match(step('stepDraw'), /id="seerSay"/);
  assert.ok(html.indexOf('id="stepDeck"') < html.indexOf('id="stepDraw"'));
});

test('deck names are translatable', () => {
  const dict = JSON.parse(fs.readFileSync('i18n/dict.json', 'utf8'));
  for (const k of ['อเมทิสต์ อาร์คานา', 'ทาโรต์คลาสสิก', 'ปิกนิกใต้แสงจันทร์', 'ดูเดิลสดใส', 'แมวจันทรา', 'ทาโรต์ความรัก', 'เลือกสำรับไพ่']) {
    assert.ok(Array.isArray(dict[k]) && dict[k][0] && dict[k][1], k);
  }
});

// ---------- แก้จากการตรวจทั้ง branch ----------
test('empty deck gallery takes no space ([hidden] beats display:grid)', () => {
  assert.match(fs.readFileSync('tarot.css', 'utf8'), /\.deck-gallery\[hidden\]\s*\{\s*display:\s*none/);
});

test('card image URL carries the deck version so replaced art is not served stale', () => {
  assert.equal(fn('cardImageUrl')('classic', find('The Sun'), { classic: { ratio: 1.7, v: 'abc12345', cards: [] } }), '/assets/decks/classic/major-19.jpg?v=abc12345');
});

// ---------- คีย์บอร์ดและการสลับโหมด ----------
test('nextDeckId moves with arrow/Home/End keys and wraps', () => {
  const next = fn('nextDeckId');
  const ids = ['amethyst', 'doodles', 'classic'];
  assert.equal(next(ids, 'amethyst', 'ArrowRight'), 'doodles');
  assert.equal(next(ids, 'classic', 'ArrowDown'), 'amethyst');
  assert.equal(next(ids, 'amethyst', 'ArrowLeft'), 'classic');
  assert.equal(next(ids, 'doodles', 'ArrowUp'), 'amethyst');
  assert.equal(next(ids, 'doodles', 'Home'), 'amethyst');
  assert.equal(next(ids, 'amethyst', 'End'), 'classic');
  assert.equal(next(ids, 'amethyst', 'Enter'), null);
});

test('picker keeps keyboard focus: roving tabindex, arrow keys, no rebuild on pick', () => {
  const js2 = fs.readFileSync('tarot.js', 'utf8');
  assert.match(js2, /addEventListener\('keydown'/);
  assert.match(js2, /nextDeckId\(/);
  assert.match(js2, /tabindex/);
  assert.match(js2, /\.focus\(\)/);
});

test('switching 78/22 mode re-chooses the deck so a saved deck comes back', () => {
  const js2 = fs.readFileSync('tarot.js', 'utf8');
  const listener = js2.slice(js2.indexOf("document.querySelectorAll('input[name=\"deck\"]')"));
  assert.ok(!/deckReady\(state\.deck\.id/.test(listener.slice(0, 300)), 'mode change must not keep a still-ready deck over the saved one');
});

test('every deck has its own card back style', () => {
  const css = fs.readFileSync('tarot.css', 'utf8');
  for (const d of fn('TAROT_DECKS')) assert.match(css, new RegExp(`\\.face\\.back\\.back-${d.id}\\b`), d.id);
});
