// หน้าตั้งค่า: โหลดก่อน server-sync · ปุ่มออกจากระบบ/ลบบัญชี/ดาวน์โหลดข้อมูล ย้ายมาอยู่ที่นี่ · ฟังก์ชันและเส้นทางที่เรียกต้องมีจริง
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (f) => fs.readFileSync(f, 'utf8');
const all = ['script.js', 'profile.js', 'server-sync.js', 'settings.js', 'common.js'].map(read).join('\n');

test('settings.js ถูกโหลดในหน้าแรก ก่อน server-sync.js และหลัง profile.js', () => {
  const h = read('index.html');
  const at = (f) => h.search(new RegExp(`<script src="${f.replace('.', '\\.')}(\\?v=[0-9a-f]+)?"></script>`));
  assert.ok(at('settings.js') > at('profile.js'), 'ต้องหลัง profile.js (ใช้ makePanel/profilePanel)');
  assert.ok(at('settings.js') < at('server-sync.js'), 'ต้องก่อน server-sync.js (แผงแจ้งเตือนต้องอยู่ชั้นบนสุด)');
});

test('หน้าโปรไฟล์มีปุ่มออกจากระบบ (ใช้บ่อย) แต่ลบบัญชี/ดาวน์โหลดข้อมูลย้ายไปตั้งค่าแล้ว', () => {
  const p = read('profile.js');
  assert.ok(p.includes('id="pfLogout"') && p.includes("t.closest('#pfLogout')"), 'ต้องมีปุ่มออกจากระบบท้ายหน้าโปรไฟล์');
  for (const id of ['pfWipe', 'pfDelete', 'pfExport']) assert.ok(!p.includes(id), `${id} ควรย้ายไปหน้าตั้งค่า`);
});

test('ฟังก์ชันที่หน้าตั้งค่าเรียกมีอยู่จริง', () => {
  for (const fn of ['logout', 'logoutAndWipe', 'deleteAccount', 'openEdit', 'openNotes', 'srvPushOn', 'srvPushOff', 'srvPhotoConsent', 'setTheme', 'prettyPhone']) {
    assert.match(all + read('theme.js'), new RegExp(`(function\\*? ${fn}\\b|${fn} = )`), `ไม่พบฟังก์ชัน ${fn}`);
  }
});

test('ลิงก์ดาวน์โหลดข้อมูลชี้เส้นทางที่ API มีจริง · เอกสารที่เปิดมีไฟล์ครบ', () => {
  assert.match(read('api/v1.js'), /on\('GET', 'me\/export'/);
  for (const f of ['privacy.html', 'about.html', 'contact.html', 'terms.html', 'refund.html']) assert.ok(fs.existsSync(f), f);
  assert.ok(read('settings.js').includes('/api/v1/me/export'));
});

test('ปุ่มฟันเฟืองมีป้ายอ่านหน้าจอ และสวิตช์/ปุ่มเลือกมีสถานะ aria', () => {
  const s = read('settings.js');
  assert.match(s, /setAttribute\('aria-label', 'ตั้งค่า'\)/);
  assert.match(s, /role="switch"/);
  assert.match(s, /aria-pressed/);
});

test('เปลี่ยนภาษาในหน้าตั้งค่าแล้วกลับมาเปิดหน้าตั้งค่าเดิม (ไม่เด้งไปหน้าแรก)', () => {
  const s = read('settings.js');
  assert.match(s, /sessionStorage\.setItem\(ST_RESTORE/);
  assert.match(s, /sessionStorage\.getItem\(ST_RESTORE/);
  assert.match(s, /openProfile\(\);\s*openSettings\(\);/);
});
