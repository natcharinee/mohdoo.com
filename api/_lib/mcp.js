// ===== MCP server (read-only) ให้ AI ภายนอกเรียกใช้ผลคำนวณของหมอดู.com =====
// โปรโตคอล: MCP "Streamable HTTP" แบบตอบ JSON ตรง ๆ (JSON-RPC 2.0) ที่ POST /api/v1/mcp
// ขอบเขต: เฉพาะผลคำนวณที่ไม่ผูกกับตัวบุคคล (ดวงรายวัน · วันมงคล · เบอร์โทร · ทะเบียนรถ)
//   ไม่มีเครื่องมือที่อ่าน/เขียนข้อมูลผู้ใช้ คำสั่งซื้อ หรือเรียก AI · ไม่เก็บค่าที่ส่งมาวิเคราะห์
// คีย์/โควตา: ใช้ PARTNER_KEYS ชุดเดียวกับ partner API (Authorization: Bearer) · นับต่อพาร์ทเนอร์ต่อวัน
// เครดิต: ผลลัพธ์ทุกชิ้นมี `source` (ชื่อ + ลิงก์กลับ หมอดู.com) และ deepLink ที่มี utm_source=<รหัสพาร์ทเนอร์>
import { PAIR_LEVELS } from '../../lib/calc/kb.js';
import { analyzeNumber, analyzePlate } from '../../lib/calc/numbers.js';
import { auspiciousDays, parseDay, PURPOSES, SIGNS, LANGS } from '../../lib/calc/daily.js';
import { SITE, BRAND, partnerDaily, dateParam } from './partner.js';

export const MCP_VERSION = '2025-03-26';
export const MCP_DAILY_LIMIT = () => Math.max(10, Number(process.env.MCP_DAILY_LIMIT) || 500);

const SERVER_INFO = { name: 'mohdoo', title: 'หมอดู.com', version: '1.0.0' };
const SOURCE = (id) => ({
  name: BRAND.name,
  url: `${SITE}/?utm_source=${encodeURIComponent(id)}&utm_medium=mcp`,
  note: 'โปรดอ้างอิง "หมอดู.com" และแนบลิงก์ที่มาเมื่อนำผลไปแสดง · ผลเป็นความเชื่อเชิงโหราศาสตร์เพื่อความบันเทิง ไม่ใช่คำแนะนำทางการแพทย์ กฎหมาย หรือการเงิน',
});

const lang = { type: 'string', enum: LANGS, description: 'ภาษาของชื่อสี/ชื่อประเภทงาน (th|en|zh) · ไม่ใส่ = th' };
export const TOOLS = [
  {
    name: 'get_daily_fortune',
    title: 'ดวงรายวัน',
    description: 'ดวงรายวันแบบสั้น (ข้อความไม่เกิน 140 ตัวอักษร ครบ th/en/zh) คะแนน 4 ด้าน สีมงคล เลขนำโชค แยกตามราศี 12 ราศี หรือตามวันเกิด 7 วัน · ขอย้อนหลัง/ล่วงหน้าได้ไม่เกิน 7 วัน',
    inputSchema: {
      type: 'object',
      properties: {
        date: { type: 'string', description: 'YYYY-MM-DD (ไม่ใส่ = วันนี้ เวลาไทย)' },
        sign: { type: 'string', enum: SIGNS.map((s) => s.sign), description: 'กรองเฉพาะราศีนี้ (ไม่ใส่ = ทุกราศี)' },
        weekday: { type: 'string', enum: ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'], description: 'กรองเฉพาะวันเกิดนี้' },
        lang,
      },
      additionalProperties: false,
    },
  },
  {
    name: 'find_auspicious_days',
    title: 'วันมงคลใน 30 วันข้างหน้า',
    description: 'วันมงคลทั่วไปใน 30 วันข้างหน้า (ตามปฏิทินจีน/ไทย ไม่ผูกกับดวงบุคคล) กรองตามประเภทงานได้',
    inputSchema: {
      type: 'object',
      properties: {
        purpose: { type: 'string', enum: Object.keys(PURPOSES), description: 'wedding|engagement|move_house|open_shop|buy_car|ordination (ไม่ใส่ = ทุกประเภท)' },
        from: { type: 'string', description: 'วันเริ่มนับ YYYY-MM-DD (ไม่ใส่ = วันนี้ เวลาไทย · ย้อน/ล่วงหน้าไม่เกิน 7 วัน)' },
        lang,
      },
      additionalProperties: false,
    },
  },
  {
    name: 'analyze_phone_number',
    title: 'วิเคราะห์เบอร์โทรศัพท์',
    description: 'วิเคราะห์เบอร์มงคลจากคู่เลข 7 หลักท้าย ผลรวม และดาวประจำเลข · ไม่เก็บเบอร์ที่ส่งมา',
    inputSchema: { type: 'object', properties: { number: { type: 'string', description: 'เบอร์โทร เช่น 0812345678' } }, required: ['number'], additionalProperties: false },
  },
  {
    name: 'analyze_license_plate',
    title: 'วิเคราะห์ทะเบียนรถ',
    description: 'วิเคราะห์ทะเบียนรถจากตัวเลขและค่าตัวอักษร · ไม่เก็บทะเบียนที่ส่งมา',
    inputSchema: { type: 'object', properties: { plate: { type: 'string', description: 'เช่น 1กข 1234' } }, required: ['plate'], additionalProperties: false },
  },
].map((t) => ({ ...t, annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } }));

