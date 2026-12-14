# หมอดู.com — เทียบบรีฟ 14 ธ.ค. 2569 กับโค้ดจริง (Gap Analysis)

ตรวจจาก repository สาขา `fix/ipad-intro-topbar` เมื่อ 14 ธ.ค. 2569
สถานะการตรวจ: `npm test` ผ่าน 316/316 · `eslint .` ไม่พบปัญหา · ยังไม่ได้ตรวจ production

สัญลักษณ์: ✅ มีแล้ว · 🟡 มีบางส่วน · ❌ ไม่พบในโค้ด · ❓ ต้องให้เจ้าของโครงการตัดสิน

## 1. ภาพรวมเว็บและช่องว่าง

เว็บเป็น static HTML/JS (ไม่ใช่ Next.js) + API เดียว `api/v1.js` บน Vercel (region sin1) + Postgres/ไฟล์ชั่วคราว ตามที่ [BACKEND.md](../BACKEND.md) อธิบาย

| หัวข้อในบรีฟ | สถานะ | หลักฐานในโค้ด |
|---|---|---|
| เมนู “ดูดวงตามประเภท / ตามประเทศ” | ✅ | `index.html:216,221` · `world.html` · `world.js` (สลับ `?mode=region\|method`) · `world-data.js` (`WORLD_REGIONS`, `WORLD_SCIENCES`) |
| สองเมนูชี้แพ็กเกจ id เดียวกัน (ราคาเดียวกัน) | ✅ | `world.js:2-3` · `categories-data.js` · `services-data.js` |
| ตัวคำนวณ (แทน “Python Astro Engine”) | 🟡 | คำนวณเป็น **JavaScript** ใน `lib/calc/*` (ปาจื่อ จื่อเวย์ ฉี้เหมินตุ้นเจี่ย เหมยฮวา อี้จิง ฮวงจุ้ย ดาวบิน jyotish มหาโบเทศ เลข 7 ตัว 9 ฐาน ฯลฯ) มีเทสต์ครอบคลุม · **ไม่มี Python / FastAPI / Swiss Ephemeris** |
| แม่หมอ AI | 🟡 | `api/chat.js` `api/reading.js` + `@anthropic-ai/sdk` · ไม่มี `ANTHROPIC_API_KEY` = ใช้คลังคำทำนายสำรอง · **ไม่มี RAG/Vector DB, ไม่มี LoRA** |
| คลังตำรา | 🟡 | `api/_lib/kb.js`, `lib/calc/kb.js`, `notes/ตำรา-คู่เลข.md`, `dreams-data.js` (ฐานความรู้ในไฟล์ ไม่ใช่ vector search) |
| ใบผลดวง / บันทึกผล | ✅ | `fortune-slip.js` `fortune-file.js` `slip-bank.js` `api/slip.js` |
| โปรไฟล์พื้นดวง | 🟡 | `profile.js` `birthdate.js` `server-sync.js` (ซิงก์ข้อมูลผู้ใช้) · ไม่มี “หมอดูประจำตัว” แยก |
| จองหมอดูจริง / ตอบคำถามโดยหมอดู | ✅ | หลังบ้านงานหมอดู (`BACKEND.md`) · `seers.js` `seers-data.js` · `seer-apply.html` |
| จองเสียง/วิดีโอสด | 🟡 | `services-data.js` มีแพ็กเกจ `thai-30`, `chart-30` สถานะ `open:false, app:true` (รอแอป) · `api/_lib/voice.js` |
| ทำบุญ/ไหว้พระ/แก้ชง + หลักฐาน | ✅ | `services-data.js:88-107` (merit, pray, sadoh, pichong) · `places-data.js` · `api/v1.js:1065` อัปโหลด `proof` (รูป/วิดีโอ) + ติดตามขั้นตอน |
| ร้านวัตถุมงคล | ✅ | `shop-data.js` (6 รายการตัวอย่าง มีตัวเลือกสี/ขนาด) · `checkout.js` · เลขพัสดุ |
| ใบรับรองดิจิทัล / NFT | ❌ | ไม่พบ (บรีฟให้ “ประเมินเพิ่ม”) |
| ชำระเงิน | ✅ | Omise PromptPay + โอนตรง (`api/_lib/pay.js`) · **โหมดทดลองยังเปิดบน production** (`DEMO_OFF` ยังไม่ตั้ง) |
| ดวงสมพงษ์ | 🟡 | `lib/calc/compat.js` `circle.js` (คู่เลข/เทียบดวงคู่) · ไม่มีลิงก์เชิญเพื่อน/การ์ดแชร์ Story |
| เซียมซี | ✅ | `siamsi.html` `siamsi.js` |
| ฤกษ์ / ปฏิทิน | 🟡 | `lib/calc/auspicious.js` · **ไม่มี export ปฏิทิน (.ics) / Widget** |
| ดวงรายวัน + API พาร์ทเนอร์ | ✅ | `daily.html` + `/api/v1/partner/daily` (chonburi108) ใช้งานจริง 1 ธ.ค. |
| MCP / API เปิดให้ AI ภายนอก | ✅ | `POST /api/v1/mcp` (read-only 4 tools · ใช้ `PARTNER_KEYS` · ดู `docs/mcp-api.md`) |
| Kiosk / Smart TV / จอพับ | ❌/🟡 | ไม่มี Kiosk · มี responsive iPad/คอม (commit ล่าสุด) |
| หลายภาษา | ✅ | `i18n/en.js`, `i18n/zh.js` + เทสต์ `i18n.test.mjs` |
| ระบบสมาชิก/แต้ม/Club/คอร์ส | ❌ | ไม่พบ (มีคูปอง `api/_lib/coupon.js` และของขวัญต้อนรับ `welcome-gift.js`) |

