// ดวงรายวันสาธารณะ (หน้า /daily) และ API พาร์ทเนอร์ (/api/v1/partner/daily)
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildDaily, signOf, auspiciousDays, parseDay, TEASER_MAX, PURPOSES, COLORS } from '../lib/calc/daily.js';
import { partnerKeys, partnerOf, partnerDaily } from '../api/_lib/partner.js';

const SIGNS = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'];
const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

test('ครบ 12 ราศี 7 วันเกิด · คะแนน 1–5 · teaser ไม่เกิน 140 ตัวอักษรทุกภาษาตลอดทั้งปี', () => {
  for (let i = 0; i < 366; i++) {
    const date = new Date(Date.UTC(2026, 0, 1) + i * 864e5).toISOString().slice(0, 10);
    const d = buildDaily(date);
    assert.deepEqual(d.bySign.map((s) => s.sign), SIGNS);
    assert.deepEqual(d.byWeekday.map((w) => w.weekday), DAYS);
    for (const x of [...d.bySign, ...d.byWeekday]) {
      for (const v of Object.values(x.scores)) assert.ok(v >= 1 && v <= 5, `${date} ${x.sign || x.weekday}`);
      for (const l of ['th', 'en', 'zh']) assert.ok(x.teaser[l] && [...x.teaser[l]].length <= TEASER_MAX, `${date} ${l}`);
      x.luckyColors.forEach((c) => assert.ok(COLORS[c], c));
      assert.ok(!x.luckyColors.includes(d.dayColors.avoid[0]), 'สีมงคลต้องไม่ใช่สีที่ควรเลี่ยงของวัน');
      x.luckyNumbers.forEach((n) => assert.ok(n >= 1 && n <= 9));
    }
  }
});

test('วันเดียวกันได้ผลเดิม (ไม่สุ่ม) และต่างวันได้ผลต่างกัน', () => {
  assert.deepEqual(buildDaily('2026-12-01'), buildDaily('2026-12-01'));
  assert.notDeepEqual(buildDaily('2026-12-01').bySign.map((s) => s.scores), buildDaily('2026-12-03').bySign.map((s) => s.scores));
});

test('ทักษา: วันอังคารเป็นกาลกิณีของคนเกิดวันพุธ · วันพฤหัสบดีเป็นศรี วันจันทร์เป็นกาลกิณีของคนเกิดวันอังคาร', () => {
  assert.equal(buildDaily('2026-12-01').byWeekday[3].basis.taksa, 'กาลกิณี'); // 1 ธ.ค. 2569 = วันอังคาร
  assert.equal(buildDaily('2026-12-03').byWeekday[2].basis.taksa, 'ศรี');
  assert.equal(buildDaily('2026-11-30').byWeekday[2].basis.taksa, 'กาลกิณี');
});

test('สีประจำวันตรงกับตำราสีของเว็บ (วันอังคาร: งานม่วง เงินส้ม รักฟ้า เลี่ยงเหลือง)', () => {
  assert.deepEqual(buildDaily('2026-12-01').dayColors, { work: ['purple'], money: ['orange'], love: ['light_blue'], avoid: ['yellow'] });
});

test('ราศีตามวันเกิดสากล', () => {
  assert.equal(signOf(3, 20), 'pisces');
  assert.equal(signOf(3, 21), 'aries');
  assert.equal(signOf(12, 25), 'capricorn');
  assert.equal(signOf(1, 19), 'capricorn');
  assert.equal(signOf(1, 20), 'aquarius');
});

test('วันมงคล: อยู่ใน 30 วันข้างหน้า · purposes อยู่ในรายการที่ประกาศ · งานมงคลบุคคลต้องเป็นข้างขึ้น', () => {
  const from = parseDay('2026-12-01');
  const list = auspiciousDays(from, 30);
  assert.ok(list.length > 0);
  for (const a of list) {
    const t = parseDay(a.date);
    assert.ok(t > from && t <= from + 30 * 864e5);
    assert.ok(a.purposes.length > 0);
    a.purposes.forEach((p) => assert.ok(PURPOSES[p], p));
    assert.ok(a.note.th && a.note.en && a.note.zh);
    if (a.purposes.includes('wedding')) assert.match(a.note.th, /ขึ้น/);
  }
});

test('partner key: แยกชื่อกับ key · key สั้นเกินไปไม่รับ · ผิด/ไม่มี = 401', () => {
  const keys = partnerKeys('chonburi108:abcdefghijklmnopqrstuvwxyz012345, short:abc, bad id:abcdefghijklmnopqrstuvwxyz012345');
  assert.deepEqual(keys.map((k) => k.id), ['chonburi108']);
  assert.equal(partnerOf({ headers: { authorization: 'Bearer abcdefghijklmnopqrstuvwxyz012345' } }, keys), 'chonburi108');
  assert.throws(() => partnerOf({ headers: { authorization: 'Bearer wrong' } }, keys), (e) => e.status === 401);
  assert.throws(() => partnerOf({ headers: {} }, keys), (e) => e.status === 401);
  assert.throws(() => partnerOf({ headers: { authorization: 'Bearer abcdefghijklmnopqrstuvwxyz012345' } }, []), (e) => e.status === 401);
});

