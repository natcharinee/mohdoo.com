// ตำราทำนายฝัน: จับคำในคำถามกับตำราที่ทีมแก้ได้ (KB "dreams") → ใช้ได้ทั้งตอบแบบไม่ใช้ AI และส่งเป็นข้อมูลให้แม่หมอ AI
import { kbRows } from './kb.js';

export const DREAM_LEVEL_SCORE = { good: 5, neutral: 3, mixed: 3, bad: 2 };
const LEVEL_TH = { good: 'ดี', mixed: 'มีทั้งดีและต้องระวัง', neutral: 'กลาง ๆ', bad: 'ควรระวัง' };

const norm = (s) => String(s || '').replace(/[\s\u200b]/g, '').toLowerCase();

// คืน [{...entry, hit}] ไม่เกิน limit เรื่อง · คำยาวชนะคำสั้น · ช่วงข้อความที่ซ้อนกันนับครั้งเดียว
export function findDreams(text, limit = 3) {
  const t = norm(text);
  if (!t) return [];
  const cands = [];
  kbRows('dreams').forEach((e, ei) => {
    let best = null;
    String(e.keys || '').split(',').map((k) => norm(k)).filter((k) => [...k].length >= 2).forEach((k) => {
      const at = t.indexOf(k);
      if (at >= 0 && (!best || k.length > best.len)) best = { ei, e, hit: k, at, len: k.length };
    });
    if (best) cands.push(best);
  });
  cands.sort((a, b) => b.len - a.len || a.at - b.at);
  const taken = [];
  const out = [];
  for (const c of cands) {
    if (taken.some(([s, f]) => c.at < f && c.at + c.len > s)) continue;
    taken.push([c.at, c.at + c.len]);
    // แสดงคำตามที่ตำราเขียน (ไม่ใช่ตัวพิมพ์เล็ก/ไม่มีช่องว่าง)
    const orig = String(c.e.keys).split(',').map((k) => k.trim()).find((k) => norm(k) === c.hit) || c.hit;
    out.push({ ...c.e, hit: orig });
    if (out.length >= limit) break;
  }
  return out;
}

export const isDreamAsk = (e = {}) => /ทำนายฝัน/.test(e.title || '') || /ฝัน/.test(String((e.data && e.data.question) || e.question || ''));

export function dreamText(question) {
  const r = findDreams(question);
  if (!r.length) return '';
  const lines = r.map((x) => `- "${x.hit}" (${x.cat} · ${LEVEL_TH[x.lv] || x.lv}): ${x.mean}`);
  return [
    'ตำราทำนายฝัน (จากตำราของร้าน · ใช้เป็นฐานตีความก่อน แล้วค่อยเสริมตามรายละเอียดที่ลูกค้าเล่า):',
    ...lines,
    'ข้อกำหนด: ตีความเป็นแนวโน้ม ไม่ฟันธง · ไม่ทำนายความตายหรือโรคร้ายจากความฝัน · ไม่ให้เลขเด็ด เลขหวย หรือเลขนำโชค',
  ].join('\n');
}
