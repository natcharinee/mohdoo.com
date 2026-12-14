// ใส่ <lastmod> ใน sitemap.xml จากวันที่ commit ล่าสุดของไฟล์ที่เกี่ยวข้องกับแต่ละหน้า (ให้ Google รู้ว่าหน้าไหนเปลี่ยนเมื่อไร)
// รัน: npm run build:sitemap (ก่อน deploy) · ถ้าหน้าไหนไม่มีประวัติ git จะไม่ใส่ lastmod
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
// หน้า → ไฟล์ที่กำหนดเนื้อหา (หน้าเว็บส่วนใหญ่วาดด้วย JS จึงดูแค่ไฟล์ .html ไม่พอ)
const RELATED = {
  '': ['index.html', 'script.js', 'home.css', 'style.css'],
  'services.html': ['services.html', 'services.js', 'services-data.js', 'services.css'],
  'tarot.html': ['tarot.html', 'tarot.js', 'tarot-data.js', 'tarot.css'],
  'siamsi.html': ['siamsi.html', 'siamsi.js', 'siamsi-data.js', 'siamsi.css'],
  'world.html': ['world.html', 'world.js', 'world-data.js', 'world.css'],
};
const WORLD = RELATED['world.html']; // /world/<ศาสตร์> ใช้ไฟล์ชุดเดียวกับ world.html
const DAILY = ['daily.html', 'daily-page.js', 'daily.css', 'lib/calc/daily.js']; // /daily และ /daily/<ราศี|born-วัน> ใช้ไฟล์ชุดเดียวกัน
const lastCommit = (files) => {
  const out = execFileSync('git', ['log', '-1', '--format=%cs', '--', ...files], { cwd: ROOT, encoding: 'utf8' }).trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(out) ? out : null;
};

export function buildSitemap(xml = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8')) {
  return xml.replace(/<url><loc>([^<]+)<\/loc>(?:<lastmod>[^<]*<\/lastmod>)?/g, (m, loc) => {
    const page = loc.replace(/^https?:\/\/[^/]+\//, '');
    const d = lastCommit(RELATED[page] || (page.startsWith('world/') ? WORLD : page.startsWith('daily') ? DAILY : [page]));
    return d ? `<url><loc>${loc}</loc><lastmod>${d}</lastmod>` : `<url><loc>${loc}</loc>`;
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), buildSitemap());
  console.log('sitemap.xml: ใส่ lastmod แล้ว');
}
