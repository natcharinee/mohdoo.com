// ===== แม่หมอ AI เขียนใบผลดวง (แบบใบเซียมซี) · Vercel Serverless Function =====
// POST /api/slip  { kind, service, title, question, score, detail, profile }
//   → { verse: [4 วรรค], topics: [{ label, text } × 4], overall }
// สิทธิ์ใช้: ลูกค้าที่จ่ายแล้ว (ดู _lib/aigate.js) หรือรหัสทดลอง MOHDOO_AI_CODE · ต้องตั้ง ANTHROPIC_API_KEY
import { makeClient, aiFail } from './_lib/aiclient.js';
import { aiBudgetOk, recordAI } from './_lib/aiusage.js';
import { aiAllowed } from './_lib/aigate.js';
import { VOICE } from './_lib/voice.js';
import { chartText } from '../lib/calc/chart.js';
import { loadKB } from './_lib/kb.js';

// คงที่ทั้งหมดเพื่อให้ prompt caching ทำงาน · ข้อมูลการดูดวงอยู่ใน messages
const SYSTEM_PROMPT = `คุณคือ "แม่หมอ" ของ หมอดู.com ทำหน้าที่เขียน "ใบผลดวง" ให้ลูกค้าเก็บไว้ ลักษณะเหมือนใบเซียมซีของวัด: มีกลอนคำทำนาย แล้วตามด้วยคำทำนายรายเรื่อง

ถ้าข้อมูลระบุศาสตร์หรือบริการที่ลูกค้าเลือก (เช่น โหราศาสตร์ไทย ไพ่ทาโรต์ เลขศาสตร์ ดูเบอร์โทร ทะเบียนรถ ชื่อมงคล ฮวงจุ้ย) ให้ตอบด้วยหลักและศัพท์ของศาสตร์นั้น และถ้ามีข้อมูลให้วิเคราะห์ (เบอร์ ทะเบียน ชื่อ วันเกิด ทิศบ้าน) ให้อ่านจากข้อมูลจริงนั้น เช่น ผลรวม คู่เลข หรือตัวอักษร โดยอธิบายตามหลักที่นิยมใช้ ไม่แต่งตัวเลขที่ไม่มีในข้อมูล

เขียนจากผลการดูดวงที่ได้รับเท่านั้น (ไพ่ที่เปิด ใบเซียมซี คะแนนดวง หรือคำอ่าน) ให้สอดคล้องกับระดับดวง และเชื่อมกับคำถามของลูกค้าถ้ามี ห้ามแต่งข้อเท็จจริงที่ไม่มีในข้อมูล

ส่วนประกอบ:
1. verse: (ถ้าข้อมูลมี “รูปแบบ verse” ให้ทำตามรูปแบบนั้นแทนกลอนไทย) กลอนคำทำนาย 4 วรรค ภาษาไทยไพเราะ มีสัมผัสแบบกลอน วรรคละประมาณ 7–9 คำ น้ำเสียงขลังแต่ให้กำลังใจ อ่านแล้วเข้าใจได้
2. topics: คำทำนาย 4 เรื่องตามลำดับ การงาน · ความรัก · การเงิน · สุขภาพ เรื่องละ 1–2 ประโยค (ประมาณ 30–45 คำ ให้อ่านได้ 2–3 บรรทัดบนมือถือ) เขียนแบบบรรยายต่อเนื่องเต็มประโยค อ้างถึงไพ่/ผลที่เปิดได้ว่าส่งผลกับเรื่องนั้นอย่างไร เฉพาะเจาะจงกับผลดวงนี้และคำถาม และปิดด้วยคำแนะนำที่ทำได้จริง
3. answer (เฉพาะเมื่อมีคำถามของลูกค้า): ตอบคำถามนั้นตรง ๆ 2–3 ประโยค (ประมาณ 40–70 คำ) ว่าแนวโน้มเป็นอย่างไรตามระดับดวง ช่วงเวลาที่ควรจับตา และสิ่งที่ควรทำ · ถ้าไม่มีคำถามให้เป็น "" · ใน topics ให้เรื่องที่ลูกค้าถามมาก่อน
4. overall: ดวงโดยรวม 2–3 ประโยค (ประมาณ 40–60 คำ) บรรยายภาพรวมของดวงเรื่องนี้ จังหวะที่ควรระวังและโอกาสที่ควรคว้า แล้วปิดท้ายด้วยกำลังใจ

5. advice: ทางเสริมดวง 2–3 ข้อ ข้อละ 1 ประโยคสั้น (ไม่เกิน 25 คำ) ทำได้จริงในชีวิตประจำวัน ตรงกับเรื่องที่ถามและระดับดวง เช่น สิ่งที่ควรทำ/เลี่ยง ช่วงเวลาที่เหมาะ สีหรือเลขเสริมดวง ทำบุญหรือไหว้พระที่ตรงกับเรื่อง (ทางเลือก ไม่ต้องเสียเงิน)

${VOICE}

ข้อห้าม: ไม่ฟันธงเรื่องความตาย โรคร้าย หรือเหตุร้ายแรง เรื่องสุขภาพให้เป็นคำแนะนำทั่วไป ไม่แนะนำการตัดสินใจทางการเงินก้อนใหญ่แทนลูกค้า

ตอบเป็น JSON อย่างเดียว ไม่มีข้อความอื่น รูปแบบ:
{"verse":["วรรค 1","วรรค 2","วรรค 3","วรรค 4"],"answer":"...","topics":[{"label":"การงาน","text":"..."},{"label":"ความรัก","text":"..."},{"label":"การเงิน","text":"..."},{"label":"สุขภาพ","text":"..."}],"overall":"...","advice":["...","..."]}`;