## 2. sitemap และ user flows (ที่มีอยู่ + ข้อเสนอ)

**ปัจจุบัน** (`sitemap.xml`): `/` · `/daily` + 12 ราศี + 7 วันเกิด · `services.html` · `tarot.html` · `siamsi.html` · `world.html` · `about` · `contact` · `seer-apply` · `privacy` · `terms` · `refund`

**Flow หลักที่มีแล้ว:** เลือกศาสตร์ (ประเภท/ประเทศ) → แพ็กเกจ → กรอกข้อมูล → ชำระเงิน → ใบผลดวง → บันทึก

**ข้อเสนอ (ต้องเจ้าของอนุมัติก่อนทำ)**
1. ให้แต่ละศาสตร์มี URL ของตัวเอง (ตอนนี้ state อยู่ใน query `world.html?mode=…&f=…&sub=…` → สร้าง sitemap/SEO รายศาสตร์ไม่ได้)
2. หน้าใบผลดวงที่แชร์ได้ (public link + OG image) เป็นทางเข้าของการแชร์/ชวนเพื่อน
3. ทุกใบผลดวงมีปุ่มต่อ “ปรึกษาหมอดูจริง / ทำบุญที่เกี่ยวข้อง” (เชื่อมแพ็กเกจเดิม ไม่สร้างระบบใหม่)

**กรณีขอบที่ต้องมี acceptance:** ข้อมูลเกิดไม่ครบ (ไม่ทราบเวลา → ระบบรองรับแล้วในเทสต์ ziwei/lunar) · ศาสตร์ `off`/`human:true` ที่ยังไม่มีหมอดู (ซ่อนอัตโนมัติ) · AI ล่ม/ช้า (มีคลังคำทำนายสำรอง แต่ยังไม่มี timeout/แจ้งผู้ใช้ที่วัดได้)

## 3. MVP ที่เสนอ

ของจริงพร้อมเกือบทั้งหมดแล้ว MVP = **ปิดงานก่อนเปิดตัวจริง** ไม่ใช่สร้างฟีเจอร์ใหม่
1. ตั้ง `DEMO_OFF=1` + ต่อ Twilio/Omise จริง (ตาม `BACKEND.md`)
2. ยืนยันโดเมนหลัก + canonical/sitemap/robots (ข้อ 5.1)
3. ตรวจนโยบายข้อความขาย (วัตถุมงคล/คำทำนาย) และกฎ App Store/Play ก่อนทำแอป
4. รีวิวกฎหมายพาร์ทเนอร์ API (ค้างตามบันทึกเดิม)

## 4. Backlog (เรียงลำดับ)

