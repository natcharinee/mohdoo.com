// เว็บจริงที่หลังบ้านยังไม่พร้อม (ไม่ได้ตั้ง OTP/ชำระเงิน) → ปิดการสมัครและการซื้อ ไม่เปิดโหมดทดลอง (รหัสทดลอง · จ่ายทดลอง) ให้คนทั่วไป
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const sync = fs.readFileSync('server-sync.js', 'utf8');
const demoRe = new RegExp(/window\.DEMO_OK = \/(.+)\/\.test\(location\.hostname\)/.exec(sync)[1]);

test('โหมดทดลองในเบราว์เซอร์ใช้ได้เฉพาะเครื่องพัฒนา', () => {
  for (const h of ['localhost', '127.0.0.1', '[::1]', 'app.localhost', 'mohdoo.test']) assert.ok(demoRe.test(h), h);
  for (const h of ['www.mhodoo.com', 'mhodoo.com', 'www.mohdoo.com', 'mohdoo.com', 'www.mohdooo.com', 'mohdoocom-git-x-natcharinees-projects.vercel.app', 'localhost.evil.com', 'evil-localhost']) assert.ok(!demoRe.test(h), h);
});

test('ปิดบริการเมื่อหลังบ้านไม่พร้อมและไม่ใช่เครื่องพัฒนา', () => {
  assert.match(sync, /window\.SERVICE_CLOSED = !window\.SERVER && !window\.DEMO_OK/);
});

test('สมัคร/เข้าสู่ระบบ และเริ่มชำระเงิน ตรวจ SERVICE_CLOSED หลังรู้ผลจากหลังบ้านแล้ว', () => {
  const script = fs.readFileSync('script.js', 'utf8');
  const phone = script.slice(script.indexOf("$('phoneForm').addEventListener('submit'"));
  assert.ok(phone.indexOf('await serverReady') < phone.indexOf('window.SERVICE_CLOSED'), 'ฟอร์มเบอร์โทรต้องรอ serverReady ก่อนตรวจ');
  const co = fs.readFileSync('checkout.js', 'utf8');
  const start = co.slice(co.indexOf('function startCheckout('));
  assert.ok(start.indexOf('serverReady.then') > -1 && start.indexOf('serverReady.then') < start.indexOf('window.SERVICE_CLOSED'), 'startCheckout ต้องรอ serverReady ก่อนตรวจ');
});
