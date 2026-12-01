// ===== นำภาพไพ่ของสำรับเข้าเว็บ =====
// ใช้: npm run import:deck -- <theme|retro|classic> [--src art/decks/<deck>] [--out assets/decks/<deck>] [--manifest assets/decks/manifest.js]
// · อ่านภาพต้นฉบับที่ตั้งชื่อตาม id ไพ่ (เช่น major-00.png, cups-03.jpg, wands-queen.webp) จาก art/decks/<deck>/ (ไม่เข้า git)
// · ย่อเป็น JPEG กว้าง 480px คุณภาพ 80 ด้วย sips ของ macOS ลง assets/decks/<deck>/
// · เขียนรายการภาพที่มีและสัดส่วนภาพ (สูง/กว้าง) ลง assets/decks/manifest.js แล้วสรุปว่าครบ 22 / 78 ใบหรือยัง
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { loadTarot } from './tarot-vm.mjs';

const run = promisify(execFile);
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const EXT = /\.(png|jpe?g|webp)$/i;
const HEADER = '// ===== รายการภาพไพ่ที่มีอยู่ของแต่ละสำรับ =====\n// สร้างโดย tools/import-deck.mjs — ห้ามแก้ด้วยมือ\n';

const sipsResize = (from, to) => run('sips', ['--resampleWidth', '480', '-s', 'format', 'jpeg', '-s', 'formatOptions', '80', from, '--out', to]);
async function sipsSize(file) {
  const { stdout } = await run('sips', ['-g', 'pixelHeight', '-g', 'pixelWidth', file]);
  const n = (k) => +new RegExp(`${k}: (\\d+)`).exec(stdout)[1];
  return { w: n('pixelWidth'), h: n('pixelHeight') };
}
const median = (a) => { const s = [...a].sort((x, y) => x - y); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

function readManifest(file) {
  if (!fs.existsSync(file)) return {};
  const m = /const DECK_MANIFEST = ([\s\S]*);\s*$/.exec(fs.readFileSync(file, 'utf8'));
  return m ? JSON.parse(m[1]) : {};
}

export async function importDeck({ deckId, src, out, manifest, resize = sipsResize, readSize = sipsSize }) {
  const { FULL_DECK, cardId, TAROT_DECKS } = loadTarot();
  if (!TAROT_DECKS.some((d) => d.id === deckId)) throw new Error(`ไม่รู้จักสำรับ "${deckId}" (มี ${TAROT_DECKS.map((d) => d.id).join(', ')})`);
  const all = FULL_DECK.map(cardId);
  const valid = new Set(all);
  fs.mkdirSync(out, { recursive: true });

  const imported = []; const skipped = []; const duplicates = []; const small = [];
  for (const f of fs.readdirSync(src).sort()) {
    const id = f.replace(EXT, '');
    if (!EXT.test(f) || !valid.has(id)) { skipped.push(f); continue; }
    // ไพ่ใบเดียวมีหลายไฟล์ (เช่น .png กับ .jpg) → ใช้ไฟล์ที่เรียงทีหลัง แต่เตือนให้เลือกเอง
    if (imported.includes(id)) { if (!duplicates.includes(id)) duplicates.push(id); } else imported.push(id);
    // ภาพเล็กกว่า 480px จะถูกขยายจนแตก → เตือน
    if ((await readSize(path.join(src, f))).w < 480 && !small.includes(id)) small.push(id);
    await resize(path.join(src, f), path.join(out, `${id}.jpg`));
  }

  const present = all.filter((id) => fs.existsSync(path.join(out, `${id}.jpg`)));
  const sizes = await Promise.all(present.map((id) => readSize(path.join(out, `${id}.jpg`))));
  const ratio = sizes.length ? Math.round(median(sizes.map((s) => s.h / s.w)) * 1000) / 1000 : 1.5;
  const m = readManifest(manifest);
  const hash = crypto.createHash('sha1');
  present.forEach((id) => hash.update(id).update(fs.readFileSync(path.join(out, `${id}.jpg`))));
  m[deckId] = { ratio, v: hash.digest('hex').slice(0, 8), cards: present };
  fs.writeFileSync(manifest, `${HEADER}const DECK_MANIFEST = ${JSON.stringify(m, null, 2)};\n`);

  const missing = all.filter((id) => !present.includes(id));
  return { imported, skipped, duplicates, small, missing, ratio, majorsReady: !missing.some((id) => id.startsWith('major-')), fullReady: missing.length === 0 };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [deckId, ...rest] = process.argv.slice(2);
  const opt = (k, d) => { const i = rest.indexOf(`--${k}`); return i >= 0 ? rest[i + 1] : d; };
  try {
    const r = await importDeck({
      deckId,
      src: opt('src', path.join(ROOT, 'art/decks', deckId || '')),
      out: opt('out', path.join(ROOT, 'assets/decks', deckId || '')),
      manifest: opt('manifest', path.join(ROOT, 'assets/decks/manifest.js')),
    });
    console.log(`สำรับ ${deckId}: นำเข้า ${r.imported.length} ใบ · สัดส่วน ${r.ratio}`);
    console.log(`ไพ่ชุดใหญ่ 22 ใบ: ${r.majorsReady ? 'ครบ' : 'ยังไม่ครบ'} · ครบ 78 ใบ: ${r.fullReady ? 'ครบ' : `ขาด ${r.missing.length} ใบ`}`);
    if (r.missing.length) console.log(`ใบที่ขาด: ${r.missing.join(' ')}`);
    if (r.skipped.length) console.log(`ข้ามไฟล์ (ชื่อไม่ตรงกับ id ไพ่): ${r.skipped.join(' ')}`);
    if (r.duplicates.length) console.log(`⚠ ไพ่ที่มีหลายไฟล์ (ใช้ไฟล์ที่เรียงทีหลัง ควรเหลือไฟล์เดียว): ${r.duplicates.join(' ')}`);
    if (r.small.length) console.log(`⚠ ภาพกว้างไม่ถึง 480px (จะดูแตก): ${r.small.join(' ')}`);
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
