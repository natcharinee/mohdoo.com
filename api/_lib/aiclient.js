// ===== ตัวเรียก Anthropic ที่มีเวลาจำกัด + แปลงข้อผิดพลาดเป็นรหัสที่หน้าเว็บเข้าใจ =====
// ตั้ง timeout ให้สั้นกว่า maxDuration ของ Vercel (60 วินาที) เพื่อให้ตอบ JSON ที่เป็นระเบียบ
// หน้าเว็บจะได้ใช้คำตอบสำรองและบอกผู้ใช้ แทนที่จะค้างจนฟังก์ชันถูกตัด (ได้ 504 ที่ไม่ใช่ JSON)
// ไม่ลองซ้ำอัตโนมัติ (maxRetries 0) เพื่อให้เวลารวมไม่เกินที่ตั้งไว้
import Anthropic from '@anthropic-ai/sdk';

// MOHDOO_AI_TIMEOUT_MS: ใช้ทดสอบเท่านั้น (บังคับเวลาให้สั้น)
export const aiTimeoutMs = (def) => Number(process.env.MOHDOO_AI_TIMEOUT_MS) || def;
export const makeClient = (defMs) => new Anthropic({ timeout: aiTimeoutMs(defMs), maxRetries: 0 }); // อ่าน ANTHROPIC_API_KEY จาก environment

// คืนสถานะ + รหัสข้อผิดพลาด (แยกฟังก์ชันไว้ให้ทดสอบได้โดยไม่ต้องเรียกจริง)
export function aiErrorOf(error) {
  if (error instanceof Anthropic.APIConnectionTimeoutError) return [504, 'ai_timeout'];
  if (error instanceof Anthropic.RateLimitError) return [429, 'busy'];
  if (error instanceof Anthropic.AuthenticationError) return [503, 'ai_not_configured'];
  if (error instanceof Anthropic.BadRequestError) return [400, 'bad_request'];
  if (error instanceof Anthropic.APIError) return [502, 'upstream_error'];
  return [500, 'server_error'];
}
export function aiFail(res, error) {
  const [status, code] = aiErrorOf(error);
  if (status >= 500) console.error('[ai]', code, error?.message);
  return res.status(status).json({ error: code });
}
