// สร้าง icons-data.js จาก lucide-static (dev dependency) เฉพาะไอคอนที่ใช้ → หน้าเว็บไม่ต้องโหลดทั้งชุด
// รัน: npm run build:icons · ตารางอีโมจิ→ไอคอนอยู่ที่ tools/icon-map.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ICON_MAP } from './icon-map.mjs';
import { FLAGS } from './gen-flags.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

export function buildIcons() {
  // ค่าในตาราง: ชื่อไอคอน Lucide (string) หรือ { raw: 'ส่วนใน <svg> วาดเอง' } สำหรับไอคอนที่ Lucide ไม่มี
  const label = (v, e) => (typeof v === 'string' ? v : `custom-${[...e][0].codePointAt(0).toString(16)}`);
  const names = [...new Set(Object.entries(ICON_MAP).filter(([, v]) => typeof v === 'string').map(([, v]) => v))].sort();
  const svg = {};
  for (const [e, v] of Object.entries(ICON_MAP)) if (typeof v !== 'string') svg[label(v, e)] = v.raw;
  for (const n of names) {
    const f = path.join(ROOT, 'node_modules/lucide-static/icons', `${n}.svg`);
    if (!fs.existsSync(f)) throw new Error(`ไม่พบไอคอน Lucide: ${n}`);
    const m = fs.readFileSync(f, 'utf8').match(/<svg[^>]*>([\s\S]*?)<\/svg>/);
    svg[n] = m[1].replace(/\s*\n\s*/g, '').trim();
  }
  const emoji = Object.fromEntries(Object.entries(ICON_MAP).map(([e, v]) => [e.replace(/[\uFE0E\uFE0F]/g, ''), label(v, e)]));
  return `// สร้างอัตโนมัติจาก tools/gen-icons.mjs (npm run build:icons) — ไอคอนเส้นจาก Lucide (ISC license) · อย่าแก้ตรงนี้\n`
    + `window.MOHDOO_ICONS = ${JSON.stringify({ svg, emoji, flags: FLAGS })};\n`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = buildIcons();
  fs.writeFileSync(path.join(ROOT, 'icons-data.js'), out);
  console.log(`icons-data.js: ${(out.length / 1024).toFixed(1)} KB`);
}
