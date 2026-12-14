// AI ล่ม/ช้า: เซิร์ฟเวอร์ต้องตัดเวลาเองแล้วตอบ JSON ที่เป็นระเบียบ (ไม่ค้างจนถูกตัด) · แปลงข้อผิดพลาดได้ถูก · หน้าเว็บมี timeout
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import Anthropic from '@anthropic-ai/sdk';
import { aiErrorOf } from '../api/_lib/aiclient.js';

const PORT = 5176;
const FAKE = 5177;
const ORIGIN = `http://127.0.0.1:${PORT}`;
const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mohdoo-ai-'));
let srv, fake, mode = 'hang';
const open = new Set();

before(async () => {
  // Anthropic จำลอง: hang = ไม่ตอบเลย · overload = 529
  fake = http.createServer((req, res) => {
    open.add(res);
    if (mode === 'overload') { res.statusCode = 529; res.setHeader('content-type', 'application/json'); res.end('{"type":"error","error":{"type":"overloaded_error","message":"Overloaded"}}'); }
  }).listen(FAKE, '127.0.0.1');
  srv = spawn(process.execPath, ['dev-server.mjs'], {
    env: { ...process.env, PORT: String(PORT), MOHDOO_DATA_DIR: dataDir, ANTHROPIC_API_KEY: 'sk-test', ANTHROPIC_BASE_URL: `http://127.0.0.1:${FAKE}`, MOHDOO_AI_CODE: 'team-code', MOHDOO_AI_TIMEOUT_MS: '600' },
    stdio: 'ignore',
  });
  for (let i = 0; i < 50; i++) {
    try { if ((await fetch(`${ORIGIN}/api/v1/health`)).ok) return; } catch (_) {}
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error('dev-server ไม่ขึ้น');
});
after(() => { srv?.kill(); for (const r of open) r.destroy(); fake?.close(); });

const post = (p, body) => fetch(ORIGIN + p, { method: 'POST', headers: { 'content-type': 'application/json', 'x-ai-code': 'team-code' }, body: JSON.stringify(body) });
const calls = {
  '/api/chat': { messages: [{ role: 'user', content: 'ดวงวันนี้เป็นไง' }], profile: {} },
  '/api/slip': { kind: 'daily', service: 'ดวงวันนี้', title: 'ทดสอบ', detail: 'ผลดวง: ดี' },
};

test('AI ไม่ตอบ → เซิร์ฟเวอร์ตัดเวลาเอง ตอบ 504 ai_timeout เป็น JSON ภายในไม่กี่วินาที', async () => {
  mode = 'hang';
  for (const [p, body] of Object.entries(calls)) {
    const t0 = Date.now();
    const r = await post(p, body);
    assert.equal(r.status, 504, p);
    assert.equal((await r.json()).error, 'ai_timeout', p);
    assert.ok(Date.now() - t0 < 5000, `${p} ใช้เวลา ${Date.now() - t0}ms`);
  }
});

test('Anthropic ล่ม (529) → 502 upstream_error เป็น JSON', async () => {
  mode = 'overload';
  for (const [p, body] of Object.entries(calls)) {
    const r = await post(p, body);
    assert.equal(r.status, 502, p);
    assert.equal((await r.json()).error, 'upstream_error', p);
  }
});

test('aiErrorOf แปลงข้อผิดพลาดตามชนิด', () => {
  const h = new Headers();
  assert.deepEqual(aiErrorOf(new Anthropic.APIConnectionTimeoutError()), [504, 'ai_timeout']);
  assert.deepEqual(aiErrorOf(new Anthropic.RateLimitError(429, {}, 'x', h)), [429, 'busy']);
  assert.deepEqual(aiErrorOf(new Anthropic.AuthenticationError(401, {}, 'x', h)), [503, 'ai_not_configured']);
  assert.deepEqual(aiErrorOf(new Anthropic.BadRequestError(400, {}, 'x', h)), [400, 'bad_request']);
  assert.deepEqual(aiErrorOf(new Anthropic.InternalServerError(500, {}, 'x', h)), [502, 'upstream_error']);
  assert.deepEqual(aiErrorOf(new Error('boom')), [500, 'server_error']);
});

test('หน้าเว็บเรียก AI ผ่าน aiFetch ที่มี timeout และบอกผู้ใช้เมื่อใช้คำตอบสำรอง', () => {
  const read = (f) => fs.readFileSync(f, 'utf8');
  for (const f of ['ai.js', 'fortune-slip.js', 'fortune-file.js']) assert.match(read(f), /aiFetch\('\/api\/(chat|slip|reading)'/, f);
  assert.ok(!/fetch\('\/api\/(chat|slip|reading)', \{\s*method/.test(read('ai.js') + read('fortune-slip.js') + read('fortune-file.js')), 'ห้ามเรียก fetch ตรง ๆ ไม่มี timeout');
  assert.match(read('fortune-slip.js'), /slip-note/);
  assert.match(read('fortune-file.js'), /timeout: 'แม่หมอ AI ตอบไม่ทันในตอนนี้'/);
  const v = JSON.parse(read('vercel.json'));
  for (const f of ['api/chat.js', 'api/slip.js', 'api/reading.js']) assert.ok(v.functions[f].maxDuration >= 60, f);
});
