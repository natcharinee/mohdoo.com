// คัดลอกธงชาติ SVG (flag-icons · MIT) เฉพาะประเทศที่ใช้ → assets/flags/xx.svg · รัน: npm run build:flags
// เพิ่มประเทศ: ใส่รหัส ISO ใน FLAGS แล้วรันใหม่ (icons.js แทนอีโมจิธง 🇹🇭 ด้วยรูปธงจากโฟลเดอร์นี้)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
export const FLAGS = ['arab', 'au', 'cn', 'eu', 'gb', 'hk', 'id', 'in', 'ir', 'jp', 'kh', 'kr', 'la', 'mg', 'mm', 'my', 'ph', 'sg', 'th', 'tr', 'tw', 'us', 'vn'];

export function flagFiles() {
  return Object.fromEntries(FLAGS.map((c) => {
    const f = path.join(ROOT, 'node_modules/flag-icons/flags/4x3', `${c}.svg`);
    if (!fs.existsSync(f)) throw new Error(`ไม่พบธง ${c}`);
    return [`assets/flags/${c}.svg`, fs.readFileSync(f, 'utf8')];
  }));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  fs.mkdirSync(path.join(ROOT, 'assets/flags'), { recursive: true });
  for (const [rel, body] of Object.entries(flagFiles())) fs.writeFileSync(path.join(ROOT, rel), body);
  console.log(`assets/flags: ${FLAGS.length} ธง`);
}
