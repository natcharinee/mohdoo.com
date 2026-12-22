// ===== สมัคร/เข้าสู่ระบบด้วย LINE และ Google (OAuth 2.0 + OpenID Connect · state + nonce + PKCE) =====
// ไฟล์นี้คุยกับผู้ให้บริการและผูกตัวตนเข้ากับบัญชี · บัญชียังยึดเบอร์โทรที่ยืนยัน OTP เป็นหลัก
import crypto from 'node:crypto';
import { config } from './config.js';
import { db, updateDoc } from './db.js';
import { fail } from './http.js';
import { BACKOFFICE } from './auth.js';

const PROVIDERS = {
  line: {
    authorize: 'https://access.line.me/oauth2/v2.1/authorize',
    token: 'https://api.line.me/oauth2/v2.1/token',
    scope: 'openid profile',
    issuers: ['https://access.line.me'],
    extra: { bot_prompt: 'aggressive' }, // ชวนเพิ่มเพื่อน LINE OA ตอนล็อกอิน (ต้องผูก OA กับ Login channel ใน LINE Developers)
  },
  google: {
    authorize: 'https://accounts.google.com/o/oauth2/v2/auth',
    token: 'https://oauth2.googleapis.com/token',
    scope: 'openid email profile',
    issuers: ['https://accounts.google.com', 'accounts.google.com'],
    extra: { prompt: 'select_account' },
  },
};

// เว็บจริงที่ OTP ยังเป็นเดโม: ปิดทั้งหมด · ไม่งั้นคนที่รู้รหัสเดโมผูก LINE/Google ของตัวเองเข้ากับเบอร์คนอื่นได้ถาวร
export function socialProviders() {
  if (config.otp === 'off' || (config.prod && config.otp === 'demo')) return [];
  return Object.keys(PROVIDERS).filter((p) => config[p].id && config[p].secret);
}
export function needProvider(p) {
  if (!socialProviders().includes(p)) fail(404, 'not_found');
}

const random = () => crypto.randomBytes(24).toString('base64url');

export function authorizeRequest(provider, redirectUri) {
  const p = PROVIDERS[provider];
  const flow = { p: provider, state: random(), nonce: random(), verifier: random() + random() };
  const url = new URL(p.authorize);
  url.search = new URLSearchParams({
    response_type: 'code', client_id: config[provider].id, redirect_uri: redirectUri, scope: p.scope, state: flow.state, nonce: flow.nonce,
    code_challenge: crypto.createHash('sha256').update(flow.verifier).digest('base64url'), code_challenge_method: 'S256', ...p.extra,
  });
  return { url: url.href, flow };
}

async function call(url, init) {
  const r = await fetch(url, { ...init, signal: AbortSignal.timeout(8000) });
  const j = await r.json().catch(() => null);
  if (!r.ok || !j) fail(502, 'social_failed');
  return j;
}
const post = (url, form) => call(url, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(form) });

// แลก code เป็น token แล้วตรวจ ID token · คืน { p, sub, name, email, friend }
export async function identify(provider, { code, redirectUri, verifier, nonce }) {
  const p = PROVIDERS[provider];
  const { id: clientId, secret } = config[provider];
  const tok = await post(p.token, { grant_type: 'authorization_code', code, redirect_uri: redirectUri, client_id: clientId, client_secret: secret, code_verifier: verifier });
  if (!tok.id_token) fail(502, 'social_failed');
  let c;
  if (provider === 'line') {
    c = await post('https://api.line.me/oauth2/v2.1/verify', { id_token: tok.id_token, client_id: clientId, nonce }); // LINE ตรวจลายเซ็นให้
  } else {
    // Google: ได้ ID token จาก token endpoint โดยตรงผ่าน TLS → ตรวจ claims ก็พอ (OpenID Connect Core 3.1.3.7)
    try { c = JSON.parse(Buffer.from(tok.id_token.split('.')[1], 'base64url').toString()); } catch (_) { fail(502, 'social_failed'); }
  }
  const now = Math.floor(Date.now() / 1000);
  if (!c.sub || c.aud !== clientId || !p.issuers.includes(c.iss) || !(c.exp > now) || c.nonce !== nonce) fail(502, 'social_failed');
  const out = { p: provider, sub: String(c.sub).slice(0, 100), name: String(c.name || '').slice(0, 60) };
  if (provider === 'google') out.email = c.email_verified ? String(c.email || '').slice(0, 120) : '';
  if (provider === 'line') {
    // สถานะเพื่อนกับ OA ดึงไม่ได้ก็ยังล็อกอินได้
    out.friend = await call('https://api.line.me/friendship/v1/status', { headers: { Authorization: `Bearer ${tok.access_token}` } }).then((r) => !!r.friendFlag).catch(() => false);
  }
  return out;
}

