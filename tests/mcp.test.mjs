// MCP (read-only) สำหรับ AI ภายนอก: ต้องมี key · initialize/tools/list/tools/call · อินพุตผิด = isError · ไม่รั่วข้อมูลผู้ใช้ · โควตานับเฉพาะ tools/call
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const PORT = 5178;
const BASE = `http://127.0.0.1:${PORT}`;
const KEY = 'k'.repeat(32);
const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mohdoo-mcp-'));
let srv;
before(async () => {
  srv = spawn(process.execPath, ['dev-server.mjs'], { env: { ...process.env, PORT: String(PORT), MOHDOO_DATA_DIR: dataDir, PARTNER_KEYS: `acme:${KEY}`, MCP_DAILY_LIMIT: '30', ANTHROPIC_API_KEY: '' }, stdio: 'ignore' });
  for (let i = 0; i < 50; i++) {
    try { if ((await fetch(`${BASE}/api/v1/health`)).ok) return; } catch (_) {}
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error('dev-server ไม่ขึ้น');
});
after(() => srv?.kill());

const rpc = async (body, key = KEY) => {
  const r = await fetch(`${BASE}/api/v1/mcp`, { method: 'POST', headers: { 'content-type': 'application/json', ...(key ? { authorization: `Bearer ${key}` } : {}) }, body: JSON.stringify(body) });
  return { status: r.status, json: await r.json().catch(() => null) };
};
const call = (name, args, id = 1) => rpc({ jsonrpc: '2.0', id, method: 'tools/call', params: { name, arguments: args } });

test('ต้องมี key ที่ถูกต้อง · GET ไม่รองรับ', async () => {
  assert.equal((await rpc({ jsonrpc: '2.0', id: 1, method: 'tools/list' }, null)).status, 401);
  assert.equal((await rpc({ jsonrpc: '2.0', id: 1, method: 'tools/list' }, 'x'.repeat(32))).status, 401);
  assert.equal((await fetch(`${BASE}/api/v1/mcp`, { headers: { authorization: `Bearer ${KEY}` } })).status, 405);
});

test('initialize · tools/list · notification', async () => {
  const i = await rpc({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 't', version: '1' } } });
  assert.equal(i.json.result.serverInfo.name, 'mohdoo');
  assert.ok(i.json.result.capabilities.tools);
  const n = await fetch(`${BASE}/api/v1/mcp`, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${KEY}` }, body: JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) });
  assert.equal(n.status, 202);
  const l = await rpc({ jsonrpc: '2.0', id: 2, method: 'tools/list' });
  const names = l.json.result.tools.map((t) => t.name);
  assert.deepEqual(names.sort(), ['analyze_license_plate', 'analyze_phone_number', 'find_auspicious_days', 'get_daily_fortune']);
  assert.ok(l.json.result.tools.every((t) => t.annotations.readOnlyHint === true && t.inputSchema.type === 'object'));
  assert.equal((await rpc({ jsonrpc: '2.0', id: 3, method: 'nope' })).json.error.code, -32601);
  assert.equal((await rpc({ foo: 1 })).json.error.code, -32600);
});

test('tools/call: ผลถูกต้อง มีเครดิต+utm · ไม่มีข้อมูลผู้ใช้', async () => {
  const d = (await call('get_daily_fortune', { sign: 'leo', lang: 'en' })).json.result;
  assert.equal(d.isError, false);
  const s = d.structuredContent;
  assert.equal(s.bySign.length, 1); assert.equal(s.bySign[0].sign, 'leo'); assert.equal(s.byWeekday.length, 0);
  assert.ok(s.bySign[0].teaser.th.length <= 140);
  assert.match(s.bySign[0].deepLink, /utm_source=acme/);
  assert.equal(s.source.name, 'หมอดู.com'); assert.match(s.source.url, /utm_source=acme&utm_medium=mcp/);
  assert.equal(JSON.parse(d.content[0].text).date, s.date);

  const a = (await call('find_auspicious_days', { purpose: 'wedding' })).json.result.structuredContent;
  assert.ok(a.days.every((x) => x.purposes.some((p) => p.code === 'wedding')));
  assert.ok(a.days.length === 0 || /utm_source=acme/.test(a.days[0].deepLink) && /#d-/.test(a.days[0].deepLink));

  const p = (await call('analyze_phone_number', { number: '081-234-5678' })).json.result.structuredContent;
  assert.equal(p.kind, 'phone'); assert.ok(p.pairs.length > 0); assert.ok(p.score >= 1 && p.score <= 5);
  const c = (await call('analyze_license_plate', { plate: '1กก 1234' })).json.result.structuredContent;
  assert.equal(c.kind, 'plate');

  // ต้องไม่มี field ที่เป็นข้อมูลผู้ใช้/คำสั่งซื้อ
  assert.ok(!/order|user_id|phone"|token|session/i.test(JSON.stringify(d)));
});

test('อินพุตผิด = isError (ไม่ใช่ error โปรโตคอล) · tool ไม่รู้จัก = -32602 · batch', async () => {
  for (const [n, a] of [['get_daily_fortune', { date: '2020-01-01' }], ['get_daily_fortune', { date: 'abc' }], ['get_daily_fortune', { sign: 'dragon' }], ['get_daily_fortune', { lang: 'ru' }], ['find_auspicious_days', { purpose: 'x' }], ['analyze_phone_number', {}], ['analyze_phone_number', { number: 'abc' }], ['analyze_license_plate', { plate: 5 }]]) {
    const r = (await call(n, a)).json;
    assert.equal(r.result?.isError, true, `${n} ${JSON.stringify(a)} → ${JSON.stringify(r)}`);
  }
  assert.equal((await call('delete_everything', {})).json.error.code, -32602);
  const b = await rpc([{ jsonrpc: '2.0', id: 1, method: 'ping' }, { jsonrpc: '2.0', id: 2, method: 'tools/list' }]);
  assert.equal(b.json.length, 2);
  assert.equal((await rpc([])).status, 400);
  assert.equal((await rpc(Array.from({ length: 11 }, (_, i) => ({ jsonrpc: '2.0', id: i, method: 'ping' })))).status, 400);
});

test('โควตา: นับเฉพาะ tools/call (limit 30) → 429', async () => {
  for (let i = 0; i < 5; i++) await rpc({ jsonrpc: '2.0', id: i, method: 'tools/list' }); // ไม่นับ
  let ok = 0, status = 200;
  for (let i = 0; i < 40 && status === 200; i++) { const r = await call('analyze_phone_number', { number: '0899999999' }); status = r.status; if (status === 200) ok++; }
  assert.equal(status, 429);
  assert.ok(ok >= 1 && ok <= 30, `ok=${ok}`);
});
