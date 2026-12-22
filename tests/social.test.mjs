// สมัคร/เข้าสู่ระบบด้วย LINE และ Google: state/nonce/token ปลอม · ผูกบัญชี · ผูกซ้ำ · ความยินยอม · ปิดบนเว็บจริงที่ OTP ยังเป็นเดโม
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const PORT = 5311; // ไม่ซ้ำกับไฟล์เทสต์อื่น
const PROD_PORT = 5312;
const ORIGIN = `http://127.0.0.1:${PORT}`;
const dirs = [];
const procs = [];
async function start(port, env) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mohdoo-social-'));
  dirs.push(dir);
  procs.push(spawn(process.execPath, ['--import', './tests/helpers/fake-oauth.mjs', 'dev-server.mjs'], {
    env: { ...process.env, PORT: String(port), MOHDOO_DATA_DIR: dir, ADMIN_PHONES: '+66812345678', ANTHROPIC_API_KEY: '', PAY_DEMO: '1', OTP_DEMO: '1', SITE_URL: `http://127.0.0.1:${port}`, LINE_LOGIN_CHANNEL_ID: 'line-id', LINE_LOGIN_CHANNEL_SECRET: 'line-secret', GOOGLE_CLIENT_ID: 'google-id', GOOGLE_CLIENT_SECRET: 'google-secret', ...env },
    stdio: process.env.TEST_LOG ? 'inherit' : 'ignore',
  }));
  for (let i = 0; i < 50; i++) {
    try { if ((await fetch(`http://127.0.0.1:${port}/api/v1/health`)).ok) return; } catch (_) {}
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error('dev-server ไม่ขึ้น');
}
before(async () => {
  await start(PORT, {});
  await start(PROD_PORT, { VERCEL_ENV: 'production', SESSION_SECRET: 'x'.repeat(32) });
});
after(() => { procs.forEach((p) => p.kill()); });

function client(port = PORT) {
  const jar = {};
  const raw = async (p, body, method) => {
    const r = await fetch(`http://127.0.0.1:${port}/api/v1/${p}`, {
      method: method || (body ? 'POST' : 'GET'), redirect: 'manual',
      headers: { 'content-type': 'application/json', cookie: Object.entries(jar).map(([k, v]) => `${k}=${v}`).join('; ') },
      body: body ? JSON.stringify(body) : undefined,
    });
    for (const c of r.headers.getSetCookie()) {
      const [k, v] = c.split(';')[0].split('=');
      if (v) jar[k] = v; else delete jar[k];
    }
    return r;
  };
  const call = async (p, body, method) => { const r = await raw(p, body, method); return { status: r.status, ...(await r.json().catch(() => ({}))) }; };
  call.raw = raw;
  call.jar = jar;
  call.login = async (phone, extra = {}) => {
    await call('auth/otp', { phone });
    const r = await call('auth/verify', { phone, code: '100900', ...extra });
    assert.equal(r.status, 200, JSON.stringify(r));
    return r;
  };
  call.profile = (name = 'ทดสอบ') => call('me', { profile: { name, first: name, birthdate: '1990-01-01' } }, 'PUT');
  return call;
}

// เริ่ม flow แล้วสร้าง code ที่ผู้ให้บริการปลอมจะยอมรับ
async function begin(c, provider, id, mode) {
  const r = await c.raw(`auth/${provider}/start${mode ? `?mode=${mode}` : ''}`);
  assert.equal(r.status, 302);
  const u = new URL(r.headers.get('location'));
  const code = Buffer.from(JSON.stringify({ nonce: u.searchParams.get('nonce'), challenge: u.searchParams.get('code_challenge'), ...id })).toString('base64url');
  return { url: u, state: u.searchParams.get('state'), code };
}
const finish = async (c, provider, { code, state }) => (await c.raw(`auth/${provider}/callback?code=${code}&state=${state}`)).headers.get('location');
const social = async (c, provider, id, mode) => finish(c, provider, await begin(c, provider, id, mode));
const me = async (c) => (await c('me')).user;

