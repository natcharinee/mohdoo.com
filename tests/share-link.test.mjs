// ลิงก์แชร์ใบผลดวง: สร้างต้องเข้าสู่ระบบ · เปิดดูได้ไม่ต้องล็อกอิน · หน้า escape HTML · ลบเองได้ · ลบบัญชีแล้วลิงก์หาย
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const PORT = 5187;
const ORIGIN = `http://127.0.0.1:${PORT}`;
const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mohdoo-share-'));
let srv;
before(async () => {
  srv = spawn(process.execPath, ['dev-server.mjs'], { env: { ...process.env, PORT: String(PORT), MOHDOO_DATA_DIR: dataDir, ANTHROPIC_API_KEY: '' }, stdio: 'ignore' });
  for (let i = 0; i < 50; i++) {
    try { if ((await fetch(`${ORIGIN}/api/v1/health`)).ok) return; } catch (_) {}
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error('dev-server ไม่ขึ้น');
});
after(() => { srv?.kill(); });

function client() {
  let cookie = '';
  const call = async (p, body, method) => {
    const r = await fetch(`${ORIGIN}/api/v1/${p}`, { method: method || (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', cookie }, body: body ? JSON.stringify(body) : undefined });
    const sc = r.headers.getSetCookie?.() || [];
    if (sc.length) cookie = sc.map((c) => c.split(';')[0]).join('; ');
    return { status: r.status, ...(await r.json().catch(() => ({}))) };
  };
  call.login = async (phone) => {
    await call('auth/otp', { phone });
    const r = await call('auth/verify', { phone, code: '100900' });
    assert.equal(r.status, 200, JSON.stringify(r));
  };
  return call;
}

test('สร้าง → เปิดดูแบบไม่ล็อกอิน → escape → ลบ', async () => {
  const guest = client(), me = client(), other = client();
  assert.equal((await guest('share', { title: 'x', summary: 'y' })).status, 401);

  await me.login('+66811110001');
  assert.equal((await me('share', { title: '', summary: '' })).error, 'empty_share');
  const r = await me('share', { title: 'ใบ <script>alert(1)</script>', stamp: 'ปาจื้อ', verse: ['ก', 'ข', 'ค', 'ง', 'จ'], summary: 'สรุป "ดี" & ดี', name: 'สมชาย', phone: '0811110001' });
  assert.equal(r.ok, true, JSON.stringify(r));
  assert.match(r.path, /^\/share\/[A-Za-z0-9_-]{12}$/);

  const page = await fetch(ORIGIN + r.path);
  assert.equal(page.status, 200);
  assert.match(page.headers.get('x-robots-tag'), /noindex/);
  const html = await page.text();
  assert.ok(!html.includes('<script>alert'), 'ต้อง escape HTML');
  assert.ok(html.includes('&lt;script&gt;'));
  assert.ok(html.includes('สรุป &quot;ดี&quot; &amp; ดี'));
  assert.ok(!html.includes('สมชาย') && !html.includes('0811110001'), 'ห้ามมีข้อมูลส่วนตัว');
  assert.ok(!html.includes('จ</'), 'กลอนไม่เกิน 4 วรรค');

  await other.login('+66811110002');
  assert.equal((await other(r.path.replace('/share/', 'share/'), null, 'DELETE')).status, 404); // ลบของคนอื่นไม่ได้
  assert.equal((await me('share/' + r.path.split('/')[2], null, 'DELETE')).ok, true);
  assert.equal((await fetch(ORIGIN + r.path)).status, 404);
});

test('ลบบัญชี → ลิงก์แชร์หาย · id แปลกๆ ได้ 404', async () => {
  const me = client();
  await me.login('+66811110003');
  const r = await me('share', { title: 'ใบของฉัน', summary: 'สรุป' });
  assert.equal((await fetch(ORIGIN + r.path)).status, 200);
  assert.equal((await me('me', null, 'DELETE')).status, 200);
  assert.equal((await fetch(ORIGIN + r.path)).status, 404);
  assert.equal((await fetch(`${ORIGIN}/share/..%2f..%2fetc`)).status, 404);
});