| # | งาน | หน้า/ระบบที่กระทบ | Dependency | Acceptance criteria |
|---|---|---|---|---|
| 1 | **(เลื่อน — คง mohdooo.com ไปก่อน)** เมื่อพร้อมย้ายไป mhodoo.com: แก้ canonical/og:url/sitemap/robots ให้ตรงกัน | `index.html` `sitemap.xml` `robots.txt` `tools/gen-sitemap.mjs` และทุก `*.html` | เจ้าของตอบข้อ 5.1 | ทุกหน้ามี canonical เดียวกัน · `build:sitemap` สร้าง URL โดเมนใหม่ · 301 จากโดเมนเก่า ทดสอบแล้ว |
| 2 | ปิดโหมดทดลองก่อนเปิดตัว | env Vercel | Twilio/Omise | OTP/ชำระเงินจริงใช้ได้ · รหัสทดลองถูกปฏิเสธ · เบอร์ทีมงานเข้าด้วยรหัสทดลองไม่ได้ |
| 3 | URL รายศาสตร์ + sitemap รายศาสตร์ | `world.js` `vercel.json` rewrites `tools/gen-sitemap.mjs` | ข้อ 1 | แต่ละศาสตร์มี path/title/description ไม่ซ้ำ · อยู่ใน sitemap · เทสต์ `static.test.mjs` ครอบคลุม |
| 4 | หน้าใบผลดวงแชร์ได้ + ชวนเพื่อน | `fortune-slip.js` `api/v1.js` (ลิงก์สาธารณะ) | PDPA: ผู้ใช้ต้องเลือกแชร์เอง | ลิงก์ไม่เปิดเผยชื่อ/เบอร์ · ลบได้ · มี OG image |
| 5 | Export ฤกษ์/วันมงคลเป็น .ics | `lib/calc/auspicious.js` ใหม่: ปุ่มบนผลฤกษ์ | – | ไฟล์เปิดใน Google/Apple Calendar ได้ · เวลาเขตไทยถูกต้อง |
| 6 | timeout/สำรองเมื่อ AI ล่ม ให้ผู้ใช้เห็นสถานะ | `api/reading.js` `api/chat.js` `fortune-slip.js` | – | AI เกิน N วินาที → ใช้คลังสำรอง + ข้อความบอกผู้ใช้ · มีเทสต์จำลองล่ม |
| 7 | เปิด API/MCP ให้ AI ภายนอก | `api/` ใหม่ (ต่อยอด `partner.js`) | กำหนดเครื่องมือ/ข้อมูลที่อนุญาต · โควตา | เฉพาะ read-only ผลคำนวณ · คีย์/โควตาต่อพาร์ทเนอร์ · มีเครดิตลิงก์กลับ |
| 8 | ใบรับรองดิจิทัลทำบุญ (ไม่ใช่ NFT ก่อน) | `api/v1.js` ออเดอร์ merit · ใบผล | ข้อ 5.4 | สร้างจาก `proof` เดิม · ตรวจความถูกต้องด้วยเลขออเดอร์ |
| **เลื่อนเฟสหลัง** | RAG/Vector DB, LoRA, Python Engine, Swiss Ephemeris, Kiosk, Smart TV, Club/แต้ม, AI Digital Twin, ต่างประเทศเต็มรูปแบบ | – | ฮาร์ดแวร์/ไลเซนส์/ข้อมูลจากอาจารย์ | ตัดสินหลัง MVP · ตอนนี้ตัวคำนวณ JS + Claude API ใช้งานได้แล้ว **ไม่ควรเขียนใหม่โดยไม่มีหลักฐานว่าจำเป็น** |

## 5. คำถามค้างและแผนตรวจสอบ

1. ✅ **ตัดสินแล้ว (14 ธ.ค. 2569): คง `www.mohdooo.com` ไปก่อน** เจ้าของจดโดเมนใหม่ (`mhodoo.com`) เรียบร้อยแล้ว แต่ยังไม่ย้าย · ไม่ต้องแก้โค้ดตอนนี้ · เมื่อถึงเวลาย้ายให้ทำตามข้อ 4 #1 · ประวัติปัญหา: **โดเมนไม่ตรงกัน 3 แบบ**: โค้ด/sitemap/robots/canonical ใช้ `www.mohdooo.com` (o 3 ตัว) · บรีฟให้ยึด `www.mhodoo.com` · โน้ตบางฉบับพิมพ์ `mordu.com` → ใครคือโดเมนที่ซื้อไว้และใช้จริง? (ผมยังไม่แก้ไฟล์ใด ๆ จนกว่าจะยืนยัน เพราะกระทบ SEO ทั้งเว็บ)
2. ❓ ยืนยันตัดสินใจ: จะ **คง JS engine** หรือย้ายเป็น Python/FastAPI ตามโน้ต (ผมแนะนำคงไว้ เพราะมีเทสต์ 316 ชุดและ deploy บน Vercel แล้ว)
3. ❓ RAG/LoRA: จะทำจริงในเฟส 1 หรือเลื่อน? ต้องมีสิทธิ์ใช้ตำราและข้อมูลจากหมอดูก่อนเตรียม .jsonl
4. ❓ ใบรับรองดิจิทัล/NFT: จะทำหรือไม่ (ต้องประเมินกฎหมายและความจำเป็น)
5. ❓ คำสั่งตัวเลข: ประมาณการ 10,000 คน/วัน, GPU 15,000–35,000 บาท/เดือน, เวลาเทรน 2–6 ชม., DGX Spark 3 เครื่อง **ยังไม่มีหลักฐานในโค้ด** ต้องวัด token/latency จริงจาก `api/_lib/aiusage.js` ก่อนใช้ตั้งงบ
6. ❓ ข้อความขายเรื่องผลลัพธ์วัตถุมงคล/คำทำนาย ใน `shop-data.js` `services-data.js` `about.html` → ให้เจ้าของ/ที่ปรึกษากฎหมายตรวจ
7. ❓ ข้อมูลผู้ใช้: การส่งข้อมูลเกิด/รูปให้ Anthropic API และหมอดู ต้องสอดคล้อง `privacy.html` (มีเทสต์ `pdpa.test.mjs` ครอบคลุมการลบข้อมูลแล้ว แต่ควรตรวจข้อความนโยบายเทียบการส่งออกจริง)

**แผนตรวจ:** (ก) ยืนยันโดเมนจากผู้ถือโดเมน/DNS → (ข) `curl -I` ทุก URL เก่าหลัง 301 → (ค) วัด token/latency 1 สัปดาห์จาก log จริง → (ง) ตรวจนโยบาย App Store/Play ก่อนเริ่มแอป
