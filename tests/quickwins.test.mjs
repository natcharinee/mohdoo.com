// ผลตรวจโปรเจกต์ (quick wins): .gitignore กันความลับ · webhook Omise ค้นด้วย charge_id ตรง ๆ · sitemap มี lastmod
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

test('.gitignore กัน .env และโฟลเดอร์ Claude outputs (มีบันทึกสนทนา)', () => {
  const g = fs.readFileSync('.gitignore', 'utf8').split('\n').map((x) => x.trim());
  for (const line of ['.env', '.env.*', 'Claude outputs/']) assert.ok(g.includes(line), `.gitignore ขาด ${line}`);
});

test('ค้นคำสั่งซื้อด้วย charge_id ตรง ๆ ได้ แม้มีคำสั่งซื้อรอชำระเกิน 500 รายการ (ฐานข้อมูลแบบไฟล์)', async () => {
  process.env.MOHDOO_DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'mohdoo-qw-'));
  delete process.env.DATABASE_URL;
  const { db } = await import('../api/_lib/db.js');
  const store = await db();
  for (let i = 0; i < 600; i++) await store.put('order', { id: `o${i}`, status: 'pending', user_id: 'u1', created_at: i, charge_id: `chrg_${i}`, pay: { charge_id: `chrg_${i}` } });
  await store.put('order', { id: 'paid1', status: 'paid', user_id: 'u1', created_at: 1, charge_id: 'chrg_paid' });
  const hit = await store.list('order', { status: 'pending', where: { charge_id: 'chrg_599' }, limit: 1 });
  assert.equal(hit.rows.length, 1);
  assert.equal(hit.rows[0].id, 'o599'); // อยู่ท้ายสุด: วิธีเดิม (ดึง 500 รายการ) จะหาไม่เจอ
  assert.equal((await store.list('order', { status: 'pending', where: { charge_id: 'chrg_paid' }, limit: 1 })).rows.length, 0); // จ่ายแล้วไม่ต้องรีเฟรช
  assert.equal((await store.list('order', { status: 'pending', where: { charge_id: 'chrg_none' }, limit: 1 })).rows.length, 0);
});

test('คำสั่งซื้อใหม่เก็บ charge_id ระดับบนไว้ให้ webhook และ webhook ใช้การค้นตรง', () => {
  const src = fs.readFileSync('api/v1.js', 'utf8');
  assert.match(src, /o\.charge_id = o\.pay\.charge_id/);
  assert.match(src, /where: \{ charge_id: id \}/);
  assert.ok(!/limit: 500\s*\}\);\s*\n\s*const o = rows\.find\(\(x\) => x\.pay\?\.charge_id/.test(src), 'ห้ามกลับไปไล่หาใน 500 รายการ');
});

test('sitemap: ทุกหน้ามี lastmod รูปแบบ YYYY-MM-DD', () => {
  const xml = fs.readFileSync('sitemap.xml', 'utf8');
  const urls = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => m[1]);
  assert.ok(urls.length >= 10);
  for (const u of urls) assert.match(u, /<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/, u.slice(0, 60));
});
