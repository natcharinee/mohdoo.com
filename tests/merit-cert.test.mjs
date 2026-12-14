// ใบรับรองการทำบุญ: ออกได้เมื่อเสร็จสิ้น+มีหลักฐาน · หน้าตรวจสอบไม่เปิดเผยรูป/เบอร์/ยอดเงิน · คืนเงินแล้วใบไม่มีผล · ลบเองได้ · ลบบัญชีแล้วหาย
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const PORT = 5171;
const ORIGIN = `http://127.0.0.1:${PORT}`;
const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mohdoo-cert-'));
const JPG = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=';
let srv;
before(async () => {
  srv = spawn(process.execPath, ['dev-server.mjs'], { env: { ...process.env, PORT: String(PORT), MOHDOO_DATA_DIR: dataDir, ADMIN_PHONES: '+66812345678', ANTHROPIC_API_KEY: '' }, stdio: 'ignore' });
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
  call.login = async (phone, name) => {
    await call('auth/otp', { phone });
    const r = await call('auth/verify', { phone, code: '100900' });
    assert.equal(r.status, 200, JSON.stringify(r));
    if (name) await call('me', { profile: { name, first: name, birthdate: '1990-01-01' } }, 'PUT');
  };
  return call;
}

test('ใบรับรองการทำบุญ ตลอดวงจร', async () => {
  const admin = client(), cust = client(), other = client();
  await admin.login('+66812345678', 'แอดมิน');
  await cust.login('+66899990081', 'ลูกค้า');
  await other.login('+66899990082', 'คนอื่น');

  const oc = await cust('orders', { key: 'merit', title: 'ทำบุญแทน', place: 'วัดทดสอบ กรุงเทพฯ', donation: 100 });
  const order = oc.order;
  assert.ok(order, 'สร้างคำสั่งซื้อไม่สำเร็จ ' + JSON.stringify(oc));
  await cust(`orders/${order.no}/demo-pay`, {});

  // ยังไม่เสร็จ/ไม่มีหลักฐาน → ออกไม่ได้
  assert.equal((await cust(`orders/${order.no}/certificate`, {})).error, 'not_eligible');

  // ทีมงานแนบหลักฐานแล้วปิดงาน
  const pr = await admin(`admin/orders/${order.no}/files`, { files: [{ data: JPG, caption: 'ถวายสังฆทาน' }], finish: true });
  assert.equal(pr.status, 200, JSON.stringify(pr));
  assert.equal(pr.order.status, 'done', JSON.stringify(pr.order.status));

  // คนอื่นออกใบของเราไม่ได้
  assert.equal((await other(`orders/${order.no}/certificate`, {})).status, 404);

  // ออกใบ (ใส่ชื่อ) · ออกซ้ำ = ใบเดิม
  const c1 = await cust(`orders/${order.no}/certificate`, { name: 'สมชาย <b>ใจดี</b>' });
  assert.equal(c1.ok, true, JSON.stringify(c1));
  const c2 = await cust(`orders/${order.no}/certificate`, { name: '' });
  assert.equal(c2.id, c1.id);

  const page = await fetch(ORIGIN + c1.path);
  assert.equal(page.status, 200);
  assert.match(page.headers.get('x-robots-tag'), /noindex/);
  const html = await page.text();
  assert.ok(html.includes('ทำบุญแทน') && html.includes('วัดทดสอบ'));
  assert.ok(!html.includes('สมชาย'), 'ออกซ้ำโดยไม่ใส่ชื่อ = ไม่แสดงชื่อ');
  assert.ok(!html.includes('0899990081') && !html.includes('+66899990081') && !html.includes('uploads') && !html.includes('proof-'), 'ห้ามเปิดเผยเบอร์/ไฟล์หลักฐาน');
  const c3 = await cust(`orders/${order.no}/certificate`, { name: 'สมชาย <b>ใจดี</b>' });
  const html3 = await (await fetch(ORIGIN + c3.path)).text();
  assert.ok(html3.includes('สมชาย &lt;b&gt;ใจดี&lt;/b&gt;') && !html3.includes('<b>ใจดี'), 'ต้อง escape ชื่อ');

  // รายการของฉัน · คนอื่นลบไม่ได้ · เจ้าของลบได้
  assert.equal((await cust('me/certificates')).certificates.length, 1);
  assert.equal((await other(`certificate/${c1.id}`, null, 'DELETE')).status, 404);

  // คืนเงิน → ใบไม่มีผล
  const rf = await admin(`admin/orders/${order.no}`, { action: 'refund', reason: 'ทดสอบ' });
  assert.equal(rf.status, 200, JSON.stringify(rf));
  {
    const bad = await (await fetch(ORIGIN + c1.path)).text();
    assert.ok(bad.includes('ไม่มีผล'), 'คืนเงินแล้วต้องเป็นใบที่ไม่มีผล');
  }

  assert.equal((await cust(`certificate/${c1.id}`, null, 'DELETE')).ok, true);
  assert.equal((await fetch(ORIGIN + c1.path)).status, 404);
});

test('id แปลกๆ ได้ 404', async () => {
  assert.equal((await fetch(`${ORIGIN}/cert/..%2f..%2fetc`)).status, 404);
  assert.equal((await fetch(`${ORIGIN}/cert/doesnotexist1`)).status, 404);
});