class ToolError extends Error {}
const bad = (m) => { throw new ToolError(m); };
const optStr = (v, name, max = 40) => {
  if (v == null || v === '') return undefined;
  if (typeof v !== 'string' || v.length > max) bad(`ค่า ${name} ไม่ถูกต้อง`);
  return v;
};
const pickLang = (v) => { const l = optStr(v, 'lang', 4); if (l && !LANGS.includes(l)) bad(`lang ต้องเป็น ${LANGS.join(' | ')}`); return l || 'th'; };

function numberOut(r, kind) {
  if (!r) bad(kind === 'plate' ? 'ไม่พบตัวเลขในทะเบียน' : 'ไม่พบตัวเลขในเบอร์');
  return {
    kind, input: r.raw, sum: r.sum, root: r.root, rootPlanet: r.rootPlanet,
    score: r.score, scoreOutOf: 5, goodPairs: r.good, badPairs: r.bad,
    pairs: r.pairs.map((p) => ({ pair: p.pair, level: p.level, levelText: PAIR_LEVELS[p.level], meaning: p.text, isLastPair: p.last })),
  };
}

// คืน { data, deepLink } ของเครื่องมือ · ข้อผิดพลาดจากอินพุต = ToolError (ตอบเป็น isError ไม่ใช่ error ของโปรโตคอล)
export function runTool(name, args, id) {
  const a = args && typeof args === 'object' && !Array.isArray(args) ? args : {};
  const utm = `utm_source=${encodeURIComponent(id)}&utm_medium=mcp`;
  switch (name) {
    case 'get_daily_fortune': {
      const date = (() => { try { return dateParam(optStr(a.date, 'date', 10)); } catch (e) { return bad(e.code === 'date_out_of_range' ? 'date ต้องอยู่ในช่วง ±7 วันจากวันนี้' : 'date ต้องเป็น YYYY-MM-DD'); } })();
      const out = partnerDaily(date, id, pickLang(a.lang));
      const sign = optStr(a.sign, 'sign'), wd = optStr(a.weekday, 'weekday', 3);
      if (sign && !SIGNS.some((s) => s.sign === sign)) bad('sign ไม่ถูกต้อง');
      if (wd && !out.byWeekday.some((w) => w.weekday === wd)) bad('weekday ไม่ถูกต้อง');
      if (sign) out.bySign = out.bySign.filter((s) => s.sign === sign);
      if (wd) out.byWeekday = out.byWeekday.filter((w) => w.weekday === wd);
      if (sign || wd) { if (!sign) out.bySign = []; if (!wd) out.byWeekday = []; }
      delete out.auspicious; delete out.brand; // วันมงคลมีเครื่องมือของตัวเอง · เครดิตอยู่ที่ source
      return { data: out, deepLink: `${SITE}/daily?${utm}` };
    }
    case 'find_auspicious_days': {
      const from = (() => { try { return dateParam(optStr(a.from, 'from', 10)); } catch (e) { return bad(e.code === 'date_out_of_range' ? 'from ต้องอยู่ในช่วง ±7 วันจากวันนี้' : 'from ต้องเป็น YYYY-MM-DD'); } })();
      const purpose = optStr(a.purpose, 'purpose');
      if (purpose && !PURPOSES[purpose]) bad(`purpose ต้องเป็นหนึ่งใน ${Object.keys(PURPOSES).join(', ')}`);
      const l = pickLang(a.lang);
      const days = auspiciousDays(parseDay(from), 30).filter((d) => !purpose || d.purposes.includes(purpose))
        .map((d) => ({ date: d.date, purposes: d.purposes.map((p) => ({ code: p, name: PURPOSES[p][l] })), note: d.note, deepLink: `${SITE}/daily#d-${d.date}`.replace('#', `?${utm}#`) }));
      return { data: { from, lang: l, purpose: purpose || null, count: days.length, days }, deepLink: `${SITE}/daily?${utm}` };
    }
    case 'analyze_phone_number': {
      const n = optStr(a.number, 'number', 30);
      if (!n) bad('ต้องระบุ number');
      return { data: numberOut(analyzeNumber(n, 'phone'), 'phone'), deepLink: `${SITE}/?${utm}` };
    }
    case 'analyze_license_plate': {
      const p = optStr(a.plate, 'plate', 30);
      if (!p) bad('ต้องระบุ plate');
      return { data: numberOut(analyzePlate(p), 'plate'), deepLink: `${SITE}/?${utm}` };
    }
    default: return null;
  }
}