test('ข้อมูลพาร์ทเนอร์ไม่มีคำทำนายเต็ม · ลิงก์มี utm · มีโลโก้', () => {
  const d = partnerDaily('2026-12-01', 'chonburi108');
  const s = JSON.stringify(d);
  assert.ok(!s.includes('"full"') && !s.includes('"basis"'));
  assert.equal(d.bySign[0].deepLink, 'https://www.mohdooo.com/daily/aries?utm_source=chonburi108&utm_medium=partner');
  assert.equal(d.byWeekday[1].deepLink, 'https://www.mohdooo.com/daily/born-mon?utm_source=chonburi108&utm_medium=partner');
  assert.match(d.auspicious[0].deepLink, /^https:\/\/www\.mohdooo\.com\/daily\?utm_source=chonburi108&utm_medium=partner#d-\d{4}-\d{2}-\d{2}$/);
  assert.ok(fs.existsSync('assets/brand/mohdoo-logo.svg') && fs.existsSync('assets/brand/mohdoo-logo-dark.svg'));
  assert.ok(d.brand.logoUrl.endsWith('/assets/brand/mohdoo-logo.svg'));
  assert.equal(d.cacheUntil, '2026-12-02T00:00:00+07:00');
});

// ---------- ผ่านเซิร์ฟเวอร์จริง ----------
const PORT = 5197;
const BASE = `http://127.0.0.1:${PORT}`;
const KEY = 'test-key-0123456789abcdefghijklmnop';
const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mohdoo-daily-'));
let srv;
after(() => srv?.kill());
async function start() {
  srv = spawn(process.execPath, ['dev-server.mjs'], {
    env: { ...process.env, PORT: String(PORT), MOHDOO_DATA_DIR: dataDir, PARTNER_KEYS: `chonburi108:${KEY}`, PARTNER_DAILY_LIMIT: '12', ANTHROPIC_API_KEY: '' },
    stdio: process.env.TEST_LOG ? 'inherit' : 'ignore',
  });
  for (let i = 0; i < 50; i++) {
    try { if ((await fetch(`${BASE}/api/v1/health`)).ok) return; } catch (_) {}
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error('dev-server ไม่ขึ้น');
}

test('API: หน้า /daily · partner ต้องมี key · ตรวจวันที่/ภาษา · โควตาต่อวัน', async () => {
  await start();
  const pub = await fetch(`${BASE}/api/v1/daily?lang=en`);
  assert.equal(pub.status, 200);
  assert.match(pub.headers.get('cache-control'), /public/);
  const pd = await pub.json();
  assert.equal(pd.bySign.length, 12);
  assert.ok(pd.bySign[0].full && !/[ก-๛]/.test(pd.bySign[0].teaser));

  for (const p of ['/daily', '/daily/aries', '/daily/born-mon']) {
    const r = await fetch(BASE + p);
    assert.equal(r.status, 200, p);
    assert.match(await r.text(), /daily-page\.js/);
  }

  assert.equal((await fetch(`${BASE}/api/v1/partner/daily`)).status, 401);
  assert.equal((await fetch(`${BASE}/api/v1/partner/daily`, { headers: { authorization: 'Bearer nope' } })).status, 401);
  const auth = { headers: { authorization: `Bearer ${KEY}` } };
  assert.equal((await fetch(`${BASE}/api/v1/partner/daily?date=2026-02-30`, auth)).status, 400);
  assert.equal((await fetch(`${BASE}/api/v1/partner/daily?date=2020-01-01`, auth)).status, 400);
  assert.equal((await fetch(`${BASE}/api/v1/partner/daily?lang=ru`, auth)).status, 400);
  const ok = await fetch(`${BASE}/api/v1/partner/daily?lang=th`, auth);
  assert.equal(ok.status, 200);
  assert.match(ok.headers.get('cache-control'), /private/);
  const d = await ok.json();
  assert.equal(d.bySign.length, 12);
  assert.equal(d.byWeekday.length, 7);
  assert.ok(d.bySign[0].teaser.th && d.bySign[0].teaser.en);
  // ใช้ไปแล้ว 4 ครั้ง (400 ×3 + 200 ×1 นับหลังผ่าน key) → เหลือ 8 · เกินเพดาน 12 ได้ 429
  let last;
  for (let i = 0; i < 9; i++) last = await fetch(`${BASE}/api/v1/partner/daily`, auth);
  assert.equal(last.status, 429);
});
