// สิทธิ์ไฟล์ของหมอดู: เปิดได้เฉพาะรูปในคำสั่งซื้อที่ตัวเองมีสิทธิ์เห็น · ไม่เห็นรูปงานอื่น/ไฟล์สลิป · ทีมงาน (staff) ยังเปิดได้
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const PORT = 5185;
const ORIGIN = `http://127.0.0.1:${PORT}`;
const BASE = `${ORIGIN}/api/v1/`;
const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mohdoo-seerfiles-'));
const JPG = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=';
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
  call.file = async (url) => (await fetch(ORIGIN + url, { headers: { cookie } })).status;
  call.login = async (phone, name) => {
    await call('auth/otp', { phone });
    assert.equal((await call('auth/verify', { phone, code: '123456' })).status, 200);
    if (name) await call('me', { profile: { name, first: name, birthdate: '1990-01-01' } }, 'PUT');
  };
  return call;
}

test('หมอดูเปิดได้เฉพาะรูปของงานที่ตัวเองเห็น · สลิปปิด · staff ยังเปิดได้', async () => {
  const admin = client(); await admin.login('+66812345678', 'แอดมิน');
  const cust = client(); await cust.login('+66899990061', 'ลูกค้า');
  const seerA = client(); const seerB = client(); const staff = client();
  // หมอดู A ลงทะเบียนไพ่ออราเคิล · B เป็นโปรไฟล์ที่ไม่มีศาสตร์นี้
  assert.equal((await admin('admin/seers', { name: 'A', phone: '+66822220061', seer_id: '8e7e5637' })).ok, true);
  assert.equal((await admin('admin/seers', { name: 'B', phone: '+66833330061', seer_id: '85516112' })).ok, true);
  await seerA.login('+66822220061', 'หมอดู A');
  await seerB.login('+66833330061', 'หมอดู B');
  await staff.login('+66899990062', 'ทีมงาน');
  const users = (await admin('admin/users?limit=50')).users || (await admin('admin/users')).items || [];
  const staffRow = users.find((x) => x.phone === '+66899990062');
  assert.ok(staffRow);
  assert.equal((await admin(`admin/users/${staffRow.id}`, { role: 'staff' })).status, 200);

  const { order } = await cust('orders', { key: 'cards:1', title: 'ไพ่ออราเคิล' });
  await cust(`orders/${order.no}/demo-pay`, {});
  const sub = await cust(`orders/${order.no}/intake`, { form: { topic: 'การงาน', question: 'ปีหน้างานจะดีขึ้นไหม' }, fields: [['question', 'คำถาม']], photos: [{ slot: 'face', data: JPG }], photo_consent_at: Date.now() });
  assert.equal(sub.order.status, 'submitted', JSON.stringify(sub));
  const photoUrl = sub.order.photos[0].url;
  assert.ok(photoUrl);

  assert.equal(await cust.file(photoUrl), 200); // เจ้าของ
  assert.equal(await seerA.file(photoUrl), 200); // หมอดูที่เห็นงานนี้
  assert.equal(await seerB.file(photoUrl), 404); // หมอดูที่ไม่เห็นงานนี้
  assert.equal(await staff.file(photoUrl), 200); // ทีมงานเปิดได้ตามเดิม

  // สลิป/หลักฐาน (proof) หมอดูไม่ควรเปิดได้เลย
  const pr = await admin(`admin/orders/${order.no}/files`, { files: [{ data: JPG, caption: 'x' }] });
  assert.equal(pr.status, 200, JSON.stringify(pr));
  const proofUrl = pr.order.proof[0].url;
  assert.ok(proofUrl);
  assert.equal(await seerA.file(proofUrl), 404);
  assert.equal(await staff.file(proofUrl), 200);
});
