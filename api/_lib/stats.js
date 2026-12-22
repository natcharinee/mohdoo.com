// ===== สถิติการเปิดหน้าและข้อผิดพลาดของเว็บ (เก็บเอง ไม่ใช้คุกกี้ ไม่เก็บ IP/บัญชีไว้กับข้อมูล) =====
// ตัวนับรายวันในคอลเลกชัน stat · id = v|วัน|หน้า หรือ e|วัน|หน้า|ตำแหน่ง|ข้อความ · เก็บ 90 วัน
import { db } from './db.js';
import { bkkDay } from './aiusage.js';

const PAGES = new Set(['/', '/daily', '/api', ...['about', 'admin', 'contact', 'privacy', 'refund', 'seer-apply', 'services', 'siamsi', 'tarot', 'terms', 'world', '404'].map((p) => `/${p}.html`)]);
const OTHER = 'อื่นๆ';
const KEEP_DAYS = 90;
const dayStart = (day) => Date.parse(`${day}T00:00:00+07:00`);

// ที่อยู่หน้า → ชื่อหน้าแบบจำกัดชุด (ค่าจากเบราว์เซอร์เชื่อไม่ได้)
export function pageName(raw) {
  let u;
  try { u = new URL(String(raw || '/').slice(0, 300), 'http://x'); } catch (_) { return OTHER; }
  const sci = u.pathname === '/world.html' ? u.searchParams.get('sci') : null;
  const p = sci ? `/world/${sci}` : u.pathname === '/index.html' ? '/' : u.pathname.replace(/(.)\/$/, '$1');
  if (PAGES.has(p) || /^\/daily\/(born-)?[a-z]{3,12}$/.test(p) || /^\/world\/[a-z0-9-]{2,24}$/.test(p)) return p;
  return OTHER;
}

// ข้อความข้อผิดพลาด: ตัด query อีเมล และเลขยาว (เบอร์โทร เลขบัตร เลขคำสั่งซื้อ) ก่อนเก็บ
const scrub = (s) => String(s ?? '')
  .replace(/(https?:\/\/[^\s?#]+)[?#]\S*/g, '$1')
  .replace(/[^\s@|]+@[^\s@|]+\.[a-z]{2,}/gi, '[อีเมล]')
  .replace(/\d[\d -]{4,}\d/g, '[เลข]')
  .replace(/[|\s]+/g, ' ').trim().slice(0, 200);

const bump = async (parts, day) => (await db()).incr('stat', parts.join('|'), dayStart(day));

export async function recordView(path, now = Date.now()) {
  const day = bkkDay(now);
  await bump(['v', day, pageName(path)], day);
}

// คืน true เมื่อเป็นข้อผิดพลาดที่ยังไม่เคยพบในวันนี้ (ใช้แจ้งเตือน)
export async function recordError({ path, message, source, line } = {}, now = Date.now()) {
  const day = bkkDay(now);
  const file = String(source || '').split(/[?#]/)[0].split('/').pop().replace(/[^\w.-]/g, '').slice(0, 60);
  const at = file ? `${file}:${Math.max(0, Math.trunc(+line) || 0)}` : '-';
  return (await bump(['e', day, pageName(path), at, scrub(message) || 'ไม่ทราบสาเหตุ'], day)) === 1;
}

// สรุป 7 วันล่าสุด (เวลาไทย) สำหรับหลังบ้าน
export async function trafficSummary(now = Date.now()) {
  const today = bkkDay(now);
  const { rows } = await (await db()).list('stat', { since: dayStart(today) - 6 * 864e5, limit: 20000 });
  const pages = new Map(); const errors = new Map();
  let todayViews = 0; let d7 = 0;
  for (const r of rows) {
    const [kind, day, page, at, message] = r.id.split('|');
    if (kind === 'v') {
      d7 += r.n; if (day === today) todayViews += r.n;
      pages.set(page, (pages.get(page) || 0) + r.n);
    } else {
      const key = `${page}|${at}|${message}`;
      const e = errors.get(key) || { page, at, message, n: 0, last: day };
      e.n += r.n; if (day > e.last) e.last = day;
      errors.set(key, e);
    }
  }
  const top = (list) => list.sort((a, b) => b.n - a.n).slice(0, 15);
  return { today: todayViews, d7, pages: top([...pages].map(([page, n]) => ({ page, n }))), errors: top([...errors.values()]) };
}

export async function cleanStats(now = Date.now()) {
  await (await db()).delWhere('stat', { before: now - KEEP_DAYS * 864e5 });
}