test('start: ส่งไปผู้ให้บริการพร้อม state nonce PKCE และ redirect_uri ของเว็บ', async () => {
  for (const [provider, host, scope] of [['line', 'access.line.me', 'openid profile'], ['google', 'accounts.google.com', 'openid email profile']]) {
    const { url } = await begin(client(), provider, { sub: 'x' });
    assert.equal(url.host, host);
    assert.equal(url.searchParams.get('redirect_uri'), `${ORIGIN}/api/v1/auth/${provider}/callback`);
    assert.equal(url.searchParams.get('scope'), scope);
    assert.equal(url.searchParams.get('code_challenge_method'), 'S256');
    assert.ok(url.searchParams.get('state').length >= 20 && url.searchParams.get('nonce').length >= 20);
    assert.equal(url.searchParams.get('bot_prompt'), provider === 'line' ? 'aggressive' : null);
    assert.ok(!url.href.includes('secret'));
  }
  assert.equal((await client()('auth/facebook/start')).status, 404);
});

test('สมัครใหม่ด้วย LINE: ยืนยันเบอร์ครั้งเดียว แล้วครั้งต่อไปกดปุ่มเข้าได้เลย', async () => {
  const c = client();
  assert.equal(await social(c, 'line', { sub: 'U-new', name: 'สมหญิง', friend: true }), '/?social=phone');
  assert.equal(await me(c), null); // ยังไม่เข้าสู่ระบบจนกว่าจะยืนยันเบอร์
  assert.deepEqual((await c('auth/social/pending')).pending, { provider: 'line', name: 'สมหญิง' });
  const r = await c.login('+66810000001', { social: 'line' });
  assert.deepEqual(r.social, { provider: 'line', linked: true });
  assert.equal(r.user.name, 'สมหญิง');
  assert.deepEqual(r.user.social.line, { name: 'สมหญิง', friend: true, daily: false });
  assert.ok(!JSON.stringify(r).includes('U-new'), 'userId ของผู้ให้บริการไม่ส่งให้หน้าเว็บ');
  assert.equal((await c('auth/social/pending')).pending, null);
  await c.profile();
  const again = client();
  assert.equal(await social(again, 'line', { sub: 'U-new', name: 'สมหญิง', friend: true }), '/?social=ok');
  assert.equal((await me(again)).phone, '+66810000001');
});

test('Google: ลูกค้าเดิมผูกด้วย OTP ของเบอร์ ไม่ได้บัญชีซ้ำ', async () => {
  const old = client(); const first = await old.login('+66810000002'); await old.profile();
  const c = client();
  assert.equal(await social(c, 'google', { sub: 'g-1', name: 'A', email: 'a@example.com' }), '/?social=phone');
  const r = await c.login('+66810000002', { social: 'google' });
  assert.equal(r.user.id, first.user.id);
  assert.deepEqual(r.user.social.google, { email: 'a@example.com' });
  const again = client();
  assert.equal(await social(again, 'google', { sub: 'g-1' }), '/?social=ok');
  assert.equal((await me(again)).id, first.user.id);
});

test('ไม่ผูกถ้าหน้าเว็บไม่ได้ส่ง social มา หรือยกเลิกไปแล้ว (เครื่องที่ใช้ร่วมกัน)', async () => {
  const a = client();
  await social(a, 'line', { sub: 'U-abandon' });
  assert.equal((await a.login('+66810000003')).user.social.line, null);
  const b = client();
  await social(b, 'line', { sub: 'U-cancel' });
  assert.equal((await b('auth/social/cancel', {})).ok, true);
  assert.equal((await b.login('+66810000004', { social: 'line' })).user.social.line, null);
});

test('state ปลอม · ไม่มีคุกกี้ · คุกกี้ถูกแก้ · สลับผู้ให้บริการ · ใช้ซ้ำ → ปฏิเสธ', async () => {
  const bad = '/?social_error=social_state';
  const c = client();
  const f = await begin(c, 'line', { sub: 'U-x' });
  assert.equal(await finish(client(), 'line', f), bad); // เบราว์เซอร์อื่น
  assert.equal(await finish(c, 'line', { ...f, state: 'forged' }), bad);
  const d = client(); const g = await begin(d, 'line', { sub: 'U-x' });
  d.jar.md_oa = `${d.jar.md_oa.slice(0, -2)}xx`;
  assert.equal(await finish(d, 'line', g), bad);
  const e = client(); const h = await begin(e, 'line', { sub: 'U-x' });
  assert.equal(await finish(e, 'google', h), bad);
  const k = client(); const i = await begin(k, 'line', { sub: 'U-x' });
  assert.equal(await finish(k, 'line', i), '/?social=phone');
  assert.equal(await finish(k, 'line', i), bad); // คุกกี้ state ใช้ได้ครั้งเดียว
  assert.equal(await me(c), null);
});

