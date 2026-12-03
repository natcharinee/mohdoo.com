// โหลดข้อมูลไพ่ (tarot-data.js) + การอ่านไพ่ (tarot-reading.js) + โมดูลสำรับ (tarot-decks.js) ซึ่งเป็นสคริปต์ฝั่งเบราว์เซอร์ มาใช้ใน Node (สคริปต์และเทสต์)
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

export function loadTarot(manifestCode = 'const DECK_MANIFEST = {};') {
  const ctx = vm.createContext({ console });
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'tarot-data.js'), 'utf8'), ctx, { filename: 'tarot-data.js' });
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'tarot-reading.js'), 'utf8'), ctx, { filename: 'tarot-reading.js' });
  vm.runInContext(manifestCode, ctx, { filename: 'manifest.js' });
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'tarot-decks.js'), 'utf8'), ctx, { filename: 'tarot-decks.js' });
  const get = (name) => vm.runInContext(name, ctx);
  return { get, FULL_DECK: get('FULL_DECK'), MAJOR_ARCANA: get('MAJOR_ARCANA'), cardId: get('cardId'), TAROT_DECKS: get('TAROT_DECKS') };
}