const rpcErr = (id, code, message) => ({ jsonrpc: '2.0', id: id ?? null, error: { code, message } });
const rpcOk = (id, result) => ({ jsonrpc: '2.0', id, result });

// จัดการ JSON-RPC 1 ข้อความ → คืนคำตอบ หรือ null (notification ไม่ต้องตอบ)
// onCall() ถูกเรียกก่อนรัน tool แต่ละครั้ง (ไว้นับโควตา) · ถ้า throw จะทะลุไปให้ตัวเรียกตอบ 429
export async function handleRpc(msg, id, onCall) {
  if (!msg || typeof msg !== 'object' || Array.isArray(msg) || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') return rpcErr(msg && msg.id, -32600, 'Invalid Request');
  const isNote = msg.id === undefined;
  switch (msg.method) {
    case 'initialize':
      return rpcOk(msg.id, {
        protocolVersion: MCP_VERSION,
        capabilities: { tools: { listChanged: false } },
        serverInfo: SERVER_INFO,
        instructions: 'เครื่องมือแบบอ่านอย่างเดียวจากหมอดู.com: ดวงรายวัน วันมงคล เบอร์โทร ทะเบียนรถ · ไม่ใช้ข้อมูลส่วนบุคคล · โปรดอ้างอิงหมอดู.com และแนบลิงก์ที่มาเมื่อนำไปแสดง',
      });
    case 'ping': return isNote ? null : rpcOk(msg.id, {});
    case 'tools/list': return rpcOk(msg.id, { tools: TOOLS });
    case 'tools/call': {
      const p = msg.params || {};
      if (typeof p.name !== 'string' || !TOOLS.some((t) => t.name === p.name)) return rpcErr(msg.id, -32602, `Unknown tool: ${String(p.name).slice(0, 60)}`);
      await onCall();
      try {
        const { data, deepLink } = runTool(p.name, p.arguments, id);
        const payload = { ...data, source: { ...SOURCE(id), deepLink } };
        return rpcOk(msg.id, { content: [{ type: 'text', text: JSON.stringify(payload) }], structuredContent: payload, isError: false });
      } catch (e) {
        if (!(e instanceof ToolError)) throw e;
        return rpcOk(msg.id, { content: [{ type: 'text', text: e.message }], isError: true });
      }
    }
    default:
      return isNote ? null : rpcErr(msg.id, -32601, `Method not found: ${msg.method.slice(0, 60)}`);
  }
}
