// ===== ค่าตั้งระบบหลังบ้าน (อ่านจาก Environment Variables) =====
// ไม่ได้ตั้งค่า = ทำงานแบบทดลอง (ข้อมูลเก็บในไฟล์ · OTP/ชำระเงินแบบทดลองเมื่อเปิด OTP_DEMO / PAY_DEMO)
const env = process.env;
const flag = (v) => ['1', 'true', 'yes', 'on'].includes(String(v || '').toLowerCase());

// บน Vercel ตัดสินจาก VERCEL_ENV เท่านั้น (Vercel ตั้ง NODE_ENV=production ให้ Preview ด้วย ถ้าดู NODE_ENV จะนับ Preview เป็นเว็บจริง)
const prod = env.VERCEL_ENV ? env.VERCEL_ENV === 'production' : env.NODE_ENV === 'production';
// โหมดทดลอง (OTP รหัสทดลองของทีม · กดจ่ายแล้วไม่เสียเงิน)
// - เครื่อง dev / Preview: เปิดด้วย OTP_DEMO / PAY_DEMO
// - เว็บจริง: ช่วงก่อนเปิดตัว เจ้าของให้เปิดทดลองได้ทุกคน (3 ธ.ค. 2569) · ปิดด้วย DEMO_OFF=1
//   ต่อ Twilio (SMS จริง) หรือ Omise (ชำระเงินจริง) เมื่อไร ส่วนนั้นใช้ของจริงทันที โหมดทดลองของส่วนนั้นปิดเอง
//   เบอร์ผู้ดูแล/ทีมงาน/หมอดูใช้รหัสทดลองบนเว็บจริงได้ด้วย (เจ้าของสั่ง 9 ธ.ค. 2569 เพื่อให้ทีมเทสโดยไม่ต้องกรอกข้อมูลใหม่) · ปิดทั้งหมดด้วย DEMO_OFF=1
const demo = (v) => (prod ? !flag(env.DEMO_OFF) : flag(v));
if (prod && !flag(env.DEMO_OFF)) console.warn('[config] เว็บจริงเปิดโหมดทดลอง (OTP รหัสทดลอง / กดจ่ายทดลอง) · ปิดด้วย DEMO_OFF=1');

// ฐานข้อมูล: Production ใช้ DATABASE_URL · Preview บน Vercel ต้องใช้ PREVIEW_DATABASE_URL (ฐานข้อมูลแยก) เท่านั้น
// ถ้า Preview ไม่มี PREVIEW_DATABASE_URL แต่มี DATABASE_URL ของเว็บจริงติดมา (Neon integration ผูกทุก environment) → ปฏิเสธ ไม่แตะข้อมูลลูกค้าจริง (dbBlocked)
const sharedDb = env.DATABASE_URL || env.POSTGRES_URL || '';
const previewDb = env.PREVIEW_DATABASE_URL || '';
const dbUrl = prod ? sharedDb : previewDb || (env.VERCEL ? '' : sharedDb);

export const config = {
  prod,
  onVercel: !!env.VERCEL,
  dbBlocked: !prod && !!env.VERCEL && !previewDb && !!sharedDb,
  db: dbUrl ? 'postgres' : 'file',
  databaseUrl: dbUrl,
  // Production ใช้ SESSION_SECRET · Preview ใช้ PREVIEW_SESSION_SECRET ได้ (ตั้งแยกคนละค่ากับ Production เพื่อไม่ให้ชื่อชนกับตัวแปรของเว็บจริง)
  sessionSecret: env.SESSION_SECRET || (prod ? '' : env.PREVIEW_SESSION_SECRET || ''),
  adminPhones: String(env.ADMIN_PHONES || '').split(',').map((p) => p.trim()).filter(Boolean),
  otp: env.TWILIO_ACCOUNT_SID && env.TWILIO_AUTH_TOKEN && env.TWILIO_VERIFY_SID ? 'twilio' : demo(env.OTP_DEMO) ? 'demo' : 'off',
  twilio: { sid: env.TWILIO_ACCOUNT_SID, token: env.TWILIO_AUTH_TOKEN, verify: env.TWILIO_VERIFY_SID },
  pay: env.OMISE_SECRET_KEY ? 'omise' : demo(env.PAY_DEMO) ? 'demo' : 'off',
  omiseSecret: env.OMISE_SECRET_KEY || '',
  // Vercel Blob: แบบเดิมใช้ BLOB_READ_WRITE_TOKEN · store แบบใหม่ใช้ BLOB_STORE_ID + OIDC ของ Vercel (ไลบรารีจัดการให้เอง)
  storage: env.BLOB_READ_WRITE_TOKEN || env.BLOB_STORE_ID ? 'blob' : 'file',
  vapid: env.VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_KEY ? { pub: env.VAPID_PUBLIC_KEY, priv: env.VAPID_PRIVATE_KEY, subject: env.VAPID_SUBJECT || 'mailto:admin@example.com' } : null,
  cronSecret: env.CRON_SECRET || '',
  // สมัคร/เข้าสู่ระบบด้วย LINE และ Google · ไม่ตั้ง = ไม่แสดงปุ่ม
  line: { id: env.LINE_LOGIN_CHANNEL_ID || '', secret: env.LINE_LOGIN_CHANNEL_SECRET || '' },
  google: { id: env.GOOGLE_CLIENT_ID || '', secret: env.GOOGLE_CLIENT_SECRET || '' },
  siteUrl: String(env.SITE_URL || '').replace(/\/+$/, ''), // ที่อยู่เว็บสำหรับ redirect_uri เช่น https://www.mhodoo.com
  ai: !!env.ANTHROPIC_API_KEY, // แม่หมอ AI พร้อมใช้ (MOHDOO_AI_CODE เป็นแค่รหัสทดสอบของทีม ไม่ต้องมี)
  dataDir: env.MOHDOO_DATA_DIR || (env.VERCEL ? '/tmp/mohdoo-data' : '.data'),
  orderMinutes: 15, // QR หมดอายุ
  otpHourlyCap: Math.max(10, Number(env.OTP_HOURLY_CAP) || 300), // เพดาน SMS OTP ทั้งระบบต่อชั่วโมง (กันค่า SMS บาน)
};
