// ผู้ให้บริการ LINE/Google ปลอมสำหรับเทสต์ (โหลดด้วย node --import เฉพาะ dev-server ที่เทสต์เปิด)
// code = base64url(JSON) ที่เทสต์กำหนดเองว่าให้ผู้ให้บริการตอบอะไร · ตรวจ PKCE และ client_secret เหมือนของจริง
import crypto from 'node:crypto';

const real = globalThis.fetch;
const dec = (s) => JSON.parse(Buffer.from(s, 'base64url').toString());
const enc = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
const claimsOf = (c, iss, aud) => ({ iss, aud, sub: c.sub, name: c.name, email: c.email, email_verified: true, nonce: c.nonce, exp: c.exp ?? Math.floor(Date.now() / 1000) + 600 });

globalThis.fetch = async (input, init = {}) => {
  const url = String(input?.url || input);
  const form = init.body instanceof URLSearchParams ? Object.fromEntries(init.body) : {};
  if (url === 'https://api.line.me/oauth2/v2.1/token' || url === 'https://oauth2.googleapis.com/token') {
    const line = url.includes('line.me');
    const c = dec(form.code || '');
    const challenge = crypto.createHash('sha256').update(form.code_verifier || '').digest('base64url');
    if (form.client_secret !== (line ? 'line-secret' : 'google-secret') || challenge !== c.challenge) return json(400, { error: 'invalid_grant' });
    const claims = claimsOf(c, c.iss ?? (line ? 'https://access.line.me' : 'https://accounts.google.com'), c.aud ?? form.client_id);
    return json(200, { access_token: enc({ friend: !!c.friend }), id_token: `h.${enc(claims)}.s` });
  }
  if (url === 'https://api.line.me/oauth2/v2.1/verify') {
    const claims = dec(form.id_token.split('.')[1]);
    return claims.nonce === form.nonce && claims.aud === form.client_id ? json(200, claims) : json(400, { error: 'invalid_request' });
  }
  if (url === 'https://api.line.me/friendship/v1/status') return json(200, { friendFlag: dec(String(init.headers.Authorization).slice(7)).friend });
  return real(input, init);
};
