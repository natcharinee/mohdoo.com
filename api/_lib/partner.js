// ===== API พาร์ทเนอร์: ดวงรายวัน + วันมงคล (เช่น chonburi108) =====
// ตั้ง key ใน Environment Variables: PARTNER_KEYS="chonburi108:<key ยาวสุ่ม>,อีกเจ้า:<key>"
//   ชื่อหน้า ":" = รหัสพาร์ทเนอร์ (ใช้เป็น utm_source และนับโควตา) · ไม่ได้ตั้ง = ปิด API นี้ (ตอบ 401 ทุกคำขอ)
// โควตา: PARTNER_DAILY_LIMIT ครั้ง/วัน/พาร์ทเนอร์ (ค่าเริ่มต้น 200) · พาร์ทเนอร์ควรเรียกวันละครั้งต่อภาษาแล้วแคชถึง cacheUntil
import crypto from 'node:crypto';
import { fail } from './http.js';
import { buildDaily, bkkToday, parseDay, LANGS, COLORS, PURPOSES } from '../../lib/calc/daily.js';

export const SITE = 'https://www.mohdooo.com';
export const BRAND = {
  name: 'หมอดู.com',
  logoUrl: `${SITE}/assets/brand/mohdoo-logo.svg`,
  logoDarkUrl: `${SITE}/assets/brand/mohdoo-logo-dark.svg`,
  url: SITE,
};
export const DAILY_LIMIT = () => Math.max(10, Number(process.env.PARTNER_DAILY_LIMIT) || 200);
const RANGE_DAYS = 7; // ขอดวงย้อนหลัง/ล่วงหน้าได้ไม่เกิน 7 วันจากวันนี้ (เวลาไทย)

export function partnerKeys(raw = process.env.PARTNER_KEYS) {
  return String(raw || '').split(',').map((x) => x.trim()).filter(Boolean).map((x) => {
    const i = x.indexOf(':');
    return i > 0 ? { id: x.slice(0, i).trim(), key: x.slice(i + 1).trim() } : null;
  }).filter((p) => p && /^[a-z0-9_-]{2,40}$/i.test(p.id) && p.key.length >= 24);
}

// ตรวจ Authorization: Bearer <key> แบบเวลาคงที่ (ไม่รั่วว่าตรงกี่ตัวอักษร) → คืนรหัสพาร์ทเนอร์
export function partnerOf(req, keys = partnerKeys()) {
  const m = /^Bearer\s+(\S+)$/i.exec(String(req.headers.authorization || ''));
  if (!m) fail(401, 'missing_key');
  const got = crypto.createHash('sha256').update(m[1]).digest();
  const hit = keys.find((p) => crypto.timingSafeEqual(got, crypto.createHash('sha256').update(p.key).digest()));
  if (!hit) fail(401, 'bad_key');
  return hit.id;
}

// วันที่ที่ขอ: ไม่ใส่ = วันนี้ (เวลาไทย) · ต้องอยู่ในช่วง ±7 วัน
export function dateParam(v, now = Date.now()) {
  const today = bkkToday(now);
  if (v == null || v === '') return today;
  const t = parseDay(v);
  if (t == null) fail(400, 'bad_date');
  if (Math.abs(t - parseDay(today)) > RANGE_DAYS * 864e5) fail(400, 'date_out_of_range', { range_days: RANGE_DAYS });
  return v;
}
export function langParam(v) {
  if (v == null || v === '') return 'th';
  if (!LANGS.includes(v)) fail(400, 'unsupported_lang', { supported: LANGS });
  return v;
}

const pick = (o) => Object.fromEntries(LANGS.map((l) => [l, o[l]]));
// path อาจมี #ส่วนท้าย → ใส่ utm ก่อน # (ไม่งั้น utm จะกลายเป็นส่วนหนึ่งของ hash และไม่ถูกนับ)
const link = (path, source) => {
  const [p, hash] = path.split('#');
  return `${SITE}${p}${source ? `?utm_source=${encodeURIComponent(source)}&utm_medium=partner` : ''}${hash ? `#${hash}` : ''}`;
};

// ข้อมูลตามสัญญากับพาร์ทเนอร์: เฉพาะข้อความสั้น คะแนน สี เลข วันมงคล (ไม่มีคำทำนายเต็ม)
// ข้อความทุกช่องส่งครบ th/en/zh เสมอ · lang = ภาษาหลักที่ขอ (ใช้กับ name/label ใน colors และ purposes)
export function partnerDaily(date, source, lang = 'th') {
  const d = buildDaily(date);
  const card = (x, path) => ({ teaser: pick(x.teaser), scores: x.scores, luckyColors: x.luckyColors, luckyNumbers: x.luckyNumbers, deepLink: link(path, source) });
  return {
    date: d.date,
    lang,
    bySign: d.bySign.map((s) => ({ sign: s.sign, name: pick(s.name), ...card(s, `/daily/${s.sign}`) })),
    byWeekday: d.byWeekday.map((w) => ({ weekday: w.weekday, name: pick(w.name), ...card(w, `/daily/born-${w.weekday}`) })),
    dayColors: d.dayColors,
    ...(d.dayColorsNight ? { dayColorsNight: d.dayColorsNight } : {}),
    auspicious: d.auspicious.map((a) => ({ date: a.date, purposes: a.purposes, note: pick(a.note), deepLink: link(`/daily#d-${a.date}`, source) })),
    colors: Object.fromEntries(Object.entries(COLORS).map(([k, c]) => [k, { name: c[lang], hex: c.hex }])),
    purposes: Object.fromEntries(Object.entries(PURPOSES).map(([k, p]) => [k, p[lang]])),
    brand: BRAND,
    cacheUntil: d.cacheUntil,
  };
}

// ข้อมูลสำหรับหน้า /daily ของเราเอง (มีคำทำนายเต็ม + ที่มาของการคำนวณ) เฉพาะภาษาที่ขอ
export function publicDaily(date, lang = 'th') {
  const d = buildDaily(date);
  const tr = (o) => o[lang];
  const row = (x) => ({ teaser: tr(x.teaser), full: tr(x.full), mood: tr(x.mood), name: tr(x.name), scores: x.scores, luckyColors: x.luckyColors, luckyNumbers: x.luckyNumbers });
  return {
    date: d.date, weekday: d.weekday, lang,
    bySign: d.bySign.map((s) => ({ sign: s.sign, ...row(s) })),
    byWeekday: d.byWeekday.map((w) => ({ weekday: w.weekday, ...row(w), taksa: tr(w.basis.taksaName) })),
    dayColors: d.dayColors,
    ...(d.dayColorsNight ? { dayColorsNight: d.dayColorsNight } : {}),
    auspicious: d.auspicious.map((a) => ({ date: a.date, purposes: a.purposes, note: tr(a.note) })),
    colors: Object.fromEntries(Object.entries(COLORS).map(([k, c]) => [k, { name: c[lang], hex: c.hex }])),
    purposes: Object.fromEntries(Object.entries(PURPOSES).map(([k, p]) => [k, p[lang]])),
    cacheUntil: d.cacheUntil,
  };
}

// วินาทีจนถึงเที่ยงคืนเวลาไทย (ใช้ตั้ง Cache-Control)
export const secondsToMidnight = (now = Date.now()) => {
  const t = new Date(now + 7 * 3600e3);
  return Math.max(60, 86400 - (t.getUTCHours() * 3600 + t.getUTCMinutes() * 60 + t.getUTCSeconds()));
};