test('token ปลอม: nonce/aud/iss ผิด หมดอายุ หรือ code ใช้ไม่ได้ → ปฏิเสธ', async () => {
  for (const provider of ['line', 'google']) {
    for (const forged of [{ nonce: 'other' }, { aud: 'other-app' }, { iss: 'https://evil.example' }, { exp: 1 }, { challenge: 'wrong' }]) {
      const c = client();
      assert.equal(await social(c, provider, { sub: 'f-1', ...forged }), '/?social_error=social_failed', `${provider} ${JSON.stringify(forged)}`);
      assert.equal((await c('auth/social/pending')).pending, null);
    }
  }
});

test('ผู้ใช้กดยกเลิกที่หน้าผู้ให้บริการ', async () => {
  const c = client(); const f = await begin(c, 'line', { sub: 'U' });
  assert.equal((await c.raw(`auth/line/callback?error=access_denied&state=${f.state}`)).headers.get('location'), '/?social_error=social_cancelled');
});

test('ผูกซ้ำ: ตัวตนเดียวผูกได้บัญชีเดียว และบัญชีหนึ่งมี LINE เดียว', async () => {
  const a = client(); await social(a, 'line', { sub: 'U-dup' }); await a.login('+66810000005', { social: 'line' }); await a.profile();
  const b = client(); await b.login('+66810000006'); await b.profile();
  assert.equal(await social(b, 'line', { sub: 'U-dup' }, 'link'), '/?social_error=social_in_use');
  assert.equal((await me(b)).social.line, null);
  assert.equal(await social(a, 'line', { sub: 'U-other' }, 'link'), '/?social_error=social_has_other');
  const c = client(); await social(c, 'line', { sub: 'U-second' });
  const r = await c.login('+66810000005', { social: 'line' });
  assert.deepEqual(r.social, { provider: 'line', linked: false, reason: 'social_has_other' });
});

test('เชื่อมจากหน้าบัญชี · ยกเลิกการเชื่อม · ต้องล็อกอินก่อน', async () => {
  assert.equal((await client().raw('auth/line/start?mode=link')).headers.get('location'), '/?social_error=login_required');
  const c = client(); await c.login('+66810000007'); await c.profile();
  assert.equal(await social(c, 'line', { sub: 'U-link' }, 'link'), '/?social=linked');
  assert.ok((await me(c)).social.line);
  assert.equal((await c('me/social/line', null, 'DELETE')).status, 200);
  assert.equal((await me(c)).social.line, null);
  const again = client();
  assert.equal(await social(again, 'line', { sub: 'U-link' }), '/?social=phone');
});

test('ความยินยอมรับดวงทาง LINE: ปิดไว้ก่อน เปิด/ถอนได้ · ต้องเชื่อม LINE', async () => {
  const c = client(); await c.login('+66810000008'); await c.profile();
  assert.equal((await c('me/line-consent', { on: true })).error, 'line_not_linked');
  await social(c, 'line', { sub: 'U-consent' }, 'link');
  assert.equal((await c('me/line-consent', { on: true })).user.social.line.daily, true);
  assert.equal((await c('me/line-consent', { on: false })).user.social.line.daily, false);
});

test('ทีมงาน/ผู้ดูแลใช้ LINE/Google ไม่ได้', async () => {
  const admin = client(); await admin.login('+66812345678'); await admin.profile();
  assert.equal(await social(admin, 'google', { sub: 'g-admin' }, 'link'), '/?social_error=social_staff');
  const c = client(); await social(c, 'google', { sub: 'g-admin2' });
  const r = await c.login('+66812345678', { social: 'google' });
  assert.equal(r.social.reason, 'social_staff');
});

test('ลบบัญชี (PDPA) แล้วตัวตน LINE หลุดด้วย · สำเนาข้อมูลมีรายการเชื่อมต่อ', async () => {
  const c = client(); await social(c, 'line', { sub: 'U-erase', name: 'ลบ' }); await c.login('+66810000009', { social: 'line' }); await c.profile();
  const data = await (await c.raw('me/export')).json();
  assert.equal(data.connected_accounts.line.user_id, 'U-erase');
  assert.equal((await c('me', null, 'DELETE')).status, 200);
  assert.equal(await social(client(), 'line', { sub: 'U-erase' }), '/?social=phone');
});

test('เว็บจริงที่ OTP ยังเป็นเดโม: ปิดปุ่มและเส้นทาง', async () => {
  const c = client(PROD_PORT);
  assert.deepEqual((await c('health')).social, []);
  assert.equal((await c('auth/line/start')).status, 404);
  assert.deepEqual((await client()('health')).social, ['line', 'google']);
});
