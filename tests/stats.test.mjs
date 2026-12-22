// สถิติการเข้าชมและข้อผิดพลาดของเว็บเอง (ไม่ใช้คุกกี้ ไม่เก็บตัวตนผู้ใช้)
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

process.env.MOHDOO_DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'mohdoo-stats-'));
delete process.env.DATABASE_URL;

test('นับการเปิดหน้า: รวมตามหน้า · หน้าที่ไม่รู้จักรวมเป็น "อื่นๆ" · ตัด query', async () => {
  const { recordView, trafficSummary } = await import('../api/_lib/stats.js');
  const now = Date.parse('2026-12-22T10:00:00+07:00');
  await recordView('/', now);
  await recordView('/index.html?utm=x', now);
  await recordView('/daily/aries', now);
  await recordView('/world.html?sci=bazi', now);
  await recordView('/world/bazi', now);
  await recordView('/random-0812345678', now);
  await recordView('/', now - 3 * 864e5);
  const s = await trafficSummary(now);
  assert.equal(s.today, 6);
  assert.equal(s.d7, 7);
  assert.deepEqual(Object.fromEntries(s.pages.map((p) => [p.page, p.n])), { '/': 3, '/daily/aries': 1, '/world/bazi': 2, 'อื่นๆ': 1 });
});

test('ข้อผิดพลาด: รวมรายการซ้ำ · ลบเลขยาว อีเมล และ query ออกก่อนเก็บ', async () => {
  const { recordError, trafficSummary } = await import('../api/_lib/stats.js');
  const now = Date.parse('2026-12-22T11:00:00+07:00');
  const e = { path: '/tarot.html', message: 'boom 0812345678 a@b.co https://x.test/a?token=secret', source: 'https://www.mhodoo.com/tarot.js?v=abc', line: 12 };
  assert.equal(await recordError(e, now), true); // ครั้งแรกของวัน
  assert.equal(await recordError(e, now), false);
  const { errors } = await trafficSummary(now);
  assert.equal(errors.length, 1);
  assert.equal(errors[0].n, 2);
  assert.equal(errors[0].page, '/tarot.html');
  assert.equal(errors[0].at, 'tarot.js:12');
  assert.ok(!/0812345678|a@b\.co|secret/.test(errors[0].message), errors[0].message);
});

const PORT = 5391;
const BASE = `http://127.0.0.1:${PORT}`;
let srv;
before(async () => {
  srv = spawn(process.execPath, ['dev-server.mjs'], {
    env: { ...process.env, PORT: String(PORT), MOHDOO_DATA_DIR: fs.mkdtempSync(path.join(os.tmpdir(), 'mohdoo-stats-api-')), ANTHROPIC_API_KEY: '' },
    stdio: 'ignore',
  });
  for (let i = 0; i < 50; i++) {
    try { if ((await fetch(`${BASE}/api/v1/health`)).ok) return; } catch (_) {}
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error('dev-server ไม่ขึ้น');
});
after(() => srv?.kill());

const post = (body, headers = {}) => fetch(`${BASE}/api/v1/track`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'User-Agent': 'Mozilla/5.0', ...headers }, body: JSON.stringify(body) });

test('API track: รับการนับหน้าและข้อผิดพลาด · ปฏิเสธชนิดอื่นและต่างเว็บ · ข้อมูลดูได้เฉพาะทีมงาน', async () => {
  assert.equal((await post({ type: 'view', path: '/' })).status, 200);
  assert.equal((await post({ type: 'error', path: '/', message: 'x is not defined', source: '/script.js', line: 1 })).status, 200);
  assert.equal((await post({ type: 'other' })).status, 400);
  assert.equal((await post({ type: 'view', path: '/' }, { Origin: 'https://evil.example' })).status, 403);
  assert.equal((await fetch(`${BASE}/api/v1/admin/stats`)).status, 401);
});

test('ทุกหน้าเว็บโหลด monitor.js ก่อนสคริปต์อื่น', () => {
  for (const f of fs.readdirSync('.').filter((x) => x.endsWith('.html'))) {
    const first = fs.readFileSync(f, 'utf8').match(/<script\b[^>]*\bsrc="([^"?]+)/);
    assert.ok(first && first[1] === '/monitor.js', `${f}: สคริปต์แรกคือ ${first?.[1]}`);
  }
});