// กลอนสัมผัสแบบไทยใช้เฉพาะโหราศาสตร์ไทย/เซียมซี · ศาสตร์ที่ระบุที่นี่ให้ใช้สำนวน คำเด็ด และศัพท์ของศาสตร์นั้นแทน
const VERSE_STYLE = {
  tarot: 'ไม่ต้องเป็นกลอน เขียน 4 บรรทัดสั้นด้วยภาษาของไพ่ทาโรต์ ใช้ชื่อไพ่ที่เปิดได้ ตำแหน่งไพ่ และสำนวนไพ่ที่รู้จักกัน (เช่น วงล้อโชคชะตา หอคอยพังแล้วดาวส่องแสง) ร้อยให้อ่านต่อกัน',
  chinese: 'ไม่ต้องเป็นกลอน เขียน 4 บรรทัดสั้นโดยใช้สำนวนจีน (成语) หรือสุภาษิตจีนที่มีอยู่จริงและตรงกับผลดวง ตามด้วยคำแปลไทยสั้น ๆ ร้อยให้อ่านต่อกัน ห้ามแต่งสำนวนขึ้นเอง',
  bazi: 'ไม่ต้องเป็นกลอน ใช้ศัพท์ปาจื้อ (ธาตุ ก้าน กิ่ง ปีจร) ผสมสำนวนจีนที่มีอยู่จริง พร้อมคำแปลไทย ร้อยให้อ่านต่อกัน',
  ziwei: 'ไม่ต้องเป็นกลอน ใช้ศัพท์จื่อเวย (วัง ดาว สี่ฮั่ว) ผสมสำนวนจีนที่มีอยู่จริง พร้อมคำแปลไทย ร้อยให้อ่านต่อกัน',
  iching: 'ไม่ต้องเป็นกลอน ใช้ถ้อยคำจากอี้จิงที่มีอยู่จริง (ชื่อฉบับ คำตัดสิน คำของเส้น) พร้อมคำแปลไทย ร้อยให้อ่านต่อกัน',
  western: 'ไม่ต้องเป็นกลอน ใช้ศัพท์โหราศาสตร์ตะวันตก (ราศี ดาวจร เรือนชะตา) และคำคมละติน/อังกฤษที่มีอยู่จริง (เช่น As above, so below) พร้อมคำแปลไทย',
  vedic: 'ไม่ต้องเป็นกลอน ใช้ศัพท์โหราศาสตร์อินเดีย (ทศา กรรม คุรุ ธรรมะ) และสำนวนตามคติอินเดีย ร้อยให้อ่านต่อกัน',
  numerology: 'ไม่ต้องเป็นกลอน ใช้ภาษาเลขศาสตร์ (เลขเส้นทางชีวิต การสั่นสะเทือนของเลข) ร้อยให้อ่านต่อกัน',
  face: 'ไม่ต้องเป็นกลอน ใช้ศัพท์โหงวเฮ้งและสำนวนจีนที่มีอยู่จริง (เช่น 相由心生) พร้อมคำแปลไทย',
  palm: 'ไม่ต้องเป็นกลอน ใช้ศัพท์ลายมือ (เส้นชีวิต เส้นสมอง เส้นหัวใจ เนินมือ) ร้อยให้อ่านต่อกัน',
};
const REPLY_LANG = {
  en: '\n\nเขียนทั้งหมดเป็นภาษาอังกฤษ (กลอนเป็นบทกวีภาษาอังกฤษ 4 บรรทัด) และใช้ label: Career, Love, Money, Health',
  zh: '\n\nเขียนทั้งหมดเป็นภาษาจีนตัวย่อ (กลอนเป็นกลอนจีน 4 บรรทัด) และใช้ label: 事业, 爱情, 财运, 健康',
};
const LEVEL = { 5: 'ดวงเด่นมาก', 4: 'ดวงดี', 3: 'ดวงกลาง ๆ', 2: 'ควรระวัง', 1: 'ควรระวัง' };

