// สคริปต์นำภาพสำรับเข้าเว็บ (tools/import-deck.mjs) · ใช้ตัวย่อภาพปลอม จึงรันบน CI (Linux) ได้โดยไม่ต้องมี sips
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { importDeck, resizeArgs } from '../tools/import-deck.mjs';
import { loadTarot } from '../tools/tarot-vm.mjs';

const { FULL_DECK, cardId } = loadTarot();
const MAJORS = FULL_DECK.filter((c) => c.suit === 'Major').map(cardId);
const resize = async (from, to) => fs.copyFileSync(from, to);
const readSize = async () => ({ w: 2, h: 3 });

function setup(files, manifest = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'deck-'));
  const src = path.join(dir, 'src'); const out = path.join(dir, 'out'); fs.mkdirSync(src);
  files.forEach((f) => fs.writeFileSync(path.join(src, f), 'x'));
  const m = path.join(dir, 'manifest.js');
  fs.writeFileSync(m, `const DECK_MANIFEST = ${JSON.stringify(manifest)};\n`);
  return { src, out, manifest: m };
}
const readManifest = (f) => JSON.parse(/const DECK_MANIFEST = ([\s\S]*);\s*$/.exec(fs.readFileSync(f, 'utf8'))[1]);

test('imports only valid card ids and reports missing', async () => {
  const s = setup(['major-00.png', 'major-01.jpg', 'notes.txt']);
  const r = await importDeck({ deckId: 'classic', ...s, resize, readSize });
  assert.deepEqual([...r.imported].sort(), ['major-00', 'major-01']);
  assert.equal(r.missing.length, 76);
  assert.equal(r.majorsReady, false);
  assert.deepEqual(r.skipped, ['notes.txt']);
  assert.ok(fs.existsSync(path.join(s.out, 'major-00.jpg')));
});

test('writes manifest keeping other decks', async () => {
  const s = setup(['major-00.png', 'major-01.png'], { amethyst: { ratio: 1.5, cards: ['major-00'] } });
  await importDeck({ deckId: 'classic', ...s, resize, readSize });
  const m = readManifest(s.manifest);
  assert.deepEqual(m.amethyst, { ratio: 1.5, cards: ['major-00'] });
  assert.deepEqual(m.classic.cards, ['major-00', 'major-01']);
  assert.equal(m.classic.ratio, 1.5);
});

test('majorsReady when all 22 majors present', async () => {
  const s = setup(MAJORS.map((id) => `${id}.png`));
  const r = await importDeck({ deckId: 'doodles', ...s, resize, readSize });
  assert.equal(r.majorsReady, true);
  assert.equal(r.fullReady, false);
});

test('rejects unknown deck id', async () => {
  const s = setup(['major-00.png']);
  await assert.rejects(importDeck({ deckId: 'cats', ...s, resize, readSize }), /cats/);
});

test('manifest records a content version that changes when art changes', async () => {
  const s = setup(['major-00.png']);
  await importDeck({ deckId: 'classic', ...s, resize, readSize });
  const v1 = readManifest(s.manifest).classic.v;
  assert.match(v1, /^[0-9a-f]{8}$/);
  fs.writeFileSync(path.join(s.src, 'major-00.png'), 'changed');
  await importDeck({ deckId: 'classic', ...s, resize, readSize });
  assert.notEqual(readManifest(s.manifest).classic.v, v1);
});

test('warns about duplicate card ids and art narrower than 300px', async () => {
  const s = setup(['major-00.png', 'major-00.jpg', 'major-01.png']);
  const sizes = async (f) => (f.includes(`${path.sep}src${path.sep}`) ? (f.endsWith('major-01.png') ? { w: 250, h: 375 } : { w: 1024, h: 1536 }) : { w: 2, h: 3 });
  const r = await importDeck({ deckId: 'amethyst', ...s, resize, readSize: sizes });
  assert.deepEqual(r.duplicates, ['major-00']);
  assert.deepEqual(r.small, ['major-01']);
});

test('reads folder-style sources (major/19-the-sun.png, cups/13-queen-of-cups.png)', async () => {
  const s = setup([]);
  for (const f of ['major/19-the-sun.png', 'cups/13-queen-of-cups.png', 'swords/01-ace-of-swords.png', 'wands/11-page-of-wands.png', 'major/notes.txt']) {
    fs.mkdirSync(path.join(s.src, path.dirname(f)), { recursive: true });
    fs.writeFileSync(path.join(s.src, f), 'x');
  }
  const r = await importDeck({ deckId: 'love', ...s, resize, readSize });
  assert.deepEqual([...r.imported].sort(), ['cups-queen', 'major-19', 'swords-01', 'wands-page']);
  assert.deepEqual(r.skipped, ['major/notes.txt']);
});

test('never upscales: only images wider than 480px are resampled', () => {
  assert.ok(!resizeArgs(341).includes('--resampleWidth'));
  assert.deepEqual(resizeArgs(958).slice(0, 2), ['--resampleWidth', '480']);
  assert.ok(resizeArgs(341).includes('jpeg'));
});
