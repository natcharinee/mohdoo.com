// ใส่เลขเวอร์ชันท้ายชื่อไฟล์ JS/CSS ในหน้า HTML (?v=<แฮชจากเนื้อไฟล์>) เพื่อให้เบราว์เซอร์แคชได้ยาว 1 ปี (vercel.json: เฉพาะ URL ที่มี ?v=)
// ไฟล์เปลี่ยน → แฮชเปลี่ยน → URL ใหม่ → ดึงใหม่ทันที · HTML ยังตรวจใหม่ทุกครั้ง (max-age=0) จึงไม่เกิดหน้าเก่าผสมสคริปต์ใหม่
// ไฟล์ที่โหลดทีหลังด้วยสคริปต์ (theme-light.css, i18n/en.js, i18n/zh.js) ส่งเลขเวอร์ชันผ่าน <meta name="asset-v"> ที่ theme.js / i18n.js อ่าน
// รัน: npm run build:assets (ทุกครั้งที่แก้ JS/CSS ก่อน commit · tests/assets.test.mjs จะเตือนถ้าลืม)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const LATE = ['theme-light.css', 'i18n/en.js', 'i18n/zh.js']; // โหลดด้วยสคริปต์ (ไม่ได้อยู่ใน HTML)

const hash = (rel) => crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex').slice(0, 10);
const exists = (rel) => fs.existsSync(path.join(ROOT, rel)) && fs.statSync(path.join(ROOT, rel)).isFile();
const isLocal = (u) => !/^([a-z]+:)?\/\//i.test(u) && !u.startsWith('data:');

export function stampHtml(html) {
  // 1) <script src> และ <link rel="stylesheet" href> ที่เป็นไฟล์ในโปรเจกต์
  let out = html.replace(/(<script\b[^>]*?\bsrc=")([^"?]+)(?:\?v=[0-9a-f]+)?(")/g, (m, a, u, c) => (isLocal(u) && exists(u.replace(/^\//, '')) ? `${a}${u}?v=${hash(u.replace(/^\//, ''))}${c}` : m));
  out = out.replace(/(<link\b[^>]*?\brel="stylesheet"[^>]*?\bhref=")([^"?]+)(?:\?v=[0-9a-f]+)?(")/g, (m, a, u, c) => (isLocal(u) && exists(u.replace(/^\//, '')) ? `${a}${u}?v=${hash(u.replace(/^\//, ''))}${c}` : m));
  // 2) เลขเวอร์ชันของไฟล์ที่โหลดทีหลัง (เฉพาะหน้าที่ใช้ theme.js / i18n.js)
  out = out.replace(/\n?[ \t]*<meta name="asset-v" content="[^"]*">/g, '');
  if (/src="\/?(theme|i18n)\.js/.test(out)) {
    const tag = `<meta name="asset-v" content="${LATE.filter(exists).map((f) => `${f}=${hash(f)}`).join(';')}">`;
    out = out.replace(/(<meta charset="[^"]*">)/i, `$1\n  ${tag}`);
  }
  return out;
}

export function htmlFiles() { return fs.readdirSync(ROOT).filter((f) => f.endsWith('.html')); }

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  let n = 0;
  for (const f of htmlFiles()) {
    const src = fs.readFileSync(path.join(ROOT, f), 'utf8');
    const next = stampHtml(src);
    if (next !== src) { fs.writeFileSync(path.join(ROOT, f), next); n += 1; }
  }
  console.log(`stamp-assets: อัปเดต ${n} หน้า`);
}
