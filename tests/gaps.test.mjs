// ช่องว่างที่เทสต์เดิมยังไม่ครอบคลุม: ออกจากระบบ · ยกเลิกคำสั่งซื้อ · ราคาหมอดู · ฐานความรู้ (KB) · push · webhook Omise
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const PORT = 5295; // ไม่ซ้ำกับไฟล์เทสต์อื่น
const BASE = `http://127.0.0.1:${PORT}/api/v1/`;
const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mohdoo-gaps-'));
let srv;
before(async () => {
  srv = spawn(process.execPath, ['dev-server.mjs'], {
    env: { ...process.env, PORT: String(PORT), MOHDOO_DATA_DIR: dataDir, ADMIN_PHONES: '+66812345678', ANTHROPIC_API_KEY: '', PAY_DEMO: '1', OTP_DEMO: '1' },
    stdio: process.env.TEST_LOG ? 'inherit' : 'ignore',
  });
  for (let i = 0; i < 50; i++) {
    try { if ((await fetch(BASE + 'health')).ok) return; } catch (_) {}
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error('dev-server ไม่ขึ้น');
});
after(() => { srv?.kill(); });

function client() {
  let cookie = '';
  const call = async (p, body, method) => {
    const r = await fetch(BASE + p, { method: method || (body ? 'POST' : 'GET'), headers: { 'content-type': 'application/json', cookie }, body: body ? JSON.stringify(body) : undefined });
    const sc = r.headers.getSetCookie?.() || [];
    if (sc.length) cookie = sc.map((c) => c.split(';')[0]).join('; ');
    return { status: r.status, ...(await r.json().catch(() => ({}))) };
  };
  call.login = async (phone, name) => {
    await call('auth/otp', { phone });
    assert.equal((await call('auth/verify', { phone, code: '123456' })).status, 200);
    if (name) await call('me', { profile: { name, first: name, birthdate: '1990-01-01' } }, 'PUT');
  };
  return call;
}

test('ออกจากระบบแล้วเข้าข้อมูลส่วนตัวไม่ได้', async () => {
  const c = client(); await c.login('+66899990071', 'ลูกค้า');
  assert.equal((await c('me/orders')).status, 200);
  assert.equal((await c('auth/logout', {})).ok, true);
  assert.equal((await c('me/orders')).status, 401);
});

test('ยกเลิกคำสั่งซื้อ: เจ้าของยกเลิกได้เฉพาะที่ยังไม่จ่าย · คนอื่นยกเลิกไม่ได้', async () => {
  const owner = client(); await owner.login('+66899990072', 'เจ้าของ');
  const other = client(); await other.login('+66899990073', 'คนอื่น');
  const { order } = await owner('orders', { key: 'shop:coin', qty: 1 });
  assert.equal((await other(`orders/${order.no}/cancel`, {})).status, 404); // ไม่ใช่เจ้าของ → ไม่เห็นคำสั่งซื้อ
  assert.equal((await owner(`orders/${order.no}/cancel`, {})).order.status, 'cancelled');
  assert.equal((await owner(`orders/${order.no}/cancel`, {})).error, 'cannot_cancel'); // ยกเลิกซ้ำ
  const r2 = await owner('orders', { key: 'shop:coin', qty: 1 });
  assert.ok(r2.order, JSON.stringify(r2));
  const paid = r2.order;
  await owner(`orders/${paid.no}/demo-pay`, {});
  assert.equal((await owner(`orders/${paid.no}/cancel`, {})).error, 'cannot_cancel'); // จ่ายแล้วยกเลิกเองไม่ได้
});

test('ราคาหมอดู: เฉพาะหมอดู · ต้องมีโปรไฟล์ · อยู่ในช่วงที่กำหนด', async () => {
  const admin = client(); await admin.login('+66812345678', 'แอดมิน');
  const cust = client(); await cust.login('+66899990074', 'ลูกค้า');
  const seer = client();
  assert.equal((await cust('seer/price', { price: 100 })).status, 403);
  assert.equal((await admin('admin/seers', { name: 'หมอดูราคา', phone: '+66822220074', seer_id: '8e7e5637' })).ok, true);
  await seer.login('+66822220074', 'หมอดูราคา');
  assert.equal((await seer('seer/price', { price: 5 })).error, 'bad_price'); // ต่ำกว่าขั้นต่ำ
  assert.equal((await seer('seer/price', { price: 999999 })).error, 'bad_price'); // สูงกว่าเพดาน
  assert.equal((await seer('seer/price', { price: 150 })).price, 150);
  assert.equal((await seer('seer/me')).price, 150);
  assert.equal((await seer('seer/price', { price: null })).ok, true); // ล้างราคา → ใช้ราคากลาง
  assert.equal((await seer('seer/me')).price, null);
});

test('ฐานความรู้ (KB): ลูกค้า/หมอดูเข้าไม่ได้ · ข้อมูลผิดรูปแบบถูกปฏิเสธ · เวอร์ชันที่ไม่มีย้อนกลับไม่ได้', async () => {
  const admin = client(); await admin.login('+66812345678', 'แอดมิน');
  const cust = client(); await cust.login('+66899990075', 'ลูกค้า');
  assert.equal((await cust('admin/kb')).status, 403);
  assert.equal((await cust('admin/kb/anything', { data: '{}' })).status, 403);
  const kb = await admin('admin/kb');
  assert.equal(kb.status, 200);
  const id = Object.keys(kb.tables)[0];
  assert.ok(id, 'ต้องมีตาราง KB อย่างน้อยหนึ่งชุด');
  assert.equal((await admin(`admin/kb/${id}`, { data: 'ไม่ใช่รูปแบบที่ถูกต้อง{{' })).error, 'bad_kb');
  assert.equal((await admin(`admin/kb/${id}/restore`, { at: 1 })).error, 'version_not_found');
});

test('push: ต้องล็อกอิน · ไม่ตั้งค่า VAPID → 503 · เลิกรับได้', async () => {
  const anon = client();
  assert.equal((await anon('me/push', { subscription: {} })).status, 401);
  const c = client(); await c.login('+66899990076', 'ลูกค้า');
  assert.equal((await c('me/push', { subscription: {} })).status, 503);
  assert.equal((await c('me/push', null, 'DELETE')).ok, true);
});

test('webhook Omise: ไม่ได้ตั้งค่า/ข้อมูลผิดรูปแบบ → ตอบ ok เฉยๆ ไม่แตะคำสั่งซื้อ', async () => {
  const c = client();
  assert.equal((await c('webhooks/omise', {})).ok, true);
  assert.equal((await c('webhooks/omise', { data: { id: 'chrg_fake' } })).ok, true);
});
