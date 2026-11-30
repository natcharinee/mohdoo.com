// รูปในแฟ้มดวงบนเซิร์ฟเวอร์: ต้องยินยอมแยก · เจ้าของ+ผู้ดูแลเท่านั้นเปิดได้ · แทนที่/ลบ/ถอน/ลบบัญชี ลบไฟล์จริง
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const PORT = 5179;
const ORIGIN = `http://127.0.0.1:${PORT}`;
const BASE = `${ORIGIN}/api/v1/`;
const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mohdoo-fphotos-'));
const onDisk = (url) => fs.existsSync(path.join(dataDir, 'uploads', url.split('/').pop()));
const JPG = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=';
const MP4 = 'data:video/mp4;base64,AAAAIGZ0eXBpc29t';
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

test('ต้องยินยอมก่อน · เจ้าของ+ผู้ดูแลเห็น ทีมงาน/คนอื่นไม่เห็น · แทนที่รูปเดิมแล้วไฟล์เก่าถูกลบ', async () => {
  const admin = client(); await admin.login('+66812345678', 'แอดมิน');
  const cust = client(); await cust.login('+66899990051', 'เจ้าของ');
  const other = client(); await other.login('+66899990052', 'คนอื่น');
  const staff = client(); await staff.login('+66899990053', 'ทีมงาน');
  const users = (await admin('admin/users?limit=50')).users || (await admin('admin/users')).items || [];
  const staffRow = users.find((x) => x.phone === '+66899990053');
  assert.ok(staffRow, 'ต้องหาบัญชีทีมงานทดสอบเจอ'); // กันเทสต์ข้ามข้อสอบสิทธิ์เงียบ ๆ
  assert.equal((await admin(`admin/users/${staffRow.id}`, { role: 'staff' })).status, 200);

  assert.equal((await cust('me/photos/palmL', { data: JPG }, 'PUT')).error, 'photo_consent_required'); // ยังไม่ยินยอม
  assert.equal((await cust('me/photos/consent', { on: true })).consent_at > 0, true);
  assert.equal((await cust('me/photos/nope', { data: JPG }, 'PUT')).error, 'bad_slot');
  assert.equal((await cust('me/photos/palmL', { data: MP4 }, 'PUT')).error, 'bad_file'); // รับเฉพาะรูปภาพ
  const a = await cust('me/photos/palmL', { data: JPG, at: 1000 }, 'PUT');
  assert.equal(a.status, 200); assert.match(a.url, /^\/api\/v1\/files\/fphoto-/);
  assert.equal((await cust('me/photos')).photos.palmL.url, a.url);

  assert.equal(await cust.file(a.url), 200); // เจ้าของ
  assert.equal(await admin.file(a.url), 200); // ผู้ดูแลระบบ
  assert.equal(await other.file(a.url), 404); // ลูกค้าคนอื่น
  assert.equal(await staff.file(a.url), 404); // ทีมงานทั่วไปไม่เห็น (เฉพาะผู้ดูแลระบบ)
  assert.equal(await client().file(a.url), 401); // ไม่ได้ล็อกอิน

  const b = await cust('me/photos/palmL', { data: JPG, at: 2000 }, 'PUT'); // ถ่ายใหม่ทับ
  assert.notEqual(b.url, a.url);
  assert.equal(await cust.file(a.url), 404); // ไฟล์เก่าถูกลบ
  assert.equal(onDisk(a.url), false); assert.equal(onDisk(b.url), true);
  assert.equal(await cust.file(b.url), 200);
  assert.equal(Object.keys((await cust('me/photos')).photos).length, 1); // เก็บเฉพาะล่าสุดต่อท่า

  assert.equal((await cust('me/photos/palmL', null, 'DELETE')).status, 200);
  assert.equal(await cust.file(b.url), 404);
  assert.deepEqual((await cust('me/photos')).photos, {});
});

test('ถอนความยินยอม = ลบไฟล์ทั้งหมด + อัปโหลดต่อไม่ได้ · ส่งออก PDPA มีรายการรูป · ลบบัญชีลบไฟล์', async () => {
  const cust = client(); await cust.login('+66899990061', 'ถอน');
  await cust('me/photos/consent', { on: true });
  const f = await cust('me/photos/face', { data: JPG }, 'PUT');
  const p = await cust('me/photos/foot', { data: JPG }, 'PUT');
  const exp = await (await fetch(BASE + 'me/export', { headers: { cookie: '' } })).status; // ไม่ได้ล็อกอิน
  assert.equal(exp, 401);
  const rv = await cust('me/photos/revoke', {});
  assert.equal(rv.deleted, 2);
  assert.equal(await cust.file(f.url), 404); assert.equal(await cust.file(p.url), 404);
  assert.equal(onDisk(f.url) || onDisk(p.url), false); // ไฟล์หายจากที่เก็บจริง
  assert.equal((await cust('me/photos')).consent_at, null);
  assert.equal((await cust('me/photos/face', { data: JPG }, 'PUT')).error, 'photo_consent_required');

  // ยินยอมใหม่ → อัปโหลด → ลบบัญชีด้วยตัวเอง → ไฟล์หาย
  await cust('me/photos/consent', { on: true });
  const g = await cust('me/photos/body', { data: JPG }, 'PUT');
  const bin = await cust('me/export'); // ส่งออกผ่าน API (ไฟล์ดาวน์โหลด)
  assert.equal(bin.status, 200);
  assert.equal(bin.profile_photos.photos[0].slot, 'body');
  const phone = '+66899990061';
  await cust('auth/otp', { phone }); // ยืนยันตัวตนอีกครั้งก่อนลบ
  const del = await cust('me', { phone, code: '123456' }, 'DELETE');
  assert.equal(del.status, 200, JSON.stringify(del));
  assert.equal(onDisk(g.url), false); // ลบบัญชีแล้วไฟล์หายจากที่เก็บจริง
});