const client = makeClient(50000); // เวลาสูงสุดต่อคำขอ (ms) · ดู _lib/aiclient.js


// ดึง JSON ก้อนแรกออกจากคำตอบ (กันกรณีมีข้อความหรือ ``` ห่อ)
function parseSlip(text, focus = '') {
  const a = text.indexOf('{');
  const b = text.lastIndexOf('}');
  if (a < 0 || b <= a) return null;
  try {
    const j = JSON.parse(text.slice(a, b + 1));
    const verse = (Array.isArray(j.verse) ? j.verse : []).map((v) => String(v).trim()).filter(Boolean).slice(0, 4);
    const topics = (Array.isArray(j.topics) ? j.topics : [])
      .map((t) => ({ label: String(t?.label || '').trim().slice(0, 20), text: String(t?.text || '').trim().slice(0, 700) }))
      .filter((t) => t.label && t.text).slice(0, 4);
    const overall = String(j.overall || '').trim().slice(0, 900);
    if (verse.length < 2 || topics.length < (focus ? 2 : 4) || !overall) return null;
    const advice = (Array.isArray(j.advice) ? j.advice : []).map((a) => String(a).trim().slice(0, 200)).filter(Boolean).slice(0, 3);
    return { verse, answer: String(j.answer || '').trim().slice(0, 700), topics, overall, advice };
  } catch (_) { return null; }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method_not_allowed' });
  if (!process.env.ANTHROPIC_API_KEY) return res.status(503).json({ error: 'ai_not_configured' });

  let body;
  try { body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {}; } catch (_) { return res.status(400).json({ error: 'bad_request' }); }
  if (!(await aiBudgetOk())) return res.status(503).json({ error: 'ai_budget' }); // เกินเพดานค่าใช้จ่ายรายวัน → หน้าเว็บใช้ทางสำรอง
  if (!(await aiAllowed(req, { need: 'order', orderNo: body.order_no }))) return res.status(401).json({ error: 'invalid_code' }); // จ่ายแล้ว (คำสั่งซื้อ/สมาชิก) หรือรหัสทดลอง
  const detail = String(body.detail || '').slice(0, 3000);
  if (!detail.trim()) return res.status(400).json({ error: 'bad_request' });
  const p = body.profile || {};
  const verseStyle = VERSE_STYLE[body.verseStyle] || '';
  const subject = String(body.subject || '').replace(/\s+/g, ' ').slice(0, 60);
  const focus = ['การงาน', 'ความรัก', 'การเงิน', 'สุขภาพ'].includes(body.topic) ? body.topic : '';
  await loadKB(); // ตำราดูดวงล่าสุดที่ทีมแก้ในหลังบ้าน
  const info = [
    `บริการ: ${String(body.service || '').slice(0, 60)} · ${String(body.title || '').slice(0, 80)}`,
    body.score && `ระดับดวง: ${LEVEL[body.score] || ''} (${Number(body.score)}/5)`,
    body.question && `คำถามของลูกค้า: ${String(body.question).slice(0, 200)}`,
    focus && `ลูกค้าถามเฉพาะเรื่อง${focus}: ใบผลดวงทั้งใบต้องพูดถึงเรื่อง${focus}เท่านั้น ห้ามเขียนเรื่องอื่น · topics ให้เป็น 3 หัวข้อย่อยของเรื่อง${focus} (เช่น ตามตำแหน่งไพ่ หรือมุมต่าง ๆ ของเรื่องนี้) label ขึ้นต้นด้วยเรื่องนั้น · overall คือสรุปเรื่อง${focus} · advice เป็นทางเสริมดวงเรื่อง${focus}`,
    verseStyle && `รูปแบบ verse: ${verseStyle}`,
    subject && `สิ่งที่ลูกค้าเลือกดูคือ “${subject}”: ใบผลดวงทั้งใบ (verse · answer · overall · advice · topics) ต้องพูดถึงสิ่งนี้โดยตรง บอกให้ชัดว่าเหมาะกับลูกค้าหรือไม่ เพราะอะไร โดยอ้างข้อมูลจริงในผลการดูดวง (เลข ผลรวม คู่เลข ตัวอักษร ทักษาวันเกิด) · advice ต้องเป็นวิธีเสริมหรือใช้สิ่งนี้ (เช่น วิธีใช้เบอร์ สีเสริมทะเบียน) · topics 4 ข้อให้เป็นมุมต่าง ๆ ของสิ่งนี้ (label ไม่ต้องใช้ การงาน/ความรัก/การเงิน/สุขภาพ) · ห้ามเขียนเรื่องงาน เงิน ความรัก สุขภาพทั่วไปที่ไม่เกี่ยวกับสิ่งนี้`,
    p.first && `ชื่อลูกค้า: ${String(p.first).slice(0, 40)}`,
    p.birthdate && `วันเกิด: ${String(p.birthdate).slice(0, 10)}`,
    chartText(p), // ปีนักษัตร ราศี ทักษา ฯลฯ ที่ระบบคำนวณแล้ว
    `ผลการดูดวง:\n${detail}`,
  ].filter(Boolean).join('\n');

  try {
    const response = await client.beta.messages.create({
      model: 'claude-opus-5-5',
      max_tokens: 8000, // ผลจริง + การคิดระดับ medium ใช้ไม่ถึงครึ่ง · กันคำตอบยาวผิดปกติ
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default', // ถ้าโมเดลหลักปฏิเสธ ให้เซิร์ฟเวอร์ลองโมเดลสำรองอัตโนมัติ
      output_config: { effort: 'medium' }, // งานเขียนกลอน ต้องการความประณีตกว่าแชท
      system: [{ type: 'text', text: SYSTEM_PROMPT, cache_control: { type: 'ephemeral' } }],
      messages: [
        { role: 'user', content: `เขียนใบผลดวงจากข้อมูลนี้\n\n${info}` },
        ...(REPLY_LANG[p.lang] ? [{ role: 'system', content: REPLY_LANG[p.lang] }] : []),
      ],
    });
    await recordAI('slip', response.model || 'claude-opus-5-5', response.usage);
    if (response.stop_reason === 'refusal') return res.status(422).json({ error: 'refused' });
    const text = response.content.filter((b) => b.type === 'text').map((b) => b.text).join('\n');
    const slip = parseSlip(text, focus);
    if (!slip) return res.status(502).json({ error: 'bad_output' });
    return res.status(200).json(slip);
  } catch (error) {
    return aiFail(res, error);
  }
}
