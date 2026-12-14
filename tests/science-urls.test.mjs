// URL รายศาสตร์ /world/<id>: ทุกศาสตร์อยู่ใน sitemap · มี rewrite · dev-server ตรงกับ vercel.json · เบราว์เซอร์ใช้ base "/"
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const sciences = new Function(`${fs.readFileSync('world-data.js', 'utf8')};return WORLD_SCIENCES`)();

test('id ศาสตร์ใช้เป็น path ได้ และไม่ซ้ำ', () => {
  const ids = sciences.map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.match(id, /^[a-z0-9-]+$/);
});

test('sitemap มี /world/<id> ครบทุกศาสตร์ และไม่มี id ที่ไม่มีอยู่จริง', () => {
  const locs = [...fs.readFileSync('sitemap.xml', 'utf8').matchAll(/<loc>https:\/\/[^/]+\/world\/([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.deepEqual([...locs].sort(), sciences.map((s) => s.id).sort());
});

test('vercel.json rewrite /world/:sci → world.html และ dev-server ทำเหมือนกัน', () => {
  const v = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
  assert.ok(v.rewrites.some((r) => r.source === '/world/:sci' && r.destination === '/world.html'));
  assert.match(fs.readFileSync('dev-server.mjs', 'utf8'), /world\\\/\[a-z0-9-\]\+/);
});

test('world.html ใช้ <base href="/"> เพื่อให้ asset แบบ relative โหลดได้ใต้ /world/<id>', () => {
  const h = fs.readFileSync('world.html', 'utf8');
  assert.ok(h.indexOf('<base href="/">') > 0 && h.indexOf('<base href="/">') < h.indexOf('<link'));
});