// ---------- ผูกตัวตนกับบัญชี (คอลเลกชัน ident: หนึ่งตัวตน = หนึ่งบัญชี) ----------
const identId = (x) => `${x.p}:${x.sub}`;

export async function userForIdentity(x) {
  const store = await db();
  const link = await store.get('ident', identId(x));
  return link ? store.get('user', link.user_id) : null;
}

// ผูกสำเร็จคืน { user } · ผูกไม่ได้คืน { reason }
export async function linkIdentity(user, x) {
  if (BACKOFFICE.includes(user.role)) return { reason: 'social_staff' }; // ทีมงาน/ผู้ดูแลเข้าด้วย OTP ทางเดียว
  const current = user.social?.[x.p];
  if (current && current.sub !== x.sub) return { reason: 'social_has_other' };
  const store = await db();
  const id = identId(x);
  const link = await store.get('ident', id);
  if (link && link.user_id !== user.id) {
    if (await store.get('user', link.user_id)) return { reason: 'social_in_use' };
    await store.del('ident', id); // บัญชีเดิมถูกลบไปแล้ว
  }
  if (!link || link.user_id !== user.id) {
    // rev -1 ไม่มีจริง → เขียนได้เฉพาะตอนยังไม่มีรายการนี้ (กันสองบัญชีผูกพร้อมกัน)
    if (!(await store.putIf('ident', { id, user_id: user.id, rev: 0, created_at: Date.now() }, -1))) return { reason: 'social_in_use' };
  }
  const { p, ...data } = x;
  const saved = await updateDoc('user', user.id, (u) => {
    u.social = { ...u.social, [p]: { ...u.social?.[p], ...data, linked_at: u.social?.[p]?.linked_at || Date.now() } };
    if (!u.name && !u.profile) u.name = data.name; // เติมชื่อให้ในหน้ากรอกข้อมูลสมัคร
    u.updated_at = Date.now();
  });
  return { user: saved };
}

export async function unlinkIdentity(user, provider) {
  const x = user.social?.[provider];
  if (!x) return user;
  await (await db()).del('ident', identId({ p: provider, sub: x.sub }));
  return updateDoc('user', user.id, (u) => { const { [provider]: _gone, ...rest } = u.social || {}; u.social = rest; u.updated_at = Date.now(); });
}

// ข้อมูลที่ส่งให้หน้าเว็บ (ไม่มี userId ของผู้ให้บริการ)
export const pubSocial = (u) => ({
  line: u.social?.line ? { name: u.social.line.name, friend: !!u.social.line.friend, daily: !!u.social.line.daily_at } : null,
  google: u.social?.google ? { email: u.social.google.email || '' } : null,
});
// สำเนาข้อมูลตาม PDPA (เจ้าของข้อมูลเห็น userId ของตัวเองได้)
export const exportSocial = (u) => Object.fromEntries(Object.entries(u.social || {}).map(([p, { sub, daily_at, ...rest }]) => [p, { user_id: sub, ...rest, daily_consent_at: daily_at || null }]));
